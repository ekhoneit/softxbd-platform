// Demo-only handlers for the admin features added after the inventory module:
// marketing (ad spend, ads P&L, confirmations, ads manager), investment & cash statement,
// return ratio, delivery margin, courier money, employee sales, agent performance,
// FAQs, policies, courier setup, tracking connections, advance payments.
// Everything runs in the browser on the demo database; responses follow the real server's shape.

const DAY = 86400000;
const r2 = (n) => Math.round((Number(n) + Number.EPSILON) * 100) / 100;
const num = (v) => Number(v || 0);
const int = (v) => {
    const n = parseInt(v, 10);
    return Number.isFinite(n) ? n : null;
};
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const bdToday = () => new Date(Date.now() + 6 * 3600 * 1000).toISOString().slice(0, 10);
const addDays = (d, n) => new Date(new Date(`${d}T00:00:00Z`).getTime() + n * DAY).toISOString().slice(0, 10);
const daysBetween = (a, b) => Math.round((new Date(`${b}T00:00:00Z`) - new Date(`${a}T00:00:00Z`)) / DAY) + 1;
const dayList = (a, b) => {
    const out = [];
    for (let d = a; d <= b && out.length < 400; d = addDays(d, 1)) out.push(d);
    return out;
};
const nowIso = () => new Date().toISOString();
const agoIso = (days, hour = 12) => {
    const d = new Date(Date.now() - days * DAY);
    d.setHours(hour, 20, 0, 0);
    return d.toISOString();
};

// seeded random so numbers stay the same between page loads
function rng(seed) {
    let s = 0;
    for (const c of String(seed)) s = (s * 31 + c.charCodeAt(0)) >>> 0;
    return () => {
        s = (s * 1664525 + 1013904223) >>> 0;
        return s / 4294967296;
    };
}

const rangeOf = (sp, fallbackDays = 30) => {
    const today = bdToday();
    const end = DATE_RE.test(sp.get("end") || "") ? sp.get("end") : today;
    let start = DATE_RE.test(sp.get("start") || "") ? sp.get("start") : addDays(end, -(fallbackDays - 1));
    if (daysBetween(start, end) > 400) start = addDays(end, -399);
    return { start, end };
};
const inRange = (iso, sp) => {
    const s = sp.get("start");
    const e = sp.get("end");
    const d = String(iso || "").slice(0, 10);
    return (!DATE_RE.test(s || "") || d >= s) && (!DATE_RE.test(e || "") || d <= e);
};
const firstImage = (p) => {
    const img = Array.isArray(p?.images) ? p.images[0] : null;
    return typeof img === "string" ? img : img?.url || null;
};
const nextNo = (list, prefix) => `${prefix}-${String((list?.length || 0) + 1).padStart(5, "0")}`;
const productsOf = (db) => (db.products || []).filter((p) => num(p.price) > 0);

const AGENTS = [
    { agentId: "demo-agent-1", agentName: "Rafi Ahmed" },
    { agentId: "demo-agent-2", agentName: "Nusrat Jahan" },
    { agentId: "demo-agent-3", agentName: "Tanvir Hasan" },
];
const MARKETERS = ["Sabbir (Ads)", "Mim (Ads)"];

// ---------------------------------------------------------------- seed data kept in db.gf
function ensure(db) {
    if (db.gf?.v === 2) return db.gf;
    const products = productsOf(db).slice(0, 8);
    const today = bdToday();
    const R = rng("glow-features");
    const adSpend = [];
    let no = 0;
    for (let i = 30; i >= 1; i--) {
        const day = addDays(today, -i);
        for (const p of products.slice(0, 4)) {
            if (R() < 0.25) continue;
            const usd = r2(6 + R() * 22);
            no += 1;
            adSpend.push({
                id: no, entryNo: `ADS-${String(no).padStart(5, "0")}`, productId: p.id, productName: p.productName, productImage: firstImage(p),
                period: "DAILY", startDate: day, endDate: day, days: 1, platform: R() < 0.8 ? "Facebook" : "Instagram",
                usdAmount: usd, usdRate: 130, bdtAmount: r2(usd * 130), note: "", createdBy: MARKETERS[no % 2], updatedBy: null,
                createdAt: `${day}T10:00:00.000Z`, updatedAt: `${day}T10:00:00.000Z`,
            });
        }
    }
    db.gf = {
        v: 2,
        adSpend,
        links: [],
        rateHistory: [{ id: 1, fromDay: "2000-01-01", rate: 128, setBy: "Demo Admin" }, { id: 2, fromDay: addDays(today, -40), rate: 130, setBy: "Demo Admin" }],
        funds: [
            { id: 1, entryNo: "INV-00001", type: "INVESTMENT", category: null, date: agoIso(90), amount: 500000, personName: "Owner", employeeId: null, purpose: "Starting capital", method: "Bank", reference: "DBBL-221", note: null, status: "ACTIVE", createdBy: "Demo Admin", createdAt: agoIso(90) },
            { id: 2, entryNo: "INV-00002", type: "INVESTMENT", category: null, date: agoIso(35), amount: 200000, personName: "Partner", employeeId: null, purpose: "Eid stock", method: "bKash", reference: null, note: null, status: "ACTIVE", createdBy: "Demo Admin", createdAt: agoIso(35) },
            { id: 3, entryNo: "WDR-00001", type: "WITHDRAWAL", category: "SUPPLY_CHAIN", date: agoIso(28), amount: 120000, personName: "Supplier payment", employeeId: null, purpose: "Earbuds shipment", method: "Bank", reference: null, note: null, status: "ACTIVE", createdBy: "Demo Admin", createdAt: agoIso(28) },
            { id: 4, entryNo: "WDR-00002", type: "WITHDRAWAL", category: "OWNER_DRAWING", date: agoIso(12), amount: 30000, personName: "Owner", employeeId: null, purpose: "Monthly drawing", method: "Cash", reference: null, note: null, status: "ACTIVE", createdBy: "Demo Admin", createdAt: agoIso(12) },
            { id: 5, entryNo: "WDR-00003", type: "WITHDRAWAL", category: "PETTY_CASH", date: agoIso(4), amount: 4500, personName: "Office", employeeId: null, purpose: "Packing tape and boxes", method: "Cash", reference: null, note: null, status: "ACTIVE", createdBy: "Demo Admin", createdAt: agoIso(4) },
        ],
        employeeSales: (() => {
            const p = products[1] || products[0];
            if (!p) return [];
            const unit = r2(num(p.price) * 0.85);
            return [{
                id: 1, saleNo: "EMP-00001", employeeName: "Rafi Ahmed", employeeId: "E-102", status: "COMPLETED", totalQty: 1,
                totalAmount: unit, regularAmount: num(p.price), costAmount: num(p.costPrice) || r2(num(p.price) * 0.7), discount: r2(num(p.price) - unit),
                profit: r2(unit - (num(p.costPrice) || num(p.price) * 0.7)), createdBy: "Demo Admin", createdAt: agoIso(6), cancelledAt: null, cancelReason: null,
                items: [{ id: 1, productId: p.id, productVariantId: null, productName: p.productName, variantLabel: null, sku: p.sku || "", quantity: 1, unitPrice: unit, regularPrice: num(p.price), costPrice: num(p.costPrice) || r2(num(p.price) * 0.7), lineTotal: unit }],
            }];
        })(),
        faqs: [
            { id: 1, question: "ডেলিভারি কতদিনে পাব?", answer: "ঢাকার ভেতরে ১-২ দিন, ঢাকার বাইরে ২-৪ দিন।", category: "ডেলিভারি", sortOrder: 0, isActive: true, createdAt: agoIso(20), updatedAt: agoIso(20) },
            { id: 2, question: "প্রোডাক্ট কি অরিজিনাল?", answer: "সব প্রোডাক্ট অফিসিয়াল ওয়ারেন্টিসহ ১০০% অরিজিনাল।", category: "প্রোডাক্ট", sortOrder: 1, isActive: true, createdAt: agoIso(20), updatedAt: agoIso(20) },
            { id: 3, question: "ক্যাশ অন ডেলিভারি আছে?", answer: "হ্যাঁ, সারা বাংলাদেশে ক্যাশ অন ডেলিভারি।", category: "পেমেন্ট", sortOrder: 2, isActive: true, createdAt: agoIso(20), updatedAt: agoIso(20) },
        ],
        policies: [
            { id: 1, slug: "return-policy", title: "Return Policy", content: "<p>ডেলিভারিম্যানের সামনে প্রোডাক্ট চেক করে নিন। ত্রুটি থাকলে ৭ দিনের মধ্যে রিটার্ন করা যাবে।</p>", updatedAt: agoIso(15) },
            { id: 2, slug: "shipping-policy", title: "Shipping Policy", content: "<p>ঢাকার ভেতরে ১-২ দিন, ঢাকার বাইরে ২-৪ দিনে ডেলিভারি।</p>", updatedAt: agoIso(15) },
            { id: 3, slug: "privacy-policy", title: "Privacy Policy", content: "<p>আপনার তথ্য শুধু অর্ডার ডেলিভারির কাজে ব্যবহার করা হয়।</p>", updatedAt: agoIso(15) },
            { id: 4, slug: "terms", title: "Terms & Conditions", content: "<p>অর্ডার করার মাধ্যমে আপনি আমাদের শর্তাবলিতে সম্মত হচ্ছেন।</p>", updatedAt: agoIso(15) },
        ],
        courier: {
            steadfast: { enabled: true, source: "database", values: { apiKey: "demo-steadfast-key", secretKey: "demo-secret", webhookToken: "", baseUrl: "https://portal.packzy.com/api/v1" }, lastStatus: "ok", lastError: null, lastTestedAt: agoIso(2) },
            pathao: { enabled: true, source: "database", values: { clientId: "demo-client", clientSecret: "demo-secret", username: "merchant@demo.com", password: "demo-pass", storeId: "12345", baseUrl: "https://api-hermes.pathao.com" }, lastStatus: "ok", lastError: null, lastTestedAt: agoIso(2) },
        },
        tracking: { ga: null, capi: null, meta: null },
        pickedAgents: [],
    };
    return db.gf;
}

