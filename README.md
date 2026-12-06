# Linkora — Full-stack URL Shortener

A Next.js URL shortener with a premium dashboard, MongoDB persistence, short-link redirects, click counting, copy actions, search, and link deletion.

## Requirements

- Node.js 18.17+ (Node.js 20 LTS recommended)
- npm
- MongoDB Atlas database (or a compatible MongoDB instance)

## Run locally

1. Extract the ZIP and open this folder in a terminal.
2. Install dependencies:

   ```bash
   npm install
   ```

3. Copy `.env.example` to `.env.local`.
4. Set `MONGODB_URI` to your MongoDB connection string.
5. Set `NEXT_PUBLIC_APP_URL=http://localhost:3000`.
6. Start the development server:

   ```bash
   npm run dev
   ```

7. Visit http://localhost:3000.

## MongoDB Atlas setup

1. Create a MongoDB Atlas project and database cluster.
2. Create a database user and password.
3. In Network Access, allow access from your deployment environment. For Vercel, Atlas documents the appropriate network access options; avoid leaving broad access enabled unless you understand the security implications.
4. Copy the driver's connection string and replace the username, password, and database name.
5. Put the URI in `.env.local` as `MONGODB_URI`.

Do not commit `.env.local` or share database credentials.

## Deploy to Vercel

1. Push this project to a private GitHub repository.
2. Import the repository into Vercel.
3. Add `MONGODB_URI` and `NEXT_PUBLIC_APP_URL` under Project Settings → Environment Variables.
4. Set `NEXT_PUBLIC_APP_URL` to your final HTTPS domain, for example `https://links.example.com` (no trailing slash).
5. Deploy. Redeploy after changing environment variables.

Vercel uses the included Next.js configuration and automatically detects the build command.

## Features

- Create short URLs with collision-resistant random codes.
- Redirect short codes using HTTP 302.
- Increment click counters on each redirect.
- Dashboard overview with total links and clicks.
- Search links by destination or short code.
- Copy short links and open destinations.
- Delete links.
- Responsive sidebar/dashboard layout.

## Important scope and production notes

- This starter is a working single-workspace dashboard. It does not include user accounts, multi-tenant ownership, custom aliases, paid subscriptions, or detailed per-visitor analytics.
- The dashboard currently lists all links in the database. Do not expose this version publicly as a multi-user service without adding authentication, ownership checks, abuse controls, and per-user authorization.
- Add rate limiting, abuse reporting, URL reputation checks, and monitoring before operating a public URL-shortening service.
- Click totals count redirects; they are not unique visitor counts.
- `npm run build` should be run locally and in CI before production deployment.
