import { prisma } from "@/lib/db";
import { PageHeader } from "@/components/ui";
import ResourceManager from "@/components/ResourceManager";

export const metadata = { title: "Demo websites" };
export const dynamic = "force-dynamic";

export default async function Page() {
  const rows = await prisma.demo.findMany({ orderBy: [{ sortOrder: "asc" }, { id: "asc" }] });
  return (
    <>
      <PageHeader eyebrow="Website" title="Demo websites" description="Each live demo shows its storefront and admin panel in the preview on ekhoneit.com. Coming-soon demos are shown locked." />
      <ResourceManager resource="demos" initialRows={rows} emptyIcon="MonitorPlay" emptyText="Add a demo with its storefront and admin URLs." />
    </>
  );
}
