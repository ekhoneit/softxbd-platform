// One definition per manageable list. Used by the admin API (validation) and
// the admin UI (forms, tables). Pure data: safe to import on client and server.

// Icons the website knows how to draw (lucide-react names)
export const ICONS = [
  "Store", "ClipboardList", "PhoneCall", "Wallet", "MapPin", "Layers", "BarChart3", "LifeBuoy",
  "Zap", "Truck", "LayoutGrid", "ShieldCheck", "Package", "Boxes", "Users", "Rocket", "Code2",
  "Smartphone", "Globe", "Megaphone", "CreditCard", "Headphones", "Gauge", "Lock", "Sparkles",
  "Settings", "FileText", "PieChart", "Search", "Clock",
];

// Groups of small blocks on the homepage
export const ITEM_GROUPS = {
  hero_points: { label: "Hero checklist", hint: "Short points under the hero buttons", fields: ["title"] },
  stats: { label: "Spec strip", hint: "The three-column strip under the hero (title = label, text = value)", fields: ["title", "description"] },
  what_you_get: { label: "What you get (hero card)", hint: "Rows in the card on the right of the hero", fields: ["icon", "title", "description"] },
  why: { label: "Why EkhoneIT", hint: "Reasons in the dark section", fields: ["icon", "title", "description"] },
  steps: { label: "How we work", hint: "Numbered steps, in order", fields: ["title", "description"] },
  features: { label: "Features", hint: "What comes with every store", fields: ["icon", "title", "description"] },
  faq: { label: "FAQ", hint: "Question as title, answer as text. The section shows when there is at least one.", fields: ["title", "description"], richText: ["description"] },
};

/**
 * field types: text, textarea, richtext (HTML, cleaned on the server), url, image, number, rating, toggle, select, list, icon
 */
export const RESOURCES = {
  plans: {
    model: "plan",
    label: "Pricing plan",
    plural: "Pricing",
    fields: [
      { name: "name", label: "Plan name", type: "text", required: true },
      { name: "price", label: "Price", type: "text", required: true, placeholder: "৳১৮,০০০ or কাস্টম" },
      { name: "period", label: "Price note", type: "text", placeholder: "একবারের সেটআপ" },
      { name: "description", label: "Short description", type: "textarea" },
      { name: "features", label: "What's included", type: "list", placeholder: "One item per line" },
      { name: "ctaLabel", label: "Button text", type: "text", placeholder: "স্টার্টার নিন" },
      { name: "popular", label: "Highlight as most popular", type: "toggle" },
      { name: "active", label: "Show on website", type: "toggle", default: true },
    ],
    columns: ["name", "price", "period", "popular"],
  },
  demos: {
    model: "demo",
    label: "Demo website",
    plural: "Demo websites",
    fields: [
      { name: "name", label: "Project name", type: "text", required: true },
      { name: "brandName", label: "Brand name", type: "text", required: true },
      { name: "category", label: "Category", type: "text" },
      { name: "description", label: "Description", type: "textarea" },
      { name: "status", label: "Status", type: "select", options: [{ value: "live", label: "Live (clickable)" }, { value: "soon", label: "Coming soon (locked)" }], default: "live" },
      { name: "storefrontUrl", label: "Storefront URL", type: "url", placeholder: "https://demo.ekhoneit.com" },
      { name: "adminUrl", label: "Admin panel URL", type: "url", placeholder: "https://demo-admin.ekhoneit.com" },
      { name: "thumbnail", label: "Thumbnail", type: "image" },
      { name: "highlights", label: "Highlights", type: "list", placeholder: "One per line" },
      { name: "loginEmail", label: "Demo admin email", type: "text" },
      { name: "loginPassword", label: "Demo admin password", type: "text" },
      { name: "active", label: "Show on website", type: "toggle", default: true },
    ],
    columns: ["brandName", "name", "status"],
  },
  tutorials: {
    model: "tutorial",
    label: "Video tutorial",
    plural: "Video tutorials",
    fields: [
      { name: "title", label: "Title", type: "text", required: true },
      { name: "category", label: "Category", type: "text" },
      { name: "duration", label: "Duration", type: "text", placeholder: "০৪:৩০" },
      { name: "youtubeUrl", label: "YouTube link", type: "url", placeholder: "https://youtu.be/..." },
      { name: "description", label: "Description", type: "richtext" },
      { name: "active", label: "Show on website", type: "toggle", default: true },
    ],
    columns: ["title", "category", "duration", "youtubeUrl"],
  },
  testimonials: {
    model: "testimonial",
    label: "Review",
    plural: "Reviews",
    fields: [
      { name: "name", label: "Name", type: "text", required: true },
      { name: "role", label: "Designation", type: "text", placeholder: "Founder" },
      { name: "company", label: "Business", type: "text", placeholder: "Brand name" },
      { name: "image", label: "Photo", type: "image" },
      { name: "rating", label: "Rating", type: "rating", required: true, default: 5 },
      { name: "text", label: "Review", type: "textarea", required: true },
      { name: "active", label: "Show on website", type: "toggle", default: true },
    ],
    columns: ["name", "company", "rating"],
  },
  projects: {
    model: "project",
    label: "Project",
    plural: "Our works",
    fields: [
      { name: "name", label: "Project name", type: "text", required: true },
      { name: "client", label: "Client", type: "text" },
      { name: "category", label: "Category", type: "text", placeholder: "ই-কমার্স, HRMS..." },
      { name: "url", label: "Website link", type: "url", placeholder: "https://..." },
      { name: "image", label: "Screenshot", type: "image" },
      { name: "description", label: "Short description", type: "textarea" },
      { name: "tags", label: "Tags", type: "list", placeholder: "One per line" },
      { name: "active", label: "Show on website", type: "toggle", default: true },
    ],
    columns: ["name", "category", "url"],
  },
  logos: {
    model: "clientLogo",
    label: "Client logo",
    plural: "Trusted by",
    fields: [
      { name: "name", label: "Company name", type: "text", required: true },
      { name: "image", label: "Logo", type: "image" },
      { name: "url", label: "Website link", type: "url", placeholder: "https://..." },
      { name: "active", label: "Show on website", type: "toggle", default: true },
    ],
    columns: ["name", "url"],
  },
  items: {
    model: "item",
    label: "Block",
    plural: "Blocks",
    fields: [
      { name: "icon", label: "Icon", type: "icon" },
      { name: "title", label: "Title", type: "text", required: true },
      { name: "description", label: "Text", type: "textarea" },
      { name: "active", label: "Show on website", type: "toggle", default: true },
    ],
    columns: ["title", "description"],
  },
};

