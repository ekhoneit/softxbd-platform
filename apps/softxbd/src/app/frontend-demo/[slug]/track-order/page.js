"use client";

import { useState, useEffect } from "react";
import { useParams, useSearchParams } from "next/navigation";
import { Search, PackageCheck } from "lucide-react";
import DemoShell from "@/components/DemoStore/DemoShell";
import { getDemoData } from "@/lib/demoStore";

export default function DemoTrackOrderPage() {
  const { slug } = useParams();
  const searchParams = useSearchParams();
  const [query, setQuery] = useState(searchParams.get("order") || "");
  const [data, setData] = useState(null);
  const [foundOrder, setFoundOrder] = useState(null);

  useEffect(() => {
    const d = getDemoData(slug);
    setData(d);
    const q = (searchParams.get("order") || "").trim().toLowerCase();
    if (q) {
      const match = d.orders.find(
        (o) => o.orderNumber.toLowerCase() === q || o.phone === q
      );
      setFoundOrder(match || null);
    }
  }, [slug, searchParams]);

  const handleTrack = (e) => {
    e.preventDefault();
    if (!data) return;
    const q = query.trim().toLowerCase();
    const match = data.orders.find(
      (o) => o.orderNumber.toLowerCase() === q || o.phone === q
    );
    setFoundOrder(match || "NOT_FOUND");
  };

  return (
    <DemoShell slug={slug}>
      <div className="max-w-2xl mx-auto px-4 py-12">
        <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-sm">
          <h1 className="text-2xl font-extrabold text-slate-900">Track Your Order</h1>
          <p className="text-xs text-slate-500 mt-1 mb-5">
            Enter your Order Number (e.g. <code className="font-mono">VG-1001</code>) or phone number.
          </p>

          <form onSubmit={handleTrack} className="flex gap-2 mb-6">
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="e.g. VG-1001 or 01711223344"
              className="flex-1 px-4 py-2.5 rounded-xl border border-slate-200 text-sm"
            />
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-blue-600 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
            >
              <Search size={14} />
              <span>Track</span>
            </button>
          </form>

          {foundOrder === "NOT_FOUND" && (
            <p className="text-xs text-rose-600 font-semibold">
              No order found matching &quot;{query}&quot;. Try VG-1001, VG-1002, or VG-1003.
            </p>
          )}

          {foundOrder && foundOrder !== "NOT_FOUND" && (
            <div className="rounded-2xl bg-blue-50/60 border border-blue-100 p-5 space-y-2 text-xs">
              <div className="flex items-center justify-between">
                <span className="font-mono font-extrabold text-sm text-blue-700 flex items-center gap-1.5">
                  <PackageCheck size={16} />
                  {foundOrder.orderNumber}
                </span>
                <span className="px-2.5 py-0.5 rounded-full bg-blue-600 text-white font-bold">
                  {foundOrder.status}
                </span>
              </div>
              <p>
                <strong>Customer:</strong> {foundOrder.customerName} ({foundOrder.phone})
              </p>
              <p>
                <strong>Address:</strong> {foundOrder.address}
              </p>
              <p>
                <strong>Grand Total:</strong> ৳{Number(foundOrder.grandTotal).toLocaleString()}
              </p>
            </div>
          )}
        </div>
      </div>
    </DemoShell>
  );
}
