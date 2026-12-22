import { prisma } from "@/lib/db";
import { PageHeader } from "@/components/ui";
import SettingsForm from "@/components/SettingsForm";
import { mergeCopy } from "@/lib/site-data";
import defaults from "../../../../prisma/defaults.json";

export const metadata = { title: "Website text" };
export const dynamic = "force-dynamic";

export default async function Page() {
  const rows = await prisma.setting.findMany({ where: { key: { in: ["site", "copy"] } } });
  const saved = Object.fromEntries(rows.map((r) => [r.key, r.value]));
  const initial = {
    site: { ...defaults.site, ...(saved.site || {}) },
    copy: mergeCopy(defaults.copy, saved.copy || {}),
  };
  return (
    <>
      <PageHeader
        eyebrow="Website"
        title="Website text"
        description="Every heading and paragraph on ekhoneit.com, plus contact details and the Google title. Lists like features and steps are under Homepage blocks."
      />
      <SettingsForm initial={initial} />
    </>
  );
}
