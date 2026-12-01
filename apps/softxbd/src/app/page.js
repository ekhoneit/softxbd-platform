import Link from "next/link";
import Image from "next/image";
import {
  ArrowRight,
  Check,
  Zap,
  BarChart3,
  Truck,
  LayoutGrid,
  ShieldCheck,
  Layers,
  Store,
  ClipboardList,
  PhoneCall,
  Wallet,
  MapPin,
  LifeBuoy,
} from "lucide-react";
import SoftXNavbar from "@/components/SoftX/Navbar";
import VideoTutorialsSection from "@/components/SoftX/VideoTutorialsSection";
import LiveDemoPreview from "@/components/SoftX/LiveDemoPreview";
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
      <section className="relative bg-mist border-b border-line overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-[0.55]"
          style={{
            backgroundImage:
              "linear-gradient(var(--color-line) 1px, transparent 1px), linear-gradient(90deg, var(--color-line) 1px, transparent 1px)",
            backgroundSize: "48px 48px",
            maskImage: "radial-gradient(ellipse at 70% 20%, black 10%, transparent 70%)",
            WebkitMaskImage: "radial-gradient(ellipse at 70% 20%, black 10%, transparent 70%)",
          }}
        />
        <div className={`${WRAP} relative py-16 sm:py-24 grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 items-center`}>
          <div className="lg:col-span-7">
            <p className="inline-flex items-center gap-2 h-8 px-3 rounded-[4px] bg-white border border-line text-[13px] text-ink">
              <span className="w-1.5 h-1.5 rounded-full bg-brand" aria-hidden="true" />
              E-commerce websites for Bangladeshi brands
            </p>
            <h1 className="mt-6 text-[40px] sm:text-[54px] lg:text-[60px] leading-[1.05] font-semibold tracking-[-0.03em] text-ink">
              Stop taking orders in the inbox.{" "}
              <span className="text-brand">Sell from your own website.</span>
            </h1>
            <p className="mt-6 text-[17px] sm:text-[18px] text-muted leading-relaxed max-w-xl">
              We build your online store and the admin panel that runs your whole
              business: orders, packaging, Steadfast and Pathao booking, follow-up
              calls, stock and profit. Set up for Facebook ads from day one.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <a href="#contact" className={BTN_PRIMARY}>
                Get your website
                <ArrowRight size={17} />
              </a>
              <a href="#demos" className={BTN_SECONDARY}>
                See a live store
              </a>
            </div>
            <ul className="mt-9 grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2.5 max-w-xl">
              {[
                "Your own domain and brand",
                "Cash on delivery checkout",
                "Steadfast and Pathao built in",
                "Meta Pixel, Conversion API and GTM",
              ].map((t) => (
                <li key={t} className="flex gap-2 text-[15px] text-ink">
                  <Check size={18} className="text-brand shrink-0 mt-0.5" aria-hidden="true" />
                  {t}
                </li>
              ))}
            </ul>
          </div>

          {/* What you get: one store, one back office */}
          <div className="lg:col-span-5">
            <div className="rounded-[6px] border border-line bg-white shadow-[0_24px_48px_-28px_rgba(13,21,38,0.35)]">
              <div className="px-5 py-4 border-b border-line flex items-center justify-between">
                <p className="text-sm font-semibold text-ink">What you get</p>
                <span className="text-[12px] text-muted">One setup, ready to sell</span>
              </div>
              <ol className="divide-y divide-line">
                {[
                  [Store, "Online store", "Product pages, collections, cart and COD checkout on your domain."],
                  [ClipboardList, "Order management", "Confirm, pack and ship. Courier status updates by itself."],
                  [PhoneCall, "Follow-up calls", "Failed checkouts and pending orders in one call list."],
                  [Wallet, "Accounts and profit", "Expenses, salaries, returns and a real profit and loss."],
                ].map(([Icon, title, desc], i) => (
                  <li key={title} className="px-5 py-4 flex gap-4">
                    <span className="w-9 h-9 shrink-0 rounded-[4px] bg-brand/10 text-brand flex items-center justify-center">
                      <Icon size={18} aria-hidden="true" />
                    </span>
                    <div>
                      <p className="text-[15px] font-semibold text-ink">
                        <span className="text-muted font-normal mr-1.5">{String(i + 1).padStart(2, "0")}</span>
                        {title}
                      </p>
                      <p className="mt-0.5 text-[14px] text-muted leading-relaxed">{desc}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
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

      {/* LIVE DEMO */}
      <section id="demos" className="py-20 sm:py-24 scroll-mt-16">
        <div className={WRAP}>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 mb-10">
            <h2 className={`lg:col-span-6 ${H2}`}>See a store we built, working live</h2>
            <p className="lg:col-span-5 lg:col-start-8 text-base text-muted leading-relaxed self-end">
              This is not a screenshot. Switch between the storefront your customers
              see and the admin panel your team uses. More demo stores are on the way.
            </p>
          </div>
          <LiveDemoPreview demos={demos} frontendUrl={frontendUrl} adminUrl={adminUrl} />
        </div>
      </section>

      {/* WHY SOFTX */}
      <section id="why" className="py-20 sm:py-28 bg-ink text-white scroll-mt-16">
        <div className={WRAP}>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
            <div className="lg:col-span-5">
              <p className="text-sm font-medium text-[#8fb3ff]">Why we built SoftX</p>
              <h2 className="mt-3 text-[30px] sm:text-[38px] leading-[1.15] font-semibold tracking-[-0.02em]">
                Bangladeshi brands deserve better than inbox orders and spreadsheets.
              </h2>
              <p className="mt-5 text-base text-white/70 leading-relaxed">
                Most online sellers here run on a Facebook page, a notebook and a
                courier app. Orders get lost, the same customer is called twice and
                nobody knows the real profit after returns. Our goal is simple: give
                every growing brand its own website and one place to run the business,
                built the way Bangladesh actually sells.
              </p>
            </div>
            <div className="lg:col-span-6 lg:col-start-7 grid grid-cols-1 sm:grid-cols-2 gap-x-8">
              {[
                [MapPin, "Made for how Bangladesh sells", "Cash on delivery, 01-numbers, Steadfast and Pathao, Dhaka and outside-Dhaka delivery charges."],
                [Layers, "Everything in one panel", "Orders, packaging, courier, follow-up calls, stock and accounts. No more five different apps."],
                [BarChart3, "Ads you can measure", "Meta Pixel and Conversion API send every purchase, so your ad budget goes to what works."],
                [LifeBuoy, "We stay after launch", "Video tutorials, staff training and support, so your team runs the store with confidence."],
              ].map(([Icon, title, desc]) => (
                <div key={title} className="py-6 border-t border-white/15">
                  <Icon size={22} strokeWidth={1.75} className="text-[#8fb3ff]" aria-hidden="true" />
                  <h3 className="mt-3 text-lg font-semibold">{title}</h3>
                  <p className="mt-2 text-[15px] text-white/65 leading-relaxed">{desc}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* HOW WE WORK */}
      <section className="py-20 sm:py-24 border-b border-line">
        <div className={WRAP}>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 mb-12">
            <h2 className={`lg:col-span-6 ${H2}`}>From first call to first order</h2>
            <p className="lg:col-span-5 lg:col-start-8 text-base text-muted leading-relaxed self-end">
              You focus on products and ads. We handle the website, the setup and
              training your team.
            </p>
          </div>
          <ol className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-8">
            {[
              ["Tell us about your business", "What you sell, how orders come in today and which courier you use."],
              ["We set up your store", "Your logo, colours, domain, products, courier and Meta tracking."],
              ["Train your team", "Staff roles for orders, packaging and calls, with video guides."],
              ["Launch and grow", "Run ads to your own site and see orders, returns and profit in one place."],
            ].map(([title, desc], i) => (
              <li key={title} className="py-7 border-t-2 border-ink">
                <p className="text-sm font-plexmono text-brand">{String(i + 1).padStart(2, "0")}</p>
                <h3 className="mt-3 text-lg font-semibold text-ink">{title}</h3>
                <p className="mt-2 text-[15px] text-muted leading-relaxed">{desc}</p>
              </li>
            ))}
          </ol>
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
