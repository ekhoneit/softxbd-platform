# softxbd-admin (admin.softx.bd)

One Next.js app: the admin panel and the API behind softx.bd.

- Auth: Better Auth, email + password, no email verification, no public sign-up (admins add people on the Team page)
- Database: Postgres, schema `softxbd` (Prisma)
- softx.bd reads `GET /api/public/site`; the contact form posts to `POST /api/public/leads`
- After every save the admin calls `POST {FRONTEND_URL}/api/revalidate` so softx.bd updates at once

## Run locally
```
npm install
cp .env.example .env   # fill in the values
npx prisma db push     # create the tables in schema "softxbd"
npm run seed           # first admin + website content (never overwrites)
npm run dev            # http://localhost:3012
```

`npm run seed` sets the admin login: `owner@softx.bd` / `softx1234` (running it again resets that password). Set `SEED_ADMIN_EMAIL` / `SEED_ADMIN_PASSWORD` to use others.
