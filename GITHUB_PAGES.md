# Precious Gold on GitHub Pages

This package preserves the existing Precious Gold portfolio design and exports it as a Vite static site for GitHub Pages. No redesign or automatic publication is included.

## Build locally

```bash
corepack enable
pnpm install --frozen-lockfile
pnpm build:static
```

The deployable static output is written to `dist/public`. The project uses `base: "./"` and local image assets so it works both at a custom domain root and under a repository path such as `https://username.github.io/repository-name/`.

## GitHub Pages deployment

The included workflow at `.github/workflows/github-pages.yml` is manual-only (`workflow_dispatch`) so adding this package does not publish anything by itself. After pushing the project to GitHub, enable GitHub Pages with **GitHub Actions** as the source, then run the workflow when you are ready.

## Included assets

All browser-loaded images are local under `client/public/images/`, including the conceptual nurse/stethoscope hero image and the architectural editorial image. The build also emits the route manifest and the platform-config placeholder required by the existing app entrypoint.

## Contact form and Vercel deployment

The contact form now submits to `api/send-email.ts`, a Vercel-compatible serverless function using the Resend SDK. Vercel builds the existing Vite UI with `vercel.json` and serves the API at `/api/send-email`.

In the Vercel project settings, add these server-side environment variables for the Production, Preview and Development environments as appropriate:

```text
RESEND_API_KEY=re_...
RESEND_FROM_EMAIL=Precious Gold <verified-sender@example.com>
```

The sender domain/address must be verified in Resend. The function validates all fields server-side, rejects a hidden honeypot value, limits requests per client IP in the warm serverless instance, restricts cross-origin requests, and sends to `pg5711510@gmail.com` with the visitor's email as `Reply-To`. The browser displays success only after the Resend request succeeds; it displays an error for validation, configuration or delivery failures.

GitHub Pages still serves static files only and cannot execute this API function. If the UI remains on GitHub Pages, set the public build variable `VITE_CONTACT_API_URL` to the deployed Vercel endpoint and add the GitHub Pages origin to a comma-separated `CONTACT_ALLOWED_ORIGINS` Vercel variable; the current implementation defaults to same-origin `/api/send-email` for Vercel deployments. For stronger distributed rate limiting or submission persistence, add a managed store such as Upstash/Redis or a database; the included in-memory limiter is intentionally basic and can reset between serverless instances.

Never put `RESEND_API_KEY` or other private credentials in this repository or in browser JavaScript. Email delivery has not been claimed as tested until the Vercel environment variables are configured and a real test submission succeeds.
