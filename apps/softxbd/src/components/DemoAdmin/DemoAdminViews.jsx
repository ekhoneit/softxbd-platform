"use client";

import { useState } from "react";
import { toast } from "react-hot-toast";
import {
  Trash2,
  Plus,
  Truck,
  Landmark,
  BadgePercent,
  LayoutTemplate,
  Users,
  Shield,
  BarChart3,
  Settings,
  Palette,
  CopyCheck,
  FileText,
  Boxes,
  RefreshCcw,
} from "lucide-react";
import {
  addGenericItem,
  deleteGenericItem,
  updateDemoProduct,
  updateNestedSection,
  updateStoreSettings,
} from "@/lib/demoStore";

export default function DemoAdminExtraViews({ slug, tab, data, onOpenInvoice }) {
  const [nameInput, setNameInput] = useState("");
  const [codeInput, setCodeInput] = useState("");
  const [extraInput, setExtraInput] = useState("");
  const [txAmount, setTxAmount] = useState("");
  const [txType, setTxType] = useState("INCOME");

  // 1. MAIN CATEGORY / SUBCATEGORY / BRANDS / UNITS / VARIANTS / WARRANTIES
  if (tab === "main-category") {
    return (
      <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
        <h2 className="text-lg font-extrabold text-slate-900">Main Categories</h2>
        <div className="flex flex-wrap gap-2">
          <input value={codeInput} onChange={(e) => setCodeInput(e.target.value)} placeholder="Code (e.g. AUDIO)" className="px-3 py-2 rounded-xl border border-slate-200 text-xs" />
          <input value={nameInput} onChange={(e) => setNameInput(e.target.value)} placeholder="Main Category Name" className="flex-1 px-3 py-2 rounded-xl border border-slate-200 text-xs" />
          <button
            onClick={() => {
              if (!nameInput.trim()) return;
              addGenericItem(slug, "mainCategories", { code: codeInput || "CAT", name: nameInput.trim(), status: true });
              setNameInput(""); setCodeInput("");
              toast.success("Main Category added");
            }}
            className="px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-bold cursor-pointer"
          >
            + Add Main Category
          </button>
        </div>
        <div className="divide-y divide-slate-100 text-xs">
          {(data.mainCategories || []).map((m) => (
            <div key={m.id} className="py-3 flex items-center justify-between">
              <div><span className="font-mono font-bold text-blue-600 mr-2">{m.code}</span><span className="font-bold">{m.name}</span></div>
              <button onClick={() => { deleteGenericItem(slug, "mainCategories", m.id); toast.success("Removed"); }} className="p-1.5 text-rose-500 hover:bg-rose-50 rounded-lg cursor-pointer"><Trash2 size={14} /></button>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (tab === "sub-category") {
    return (
      <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
        <h2 className="text-lg font-extrabold text-slate-900">Sub Categories</h2>
        <div className="flex flex-wrap gap-2">
          <input value={codeInput} onChange={(e) => setCodeInput(e.target.value)} placeholder="Code" className="px-3 py-2 rounded-xl border border-slate-200 text-xs" />
          <input value={nameInput} onChange={(e) => setNameInput(e.target.value)} placeholder="Sub Category Name" className="flex-1 px-3 py-2 rounded-xl border border-slate-200 text-xs" />
          <button
            onClick={() => {
              if (!nameInput.trim()) return;
              addGenericItem(slug, "subCategories", { code: codeInput || "SUB", name: nameInput.trim(), categoryName: data.categories[0]?.name || "General", status: true });
              setNameInput(""); setCodeInput("");
              toast.success("Sub Category added");
            }}
            className="px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-bold cursor-pointer"
          >
            + Add Sub Category
          </button>
        </div>
        <div className="divide-y divide-slate-100 text-xs">
          {(data.subCategories || []).map((s) => (
            <div key={s.id} className="py-3 flex items-center justify-between">
              <div><span className="font-mono font-bold text-blue-600 mr-2">{s.code}</span><span className="font-bold">{s.name}</span> <span className="text-slate-400">({s.categoryName})</span></div>
              <button onClick={() => { deleteGenericItem(slug, "subCategories", s.id); toast.success("Removed"); }} className="p-1.5 text-rose-500 hover:bg-rose-50 rounded-lg cursor-pointer"><Trash2 size={14} /></button>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (tab === "brands" || tab === "unit" || tab === "variant-attributes" || tab === "warranties") {
    const mapCfg = {
      brands: { title: "Brands Management", key: "brands", placeholder: "Brand Name (e.g. Sony)" },
      unit: { title: "Units Management", key: "units", placeholder: "Unit Name (e.g. Pack)" },
      "variant-attributes": { title: "Variant Attributes", key: "variantAttributes", placeholder: "Attribute (e.g. Size)" },
      warranties: { title: "Warranties", key: "warranties", placeholder: "Warranty Title (e.g. 2 Years Official)" },
    }[tab];
    const list = data[mapCfg.key] || [];
    return (
      <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
        <h2 className="text-lg font-extrabold text-slate-900">{mapCfg.title}</h2>
        <div className="flex gap-2">
          <input value={nameInput} onChange={(e) => setNameInput(e.target.value)} placeholder={mapCfg.placeholder} className="flex-1 px-3 py-2 rounded-xl border border-slate-200 text-xs" />
          <button
            onClick={() => {
              if (!nameInput.trim()) return;
              const payload = tab === "variant-attributes" ? { variant: nameInput.trim(), values: ["Standard", "Pro"] } : { name: nameInput.trim(), shortName: "unit", duration: 12, period: "Months" };
              addGenericItem(slug, mapCfg.key, payload);
              setNameInput("");
              toast.success("Added successfully");
            }}
            className="px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-bold flex items-center gap-1 cursor-pointer"
          >
            <Plus size={14} /> Add
          </button>
        </div>
        <div className="divide-y divide-slate-100 text-xs">
          {list.map((item) => (
            <div key={item.id} className="py-3 flex items-center justify-between">
              <div>
                <span className="font-bold text-slate-900">{item.name || item.variant}</span>
                {Array.isArray(item.values) && <span className="ml-2 text-slate-500">[{item.values.join(", ")}]</span>}
                {item.duration && <span className="ml-2 text-slate-500">({item.duration} {item.period})</span>}
              </div>
              <button onClick={() => { deleteGenericItem(slug, mapCfg.key, item.id); toast.success("Removed"); }} className="p-1.5 text-rose-500 hover:bg-rose-50 rounded-lg cursor-pointer"><Trash2 size={14} /></button>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // 2. INVENTORY: MANAGE STOCK & STOCK ADJUSTMENT
  if (tab === "manage-stock" || tab === "stock-adjustment") {
    return (
      <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
        <div className="flex items-center gap-2">
          {tab === "manage-stock" ? <Boxes className="text-blue-600" size={20} /> : <RefreshCcw className="text-blue-600" size={20} />}
          <h2 className="text-lg font-extrabold text-slate-900">{tab === "manage-stock" ? "Manage Stock" : "Stock Adjustment"}</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500">
                <th className="py-2.5 font-bold">SKU</th>
                <th className="py-2.5 font-bold">Product</th>
                <th className="py-2.5 font-bold">Current Stock</th>
                <th className="py-2.5 font-bold text-right">Quick Adjust</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {data.products.map((p) => (
                <tr key={p.id}>
                  <td className="py-3 font-mono text-blue-600 font-bold">{p.sku}</td>
                  <td className="py-3 font-bold">{p.productName}</td>
                  <td className="py-3 font-extrabold">{p.quantity} pcs</td>
                  <td className="py-3 text-right space-x-1.5">
                    <button onClick={() => { updateDemoProduct(slug, p.id, { quantity: Math.max(0, Number(p.quantity) - 1) }); toast.success("Stock decreased"); }} className="px-2.5 py-1 rounded bg-slate-100 hover:bg-slate-200 font-bold cursor-pointer">-1</button>
                    <button onClick={() => { updateDemoProduct(slug, p.id, { quantity: Number(p.quantity) + 5 }); toast.success("Stock increased +5"); }} className="px-2.5 py-1 rounded bg-blue-50 hover:bg-blue-100 text-blue-700 font-bold cursor-pointer">+5</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  // 3. INVOICES
  if (tab === "invoice") {
    return (
      <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
        <h2 className="text-lg font-extrabold text-slate-900">Invoices ({data.orders.length})</h2>
        <div className="divide-y divide-slate-100 text-xs">
          {data.orders.map((o) => (
            <div key={o.id} className="py-3 flex items-center justify-between">
              <div>
                <p className="font-mono font-bold text-blue-600">INV-{o.orderNumber}</p>
                <p className="text-slate-600">{o.customerName} • ৳{Number(o.grandTotal).toLocaleString()}</p>
              </div>
              <button onClick={() => onOpenInvoice(o)} className="px-3 py-1.5 rounded-lg bg-blue-50 text-blue-700 font-bold flex items-center gap-1 cursor-pointer">
                <FileText size={13} /> View / Print PDF
              </button>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // 4. ACCOUNTING MODULE
  if (tab.startsWith("accounting")) {
    const totalInc = (data.transactions || []).filter((t) => t.type === "INCOME").reduce((s, t) => s + Number(t.amount), 0);
    const totalExp = (data.transactions || []).filter((t) => t.type === "EXPENSE").reduce((s, t) => s + Number(t.amount), 0);
    return (
      <div className="space-y-6">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-white rounded-2xl border border-slate-200 p-5">
            <p className="text-xs font-bold text-slate-500">Total Income</p>
            <p className="text-2xl font-black text-emerald-600 mt-1">৳{totalInc.toLocaleString()}</p>
          </div>
          <div className="bg-white rounded-2xl border border-slate-200 p-5">
            <p className="text-xs font-bold text-slate-500">Total Expenses</p>
            <p className="text-2xl font-black text-rose-600 mt-1">৳{totalExp.toLocaleString()}</p>
          </div>
          <div className="bg-white rounded-2xl border border-slate-200 p-5">
            <p className="text-xs font-bold text-slate-500">Net Profit (P&amp;L)</p>
            <p className="text-2xl font-black text-blue-600 mt-1">৳{(totalInc - totalExp).toLocaleString()}</p>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
          <h2 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
            <Landmark size={18} className="text-blue-600" />
            <span>Income &amp; Expense Ledger</span>
          </h2>
          <div className="flex flex-wrap gap-2">
            <select value={txType} onChange={(e) => setTxType(e.target.value)} className="px-3 py-2 rounded-xl border border-slate-200 text-xs font-bold">
              <option value="INCOME">INCOME</option>
              <option value="EXPENSE">EXPENSE</option>
            </select>
            <input value={nameInput} onChange={(e) => setNameInput(e.target.value)} placeholder="Account Head / Note" className="flex-1 px-3 py-2 rounded-xl border border-slate-200 text-xs" />
            <input type="number" value={txAmount} onChange={(e) => setTxAmount(e.target.value)} placeholder="Amount (৳)" className="w-32 px-3 py-2 rounded-xl border border-slate-200 text-xs" />
            <button
              onClick={() => {
                if (!nameInput.trim() || !txAmount) return;
                addGenericItem(slug, "transactions", {
                  voucherNo: `VCH-${Math.floor(200 + Math.random() * 800)}`,
                  type: txType,
                  headTitle: nameInput.trim(),
                  amount: Number(txAmount),
                  method: "Cash",
                  date: new Date().toISOString().slice(0, 10),
                });
                setNameInput(""); setTxAmount("");
                toast.success("Voucher recorded in localStorage");
              }}
              className="px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-bold cursor-pointer"
            >
              Add Entry
            </button>
          </div>

          <div className="divide-y divide-slate-100 text-xs">
            {(data.transactions || []).map((t) => (
              <div key={t.id} className="py-2.5 flex items-center justify-between">
                <div>
                  <span className="font-mono font-bold text-slate-500 mr-2">{t.voucherNo}</span>
                  <span className="font-bold text-slate-800">{t.headTitle}</span>
                  <span className="ml-2 text-slate-400">({t.date})</span>
                </div>
                <span className={`font-extrabold ${t.type === "INCOME" ? "text-emerald-600" : "text-rose-600"}`}>
                  {t.type === "INCOME" ? "+" : "-"}৳{Number(t.amount).toLocaleString()}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // 5. COURIER (STEADFAST & PATHAO)
  if (tab === "steadfast" || tab === "pathao") {
    const isSF = tab === "steadfast";
    return (
      <div className="bg-white rounded-2xl border border-slate-200 p-6 max-w-2xl space-y-4">
        <h2 className="text-lg font-extrabold text-slate-900 flex items-center gap-2">
          <Truck size={20} className="text-blue-600" />
          <span>{isSF ? "SteadFast Courier Integration" : "Pathao Courier Integration"}</span>
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
          <div>
            <label className="font-bold block mb-1">{isSF ? "API Key" : "Client ID"}</label>
            <input defaultValue={isSF ? data.courierConfig?.steadfast?.apiKey : data.courierConfig?.pathao?.clientId} className="w-full px-3 py-2 rounded-xl border border-slate-200 font-mono" />
          </div>
          <div>
            <label className="font-bold block mb-1">{isSF ? "Secret Key" : "Store ID"}</label>
            <input defaultValue={isSF ? data.courierConfig?.steadfast?.secretKey : data.courierConfig?.pathao?.storeId} className="w-full px-3 py-2 rounded-xl border border-slate-200 font-mono" />
          </div>
        </div>
        <button onClick={() => toast.success(`${isSF ? "SteadFast" : "Pathao"} credentials saved (Demo)`)} className="px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-bold cursor-pointer">
          Save Courier Configuration
        </button>
      </div>
    );
  }

  // 6. MARKETING / DISCOUNTS & LANDING PAGE BUILDER
  if (tab === "discount") {
    return (
      <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
        <h2 className="text-lg font-extrabold text-slate-900 flex items-center gap-2">
          <BadgePercent size={20} className="text-blue-600" />
          <span>Discounts &amp; Campaigns</span>
        </h2>
        <div className="flex flex-wrap gap-2">
          <input value={nameInput} onChange={(e) => setNameInput(e.target.value)} placeholder="Campaign Name" className="flex-1 px-3 py-2 rounded-xl border border-slate-200 text-xs" />
          <input value={codeInput} onChange={(e) => setCodeInput(e.target.value)} placeholder="Promo Code" className="px-3 py-2 rounded-xl border border-slate-200 text-xs" />
          <button
            onClick={() => {
              if (!nameInput.trim()) return;
              addGenericItem(slug, "discounts", { name: nameInput.trim(), code: codeInput || "SAVE15", type: "Percentage", value: 15, active: true });
              setNameInput(""); setCodeInput("");
              toast.success("Discount campaign created");
            }}
            className="px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-bold cursor-pointer"
          >
            + Create Discount
          </button>
        </div>
        <div className="divide-y divide-slate-100 text-xs">
          {(data.discounts || []).map((d) => (
            <div key={d.id} className="py-3 flex items-center justify-between">
              <div><span className="font-bold">{d.name}</span> <span className="ml-2 px-2 py-0.5 rounded bg-blue-50 text-blue-700 font-mono font-bold">{d.code}</span></div>
              <button onClick={() => deleteGenericItem(slug, "discounts", d.id)} className="p-1.5 text-rose-500 cursor-pointer"><Trash2 size={14} /></button>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (tab === "landing-pages" || tab === "landing-pages-create") {
    return (
      <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
        <h2 className="text-lg font-extrabold text-slate-900 flex items-center gap-2">
          <LayoutTemplate size={20} className="text-blue-600" />
          <span>Landing Page Builder</span>
        </h2>
        <div className="flex flex-wrap gap-2">
          <input value={nameInput} onChange={(e) => setNameInput(e.target.value)} placeholder="Landing Page Headline" className="flex-1 px-3 py-2 rounded-xl border border-slate-200 text-xs" />
          <input value={codeInput} onChange={(e) => setCodeInput(e.target.value)} placeholder="URL slug (e.g. eid-offer)" className="px-3 py-2 rounded-xl border border-slate-200 text-xs" />
          <button
            onClick={() => {
              if (!nameInput.trim()) return;
              addGenericItem(slug, "landingPages", { title: nameInput.trim(), slug: codeInput || "promo-page", offerPrice: 9900, views: 1, published: true });
              setNameInput(""); setCodeInput("");
              toast.success("Landing page created");
            }}
            className="px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-bold cursor-pointer"
          >
            + Build Landing Page
          </button>
        </div>
        <div className="divide-y divide-slate-100 text-xs">
          {(data.landingPages || []).map((lp) => (
            <div key={lp.id} className="py-3 flex items-center justify-between">
              <div>
                <p className="font-bold text-slate-900">{lp.title}</p>
                <p className="font-mono text-blue-600 text-[11px]">/landing/{lp.slug} • {lp.views} views</p>
              </div>
              <button onClick={() => deleteGenericItem(slug, "landingPages", lp.id)} className="p-1.5 text-rose-500 cursor-pointer"><Trash2 size={14} /></button>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // 7. CUSTOMERS, TESTIMONIALS, STORES, ENQUIRIES, POPUP
  if (tab === "customers") {
    return (
      <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
        <h2 className="text-lg font-extrabold text-slate-900 flex items-center gap-2"><Users size={18} className="text-blue-600" /><span>Customers ({(data.customers || []).length})</span></h2>
        <div className="divide-y divide-slate-100 text-xs">
          {(data.customers || []).map((c) => (
            <div key={c.id} className="py-3 flex items-center justify-between">
              <div><p className="font-bold">{c.name} <span className="text-slate-400">({c.code})</span></p><p className="text-slate-500">{c.phone} • {c.city}</p></div>
              <span className="font-extrabold text-blue-600">৳{Number(c.spent).toLocaleString()}</span>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (tab === "testimonials" || tab === "our-store" || tab === "enquiry-us" || tab === "popup-banner") {
    const labelMap = {
      testimonials: { title: "Customer Testimonials", key: "testimonials" },
      "our-store": { title: "Our Store Locations", key: "ourStores" },
      "enquiry-us": { title: "Customer Enquiries", key: "enquiries" },
      "popup-banner": { title: "Promotional Popup Banner", key: "testimonials" },
    }[tab];
    const items = data[labelMap.key] || [];
    return (
      <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
        <h2 className="text-lg font-extrabold text-slate-900">{labelMap.title}</h2>
        <div className="divide-y divide-slate-100 text-xs">
          {items.map((it) => (
            <div key={it.id} className="py-3 flex items-center justify-between">
              <div>
                <p className="font-bold text-slate-900">{it.name || it.title || it.subject}</p>
                <p className="text-slate-500">{it.comment || it.address || it.email}</p>
              </div>
              <span className="px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 font-bold text-[10px]">Active</span>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // 8. ACCESS CONTROL (USERS, ROLES, PERMISSIONS)
  if (tab === "admin-management" || tab === "role-management" || tab === "create-role" || tab === "create-permissions") {
    return (
      <div className="bg-white rounded-2xl border border-slate-200 p-6 space-y-4">
        <h2 className="text-lg font-extrabold text-slate-900 flex items-center gap-2">
          <Shield size={18} className="text-blue-600" />
          <span>Access Control (RBAC — 108 Permissions)</span>
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
          <div className="p-4 rounded-xl border border-slate-200 space-y-2">
            <h3 className="font-extrabold text-slate-800">Admin Roles</h3>
            {(data.adminRoles || []).map((r) => (
              <div key={r.id} className="flex justify-between py-1.5 border-b border-slate-100">
                <span className="font-mono font-bold text-blue-600">{r.name}</span>
                <span className="text-slate-500">{r.permissions} permissions</span>
              </div>
            ))}
          </div>
          <div className="p-4 rounded-xl border border-slate-200 space-y-2">
            <h3 className="font-extrabold text-slate-800">Admin Users</h3>
            {(data.adminUsers || []).map((u) => (
              <div key={u.id} className="flex justify-between py-1.5 border-b border-slate-100">
                <span className="font-bold">{u.email}</span>
                <span className="px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 font-bold">{u.role}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // 9. ANALYTICS & DUPLICATE ORDERS / BRANDING
  if (tab === "google-analytics") {
    return (
      <div className="bg-white rounded-2xl border border-slate-200 p-6 max-w-xl space-y-4">
        <h2 className="text-lg font-extrabold text-slate-900 flex items-center gap-2"><BarChart3 size={18} className="text-blue-600" /><span>Google Analytics &amp; Meta Pixel</span></h2>
        <div className="space-y-3 text-xs">
          <div>
            <label className="font-bold block mb-1">GA4 Measurement ID</label>
            <input defaultValue={data.analytics?.gaMeasurementId} onChange={(e) => setExtraInput(e.target.value)} className="w-full px-3 py-2 rounded-xl border border-slate-200 font-mono" />
          </div>
          <div>
            <label className="font-bold block mb-1">Meta Pixel ID</label>
            <input defaultValue={data.analytics?.metaPixelId} className="w-full px-3 py-2 rounded-xl border border-slate-200 font-mono" />
          </div>
          <button onClick={() => { updateNestedSection(slug, "analytics", { gaMeasurementId: extraInput || data.analytics?.gaMeasurementId }); toast.success("Tracking IDs saved"); }} className="px-4 py-2 rounded-xl bg-blue-600 text-white font-bold cursor-pointer">Save Tracking IDs</button>
        </div>
      </div>
    );
  }

  if (tab === "branding-settings" || tab === "duplicate-order-settings") {
    const isBrand = tab === "branding-settings";
    return (
      <div className="bg-white rounded-2xl border border-slate-200 p-6 max-w-xl space-y-4">
        <h2 className="text-lg font-extrabold text-slate-900 flex items-center gap-2">
          {isBrand ? <Palette size={18} className="text-blue-600" /> : <CopyCheck size={18} className="text-blue-600" />}
          <span>{isBrand ? "Branding & Colors" : "Duplicate Order Protection"}</span>
        </h2>
        {isBrand ? (
          <div className="space-y-3 text-xs">
            <div>
              <label className="font-bold block mb-1">Store Title</label>
              <input value={data.storeSettings.siteTitle} onChange={(e) => updateStoreSettings(slug, { siteTitle: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-200" />
            </div>
            <div>
              <label className="font-bold block mb-1">Primary Accent Color</label>
              <input value={data.storeSettings.primaryColor} onChange={(e) => updateStoreSettings(slug, { primaryColor: e.target.value })} className="w-full px-3 py-2 rounded-xl border border-slate-200 font-mono" />
            </div>
          </div>
        ) : (
          <div className="space-y-3 text-xs">
            <p className="text-slate-600">Automatically blocks duplicate checkout submissions from the same phone number within {data.duplicateOrderSettings?.windowHours || 24} hours.</p>
            <button onClick={() => { updateNestedSection(slug, "duplicateOrderSettings", { enabled: !data.duplicateOrderSettings?.enabled }); toast.success("Duplicate order guard toggled"); }} className="px-4 py-2 rounded-xl bg-blue-600 text-white font-bold cursor-pointer">
              Status: {data.duplicateOrderSettings?.enabled ? "Enabled (24h Window)" : "Disabled"}
            </button>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl border border-slate-200 p-6 text-xs text-slate-600">
      <Settings className="inline mr-2 text-blue-600" size={16} />
      Module ready in EkhoneIT Admin Demo.
    </div>
  );
}
