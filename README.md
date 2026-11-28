# SoftXBD & VoltGear BD Monorepo

## Apps
- `apps/softxbd` — SoftXBD Agency Landing & Demo Hub (`https://softx.bd`)
- `apps/voltgear-frontend` — VoltGear BD E-Commerce Storefront Demo (`https://demogear.softx.bd`)
- `apps/voltgear-admin` — VoltGear BD Admin ERP Demo (`https://demogear-admin.softx.bd`)

## Dokploy Deployment
Create 3 Applications from this repository:
1. **softxbd** — Build Path: `/apps/softxbd`, Port: `3000`
2. **voltgear-frontend** — Build Path: `/apps/voltgear-frontend`, Port: `3000`, Env: `NEXT_PUBLIC_DEMO_MODE=true`
3. **voltgear-admin** — Build Path: `/apps/voltgear-admin`, Port: `3000`, Env: `NEXT_PUBLIC_DEMO_MODE=true`
