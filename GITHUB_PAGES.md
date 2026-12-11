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

## Contact form limitation

GitHub Pages serves static files only. It cannot run the existing Express/tRPC server, receive a private API key, write to MySQL, send email through Resend, or provide server-side spam protection. The current form therefore remains the existing preview-only behavior on a GitHub Pages deployment; it does not claim that messages were delivered.

For real delivery, keep the frontend on GitHub Pages and connect the form to a separate HTTPS serverless or server endpoint. That endpoint should:

1. Validate and normalize name, email, subject and message on the server.
2. Reject the honeypot field and apply IP/email rate limiting (and optionally Cloudflare Turnstile).
3. Store the submission in a durable database.
4. Call Resend from the server with `RESEND_API_KEY` kept in the hosting provider's secret manager.
5. Send to `pg5711510@gmail.com` with the visitor's email as `Reply-To` and a verified Resend sender address.
6. Return success to the browser only after both persistence and email delivery succeed; return a truthful error otherwise.

Never put the Resend key, database credentials or email passwords in this repository or in browser JavaScript. The current Manus project already contains the server-side scaffold and managed server/database configuration for a future secure endpoint, but GitHub Pages will not execute it.
