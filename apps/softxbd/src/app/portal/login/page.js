import { redirect } from "next/navigation";
import { getClientSession } from "@/lib/portal";
import AuthForm from "@/components/Portal/AuthForm";
import AuthLayout from "../AuthLayout";

export const metadata = { title: "লগইন | EkhoneIT ক্লায়েন্ট পোর্টাল", robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function LoginPage({ searchParams }) {
  const { plan } = await searchParams;
  const session = await getClientSession();
  if (session?.user) redirect(`/portal/${session.user.id}${plan ? `/orders?plan=${encodeURIComponent(plan)}` : ""}`);
  return (
    <AuthLayout title="লগইন" subtitle="আপনার ক্লায়েন্ট অ্যাকাউন্টে ঢুকুন।">
      <AuthForm mode="login" plan={plan} />
    </AuthLayout>
  );
}