// ---------------------------------------------------------------- marketing
function adRate(gf) {
    const h = [...gf.rateHistory].sort((a, b) => a.fromDay.localeCompare(b.fromDay));
    return h.length ? h[h.length - 1].rate : 130;
}
const SYNC_STATUS = [
    { platform: "META", label: "Meta (Facebook / Instagram)", connected: false, lastSyncedAt: null, lastError: null },
    { platform: "GOOGLE", label: "Google / YouTube", connected: false, lastSyncedAt: null, lastError: null },
];

// Leads, confirmations and sales per product per day, derived from ad spend (stable random)
function funnel(db, gf, start, end, onlyProduct) {
    const rate = adRate(gf);
    const prod = new Map(productsOf(db).map((p) => [p.id, p]));
    const rows = gf.adSpend.filter((e) => e.startDate >= start && e.startDate <= end && (!onlyProduct || e.productId === onlyProduct));
    const byProduct = new Map();
    const byDay = new Map();
    const blank = () => ({ usd: 0, adBdt: 0, leads: 0, confirmed: 0, pending: 0, cancelled: 0, fake: 0, delivered: 0, returned: 0, lost: 0, open: 0, sales: 0, productCost: 0, deliveryCharged: 0, courierCharge: 0, deliveryProfit: 0, deliveredSales: 0, realized: 0, returnLoss: 0, returnFee: 0, lostLoss: 0, openValue: 0, openExpected: 0, ratioOpenSum: 0 });
    for (const e of rows) {
        const p = prod.get(e.productId);
        const price = num(p?.price) || 3000;
        const cost = num(p?.costPrice) || price * 0.7;
        const R = rng(`${e.productId}-${e.startDate}`);
        // one lead costs about 6-10% of the product price (at least ৳150), so ROAS stays realistic
        const leads = Math.max(1, Math.round((e.usdAmount * rate) / Math.max(150, price * (0.06 + R() * 0.04))));
        const confirmed = Math.round(leads * (0.55 + R() * 0.25));
        const cancelled = Math.max(0, Math.round((leads - confirmed) * 0.6));
        const fake = Math.round((leads - confirmed - cancelled) * 0.3);
        const pending = Math.max(0, leads - confirmed - cancelled - fake);
        const old = daysBetween(e.startDate, bdToday()) > 6;
        const returned = old ? Math.round(confirmed * (0.1 + R() * 0.1)) : 0;
        const delivered = old ? confirmed - returned : Math.round(confirmed * 0.3);
        const open = confirmed - delivered - returned;
        const add = {
            usd: e.usdAmount, adBdt: e.bdtAmount || e.usdAmount * rate, leads, confirmed, pending, cancelled, fake, delivered, returned, lost: 0, open,
            sales: confirmed * price, productCost: confirmed * cost, deliveryCharged: confirmed * 90, courierCharge: confirmed * 70, deliveryProfit: confirmed * 20,
            deliveredSales: delivered * price, realized: delivered * (price - cost + 20) - returned * 70, returnLoss: returned * 70, returnFee: 0, lostLoss: 0,
            openValue: open * price, openExpected: open * (price - cost + 20) * 0.85, ratioOpenSum: open * 0.15,
        };
        for (const [map, key] of [[byProduct, e.productId], [byDay, e.startDate]]) {
            const row = map.get(key) || blank();
            for (const k of Object.keys(add)) row[k] += add[k];
            map.set(key, row);
        }
    }
    return { byProduct, byDay, blank, rows, prod, rate };
}

function finish(row, rate = 130) {
    const r = { ...row };
    for (const k of Object.keys(r)) if (typeof r[k] === "number") r[k] = r2(r[k]);
    r.totalCost = r2(r.adBdt + r.productCost);
    r.profit = r2(r.sales + r.deliveryProfit - r.totalCost);
    r.orderMargin = r2(r.sales + r.deliveryProfit - r.productCost);
    r.realizedProfit = r2(r.realized - r.adBdt);
    r.expectedProfit = r2(r.realized + r.openExpected - r.adBdt);
    r.profitAfterCancel = r.expectedProfit;
    r.returnRate = r.delivered + r.returned ? r2((r.returned / (r.delivered + r.returned)) * 100) : null;
    r.returnRateUsed = r.open ? r2((r.ratioOpenSum / r.open) * 100) : null;
    r.confirmRate = r.leads ? r2((r.confirmed / r.leads) * 100) : 0;
    r.deliveryRate = r.confirmed ? r2((r.delivered / r.confirmed) * 100) : null;
    r.perLeadUsd = r.leads ? r2(r.usd / r.leads) : null;
    r.perConfirmUsd = r.confirmed ? r2(r.usd / r.confirmed) : null;
    r.perDeliveredUsd = r.delivered ? r2(r.usd / r.delivered) : null;
    r.perOrderProfit = r.confirmed ? r2(r.profit / r.confirmed) : null;
    r.perOrderProfitAfterCancel = r.confirmed ? r2(r.expectedProfit / r.confirmed) : null;
    r.roas = r.adBdt ? r2(r.sales / r.adBdt) : null;
    r.realRoas = r.adBdt ? r2(r.deliveredSales / r.adBdt) : null;
    r.aov = r.confirmed ? r2(r.sales / r.confirmed) : null;
    r.margin = r.sales ? r2((r.profit / r.sales) * 100) : null;
    r.marginPerOrder = r.confirmed ? r2(r.orderMargin / r.confirmed) : null;
    r.breakEvenCpaUsd = r.confirmed ? r2(r.orderMargin / r.confirmed / rate) : null;
    r.breakEvenRoas = r.orderMargin > 0 ? r2(r.sales / r.orderMargin) : null;
    delete r.ratioOpenSum;
    return r;
}

