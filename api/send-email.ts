import { Resend } from "resend";
import { z } from "zod";
import type { VercelRequest, VercelResponse } from "@vercel/node";

const RECIPIENT = "pg5711510@gmail.com";
const WINDOW_MS = 10 * 60 * 1000;
const MAX_REQUESTS_PER_WINDOW = 5;
const rateLimitStore = new Map<string, { count: number; resetAt: number }>();

const contactSchema = z.object({
  name: z.string().trim().min(2, "Please enter your name.").max(100, "Your name is too long."),
  email: z.string().trim().email("Please enter a valid email address.").max(254, "Your email address is too long."),
  subject: z.string().trim().min(2, "Please enter a subject.").max(160, "Your subject is too long."),
  message: z.string().trim().min(10, "Please enter a little more detail.").max(5000, "Your message is too long."),
  website: z.string().max(0, "Spam check failed.").optional(),
});

type ContactPayload = z.infer<typeof contactSchema>;

function getClientKey(req: VercelRequest): string {
  const forwardedFor = req.headers["x-forwarded-for"];
  if (typeof forwardedFor === "string" && forwardedFor.length > 0) {
    return forwardedFor.split(",")[0].trim();
  }
  const realIp = req.headers["x-real-ip"];
  return typeof realIp === "string" && realIp.length > 0 ? realIp : "unknown";
}

function isRateLimited(key: string): boolean {
  const now = Date.now();
  for (const [storedKey, entry] of rateLimitStore) {
    if (entry.resetAt <= now) rateLimitStore.delete(storedKey);
  }

  const current = rateLimitStore.get(key);
  if (!current || current.resetAt <= now) {
    rateLimitStore.set(key, { count: 1, resetAt: now + WINDOW_MS });
    return false;
  }

  current.count += 1;
  return current.count > MAX_REQUESTS_PER_WINDOW;
}

function allowedOrigins(): string[] {
  return (process.env.CONTACT_ALLOWED_ORIGINS ?? "")
    .split(",")
    .map((origin) => origin.trim())
    .filter(Boolean);
}

function applyCors(req: VercelRequest, res: VercelResponse): boolean {
  const origin = req.headers.origin;
  if (typeof origin !== "string" || origin.length === 0) return true;

  const configuredOrigins = allowedOrigins();
  const requestHost = typeof req.headers.host === "string" ? req.headers.host : "";
  let isSameOrigin = false;
  try {
    isSameOrigin = new URL(origin).host === requestHost;
  } catch {
    isSameOrigin = false;
  }

  if (!isSameOrigin && !configuredOrigins.includes(origin)) return false;

  res.setHeader("Access-Control-Allow-Origin", origin);
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
  res.setHeader("Vary", "Origin");
  return true;
}

function getPayload(req: VercelRequest): unknown {
  if (typeof req.body === "string") {
    try {
      return JSON.parse(req.body);
    } catch {
      return null;
    }
  }
  return req.body;
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (!applyCors(req, res)) {
    return res.status(403).json({ success: false, message: "This contact form origin is not allowed." });
  }

  if (req.method === "OPTIONS") {
    return res.status(204).end();
  }
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST, OPTIONS");
    return res.status(405).json({ success: false, message: "Method not allowed." });
  }

  const contentLength = Number(req.headers["content-length"] ?? 0);
  if (contentLength > 12000) {
    return res.status(413).json({ success: false, message: "This message is too large." });
  }
  if (isRateLimited(getClientKey(req))) {
    return res.status(429).json({ success: false, message: "Too many messages. Please try again later." });
  }

  const parsed = contactSchema.safeParse(getPayload(req));
  if (!parsed.success) {
    return res.status(400).json({ success: false, message: parsed.error.issues[0]?.message ?? "Please check your form entries." });
  }

  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.RESEND_FROM_EMAIL;
  if (!apiKey || !from) {
    console.error("Contact form email configuration is incomplete.");
    return res.status(503).json({ success: false, message: "Message delivery is not configured yet. Please try again later." });
  }

  const payload: ContactPayload = parsed.data;
  const resend = new Resend(apiKey);
  const subject = payload.subject.replace(/[\r\n]+/g, " ");

  const { error } = await resend.emails.send({
    from,
    to: [RECIPIENT],
    replyTo: payload.email,
    subject: `Precious Gold contact: ${subject}`,
    text: `New message from the Precious Gold portfolio\n\nName: ${payload.name}\nEmail: ${payload.email}\nSubject: ${subject}\n\n${payload.message}`,
  });

  if (error) {
    console.error("Resend contact delivery failed:", error);
    return res.status(502).json({ success: false, message: "Your message could not be delivered. Please try again later." });
  }

  return res.status(200).json({ success: true, message: "Your message has been sent successfully." });
}
