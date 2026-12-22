# EkhoneIT & VoltGear BD Monorepo

## Apps
- `apps/softxbd` — EkhoneIT Agency Landing & Demo Hub (`https://ekhoneit.com`), content from the admin app
- `apps/softxbd-admin` — Admin panel + API for ekhoneit.com (`https://admin.ekhoneit.com`), Better Auth, Postgres schema `softxbd`
- `apps/voltgear-frontend` — VoltGear BD E-Commerce Storefront Demo (`https://demogear.ekhoneit.com`)
- `apps/voltgear-admin` — VoltGear BD Admin ERP Demo (`https://demogear-admin.ekhoneit.com`)

## Dokploy Deployment
Create 3 Applications from this repository:
1. **softxbd** — Build Path: `/apps/softxbd`, Port: `3000`, Env: `SOFTX_API_URL=https://admin.ekhoneit.com`, `NEXT_PUBLIC_SOFTX_API_URL=https://admin.ekhoneit.com`, `REVALIDATE_SECRET=<same as admin>`
   Client portal (ekhoneit.com/portal) also needs: `DATABASE_URL` / `DIRECT_URL` (same as admin, `schema=softxbd`), `BETTER_AUTH_SECRET` (its own), `BETTER_AUTH_URL=https://ekhoneit.com`. The admin app owns the Prisma schema; `apps/softxbd/prisma/schema.prisma` is a copy.
2. **voltgear-frontend** — Build Path: `/apps/voltgear-frontend`, Port: `3000`, Env: `NEXT_PUBLIC_DEMO_MODE=true`
3. **voltgear-admin** — Build Path: `/apps/voltgear-admin`, Port: `3000`, Env: `NEXT_PUBLIC_DEMO_MODE=true`
4. **softxbd-admin** — Build Path: `/apps/softxbd-admin`, Port: `3000`, Domain: `admin.ekhoneit.com`. Env: see `apps/softxbd-admin/.env.example`
   (`DATABASE_URL` / `DIRECT_URL` with `schema=softxbd`, `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL=https://admin.ekhoneit.com`,
   `FRONTEND_URL=https://ekhoneit.com`, `PUBLIC_ALLOWED_ORIGINS=https://ekhoneit.com,https://www.ekhoneit.com`, `REVALIDATE_SECRET`,
   `NEXT_PUBLIC_WEBSITE_URL=https://ekhoneit.com`, optional `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME` / `NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET`).
   First time only: `npx prisma db push` then `npm run seed` (creates the first admin and the website content; safe to run again).