function computePnl(db, gf, start, end, onlyProduct) {
    const f = funnel(db, gf, start, end, onlyProduct);
    const total = f.blank();
    for (const row of f.byProduct.values()) for (const k of Object.keys(total)) total[k] += row[k];
    const products = [...f.byProduct.entries()].map(([pid, row]) => {
        const p = f.prod.get(pid);
        const fin = finish(row, f.rate);
        return {
            productId: pid, name: p?.productName || `#${pid}`, sku: p?.sku || "", image: firstImage(p), ...fin,
            returnRatio: { used: fin.returnRate ?? 12, source: "product", delivered: fin.delivered, returned: fin.returned, finished: fin.delivered + fin.returned, byDay: true },
            campaigns: [],
        };
    }).sort((a, b) => b.adBdt - a.adBdt);
    const days = dayList(start, end);
    const today = bdToday();
    const platforms = new Map();
    for (const e of f.rows) platforms.set(e.platform, (platforms.get(e.platform) || 0) + (e.bdtAmount || 0));
    const hours = Array.from({ length: 24 }, (_, h) => {
        const R = rng(`h${h}`);
        const w = h < 8 ? 0.2 : h < 12 ? 0.8 : h < 18 ? 1 : h < 23 ? 1.4 : 0.5;
        const leads = Math.round(total.leads / 24 * w * (0.7 + R() * 0.6));
        return { hour: h, leads, confirmed: Math.round(leads * 0.65) };
    });
    return {
        range: { start, end, days: days.length },
        totals: finish(total, f.rate),
        products,
        series: days.map((d) => ({ date: d, ...finish(f.byDay.get(d) || f.blank(), f.rate) })),
        hours,
        returnWindow: { start: addDays(end, -89), end, days: 90 },
        storeReturnRatio: 12.5,
        missingDays: days.filter((d) => d < today && !(f.byDay.get(d)?.usd > 0)),
        platforms: [...platforms.entries()].map(([name, bdt]) => ({ name, bdt: r2(bdt) })).sort((a, b) => b.bdt - a.bdt),
        unlinked: [],
        entries: f.rows.length,
    };
}

function marketing(ctx) {
    const { pathname, method, body, sp, db, gf, save } = ctx;
    const today = bdToday();
    if (pathname === "/api/marketing/products") {
        return { success: true, data: productsOf(db).map((p) => ({ id: p.id, productName: p.productName, sku: p.sku || "", image: firstImage(p), active: p.status !== false })) };
    }
    if (pathname === "/api/marketing/ad-spend" && method === "GET") {
        const pid = int(sp.get("productId"));
        const data = gf.adSpend
            .filter((e) => (!pid || e.productId === pid) && (!DATE_RE.test(sp.get("start") || "") || e.endDate >= sp.get("start")) && (!DATE_RE.test(sp.get("end") || "") || e.startDate <= sp.get("end")))
            .sort((a, b) => b.startDate.localeCompare(a.startDate) || b.id - a.id)
            .map((e) => ({ ...e, mine: true }));
        return {
            success: true, data,
            totals: { entries: data.length, usd: r2(data.reduce((t, e) => t + e.usdAmount, 0)), bdt: r2(data.reduce((t, e) => t + e.bdtAmount, 0)) },
            meta: { seesAll: true, lastRate: adRate(gf), today, periods: ["DAILY", "WEEKLY", "MONTHLY"], platforms: ["Facebook", "Instagram", "TikTok", "Google", "YouTube", "Other"] },
        };
    }
    const entryMatch = pathname.match(/^\/api\/marketing\/ad-spend(?:\/(\d+))?$/);
    if (entryMatch && ["POST", "PUT", "DELETE"].includes(method)) {
        const id = int(entryMatch[1]);
        if (method === "DELETE") {
            gf.adSpend = gf.adSpend.filter((e) => e.id !== id);
            save(db);
            return { success: true, message: "Entry deleted" };
        }
        const p = productsOf(db).find((x) => x.id === int(body.productId));
        if (!p) return { success: false, __status: 400, message: "Choose a product" };
        const usd = r2(num(body.usdAmount));
        if (!(usd > 0)) return { success: false, __status: 400, message: "Enter the dollar amount spent (more than 0)" };
        const rate = r2(num(body.usdRate) || adRate(gf));
        const date = DATE_RE.test(body.date || "") ? body.date : today;
        const period = ["DAILY", "WEEKLY", "MONTHLY"].includes(body.period) ? body.period : "DAILY";
        const endDate = period === "WEEKLY" ? addDays(date, 6) : period === "MONTHLY" ? addDays(date, 29) : date;
        const fields = {
            productId: p.id, productName: p.productName, productImage: firstImage(p), period, startDate: date, endDate, days: daysBetween(date, endDate),
            platform: body.platform || "Facebook", usdAmount: usd, usdRate: rate, bdtAmount: r2(usd * rate), note: String(body.note || ""), updatedAt: nowIso(),
        };
        if (method === "PUT") {
            const e = gf.adSpend.find((x) => x.id === id);
            if (!e) return { success: false, __status: 404, message: "Entry not found" };
            Object.assign(e, fields, { updatedBy: "Demo Admin" });
            save(db);
            return { success: true, message: "Ad spend updated", data: { ...e, mine: true } };
        }
        const newId = Math.max(0, ...gf.adSpend.map((e) => e.id)) + 1;
        const e = { id: newId, entryNo: `ADS-${String(newId).padStart(5, "0")}`, ...fields, createdBy: "Demo Admin", updatedBy: null, createdAt: nowIso() };
        gf.adSpend.push(e);
        save(db);
        return { success: true, message: "Ad spend saved", data: { ...e, mine: true } };
    }
    if (pathname === "/api/marketing/pnl") {
        const { start, end } = rangeOf(sp);
        const only = int(sp.get("productId"));
        const len = daysBetween(start, end);
        const prev = computePnl(db, gf, addDays(start, -len), addDays(start, -1), only);
        return { success: true, data: { ...computePnl(db, gf, start, end, only), previous: { range: prev.range, totals: prev.totals, entries: prev.entries }, sync: { status: SYNC_STATUS, errors: [] } } };
    }
    if (pathname === "/api/marketing/my-results") {
        const { start, end } = rangeOf(sp);
        const f = funnel(db, gf, start, end);
        const shape = (r) => ({ ...r, usd: r2(r.usd), confirmRate: r.leads ? r2((r.confirmed / r.leads) * 100) : 0, perLeadUsd: r.leads ? r2(r.usd / r.leads) : null, perConfirmUsd: r.confirmed ? r2(r.usd / r.confirmed) : null });
        const pick = (r) => ({ usd: r.usd, leads: r.leads, confirmed: r.confirmed, pending: r.pending, cancelled: r.cancelled, fake: r.fake });
        const products = [...f.byProduct.entries()].map(([pid, r]) => shape({ productId: pid, name: f.prod.get(pid)?.productName || `#${pid}`, image: firstImage(f.prod.get(pid)), ...pick(r) })).sort((a, b) => b.leads - a.leads);
        const totals = shape(products.reduce((t, r) => { for (const k of ["usd", "leads", "confirmed", "pending", "cancelled", "fake"]) t[k] += r[k]; return t; }, { usd: 0, leads: 0, confirmed: 0, pending: 0, cancelled: 0, fake: 0 }));
        return { success: true, data: { range: { start, end }, mine: false, totals, products, series: dayList(start, end).map((d) => { const r = f.byDay.get(d); return { date: d, usd: r2(r?.usd || 0), leads: r?.leads || 0, confirmed: r?.confirmed || 0 }; }) } };
    }
    if (pathname === "/api/marketing/confirmations") {
        const { start, end } = rangeOf(sp);
        const pid = int(sp.get("productId"));
        const p = productsOf(db).find((x) => x.id === pid) || null;
        const f = funnel(db, gf, start, end, pid);
        const confirmed = [...f.byProduct.values()].reduce((t, r) => t + r.confirmed, 0);
        const sales = [...f.byProduct.values()].reduce((t, r) => t + r.sales, 0);
        const weights = [0.45, 0.35, 0.2];
        const agents = AGENTS.map((a, i) => ({ agentId: a.agentId, agentName: a.agentName, recorded: true, confirmed: Math.round(confirmed * weights[i]), sales: r2(sales * weights[i]) }))
            .map((a) => ({ ...a, share: confirmed ? r2((a.confirmed / confirmed) * 100) : 0 }));
        return {
            success: true,
            data: {
                product: p ? { id: p.id, name: p.productName, sku: p.sku || "", image: firstImage(p) } : null,
                products: f.byProduct.size, range: { start, end },
                totals: { orders: confirmed, confirmed, sales: r2(sales), recorded: confirmed },
                agents, via: [{ name: "Follow-up call", count: Math.round(confirmed * 0.7) }, { name: "Order page", count: Math.round(confirmed * 0.3) }],
                orders: [],
            },
        };
    }
    if (pathname === "/api/marketing/campaigns") return { success: true, data: [] };
    if (pathname === "/api/marketing/spend-overview") {
        const { start, end } = rangeOf(sp, 7);
        const f = funnel(db, gf, start, end);
        const products = [...f.byProduct.entries()].map(([pid, r]) => ({ productId: pid, name: f.prod.get(pid)?.productName || `#${pid}`, image: firstImage(f.prod.get(pid)), usd: r2(r.usd), bdt: r2(r.adBdt), auto: 0, manual: r2(r.usd) })).sort((a, b) => b.bdt - a.bdt);
        const meta = (list) => ({ page: 1, pages: 1, total: list.length, pageSize: Math.max(5, list.length) });
        return {
            success: true,
            data: {
                range: { start, end, days: daysBetween(start, end) }, rate: adRate(gf), seesAll: true, status: SYNC_STATUS, syncErrors: [],
                links: [], products, pages: { links: meta([]), unlinked: meta([]), products: meta(products) },
                totals: { usd: r2(products.reduce((t, p) => t + p.usd, 0)), bdt: r2(products.reduce((t, p) => t + p.bdt, 0)), linkedUsd: 0, manualUsd: r2(products.reduce((t, p) => t + p.manual, 0)) },
                accounts: [], unlinked: [],
                daily: dayList(start, end).map((d) => ({ date: d, usd: r2(f.byDay.get(d)?.usd || 0), bdt: r2(f.byDay.get(d)?.adBdt || 0) })),
            },
        };
    }
    if (pathname.startsWith("/api/marketing/links")) return { success: true, message: "Connect Meta or Google Ads to link campaigns (not available in the demo)", data: { count: 0 } };
    if (pathname === "/api/marketing/sync") return { success: true, message: "No ad account is connected", data: { synced: [] } };
    if (pathname === "/api/marketing/ad-rate" && method === "GET") {
        return { success: true, data: { rate: adRate(gf), history: [...gf.rateHistory].sort((a, b) => b.fromDay.localeCompare(a.fromDay)), rangeRate: adRate(gf) } };
    }
    if (pathname === "/api/marketing/ad-rate" && method === "PUT") {
        const rate = r2(num(body.rate));
        if (!(rate > 0)) return { success: false, __status: 400, message: "Enter the dollar rate in taka" };
        let from = DATE_RE.test(body.from || "") ? body.from : today;
        if (gf.rateHistory.length === 0) from = "2000-01-01";
        gf.rateHistory = gf.rateHistory.filter((h) => h.fromDay !== from).concat({ id: Date.now(), fromDay: from, rate, setBy: "Demo Admin", setAt: nowIso() });
        save(db);
        return { success: true, message: `$1 = ৳${rate} from ${from} on. Days before ${from} keep their own rate.`, data: { from, rate, until: null } };
    }
    if (pathname.startsWith("/api/marketing/ad-rate/") && method === "DELETE") {
        const from = pathname.split("/").pop();
        if (gf.rateHistory.length <= 1) return { success: false, __status: 400, message: "Keep at least one rate" };
        gf.rateHistory = gf.rateHistory.filter((h) => h.fromDay !== from);
        save(db);
        return { success: true, message: "Rate change removed" };
    }
    return undefined;
}

