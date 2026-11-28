"use client";

import { useState, useEffect, useMemo } from "react";
import { useParams, useSearchParams, useRouter } from "next/navigation";
import DemoShell, { buildDemoHref } from "@/components/DemoStore/DemoShell";
import DemoProductCard from "@/components/DemoStore/DemoProductCard";
import { getDemoData, subscribeDemoData, getDemoWishlist } from "@/lib/demoStore";
import { SlidersHorizontal } from "lucide-react";

export default function DemoProductCatalogPage() {
  const { slug } = useParams();
  const searchParams = useSearchParams();
  const router = useRouter();
  const initialCat = searchParams.get("category") || "ALL";
  const initialSort = searchParams.get("sort") || "featured";

  const [data, setData] = useState(null);
  const [wishlist, setWishlist] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState(initialCat);
  const [sortBy, setSortBy] = useState(initialSort);

  useEffect(() => {
    setSelectedCategory(searchParams.get("category") || "ALL");
    setSortBy(searchParams.get("sort") || "featured");
  }, [searchParams]);

  useEffect(() => {
    setData(getDemoData(slug));
    setWishlist(getDemoWishlist(slug));
    return subscribeDemoData(slug, (u) => setData(u));
  }, [slug]);

  const products = useMemo(() => {
    if (!data?.products) return [];
    let list = data.products.filter((p) => p.status !== false);
    if (selectedCategory !== "ALL") {
      list = list.filter(
        (p) =>
          p.categoryName?.toLowerCase() === selectedCategory.toLowerCase() ||
          String(p.categoryId) === String(selectedCategory)
      );
    }
    if (sortBy === "price-asc") list = [...list].sort((a, b) => Number(a.price) - Number(b.price));
    if (sortBy === "price-desc") list = [...list].sort((a, b) => Number(b.price) - Number(a.price));
    if (sortBy === "newest") list = [...list].sort((a, b) => Number(b.id) - Number(a.id));
    return list;
  }, [data, selectedCategory, sortBy]);

  if (!data) return null;

  return (
    <DemoShell slug={slug}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-200 mb-6">
          <div>
            <span className="text-[11px] font-bold text-blue-600 uppercase tracking-wider">
              {selectedCategory === "ALL" ? "ALL PRODUCTS" : selectedCategory}
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
              {selectedCategory === "ALL" ? "All Gadgets & Gear" : selectedCategory}
            </h1>
            <p className="text-xs text-slate-500 mt-0.5">{products.length} product(s) found</p>
          </div>

          <div className="flex items-center gap-2">
            <SlidersHorizontal size={15} className="text-slate-400" />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="px-3 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-700 bg-white"
            >
              <option value="featured">Sort: Featured</option>
              <option value="newest">Sort: Newest</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
            </select>
          </div>
        </div>

        {/* Category Filter Chips */}
        <div className="flex flex-wrap gap-2 mb-6">
          <button
            onClick={() => {
              setSelectedCategory("ALL");
              router.push(buildDemoHref(slug, "/product"));
            }}
            className={`px-3.5 py-1.5 rounded-full text-xs font-bold cursor-pointer ${
              selectedCategory === "ALL"
                ? "bg-blue-600 text-white"
                : "bg-slate-100 text-slate-700 hover:bg-slate-200"
            }`}
          >
            All Categories
          </button>
          {data.categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => {
                setSelectedCategory(cat.name);
                router.push(buildDemoHref(slug, `/product?category=${encodeURIComponent(cat.name)}`));
              }}
              className={`px-3.5 py-1.5 rounded-full text-xs font-bold cursor-pointer ${
                selectedCategory.toLowerCase() === cat.name.toLowerCase()
                  ? "bg-blue-600 text-white"
                  : "bg-slate-100 text-slate-700 hover:bg-slate-200"
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
          {products.map((p) => (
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
