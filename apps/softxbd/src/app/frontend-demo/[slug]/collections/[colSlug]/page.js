"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, Sparkles } from "lucide-react";
import DemoShell, { buildDemoHref } from "@/components/DemoStore/DemoShell";
import DemoProductCard from "@/components/DemoStore/DemoProductCard";
import { getDemoData, subscribeDemoData, getDemoWishlist } from "@/lib/demoStore";

export default function DemoCollectionDetailPage() {
  const { slug, colSlug } = useParams();
  const [data, setData] = useState(null);
  const [wishlist, setWishlist] = useState([]);

  useEffect(() => {
    setData(getDemoData(slug));
    setWishlist(getDemoWishlist(slug));
    return subscribeDemoData(slug, (u) => setData(u));
  }, [slug]);

  if (!data) return null;

  const col = data.collections.find((c) => c.slug === colSlug);
  const items = col
    ? (col.productIds || [])
        .map((pid) => data.products.find((p) => Number(p.id) === Number(pid) && p.status !== false))
        .filter(Boolean)
    : [];

  return (
    <DemoShell slug={slug}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <Link
          href={buildDemoHref(slug, "/collections")}
          className="inline-flex items-center gap-1.5 text-xs font-bold text-blue-600 hover:underline mb-4"
        >
          <ArrowLeft size={14} />
          <span>All Collections</span>
        </Link>

        <div className="mb-8">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold text-blue-600 uppercase">
            <Sparkles size={12} />
            <span>CURATED COLLECTION</span>
          </span>
          <h1 className="text-2xl sm:text-4xl font-extrabold text-slate-900 mt-1">
            {col ? col.name : "Collection Not Found"}
          </h1>
          <p className="text-xs text-slate-500 mt-1">{items.length} curated item(s)</p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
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
    </DemoShell>
  );
}