// ---------------------------------------------------------------- tracking / ads connections (not connected in the demo)
function connections(ctx) {
    const { pathname, method } = ctx;
    const NOT = "This connection needs a real account. In the demo nothing is sent anywhere.";
    const m = pathname.match(/^\/api\/(analytics|capi|ads-manager\/meta)\/settings(\/reveal|\/test)?$/);
    if (m) {
        if (m[2] === "/reveal") return { success: true, data: { value: "" } };
        if (m[2] === "/test" || method === "PUT") return { success: false, __status: 400, message: NOT };
        if (method === "DELETE") return { success: true, message: "Disconnected" };
        return { success: true, data: { connected: false, configured: false, source: null, enabled: false, lastStatus: null, lastError: null, lastTestedAt: null, fields: [], values: {} } };
    }
    if (pathname.startsWith("/api/ads-manager/")) {
        return { success: true, data: { connected: false, configured: false, accounts: [], campaigns: [], rows: [], totals: {}, series: [], message: NOT } };
    }
    return undefined;
}

// ---------------------------------------------------------------- accounting
function accounting(ctx) {
    const { pathname, method, body, sp, db, gf, save } = ctx;
    const CATEGORIES = { OWNER_DRAWING: "Owner Drawing", SUPPLY_CHAIN: "Supply Chain / Product Purchase", PETTY_CASH: "Petty Cash / Office", STAFF_ADVANCE: "Staff Advance / Loan", OTHER: "Other" };
    if (pathname === "/api/accounting/funds" && method === "GET") {
        const type = ["INVESTMENT", "WITHDRAWAL"].includes(sp.get("type")) ? sp.get("type") : null;
        const rows = gf.funds.filter((r) => (!type || r.type === type) && inRange(r.date, sp)).sort((a, b) => b.date.localeCompare(a.date));
        const active = rows.filter((r) => r.status === "ACTIVE");
        const sum = (l) => r2(l.reduce((t, r) => t + r.amount, 0));
        const people = new Map();
        for (const r of active) {
            const k = `${r.type}|${r.personName}`;
            const p = people.get(k) || { type: r.type, personName: r.personName, employeeId: r.employeeId, amount: 0, count: 0 };
            p.amount = r2(p.amount + r.amount);
            p.count += 1;
            people.set(k, p);
        }
        return {
            success: true, data: rows,
            totals: {
                investment: sum(active.filter((r) => r.type === "INVESTMENT")), withdrawal: sum(active.filter((r) => r.type === "WITHDRAWAL")),
                entries: active.length, cancelled: rows.length - active.length,
                byCategory: Object.keys(CATEGORIES).map((k) => ({ category: k, label: CATEGORIES[k], amount: sum(active.filter((r) => r.type === "WITHDRAWAL" && r.category === k)) })),
                byPerson: [...people.values()].sort((a, b) => b.amount - a.amount),
            },
            options: { categories: CATEGORIES, methods: ["Cash", "Bank", "bKash", "Nagad", "Rocket", "Card", "Other"] },
        };
    }
    if (pathname === "/api/accounting/funds" && method === "POST") {
        const type = body.type === "WITHDRAWAL" ? "WITHDRAWAL" : "INVESTMENT";
        const amount = r2(num(body.amount));
        if (!(amount > 0)) return { success: false, __status: 400, message: "Enter an amount more than 0" };
        if (!String(body.personName || "").trim()) return { success: false, __status: 400, message: "Who gave or took the money?" };
        const list = gf.funds.filter((f) => f.type === type);
        const row = {
            id: Math.max(0, ...gf.funds.map((f) => f.id)) + 1, entryNo: nextNo(list, type === "INVESTMENT" ? "INV" : "WDR"), type,
            category: type === "WITHDRAWAL" ? (CATEGORIES[body.category] ? body.category : "OTHER") : null,
            date: DATE_RE.test(body.date || "") ? `${body.date}T12:00:00.000+06:00` : nowIso(), amount, personName: String(body.personName).trim(),
            employeeId: body.employeeId || null, purpose: body.purpose || null, method: body.method || "Cash", reference: body.reference || null, note: body.note || null,
            status: "ACTIVE", createdBy: "Demo Admin", createdAt: nowIso(),
        };
        gf.funds.push(row);
        save(db);
        return { success: true, message: `${row.entryNo} saved`, data: row };
    }
    const cancel = pathname.match(/^\/api\/accounting\/funds\/(\d+)\/cancel$/);
    if (cancel && method === "POST") {
        const row = gf.funds.find((f) => f.id === int(cancel[1]));
        if (!row) return { success: false, __status: 404, message: "Entry not found" };
        Object.assign(row, { status: "CANCELLED", cancelledAt: nowIso(), cancelledBy: "Demo Admin", cancelReason: body.reason || null });
        save(db);
        return { success: true, message: `${row.entryNo} cancelled` };
    }
    if (pathname === "/api/accounting/funds/statement") {
        const orders = db.orders || [];
        const flows = ["investment", "collections", "employeeSales", "otherIncome", "expenses", "supplierPayments", "courierCharges", "refunds", "withdrawals"];
        const dir = { investment: 1, collections: 1, employeeSales: 1, otherIncome: 1, expenses: -1, supplierPayments: -1, courierCharges: -1, refunds: -1, withdrawals: -1 };
        const items = [
            ...gf.funds.filter((f) => f.status === "ACTIVE").map((f) => ({ key: f.type === "INVESTMENT" ? "investment" : "withdrawals", date: f.date, amount: f.amount })),
            ...orders.filter((o) => num(o.paidAmount) > 0).map((o) => ({ key: "collections", date: o.orderDate || o.createdAt, amount: num(o.paidAmount) })),
            ...gf.employeeSales.filter((s) => s.status === "COMPLETED").map((s) => ({ key: "employeeSales", date: s.createdAt, amount: s.totalAmount })),
            ...(db.transactions || []).map((t) => ({ key: String(t.type).toUpperCase() === "INCOME" ? "otherIncome" : "expenses", date: t.date || t.createdAt, amount: num(t.amount) })),
            ...orders.filter((o) => num(o.shipment?.courierCharge) > 0).map((o) => ({ key: "courierCharges", date: o.updatedAt || o.createdAt, amount: num(o.shipment.courierCharge) })),
        ];
        const s = sp.get("start");
        const e = sp.get("end");
        const empty = () => Object.fromEntries(flows.map((k) => [k, 0]));
        const net = (f) => r2(flows.reduce((t, k) => t + dir[k] * f[k], 0));
        const before = empty();
        const period = empty();
        const months = new Map();
        for (const it of items) {
            const d = String(it.date || "").slice(0, 10);
            if (DATE_RE.test(s || "") && d < s) { before[it.key] += it.amount; continue; }
            if (DATE_RE.test(e || "") && d > e) continue;
            period[it.key] += it.amount;
            const m = d.slice(0, 7);
            if (!months.has(m)) months.set(m, empty());
            months.get(m)[it.key] += it.amount;
        }
        const opening = net(before);
        let running = opening;
        const monthly = [...months.keys()].sort().map((month) => {
            const f = months.get(month);
            for (const k of flows) f[k] = r2(f[k]);
            const n = net(f);
            const row = { month, opening: running, ...f, net: n, closing: r2(running + n) };
            running = row.closing;
            return row;
        });
        for (const k of flows) period[k] = r2(period[k]);
        const closing = r2(opening + net(period));
        const investmentToDate = r2(before.investment + period.investment);
        return {
            success: true,
            data: {
                range: { start: s || null, end: e || null }, opening, period,
                totalIn: r2(flows.filter((k) => dir[k] > 0).reduce((t, k) => t + period[k], 0)),
                totalOut: r2(flows.filter((k) => dir[k] < 0).reduce((t, k) => t + period[k], 0)),
                businessNet: r2(net(period) - period.investment), closing, investmentToDate,
                ownerDrawingsToDate: r2(gf.funds.filter((f) => f.status === "ACTIVE" && f.category === "OWNER_DRAWING").reduce((t, f) => t + f.amount, 0)),
                balanceWithoutInvestment: r2(closing - investmentToDate),
                withdrawalsByCategory: Object.keys(CATEGORIES).map((k) => ({ category: k, label: CATEGORIES[k], amount: r2(gf.funds.filter((f) => f.status === "ACTIVE" && f.type === "WITHDRAWAL" && f.category === k).reduce((t, f) => t + f.amount, 0)) })),
                monthly,
            },
        };
    }
    if (pathname === "/api/accounting/return-ratio") {
        const { start, end } = rangeOf(sp, 30);
        const total = { delivered: 0, returned: 0 };
        const pct = (x) => (x.delivered + x.returned ? Math.round((x.returned / (x.delivered + x.returned)) * 10000) / 100 : null);
        const days = dayList(start, end).map((d) => {
            const R = rng(`rr-${d}`);
            const delivered = Math.round(6 + R() * 10);
            const returned = Math.round(delivered * (0.06 + R() * 0.12));
            total.delivered += delivered;
            total.returned += returned;
            const x = { day: d, delivered, returned };
            return { ...x, finished: delivered + returned, ratio: pct(x) };
        });
        const products = productsOf(db).slice(0, 8).map((p, i) => {
            const delivered = Math.round(total.delivered * (0.2 - i * 0.02));
            const returned = Math.round(delivered * (0.05 + (i % 4) * 0.04));
            const x = { productId: p.id, delivered, returned };
            return { ...x, name: p.productName, sku: p.sku || "", image: firstImage(p), finished: delivered + returned, ratio: pct(x) };
        });
        return { success: true, data: { range: { start, end }, total: { ...total, finished: total.delivered + total.returned, ratio: pct(total) }, days, products, updatedAt: nowIso() } };
    }
    if (pathname === "/api/accounting/courier-money") {
        const open = (db.orders || []).filter((o) => ["InCourier", "Shipped"].includes(o.status));
        const way = (c) => open.filter((o) => String(o.shipment?.courier || "STEADFAST").toUpperCase() === c);
        const row = (courier, name, balance) => ({ courier, name, connected: true, live: false, source: "demo", balance, note: "Sample balance in the demo", onTheWayParcels: way(courier).length, onTheWayDue: r2(way(courier).reduce((t, o) => t + num(o.dueAmount ?? o.grandTotal), 0)) });
        const couriers = [row("STEADFAST", "Steadfast", 48250), row("PATHAO", "Pathao", 17600)];
        return { success: true, data: { at: nowIso(), couriers, held: r2(couriers.reduce((t, c) => t + c.balance, 0)), heldComplete: true, onTheWay: { parcels: open.length, due: r2(open.reduce((t, o) => t + num(o.dueAmount ?? o.grandTotal), 0)) } } };
    }
    if (pathname === "/api/accounting/reports/delivery-margin") {
        const ZONES = { insideDhaka: "Inside Dhaka", subDhaka: "Dhaka Sub-area", outsideDhaka: "Outside Dhaka" };
        const stageOf = (o) => {
            const out = o.shipment?.metadata?.settlement?.outcome;
            if (["PAID_RETURN", "UNPAID_RETURN"].includes(out) || ["Returned", "Cancelled"].includes(o.shipment?.status) || o.status === "Returned") return "returned";
            if (["DELIVERED", "PARTIAL"].includes(out) || o.status === "Delivered") return "delivered";
            return "inTransit";
        };
        const courierQ = String(sp.get("courier") || "").toUpperCase();
        const rows = (db.orders || []).filter((o) => o.shipment && inRange(o.shipment.createdAt || o.createdAt, sp) && (!["STEADFAST", "PATHAO"].includes(courierQ) || String(o.shipment.courier).toUpperCase() === courierQ)).map((o) => {
            const stage = stageOf(o);
            const charged = r2(num(o.shippingCost ?? o.deliveryCharge));
            const zone = /dhaka/i.test(`${o.city || ""} ${o.district || ""}`) ? "insideDhaka" : "outsideDhaka";
            const courierCharge = num(o.shipment.courierCharge) || (zone === "insideDhaka" ? 60 : 110);
            const paid = stage === "returned" ? r2(num(o.paidAmount)) : charged;
            return {
                id: o.shipment.id, orderId: o.id, orderNumber: o.orderNumber, courier: String(o.shipment.courier || "STEADFAST").toUpperCase(), consignmentId: o.shipment.consignmentId, trackingCode: o.shipment.trackingCode,
                status: o.shipment.status, stage, createdAt: o.shipment.createdAt || o.createdAt, recipientName: o.customerName || o.shipment.recipientName, zone, zoneLabel: ZONES[zone],
                codAmount: r2(num(o.shipment.codAmount ?? o.grandTotal)), customerCharge: charged, customerPaid: paid, courierCharge, chargeSource: "courier", margin: r2(paid - courierCharge),
            };
        });
        const stageQ = ["delivered", "returned", "inTransit"].includes(sp.get("stage")) ? sp.get("stage") : null;
        const list = stageQ ? rows.filter((r) => r.stage === stageQ) : rows;
        const sumUp = (items) => ({ parcels: items.length, withCharge: items.length, fromCourier: items.length, customerPaid: r2(items.reduce((t, r) => t + r.customerPaid, 0)), courierCharge: r2(items.reduce((t, r) => t + r.courierCharge, 0)), margin: r2(items.reduce((t, r) => t + r.margin, 0)) });
        const groupBy = (key, label) => [...new Set(list.map((r) => r[key]))].map((v) => ({ key: v, label: label(v), ...sumUp(list.filter((r) => r[key] === v)) }));
        return {
            success: true, data: list, totals: sumUp(list),
            byStage: ["delivered", "returned", "inTransit"].map((k) => ({ key: k, ...sumUp(rows.filter((r) => r.stage === k)) })),
            byCourier: groupBy("courier", (c) => (c === "STEADFAST" ? "Steadfast" : c === "PATHAO" ? "Pathao" : c)),
            byZone: groupBy("zone", (z) => ZONES[z] || z),
        };
    }
    return undefined;
}

