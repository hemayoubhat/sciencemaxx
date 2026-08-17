# sciencemaxx

An old-school imageboard/forum for posting scientific research, studies, and
health-related discussion. Yotsuba-style UI, boards (`/bio/`, `/health/`,
`/physics/`, `/meta/`), anonymous or named posting, greentext, `>>quote`
replies, and a mod panel (pin/lock/delete, ban users, promote mods).

Stack: **Next.js 14 (App Router)** + **Prisma** + **Neon (Postgres)** +
**NextAuth (credentials)**, deployed on **Vercel**.

## 1. Create your Neon database

1. Go to https://neon.tech, sign up, and create a new project (e.g. `sciencemaxx`).
2. In the Neon dashboard, grab two connection strings from the "Connection Details" panel:
   - the **pooled** connection string → this is `DATABASE_URL`
   - the **direct** connection string → this is `DIRECT_URL`
   (Neon shows a toggle for "Pooled connection" — direct is the non-pooled one.)

## 2. Local setup

```bash
cp .env.example .env
# paste your Neon DATABASE_URL / DIRECT_URL into .env
# generate a secret: openssl rand -base64 32   → put it in NEXTAUTH_SECRET

npm install
npx prisma db push      # creates tables in Neon
npm run db:seed         # creates the 4 boards + an admin user
npm run dev             # http://localhost:3000
```

The seed script prints the admin username/password it created (default
`admin` / `changeme123` unless you set `SEED_ADMIN_USERNAME` /
`SEED_ADMIN_PASSWORD` in `.env` first). **Log in and change it, or just set
a strong password in `.env` before seeding.**

## 3. Deploy to Vercel

1. Push this project to a GitHub repo.
2. In Vercel, "Add New Project" → import the repo.
3. Add the same environment variables from your `.env` to the Vercel project
   (Project Settings → Environment Variables):
   - `DATABASE_URL`
   - `DIRECT_URL`
   - `NEXTAUTH_SECRET`
   - `NEXTAUTH_URL` → set this to your production URL, e.g. `https://sciencemaxx.vercel.app`
4. Deploy. Vercel will run `prisma generate` automatically via the `postinstall` script.
5. Push the schema to Neon and seed boards, either:
   - locally: with `DATABASE_URL`/`DIRECT_URL` pointed at Neon, run `npx prisma db push && npm run db:seed`, or
   - via Vercel CLI: `vercel env pull .env` then run the same two commands.

Your first deploy needs the DB schema pushed and boards seeded once —
after that, Vercel just redeploys code on every push.

## How roles work

- **Anonymous** posting is the default for everyone, logged in or not.
- Logged-in users can uncheck "post as Anonymous" to post under their username.
- **MOD**: can pin/lock/delete threads, delete individual replies, ban users.
- **ADMIN**: everything a mod can do, plus promote/demote other users' roles.
- Promote a user to MOD/ADMIN from `/mod` while logged in as an admin.

## Structure

```
prisma/schema.prisma       Board / Thread / Post / User models
prisma/seed.ts             creates boards + first admin
src/lib/auth.ts            NextAuth config, isMod()/isAdmin() helpers
src/app/[board]/           board thread list
src/app/[board]/thread/[id]/  single thread + replies
src/app/mod/                mod panel (threads + user management)
src/app/api/...             thread/reply creation, mod actions, auth, register
src/components/             forms, mod bars, header, avatar, post text renderer
src/app/globals.css         Yotsuba-style imageboard theme
```

## Notes / things to extend later

- Image URLs are just links right now (no upload/storage) — wire up
  Vercel Blob or S3 if you want actual image uploads.
- No rate limiting or captcha yet — worth adding before this is public,
  imageboards get spammed fast.
- `replyToNo` is a freeform `>>123` style string resolved client-side for
  display; it isn't a hard foreign key, so deleted posts leave a quote
  pointing at nothing (matches classic imageboard behavior).
- No search yet.
