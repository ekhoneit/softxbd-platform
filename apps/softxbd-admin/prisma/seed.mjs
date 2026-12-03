// Seed the softxbd schema: first admin account + website content.
// Safe to run again: it never overwrites anything that already exists.
//   npm run seed
//   SEED_ADMIN_EMAIL=you@softx.bd SEED_ADMIN_PASSWORD=... npm run seed
import { readFileSync } from "node:fs";
import { randomUUID, randomBytes } from "node:crypto";
import { PrismaClient } from "@prisma/client";
import { hashPassword } from "better-auth/crypto";

const prisma = new PrismaClient();
const defaults = JSON.parse(readFileSync(new URL("./defaults.json", import.meta.url), "utf8"));

async function seedAdmin() {
  const email = (process.env.SEED_ADMIN_EMAIL || "owner@softx.bd").toLowerCase();
  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) return console.log(`admin: ${email} already exists (password unchanged)`);
  const password = process.env.SEED_ADMIN_PASSWORD || `Sx-${randomBytes(6).toString("base64url")}`;
  const id = randomUUID();
  await prisma.user.create({
    data: {
      id, name: process.env.SEED_ADMIN_NAME || "SoftX Admin", email, role: "admin", emailVerified: true,
      accounts: { create: { id: randomUUID(), accountId: id, providerId: "credential", password: await hashPassword(password) } },
    },
  });
  console.log(`admin created -> email: ${email}  password: ${password}`);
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