// ---------------------------------------------------------------- employee sales
function employeeSales(ctx) {
    const { pathname, method, body, sp, db, gf, save } = ctx;
    if (pathname === "/api/employee-sales" && method === "GET") {
        const q = String(sp.get("search") || "").toLowerCase();
        const status = ["COMPLETED", "CANCELLED"].includes(sp.get("status")) ? sp.get("status") : null;
        const data = gf.employeeSales.filter((s) => inRange(s.createdAt, sp) && (!status || s.status === status) && (!q || [s.employeeName, s.employeeId, s.saleNo, ...s.items.map((i) => i.productName)].some((v) => String(v || "").toLowerCase().includes(q)))).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
        const done = data.filter((s) => s.status === "COMPLETED");
        const sum = (k) => r2(done.reduce((t, s) => t + num(s[k]), 0));
        return { success: true, data, totals: { sales: done.length, cancelled: data.length - done.length, units: done.reduce((t, s) => t + s.totalQty, 0), amount: sum("totalAmount"), regularAmount: sum("regularAmount"), costAmount: sum("costAmount"), discount: r2(sum("regularAmount") - sum("totalAmount")), profit: r2(sum("totalAmount") - sum("costAmount")) } };
    }
    if (pathname === "/api/employee-sales" && method === "POST") {
        const name = String(body.employeeName || "").trim();
        if (!name) return { success: false, __status: 400, message: "Enter the employee's name" };
        const items = [];
        for (const it of body.items || []) {
            const p = productsOf(db).find((x) => x.id === int(it.productId));
            const qty = int(it.quantity) || 1;
            if (!p) return { success: false, __status: 400, message: "Choose a product" };
            const unit = r2(num(it.unitPrice ?? p.price));
            const cost = num(p.costPrice) || r2(num(p.price) * 0.7);
            items.push({ id: items.length + 1, productId: p.id, productVariantId: it.productVariantId || null, productName: p.productName, variantLabel: it.variantLabel || null, sku: p.sku || "", quantity: qty, unitPrice: unit, regularPrice: num(p.price), costPrice: cost, lineTotal: r2(unit * qty) });
            p.quantity = num(p.quantity) - qty;
        }
        if (!items.length) return { success: false, __status: 400, message: "Add at least one product" };
        const totalAmount = r2(items.reduce((t, i) => t + i.lineTotal, 0));
        const regularAmount = r2(items.reduce((t, i) => t + i.regularPrice * i.quantity, 0));
        const costAmount = r2(items.reduce((t, i) => t + i.costPrice * i.quantity, 0));
        const sale = {
            id: Math.max(0, ...gf.employeeSales.map((s) => s.id)) + 1, saleNo: nextNo(gf.employeeSales, "EMP"), employeeName: name, employeeId: body.employeeId || null, status: "COMPLETED",
            totalQty: items.reduce((t, i) => t + i.quantity, 0), totalAmount, regularAmount, costAmount, discount: r2(regularAmount - totalAmount), profit: r2(totalAmount - costAmount),
            createdBy: "Demo Admin", createdAt: nowIso(), cancelledAt: null, cancelReason: null, items,
        };
        gf.employeeSales.push(sale);
        save(db);
        return { success: true, message: `Employee sale ${sale.saleNo} saved`, data: sale };
    }
    const c = pathname.match(/^\/api\/employee-sales\/(\d+)\/cancel$/);
    if (c && method === "POST") {
        const s = gf.employeeSales.find((x) => x.id === int(c[1]));
        if (!s || s.status === "CANCELLED") return { success: false, __status: 400, message: "This sale cannot be cancelled" };
        s.status = "CANCELLED";
        s.cancelledAt = nowIso();
        s.cancelReason = body.reason || null;
        for (const i of s.items) {
            const p = (db.products || []).find((x) => x.id === i.productId);
            if (p) p.quantity = num(p.quantity) + i.quantity;
        }
        save(db);
        return { success: true, message: "Employee sale cancelled and stock restored" };
    }
    return undefined;
}

