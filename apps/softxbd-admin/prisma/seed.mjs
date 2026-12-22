// Seed the softxbd schema: first admin account + website content.
// Safe to run again: website content is never overwritten; the admin password is reset to the seed one.
//   npm run seed
//   default admin: owner@ekhoneit.com / ekhoneit1234 (override with SEED_ADMIN_EMAIL / SEED_ADMIN_PASSWORD)
import { readFileSync } from "node:fs";
import { randomUUID } from "node:crypto";
import { PrismaClient } from "@prisma/client";
import { hashPassword } from "better-auth/crypto";

const prisma = new PrismaClient();
const defaults = JSON.parse(readFileSync(new URL("./defaults.json", import.meta.url), "utf8"));

// Admin login set by the seed. Running the seed again puts this password back.
const ADMIN_EMAIL = (process.env.SEED_ADMIN_EMAIL || "owner@ekhoneit.com").toLowerCase();
const ADMIN_PASSWORD = process.env.SEED_ADMIN_PASSWORD || "ekhoneit1234";

async function seedAdmin() {
  const hash = await hashPassword(ADMIN_PASSWORD);
  const existing = await prisma.user.findUnique({ where: { email: ADMIN_EMAIL }, include: { accounts: true } });
  if (existing) {
    const credential = existing.accounts.find((a) => a.providerId === "credential");
    if (credential) {
      await prisma.account.update({ where: { id: credential.id }, data: { password: hash } });
    } else {
      await prisma.account.create({ data: { id: randomUUID(), accountId: existing.id, providerId: "credential", userId: existing.id, password: hash } });
    }
    await prisma.user.update({ where: { id: existing.id }, data: { role: "admin" } });
    console.log(`admin updated -> email: ${ADMIN_EMAIL}  password: ${ADMIN_PASSWORD}`);
    return;
  }
  const id = randomUUID();
  await prisma.user.create({
    data: {
      id, name: process.env.SEED_ADMIN_NAME || "EkhoneIT Admin", email: ADMIN_EMAIL, role: "admin", emailVerified: true,
      accounts: { create: { id: randomUUID(), accountId: id, providerId: "credential", password: hash } },
    },
  });
  console.log(`admin created -> email: ${ADMIN_EMAIL}  password: ${ADMIN_PASSWORD}`);
}

async function seedContent() {
  for (const key of ["site", "copy"]) {
    await prisma.setting.upsert({ where: { key }, create: { key, value: defaults[key] }, update: {} });
  }
  if ((await prisma.item.count()) === 0) {
    const rows = Object.entries(defaults.items).flatMap(([group, list]) =>
      list.map((it, i) => ({ group, icon: it.icon || null, title: it.title, description: it.description || null, sortOrder: i }))
    );
    await prisma.item.createMany({ data: rows });
    console.log(`items: ${rows.length}`);
  }
  const lists = [
    ["plan", defaults.plans],
    ["demo", defaults.demos],
    ["tutorial", defaults.tutorials],
    ["testimonial", defaults.testimonials],
    ["project", defaults.projects || []],
    ["clientLogo", defaults.logos || []],
  ];
  for (const [model, list] of lists) {
    if (!list.length || (await prisma[model].count()) > 0) continue;
    await prisma[model].createMany({ data: list.map((row, i) => ({ ...row, sortOrder: i })) });
    console.log(`${model}: ${list.length}`);
  }
}

try {
  await seedAdmin();
  await seedContent();
  console.log("seed done");
} catch (e) {
  console.error(e);
  process.exitCode = 1;
} finally {
  await prisma.$disconnect();
}
