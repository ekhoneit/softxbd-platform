"use client";

import { useState, useEffect, useMemo } from "react";
import { useParams, useSearchParams } from "next/navigation";
import DemoShell from "@/components/DemoStore/DemoShell";
import DemoProductCard from "@/components/DemoStore/DemoProductCard";
import { getDemoData, subscribeDemoData, getDemoWishlist } from "@/lib/demoStore";

export default function DemoSearchPage() {
  const { slug } = useParams();
  const searchParams = useSearchParams();
  const q = (searchParams.get("q") || "").trim();

  const [data, setData] = useState(null);
  const [wishlist, setWishlist] = useState([]);

  useEffect(() => {
    setData(getDemoData(slug));
    setWishlist(getDemoWishlist(slug));
    return subscribeDemoData(slug, (u) => setData(u));
  }, [slug]);

  const results = useMemo(() => {
    if (!data?.products) return [];
    const term = q.toLowerCase();
    return data.products.filter(
      (p) =>
        p.status !== false &&
        (!term ||
          p.productName.toLowerCase().includes(term) ||
          (p.brand || "").toLowerCase().includes(term) ||
          (p.categoryName || "").toLowerCase().includes(term) ||
          (p.sku || "").toLowerCase().includes(term))
    );
  }, [data, q]);

  if (!data) return null;

  return (
    <DemoShell slug={slug}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-6">
          <span className="text-[11px] font-bold text-blue-600 uppercase">SEARCH RESULTS</span>
          <h1 className="text-2xl font-extrabold text-slate-900">
            {q ? `Results for "${q}"` : "Search Products"}
          </h1>
          <p className="text-xs text-slate-500 mt-1">{results.length} matching product(s)</p>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
          {results.map((p) => (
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
