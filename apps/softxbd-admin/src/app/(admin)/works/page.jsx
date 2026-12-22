import { prisma } from "@/lib/db";
import { PageHeader } from "@/components/ui";
import ResourceManager from "@/components/ResourceManager";

export const metadata = { title: "Our works" };
export const dynamic = "force-dynamic";

export default async function Page() {
  const rows = await prisma.project.findMany({ orderBy: [{ sortOrder: "asc" }, { id: "asc" }] });
  return (
    <>
      <PageHeader eyebrow="Website" title="Our works" description="Projects shown in the Our works section on ekhoneit.com: screenshot, client, category and a link to the live site." />
      <ResourceManager resource="projects" initialRows={rows} emptyIcon="Briefcase" emptyText="Add a project with a screenshot and its website link." />
    </>
  );
}
