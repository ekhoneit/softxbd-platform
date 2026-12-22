"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { toast } from "react-hot-toast";
import {
  Search,
  ShoppingCart,
  Heart,
  User,
  SlidersHorizontal,
  RotateCcw,
  ArrowLeft,
  Cpu,
  Sparkles,
  Phone,
  Truck,
  ChevronDown,
  X,
  Plus,
  Minus,
  Trash2,
  Menu,
  Mail,
  MapPin,
  HelpCircle,
  Bell,
  Clock,
  CheckCircle2,
  Gift,
  ArrowRight,
} from "lucide-react";
import {
  getDemoData,
  subscribeDemoData,
  resetDemoData,
  getDemoCart,
  saveDemoCart,
  getDemoWishlist,
} from "@/lib/demoStore";

export function buildDemoHref(slug, path = "") {
  if (!path || path === "/") return `/frontend-demo/${slug}`;
  if (path.startsWith("http") || path.startsWith(`/frontend-demo/${slug}`)) return path;
  const normalized = path.startsWith("/") ? path : `/${path}`;
  return `/frontend-demo/${slug}${normalized}`;
}

export default function DemoShell({ slug = "gadget-gear", children }) {
  const router = useRouter();
  const [data, setData] = useState(null);
  const [cart, setCart] = useState([]);
  const [wishlist, setWishlist] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [searchCat, setSearchCat] = useState("All");
  const [cartOpen, setCartOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [allCatOpen, setAllCatOpen] = useState(false);
  const [hoverCat, setHoverCat] = useState(null);
  const dropdownRef = useRef(null);

  useEffect(() => {
    setData(getDemoData(slug));
    setCart(getDemoCart(slug));
    setWishlist(getDemoWishlist(slug));

    return subscribeDemoData(slug, (updated) => {
      setData(updated);
      setCart(getDemoCart(slug));
      setWishlist(getDemoWishlist(slug));
    });
  }, [slug]);

  useEffect(() => {
    const handleOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setAllCatOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, []);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const q = searchTerm.trim();
    if (!q && searchCat === "All") {
      router.push(buildDemoHref(slug, "/product"));
    } else if (!q && searchCat !== "All") {
      router.push(buildDemoHref(slug, `/product?category=${encodeURIComponent(searchCat)}`));
    } else {
      router.push(buildDemoHref(slug, `/search?q=${encodeURIComponent(q)}`));
    }
    setMobileMenuOpen(false);
  };

  const handleUpdateQty = (productId, delta) => {
    const next = cart
      .map((i) => (i.productId === productId ? { ...i, quantity: i.quantity + delta } : i))
      .filter((i) => i.quantity > 0);
    setCart(next);
    saveDemoCart(slug, next);
  };

  const handleRemoveCartItem = (productId) => {
    const next = cart.filter((i) => i.productId !== productId);
    setCart(next);
    saveDemoCart(slug, next);
  };

  const handleReset = () => {
    const fresh = resetDemoData(slug);
    setData(fresh);
    toast.success("Demo catalog reset to original JSON data");
  };

  const cartCount = cart.reduce((sum, i) => sum + i.quantity, 0);
  const cartSubtotal = cart.reduce((sum, i) => sum + Number(i.price) * i.quantity, 0);
  const storeSettings = data?.storeSettings || {
    siteTitle: "VoltGear BD",
    phone: "+880 1700-998877",
    email: "support@voltgear.ekhoneit.com",
    address: "Banani, Dhaka 1213",
  };
  const categories = (data?.categories || []).filter((c) => c.status !== false);
  const activeMegaCat = hoverCat || categories[0] || null;
  const megaProducts = activeMegaCat
    ? (data?.products || []).filter((p) => Number(p.categoryId) === Number(activeMegaCat.id)).slice(0, 4)
    : [];

  const trustBadges = [
    {
      icon: Truck,
      title: "Fastest Delivery",
      desc: "Prompt delivery to all 64 districts in Bangladesh",
    },
    {
      icon: Clock,
      title: "24/7 Support",
      desc: "Friendly assistance anytime via phone & email",
    },
    {
      icon: CheckCircle2,
      title: "Authenticity",
      desc: "Our products are genuine and guaranteed 100% authentic",
    },
    {
      icon: Gift,
      title: "Special Rewards",
      desc: "Exclusive deals, coupons and rewards for loyal customers",
    },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-white text-slate-900">
      {/* 0. EKHONEIT SANDBOX CONTROL BAR */}
      <div className="bg-slate-950 text-slate-200 text-[11px] sm:text-xs py-1.5 px-4 border-b border-slate-800">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="px-2 py-0.5 rounded-full bg-blue-600 text-white text-[10px] font-bold">
              EKHONEIT SANDBOX
            </span>
            <span className="text-slate-300 hidden sm:inline">
              Isolated browser <code className="font-mono text-blue-300">localStorage</code> demo —
              Admin edits reflect here instantly.
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Link
              href={`/admin-demo/${slug}`}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-blue-600 hover:bg-blue-500 text-white font-bold"
            >
              <SlidersHorizontal size={12} />
              <span>Admin Demo</span>
            </Link>
            <button
              onClick={handleReset}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold cursor-pointer"
            >
              <RotateCcw size={12} />
              <span>Reset</span>
            </button>
            <Link
              href="/"
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-slate-700 hover:bg-slate-800 text-slate-300 font-semibold"
            >
              <ArrowLeft size={12} />
              <span>EkhoneIT</span>
            </Link>
          </div>
        </div>
      </div>

      {/* 1. GLOW TOPHEADER (Deliver to, Track order, Help center, Hotline | Notifications, EN, BDT) */}
      <div className="bg-blue-600 text-blue-100 text-[11px] py-1.5 border-b border-blue-700/40 hidden md:block select-none">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between">
          <div className="flex items-center gap-5">
            <div className="flex items-center gap-1.5">
              <MapPin size={12} className="text-white" />
              <span>Deliver to</span>
              <strong className="text-white font-semibold">Dhaka 1205</strong>
            </div>
            <Link
              href={buildDemoHref(slug, "/track-order")}
              className="flex items-center gap-1.5 hover:text-white transition-colors"
            >
              <Truck size={12} />
              <span>Track order</span>
            </Link>
            <Link
              href={buildDemoHref(slug, "/contact-us")}
              className="flex items-center gap-1.5 hover:text-white transition-colors"
            >
              <HelpCircle size={12} />
              <span>Help center</span>
            </Link>
            <span className="flex items-center gap-1.5 text-white font-semibold">
              <Phone size={11} />
              <span>Hotline: {storeSettings.phone}</span>
            </span>
          </div>

          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1 hover:text-white cursor-pointer">
              <Bell size={12} />
              <span>Notifications</span>
            </span>
            <span className="text-blue-300">|</span>
            <span className="font-semibold text-white">EN</span>
            <span className="text-blue-300">|</span>
            <span className="font-bold text-white">BDT ৳</span>
          </div>
        </div>
      </div>

      {/* 2. GLOW MAIN NAVBAR (Logo + Collections + SearchBar + Sign in / Wishlist / Cart) */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200/80 shadow-2xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2.5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-2 rounded-lg text-slate-700 hover:bg-slate-100 cursor-pointer"
            >
              <Menu size={20} />
            </button>
            <Link href={buildDemoHref(slug)} className="flex items-center gap-2.5 shrink-0">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-600 to-slate-900 text-white flex items-center justify-center shadow-sm">
                <Cpu size={18} />
              </div>
              <div>
                <span className="text-base sm:text-lg font-extrabold tracking-tight text-slate-900 block leading-none">
                  {storeSettings.siteTitle}
                </span>
                <span className="text-[10px] font-semibold text-blue-600 tracking-wide">
                  AUTHORIZED TECH STORE
                </span>
              </div>
            </Link>
          </div>

          {/* Center Collections + SearchBar */}
          <div className="hidden md:flex items-center gap-3 flex-1 max-w-2xl">
            <Link
              href={buildDemoHref(slug, "/collections")}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-blue-50 hover:bg-blue-100 text-blue-700 text-xs font-bold border border-blue-200/70 transition-colors shrink-0"
            >
              <Sparkles size={13} className="text-blue-600" />
              <span>Collections</span>
            </Link>

            <form
              onSubmit={handleSearchSubmit}
              className="flex-1 flex items-center h-10 rounded-full border border-slate-300 bg-white overflow-hidden focus-within:border-blue-500 transition-colors"
            >
              <select
                value={searchCat}
                onChange={(e) => setSearchCat(e.target.value)}
                className="h-full pl-3.5 pr-2 bg-slate-50 border-r border-slate-200 text-xs font-semibold text-slate-700 focus:outline-none"
              >
                <option value="All">All</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.name}>
                    {c.name}
                  </option>
                ))}
              </select>
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search products, brands, categories..."
                className="flex-1 px-3.5 text-xs sm:text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none"
              />
              <button
                type="submit"
                className="h-full px-4 bg-blue-600 hover:bg-blue-700 text-white flex items-center justify-center cursor-pointer"
                aria-label="Search"
              >
                <Search size={15} />
              </button>
            </form>
          </div>

          {/* Right Evaly/Glow Vertical Icon+Label Actions */}
          <div className="flex items-center gap-3 sm:gap-6 shrink-0">
            <Link
              href={`/admin-demo/${slug}`}
              className="flex flex-col items-center justify-center text-slate-700 hover:text-blue-600 transition group"
            >
              <User size={19} strokeWidth={1.8} className="group-hover:scale-110 transition-transform" />
              <span className="text-[10px] sm:text-[11px] font-medium mt-0.5">Admin</span>
            </Link>

            <Link
              href={buildDemoHref(slug, "/wishlist")}
              className="relative flex flex-col items-center justify-center text-slate-700 hover:text-blue-600 transition group"
            >
              <div className="relative">
                <Heart size={19} strokeWidth={1.8} className="group-hover:scale-110 transition-transform" />
                {wishlist.length > 0 && (
                  <span className="absolute -top-1.5 -right-2 w-4 h-4 bg-rose-600 text-white text-[9px] font-bold rounded-full flex items-center justify-center">
                    {wishlist.length}
                  </span>
                )}
              </div>
              <span className="text-[10px] sm:text-[11px] font-medium mt-0.5">Wishlist</span>
            </Link>

            <button
              type="button"
              onClick={() => setCartOpen(true)}
              className="relative flex flex-col items-center justify-center text-slate-700 hover:text-blue-600 transition cursor-pointer group"
            >
              <div className="relative">
                <ShoppingCart size={19} strokeWidth={1.8} className="group-hover:scale-110 transition-transform" />
                {cartCount > 0 && (
                  <span className="absolute -top-1.5 -right-2 w-4 h-4 bg-blue-600 text-white text-[9px] font-bold rounded-full flex items-center justify-center">
                    {cartCount}
                  </span>
                )}
              </div>
              <span className="text-[10px] sm:text-[11px] font-medium mt-0.5">Cart</span>
            </button>
          </div>
        </div>

        {/* 3. GLOW BOTTOM CATEGORY STRIP (All Categories Mega Button + Horizontal Links) */}
        <div className="border-t border-slate-200/90 bg-white hidden lg:block">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center gap-5">
            <div ref={dropdownRef} className="relative py-2">
              <button
                type="button"
                onClick={() => setAllCatOpen(!allCatOpen)}
                onMouseEnter={() => setAllCatOpen(true)}
                className="flex items-center gap-2.5 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-medium rounded-md transition cursor-pointer shadow-xs"
              >
                <Menu size={16} />
                <span>All Categories</span>
                <ChevronDown
                  size={14}
                  className={`transition-transform duration-200 ${allCatOpen ? "rotate-180" : ""}`}
                />
              </button>

              {allCatOpen && (
                <div
                  onMouseLeave={() => setAllCatOpen(false)}
                  className="absolute top-full left-0 w-[680px] bg-white rounded-xl shadow-2xl border border-slate-200 flex overflow-hidden z-50"
                >
                  <div className="w-56 bg-slate-50 border-r border-slate-100 py-2">
                    {categories.map((c) => (
                      <Link
                        key={c.id}
                        href={buildDemoHref(slug, `/product?category=${encodeURIComponent(c.name)}`)}
                        onMouseEnter={() => setHoverCat(c)}
                        onClick={() => setAllCatOpen(false)}
                        className={`flex items-center justify-between px-4 py-2.5 text-xs font-semibold transition-colors ${
                          activeMegaCat?.id === c.id
                            ? "bg-white text-blue-600 border-l-2 border-blue-600"
                            : "text-slate-700 hover:bg-white"
                        }`}
                      >
                        <span>{c.name}</span>
                        <ArrowRight size={12} />
                      </Link>
                    ))}
                  </div>
                  <div className="flex-1 p-5">
                    <div className="flex items-center justify-between mb-3">
                      <h4 className="text-xs font-extrabold uppercase text-slate-900">
                        {activeMegaCat?.name || "Featured"}
                      </h4>
                      <Link
                        href={buildDemoHref(
                          slug,
                          activeMegaCat
                            ? `/product?category=${encodeURIComponent(activeMegaCat.name)}`
                            : "/product"
                        )}
                        onClick={() => setAllCatOpen(false)}
                        className="text-[11px] font-bold text-blue-600 hover:underline"
                      >
                        View all →
                      </Link>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      {megaProducts.map((mp) => (
                        <Link
                          key={mp.id}
                          href={buildDemoHref(slug, `/product/${mp.slug}`)}
                          onClick={() => setAllCatOpen(false)}
                          className="flex items-center gap-2.5 p-2 rounded-xl hover:bg-slate-50 border border-transparent hover:border-slate-200"
                        >
                          <Image
                            src={mp.images?.[0] || ""}
                            alt={mp.productName}
                            width={40}
                            height={40}
                            className="rounded-lg bg-slate-100 object-contain p-1 shrink-0"
                          />
                          <div className="min-w-0">
                            <p className="text-xs font-bold text-slate-800 truncate">
                              {mp.productName}
                            </p>
                            <p className="text-[11px] font-extrabold text-blue-600">
                              ৳{Number(mp.price).toLocaleString()}
                            </p>
                          </div>
                        </Link>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>

            <nav className="flex items-center gap-6 overflow-x-auto text-xs font-semibold text-slate-700">
              {categories.map((c) => (
                <Link
                  key={c.id}
                  href={buildDemoHref(slug, `/product?category=${encodeURIComponent(c.name)}`)}
                  className="whitespace-nowrap hover:text-blue-600 transition-colors"
                >
                  {c.name}
                </Link>
              ))}
            </nav>
          </div>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-slate-100 bg-white px-4 py-4 space-y-3">
            <form onSubmit={handleSearchSubmit} className="flex gap-2">
              <input
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search gear..."
                className="flex-1 px-3 py-2 rounded-xl border border-slate-200 text-xs"
              />
              <button type="submit" className="px-3.5 py-2 rounded-xl bg-blue-600 text-white text-xs font-bold">
                Go
              </button>
            </form>
            <div className="grid grid-cols-2 gap-2 text-xs font-semibold">
              <Link href={buildDemoHref(slug, "/product")} onClick={() => setMobileMenuOpen(false)} className="p-2 rounded-lg bg-slate-50">
                All Products
              </Link>
              <Link href={buildDemoHref(slug, "/collections")} onClick={() => setMobileMenuOpen(false)} className="p-2 rounded-lg bg-slate-50">
                Collections
              </Link>
              {categories.map((c) => (
                <Link
                  key={c.id}
                  href={buildDemoHref(slug, `/product?category=${encodeURIComponent(c.name)}`)}
                  onClick={() => setMobileMenuOpen(false)}
                  className="p-2 rounded-lg bg-slate-50 truncate"
                >
                  {c.name}
                </Link>
              ))}
              <Link href={buildDemoHref(slug, "/track-order")} onClick={() => setMobileMenuOpen(false)} className="p-2 rounded-lg bg-slate-50">
                Track Order
              </Link>
              <Link href={buildDemoHref(slug, "/contact-us")} onClick={() => setMobileMenuOpen(false)} className="p-2 rounded-lg bg-slate-50">
                Contact Us
              </Link>
            </div>
          </div>
        )}
      </header>

      {/* MAIN CONTENT */}
      <main className="flex-1">{children}</main>

      {/* 4. GLOW TRUST BADGES STRIP ABOVE FOOTER */}
      <section className="bg-slate-50 border-t border-slate-200/80 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-2 lg:grid-cols-4 gap-5">
          {trustBadges.map((b) => {
            const Icon = b.icon;
            return (
              <div key={b.title} className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-blue-100 text-blue-600 flex items-center justify-center shrink-0">
                  <Icon size={20} />
                </div>
                <div>
                  <h4 className="text-xs sm:text-sm font-extrabold text-slate-900">{b.title}</h4>
                  <p className="text-[11px] text-slate-500 mt-0.5 leading-relaxed">{b.desc}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 5. GLOW DARK FOOTER */}
      <footer className="bg-slate-950 text-slate-300 py-12 mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 pb-8 border-b border-slate-800">
            <div>
              <div className="flex items-center gap-2 mb-3">
                <div className="w-8 h-8 rounded-lg bg-blue-600 text-white flex items-center justify-center">
                  <Cpu size={16} />
                </div>
                <span className="text-base font-extrabold text-white">
                  {storeSettings.siteTitle}
                </span>
              </div>
              <p className="text-xs text-slate-400 leading-relaxed">
                {storeSettings.tagline || "Authorized electronics, audio & desk gear storefront."}
              </p>
            </div>

            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-white mb-3">
                Shopping
              </h4>
              <ul className="space-y-2 text-xs">
                <li>
                  <Link href={buildDemoHref(slug, "/product?sort=newest")} className="hover:text-blue-400">
                    New Arrivals
                  </Link>
                </li>
                <li>
                  <Link href={buildDemoHref(slug, "/collections")} className="hover:text-blue-400">
                    Curated Collections
                  </Link>
                </li>
                <li>
                  <Link href={buildDemoHref(slug, "/product")} className="hover:text-blue-400">
                    All Products
                  </Link>
                </li>
                <li>
                  <Link href={buildDemoHref(slug, "/wishlist")} className="hover:text-blue-400">
                    Wishlist
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-white mb-3">
                Customer Care
              </h4>
              <ul className="space-y-2 text-xs">
                <li>
                  <Link href={buildDemoHref(slug, "/track-order")} className="hover:text-blue-400">
                    Track Your Order
                  </Link>
                </li>
                <li>
                  <Link href={buildDemoHref(slug, "/contact-us")} className="hover:text-blue-400">
                    Contact Us
                  </Link>
                </li>
                <li>
                  <Link href={`/admin-demo/${slug}`} className="hover:text-blue-400">
                    Admin Panel Demo
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-white mb-3">
                Contact Info
              </h4>
              <ul className="space-y-2 text-xs text-slate-400">
                <li className="flex items-center gap-2">
                  <Phone size={13} className="text-blue-400" />
                  <span>{storeSettings.phone}</span>
                </li>
                <li className="flex items-center gap-2">
                  <Mail size={13} className="text-blue-400" />
                  <span>{storeSettings.email}</span>
                </li>
                <li className="flex items-start gap-2">
                  <MapPin size={13} className="text-blue-400 shrink-0 mt-0.5" />
                  <span>{storeSettings.address}</span>
                </li>
              </ul>
            </div>
          </div>

          <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
            <p>© {new Date().getFullYear()} {storeSettings.siteTitle}. All rights reserved.</p>
            <p>
              Built & Powered by{" "}
              <Link href="/" className="text-blue-400 font-bold hover:underline">
                EkhoneIT (ekhoneit.com)
              </Link>
            </p>
          </div>
        </div>
      </footer>

      {/* CART SLIDER DRAWER */}
      {cartOpen && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex justify-end">
          <div className="bg-white w-full max-w-md h-full flex flex-col shadow-2xl">
            <div className="p-5 border-b border-slate-200 flex items-center justify-between">
              <h3 className="text-base font-extrabold text-slate-900">
                Shopping Cart ({cartCount})
              </h3>
              <button
                onClick={() => setCartOpen(false)}
                className="p-1.5 rounded-lg hover:bg-slate-100 cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-5 space-y-3">
              {cart.length === 0 ? (
                <div className="text-center py-16 text-slate-400 text-sm">
                  Your cart is empty.
                </div>
              ) : (
                cart.map((item) => (
                  <div
                    key={item.productId}
                    className="flex items-center gap-3 p-3 rounded-2xl border border-slate-200"
                  >
                    <Image
                      src={item.image}
                      alt={item.productName}
                      width={56}
                      height={56}
                      className="rounded-xl bg-slate-50 object-contain p-1 shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-bold text-slate-900 truncate">
                        {item.productName}
                      </p>
                      <p className="text-xs font-extrabold text-blue-600 mt-0.5">
                        ৳{Number(item.price).toLocaleString()}
                      </p>
                      <div className="flex items-center gap-2 mt-2">
                        <button
                          onClick={() => handleUpdateQty(item.productId, -1)}
                          className="w-6 h-6 rounded-md bg-slate-100 flex items-center justify-center cursor-pointer"
                        >
                          <Minus size={12} />
                        </button>
                        <span className="text-xs font-bold">{item.quantity}</span>
                        <button
                          onClick={() => handleUpdateQty(item.productId, 1)}
                          className="w-6 h-6 rounded-md bg-slate-100 flex items-center justify-center cursor-pointer"
                        >
                          <Plus size={12} />
                        </button>
                      </div>
                    </div>
                    <button
                      onClick={() => handleRemoveCartItem(item.productId)}
                      className="p-1.5 text-slate-400 hover:text-rose-500 cursor-pointer"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                ))
              )}
            </div>

            {cart.length > 0 && (
              <div className="p-5 border-t border-slate-200 bg-slate-50 space-y-3">
                <div className="flex justify-between text-sm font-bold">
                  <span>Subtotal</span>
                  <span>৳{cartSubtotal.toLocaleString()}</span>
                </div>
                <Link
                  href={buildDemoHref(slug, "/checkout")}
                  onClick={() => setCartOpen(false)}
                  className="block text-center w-full py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-bold"
                >
                  Proceed to Checkout
                </Link>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
