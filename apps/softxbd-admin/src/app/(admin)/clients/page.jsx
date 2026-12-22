import { prisma } from "@/lib/db";
import { PageHeader } from "@/components/ui";
import ResourceManager from "@/components/ResourceManager";

export const metadata = { title: "Trusted by" };
export const dynamic = "force-dynamic";

export default async function Page() {
  const rows = await prisma.clientLogo.findMany({ orderBy: [{ sortOrder: "asc" }, { id: "asc" }] });
  return (
    <>
      <PageHeader eyebrow="Website" title="Trusted by" description="Client logos in the strip under the hero on ekhoneit.com. Upload a logo (transparent PNG or SVG works best); until then the company name is shown." />
      <ResourceManager resource="logos" initialRows={rows} emptyIcon="Building2" emptyText="Add a client and upload their logo." />
    </>
  );
}
