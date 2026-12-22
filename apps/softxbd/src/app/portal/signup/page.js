import { redirect } from "next/navigation";
import { getClientSession } from "@/lib/portal";
import AuthForm from "@/components/Portal/AuthForm";
import AuthLayout from "../AuthLayout";

export const metadata = { title: "অ্যাকাউন্ট খুলুন | EkhoneIT ক্লায়েন্ট পোর্টাল", robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function SignupPage({ searchParams }) {
  const { plan } = await searchParams;
  const session = await getClientSession();
  if (session?.user) redirect(`/portal/${session.user.id}${plan ? `/orders?plan=${encodeURIComponent(plan)}` : ""}`);
  return (
    <AuthLayout title="অ্যাকাউন্ট খুলুন" subtitle="এক মিনিটে অ্যাকাউন্ট। কোনো ইমেইল ভেরিফিকেশন লাগবে না।">
      <AuthForm mode="signup" plan={plan} />
    </AuthLayout>
  );
}
