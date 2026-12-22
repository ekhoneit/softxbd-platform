import { prisma } from "@/lib/db";
import { PageHeader } from "@/components/ui";
import ResourceManager from "@/components/ResourceManager";

export const metadata = { title: "Video tutorials" };
export const dynamic = "force-dynamic";

export default async function Page() {
  const rows = await prisma.tutorial.findMany({ orderBy: [{ sortOrder: "asc" }, { id: "asc" }] });
  return (
    <>
      <PageHeader eyebrow="Website" title="Video tutorials" description="Paste a YouTube link and the video plays on ekhoneit.com. Tutorials without a link show as coming soon." />
      <ResourceManager resource="tutorials" initialRows={rows} emptyIcon="PlayCircle" emptyText="Add a tutorial with a YouTube link." />
    </>
  );
}
