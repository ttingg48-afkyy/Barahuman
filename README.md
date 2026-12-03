# BARA HUMAN — deployable MVP

A starter human-verification service with a developer dashboard, per-domain site keys, private secret keys, an embeddable iframe widget, short-lived signed tokens, and server-side one-time token verification.

## 1. Create Supabase project
1. Create a Supabase project.
2. Open SQL Editor and run `supabase/schema.sql`.
3. In Project Settings → API, copy Project URL, anon/public key, and service_role key.
4. For easiest signup testing, configure Authentication → Providers → Email. You may disable email confirmation for a private test deployment, or keep it enabled.

## 2. Configure locally
Copy `.env.example` to `.env.local` and fill in:
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`
- `SUPABASE_SERVICE_ROLE_KEY`
- `TOKEN_SIGNING_SECRET` — generate a long random value (32+ characters)
- `APP_URL` — your deployment URL

Install and run:
```bash
npm install
npm run dev
```

## 3. Deploy to Vercel
1. Push this folder to a GitHub repository.
2. Import the repository in Vercel.
3. Add the same environment variables in Vercel → Project Settings → Environment Variables.
4. Deploy.

## 4. Use the widget
Register your domain in `/dashboard`, copy the public Site Key, then add this to your website:
```html
<script src="https://YOUR-VERCEL-DOMAIN/widget.js" defer></script>
<div class="bara-human" data-sitekey="YOUR_SITE_KEY"></div>
```
After success, the widget adds a hidden `bara-human-response` input to the nearest form.

## 5. Verify on your backend
Send a POST request from your own backend to:
`https://YOUR-VERCEL-DOMAIN/api/siteverify`
with JSON:
```json
{"secret":"YOUR_SECRET_KEY","response":"TOKEN_FROM_WIDGET"}
```
Only accept the action when the JSON response contains `"success": true`.

## Security and MVP limitations
- Never put the secret key in frontend JavaScript.
- Always verify tokens server-to-server.
- Tokens expire in five minutes and are marked used after verification.
- The current challenge is a basic arithmetic task. It demonstrates the full integration lifecycle but is NOT equivalent to Cloudflare Turnstile, reCAPTCHA, or a production bot-detection network. It can be automated and should not be marketed as strong bot protection without adding rate limiting, abuse monitoring, stronger challenges, and security review.
- Add rate limiting (e.g. Upstash Redis) before public production use.
