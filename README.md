# LINKORA

A single Next.js application using MongoDB Atlas and Mongoose.

## Implemented
- Responsive SaaS landing page and dashboard UI
- User registration, login, logout
- bcrypt password hashing and signed HTTP-only session cookies
- Protected dashboard; URL operations scoped to signed-in user
- Short URL generation, unique short-code index, custom aliases
- HTTP 302 redirects and real click counter/event records
- Protected admin overview and bootstrap script

## Not included in this release
Password reset, email verification, billing/payment processing, advanced analytics charts, QR download UI, geo-IP analytics, distributed rate limiting, admin moderation/settings/audit log. This is not security-audited and is not a claim that every enterprise feature is complete.

## Setup
1. Install Node.js 20 LTS.
2. Extract the ZIP and open the LINKORA folder in VS Code.
3. Run `npm install`.
4. Copy `.env.example` to `.env.local`.
5. Add your Atlas URI, a 32+ character AUTH_SECRET, and app URL.
6. Run `npm run dev` and open http://localhost:3000.
7. Register at `/register`, sign in at `/login`, then create links at `/dashboard`.

## Atlas
Create a cluster, database user with read/write access, and allow your current IP in Network Access. Copy the Node.js connection URI and include `/linkora` as database name before query parameters. URL-encode special characters in the DB password. Keep `.env.local` secret.

## Admin
Set ADMIN_EMAIL and ADMIN_PASSWORD (12+ characters), then run `npm run admin:create`. Log in with that account. Never expose bootstrap as a public API.

## Checks
Run `npm run typecheck`, `npm run lint`, and `npm run build`. These checks and real Atlas/browser tests have not been executed in the generation environment; run them locally before deployment.

## Vercel
Push to a private GitHub repo, import it in Vercel, add all env vars, set NEXT_PUBLIC_APP_URL to the deployed HTTPS domain, deploy, and configure Atlas network access. Run admin bootstrap from a trusted terminal against the intended database.

## Notes
The previous duplicate-key issue came from an old `shorturl` field/index mismatch. This schema writes a required `shortCode` field and has a unique index on it. If your old Atlas collection has legacy fields/indexes, back up before migration; do not blindly delete the database. For login persistence, use one hostname consistently (localhost vs 127.0.0.1), allow cookies, and keep AUTH_SECRET stable.