const MAX_TEXT = 5000;

/** Validate and clean a body for a resource. Returns { data } or { error }. */
export function cleanInput(resourceKey, body, { partial = false } = {}) {
  const def = RESOURCES[resourceKey];
  if (!def) return { error: "Unknown resource" };
  const data = {};
  for (const f of def.fields) {
    if (!(f.name in (body || {}))) {
      if (!partial && f.required) return { error: `${f.label} is required` };
      continue;
    }
    let v = body[f.name];
    switch (f.type) {
      case "toggle":
        v = Boolean(v);
        break;
      case "rating":
        v = Math.min(5, Math.max(1, parseInt(v, 10) || 5));
        break;
      case "number":
        v = Number.isFinite(Number(v)) ? Number(v) : 0;
        break;
      case "list":
        v = (Array.isArray(v) ? v : String(v || "").split("\n")).map((s) => String(s).trim()).filter(Boolean).slice(0, 30);
        break;
      case "select":
        v = f.options.some((o) => o.value === v) ? v : f.default;
        break;
      case "icon":
        v = v ? String(v) : null;
        break;
      case "url":
      case "image": {
        v = String(v || "").trim();
        if (v && !/^https?:\/\//i.test(v) && !v.startsWith("/")) return { error: `${f.label} must start with https://` };
        v = v || null;
        break;
      }
      case "richtext":
        v = String(v ?? "").trim().slice(0, 20000);
        if (!v || v === "<p></p>") v = f.required ? "" : null;
        break;
      default:
        v = String(v ?? "").trim().slice(0, MAX_TEXT);
        if (!v) v = f.required ? "" : null;
    }
    if (f.required && (v === "" || v === null)) return { error: `${f.label} is required` };
    data[f.name] = v;
  }
  return { data };
}

/** Names of the rich-text fields for a resource (items: per group). */
export function richTextFields(resourceKey, group) {
  const def = RESOURCES[resourceKey];
  if (!def) return [];
  const own = def.fields.filter((f) => f.type === "richtext").map((f) => f.name);
  const extra = resourceKey === "items" && ITEM_GROUPS[group]?.richText ? ITEM_GROUPS[group].richText : [];
  return [...own, ...extra];
}
