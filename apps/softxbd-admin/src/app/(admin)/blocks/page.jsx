import { prisma } from "@/lib/db";
import { PageHeader } from "@/components/ui";
import BlocksManager from "@/components/BlocksManager";

export const metadata = { title: "Homepage blocks" };
export const dynamic = "force-dynamic";

export default async function Page() {
  const items = await prisma.item.findMany({ orderBy: [{ sortOrder: "asc" }, { id: "asc" }] });
  const itemsByGroup = {};
  for (const it of items) (itemsByGroup[it.group] ||= []).push(it);
  return (
    <>
      <PageHeader
        eyebrow="Website"
        title="Homepage blocks"
        description="The small repeatable parts of the homepage: hero points, the feature grid, steps, FAQ and more. Pick a section on the left."
      />
      <BlocksManager itemsByGroup={itemsByGroup} />
    </>
  );
}
