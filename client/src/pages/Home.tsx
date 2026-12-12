import { useEffect, useState, type FormEvent } from "react";
import { ArrowDown, ArrowUpRight, ChevronDown, Heart, Menu, MoveRight, Quote, Sparkles, X } from "lucide-react";

const navItems = [
  { label: "Home", href: "#home" },
  { label: "About", href: "#about" },
  { label: "My Journey", href: "#journey" },
  { label: "Values", href: "#values" },
  { label: "Portfolio", href: "#portfolio" },
  { label: "Contact", href: "#contact" },
];

const milestones = [
  { eyebrow: "The beginning", title: "A pull toward healthcare", copy: "A growing interest in the human side of healthcare — where presence, patience and practical care can change how someone feels.", status: "In motion" },
  { eyebrow: "Preparing", title: "Making room to learn", copy: "Preparing emotionally and practically for the discipline, curiosity and commitment that nursing education will ask of me.", status: "Current chapter" },
  { eyebrow: "Next year", title: "Beginning nursing studies", copy: "Planned for next year: the start of formal nursing education and a new season of learning, reflection and growth.", status: "Planned" },
  { eyebrow: "The long view", title: "Growing into the work", copy: "Future learning and professional development, built one thoughtful step at a time as knowledge becomes practice.", status: "Future" },
];

const values = [
  { title: "Compassion", copy: "To meet people with warmth, dignity and a genuine desire to help.", icon: Heart },
  { title: "Empathy", copy: "To listen closely and make space for experiences that may not be my own.", icon: Sparkles },
  { title: "Dedication", copy: "To show up with focus, humility and the patience to keep learning.", icon: MoveRight },
  { title: "Lifelong learning", copy: "To stay curious — because care gets better when knowledge keeps moving.", icon: ArrowUpRight },
];

function useReveal() {
  useEffect(() => {
    const items = document.querySelectorAll<HTMLElement>("[data-reveal]");
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      items.forEach((item) => item.classList.add("is-visible"));
      return;
    }
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    items.forEach((item) => observer.observe(item));
    return () => observer.disconnect();
  }, []);
}

