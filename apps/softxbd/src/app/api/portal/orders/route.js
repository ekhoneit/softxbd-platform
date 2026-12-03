import { prisma } from "@/lib/db";
import { requireClientApi } from "@/lib/portal";

const toTaka = (price) => {
  const western = String(price || "").replace(/[০-৯]/g, (c) => "০১২৩৪৫৬৭৮৯".indexOf(c));
  const n = parseInt(western.replace(/[^\d]/g, ""), 10);
  return Number.isFinite(n) ? n : 0;
};

// Client places an order for a plan (or a custom request). Staff confirm it in the admin panel.
export async function POST(request) {
  const { user, response } = await requireClientApi(request);
  if (response) return response;
  const body = await request.json().catch(() => ({}));
  const note = String(body.note || "").trim().slice(0, 2000) || null;
  let title = String(body.title || "").trim().slice(0, 160);
  let planName = null;
  let amount = 0;
  let items = [];
  if (body.planId) {
    const plan = await prisma.plan.findFirst({ where: { id: Number(body.planId), active: true } });
    if (!plan) return Response.json({ message: "প্ল্যানটি পাওয়া যায়নি" }, { status: 404 });
    planName = plan.name;
    title = title || `${plan.name} প্ল্যান`;
    amount = toTaka(plan.price);
    items = [{ name: `${plan.name} প্ল্যান`, qty: 1, price: amount }];
  }
  if (!title) return Response.json({ message: "কী অর্ডার করতে চান, লিখুন" }, { status: 400 });
  const recent = await prisma.order.count({ where: { userId: user.id, createdAt: { gte: new Date(Date.now() - 60 * 60 * 1000) } } });
  if (recent >= 5) return Response.json({ message: "এক ঘণ্টায় অনেক অর্ডার দিয়েছেন। কিছুক্ষণ পরে চেষ্টা করুন।" }, { status: 429 });
  const order = await prisma.order.create({ data: { userId: user.id, title, planName, amount, items, clientNote: note } });
  return Response.json({ data: order }, { status: 201 });
}
