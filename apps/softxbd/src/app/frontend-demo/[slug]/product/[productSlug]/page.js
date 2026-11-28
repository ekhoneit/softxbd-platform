"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { useParams, useRouter } from "next/navigation";
import { toast } from "react-hot-toast";
import {
  ShoppingCart,
  ShoppingBag,
  Heart,
  ShieldCheck,
  Truck,
  CheckCircle2,
  Minus,
  Plus,
  ChevronRight,
} from "lucide-react";
import DemoShell, { buildDemoHref } from "@/components/DemoStore/DemoShell";
import DemoProductCard from "@/components/DemoStore/DemoProductCard";
import {
  getDemoData,
  subscribeDemoData,
  getDemoCart,
  saveDemoCart,
  getDemoWishlist,
  toggleDemoWishlist,
} from "@/lib/demoStore";

export default function DemoProductDetailPage() {
  const { slug, productSlug } = useParams();
  const router = useRouter();
  const [data, setData] = useState(null);
  const [wishlist, setWishlist] = useState([]);
  const [qty, setQty] = useState(1);

  useEffect(() => {
    setData(getDemoData(slug));
    setWishlist(getDemoWishlist(slug));
    return subscribeDemoData(slug, (u) => setData(u));
  }, [slug]);

  if (!data) return null;

  const product = data.products.find(
    (p) => p.slug === productSlug || String(p.id) === String(productSlug)
  );

  if (!product) {
    return (
      <DemoShell slug={slug}>
        <div className="max-w-4xl mx-auto px-4 py-20 text-center">
          <h1 className="text-2xl font-extrabold text-slate-900">Product Not Found</h1>
          <Link
            href={buildDemoHref(slug, "/product")}
            className="inline-block mt-4 px-5 py-2.5 rounded-xl bg-blue-600 text-white text-xs font-bold"
          >
            Back to All Products
          </Link>
        </div>
      </DemoShell>
    );
  }

  const related = data.products
    .filter((p) => p.id !== product.id && p.status !== false)
    .slice(0, 4);
  const isWish = wishlist.includes(product.id);
  const hasDisc = Number(product.regularPrice) > Number(product.price);

  const handleAdd = () => {
    const cart = getDemoCart(slug);
    const ex = cart.find((i) => i.productId === product.id);
    const next = ex
      ? cart.map((i) => (i.productId === product.id ? { ...i, quantity: i.quantity + qty } : i))
      : [
          ...cart,
          {
            productId: product.id,
            productName: product.productName,
            sku: product.sku,
            price: Number(product.price),
            image: product.images?.[0] || "",
            quantity: qty,
          },
        ];
    saveDemoCart(slug, next);
    toast.success(`${product.productName} added to cart`);
  };

  const handleBuyNow = () => {
    handleAdd();
    router.push(buildDemoHref(slug, "/checkout"));
  };

  return (
    <DemoShell slug={slug}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Breadcrumbs */}
        <nav className="flex items-center gap-1.5 text-xs text-slate-500 mb-6 flex-wrap">
          <Link href={buildDemoHref(slug)} className="hover:text-blue-600">
            Home
          </Link>
          <ChevronRight size={13} />
          <Link
            href={buildDemoHref(slug, `/product?category=${encodeURIComponent(product.categoryName)}`)}
            className="hover:text-blue-600"
          >
            {product.categoryName}
          </Link>
          <ChevronRight size={13} />
          <span className="font-semibold text-slate-800 truncate">{product.productName}</span>
        </nav>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 bg-white rounded-3xl border border-slate-200 p-6 sm:p-8">
          {/* Image */}
          <div className="lg:col-span-5 rounded-2xl bg-slate-50 p-8 flex items-center justify-center border border-slate-100">
            <Image
              src={product.images?.[0] || ""}
              alt={product.productName}
              width={380}
              height={380}
              className="object-contain max-h-80"
            />
          </div>

          {/* Info */}
          <div className="lg:col-span-7 flex flex-col justify-between space-y-5">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <span className="px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-700 text-[11px] font-bold uppercase">
                  {product.brand}
                </span>
                <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-[11px] font-bold">
                  In Stock ({product.quantity} pcs)
                </span>
              </div>

              <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 leading-tight">
                {product.productName}
              </h1>
              <p className="text-xs font-mono text-slate-400 mt-1">SKU: {product.sku}</p>

              <div className="flex items-baseline gap-3 mt-4">
                <span className="text-3xl font-black text-blue-600">
                  ৳{Number(product.price).toLocaleString()}
                </span>
                {hasDisc && (
                  <span className="text-lg text-slate-400 line-through">
                    ৳{Number(product.regularPrice).toLocaleString()}
                  </span>
                )}
              </div>

              <p className="text-sm text-slate-600 leading-relaxed mt-4">{product.description}</p>
            </div>

            <div className="space-y-4 pt-4 border-t border-slate-100">
              <div className="flex flex-wrap items-center gap-3">
                <div className="flex items-center border border-slate-200 rounded-xl overflow-hidden">
                  <button
                    onClick={() => setQty((q) => Math.max(1, q - 1))}
                    className="px-3 py-2.5 bg-slate-50 hover:bg-slate-100 cursor-pointer"
                  >
                    <Minus size={14} />
                  </button>
                  <span className="px-4 text-sm font-bold">{qty}</span>
                  <button
                    onClick={() => setQty((q) => q + 1)}
                    className="px-3 py-2.5 bg-slate-50 hover:bg-slate-100 cursor-pointer"
                  >
                    <Plus size={14} />
                  </button>
                </div>

                <button
                  onClick={handleAdd}
                  className="flex-1 py-3 px-5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-bold flex items-center justify-center gap-2 cursor-pointer"
                >
                  <ShoppingCart size={16} />
                  <span>Add to Cart</span>
                </button>

                <button
                  onClick={handleBuyNow}
                  className="flex-1 py-3 px-5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-sm font-bold flex items-center justify-center gap-2 cursor-pointer"
                >
                  <ShoppingBag size={16} />
                  <span>Order Now (COD)</span>
                </button>

                <button
                  onClick={() => {
                    setWishlist(toggleDemoWishlist(slug, product.id));
                    toast.success(isWish ? "Removed from wishlist" : "Added to wishlist");
                  }}
                  className="p-3 rounded-xl border border-slate-200 hover:border-rose-300 cursor-pointer"
                >
                  <Heart size={18} className={isWish ? "fill-rose-500 text-rose-500" : "text-slate-600"} />
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
                <div className="p-3 rounded-xl bg-slate-50 flex items-center gap-2">
                  <Truck size={15} className="text-blue-600 shrink-0" />
                  <span>Inside Dhaka ৳70 • Outside ৳130</span>
                </div>
                <div className="p-3 rounded-xl bg-slate-50 flex items-center gap-2">
                  <ShieldCheck size={15} className="text-blue-600 shrink-0" />
                  <span>Official Brand Warranty</span>
                </div>
                <div className="p-3 rounded-xl bg-slate-50 flex items-center gap-2">
                  <CheckCircle2 size={15} className="text-blue-600 shrink-0" />
                  <span>100% Authentic Sealed Box</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Related */}
        {related.length > 0 && (
          <div className="mt-12">
            <h2 className="text-xl font-extrabold text-slate-900 mb-5">You May Also Like</h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {related.map((p) => (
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
        )}
      </div>
    </DemoShell>
  );
}