export default function Home() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeMilestone, setActiveMilestone] = useState(0);
  const [formStatus, setFormStatus] = useState<"idle" | "sending" | "success" | "error">("idle");
  const [formMessage, setFormMessage] = useState("");
  useReveal();

  useEffect(() => {
    if (!menuOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenuOpen(false);
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [menuOpen]);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = event.currentTarget;
    if (!form.checkValidity()) {
      form.reportValidity();
      setFormMessage("Please complete each field with a valid response.");
      setFormStatus("error");
      return;
    }

    setFormStatus("sending");
    setFormMessage("");
    const formData = new FormData(form);
    const accessKey = import.meta.env.VITE_WEB3FORMS_ACCESS_KEY;
    if (!accessKey) {
      setFormStatus("error");
      setFormMessage("The contact form is not configured yet. Please try again later.");
      return;
    }

    const email = String(formData.get("email") || "");
    const payload = new FormData();
    payload.append("access_key", accessKey);
    payload.append("name", String(formData.get("full-name") || ""));
    payload.append("email", email);
    payload.append("replyto", email);
    payload.append("subject", String(formData.get("subject") || ""));
    payload.append("message", String(formData.get("message") || ""));
    payload.append("from_name", "Precious Gold Portfolio");
    const botcheck = formData.get("botcheck");
    if (botcheck) payload.append("botcheck", String(botcheck));

    try {
      const response = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        body: payload,
      });
      const result = (await response.json()) as { success?: boolean; message?: string; body?: { message?: string } };
      const resultMessage = result.message || result.body?.message;
      if (!response.ok || !result.success) {
        throw new Error(resultMessage || "Your message could not be sent.");
      }
      setFormStatus("success");
      setFormMessage("Message Sent Successfully! Thank you for reaching out. Precious will review your message and get back to you as soon as possible.");
      form.reset();
    } catch (error) {
      setFormStatus("error");
      setFormMessage(error instanceof Error ? error.message : "Your message could not be sent. Please try again later.");
    }
  };
  const closeMenu = () => setMenuOpen(false);

  return (
    <div className="site-shell">
      <div className="grain" aria-hidden="true" />
      <header className="site-header">
        <a className="wordmark" href="#home" onClick={closeMenu} aria-label="Precious Gold home"><span>Precious</span><strong>Gold</strong></a>
        <nav id="primary-navigation" className={menuOpen ? "main-nav is-open" : "main-nav"} aria-label="Primary navigation">
          {navItems.map((item) => <a key={item.href} href={item.href} onClick={closeMenu}>{item.label}</a>)}
        </nav>
        <button className="menu-toggle" type="button" aria-label={menuOpen ? "Close menu" : "Open menu"} aria-controls="primary-navigation" aria-expanded={menuOpen} onClick={() => setMenuOpen((open) => !open)}>{menuOpen ? <X size={22} strokeWidth={1.5} /> : <Menu size={22} strokeWidth={1.5} />}</button>
      </header>

      <main>
        <section className="hero editorial-hero" id="home">
          <div className="hero-copy">
            <p className="kicker reveal-up" data-reveal><span className="gold-dot" /> Personal portfolio · 2026</p>
            <h1 className="hero-title reveal-up delay-1" data-reveal><span>Precious</span><em>Gold</em></h1>
            <p className="hero-lede reveal-up delay-2" data-reveal>A heart for care.<br /><span>A purpose for life.</span></p>
            <p className="hero-intro reveal-up delay-3" data-reveal>Welcome to my personal space — a journey shaped by compassion, curiosity and the desire to make a meaningful difference in healthcare.</p>
            <div className="hero-actions reveal-up delay-4" data-reveal><a className="button button-primary" href="#journey">Explore my journey <MoveRight size={16} strokeWidth={1.5} /></a><a className="button button-quiet" href="#contact">Contact me <ArrowUpRight size={15} strokeWidth={1.5} /></a></div>
          </div>
          <div className="hero-visual reveal-scale" data-reveal>
            <div className="hero-image-wrap"><img src="images/hero-nurse-stethoscope.webp" alt="Conceptual side-profile silhouette of a nurse with a stethoscope in deep shadow" /><div className="hero-image-wash" /><div className="image-caption">Conceptual nursing image<br />Not a photograph of Precious Gold</div></div>
            <div className="hero-side-note">Aspiring nurse <span /></div>
          </div>
          <a className="scroll-cue" href="#about" aria-label="Scroll to About">Scroll to discover <ArrowDown size={15} strokeWidth={1.5} /></a>
        </section>

        <section className="intro-strip" aria-label="Introduction"><div className="section-rule" /><p className="strip-label">A personal portfolio in progress</p><p className="strip-quote">Every meaningful journey begins with a purpose.<br /><span>Mine begins with a passion for care.</span></p><div className="section-rule" /></section>

        <section className="section about-section" id="about">
          <div className="section-heading reveal-up" data-reveal><p className="eyebrow">About me</p><h2>The person behind<br /><em>the purpose.</em></h2></div>
          <div className="about-editorial">
            <div className="about-copy reveal-right" data-reveal><p className="lead-copy">I am Precious Gold, an aspiring nurse with a growing passion for healthcare and the meaningful difference compassionate care can make in people's lives.</p><p>As I prepare to begin my nursing education, I look forward to learning, growing and developing the knowledge and values needed for a future in nursing.</p><p>This website represents the beginning of that journey — a place to document the questions, lessons and milestones still ahead.</p><div className="signature-mark"><span>PG</span><i /><small>with intention</small></div></div>
            <div className="about-art reveal-left" data-reveal><div className="art-frame"><img src="images/architecture-shadow.jpg" alt="Monochrome architectural corridor with sculptural shadows" /><div className="art-overlay" /><span className="art-stamp">PG / 2026</span></div><p className="image-note">Editorial study · light, structure, direction</p></div>
          </div>
        </section>

        <section className="section journey-section" id="journey">
          <div className="journey-head reveal-up" data-reveal><div><p className="eyebrow">My journey</p><h2>Becoming is<br /><em>a practice.</em></h2></div><p className="section-aside">No finished story here.<br />Just an honest beginning.</p></div>
          <div className="journey-editorial">
            <div className="journey-statement reveal-left" data-reveal><p className="statement-copy">A timeline in progress,<br /><em>held with intention.</em></p><div className="timeline-line" /><span className="timeline-hint">Select a chapter</span></div>
            <div className="timeline-list" role="list">{milestones.map((milestone, index) => <button className={activeMilestone === index ? "timeline-item is-active" : "timeline-item"} key={milestone.title} type="button" onClick={() => setActiveMilestone(index)} role="listitem" aria-pressed={activeMilestone === index}><span className="timeline-detail"><span className="timeline-eyebrow">{milestone.eyebrow} · {milestone.status}</span><strong>{milestone.title}</strong><span className="timeline-copy">{milestone.copy}</span></span><ChevronDown className="timeline-chevron" size={17} strokeWidth={1.2} /></button>)}</div>
          </div>
        </section>

        <section className="values-section" id="values">
          <div className="section values-intro reveal-up" data-reveal><p className="eyebrow">My values</p><h2>What I want<br /><em>to carry forward.</em></h2><p className="values-note">Four quiet commitments for the road ahead.</p></div>
          <div className="values-editorial"><div className="values-quote reveal-left" data-reveal><Quote size={20} strokeWidth={1.1} /><p>Care begins before the answer.<br /><em>It begins with attention.</em></p></div><div className="values-list">{values.map((value, index) => { const Icon = value.icon; return <article className={`value-row reveal-right delay-${Math.min(index + 1, 4)}`} data-reveal key={value.title}><h3>{value.title}</h3><p>{value.copy}</p><Icon className="value-icon" size={18} strokeWidth={1.2} /></article>; })}</div></div>
        </section>

        <section className="section portfolio-section" id="portfolio">
          <div className="portfolio-heading reveal-up" data-reveal><p className="eyebrow">Portfolio</p><h2>A record of<br /><em>what comes next.</em></h2></div>
          <div className="portfolio-editorial reveal-scale" data-reveal><div className="portfolio-year">2026<span>—</span>ongoing</div><div><p className="portfolio-label">The archive is opening</p><h3>This space will grow<br />with the journey.</h3><p className="portfolio-copy">Educational milestones, certificates, academic projects, relevant learning experiences and personal achievements will live here as they unfold.</p></div><div className="portfolio-rule" /></div>
          <div className="portfolio-note"><Quote size={18} strokeWidth={1.2} /><span>Nothing fabricated. Every milestone earned.</span></div>
        </section>

        <section className="contact-section" id="contact"><div className="contact-deco" aria-hidden="true"><span /></div><div className="section contact-grid"><div className="contact-copy reveal-left" data-reveal><p className="eyebrow">Contact</p><h2>Let's start<br /><em>a conversation.</em></h2><p className="contact-lede">For thoughtful questions, kind words or a note about the road ahead.</p><div className="contact-footer-note"><span className="gold-dot" /> General personal contact · not a clinical or appointment service</div></div><form className="contact-form reveal-right" data-reveal onSubmit={handleSubmit} noValidate><div className="form-row"><label htmlFor="full-name">Full name</label><input id="full-name" name="full-name" type="text" autoComplete="name" placeholder="Your name" required /></div><div className="form-row"><label htmlFor="email">Email address</label><input id="email" name="email" type="email" autoComplete="email" placeholder="you@example.com" required /></div><div className="form-row"><label htmlFor="subject">Subject</label><input id="subject" name="subject" type="text" placeholder="What would you like to say?" required /></div><div className="form-row"><label htmlFor="message">Message</label><textarea id="message" name="message" rows={4} placeholder="Write a thoughtful note..." required /></div><input name="botcheck" type="checkbox" tabIndex={-1} autoComplete="off" aria-hidden="true" style={{ display: "none" }} /><div className="form-submit-row"><button className="button button-primary" type="submit" disabled={formStatus === "sending"}>{formStatus === "sending" ? "Sending..." : "Send Message"} <MoveRight size={16} strokeWidth={1.5} /></button><span className="form-disclaimer">Messages are sent securely.</span></div>{(formStatus === "success" || formStatus === "error") && <p className={`form-feedback ${formStatus === "success" ? "is-ready" : "is-error"}`} role={formStatus === "success" ? "status" : "alert"}>{formMessage}</p>}</form></div></section>
      </main>
      <footer className="site-footer"><a className="wordmark" href="#home"><span>Precious</span><strong>Gold</strong></a><p>© {new Date().getFullYear()} Precious Gold · Aspiring nurse</p><a className="back-top" href="#home">Back to top <ArrowUpRight size={14} strokeWidth={1.4} /></a></footer>
    </div>
  );
}
