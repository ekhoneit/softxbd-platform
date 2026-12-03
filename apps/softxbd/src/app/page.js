import Link from "next/link";
import Image from "next/image";
import { ArrowRight, ArrowUpRight, Check, Star, Plus, Mail, Phone, MapPin, MessageCircle, Quote } from "lucide-react";
import SoftXNavbar from "@/components/SoftX/Navbar";
import VideoTutorialsSection from "@/components/SoftX/VideoTutorialsSection";
import LiveDemoPreview from "@/components/SoftX/LiveDemoPreview";
import ContactForm from "@/components/SoftX/ContactForm";
import Icon from "@/components/SoftX/Icon";
import RichText from "@/components/SoftX/RichText";
import { getSite } from "@/lib/site";

// Everything on this page is managed from the admin panel (admin.softx.bd).
// The page is cached and refreshed the moment something is saved there.

const WRAP = "max-w-[1200px] mx-auto px-5 sm:px-8";
const H2 = "text-[30px] sm:text-[40px] leading-[1.25] font-semibold tracking-[-0.01em] text-ink";
const LEAD = "text-[17px] text-muted leading-[1.75]";
const BTN_PRIMARY =
  "inline-flex items-center justify-center gap-2 h-12 px-5 rounded-[4px] bg-brand hover:bg-brand-dark text-white text-[16px] font-medium transition-colors";
const BTN_SECONDARY =
  "inline-flex items-center justify-center gap-2 h-12 px-5 rounded-[4px] border border-ink/20 hover:border-ink bg-surface text-ink text-[16px] font-medium transition-colors";

const bn = (n) => String(n).replace(/\d/g, (d) => "০১২৩৪৫৬৭৮৯"[d]);
const idx = (i) => bn(String(i + 1).padStart(2, "0"));

/** "০২ / লাইভ ডেমো" label + heading + text, the same rhythm in every section */
function SectionHead({ index, label, title, subtitle, dark = false }) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-10 mb-12">
      <div className="lg:col-span-7">
        <p className={`text-[14px] font-medium ${dark ? "text-accent" : "text-brand"}`}>
          <span className="font-mono text-[13px]">{index}</span> <span className={dark ? "text-white/30" : "text-muted/60"}>/</span> {label}
        </p>
        <h2 className={`mt-3 ${dark ? "text-[30px] sm:text-[40px] leading-[1.25] font-semibold text-white" : H2}`}>{title}</h2>
      </div>
      {subtitle && (
        <p className={`lg:col-span-5 self-end ${dark ? "text-[17px] text-white/65 leading-[1.75]" : LEAD}`}>{subtitle}</p>
      )}
    </div>
  );
}

