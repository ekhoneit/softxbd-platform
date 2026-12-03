import { prisma } from "@/lib/db";
import { PageHeader } from "@/components/ui";
import ResourceManager from "@/components/ResourceManager";

export const metadata = { title: "Pricing" };
export const dynamic = "force-dynamic";

export default async function Page() {
  const rows = await prisma.plan.findMany({ orderBy: [{ sortOrder: "asc" }, { id: "asc" }] });
  return (
    <>
      <PageHeader eyebrow="Website" title="Pricing" description="Plans in the pricing section. Price, what's included and the button text are all editable." />
      <ResourceManager resource="plans" initialRows={rows} emptyIcon="Tag" emptyText="Add your first plan to show the pricing section." />
    </>
  );
}
