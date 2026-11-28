"use client";

import { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import { toast } from "react-hot-toast";
import { Mail, Phone, MapPin } from "lucide-react";
import DemoShell from "@/components/DemoStore/DemoShell";
import { getDemoData } from "@/lib/demoStore";

export default function DemoContactPage() {
  const { slug } = useParams();
  const [data, setData] = useState(null);
  const [name, setName] = useState("");
  const [msg, setMsg] = useState("");

  useEffect(() => {
    setData(getDemoData(slug));
  }, [slug]);

  if (!data) return null;

  return (
    <DemoShell slug={slug}>
      <div className="max-w-5xl mx-auto px-4 py-12 grid grid-cols-1 md:grid-cols-2 gap-8">
        <div className="space-y-4">
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
            Contact {data.storeSettings.siteTitle}
          </h1>
          <p className="text-sm text-slate-600">
            Questions about product warranty, bulk corporate gear, or express delivery? Reach out below.
          </p>
          <div className="space-y-3 text-sm text-slate-700 pt-2">
            <p className="flex items-center gap-2.5">
              <Phone size={16} className="text-blue-600" />
              <span>{data.storeSettings.phone}</span>
            </p>
            <p className="flex items-center gap-2.5">
              <Mail size={16} className="text-blue-600" />
              <span>{data.storeSettings.email}</span>
            </p>
            <p className="flex items-center gap-2.5">
              <MapPin size={16} className="text-blue-600" />
              <span>{data.storeSettings.address}</span>
            </p>
          </div>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            toast.success("Demo enquiry received! Thank you.");
            setName("");
            setMsg("");
          }}
          className="bg-white rounded-3xl border border-slate-200 p-6 space-y-3.5"
        >
          <input
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Your Name"
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
          />
          <textarea
            required
            rows={4}
            value={msg}
            onChange={(e) => setMsg(e.target.value)}
            placeholder="How can we help you?"
            className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
          />
          <button
            type="submit"
            className="w-full py-2.5 rounded-xl bg-blue-600 text-white text-sm font-bold cursor-pointer"
          >
            Send Message
          </button>
        </form>
      </div>
    </DemoShell>
  );
}
