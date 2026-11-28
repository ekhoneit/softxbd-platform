"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import DemoShell, { buildDemoHref } from "@/components/DemoStore/DemoShell";
import DemoProductCard from "@/components/DemoStore/DemoProductCard";
import { getDemoData, subscribeDemoData, getDemoWishlist } from "@/lib/demoStore";

export default function DemoWishlistPage() {
  const { slug } = useParams();
  const [data, setData] = useState(null);
  const [wishlist, setWishlist] = useState([]);

  useEffect(() => {
    setData(getDemoData(slug));
    setWishlist(getDemoWishlist(slug));
    return subscribeDemoData(slug, (u) => {
      setData(u);
      setWishlist(getDemoWishlist(slug));
    });
  }, [slug]);

  if (!data) return null;
  const items = data.products.filter((p) => wishlist.includes(p.id));

  return (
    <DemoShell slug={slug}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <h1 className="text-2xl font-extrabold text-slate-900 mb-6">
          My Wishlist ({items.length})
        </h1>
        {items.length === 0 ? (
          <div className="bg-white rounded-3xl border border-slate-200 p-12 text-center">
            <p className="text-sm text-slate-500">No items saved in your wishlist yet.</p>
            <Link
              href={buildDemoHref(slug, "/product")}
              className="inline-block mt-4 px-5 py-2.5 rounded-xl bg-blue-600 text-white text-xs font-bold"
            >
              Explore Products
            </Link>
          </div>
        ) : (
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
        )}
      </div>
    </DemoShell>
  );
}
