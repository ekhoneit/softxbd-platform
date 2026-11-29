import Link from "next/link";
import Image from "next/image";
import {
  ArrowRight,
  Lock,
  Monitor,
  ShieldCheck,
  Sparkles,
  Zap,
  BarChart3,
  Truck,
  LayoutGrid,
  CheckCircle2,
  KeyRound,
  Layers,
  Globe,
  Mail,
  Phone,
  MapPin,
} from "lucide-react";
import SoftXNavbar from "@/components/SoftX/Navbar";
import VideoTutorialsSection from "@/components/SoftX/VideoTutorialsSection";
import demosCatalog from "@/data/demosCatalog.json";

export default function SoftXHomePage() {
  const { demos, company } = demosCatalog;
  const frontendUrl =
    process.env.NEXT_PUBLIC_VOLTGEAR_FRONTEND_URL || "https://demogear.softx.bd";
  const adminUrl =
    process.env.NEXT_PUBLIC_VOLTGEAR_ADMIN_URL || "https://demogear-admin.softx.bd";
  const frontendHost = frontendUrl.replace(/^https?:\/\//, "");

  const features = [
    {
      icon: Zap,
      title: "Sub-Second Storefront Speed",
      desc: "Built on Next.js 16 App Router with Cloudflare Edge caching & instant image delivery for high-converting Facebook Ads.",
    },
    {
      icon: BarChart3,
      title: "Meta Pixel + CAPI + GTM",
      desc: "Server-side Conversion API deduplication, PageView, ViewContent, AddToCart, InitiateCheckout & Purchase out of the box.",
    },
    {
      icon: Truck,
      title: "Steadfast & Pathao Ready",
      desc: "One-click courier booking, automated consignment tracking, COD reconciliation, and smart duplicate-order guard.",
    },
    {
      icon: LayoutGrid,
      title: "Landing Page Builder",
      desc: "Launch dedicated ad landing pages with order bumps, countdown timers, and multi-variant selection in minutes.",
    },
    {
      icon: ShieldCheck,
      title: "Full POS, Inventory & ERP",
      desc: "Role-based staff permissions, multi-warehouse stock adjustments, P&L accounting, and branded PDF invoices.",
    },
    {
      icon: Layers,
      title: "Custom Brand Identity",
      desc: "Tailored luxury UI, dynamic logos, SEO sitemaps, and custom domain deployment with zero template lock-in.",
    },
  ];

  const plans = [
    {
      name: "Starter E-Commerce",
      price: "৳18,000",
      period: "One-time setup",
      desc: "Ideal for emerging D2C brands launching their first online store.",
      popular: false,
      items: [
        "Complete Next.js Storefront + Admin Panel",
        "Product, Category & Collection Management",
        "Cart, COD Checkout & PDF Invoice",
        "Meta Pixel + GTM Integration",
        "Cloudflare Speed Setup",
      ],
    },
    {
      name: "Growth Pro Suite",
      price: "৳32,000",
      period: "Most popular for Ad scaling",
      desc: "Full automation for brands scaling aggressively via Facebook & TikTok Ads.",
      popular: true,
      items: [
        "Everything in Starter E-Commerce",
        "Meta Conversion API (CAPI) Deduplication",
        "Steadfast & Pathao Courier Integration",
        "Dedicated Landing Page Builder + Order Bump",
        "Full Accounting, POS & P&L Reports",
      ],
    },
    {
      name: "Enterprise Custom",
      price: "Custom",
      period: "Tailored architecture",
      desc: "Bespoke multi-branch, custom ERP integrations, and dedicated SLA support.",
      popular: false,
      items: [
        "Custom UI/UX Design System",
        "Multi-Vendor or Multi-Warehouse Sync",
        "Custom Payment Gateway & ERP APIs",
        "Priority Engineering Support",
        "Dedicated Cloud Infrastructure",
      ],
    },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      <SoftXNavbar />

      {/* HERO SECTION */}
      <section className="relative overflow-hidden bg-gradient-to-b from-blue-50/80 via-white to-slate-50 pt-14 pb-20 sm:pt-20 sm:pb-24 border-b border-slate-200/70">
        <div className="absolute -top-28 -right-28 w-96 h-96 rounded-full bg-blue-500/10 blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -left-24 w-80 h-80 rounded-full bg-indigo-500/10 blur-3xl pointer-events-none" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
            <div className="lg:col-span-7 text-center lg:text-left">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-100/80 border border-blue-200 text-blue-800 text-xs font-bold tracking-wide mb-5">
                <Sparkles size={13} className="text-blue-600" />
                <span>SOFTXBD • E-COMMERCE SOFTWARE PLATFORM</span>
              </div>

              <h1 className="text-3xl sm:text-5xl lg:text-[52px] font-extrabold text-slate-900 tracking-tight leading-[1.12] mb-5">
                High-Converting{" "}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-indigo-600">
                  E-Commerce Platforms
                </span>{" "}
                Built to Scale.
              </h1>

              <p className="text-sm sm:text-lg text-slate-600 max-w-2xl mx-auto lg:mx-0 leading-relaxed mb-8">
                Launch a blazing-fast storefront paired with an enterprise Admin ERP —
                complete with inventory, Bento gallery, Meta CAPI, courier booking, and
                real-time analytics. Test our live interactive sandbox below.
              </p>

              <div className="flex flex-wrap items-center justify-center lg:justify-start gap-3.5">
                <a
                  href="#demos"
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-bold shadow-lg shadow-blue-600/20 transition-all active:scale-95"
                >
                  <span>Explore E-Commerce Demos</span>
                  <ArrowRight size={16} />
                </a>
                <a
                  href={process.env.NEXT_PUBLIC_VOLTGEAR_ADMIN_URL || "https://demogear-admin.softx.bd"}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-xl bg-white hover:bg-slate-50 text-slate-800 border border-slate-200 text-sm font-bold shadow-xs transition-all"
                >
                  <ShieldCheck size={16} className="text-blue-600" />
                  <span>Try Admin Panel Live</span>
                </a>
              </div>

              <div className="mt-8 flex flex-wrap items-center justify-center lg:justify-start gap-x-6 gap-y-2 text-xs font-semibold text-slate-500">
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 size={14} className="text-blue-600" />
                  Isolated Browser Sandbox
                </span>
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 size={14} className="text-blue-600" />
                  Live Frontend ↔ Admin Sync
                </span>
                <span className="flex items-center gap-1.5">
                  <CheckCircle2 size={14} className="text-blue-600" />
                  Production-Grade Stack
                </span>
              </div>
            </div>

            {/* Right Executive Preview Card */}
            <div className="lg:col-span-5">
              <div className="bg-white rounded-3xl border border-slate-200 shadow-xl shadow-slate-900/5 p-5 sm:p-6 space-y-4">
                <div className="flex items-center justify-between border-b border-slate-100 pb-3.5">
                  <div className="flex items-center gap-2.5">
                    <div className="w-3 h-3 rounded-full bg-rose-400" />
                    <div className="w-3 h-3 rounded-full bg-amber-400" />
                    <div className="w-3 h-3 rounded-full bg-emerald-400" />
                    <a
                      href={frontendUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="ml-2 text-xs font-mono font-semibold text-blue-600 hover:text-blue-700 hover:underline truncate"
                    >
                      {frontendHost}
                    </a>
                  </div>
                  <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-[10px] font-bold border border-emerald-200">
                    LIVE
                  </span>
                </div>

                <div className="rounded-2xl bg-gradient-to-br from-slate-900 via-blue-950 to-slate-900 p-5 text-white relative overflow-hidden">
                  <div className="relative z-10 flex items-center justify-between gap-4">
                    <div>
                      <span className="text-[10px] font-bold uppercase tracking-wider text-blue-300">
                        ACTIVE SANDBOX
                      </span>
                      <h3 className="text-lg font-extrabold mt-1">VoltGear BD</h3>
                      <p className="text-xs text-slate-300 mt-1">
                        Create or delete products in Admin Demo and watch the storefront update instantly.
                      </p>
                    </div>
                    <div className="w-20 h-20 rounded-2xl bg-white/10 border border-white/15 p-2 shrink-0 flex items-center justify-center">
                      <Image
                        src="https://cdn.dummyjson.com/product-images/mobile-accessories/apple-airpods-max-silver/thumbnail.webp"
                        alt="VoltGear Preview"
                        width={72}
                        height={72}
                        className="object-contain"
                      />
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="rounded-2xl bg-blue-50/70 border border-blue-100 p-3.5">
                    <p className="text-[11px] font-bold text-blue-700 uppercase">Demo Admin Login</p>
                    <p className="text-xs font-mono font-semibold text-slate-800 mt-1">admin@softx.bd</p>
                    <p className="text-xs font-mono text-slate-600">Pass: softx1234</p>
                  </div>
                  <div className="rounded-2xl bg-slate-50 border border-slate-200/80 p-3.5">
                    <p className="text-[11px] font-bold text-slate-500 uppercase">Sync Engine</p>
                    <p className="text-xs font-bold text-slate-900 mt-1">JSON + LocalStorage</p>
                    <p className="text-[11px] text-slate-500">Zero shared DB clutter</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* E-COMMERCE WEBSITE DEMO SECTION */}
      <section id="demos" className="py-16 sm:py-20 bg-white border-b border-slate-200/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-blue-600 uppercase tracking-wider mb-2">
              <Monitor size={14} />
              <span>E-COMMERCE WEBSITE DEMO</span>
            </span>
            <h2 className="text-2xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
              Test Our Storefronts & Admin Panels Live
            </h2>
            <p className="text-sm sm:text-base text-slate-600 mt-3">
              Every visitor gets an isolated local sandbox. Add products, test checkout, or manage
              CMS banners in the Admin Panel without affecting anyone else.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-7">
            {demos.map((demo) => {
              const isLocked = Boolean(demo.locked);
              return (
                <div
                  key={demo.id}
                  className={`relative rounded-3xl border transition-all duration-300 flex flex-col justify-between overflow-hidden ${
                    isLocked
                      ? "bg-slate-50/90 border-slate-200 opacity-90"
                      : "bg-white border-blue-200 shadow-lg shadow-blue-900/5 hover:shadow-xl hover:border-blue-400"
                  }`}
                >
                  {/* Top Thumbnail / Live Preview & Lock Status */}
                  <div className="relative h-56 bg-gradient-to-br from-slate-100 to-blue-50/60 border-b border-slate-100 overflow-hidden">
                    {!isLocked ? (
                      <a
                        href={frontendUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="block w-full h-full relative group/preview"
                        title={`Live preview: ${frontendHost}`}
                      >
                        <div className="w-full h-full overflow-hidden bg-white">
                          <iframe
                            src={frontendUrl}
                            title={`${demo.brandName} Live Storefront Preview`}
                            loading="lazy"
                            className="w-[1280px] h-[760px] origin-top-left scale-[0.31] sm:scale-[0.32] border-0 pointer-events-none select-none"
                          />
                        </div>
                        <div className="absolute inset-0 bg-slate-900/0 group-hover/preview:bg-slate-900/20 transition-colors flex items-end justify-end p-3">
                          <span className="opacity-0 group-hover/preview:opacity-100 transition-opacity px-2.5 py-1 rounded-lg bg-slate-900/85 text-white text-[10px] font-bold shadow-sm">
                            Open {frontendHost} ↗
                          </span>
                        </div>
                      </a>
                    ) : (
                      <div className="w-full h-full p-6 flex items-center justify-center">
                        <Image
                          src={demo.thumbnail}
                          alt={demo.name}
                          width={170}
                          height={170}
                          className="object-contain max-h-40 grayscale opacity-45 blur-[1px]"
                        />
                      </div>
                    )}

                    {/* Status Badge */}
                    <span
                      className={`absolute top-4 left-4 px-3 py-1 rounded-full text-[10px] font-extrabold tracking-wider uppercase ${
                        isLocked
                          ? "bg-slate-800/85 text-white"
                          : "bg-blue-600 text-white shadow-sm"
                      }`}
                    >
                      {demo.badge}
                    </span>

                    {/* Locked Overlay */}
                    {isLocked && (
                      <div className="absolute inset-0 bg-slate-900/20 backdrop-blur-[2px] flex flex-col items-center justify-center text-center p-4">
                        <div className="w-12 h-12 rounded-2xl bg-white/95 text-slate-800 shadow-md flex items-center justify-center mb-2">
                          <Lock size={22} />
                        </div>
                        <span className="px-3 py-1 rounded-full bg-slate-900 text-white text-xs font-bold">
                          Locked • Coming Soon
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Card Body */}
                  <div className="p-6 flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-1.5">
                        <span className="text-[11px] font-bold uppercase tracking-wider text-blue-600">
                          {demo.category}
                        </span>
                        <span className="text-xs font-semibold text-slate-400">
                          {demo.brandName}
                        </span>
                      </div>

                      <h3 className="text-xl font-extrabold text-slate-900 mb-2">
                        {demo.name}
                      </h3>

                      <p className="text-xs sm:text-sm text-slate-600 leading-relaxed mb-4">
                        {demo.description}
                      </p>

                      <div className="flex flex-wrap gap-1.5 mb-5">
                        {demo.highlights.map((tag) => (
                          <span
                            key={tag}
                            className="px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 text-[11px] font-semibold"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>

                      {!isLocked && demo.demoCredentials && (
                        <div className="mb-5 p-3 rounded-xl bg-blue-50/80 border border-blue-100 flex items-center gap-2.5 text-xs">
                          <KeyRound size={15} className="text-blue-600 shrink-0" />
                          <div className="text-slate-700">
                            <span className="font-bold">Admin:</span>{" "}
                            <code className="font-mono text-blue-800">{demo.demoCredentials.email}</code>{" "}
                            /{" "}
                            <code className="font-mono text-blue-800">{demo.demoCredentials.password}</code>
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Action Buttons */}
                    {isLocked ? (
                      <div className="grid grid-cols-2 gap-2.5">
                        <button
                          disabled
                          className="py-2.5 px-3 rounded-xl bg-slate-200 text-slate-500 text-xs font-bold flex items-center justify-center gap-1.5 cursor-not-allowed"
                        >
                          <Lock size={13} />
                          <span>Frontend Demo</span>
                        </button>
                        <button
                          disabled
                          className="py-2.5 px-3 rounded-xl bg-slate-200 text-slate-500 text-xs font-bold flex items-center justify-center gap-1.5 cursor-not-allowed"
                        >
                          <Lock size={13} />
                          <span>Admin Panel</span>
                        </button>
                      </div>
                    ) : (
                      <div className="grid grid-cols-2 gap-2.5">
                        <a
                          href={process.env.NEXT_PUBLIC_VOLTGEAR_FRONTEND_URL || "https://demogear.softx.bd"}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="py-2.5 px-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold flex items-center justify-center gap-1.5 shadow-sm shadow-blue-600/20 transition-all active:scale-95"
                        >
                          <Globe size={14} />
                          <span>Frontend Demo</span>
                        </a>
                        <a
                          href={process.env.NEXT_PUBLIC_VOLTGEAR_ADMIN_URL || "https://demogear-admin.softx.bd"}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="py-2.5 px-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold flex items-center justify-center gap-1.5 shadow-sm transition-all active:scale-95"
                        >
                          <ShieldCheck size={14} />
                          <span>Admin Panel Demo</span>
                        </a>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* YOUTUBE VIDEO TUTORIALS */}
      <VideoTutorialsSection />

      {/* PLATFORM FEATURES */}
      <section id="features" className="py-16 sm:py-20 bg-slate-50 border-b border-slate-200/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="text-xs font-bold text-blue-600 uppercase tracking-wider">
              ENGINEERED FOR GROWTH
            </span>
            <h2 className="text-2xl sm:text-4xl font-extrabold text-slate-900 tracking-tight mt-2">
              Everything You Need to Run a Modern Brand
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((f) => {
              const Icon = f.icon;
              return (
                <div
                  key={f.title}
                  className="bg-white rounded-2xl p-6 border border-slate-200/80 hover:border-blue-300 shadow-2xs hover:shadow-md transition-all"
                >
                  <div className="w-11 h-11 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center mb-4">
                    <Icon size={20} />
                  </div>
                  <h3 className="text-base font-extrabold text-slate-900 mb-2">{f.title}</h3>
                  <p className="text-sm text-slate-600 leading-relaxed">{f.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* PRICING */}
      <section id="pricing" className="py-16 sm:py-20 bg-white border-b border-slate-200/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <span className="text-xs font-bold text-blue-600 uppercase tracking-wider">
              TRANSPARENT PACKAGES
            </span>
            <h2 className="text-2xl sm:text-4xl font-extrabold text-slate-900 tracking-tight mt-2">
              Launch Ready in Days, Not Months
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {plans.map((plan) => (
              <div
                key={plan.name}
                className={`rounded-3xl p-7 border flex flex-col justify-between ${
                  plan.popular
                    ? "bg-slate-900 text-white border-slate-900 shadow-xl"
                    : "bg-slate-50/70 text-slate-900 border-slate-200"
                }`}
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="text-lg font-extrabold">{plan.name}</h3>
                    {plan.popular && (
                      <span className="px-2.5 py-0.5 rounded-full bg-blue-600 text-white text-[10px] font-bold uppercase">
                        Recommended
                      </span>
                    )}
                  </div>
                  <div className="flex items-baseline gap-2 mb-2">
                    <span className="text-3xl font-black">{plan.price}</span>
                    <span
                      className={`text-xs font-medium ${
                        plan.popular ? "text-slate-400" : "text-slate-500"
                      }`}
                    >
                      {plan.period}
                    </span>
                  </div>
                  <p
                    className={`text-xs leading-relaxed mb-6 ${
                      plan.popular ? "text-slate-300" : "text-slate-600"
                    }`}
                  >
                    {plan.desc}
                  </p>

                  <ul className="space-y-2.5 mb-8">
                    {plan.items.map((item) => (
                      <li key={item} className="flex items-start gap-2.5 text-xs sm:text-sm">
                        <CheckCircle2
                          size={16}
                          className={plan.popular ? "text-blue-400 shrink-0 mt-0.5" : "text-blue-600 shrink-0 mt-0.5"}
                        />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <a
                  href="#contact"
                  className={`w-full py-3 rounded-xl text-center text-xs font-bold transition-all ${
                    plan.popular
                      ? "bg-blue-600 hover:bg-blue-500 text-white"
                      : "bg-white hover:bg-blue-50 text-slate-900 border border-slate-200"
                  }`}
                >
                  Get Started with SoftXBD
                </a>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FOOTER / CONTACT */}
      <footer id="contact" className="bg-slate-950 text-slate-300 py-12 mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 pb-8 border-b border-slate-800">
            <div>
              <Link
                href="/"
                className="inline-flex items-center bg-white rounded-xl px-3.5 py-2 shadow-sm mb-3 hover:opacity-95 transition-opacity"
              >
                <Image
                  src="/softx-logo.png"
                  alt="SoftX Easy Software Solution"
                  width={145}
                  height={40}
                  className="h-8 w-auto object-contain"
                />
              </Link>
              <p className="text-xs text-slate-400 leading-relaxed max-w-xs">
                {company.tagline}. Specialized in high-speed e-commerce platforms, ERP admin
                dashboards, and conversion-focused storefronts.
              </p>
            </div>

            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-white mb-3">
                Live Sandbox Links
              </h4>
              <ul className="space-y-2 text-xs">
                <li>
                  <a
                    href={frontendUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-blue-400 transition-colors"
                  >
                    Gadget & Gear — Frontend Demo
                  </a>
                </li>
                <li>
                  <a
                    href={adminUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-blue-400 transition-colors"
                  >
                    Gadget & Gear — Admin Panel Demo
                  </a>
                </li>
                <li>
                  <a href="#pricing" className="hover:text-blue-400 transition-colors">
                    Packages & Pricing
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-white mb-3">
                Contact SoftXBD
              </h4>
              <ul className="space-y-2 text-xs text-slate-400">
                <li className="flex items-center gap-2">
                  <Mail size={14} className="text-blue-400" />
                  <span>{company.email}</span>
                </li>
                <li className="flex items-center gap-2">
                  <Phone size={14} className="text-blue-400" />
                  <span>{company.phone}</span>
                </li>
                <li className="flex items-center gap-2">
                  <MapPin size={14} className="text-blue-400" />
                  <span>{company.location}</span>
                </li>
              </ul>
            </div>
          </div>

          <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
            <p>© {new Date().getFullYear()} SoftXBD ({company.domain}). All rights reserved.</p>
            <p>Crafted with precision by SoftXBD Engineering</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
