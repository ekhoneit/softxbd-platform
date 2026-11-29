import Link from "next/link";
import Image from "next/image";
import {
  ArrowUpRight,
  Check,
  Zap,
  BarChart3,
  Truck,
  LayoutGrid,
  ShieldCheck,
  Layers,
} from "lucide-react";
import SoftXNavbar from "@/components/SoftX/Navbar";
import VideoTutorialsSection from "@/components/SoftX/VideoTutorialsSection";
import LivePreviewFrame from "@/components/SoftX/LivePreviewFrame";
import demosCatalog from "@/data/demosCatalog.json";

const WRAP = "max-w-[1200px] mx-auto px-5 sm:px-8";
const H2 =
  "text-[30px] sm:text-[38px] leading-[1.15] font-semibold tracking-[-0.02em] text-ink";
const BTN_PRIMARY =
  "inline-flex items-center justify-center gap-2 h-12 px-5 rounded-[4px] bg-brand hover:bg-brand-dark text-white text-[15px] font-medium transition-colors";
const BTN_SECONDARY =
  "inline-flex items-center justify-center gap-2 h-12 px-5 rounded-[4px] border border-ink/20 hover:border-ink bg-white text-ink text-[15px] font-medium transition-colors";

export default function SoftXHomePage() {
  const { demos, company } = demosCatalog;
  const frontendUrl =
    process.env.NEXT_PUBLIC_VOLTGEAR_FRONTEND_URL || "https://demogear.softx.bd";
  const adminUrl =
    process.env.NEXT_PUBLIC_VOLTGEAR_ADMIN_URL || "https://demogear-admin.softx.bd";
  const frontendHost = frontendUrl.replace(/^https?:\/\//, "");
  const liveDemo = demos.find((d) => !d.locked);
  const upcomingDemos = demos.filter((d) => d.locked);
  const creds = liveDemo?.demoCredentials;

  const features = [
    {
      icon: Zap,
      title: "Fast storefront",
      desc: "Next.js App Router with Cloudflare edge caching, so pages load quickly for visitors coming from Facebook ads.",
    },
    {
      icon: BarChart3,
      title: "Meta Pixel, CAPI and GTM",
      desc: "Server-side Conversion API with deduplication. PageView, ViewContent, AddToCart, InitiateCheckout and Purchase are tracked from day one.",
    },
    {
      icon: Truck,
      title: "Steadfast and Pathao",
      desc: "Book couriers in one click, track consignments, reconcile COD payments and catch duplicate orders.",
    },
    {
      icon: LayoutGrid,
      title: "Landing page builder",
      desc: "Build single-product ad pages with order bumps, countdown timers and variant selection.",
    },
    {
      icon: ShieldCheck,
      title: "POS, inventory and accounts",
      desc: "Staff roles and permissions, stock across warehouses, profit and loss reports, and branded PDF invoices.",
    },
    {
      icon: Layers,
      title: "Your brand, your domain",
      desc: "Custom design, your own logo and domain, SEO sitemaps. No template lock-in.",
    },
  ];

  const plans = [
    {
      name: "Starter",
      price: "৳18,000",
      period: "one-time setup",
      desc: "For new brands opening their first online store.",
      popular: false,
      items: [
        "Next.js storefront and admin panel",
        "Products, categories and collections",
        "Cart, COD checkout and PDF invoices",
        "Meta Pixel and GTM",
        "Cloudflare setup",
      ],
    },
    {
      name: "Growth",
      price: "৳32,000",
      period: "one-time setup",
      desc: "For brands scaling with Facebook and TikTok ads.",
      popular: true,
      items: [
        "Everything in Starter",
        "Meta Conversion API with deduplication",
        "Steadfast and Pathao integration",
        "Landing page builder with order bumps",
        "Accounting, POS and P&L reports",
      ],
    },
    {
      name: "Enterprise",
      price: "Custom",
      period: "quoted per project",
      desc: "Multi-branch setups, ERP integrations and a support agreement.",
      popular: false,
      items: [
        "Custom design system",
        "Multi-vendor or multi-warehouse sync",
        "Custom payment gateway and ERP APIs",
        "Priority engineering support",
        "Dedicated cloud infrastructure",
      ],
    },
  ];

  return (
    <div className="sx-site min-h-screen flex flex-col bg-white text-ink font-plex antialiased">
      <SoftXNavbar />

      {/* HERO */}
      <section className="bg-mist border-b border-line">
        <div className={`${WRAP} pt-16 sm:pt-24`}>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-end">
            <h1 className="lg:col-span-7 text-[40px] sm:text-[56px] lg:text-[64px] leading-[1.04] font-semibold tracking-[-0.03em] text-ink">
              Your online store, and the admin panel that runs it.
            </h1>
            <div className="lg:col-span-5">
              <p className="text-[17px] text-muted leading-relaxed max-w-md">
                SoftX builds e-commerce websites for Bangladeshi brands: a fast
                storefront plus orders, inventory, POS, courier booking and Meta
                tracking in one admin panel. Try the working demo below.
              </p>
              <div className="mt-7 flex flex-wrap gap-3">
                <a href={frontendUrl} target="_blank" rel="noopener noreferrer" className={BTN_PRIMARY}>
                  Open live store
                  <ArrowUpRight size={17} />
                </a>
                <a href={adminUrl} target="_blank" rel="noopener noreferrer" className={BTN_SECONDARY}>
                  Try the admin panel
                </a>
              </div>
            </div>
          </div>

          {/* Live product frame */}
          <div className="mt-14 sm:mt-16 rounded-t-[6px] border border-b-0 border-line bg-white overflow-hidden">
            <div className="h-11 px-4 flex items-center gap-4 border-b border-line">
              <div className="flex gap-1.5" aria-hidden="true">
                <span className="w-2.5 h-2.5 rounded-full bg-line" />
                <span className="w-2.5 h-2.5 rounded-full bg-line" />
                <span className="w-2.5 h-2.5 rounded-full bg-line" />
              </div>
              <a
                href={frontendUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 max-w-md h-7 px-3 flex items-center rounded-[4px] bg-mist text-[13px] font-plexmono text-muted hover:text-ink truncate"
              >
                {frontendHost}
              </a>
              {creds && (
                <p className="hidden md:block ml-auto text-[13px] text-muted">
                  Admin login{" "}
                  <span className="font-plexmono text-ink">{creds.email}</span>{" "}
                  <span className="font-plexmono text-ink">{creds.password}</span>
                </p>
              )}
            </div>
            <LivePreviewFrame src={frontendUrl} title={`${liveDemo?.brandName || "Demo"} live storefront`} />
          </div>
        </div>
      </section>

      {/* SPEC STRIP */}
      <section className="border-b border-line">
        <dl className={`${WRAP} grid grid-cols-1 sm:grid-cols-3`}>
          {[
            ["Courier", "Steadfast and Pathao booking built in"],
            ["Tracking", "Meta Pixel, Conversion API and GTM"],
            ["You get", "Storefront, admin panel, POS and accounts"],
          ].map(([term, def], i) => (
            <div
              key={term}
              className={`py-6 sm:py-8 ${i > 0 ? "border-t sm:border-t-0 sm:border-l border-line sm:pl-8" : ""}`}
            >
              <dt className="text-sm text-muted">{term}</dt>
              <dd className="mt-1 text-base font-medium text-ink">{def}</dd>
            </div>
          ))}
        </dl>
      </section>

      {/* DEMOS */}
      <section id="demos" className="py-20 sm:py-28">
        <div className={WRAP}>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 mb-12">
            <h2 className={`lg:col-span-6 ${H2}`}>Try a demo store before you decide</h2>
            <p className="lg:col-span-5 lg:col-start-8 text-base text-muted leading-relaxed self-end">
              Each visitor gets a private sandbox in their own browser. Add products,
              place an order or change banners in the admin panel. Nobody else sees
              your changes.
            </p>
          </div>

          {liveDemo && (
            <article className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 border-t-2 border-ink pt-8">
              <div className="lg:col-span-5">
                <p className="text-sm text-brand font-medium">Live now</p>
                <h3 className="mt-2 text-2xl font-semibold tracking-[-0.01em] text-ink">
                  {liveDemo.name}
                </h3>
                <p className="mt-1 text-sm text-muted">
                  {liveDemo.brandName}, {liveDemo.category.toLowerCase()}
                </p>
                <p className="mt-4 text-base text-ink/80 leading-relaxed">{liveDemo.description}</p>
              </div>
              <div className="lg:col-span-6 lg:col-start-7">
                <ul className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-3">
                  {liveDemo.highlights.map((h) => (
                    <li key={h} className="flex gap-2.5 text-[15px] text-ink">
                      <Check size={18} className="text-brand shrink-0 mt-0.5" />
                      {h}
                    </li>
                  ))}
                </ul>
                {creds && (
                  <div className="mt-7 px-4 py-3 rounded-[4px] bg-mist text-sm text-muted">
                    Admin login:{" "}
                    <span className="font-plexmono text-ink">{creds.email}</span>
                    {" / "}
                    <span className="font-plexmono text-ink">{creds.password}</span>
                  </div>
                )}
                <div className="mt-6 flex flex-wrap gap-3">
                  <a href={frontendUrl} target="_blank" rel="noopener noreferrer" className={BTN_PRIMARY}>
                    Open storefront
                    <ArrowUpRight size={17} />
                  </a>
                  <a href={adminUrl} target="_blank" rel="noopener noreferrer" className={BTN_SECONDARY}>
                    Open admin panel
                    <ArrowUpRight size={17} />
                  </a>
                </div>
              </div>
            </article>
          )}

          {upcomingDemos.length > 0 && (
            <div className="mt-16">
              <h3 className="text-base font-semibold text-ink mb-4">Coming next</h3>
              <ul className="border-t border-line">
                {upcomingDemos.map((demo) => (
                  <li
                    key={demo.id}
                    className="py-5 border-b border-line grid grid-cols-1 md:grid-cols-12 gap-2 md:gap-10"
                  >
                    <div className="md:col-span-4">
                      <p className="text-[17px] font-medium text-ink">{demo.name}</p>
                      <p className="text-sm text-muted mt-0.5">{demo.category}</p>
                    </div>
                    <p className="md:col-span-6 text-[15px] text-muted leading-relaxed">
                      {demo.description}
                    </p>
                    <p className="md:col-span-2 md:text-right text-sm text-muted">In progress</p>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </section>

      <VideoTutorialsSection />

      {/* FEATURES */}
      <section id="features" className="py-20 sm:py-28 bg-mist border-t border-line">
        <div className={WRAP}>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 mb-12">
            <h2 className={`lg:col-span-6 ${H2}`}>What comes with every store</h2>
            <p className="lg:col-span-5 lg:col-start-8 text-base text-muted leading-relaxed self-end">
              The parts a brand selling through ads actually needs, set up and
              connected before launch.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-10">
            {features.map((f) => {
              const Icon = f.icon;
              return (
                <div key={f.title} className="py-7 border-t border-line">
                  <Icon size={22} strokeWidth={1.75} className="text-brand" />
                  <h3 className="mt-4 text-lg font-semibold text-ink">{f.title}</h3>
                  <p className="mt-2 text-[15px] text-muted leading-relaxed">{f.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* PRICING */}
      <section id="pricing" className="py-20 sm:py-28 border-t border-line">
        <div className={WRAP}>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 mb-12">
            <h2 className={`lg:col-span-6 ${H2}`}>Pricing</h2>
            <p className="lg:col-span-5 lg:col-start-8 text-base text-muted leading-relaxed self-end">
              One-time setup fee. Most stores are ready to launch within days.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 border border-line rounded-[6px] overflow-hidden">
            {plans.map((plan, i) => (
              <div
                key={plan.name}
                className={`flex flex-col p-7 sm:p-8 ${i > 0 ? "border-t md:border-t-0 md:border-l border-line" : ""} ${
                  plan.popular ? "bg-white shadow-[inset_0_3px_0_var(--color-brand)]" : "bg-white"
                }`}
              >
                <div className="flex items-baseline justify-between gap-3">
                  <h3 className="text-lg font-semibold text-ink">{plan.name}</h3>
                  {plan.popular && (
                    <span className="text-sm font-medium text-brand">Recommended</span>
                  )}
                </div>
                <p className="mt-1 text-[15px] text-muted">{plan.desc}</p>
                <p className="mt-6 text-[40px] leading-none font-semibold tracking-[-0.02em] text-ink">
                  {plan.price}
                </p>
                <p className="mt-2 text-sm text-muted">{plan.period}</p>

                <ul className="mt-7 pt-6 border-t border-line space-y-3 flex-1">
                  {plan.items.map((item) => (
                    <li key={item} className="flex gap-2.5 text-[15px] text-ink">
                      <Check size={18} className="text-brand shrink-0 mt-0.5" />
                      {item}
                    </li>
                  ))}
                </ul>

                <a
                  href="#contact"
                  className={`mt-8 ${plan.popular ? BTN_PRIMARY : BTN_SECONDARY} w-full`}
                >
                  {plan.price === "Custom" ? "Ask for a quote" : `Choose ${plan.name}`}
                </a>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CONTACT */}
      <section id="contact" className="bg-ink text-white">
        <div className={`${WRAP} py-20 sm:py-24 grid grid-cols-1 lg:grid-cols-12 gap-10`}>
          <div className="lg:col-span-6">
            <h2 className="text-[30px] sm:text-[38px] leading-[1.15] font-semibold tracking-[-0.02em]">
              Tell us about your store
            </h2>
            <p className="mt-4 text-base text-white/70 leading-relaxed max-w-md">
              Send us what you sell and how you get orders today. We will reply
              with a plan and a timeline.
            </p>
          </div>
          <dl className="lg:col-span-5 lg:col-start-8 divide-y divide-white/15 border-y border-white/15">
            <div className="py-4 flex justify-between gap-6">
              <dt className="text-white/60">Email</dt>
              <dd>
                <a href={`mailto:${company.email}`} className="hover:underline underline-offset-4">
                  {company.email}
                </a>
              </dd>
            </div>
            <div className="py-4 flex justify-between gap-6">
              <dt className="text-white/60">Phone</dt>
              <dd>
                <a href={`tel:${company.phone.replace(/[^+\d]/g, "")}`} className="hover:underline underline-offset-4">
                  {company.phone}
                </a>
              </dd>
            </div>
            <div className="py-4 flex justify-between gap-6">
              <dt className="text-white/60">Office</dt>
              <dd>{company.location}</dd>
            </div>
          </dl>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="mt-auto bg-white border-t border-line">
        <div className={`${WRAP} py-10 flex flex-col md:flex-row md:items-center justify-between gap-6`}>
          <Link href="/" className="shrink-0">
            <Image
              src="/softx-logo.png"
              alt="SoftX Easy Software Solution"
              width={145}
              height={40}
              className="h-8 w-auto object-contain"
            />
          </Link>
          <nav className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted" aria-label="Footer">
            <a href={frontendUrl} target="_blank" rel="noopener noreferrer" className="hover:text-ink">Demo store</a>
            <a href={adminUrl} target="_blank" rel="noopener noreferrer" className="hover:text-ink">Demo admin panel</a>
            <a href="#pricing" className="hover:text-ink">Pricing</a>
            <a href="#contact" className="hover:text-ink">Contact</a>
          </nav>
          <p className="text-sm text-muted">
            © {new Date().getFullYear()} SoftX ({company.domain})
          </p>
        </div>
      </footer>
    </div>
  );
}
