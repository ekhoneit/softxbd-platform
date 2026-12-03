import { requireClient } from "@/lib/portal";
import { PageTitle } from "@/components/Portal/ui";
import { ProfileForm } from "@/components/Portal/forms";

export default async function Profile({ params }) {
  const { uid } = await params;
  const user = await requireClient(uid);
  return (
    <>
      <PageTitle title="প্রোফাইল" subtitle="আপনার তথ্য আর পাসওয়ার্ড।" />
      <ProfileForm user={{ name: user.name, email: user.email, phone: user.phone || "", company: user.company || "" }} />
    </>
  );
}