// ---------------------------------------------------------------- agent performance
function performance(ctx) {
    const { pathname, method, body, sp, db, gf, save } = ctx;
    if (pathname === "/api/follow-ups/performance/agents") {
        if (method === "PUT") {
            gf.pickedAgents = Array.isArray(body.authIds) ? body.authIds : [];
            save(db);
            return { success: true, picked: gf.pickedAgents };
        }
        return { success: true, picked: gf.pickedAgents, users: AGENTS.map((a) => ({ authId: a.agentId, name: a.agentName, email: `${a.agentName.split(" ")[0].toLowerCase()}@demo.com`, active: true, role: "Call Agent" })) };
    }
    if (pathname === "/api/follow-ups/performance") {
        const { start, end } = rangeOf(sp, 30);
        const days = daysBetween(start, end);
        const only = AGENTS.some((a) => a.agentId === sp.get("agentId")) ? sp.get("agentId") : null;
        const list = AGENTS.filter((a) => (!only || a.agentId === only) && (!gf.pickedAgents.length || gf.pickedAgents.includes(a.agentId)));
        const agents = list.map((a, i) => {
            const R = rng(`${a.agentId}-${start}-${end}`);
            const tasks = Math.round(days * (4 + R() * 3) * (1 - i * 0.15));
            const confirmed = Math.round(tasks * (0.5 + R() * 0.15));
            const cancelled = Math.round(tasks * 0.12);
            const noAnswer = Math.round(tasks * 0.15);
            const callBack = Math.round(tasks * 0.08);
            const notInterested = Math.max(0, tasks - confirmed - cancelled - noAnswer - callBack);
            const delivered = Math.round(confirmed * 0.78);
            const returned = Math.round(confirmed * 0.1);
            const revenue = r2(confirmed * (3500 + R() * 2500));
            return {
                agentId: a.agentId, agentName: a.agentName, actions: Math.round(tasks * 1.6), tasks, confirmed, cancelled, notInterested, noAnswer, callBack, other: 0,
                revenue, conversionRate: tasks ? Math.round((confirmed / tasks) * 1000) / 10 : 0, confirmedBySource: { PENDING_CONFIRMATION: Math.round(confirmed * 0.7), FAILED_ORDER: Math.round(confirmed * 0.3) },
                openTasks: Math.round(R() * 6), overdueTasks: Math.round(R() * 3), lastActivityAt: agoIso(0, 10 + i),
                delivery: { confirmed, delivered, partial: 0, returned, inTransit: confirmed - delivered - returned, cancelled: 0, deliveredAmount: r2(revenue * 0.78), successRate: Math.round((delivered / (delivered + returned || 1)) * 1000) / 10 },
                time: { activeMinutes: Math.round(days * (300 + R() * 120)), activeDays: Math.min(days, Math.round(days * 0.85)), firstSeenAt: agoIso(days), lastSeenAt: agoIso(0, 17), handled: Math.round(tasks * 0.9), handleAvg: Math.round(90 + R() * 120), confirmHandleAvg: Math.round(120 + R() * 90), cancelHandleAvg: Math.round(60 + R() * 60), leadConfirmed: confirmed, leadToConfirmAvg: Math.round(25 + R() * 40) },
            };
        });
        const sum = (k) => agents.reduce((t, a) => t + (Number(a[k]) || 0), 0);
        const dsum = (k) => agents.reduce((t, a) => t + (Number(a.delivery[k]) || 0), 0);
        const delivered = dsum("delivered");
        const returned = dsum("returned");
        const totals = {
            agents: agents.length, actions: sum("actions"), tasks: sum("tasks"), confirmed: sum("confirmed"), cancelled: sum("cancelled"), notInterested: sum("notInterested"),
            noAnswer: sum("noAnswer"), callBack: sum("callBack"), other: 0, revenue: r2(sum("revenue")), openTasks: sum("openTasks"), overdueTasks: sum("overdueTasks"),
            confirmedBySource: { PENDING_CONFIRMATION: agents.reduce((t, a) => t + a.confirmedBySource.PENDING_CONFIRMATION, 0), FAILED_ORDER: agents.reduce((t, a) => t + a.confirmedBySource.FAILED_ORDER, 0) },
            delivery: { confirmed: sum("confirmed"), delivered, partial: 0, returned, inTransit: dsum("inTransit"), cancelled: 0, deliveredAmount: r2(dsum("deliveredAmount")), successRate: delivered + returned ? Math.round((delivered / (delivered + returned)) * 1000) / 10 : null },
            time: {
                activeMinutes: agents.reduce((t, a) => t + a.time.activeMinutes, 0), activeDays: agents.reduce((t, a) => t + a.time.activeDays, 0), handled: agents.reduce((t, a) => t + a.time.handled, 0),
                handleAvg: agents.length ? Math.round(agents.reduce((t, a) => t + a.time.handleAvg, 0) / agents.length) : null, leadConfirmed: sum("confirmed"),
                leadToConfirmAvg: agents.length ? Math.round(agents.reduce((t, a) => t + a.time.leadToConfirmAvg, 0) / agents.length) : null,
            },
        };
        totals.conversionRate = totals.tasks ? Math.round((totals.confirmed / totals.tasks) * 1000) / 10 : 0;
        const tasks = (db.followUps || []).slice(0, 12);
        const activity = tasks.map((t, i) => {
            const a = AGENTS[i % AGENTS.length];
            const conf = t.status === "Converted" || t.bucket === "CONFIRMED";
            return {
                id: `${a.agentId}-${t.id}`, createdAt: t.updatedAt || t.createdAt || agoIso(i), agentId: a.agentId, agentName: a.agentName, source: t.bucket || "PENDING_CONFIRMATION",
                task: { id: t.id, taskCode: t.taskCode, bucket: t.bucket, customerName: t.customerName, customerPhone: t.customerPhone, orderNumber: t.orderNumber, totalAmount: t.totalAmount, recoveredRevenue: t.recoveredRevenue || 0, status: t.status, orderId: t.orderId },
                entries: [{ id: i + 1, createdAt: t.updatedAt || agoIso(i), disposition: conf ? "Confirmed" : "Busy - Call Back", outcome: conf ? "confirmed" : "callBack", amount: conf ? num(t.totalAmount) : null, note: null, handle: { seconds: 95 + i * 13 }, ...(conf ? { delivery: { status: "inTransit", label: "In transit" } } : {}) }],
            };
        });
        const page = Math.max(1, int(sp.get("page")) || 1);
        const limit = Math.max(1, int(sp.get("limit")) || 20);
        return {
            success: true, scope: "all", pickedAgents: gf.pickedAgents, agentOptions: AGENTS, agentId: only || null, range: { start, end }, totals, agents,
            activity: activity.slice((page - 1) * limit, page * limit), pagination: { page, limit, total: activity.length, totalPages: Math.max(1, Math.ceil(activity.length / limit)) },
        };
    }
    if (pathname.startsWith("/api/agent-activity/")) return { success: true };
    const fake = pathname.match(/^\/api\/follow-ups\/(\d+)\/fake$/);
    if (fake && method === "POST") {
        const t = (db.followUps || []).find((x) => Number(x.id) === int(fake[1]));
        if (!t) return { success: false, __status: 404, message: "Follow-up task not found" };
        Object.assign(t, { bucket: "FAKE", followUpType: "Fake Order", status: "Archived", updatedAt: nowIso() });
        const o = (db.orders || []).find((x) => Number(x.id) === Number(t.orderId));
        if (o && !o.shipment) o.status = "Fake";
        save(db);
        return { success: true, message: "Marked as fake", data: t, task: t };
    }
    return undefined;
}

