"use client";

import { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { toast } from "react-hot-toast";
import {
  Sparkles,
  ShieldCheck,
  Award,
  HeartHandshake,
  ChevronLeft,
  ChevronRight,
  ArrowRight,
  X,
} from "lucide-react";
import DemoShell, { buildDemoHref } from "@/components/DemoStore/DemoShell";
import DemoProductCard from "@/components/DemoStore/DemoProductCard";
import {
  getDemoData,
  subscribeDemoData,
  getDemoWishlist,
  getDemoCart,
  saveDemoCart,
} from "@/lib/demoStore";

export default function DemoStorefrontClient({ slug = "gadget-gear" }) {
  const router = useRouter();
  const [data, setData] = useState(null);
  const [wishlist, setWishlist] = useState([]);
  const [currentSlide, setCurrentSlide] = useState(0);
  const [quickViewProduct, setQuickViewProduct] = useState(null);

  useEffect(() => {
    setData(getDemoData(slug));
    setWishlist(getDemoWishlist(slug));
    return subscribeDemoData(slug, (updated) => {
      setData(updated);
      setWishlist(getDemoWishlist(slug));
    });
  }, [slug]);

  const activeSliders = useMemo(() => {
    if (!data?.heroSliders) return [];
    return [...data.heroSliders].sort(
      (a, b) => (Number(a.priority) || 0) - (Number(b.priority) || 0)
    );
  }, [data]);

  useEffect(() => {
    if (activeSliders.length <= 1) return;
    const t = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % activeSliders.length);
    }, 6000);
    return () => clearInterval(t);
  }, [activeSliders.length]);

  const activeProducts = useMemo(
    () => (data?.products || []).filter((p) => p.status !== false),
    [data]
  );

  const newArrivals = useMemo(() => {
    const tagged = activeProducts.filter((p) => p.isNewArrival);
    return tagged.length > 0 ? tagged : activeProducts.slice(0, 8);
  }, [activeProducts]);

  if (!data) {
    return (
      <DemoShell slug={slug}>
        <div className="min-h-[60vh] flex items-center justify-center">
          <div className="w-8 h-8 rounded-full border-3 border-blue-600 border-t-transparent animate-spin" />
        </div>
      </DemoShell>
    );
  }

  const { storeSettings, categories = [], collections = [], bentoCards = [], midBanners = [] } = data;
  const activeCategories = categories.filter((c) => c.status !== false);
  const activeSlide = activeSliders[currentSlide] || activeSliders[0] || null;
  const activeBento = [...bentoCards].sort((a, b) => (a.priority || 0) - (b.priority || 0));

  const categoryShowcase = activeCategories
    .map((cat) => ({
      category: cat,
      products: activeProducts.filter(
        (p) => Number(p.categoryId) === Number(cat.id) || p.categoryName === cat.name
      ),
    }))
    .filter((entry) => entry.products.length > 0);

  return (
    <DemoShell slug={slug}>
      {/* 1. HOME HERO SECTION */}
      <section className="w-full py-4 sm:py-6 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {activeSlide && (
            <div className="relative w-full rounded-2xl sm:rounded-3xl overflow-hidden shadow-md border border-slate-200/80 bg-gradient-to-br from-slate-900 via-blue-950 to-slate-900 min-h-[380px] sm:min-h-[320px] md:aspect-[2.68/1] flex items-center">
              <div className="relative z-10 w-full p-6 sm:p-10 md:p-14 flex flex-col md:flex-row items-center justify-between gap-6 sm:gap-8 pb-12 sm:pb-8">
                <div className="absolute -top-20 -left-20 w-72 h-72 bg-blue-500/20 rounded-full blur-3xl pointer-events-none" />
                <div className="absolute -bottom-20 -right-20 w-72 h-72 bg-indigo-500/20 rounded-full blur-3xl pointer-events-none" />

                <div className="w-full md:w-3/5 text-white z-10 text-center md:text-left">
                  {activeSlide.badge && (
                    <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 backdrop-blur-md border border-white/15 text-blue-200 text-[10px] sm:text-[11px] font-bold tracking-wider uppercase mb-3">
                      <Sparkles size={11} className="text-blue-400" />
                      <span>{activeSlide.badge}</span>
                    </div>
                  )}
                  <h1 className="text-xl sm:text-3xl md:text-5xl font-extrabold tracking-tight text-white leading-tight mb-2.5">
                    {activeSlide.title}
                  </h1>
                  {activeSlide.sub_title && (
                    <p className="text-xs sm:text-sm md:text-base text-slate-300 max-w-xl mx-auto md:mx-0 mb-5 line-clamp-2 leading-relaxed">
                      {activeSlide.sub_title}
                    </p>
                  )}
                  <div className="flex flex-wrap items-center justify-center md:justify-start gap-3">
                    <Link
                      href={buildDemoHref(slug, activeSlide.link || "/product")}
                      className="inline-flex items-center gap-2 px-5 py-2.5 sm:px-6 sm:py-3 rounded-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white text-xs sm:text-sm font-bold shadow-lg transition-all active:scale-95"
                    >
                      <span>Shop Now</span>
                      <ArrowRight size={14} />
                    </Link>
                    <Link
                      href={buildDemoHref(slug, activeSlide.categoryLink || "/product")}
                      className="px-4 py-2.5 sm:px-5 sm:py-3 rounded-full bg-white/10 hover:bg-white/20 text-white text-xs sm:text-sm font-semibold backdrop-blur-sm transition-colors border border-white/10"
                    >
                      Browse Categories
                    </Link>
                  </div>
                </div>

                {/* Right 1:1 Product Card */}
                <div className="w-full md:w-2/5 flex justify-center items-center z-10">
                  <Link
                    href={buildDemoHref(slug, activeSlide.link || "/product")}
                    className="relative aspect-square w-48 sm:w-64 md:w-72 rounded-3xl p-4 bg-white/10 backdrop-blur-md border border-white/20 shadow-2xl flex items-center justify-center"
                  >
                    <div className="relative w-full h-full rounded-2xl overflow-hidden bg-white flex items-center justify-center p-4">
                      <Image
                        src={activeSlide.image}
                        alt={activeSlide.title || "Featured"}
                        width={260}
                        height={260}
                        className="object-contain max-h-full"
                      />
                    </div>
                    {activeSlide.price && (
                      <div className="absolute -bottom-2.5 -right-2.5 bg-white text-slate-900 px-3.5 py-1.5 rounded-xl shadow-xl border border-slate-100 flex flex-col items-center z-20">
                        <span className="text-[9px] uppercase font-bold text-slate-400">
                          Special Price
                        </span>
                        <span className="text-sm font-black text-blue-600">
                          ৳{Number(activeSlide.price).toLocaleString()}
                        </span>
                      </div>
                    )}
                  </Link>
                </div>
              </div>

              {activeSliders.length > 1 && (
                <>
                  <button
                    onClick={() =>
                      setCurrentSlide(
                        (prev) => (prev - 1 + activeSliders.length) % activeSliders.length
                      )
                    }
                    className="absolute left-3 sm:left-5 top-1/2 -translate-y-1/2 z-20 w-9 h-9 rounded-full bg-white/15 hover:bg-white/30 text-white backdrop-blur-md flex items-center justify-center cursor-pointer"
                  >
                    <ChevronLeft size={18} />
                  </button>
                  <button
                    onClick={() => setCurrentSlide((prev) => (prev + 1) % activeSliders.length)}
                    className="absolute right-3 sm:right-5 top-1/2 -translate-y-1/2 z-20 w-9 h-9 rounded-full bg-white/15 hover:bg-white/30 text-white backdrop-blur-md flex items-center justify-center cursor-pointer"
                  >
                    <ChevronRight size={18} />
                  </button>
                  <div className="absolute bottom-3.5 left-1/2 -translate-x-1/2 z-20 flex items-center gap-1.5">
                    {activeSliders.map((_, idx) => (
                      <button
                        key={idx}
                        onClick={() => setCurrentSlide(idx)}
                        className={`h-2 rounded-full transition-all cursor-pointer ${
                          idx === currentSlide ? "w-6 bg-white" : "w-2 bg-white/40"
                        }`}
                      />
                    ))}
                  </div>
                </>
              )}
            </div>
          )}

          {/* Value Propositions */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-4 mt-4 sm:mt-5">
            {[
              { icon: Sparkles, title: "100% Authentic Tech", sub: "Sealed Brand Warranty" },
              { icon: ShieldCheck, title: "Official Replacement", sub: "7-Day Easy Check" },
              { icon: Award, title: "Flagship Brands", sub: "Apple, ASUS, Dell, Beats" },
              { icon: HeartHandshake, title: "Nationwide COD", sub: "Pay cash on delivery" },
            ].map((v) => {
              const Icon = v.icon;
              return (
                <div
                  key={v.title}
                  className="flex items-center gap-3 p-3 sm:p-3.5 bg-blue-50/50 hover:bg-blue-50 rounded-xl sm:rounded-2xl border border-blue-100 transition-colors"
                >
                  <div className="w-9 h-9 rounded-xl bg-blue-100 text-blue-600 flex items-center justify-center shrink-0">
                    <Icon size={18} />
                  </div>
                  <div>
                    <h4 className="text-xs sm:text-sm font-bold text-slate-900">{v.title}</h4>
                    <p className="text-[10px] sm:text-[11px] text-slate-500">{v.sub}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 2. SHOP BY CATEGORY (Real Link Navigation) */}
      <section className="py-8 bg-white border-b border-slate-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between mb-5">
            <div>
              <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-blue-600 uppercase tracking-wider">
                <Sparkles size={12} />
                <span>CURATED CATEGORIES</span>
              </span>
              <h2 className="text-xl sm:text-2xl md:text-3xl font-extrabold text-slate-900 tracking-tight mt-0.5">
                Shop by Category
              </h2>
            </div>
            <Link
              href={buildDemoHref(slug, "/product")}
              className="text-xs font-bold text-blue-600 hover:underline flex items-center gap-1"
            >
              <span>All Products</span>
              <ArrowRight size={13} />
            </Link>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3.5 sm:gap-4">
            {activeCategories.map((cat) => (
              <Link
                key={cat.id}
                href={buildDemoHref(slug, `/product?category=${encodeURIComponent(cat.name)}`)}
                className="group bg-slate-50 hover:bg-blue-50/60 border border-slate-200/80 hover:border-blue-300 rounded-2xl p-4 flex flex-col items-center text-center transition-all"
              >
                <div className="w-20 h-20 rounded-2xl bg-white p-2 mb-3 flex items-center justify-center shadow-2xs group-hover:scale-105 transition-transform">
                  <Image
                    src={cat.image}
                    alt={cat.name}
                    width={72}
                    height={72}
                    className="object-contain max-h-16"
                  />
                </div>
                <span className="text-xs sm:text-sm font-bold text-slate-800 group-hover:text-blue-700">
                  {cat.name}
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 3. NEW ARRIVALS SECTION */}
      <section className="py-8 bg-white border-b border-slate-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between mb-5">
            <div>
              <span className="text-[11px] font-bold text-blue-600 uppercase tracking-wider">
                JUST LANDED
              </span>
              <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
                New Arrivals
              </h2>
            </div>
            <Link
              href={buildDemoHref(slug, "/product?sort=newest")}
              className="text-xs font-bold text-blue-600 hover:underline flex items-center gap-1"
            >
              <span>View all</span>
              <ArrowRight size={13} />
            </Link>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3.5 sm:gap-4">
            {newArrivals.slice(0, 5).map((p) => (
              <DemoProductCard
                key={p.id}
                slug={slug}
                product={p}
                wishlist={wishlist}
                onWishlistChange={setWishlist}
                onQuickView={setQuickViewProduct}
              />
            ))}
          </div>
        </div>
      </section>

      {/* 4. CURATED COLLECTIONS */}
      <section className="py-10 sm:py-12 bg-slate-50/70 border-b border-slate-200/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          {collections
            .filter((c) => c.status !== false)
            .map((col, idx) => {
              const colProducts = (col.productIds || [])
                .map((pid) => activeProducts.find((p) => Number(p.id) === Number(pid)))
                .filter(Boolean);
              if (colProducts.length === 0) return null;

              return (
                <div key={col.id}>
                  <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-6">
                    <div>
                      <div className="inline-flex items-center gap-1.5 text-[10px] sm:text-[11px] font-bold text-blue-700 uppercase tracking-wider mb-1">
                        <Sparkles size={12} />
                        <span>EXCLUSIVE CURATED EDIT #{idx + 1}</span>
                      </div>
                      <h2 className="text-xl sm:text-2xl md:text-3xl font-extrabold text-slate-900 tracking-tight">
                        {col.name}
                      </h2>
                    </div>

                    <Link
                      href={buildDemoHref(slug, `/collections/${col.slug}`)}
                      className="self-start sm:self-auto inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white border border-slate-200 hover:border-blue-400 text-xs font-bold text-slate-800 hover:text-blue-600 transition-all shadow-2xs"
                    >
                      <span>Explore Collection</span>
                      <ArrowRight size={13} />
                    </Link>
                  </div>

                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-5">
                    {colProducts.slice(0, 4).map((product) => (
                      <DemoProductCard
                        key={product.id}
                        slug={slug}
                        product={product}
                        wishlist={wishlist}
                        onWishlistChange={setWishlist}
                        onQuickView={setQuickViewProduct}
                      />
                    ))}
                  </div>
                </div>
              );
            })}
        </div>
      </section>

      {/* 5. MID BANNER #1 */}
      {midBanners[0] && (
        <section className="py-5 bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="relative rounded-3xl overflow-hidden bg-gradient-to-r from-slate-900 via-blue-950 to-slate-900 border border-slate-200 p-6 sm:p-10 md:p-12 flex flex-col md:flex-row items-center justify-between gap-6 text-white">
              <div className="max-w-xl z-10">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 border border-white/20 text-blue-200 text-[10px] font-bold uppercase tracking-wider mb-3">
                  <Sparkles size={11} className="text-blue-400" />
                  <span>{midBanners[0].category}</span>
                </span>
                <h2 className="text-xl sm:text-3xl font-extrabold mb-2">{midBanners[0].title}</h2>
                <p className="text-xs sm:text-sm text-slate-300 mb-5">{midBanners[0].sub_title}</p>
                <Link
                  href={buildDemoHref(slug, midBanners[0].link || "/product")}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-blue-600 hover:bg-blue-500 text-white text-xs sm:text-sm font-bold shadow-md transition-all"
                >
                  <span>Explore Collection</span>
                  <ArrowRight size={14} />
                </Link>
              </div>
              <div className="w-40 h-40 sm:w-52 sm:h-52 rounded-2xl bg-white/10 p-3 flex items-center justify-center shrink-0">
                <Image
                  src={midBanners[0].image}
                  alt={midBanners[0].title}
                  width={180}
                  height={180}
                  className="object-contain max-h-full"
                />
              </div>
            </div>
          </div>
        </section>
      )}

      {/* 6. BENTO IMAGE GALLERY */}
      {activeBento.length > 0 && (
        <section className="py-10 sm:py-12 bg-white border-b border-slate-100">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-xl mx-auto mb-8">
              <div className="inline-flex items-center gap-1.5 text-[11px] font-bold text-blue-600 uppercase tracking-wider mb-1">
                <Sparkles size={13} />
                <span>SIGNATURE TECH & GALLERY</span>
              </div>
              <h2 className="text-xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
                {storeSettings.siteTitle} Bento Gallery
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
              {activeBento[0] && (
                <Link
                  href={buildDemoHref(slug, activeBento[0].link || "/product")}
                  className="group relative md:col-span-7 h-[260px] sm:h-[320px] rounded-3xl overflow-hidden border border-slate-200 bg-gradient-to-br from-slate-900 to-blue-950 flex items-center justify-end p-6 shadow-xs hover:shadow-xl transition-all"
                >
                  <Image
                    src={activeBento[0].image}
                    alt={activeBento[0].title}
                    width={280}
                    height={280}
                    className="object-contain max-h-56 mr-4 group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/35 to-transparent pointer-events-none" />
                  <div className="absolute bottom-0 inset-x-0 p-6 text-white z-10">
                    <span className="px-2.5 py-0.5 rounded-full bg-blue-600 text-[10px] font-bold uppercase tracking-wider">
                      {activeBento[0].category}
                    </span>
                    <h3 className="text-lg sm:text-2xl font-bold mt-2">{activeBento[0].title}</h3>
                    <p className="text-xs sm:text-sm text-slate-300 mt-1 line-clamp-1">
                      {activeBento[0].sub_title}
                    </p>
                  </div>
                </Link>
              )}

              {activeBento[1] && (
                <Link
                  href={buildDemoHref(slug, activeBento[1].link || "/product")}
                  className="group relative md:col-span-5 h-[260px] sm:h-[320px] rounded-3xl overflow-hidden border border-slate-200 bg-gradient-to-br from-blue-950 to-slate-900 flex items-center justify-center p-6 shadow-xs hover:shadow-xl transition-all"
                >
                  <Image
                    src={activeBento[1].image}
                    alt={activeBento[1].title}
                    width={240}
                    height={240}
                    className="object-contain max-h-48 group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/35 to-transparent pointer-events-none" />
                  <div className="absolute bottom-0 inset-x-0 p-6 text-white z-10">
                    <span className="px-2.5 py-0.5 rounded-full bg-blue-600 text-[10px] font-bold uppercase tracking-wider">
                      {activeBento[1].category}
                    </span>
                    <h3 className="text-lg font-bold mt-2">{activeBento[1].title}</h3>
                    <p className="text-xs text-slate-300 mt-1 line-clamp-1">
                      {activeBento[1].sub_title}
                    </p>
                  </div>
                </Link>
              )}

              {activeBento.slice(2, 5).map((card) => (
                <Link
                  key={card.id}
                  href={buildDemoHref(slug, card.link || "/product")}
                  className="group relative md:col-span-4 h-[230px] sm:h-[260px] rounded-3xl overflow-hidden border border-slate-200 bg-gradient-to-br from-slate-800 to-slate-950 flex items-center justify-center p-5 shadow-xs hover:shadow-xl transition-all"
                >
                  <Image
                    src={card.image}
                    alt={card.title}
                    width={180}
                    height={180}
                    className="object-contain max-h-40 group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/35 to-transparent pointer-events-none" />
                  <div className="absolute bottom-0 inset-x-0 p-5 text-white z-10">
                    <span className="px-2 py-0.5 rounded-full bg-blue-600 text-[10px] font-bold uppercase tracking-wider">
                      {card.category}
                    </span>
                    <h3 className="text-base font-bold mt-1.5 line-clamp-1">{card.title}</h3>
                    <p className="text-xs text-slate-300 mt-0.5 line-clamp-1">{card.sub_title}</p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 7. CATEGORY-WISE PRODUCT SHOWCASES (Glow-style) */}
      {categoryShowcase.map(({ category, products }, idx) => (
        <div key={category.id}>
          <section className="py-8 bg-white border-b border-slate-100">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="flex items-end justify-between gap-3 mb-5">
                <div>
                  <span className="text-[11px] font-bold text-blue-600 uppercase tracking-wider block">
                    EXPLORE CATEGORY
                  </span>
                  <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
                    {category.name}
                  </h2>
                </div>
                <Link
                  href={buildDemoHref(slug, `/product?category=${encodeURIComponent(category.name)}`)}
                  className="text-xs font-bold text-blue-600 hover:underline flex items-center gap-1"
                >
                  <span>View all</span>
                  <ArrowRight size={12} />
                </Link>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3.5 sm:gap-4">
                {products.slice(0, 5).map((p) => (
                  <DemoProductCard
                    key={p.id}
                    slug={slug}
                    product={p}
                    wishlist={wishlist}
                    onWishlistChange={setWishlist}
                    onQuickView={setQuickViewProduct}
                  />
                ))}
              </div>
            </div>
          </section>

          {idx === 1 && midBanners[1] && (
            <section className="py-5 bg-white">
              <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="relative rounded-3xl overflow-hidden bg-gradient-to-r from-blue-950 via-slate-900 to-indigo-950 border border-slate-200 p-6 sm:p-10 flex flex-col md:flex-row items-center justify-between gap-6 text-white">
                  <div className="max-w-xl">
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 text-blue-200 text-[10px] font-bold uppercase tracking-wider mb-2.5">
                      <Sparkles size={11} className="text-blue-400" />
                      <span>{midBanners[1].category}</span>
                    </span>
                    <h2 className="text-xl sm:text-3xl font-extrabold mb-2">{midBanners[1].title}</h2>
                    <p className="text-xs sm:text-sm text-slate-300 mb-4">{midBanners[1].sub_title}</p>
                    <Link
                      href={buildDemoHref(slug, midBanners[1].link || "/product")}
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-blue-600 hover:bg-blue-500 text-white text-xs sm:text-sm font-bold"
                    >
                      <span>Shop Wireless Power</span>
                      <ArrowRight size={14} />
                    </Link>
                  </div>
                  <div className="w-40 h-40 rounded-2xl bg-white/10 p-3 flex items-center justify-center shrink-0">
                    <Image
                      src={midBanners[1].image}
                      alt={midBanners[1].title}
                      width={160}
                      height={160}
                      className="object-contain max-h-full"
                    />
                  </div>
                </div>
              </div>
            </section>
          )}
        </div>
      ))}

      {/* 8. ALL PRODUCTS PREVIEW */}
      <section className="py-10 bg-slate-50/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between mb-6">
            <div>
              <span className="text-[11px] font-bold text-blue-600 uppercase tracking-wider">
                FULL CATALOG ({activeProducts.length})
              </span>
              <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900">
                All Products
              </h2>
            </div>
            <Link
              href={buildDemoHref(slug, "/product")}
              className="px-4 py-2 rounded-full bg-white border border-slate-200 hover:border-blue-400 text-xs font-bold text-slate-800 hover:text-blue-600 flex items-center gap-1"
            >
              <span>Open Full Catalog</span>
              <ArrowRight size={13} />
            </Link>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3.5 sm:gap-4">
            {activeProducts.map((p) => (
              <DemoProductCard
                key={p.id}
                slug={slug}
                product={p}
                wishlist={wishlist}
                onWishlistChange={setWishlist}
                onQuickView={setQuickViewProduct}
              />
            ))}
          </div>
        </div>
      </section>

      {/* QUICK VIEW MODAL */}
      {quickViewProduct && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-2xl w-full p-6 relative shadow-2xl grid grid-cols-1 sm:grid-cols-2 gap-6">
            <button
              onClick={() => setQuickViewProduct(null)}
              className="absolute top-4 right-4 p-2 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-600 cursor-pointer"
            >
              <X size={16} />
            </button>
            <div className="rounded-2xl bg-slate-50 p-6 flex items-center justify-center">
              <Image
                src={quickViewProduct.images?.[0] || ""}
                alt={quickViewProduct.productName}
                width={260}
                height={260}
                className="object-contain max-h-56"
              />
            </div>
            <div className="flex flex-col justify-between">
              <div>
                <span className="text-[11px] font-bold uppercase text-blue-600">
                  {quickViewProduct.brand} • {quickViewProduct.categoryName}
                </span>
                <h3 className="text-xl font-extrabold text-slate-900 mt-1">
                  {quickViewProduct.productName}
                </h3>
                <p className="text-xs text-slate-500 mt-1">SKU: {quickViewProduct.sku}</p>
                <div className="flex items-baseline gap-2 mt-3">
                  <span className="text-2xl font-black text-blue-600">
                    ৳{Number(quickViewProduct.price).toLocaleString()}
                  </span>
                  {Number(quickViewProduct.regularPrice) > Number(quickViewProduct.price) && (
                    <span className="text-sm text-slate-400 line-through">
                      ৳{Number(quickViewProduct.regularPrice).toLocaleString()}
                    </span>
                  )}
                </div>
                <p className="text-xs sm:text-sm text-slate-600 mt-3 leading-relaxed">
                  {quickViewProduct.description}
                </p>
              </div>
              <div className="mt-6 grid grid-cols-2 gap-2.5">
                <button
                  onClick={() => {
                    const cart = getDemoCart(slug);
                    const ex = cart.find((i) => i.productId === quickViewProduct.id);
                    const next = ex
                      ? cart.map((i) =>
                          i.productId === quickViewProduct.id ? { ...i, quantity: i.quantity + 1 } : i
                        )
                      : [
                          ...cart,
                          {
                            productId: quickViewProduct.id,
                            productName: quickViewProduct.productName,
                            sku: quickViewProduct.sku,
                            price: Number(quickViewProduct.price),
                            image: quickViewProduct.images?.[0] || "",
                            quantity: 1,
                          },
                        ];
                    saveDemoCart(slug, next);
                    toast.success("Added to cart");
                    setQuickViewProduct(null);
                  }}
                  className="py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold cursor-pointer"
                >
                  Add to Cart
                </button>
                <Link
                  href={buildDemoHref(slug, `/product/${quickViewProduct.slug}`)}
                  className="py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold text-center"
                >
                  Full Details
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}
    </DemoShell>
  );
}
