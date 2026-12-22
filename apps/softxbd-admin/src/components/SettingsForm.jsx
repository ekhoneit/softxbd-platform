"use client";

import { useMemo, useState } from "react";
import { Save, Check } from "lucide-react";
import toast from "react-hot-toast";
import { Button, Card, Input, Textarea, Label, api } from "./ui";

// Labels for every editable text. Keys match prisma/defaults.json.
const SITE_FIELDS = [
  ["brandName", "Brand name"],
  ["domain", "Domain"],
  ["email", "Email"],
  ["phone", "Phone"],
  ["whatsapp", "WhatsApp number", "With country code, e.g. 8801XXXXXXXXX"],
  ["address", "Office address"],
  ["facebook", "Facebook page URL"],
  ["youtube", "YouTube channel URL"],
  ["linkedin", "LinkedIn URL"],
  ["seoTitle", "Google title (SEO)", "Shown as the page title in Google and browser tabs", true],
  ["seoDescription", "Google description (SEO)", "One or two sentences shown under the title in Google", true],
  ["footerNote", "Footer line", null, true],
];

const COPY_SECTIONS = {
  hero: ["Hero (top of the page)", { badge: "Small label above the title", titleLead: "Title, first line", titleHighlight: "Title, blue line", subtitle: "Text under the title", primaryCta: "Main button", secondaryCta: "Second button" }],
  heroPanel: ["Hero card", { title: "Card title", subtitle: "Card note" }],
  trusted: ["Trusted by (logo strip)", { title: "Title" }],
  demos: ["Live demo", { title: "Title", subtitle: "Text", note: "Note under the preview" }],
  projects: ["Our works", { title: "Title", subtitle: "Text" }],
  why: ["Why EkhoneIT", { eyebrow: "Small label", title: "Title", body: "Text" }],
  steps: ["How we work", { title: "Title", subtitle: "Text" }],
  tutorials: ["Video tutorials", { title: "Title", subtitle: "Text" }],
  features: ["Features", { title: "Title", subtitle: "Text" }],
  testimonials: ["Reviews", { title: "Title", subtitle: "Text" }],
  pricing: ["Pricing", { title: "Title", subtitle: "Text", popularLabel: "Most popular label" }],
  faq: ["FAQ", { title: "Title", subtitle: "Text" }],
  contact: ["Contact", { title: "Title", subtitle: "Text", formTitle: "Form title", successMessage: "Message after sending" }],
};

const LONG = new Set(["subtitle", "body", "note", "successMessage"]);

export default function SettingsForm({ initial }) {
  const [data, setData] = useState(initial);
  const [saved, setSaved] = useState(JSON.stringify(initial));
  const [saving, setSaving] = useState(false);
  const [tab, setTab] = useState("copy");
  const dirty = useMemo(() => JSON.stringify(data) !== saved, [data, saved]);

  const setSite = (k, v) => setData((d) => ({ ...d, site: { ...d.site, [k]: v } }));
  const setCopy = (section, k, v) => setData((d) => ({ ...d, copy: { ...d.copy, [section]: { ...d.copy[section], [k]: v } } }));

  const save = async () => {
    setSaving(true);
    try {
      const res = await api("/api/admin/settings", { method: "PUT", body: data });
      setSaved(JSON.stringify(data));
      toast.success(res.refreshed ? "Saved. ekhoneit.com is updated." : "Saved");
    } catch (e) {
      toast.error(e.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <div className="sticky top-16 z-20 -mx-4 sm:-mx-6 lg:-mx-8 2xl:-mx-10 px-4 sm:px-6 lg:px-8 2xl:px-10 py-3 mb-5 bg-bg/90 backdrop-blur border-b border-line flex flex-wrap items-center justify-between gap-3">
        <div className="flex gap-1 rounded-md border border-line bg-surface p-1" role="tablist">
          {[
            ["copy", "Page text"],
            ["site", "Contact & SEO"],
          ].map(([k, label]) => (
            <button
              key={k}
              role="tab"
              aria-selected={tab === k}
              onClick={() => setTab(k)}
              className={`h-8 px-3 rounded text-[13px] font-medium cursor-pointer transition-colors ${tab === k ? "bg-brand text-white" : "text-muted hover:text-ink"}`}
            >
              {label}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-3">
          <span className={`text-[13px] ${dirty ? "text-warning" : "text-muted"}`}>
            {dirty ? "Unsaved changes" : (
              <span className="inline-flex items-center gap-1"><Check size={14} className="text-success" /> All saved</span>
            )}
          </span>
          <Button onClick={save} loading={saving} disabled={!dirty}>
            <Save size={15} /> Save
          </Button>
        </div>
      </div>

      {tab === "site" ? (
        <Card className="p-5 sm:p-6">
          <div className="grid gap-5 sm:grid-cols-2">
            {SITE_FIELDS.map(([k, label, hint, wide]) => (
              <div key={k} className={wide ? "sm:col-span-2" : ""}>
                <Label htmlFor={`s-${k}`} hint={hint}>{label}</Label>
                {wide ? (
                  <Textarea id={`s-${k}`} rows={2} value={data.site[k] || ""} onChange={(e) => setSite(k, e.target.value)} />
                ) : (
                  <Input id={`s-${k}`} value={data.site[k] || ""} onChange={(e) => setSite(k, e.target.value)} />
                )}
              </div>
            ))}
          </div>
        </Card>
      ) : (
        <div className="space-y-4">
          {Object.entries(COPY_SECTIONS).map(([section, [title, fields]]) => (
            <Card key={section} className="p-5 sm:p-6">
              <h2 className="text-[16px] font-semibold text-ink mb-4">{title}</h2>
              <div className="grid gap-4 sm:grid-cols-2">
                {Object.entries(fields).map(([k, label]) => (
                  <div key={k} className={LONG.has(k) ? "sm:col-span-2" : ""}>
                    <Label htmlFor={`c-${section}-${k}`}>{label}</Label>
                    {LONG.has(k) ? (
                      <Textarea id={`c-${section}-${k}`} rows={3} value={data.copy[section]?.[k] || ""} onChange={(e) => setCopy(section, k, e.target.value)} />
                    ) : (
                      <Input id={`c-${section}-${k}`} value={data.copy[section]?.[k] || ""} onChange={(e) => setCopy(section, k, e.target.value)} />
                    )}
                  </div>
                ))}
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