// ---------------------------------------------------------------- CMS: FAQs and policies
function cms(ctx) {
    const { pathname, method, body, db, gf, save } = ctx;
    if (pathname === "/api/faqs/admin/all") return { success: true, data: [...gf.faqs].sort((a, b) => a.sortOrder - b.sortOrder) };
    if (pathname === "/api/faqs" && method === "GET") return { success: true, data: gf.faqs.filter((f) => f.isActive) };
    if (pathname === "/api/faqs" && method === "POST") {
        if (!String(body.question || "").trim() || !String(body.answer || "").trim()) return { success: false, __status: 400, message: "Question and answer are required" };
        const f = { id: Math.max(0, ...gf.faqs.map((x) => x.id)) + 1, question: body.question.trim(), answer: body.answer.trim(), category: body.category || null, sortOrder: int(body.sortOrder) ?? gf.faqs.length, isActive: body.isActive !== false, createdAt: nowIso(), updatedAt: nowIso() };
        gf.faqs.push(f);
        save(db);
        return { success: true, message: "FAQ saved", data: f };
    }
    const fm = pathname.match(/^\/api\/faqs\/(\d+)$/);
    if (fm) {
        const id = int(fm[1]);
        if (method === "DELETE") {
            gf.faqs = gf.faqs.filter((f) => f.id !== id);
            save(db);
            return { success: true, message: "FAQ deleted" };
        }
        const f = gf.faqs.find((x) => x.id === id);
        if (!f) return { success: false, __status: 404, message: "FAQ not found" };
        for (const k of ["question", "answer", "category", "sortOrder", "isActive"]) if (k in body) f[k] = body[k];
        f.updatedAt = nowIso();
        save(db);
        return { success: true, message: "FAQ saved", data: f };
    }
    if (pathname === "/api/policies/admin/all") return { success: true, data: gf.policies };
    const pm = pathname.match(/^\/api\/policies\/([a-z-]+)$/);
    if (pm) {
        let p = gf.policies.find((x) => x.slug === pm[1]);
        if (method === "GET") return p ? { success: true, data: p } : { success: false, __status: 404, message: "Policy not found" };
        if (!p) {
            p = { id: gf.policies.length + 1, slug: pm[1], title: body.title || pm[1], content: "" };
            gf.policies.push(p);
        }
        if (body.title !== undefined) p.title = body.title;
        if (body.content !== undefined) p.content = body.content;
        p.updatedAt = nowIso();
        save(db);
        return { success: true, message: `${p.title} saved`, data: p };
    }
    return undefined;
}

