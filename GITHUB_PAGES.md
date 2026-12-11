# Precious Gold on GitHub Pages and Vercel

This package preserves the existing Precious Gold portfolio design and exports it as a Vite static site. The contact form now uses Web3Forms directly; no Resend server, SDK or API key is required.

## Build locally

```bash
corepack enable
pnpm install --frozen-lockfile
pnpm build:static
```

The deployable static output is written to `dist/public`. The project uses `base: "./"` and local image assets so it works both at a custom domain root and under a repository path such as `https://username.github.io/repository-name/`.

## Vercel setup

The included `vercel.json` builds the existing Vite project with `pnpm build:static` and serves `dist/public`. In the Vercel project settings, add this single environment variable for the environments where the site will run:

```text
VITE_WEB3FORMS_ACCESS_KEY=your_web3forms_access_key
```

Create or copy the access key from your Web3Forms account, and make sure the Web3Forms account recipient is configured as `pg5711510@gmail.com`. Because Vite exposes variables prefixed with `VITE_` to browser code, this Web3Forms access key is intentionally included in the frontend build; Web3Forms documents access keys as public form identifiers. Do not put a Resend API key, password, database credential or any other private secret in a `VITE_` variable.

After adding or changing the variable, trigger a new Vercel deployment so it is included in the build. The form submits directly to `https://api.web3forms.com/submit` with the visitor's name, email, subject, message and email as `replyto`. The hidden `botcheck` field provides Web3Forms' basic honeypot spam protection, while the browser's required fields prevent empty submissions.

## Testing the form

1. Add `VITE_WEB3FORMS_ACCESS_KEY` in Vercel under **Settings → Environment Variables**.
2. Select Production, Preview or Development as needed, then redeploy.
3. Open the deployed site and scroll to **Contact**.
4. Submit a real test with a valid name, email, subject and message.
5. Confirm the success message appears only after Web3Forms returns success and confirm the email arrives at `pg5711510@gmail.com`.
6. Reply to the received email and confirm the visitor's address is used as Reply-To.
7. Test an empty field and confirm the browser blocks submission; optionally test the deployed form again after a failed request to confirm the error message is clear.

Email delivery has not been claimed as tested by this preparation until those Vercel and Web3Forms steps are completed with a real submission.

## GitHub Pages deployment

The included workflow at `.github/workflows/github-pages.yml` is manual-only (`workflow_dispatch`) so adding this package does not publish anything by itself. GitHub Pages serves static files only, but the Web3Forms browser endpoint can be used from a static deployment if the GitHub Pages build is supplied the same `VITE_WEB3FORMS_ACCESS_KEY` value through the build environment. Configure that value as a protected repository/environment secret or build variable rather than committing it into source.
