import { requireUser } from "@/lib/session";
import { PageHeader } from "@/components/ui";
import AccountForm from "@/components/AccountForm";

export const metadata = { title: "My account" };

export default async function Page() {
  const user = await requireUser();
  return (
    <>
      <PageHeader eyebrow="Account" title="My account" description="Your name and password." />
      <AccountForm user={{ name: user.name, email: user.email }} />
    </>
  );
}