export default async function SoftXHomePage() {
  const { site, copy, items, plans, demos, tutorials, testimonials, projects = [], logos = [] } = await getSite();
  const liveDemo = demos.find((d) => d.status === "live" && d.storefrontUrl);
  const year = bn(new Date().getFullYear());
  const whatsappHref = site.whatsapp ? `https://wa.me/${String(site.whatsapp).replace(/\D/g, "")}` : null;
  let n = 0; // running section number

  return (
    <div className="sx-site min-h-screen flex flex-col bg-page text-ink font-sans antialiased">
      <SoftXNavbar storefrontUrl={liveDemo?.storefrontUrl} adminUrl={liveDemo?.adminUrl} />

      {/* ---------------- HERO ---------------- */}
      <section className="relative bg-mist border-b border-line overflow-hidden">
        <div
          aria-hidden="true"
          className="sx-grid pointer-events-none absolute inset-0 opacity-70"
          style={{
            maskImage: "radial-gradient(ellipse at 72% 18%, black 8%, transparent 68%)",
            WebkitMaskImage: "radial-gradient(ellipse at 72% 18%, black 8%, transparent 68%)",
          }}
        />
        <div className={`${WRAP} relative py-16 sm:py-24 grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 items-center`}>
          <div className="lg:col-span-7">
            {copy.hero.badge && (
              <p className="inline-flex items-center gap-2 h-8 px-3 rounded-[4px] bg-surface border border-line text-[14px] text-ink">
                <span className="w-1.5 h-1.5 rounded-full bg-brand" aria-hidden="true" />
                {copy.hero.badge}
              </p>
            )}
            <h1 className="mt-6 text-[38px] sm:text-[52px] lg:text-[58px] leading-[1.22] font-semibold tracking-[-0.01em] text-ink">
              {copy.hero.titleLead}{" "}
              <span className="text-brand">{copy.hero.titleHighlight}</span>
            </h1>
            <p className="mt-6 text-[18px] sm:text-[19px] font-light text-muted leading-[1.8] max-w-xl">{copy.hero.subtitle}</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <a href="#contact" className={BTN_PRIMARY}>
                {copy.hero.primaryCta}
                <ArrowRight size={18} />
              </a>
              {demos.length > 0 && (
                <a href="#demos" className={BTN_SECONDARY}>
                  {copy.hero.secondaryCta}
                </a>
              )}
            </div>
            {items.hero_points?.length > 0 && (
              <ul className="mt-9 grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2.5 max-w-xl">
                {items.hero_points.map((p) => (
                  <li key={p.id} className="flex gap-2 text-[16px] text-ink">
                    <Check size={19} className="text-brand shrink-0 mt-0.5" aria-hidden="true" />
                    {p.title}
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Console-style card: what the client gets */}
          {items.what_you_get?.length > 0 && (
            <div className="lg:col-span-5">
              <div className="rounded-[6px] border border-line bg-surface shadow-[0_24px_48px_-28px_rgba(13,21,38,0.4)]">
                <div className="h-11 px-4 flex items-center gap-3 border-b border-line">
                  <div className="flex gap-1.5" aria-hidden="true">
                    <span className="w-2.5 h-2.5 rounded-full bg-line" />
                    <span className="w-2.5 h-2.5 rounded-full bg-line" />
                    <span className="w-2.5 h-2.5 rounded-full bg-line" />
                  </div>
                  <span className="font-mono text-[12px] text-muted truncate">admin.yourbrand.com</span>
                  <span className="ml-auto inline-flex items-center gap-1.5 text-[12.5px] text-brand">
                    <span className="w-1.5 h-1.5 rounded-full bg-brand" aria-hidden="true" /> {copy.heroPanel.title}
                  </span>
                </div>
                <ol className="divide-y divide-line">
                  {items.what_you_get.map((it, i) => (
                    <li key={it.id} className="px-5 py-4 flex gap-4">
                      <span className="w-10 h-10 shrink-0 rounded-[4px] bg-brand-soft text-brand flex items-center justify-center">
                        <Icon name={it.icon} size={19} aria-hidden="true" />
                      </span>
                      <div className="min-w-0">
                        <p className="text-[16px] font-semibold text-ink">
                          <span className="font-mono text-[12px] text-muted font-normal mr-2">{idx(i)}</span>
                          {it.title}
                        </p>
                        {it.description && <p className="mt-0.5 text-[15px] text-muted leading-relaxed">{it.description}</p>}
                      </div>
                    </li>
                  ))}
                </ol>
                {copy.heroPanel.subtitle && (
                  <div className="px-5 py-3 border-t border-line bg-mist text-[14px] text-muted flex items-center gap-2">
                    <span className="font-mono text-[12px] text-brand">$</span> {copy.heroPanel.subtitle}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* ---------------- SPEC STRIP ---------------- */}
      {items.stats?.length > 0 && (
        <section className="border-b border-line bg-page">
          <dl className={`${WRAP} grid grid-cols-1 sm:grid-cols-3`}>
            {items.stats.map((s, i) => (
              <div key={s.id} className={`py-6 sm:py-8 ${i > 0 ? "border-t sm:border-t-0 sm:border-l border-line sm:pl-8" : ""}`}>
                <dt className="text-[14px] text-muted">{s.title}</dt>
                <dd className="mt-1.5 text-[17px] font-medium text-ink">{s.description}</dd>
              </div>
            ))}
          </dl>
        </section>
      )}

      {/* ---------------- TRUSTED BY ---------------- */}
      {logos.length > 0 && (
        <section className="border-b border-line bg-page" aria-label={copy.trusted?.title}>
          <div className={`${WRAP} py-8 flex flex-col lg:flex-row lg:items-center gap-5 lg:gap-10`}>
            <p className="shrink-0 text-[14px] text-muted lg:w-48">{copy.trusted?.title}</p>
            <ul className="flex flex-wrap items-center gap-x-10 gap-y-5">
              {logos.map((l) => {
                const inner = l.image ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={l.image} alt={l.name} loading="lazy" className="h-8 sm:h-9 w-auto max-w-[150px] object-contain grayscale opacity-70 hover:grayscale-0 hover:opacity-100 transition dark:invert dark:hue-rotate-180" />
                ) : (
                  <span className="text-[18px] font-semibold tracking-[-0.01em] text-ink/55 hover:text-ink transition-colors">{l.name}</span>
                );
                return (
                  <li key={l.id}>
                    {l.url ? <a href={l.url} target="_blank" rel="noopener noreferrer" title={l.name}>{inner}</a> : inner}
                  </li>
                );
              })}
            </ul>
          </div>
        </section>
      )}

      {/* ---------------- LIVE DEMO ---------------- */}
      {demos.length > 0 && (
        <section id="demos" className="py-20 sm:py-24 scroll-mt-16 bg-page">
          <div className={WRAP}>
            <SectionHead index={idx(n++)} label="লাইভ ডেমো" title={copy.demos.title} subtitle={copy.demos.subtitle} />
            <LiveDemoPreview demos={demos} note={copy.demos.note} />
          </div>
        </section>
      )}

      {/* ---------------- OUR WORKS ---------------- */}
      {projects.length > 0 && (
        <section id="works" className="py-20 sm:py-24 bg-mist border-y border-line scroll-mt-16">
          <div className={WRAP}>
            <SectionHead index={idx(n++)} label="আমাদের কাজ" title={copy.projects?.title} subtitle={copy.projects?.subtitle} />
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {projects.map((p) => {
                const host = p.url ? p.url.replace(/^https?:\/\//, "").replace(/\/$/, "") : "";
                const Card = p.url ? "a" : "div";
                return (
                  <Card
                    key={p.id}
                    {...(p.url ? { href: p.url, target: "_blank", rel: "noopener noreferrer" } : {})}
                    className="group flex flex-col rounded-[6px] border border-line bg-surface overflow-hidden hover:border-ink/30 transition-colors"
                  >
                    <div className="h-9 px-3 flex items-center gap-2 border-b border-line bg-mist">
                      <span className="flex gap-1" aria-hidden="true">
                        <span className="w-2 h-2 rounded-full bg-line" />
                        <span className="w-2 h-2 rounded-full bg-line" />
                        <span className="w-2 h-2 rounded-full bg-line" />
                      </span>
                      {host && <span className="ml-1 truncate font-mono text-[11.5px] text-muted">{host}</span>}
                    </div>
                    <div className="relative aspect-[16/10] overflow-hidden bg-mist">
                      {p.image ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={p.image} alt={`${p.name} ওয়েবসাইট`} loading="lazy" className="absolute inset-0 h-full w-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.03]" />
                      ) : (
                        <div className="absolute inset-0 sx-grid opacity-60" aria-hidden="true" />
                      )}
                    </div>
                    <div className="flex flex-1 flex-col p-5">
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <h3 className="text-[18px] font-semibold text-ink">{p.name}</h3>
                          {p.category && <p className="text-[14px] text-muted mt-0.5">{p.category}</p>}
                        </div>
                        {p.url && <ArrowUpRight size={18} className="shrink-0 mt-1 text-muted group-hover:text-brand transition-colors" aria-hidden="true" />}
                      </div>
                      {p.description && <p className="mt-3 text-[15px] text-ink/75 leading-relaxed">{p.description}</p>}
                      {p.tags?.length > 0 && (
                        <ul className="mt-4 pt-4 border-t border-line flex flex-wrap gap-1.5">
                          {p.tags.map((t) => (
                            <li key={t} className="h-6 px-2 inline-flex items-center rounded-[3px] bg-mist border border-line text-[12.5px] text-muted">{t}</li>
                          ))}
                        </ul>
                      )}
                    </div>
                  </Card>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* ---------------- WHY SOFTX ---------------- */}
      <section id="why" className="relative py-20 sm:py-28 bg-deep text-white scroll-mt-16 overflow-hidden">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-[0.07]"
          style={{
            backgroundImage: "linear-gradient(#fff 1px, transparent 1px), linear-gradient(90deg, #fff 1px, transparent 1px)",
            backgroundSize: "48px 48px",
            maskImage: "radial-gradient(ellipse at 20% 30%, black 10%, transparent 65%)",
            WebkitMaskImage: "radial-gradient(ellipse at 20% 30%, black 10%, transparent 65%)",
          }}
        />
        <div className={`${WRAP} relative`}>
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
            <div className="lg:col-span-5">
              <p className="text-[14px] font-medium text-accent">
                <span className="font-mono text-[13px]">{idx(n++)}</span> <span className="text-white/30">/</span> {copy.why.eyebrow}
              </p>
              <h2 className="mt-3 text-[30px] sm:text-[38px] leading-[1.3] font-semibold">{copy.why.title}</h2>
              <p className="mt-5 text-[17px] text-white/65 leading-[1.8] font-light">{copy.why.body}</p>
            </div>
            {items.why?.length > 0 && (
              <div className="lg:col-span-6 lg:col-start-7 grid grid-cols-1 sm:grid-cols-2 gap-x-8">
                {items.why.map((w) => (
                  <div key={w.id} className="py-6 border-t border-white/15">
                    <Icon name={w.icon} size={22} strokeWidth={1.75} className="text-accent" aria-hidden="true" />
                    <h3 className="mt-3 text-[19px] font-semibold">{w.title}</h3>
                    {w.description && <p className="mt-2 text-[16px] text-white/65 leading-relaxed">{w.description}</p>}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* ---------------- HOW WE WORK ---------------- */}
      {items.steps?.length > 0 && (
        <section className="py-20 sm:py-24 border-b border-line bg-page">
          <div className={WRAP}>
            <SectionHead index={idx(n++)} label="কাজের ধাপ" title={copy.steps.title} subtitle={copy.steps.subtitle} />
            <ol className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-8">
              {items.steps.map((s, i) => (
                <li key={s.id} className="py-7 border-t-2 border-ink">
                  <p className="font-mono text-[14px] text-brand">{idx(i)}</p>
                  <h3 className="mt-3 text-[19px] font-semibold text-ink">{s.title}</h3>
                  {s.description && <p className="mt-2 text-[16px] text-muted leading-relaxed">{s.description}</p>}
                </li>
              ))}
            </ol>
          </div>
        </section>
      )}

      {/* ---------------- FEATURES ---------------- */}
      {items.features?.length > 0 && (
        <section id="features" className="py-20 sm:py-28 bg-mist border-b border-line scroll-mt-16">
          <div className={WRAP}>
            <SectionHead index={idx(n++)} label="ফিচার" title={copy.features.title} subtitle={copy.features.subtitle} />
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 border-t border-l border-line">
              {items.features.map((f) => (
                <div key={f.id} className="p-7 border-r border-b border-line bg-surface/60 hover:bg-surface transition-colors">
                  <span className="flex h-10 w-10 items-center justify-center rounded-[4px] border border-line text-brand bg-surface">
                    <Icon name={f.icon} size={20} strokeWidth={1.75} aria-hidden="true" />
                  </span>
                  <h3 className="mt-5 text-[19px] font-semibold text-ink">{f.title}</h3>
                  {f.description && <p className="mt-2 text-[16px] text-muted leading-relaxed">{f.description}</p>}
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ---------------- VIDEO TUTORIALS ---------------- */}
      {tutorials.length > 0 && (
        <section id="tutorials" className="py-20 sm:py-28 bg-page border-b border-line scroll-mt-16">
          <div className={WRAP}>
            <SectionHead index={idx(n++)} label="ভিডিও টিউটোরিয়াল" title={copy.tutorials.title} subtitle={copy.tutorials.subtitle} />
            <VideoTutorialsSection tutorials={tutorials} />
          </div>
        </section>
      )}

      {/* ---------------- REVIEWS ---------------- */}
      {testimonials.length > 0 && (
        <section id="reviews" className="py-20 sm:py-28 bg-mist border-b border-line scroll-mt-16">
          <div className={WRAP}>
            <SectionHead index={idx(n++)} label="রিভিউ" title={copy.testimonials.title} subtitle={copy.testimonials.subtitle} />
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {testimonials.map((t) => (
                <figure key={t.id} className="flex flex-col rounded-[6px] border border-line bg-surface p-6">
                  <div className="flex items-center justify-between">
                    <span className="inline-flex gap-0.5" aria-label={`৫-এর মধ্যে ${bn(t.rating)}`}>
                      {[1, 2, 3, 4, 5].map((s) => (
                        <Star key={s} size={16} className={s <= t.rating ? "fill-amber-400 text-amber-400" : "text-line"} aria-hidden="true" />
                      ))}
                    </span>
                    <Quote size={22} className="text-line" aria-hidden="true" />
                  </div>
                  <blockquote className="mt-4 flex-1 text-[16.5px] text-ink leading-[1.8]">{t.text}</blockquote>
                  <figcaption className="mt-6 pt-5 border-t border-line flex items-center gap-3">
                    {t.image ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={t.image} alt="" className="h-11 w-11 rounded-full object-cover border border-line" loading="lazy" />
                    ) : (
                      <span className="h-11 w-11 rounded-full bg-brand-soft text-brand flex items-center justify-center text-[17px] font-semibold">{t.name.slice(0, 1)}</span>
                    )}
                    <span className="min-w-0">
                      <span className="block text-[16px] font-semibold text-ink truncate">{t.name}</span>
                      {(t.role || t.company) && <span className="block text-[14px] text-muted truncate">{[t.role, t.company].filter(Boolean).join(", ")}</span>}
                    </span>
                  </figcaption>
                </figure>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ---------------- PRICING ---------------- */}
      {plans.length > 0 && (
        <section id="pricing" className="py-20 sm:py-28 bg-page border-b border-line scroll-mt-16">
          <div className={WRAP}>
            <SectionHead index={idx(n++)} label="প্রাইস" title={copy.pricing.title} subtitle={copy.pricing.subtitle} />
            <div className={`grid grid-cols-1 ${plans.length >= 3 ? "md:grid-cols-3" : plans.length === 2 ? "md:grid-cols-2" : ""} border border-line rounded-[6px] overflow-hidden`}>
              {plans.map((plan, i) => (
                <div
                  key={plan.id}
                  className={`flex flex-col p-7 sm:p-8 bg-surface ${i > 0 ? "border-t md:border-t-0 md:border-l border-line" : ""} ${
                    plan.popular ? "shadow-[inset_0_3px_0_var(--sx-brand)]" : ""
                  }`}
                >
                  <div className="flex items-baseline justify-between gap-3">
                    <h3 className="text-[20px] font-semibold text-ink">{plan.name}</h3>
                    {plan.popular && <span className="text-[14px] font-medium text-brand">{copy.pricing.popularLabel}</span>}
                  </div>
                  {plan.description && <p className="mt-1 text-[16px] text-muted">{plan.description}</p>}
                  <p className="mt-6 text-[40px] leading-none font-semibold text-ink">{plan.price}</p>
                  {plan.period && <p className="mt-3 text-[15px] text-muted">{plan.period}</p>}
                  {plan.features?.length > 0 && (
                    <ul className="mt-7 pt-6 border-t border-line space-y-3 flex-1">
                      {plan.features.map((item) => (
                        <li key={item} className="flex gap-2.5 text-[16px] text-ink">
                          <Check size={19} className="text-brand shrink-0 mt-0.5" aria-hidden="true" />
                          {item}
                        </li>
                      ))}
                    </ul>
                  )}
                  <a href={`/portal/order?plan=${encodeURIComponent(plan.id)}`} className={`mt-8 ${plan.popular ? BTN_PRIMARY : BTN_SECONDARY} w-full`}>
                    {plan.ctaLabel || "যোগাযোগ করুন"}
                  </a>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ---------------- FAQ ---------------- */}
      {items.faq?.length > 0 && (
        <section id="faq" className="py-20 sm:py-24 bg-mist border-b border-line scroll-mt-16">
          <div className={`${WRAP} grid grid-cols-1 lg:grid-cols-12 gap-10`}>
            <div className="lg:col-span-4">
              <p className="text-[14px] font-medium text-brand">
                <span className="font-mono text-[13px]">{idx(n++)}</span> <span className="text-muted/60">/</span> প্রশ্নোত্তর
              </p>
              <h2 className={`mt-3 ${H2}`}>{copy.faq.title}</h2>
              {copy.faq.subtitle && <p className={`mt-4 ${LEAD}`}>{copy.faq.subtitle}</p>}
            </div>
            <div className="lg:col-span-8 border-t border-line">
              {items.faq.map((q) => (
                <details key={q.id} className="sx-faq group border-b border-line">
                  <summary className="flex cursor-pointer list-none items-start justify-between gap-6 py-5 text-[18px] font-medium text-ink">
                    {q.title}
                    <Plus size={20} className="shrink-0 mt-1 text-muted transition-transform group-open:rotate-45" aria-hidden="true" />
                  </summary>
                  <RichText text={q.description} className="pb-6 -mt-1 text-[16px] text-muted leading-[1.8] max-w-3xl" />
                </details>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ---------------- CONTACT ---------------- */}
      <section id="contact" className="bg-deep text-white scroll-mt-16 border-t border-white/10">
        <div className={`${WRAP} py-20 sm:py-24 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14`}>
          <div className="lg:col-span-5">
            <p className="text-[14px] font-medium text-accent">
              <span className="font-mono text-[13px]">{idx(n++)}</span> <span className="text-white/30">/</span> যোগাযোগ
            </p>
            <h2 className="mt-3 text-[30px] sm:text-[40px] leading-[1.25] font-semibold">{copy.contact.title}</h2>
            <p className="mt-4 text-[17px] text-white/65 leading-[1.8] max-w-md">{copy.contact.subtitle}</p>
            <dl className="mt-9 divide-y divide-white/10 border-y border-white/10">
              {site.phone && (
                <div className="py-4 flex items-center gap-4">
                  <dt className="flex items-center gap-2 w-28 text-white/50 text-[15px]"><Phone size={16} /> ফোন</dt>
                  <dd><a href={`tel:${site.phone.replace(/[^+\d]/g, "")}`} className="text-[16px] hover:underline underline-offset-4">{site.phone}</a></dd>
                </div>
              )}
              {whatsappHref && (
                <div className="py-4 flex items-center gap-4">
                  <dt className="flex items-center gap-2 w-28 text-white/50 text-[15px]"><MessageCircle size={16} /> হোয়াটসঅ্যাপ</dt>
                  <dd><a href={whatsappHref} target="_blank" rel="noopener noreferrer" className="text-[16px] hover:underline underline-offset-4">মেসেজ করুন</a></dd>
                </div>
              )}
              {site.email && (
                <div className="py-4 flex items-center gap-4">
                  <dt className="flex items-center gap-2 w-28 text-white/50 text-[15px]"><Mail size={16} /> ইমেইল</dt>
                  <dd><a href={`mailto:${site.email}`} className="text-[16px] hover:underline underline-offset-4">{site.email}</a></dd>
                </div>
              )}
              {site.address && (
                <div className="py-4 flex items-center gap-4">
                  <dt className="flex items-center gap-2 w-28 text-white/50 text-[15px]"><MapPin size={16} /> অফিস</dt>
                  <dd className="text-[16px]">{site.address}</dd>
                </div>
              )}
            </dl>
          </div>
          <div className="lg:col-span-7">
            <ContactForm title={copy.contact.formTitle} successMessage={copy.contact.successMessage} />
          </div>
        </div>
      </section>

      {/* ---------------- FOOTER ---------------- */}
      <footer className="mt-auto bg-page border-t border-line">
        <div className={`${WRAP} py-10 grid gap-8 md:grid-cols-[1.2fr_1fr_auto] md:items-start`}>
          <div>
            <Link href="/" className="inline-block" aria-label="SoftX">
              <Image src="/softx-logo.png" alt="SoftX Easy Software Solution" width={145} height={40} className="h-8 w-auto object-contain dark:invert dark:hue-rotate-180" />
            </Link>
            {site.footerNote && <p className="mt-3 text-[15px] text-muted max-w-sm leading-relaxed">{site.footerNote}</p>}
          </div>
          <nav className="grid grid-cols-2 gap-x-6 gap-y-2.5 text-[15px] text-muted" aria-label="ফুটার">
            {liveDemo?.storefrontUrl && <a href={liveDemo.storefrontUrl} target="_blank" rel="noopener noreferrer" className="hover:text-ink">ডেমো স্টোর</a>}
            {liveDemo?.adminUrl && <a href={liveDemo.adminUrl} target="_blank" rel="noopener noreferrer" className="hover:text-ink">ডেমো অ্যাডমিন</a>}
            <a href="#features" className="hover:text-ink">ফিচার</a>
            <a href="#pricing" className="hover:text-ink">প্রাইস</a>
            <a href="#tutorials" className="hover:text-ink">টিউটোরিয়াল</a>
            <a href="#contact" className="hover:text-ink">যোগাযোগ</a>
          </nav>
          <div className="flex flex-col gap-3 md:items-end">
            <div className="flex gap-2">
              {[
                [site.facebook, "Facebook"],
                [site.youtube, "YouTube"],
                [site.linkedin, "LinkedIn"],
              ]
                .filter(([href]) => href)
                .map(([href, label]) => (
                  <a key={label} href={href} target="_blank" rel="noopener noreferrer" className="h-9 px-3 inline-flex items-center rounded-[4px] border border-line text-[14px] text-muted hover:text-ink hover:border-ink/30">
                    {label}
                  </a>
                ))}
            </div>
            <p className="text-[14px] text-muted">© {year} {site.brandName} ({site.domain})</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
