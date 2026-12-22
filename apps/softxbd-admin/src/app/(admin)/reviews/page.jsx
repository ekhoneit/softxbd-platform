import { prisma } from "@/lib/db";
import { PageHeader } from "@/components/ui";
import ResourceManager from "@/components/ResourceManager";

export const metadata = { title: "Reviews" };
export const dynamic = "force-dynamic";

export default async function Page() {
  const rows = await prisma.testimonial.findMany({ orderBy: [{ sortOrder: "asc" }, { id: "asc" }] });
  return (
    <>
      <PageHeader eyebrow="Website" title="Reviews" description="Client testimonials with photo, name and star rating. The reviews section appears on ekhoneit.com once at least one review is turned on." />
      <ResourceManager resource="testimonials" initialRows={rows} emptyIcon="Star" emptyText="Add a real client review. It shows on the website as soon as you save." />
    </>
  );
}
