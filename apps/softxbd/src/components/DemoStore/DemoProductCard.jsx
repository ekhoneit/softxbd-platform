"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "react-hot-toast";
import { Heart, ShoppingBag, Eye, ShoppingCart } from "lucide-react";
import { getDemoCart, saveDemoCart, toggleDemoWishlist } from "@/lib/demoStore";
import { buildDemoHref } from "@/components/DemoStore/DemoShell";

export default function DemoProductCard({
  slug = "gadget-gear",
  product,
  wishlist = [],
  onWishlistChange,
  onQuickView,
}) {
  const router = useRouter();
  if (!product) return null;

  const isWish = wishlist.includes(product.id);
  const hasDisc = Number(product.regularPrice) > Number(product.price);
  const pct = hasDisc
    ? Math.round(((product.regularPrice - product.price) / product.regularPrice) * 100)
    : 0;

  const handleAddToCart = (e) => {
    e.preventDefault();
    e.stopPropagation();
    const cart = getDemoCart(slug);
    const existing = cart.find((i) => i.productId === product.id);
    const next = existing
      ? cart.map((i) => (i.productId === product.id ? { ...i, quantity: i.quantity + 1 } : i))
      : [
          ...cart,
          {
            productId: product.id,
            productName: product.productName,
            sku: product.sku,
            price: Number(product.price),
            image: product.images?.[0] || "",
            quantity: 1,
          },
        ];
    saveDemoCart(slug, next);
    toast.success(`${product.productName} added to cart`);
  };

  const handleBuyNow = (e) => {
    e.preventDefault();
    e.stopPropagation();
    const cart = getDemoCart(slug);
    if (!cart.find((i) => i.productId === product.id)) {
      saveDemoCart(slug, [
        ...cart,
        {
          productId: product.id,
          productName: product.productName,
          sku: product.sku,
          price: Number(product.price),
          image: product.images?.[0] || "",
          quantity: 1,
        },
      ]);
    }
    router.push(buildDemoHref(slug, "/checkout"));
  };

  const handleToggleWishlist = (e) => {
    e.preventDefault();
    e.stopPropagation();
    const next = toggleDemoWishlist(slug, product.id);
    if (onWishlistChange) onWishlistChange(next);
    toast.success(isWish ? "Removed from wishlist" : "Added to wishlist");
  };

  return (
    <div className="group bg-white rounded-2xl border border-slate-200/90 hover:border-blue-400 p-3 flex flex-col justify-between shadow-2xs hover:shadow-xl transition-all duration-300">
      <Link
        href={buildDemoHref(slug, `/product/${product.slug}`)}
        className="relative w-full aspect-square rounded-xl bg-slate-50 p-3 flex items-center justify-center overflow-hidden"
      >
        {hasDisc && (
          <span className="absolute top-2 left-2 z-10 px-2 py-0.5 rounded-full bg-gradient-to-r from-blue-600 to-indigo-700 text-white text-[10px] font-black">
            -{pct}% OFF
          </span>
        )}
        <button
          type="button"
          onClick={handleToggleWishlist}
          className="absolute top-2 right-2 z-10 w-7 h-7 rounded-full bg-white/95 border border-slate-200 flex items-center justify-center text-slate-600 hover:text-rose-500 cursor-pointer"
          aria-label="Wishlist"
        >
          <Heart size={13} className={isWish ? "fill-rose-500 text-rose-500" : ""} />
        </button>
        <Image
          src={product.images?.[0] || ""}
          alt={product.productName}
          width={200}
          height={200}
          className="object-contain max-h-full group-hover:scale-105 transition-transform duration-300"
        />
      </Link>

      <div className="pt-3 flex-1 flex flex-col justify-between">
        <div>
          <p className="text-[10px] font-bold uppercase text-blue-600 truncate">
            {product.brand} • {product.categoryName}
          </p>
          <Link href={buildDemoHref(slug, `/product/${product.slug}`)}>
            <h3 className="text-xs sm:text-sm font-bold text-slate-900 line-clamp-2 mt-0.5 hover:text-blue-700 transition-colors">
              {product.productName}
            </h3>
          </Link>
        </div>

        <div className="mt-2.5">
          <div className="flex items-baseline gap-1.5 mb-2.5">
            <span className="text-sm sm:text-base font-black text-slate-900">
              ৳{Number(product.price).toLocaleString()}
            </span>
            {hasDisc && (
              <span className="text-[11px] text-slate-400 line-through">
                ৳{Number(product.regularPrice).toLocaleString()}
              </span>
            )}
          </div>

          <div className="flex gap-1.5">
            <button
              type="button"
              onClick={handleAddToCart}
              className="flex-1 py-1.5 px-2 rounded-lg bg-blue-50 hover:bg-blue-600 text-blue-700 hover:text-white text-[11px] font-bold flex items-center justify-center gap-1 transition-colors cursor-pointer"
            >
              <ShoppingCart size={12} />
              <span>Add</span>
            </button>
            <button
              type="button"
              onClick={handleBuyNow}
              className="flex-1 py-1.5 px-2 rounded-lg bg-slate-900 hover:bg-blue-700 text-white text-[11px] font-bold flex items-center justify-center gap-1 transition-colors cursor-pointer"
            >
              <ShoppingBag size={12} />
              <span>Buy Now</span>
            </button>
            {onQuickView && (
              <button
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  onQuickView(product);
                }}
                className="p-1.5 rounded-lg border border-slate-200 hover:border-blue-400 text-slate-600 hover:text-blue-600 cursor-pointer"
                aria-label="Quick view"
              >
                <Eye size={13} />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
