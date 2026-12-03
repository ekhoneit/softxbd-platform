# SoftXBD & VoltGear BD Monorepo

## Apps
- `apps/softxbd` — SoftXBD Agency Landing & Demo Hub (`https://softx.bd`), content from the admin app
- `apps/softxbd-admin` — Admin panel + API for softx.bd (`https://admin.softx.bd`), Better Auth, Postgres schema `softxbd`
- `apps/voltgear-frontend` — VoltGear BD E-Commerce Storefront Demo (`https://demogear.softx.bd`)
- `apps/voltgear-admin` — VoltGear BD Admin ERP Demo (`https://demogear-admin.softx.bd`)

## Dokploy Deployment
Create 3 Applications from this repository:
1. **softxbd** — Build Path: `/apps/softxbd`, Port: `3000`, Env: `SOFTX_API_URL=https://admin.softx.bd`, `NEXT_PUBLIC_SOFTX_API_URL=https://admin.softx.bd`, `REVALIDATE_SECRET=<same as admin>`
   Client portal (softx.bd/portal) also needs: `DATABASE_URL` / `DIRECT_URL` (same as admin, `schema=softxbd`), `BETTER_AUTH_SECRET` (its own), `BETTER_AUTH_URL=https://softx.bd`. The admin app owns the Prisma schema; `apps/softxbd/prisma/schema.prisma` is a copy.
2. **voltgear-frontend** — Build Path: `/apps/voltgear-frontend`, Port: `3000`, Env: `NEXT_PUBLIC_DEMO_MODE=true`
3. **voltgear-admin** — Build Path: `/apps/voltgear-admin`, Port: `3000`, Env: `NEXT_PUBLIC_DEMO_MODE=true`
4. **softxbd-admin** — Build Path: `/apps/softxbd-admin`, Port: `3000`, Domain: `admin.softx.bd`. Env: see `apps/softxbd-admin/.env.example`
   (`DATABASE_URL` / `DIRECT_URL` with `schema=softxbd`, `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL=https://admin.softx.bd`,
   `FRONTEND_URL=https://softx.bd`, `PUBLIC_ALLOWED_ORIGINS=https://softx.bd,https://www.softx.bd`, `REVALIDATE_SECRET`,
   `NEXT_PUBLIC_WEBSITE_URL=https://softx.bd`, optional `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME` / `NEXT_PUBLIC_CLOUDINARY_UPLOAD_PRESET`).
   First time only: `npx prisma db push` then `npm run seed` (creates the first admin and the website content; safe to run again).

