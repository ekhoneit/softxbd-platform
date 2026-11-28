"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowRight, Sparkles } from "lucide-react";
import DemoShell, { buildDemoHref } from "@/components/DemoStore/DemoShell";
import DemoProductCard from "@/components/DemoStore/DemoProductCard";
import { getDemoData, subscribeDemoData, getDemoWishlist } from "@/lib/demoStore";

export default function DemoCollectionsPage() {
  const { slug } = useParams();
  const [data, setData] = useState(null);
  const [wishlist, setWishlist] = useState([]);

  useEffect(() => {
    setData(getDemoData(slug));
    setWishlist(getDemoWishlist(slug));
    return subscribeDemoData(slug, (u) => setData(u));
  }, [slug]);

  if (!data) return null;

  return (
    <DemoShell slug={slug}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-12">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-bold text-blue-600 uppercase">
            <Sparkles size={13} />
            <span>ALL CURATED COLLECTIONS</span>
          </span>
          <h1 className="text-2xl sm:text-4xl font-extrabold text-slate-900 mt-1">
            Curated Tech Collections
          </h1>
        </div>

        {data.collections
          .filter((c) => c.status !== false)
          .map((col) => {
            const items = (col.productIds || [])
              .map((pid) => data.products.find((p) => Number(p.id) === Number(pid) && p.status !== false))
              .filter(Boolean);
            return (
              <div key={col.id} className="space-y-4">
                <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                  <h2 className="text-xl font-extrabold text-slate-900">{col.name}</h2>
                  <Link
                    href={buildDemoHref(slug, `/collections/${col.slug}`)}
                    className="text-xs font-bold text-blue-600 hover:underline flex items-center gap-1"
                  >
                    <span>View Collection ({items.length})</span>
                    <ArrowRight size={13} />
                  </Link>
                </div>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {items.map((p) => (
                    <DemoProductCard
                      key={p.id}
                      slug={slug}
                      product={p}
                      wishlist={wishlist}
                      onWishlistChange={setWishlist}
                    />
                  ))}
                </div>
              </div>
            );
          })}
      </div>
    </DemoShell>
  );
}