// ---------------------------------------------------------------- couriers, advance, returned items
function couriers(ctx) {
    const { pathname, method, body, db, gf, save } = ctx;
    const DEFS = {
        steadfast: { name: "Steadfast", fields: [
            { key: "apiKey", label: "API Key", secret: true, required: true }, { key: "secretKey", label: "Secret Key", secret: true, required: true },
            { key: "webhookToken", label: "Webhook Auth Token (Bearer)", secret: true, help: "Optional. Put the same token as the Auth Token in Steadfast webhook settings; every webhook is then checked by its signature." },
            { key: "baseUrl", label: "API Base URL" },
        ] },
        pathao: { name: "Pathao", fields: [
            { key: "clientId", label: "Client ID", required: true }, { key: "clientSecret", label: "Client Secret", secret: true, required: true },
            { key: "username", label: "Merchant Email", required: true }, { key: "password", label: "Merchant Password", secret: true, required: true },
            { key: "storeId", label: "Store ID" },
            { key: "baseUrl", label: "Environment", options: [{ value: "https://api-hermes.pathao.com", label: "Live" }, { value: "https://courier-api-sandbox.pathao.com", label: "Sandbox (testing)" }] },
        ] },
    };
    const mask = (v) => (v ? `${"•".repeat(6)}${String(v).slice(-3)}` : "");
    const list = () => Object.entries(DEFS).map(([key, def]) => {
        const s = gf.courier[key] || { enabled: false, source: null, values: {} };
        return {
            key, name: def.name, source: s.source, enabled: s.enabled, configured: Boolean(s.source), lastStatus: s.lastStatus || null, lastError: s.lastError || null, lastTestedAt: s.lastTestedAt || null,
            fields: def.fields.map((f) => ({ key: f.key, label: f.label, secret: Boolean(f.secret), required: Boolean(f.required), help: f.help || null, options: f.options || null, value: f.secret ? "" : s.values[f.key] || "", saved: f.secret ? Boolean(s.values[f.key]) : undefined, hint: f.secret ? mask(s.values[f.key]) : undefined })),
        };
    });
    if (pathname === "/api/shipments/courier-settings") return { success: true, message: "Courier settings", data: list() };
    const m = pathname.match(/^\/api\/shipments\/courier-settings\/(steadfast|pathao)(?:\/(test|reveal)\/?([a-zA-Z]+)?)?$/);
    if (m) {
        const key = m[1];
        gf.courier[key] = gf.courier[key] || { enabled: true, source: null, values: {} };
        const s = gf.courier[key];
        if (m[2] === "reveal") return { success: true, data: { value: s.values[m[3]] || "" } };
        if (m[2] === "test") {
            s.lastStatus = "ok";
            s.lastTestedAt = nowIso();
            save(db);
            return { success: true, message: `${DEFS[key].name} connected (demo: no real call is made)`, data: list() };
        }
        if (method === "DELETE") {
            gf.courier[key] = { enabled: false, source: null, values: {} };
            save(db);
            return { success: true, message: "Removed", data: list() };
        }
        for (const [k, v] of Object.entries(body.values || body || {})) if (typeof v === "string" && v) s.values[k] = v;
        if ("enabled" in body) s.enabled = Boolean(body.enabled);
        s.source = "database";
        save(db);
        return { success: true, message: "Saved", data: list() };
    }
    if (pathname === "/api/shipments/courier-status") {
        return { success: true, data: list().map((c) => ({ courier: c.key.toUpperCase(), key: c.key, name: c.name, configured: c.configured, enabled: c.enabled, lastStatus: c.lastStatus, lastError: c.lastError })), steadfast: list()[0], pathao: list()[1] };
    }
    if (pathname === "/api/shipments/partial-pending") {
        const rows = (db.orders || []).filter((o) => o.shipment?.metadata?.settlement?.outcome === "PARTIAL" && !o.shipment?.metadata?.returnedItems);
        return { success: true, data: rows.map((o) => ({ orderId: o.id, orderNumber: o.orderNumber, customerName: o.customerName, shipmentId: o.shipment.id, courier: o.shipment.courier, updatedAt: o.updatedAt })), count: rows.length };
    }
    const ri = pathname.match(/^\/api\/shipments\/settlement\/(\d+)\/returned-items$/);
    if (ri && method === "POST") {
        const o = (db.orders || []).find((x) => Number(x.shipment?.id) === int(ri[1]));
        if (!o) return { success: false, __status: 404, message: "Shipment not found" };
        o.shipment.metadata = { ...(o.shipment.metadata || {}), returnedItems: body.items || [] };
        save(db);
        return { success: true, message: "Returned items saved", data: { shipment: o.shipment } };
    }
    const adv = pathname.match(/^\/api\/order\/(\d+)\/advance$/);
    if (adv) {
        const o = (db.orders || []).find((x) => Number(x.id) === int(adv[1]));
        if (!o) return { success: false, __status: 404, message: "Order not found" };
        const amount = r2(num(body.amount ?? body.advanceAmount));
        if (amount < 0) return { success: false, __status: 400, message: "Enter a valid amount" };
        o.advanceAmount = amount;
        o.advanceMethod = body.method || body.advanceMethod || "bKash";
        o.advanceNote = body.note || body.reference || null;
        o.paidAmount = amount;
        o.dueAmount = r2(Math.max(0, num(o.grandTotal) - amount));
        o.paymentStatus = amount <= 0 ? "Unpaid" : amount >= num(o.grandTotal) ? "Paid" : "Partial";
        o.updatedAt = nowIso();
        save(db);
        return { success: true, message: amount ? "Advance saved" : "Advance removed", data: o };
    }
    if (pathname === "/api/admin-user/create-account" && method === "POST") {
        return { success: true, message: "Account created (demo: nobody can sign in with it)", data: { id: `demo-${Date.now()}`, name: body.name, email: body.email, role: { name: body.roleName || "Staff" }, status: "Active" } };
    }
    return undefined;
}

/** Router: a response, or undefined to fall through to the other demo handlers. */
export function handleDemoGlowFeatures({ pathname, method, body = {}, searchParams: sp, db, save }) {
    const gf = ensure(db);
    const ctx = { pathname, method, body: body || {}, sp, db, gf, save };
    for (const h of [marketing, connections, accounting, employeeSales, performance, cms, couriers]) {
        const res = h(ctx);
        if (res !== undefined) return res;
    }
    return undefined;
}
