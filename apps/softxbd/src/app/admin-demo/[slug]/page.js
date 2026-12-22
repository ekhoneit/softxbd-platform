import Link from "next/link";
import { Lock, ArrowLeft } from "lucide-react";
import demosCatalog from "@/data/demosCatalog.json";
import DemoAdminClient from "@/components/DemoAdmin/DemoAdminClient";

export default async function AdminDemoPage({ params }) {
  const { slug } = await params;
  const demo = demosCatalog.demos.find((d) => d.slug === slug);

  if (!demo || demo.locked) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-white rounded-3xl border border-slate-200 p-8 text-center shadow-lg">
          <div className="w-14 h-14 rounded-2xl bg-slate-100 text-slate-700 flex items-center justify-center mx-auto mb-4">
            <Lock size={26} />
          </div>
          <h1 className="text-xl font-extrabold text-slate-900">
            {demo ? `${demo.name} Admin is Locked` : "Admin Demo Not Found"}
          </h1>
          <p className="text-sm text-slate-600 mt-2 mb-6">
            This demo vertical is coming soon. Test the live{" "}
            <strong>Gadget & Gear Admin Panel</strong> instead.
          </p>
          <div className="flex flex-col gap-2.5">
            <Link
              href="/admin-demo/gadget-gear"
              className="w-full py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold"
            >
              Open Gadget & Gear Admin Demo
            </Link>
            <Link
              href="/"
              className="w-full py-2.5 rounded-xl border border-slate-200 text-slate-700 text-xs font-bold inline-flex items-center justify-center gap-1.5"
            >
              <ArrowLeft size={14} />
              <span>Back to EkhoneIT</span>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return <DemoAdminClient slug={slug} />;
}
