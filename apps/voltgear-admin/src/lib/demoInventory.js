// Demo-only inventory module: suppliers, purchases, payments, purchase returns,
// stock adjustments and the stock ledger, all in the browser on the demo database.
// Responses have the same shape as the real server (/api/inventory/*).

const DAY = 24 * 60 * 60 * 1000;
const r2 = (n) => Math.round((Number(n) + Number.EPSILON) * 100) / 100;
const num = (v) => Number(v || 0);
const int = (v) => {
    const n = parseInt(v, 10);
    return Number.isFinite(n) ? n : null;
};
const nowIso = () => new Date().toISOString();
const ago = (days, hour = 11) => {
    const d = new Date(Date.now() - days * DAY);
    d.setHours(hour, 15, 0, 0);
    return d.toISOString();
};
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const bdStart = (d) => (DATE_RE.test(d || "") ? new Date(`${d}T00:00:00.000+06:00`) : null);
const bdEnd = (d) => (DATE_RE.test(d || "") ? new Date(`${d}T23:59:59.999+06:00`) : null);
const bdToday = () => new Date(Date.now() + 6 * 3600 * 1000).toISOString().slice(0, 10);
const docDate = (d) => (!DATE_RE.test(d || "") || d === bdToday() ? nowIso() : new Date(`${d}T12:00:00.000+06:00`).toISOString());
const inRange = (iso, sp) => {
    const t = new Date(iso);
    const s = bdStart(sp.get("start"));
    const e = bdEnd(sp.get("end"));
    return (!s || t >= s) && (!e || t <= e);
};

class DemoError extends Error {}
const fail = (m) => {
    throw new DemoError(m);
};

const ADJ_REASONS = {
    ADDITION: ["Stock Count Correction", "Found Stock", "Customer Return (manual)", "Gift / Free Stock Received", "Other"],
    SUBTRACTION: ["Damaged", "Expired", "Lost / Missing", "Theft", "Sample / Tester", "Gift / Promotion", "Personal Use", "Stock Count Correction", "Other"],
};
const MOVE_LABEL = {
    OPENING: "Opening Stock", SALE: "Sale", SALE_RESTORE: "Order Restored", RETURN: "Customer Return", PURCHASE: "Purchase",
    PURCHASE_CANCEL: "Purchase Cancelled", PURCHASE_RETURN: "Purchase Return", ADJUSTMENT: "Adjustment", MANUAL_EDIT: "Manual Edit",
    REMOVED: "Variant Removed", RECONCILE: "Reconcile",
};

// ------------------------------------------------------------ units
const thumbOf = (p) => {
    const imgs = Array.isArray(p.images) ? p.images : [];
    const f = imgs[0];
    return (typeof f === "string" ? f : f?.url) || p.image || null;
};
const variantLabelOf = (v) => {
    const a = v?.attributes;
    if (a && typeof a === "object") {
        const l = Object.values(a).filter(Boolean).join(" / ");
        if (l) return l;
    }
    return v?.sku || `Variant #${v?.id}`;
};

function unitsOf(db) {
    const out = [];
    for (const p of db.products || []) {
        if (p.isArchived || p.productType === "combo") continue;
        const alert = p.quantityAlert ?? 10;
        if (p.productType === "variant" && p.productVariants?.length) {
            for (const v of p.productVariants) {
                out.push({ p, v, productId: p.id, productVariantId: v.id, productName: p.productName, variantLabel: variantLabelOf(v), sku: v.sku, quantity: num(v.quantity), alertQty: alert, image: v.image || thumbOf(p), costPrice: num(v.costPrice) || num(p.costPrice), price: num(v.price) });
            }
        } else {
            out.push({ p, v: null, productId: p.id, productVariantId: null, productName: p.productName, variantLabel: null, sku: p.sku, quantity: num(p.quantity), alertQty: alert, image: thumbOf(p), costPrice: num(p.costPrice), price: num(p.price) });
        }
    }
    return out;
}
const unitKey = (pid, vid) => `${pid}-${vid || 0}`;
const findUnit = (db, pid, vid) => unitsOf(db).find((u) => u.productId === Number(pid) && (u.productVariantId || null) === (vid ? Number(vid) : null));
const plainUnit = ({ p, v, ...u }) => ({ key: unitKey(u.productId, u.productVariantId), ...u });

// ------------------------------------------------------------ stock engine
function nextNo(inv, prefix) {
    inv.seq[prefix] = (inv.seq[prefix] || 0) + 1;
    return `${prefix}-${String(inv.seq[prefix]).padStart(5, "0")}`;
}
const nextId = (arr) => arr.reduce((m, x) => Math.max(m, Number(x.id) || 0), 0) + 1;

/** Applies a stock change and logs it, like the database trigger does. */
function applyStock(db, deltas, ctx, at = nowIso()) {
    const inv = db.inv;
    for (const d of deltas) {
        if (!d.delta) continue;
        const u = findUnit(db, d.productId, d.productVariantId);
        if (!u) continue;
        const target = u.v || u.p;
        const before = num(target.quantity);
        if (d.cost !== undefined && d.delta > 0) {
            const old = num(target.costPrice);
            target.costPrice = String(before > 0 ? r2((before * old + d.delta * d.cost) / (before + d.delta)) : r2(d.cost));
        }
        target.quantity = before + d.delta;
        inv.movements.push({
            id: nextId(inv.movements), productId: u.productId, productVariantId: u.productVariantId, quantity: d.delta, balanceAfter: target.quantity,
            type: ctx.type, refType: ctx.refType || null, refId: ctx.refId || null, refLabel: ctx.refLabel || null, note: ctx.note || null, createdBy: ctx.by || "EkhoneIT Admin", createdAt: at,
        });
    }
}

/** Demo orders and product edits change stock outside this module: log the difference. */
function syncLedger(db) {
    const inv = db.inv;
    const sums = new Map();
    for (const m of inv.movements) sums.set(unitKey(m.productId, m.productVariantId), (sums.get(unitKey(m.productId, m.productVariantId)) || 0) + m.quantity);
    let changed = false;
    for (const u of unitsOf(db)) {
        const diff = u.quantity - (sums.get(unitKey(u.productId, u.productVariantId)) || 0);
        if (diff !== 0) {
            inv.movements.push({ id: nextId(inv.movements), productId: u.productId, productVariantId: u.productVariantId, quantity: diff, balanceAfter: u.quantity, type: diff < 0 ? "SALE" : "MANUAL_EDIT", refLabel: diff < 0 ? "Demo order" : "Stock edited (Manage Stock)", createdBy: "EkhoneIT Admin", createdAt: nowIso() });
            changed = true;
        }
    }
    return changed;
}

// ------------------------------------------------------------ seed
function seedInventory(db) {
    const products = (db.products || []).filter((p) => p.productType !== "combo");
    const pick = (i) => products[i % Math.max(1, products.length)];
    const inv = { suppliers: [], purchases: [], payments: [], returns: [], adjustments: [], movements: [], seq: {} };
    db.inv = inv;
    if (!products.length) return;

    inv.suppliers = [
        { id: 1, name: "Bright Communication", phone: "01711937193", email: "sales@brightcom.bd", company: "Bright Communication Ltd.", address: "Bashundhara City, Level 5, Dhaka", openingDue: 25000, note: "Accessories and chargers", status: true, createdAt: ago(40) },
        { id: 2, name: "Apple Authorized Importer BD", phone: "01712928777", email: "b2b@importer.bd", company: "Executive Technologies", address: "Gulshan 2, Dhaka", openingDue: 0, note: "Phones and laptops", status: true, createdAt: ago(40) },
        { id: 3, name: "Gadget Hub Wholesale (China)", phone: "01819456321", email: "", company: "Shenzhen GH Trading", address: "Shenzhen, China", openingDue: 12000, note: "Bulk audio and smart home", status: true, createdAt: ago(40) },
    ];

    // Planned history (applied in date order below)
    const plan = [];
    const P = (supplierId, days, status, lines, extra = {}) => plan.push({ kind: "purchase", supplierId, days, status, lines, ...extra });
    P(1, 20, "RECEIVED", [[pick(1), 20], [pick(9), 25]], { otherCost: 500, discount: 1000, paid: 100000, invoiceNo: "BC-4471", method: "Bank Transfer" });
    P(2, 12, "RECEIVED", [[pick(0), 5], [pick(11), 6]], { paid: "full", invoiceNo: "EXT-0932", method: "Bank Transfer" });
    P(3, 6, "RECEIVED", [[pick(7), 12], [pick(8), 10], [pick(10), 15]], { otherCost: 1500, paid: 150000, invoiceNo: "GH-2210", method: "bKash" });
    P(3, 2, "ORDERED", [[pick(2), 15]], { paid: 50000, invoiceNo: "GH-2231", method: "bKash" });
    plan.push({ kind: "return", days: 8, purchaseIndex: 0, line: 1, qty: 3, reason: "Damaged / Defective" });
    plan.push({ kind: "adjust", days: 5, note: "Weekly stock count", items: [[pick(9), "SUBTRACTION", "Damaged", 2], [pick(7), "SUBTRACTION", "Lost / Missing", 1], [pick(8), "ADDITION", "Found Stock", 1]] });
    plan.push({ kind: "adjust", days: 1, note: "Display units", items: [[pick(10), "SUBTRACTION", "Sample / Tester", 1]] });
    plan.push({ kind: "payment", days: 4, supplierId: 1, amount: 20000, method: "Cash" });

    // Sales from demo orders (stock already reduced in the seed)
    const sales = [];
    for (const o of db.orders || []) {
        if (["Cancelled", "Returned", "Trash"].includes(o.status)) continue;
        for (const it of o.orderItems || o.items || []) {
            if (it.productId) sales.push({ at: o.createdAt || o.orderDate || ago(3), productId: Number(it.productId), qty: Number(it.quantity || 1), order: o });
        }
    }

    // Opening = current stock − everything that happens after it
    const net = new Map();
    const add = (pid, q) => net.set(pid, (net.get(pid) || 0) + q);
    for (const x of plan) {
        if (x.kind === "purchase" && x.status === "RECEIVED") x.lines.forEach(([p, q]) => add(p.id, q));
        if (x.kind === "adjust") x.items.forEach(([p, t, , q]) => add(p.id, t === "ADDITION" ? q : -q));
    }
    const ret = plan.find((x) => x.kind === "return");
    add(plan[0].lines[ret.line][0].id, -ret.qty);
    sales.forEach((s) => add(s.productId, -s.qty));
    const opening = new Map();
    for (const p of products) {
        const o = num(p.quantity) - (net.get(p.id) || 0);
        opening.set(p.id, Math.max(0, o));
        p.quantity = Math.max(0, o);
    }
    for (const p of products) {
        if (num(p.quantity)) inv.movements.push({ id: nextId(inv.movements), productId: p.id, productVariantId: null, quantity: num(p.quantity), balanceAfter: num(p.quantity), type: "OPENING", refLabel: "Opening stock", createdBy: "System", createdAt: ago(30, 9) });
    }

    // Replay everything in date order
    const events = [
        ...plan.map((x) => ({ at: ago(x.days), x })),
        ...sales.map((s) => ({ at: s.at, s })),
    ].sort((a, b) => new Date(a.at) - new Date(b.at));

    for (const ev of events) {
        if (ev.s) {
            applyStock(db, [{ productId: ev.s.productId, delta: -ev.s.qty }], { type: "SALE", refType: "order", refId: ev.s.order.id, refLabel: `Order #${ev.s.order.orderNumber}`, by: "Website" }, ev.at);
            continue;
        }
        const x = ev.x;
        if (x.kind === "purchase") {
            const id = nextId(inv.purchases);
            const items = x.lines.map(([p, q], i) => ({ id: id * 100 + i, productId: p.id, productVariantId: null, productName: p.productName, variantLabel: null, sku: p.sku, quantity: q, unitCost: r2(num(p.costPrice) * 0.97), lineTotal: r2(q * r2(num(p.costPrice) * 0.97)), returnedQty: 0 }));
            const subtotal = r2(items.reduce((s, i) => s + i.lineTotal, 0));
            const grandTotal = r2(subtotal + (x.otherCost || 0) - (x.discount || 0));
            const pur = { id, purchaseNo: nextNo(inv, "PUR"), supplierId: x.supplierId, date: ev.at, invoiceNo: x.invoiceNo, status: x.status, receivedAt: x.status === "RECEIVED" ? ev.at : null, subtotal, otherCost: x.otherCost || 0, discount: x.discount || 0, grandTotal, updateCost: true, note: null, createdBy: "EkhoneIT Admin", createdAt: ev.at, items };
            inv.purchases.push(pur);
            x.ref = pur;
            if (x.status === "RECEIVED") applyStock(db, items.map((i) => ({ productId: i.productId, delta: i.quantity, cost: r2(i.unitCost * (grandTotal / subtotal)) })), { type: "PURCHASE", refType: "purchase", refId: id, refLabel: `Purchase ${pur.purchaseNo}`, by: "EkhoneIT Admin" }, ev.at);
            const paid = x.paid === "full" ? grandTotal : x.paid || 0;
            if (paid) inv.payments.push({ id: nextId(inv.payments), paymentNo: nextNo(inv, "SPY"), supplierId: x.supplierId, purchaseId: id, date: ev.at, amount: paid, method: x.method || "Cash", reference: null, note: `Paid with ${pur.purchaseNo}`, createdBy: "EkhoneIT Admin" });
        } else if (x.kind === "return") {
            const pur = plan[x.purchaseIndex].ref;
            const pi = pur.items[x.line];
            pi.returnedQty += x.qty;
            const id = nextId(inv.returns);
            const r = { id, returnNo: nextNo(inv, "PRT"), supplierId: pur.supplierId, purchaseId: pur.id, date: ev.at, totalAmount: r2(x.qty * pi.unitCost), reason: x.reason, note: null, createdBy: "EkhoneIT Admin", items: [{ id: id * 100, purchaseItemId: pi.id, productId: pi.productId, productVariantId: null, productName: pi.productName, variantLabel: null, sku: pi.sku, quantity: x.qty, unitCost: pi.unitCost, lineTotal: r2(x.qty * pi.unitCost) }] };
            inv.returns.push(r);
            applyStock(db, [{ productId: pi.productId, delta: -x.qty }], { type: "PURCHASE_RETURN", refType: "purchase_return", refId: id, refLabel: `Return ${r.returnNo} (${pur.purchaseNo})` }, ev.at);
        } else if (x.kind === "adjust") {
            const id = nextId(inv.adjustments);
            const items = x.items.map(([p, type, reason, q], i) => ({ id: id * 100 + i, productId: p.id, productVariantId: null, productName: p.productName, variantLabel: null, sku: p.sku, type, reason, quantity: q, unitCost: num(p.costPrice), lineValue: r2(q * num(p.costPrice)) }));
            const a = { id, adjustmentNo: nextNo(inv, "ADJ"), date: ev.at, note: x.note, createdBy: "EkhoneIT Admin", items };
            inv.adjustments.push(a);
            applyStock(db, items.map((i) => ({ productId: i.productId, delta: i.type === "ADDITION" ? i.quantity : -i.quantity })), { type: "ADJUSTMENT", refType: "adjustment", refId: id, refLabel: `Adjustment ${a.adjustmentNo}` }, ev.at);
        } else if (x.kind === "payment") {
            inv.payments.push({ id: nextId(inv.payments), paymentNo: nextNo(inv, "SPY"), supplierId: x.supplierId, purchaseId: null, date: ev.at, amount: x.amount, method: x.method, reference: null, note: "Monthly settlement", createdBy: "EkhoneIT Admin" });
        }
    }
}

// ------------------------------------------------------------ shaping
const supplierOf = (inv, id) => inv.suppliers.find((s) => s.id === Number(id));
function shapePurchase(inv, p) {
    const payments = inv.payments.filter((x) => x.purchaseId === p.id).sort((a, b) => new Date(a.date) - new Date(b.date));
    const returns = inv.returns.filter((x) => x.purchaseId === p.id);
    const paid = r2(payments.reduce((s, x) => s + num(x.amount), 0));
    const returned = r2(returns.reduce((s, x) => s + num(x.totalAmount), 0));
    const s = supplierOf(inv, p.supplierId);
    return {
        ...p, supplier: s ? { id: s.id, name: s.name, phone: s.phone } : null, payments, returns: returns.map(({ id, returnNo, totalAmount, date }) => ({ id, returnNo, totalAmount, date })),
        quantity: p.items.reduce((a, i) => a + i.quantity, 0), paid, returned, due: p.status === "CANCELLED" ? 0 : r2(Math.max(0, p.grandTotal - paid - returned)),
    };
}
function balances(inv) {
    const map = new Map();
    for (const s of inv.suppliers) {
        const purchases = inv.purchases.filter((p) => p.supplierId === s.id && p.status === "RECEIVED");
        const totalPurchase = r2(purchases.reduce((a, p) => a + p.grandTotal, 0));
        const totalPaid = r2(inv.payments.filter((p) => p.supplierId === s.id).reduce((a, p) => a + num(p.amount), 0));
        const totalReturn = r2(inv.returns.filter((r) => r.supplierId === s.id).reduce((a, r) => a + num(r.totalAmount), 0));
        map.set(s.id, { openingDue: num(s.openingDue), totalPurchase, totalPaid, totalReturn, purchaseCount: purchases.length, balance: r2(num(s.openingDue) + totalPurchase - totalPaid - totalReturn) });
    }
    return map;
}
const statusOf = (q, a) => (q < 0 ? "negative" : q === 0 ? "out" : q <= a ? "low" : "healthy");
const shapeAdj = (a) => ({
    ...a,
    addedQty: a.items.filter((i) => i.type === "ADDITION").reduce((s, i) => s + i.quantity, 0),
    removedQty: a.items.filter((i) => i.type === "SUBTRACTION").reduce((s, i) => s + i.quantity, 0),
    lossValue: r2(a.items.filter((i) => i.type === "SUBTRACTION").reduce((s, i) => s + i.lineValue, 0)),
});
const shapeReturn = (inv, r) => ({ ...r, supplier: { id: r.supplierId, name: supplierOf(inv, r.supplierId)?.name }, purchase: r.purchaseId ? { id: r.purchaseId, purchaseNo: inv.purchases.find((p) => p.id === r.purchaseId)?.purchaseNo } : null, quantity: r.items.reduce((s, i) => s + i.quantity, 0) });

function enrich(db, list) {
    return list.map((m) => {
        const u = findUnit(db, m.productId, m.productVariantId);
        const o = m.refType === "order" ? (db.orders || []).find((x) => x.id === m.refId) : null;
        return { ...m, typeLabel: MOVE_LABEL[m.type] || m.type, productName: u?.productName || `Product #${m.productId}`, variantLabel: u?.variantLabel || null, sku: u?.sku || null, orderNumber: o?.orderNumber || null, orderStatus: o?.status || null };
    });
}

function resolveLines(db, lines) {
    if (!Array.isArray(lines) || !lines.length) fail("Add at least one product");
    return lines.map((l, i) => {
        const u = findUnit(db, l.productId, l.productVariantId);
        if (!u) fail(`Line ${i + 1}: product not found`);
        return { ...l, ...plainUnit(u) };
    });
}

// ------------------------------------------------------------ handler
export function handleDemoInventory({ pathname, method, body, searchParams: sp, db, save }) {
    if (!pathname.startsWith("/api/inventory/")) return undefined;
    if (!db.inv) {
        seedInventory(db);
        save(db);
    }
    if (syncLedger(db)) save(db);
    const inv = db.inv;
    const path = pathname.slice("/api/inventory/".length).split("/");
    const ok = (data, extra = {}) => ({ success: true, data, ...extra });
    const done = (message, data) => {
        save(db);
        return { success: true, message, data };
    };

    try {
        // ---- dashboard
        if (path[0] === "dashboard") {
            const groupBy = sp.get("groupBy") === "variant" ? "variant" : "product";
            const units = unitsOf(db).map(plainUnit);
            let rows;
            if (groupBy === "variant") rows = units.map((u) => ({ ...u, status: statusOf(u.quantity, u.alertQty) }));
            else {
                const m = new Map();
                for (const u of units) {
                    const r = m.get(u.productId) || { ...u, productVariantId: null, variantLabel: null, quantity: 0, variants: 0 };
                    r.quantity += u.quantity;
                    if (u.productVariantId) r.variants += 1;
                    m.set(u.productId, r);
                }
                rows = [...m.values()].map((r) => ({ ...r, status: statusOf(r.quantity, r.alertQty) }));
            }
            const health = { total: rows.length, healthy: 0, low: 0, out: 0, negative: 0 };
            rows.forEach((r) => (health[r.status] += 1));
            let stockValue = 0, retailValue = 0, unitsOnHand = 0;
            units.forEach((u) => { if (u.quantity > 0) { stockValue += u.quantity * u.costPrice; retailValue += u.quantity * u.price; unitsOnHand += u.quantity; } });
            const mv = inv.movements.filter((m) => m.type !== "OPENING" && inRange(m.createdAt, sp));
            const sum = (...t) => mv.filter((m) => t.includes(m.type)).reduce((s, m) => s + m.quantity, 0);
            const days = new Map();
            mv.forEach((m) => {
                const d = new Date(new Date(m.createdAt).getTime() + 6 * 3600 * 1000).toISOString().slice(0, 10);
                const x = days.get(d) || { day: d, in: 0, out: 0 };
                if (m.quantity > 0) x.in += m.quantity; else x.out += -m.quantity;
                days.set(d, x);
            });
            const pIn = inv.purchases.filter((p) => p.status === "RECEIVED" && inRange(p.date, sp));
            const bal = balances(inv);
            return ok({
                groupBy, health,
                value: { stockValue: r2(stockValue), retailValue: r2(retailValue), potentialProfit: r2(retailValue - stockValue), unitsOnHand },
                movements: { sold: -sum("SALE"), restored: sum("SALE_RESTORE", "RETURN"), purchased: sum("PURCHASE", "PURCHASE_CANCEL"), purchaseReturned: -sum("PURCHASE_RETURN"), adjustments: sum("ADJUSTMENT"), manualEdits: sum("MANUAL_EDIT", "REMOVED", "RECONCILE"), netChange: mv.reduce((s, m) => s + m.quantity, 0), count: mv.length },
                trend: [...days.values()].sort((a, b) => a.day.localeCompare(b.day)),
                purchases: { count: pIn.length, amount: r2(pIn.reduce((s, p) => s + p.grandTotal, 0)), supplierPayable: r2([...bal.values()].reduce((s, b) => s + Math.max(0, b.balance), 0)) },
                attention: rows.filter((r) => r.status !== "healthy").sort((a, b) => a.quantity - b.quantity),
                rows,
            });
        }
        if (path[0] === "ledger-health") return ok({ inSync: true, driftCount: 0, triggerActive: true, rows: [] });
        if (path[0] === "ledger-reconcile") return { success: true, message: "Ledger already matches live stock", data: { fixed: 0 } };
        if (path[0] === "stock-units") {
            const q = (sp.get("search") || "").toLowerCase();
            return ok(unitsOf(db).map(plainUnit).filter((u) => !q || [u.productName, u.sku, u.variantLabel].some((x) => x?.toLowerCase().includes(q))).slice(0, 40));
        }

        // ---- ledger
        if (path[0] === "ledger") {
            const type = sp.get("type");
            const pid = int(sp.get("productId"));
            const vid = int(sp.get("variantId"));
            if (!pid) {
                const page = Math.max(1, int(sp.get("page")) || 1);
                const limit = Math.min(200, int(sp.get("limit")) || 50);
                const all = inv.movements.filter((m) => inRange(m.createdAt, sp) && (!type || m.type === type)).sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt) || b.id - a.id);
                return ok({
                    mode: "journal", movements: enrich(db, all.slice((page - 1) * limit, page * limit)),
                    totals: { in: all.filter((m) => m.quantity > 0).reduce((s, m) => s + m.quantity, 0), out: all.filter((m) => m.quantity < 0).reduce((s, m) => s - m.quantity, 0) },
                    pagination: { page, limit, total: all.length, pages: Math.ceil(all.length / limit) },
                });
            }
            const p = (db.products || []).find((x) => x.id === pid);
            if (!p) fail("Product not found");
            const mine = inv.movements.filter((m) => m.productId === pid && (vid ? m.productVariantId === vid : true)).sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt) || a.id - b.id);
            const s = bdStart(sp.get("start"));
            const opening = s ? mine.filter((m) => new Date(m.createdAt) < s).reduce((a, m) => a + m.quantity, 0) : 0;
            let run = opening, tin = 0, tout = 0;
            const rows = mine.filter((m) => inRange(m.createdAt, sp)).map((m) => {
                run += m.quantity;
                if (m.quantity > 0) tin += m.quantity; else tout -= m.quantity;
                return { ...m, balance: run };
            });
            const v = vid ? p.productVariants?.find((x) => x.id === vid) : null;
            const current = v ? num(v.quantity) : p.productType === "variant" ? (p.productVariants || []).reduce((a, x) => a + num(x.quantity), 0) : num(p.quantity);
            return ok({
                mode: "product",
                product: { id: p.id, productName: p.productName, sku: p.sku, productType: p.productType, image: thumbOf(p), variantLabel: v ? variantLabelOf(v) : null, variantId: vid || null },
                opening, totalIn: tin, totalOut: tout, closing: opening + tin - tout, currentStock: current, inSync: true,
                movements: enrich(db, type ? rows.filter((m) => m.type === type) : rows),
            });
        }

        // ---- suppliers
        if (path[0] === "suppliers") {
            const id = int(path[1]);
            if (id && path[2] === "statement") {
                const s = supplierOf(inv, id);
                if (!s) fail("Supplier not found");
                const entries = [
                    ...inv.purchases.filter((p) => p.supplierId === id && p.status === "RECEIVED").map((p) => ({ kind: "purchase", id: p.id, no: p.purchaseNo, date: p.date, description: `Purchase${p.invoiceNo ? ` · Bill ${p.invoiceNo}` : ""}`, debit: 0, credit: p.grandTotal })),
                    ...inv.payments.filter((p) => p.supplierId === id).map((p) => ({ kind: "payment", id: p.id, no: p.paymentNo, date: p.date, description: `Payment (${p.method})${p.purchaseId ? ` · ${inv.purchases.find((x) => x.id === p.purchaseId)?.purchaseNo}` : ""}`, debit: num(p.amount), credit: 0 })),
                    ...inv.returns.filter((r) => r.supplierId === id).map((r) => ({ kind: "return", id: r.id, no: r.returnNo, date: r.date, description: `Purchase return${r.reason ? ` · ${r.reason}` : ""}`, debit: num(r.totalAmount), credit: 0 })),
                ].sort((a, b) => new Date(a.date) - new Date(b.date) || a.kind.localeCompare(b.kind));
                const st = bdStart(sp.get("start"));
                const en = bdEnd(sp.get("end"));
                let opening = num(s.openingDue);
                const shown = [];
                for (const e of entries) {
                    const t = new Date(e.date);
                    if (st && t < st) opening = r2(opening + e.credit - e.debit);
                    else if (!en || t <= en) shown.push(e);
                }
                let run = opening;
                const rows = shown.map((e) => ({ ...e, balance: (run = r2(run + e.credit - e.debit)) }));
                const tc = r2(rows.reduce((a, e) => a + e.credit, 0));
                const td = r2(rows.reduce((a, e) => a + e.debit, 0));
                return ok({ supplier: { ...s, ...balances(inv).get(id) }, opening, totalCredit: tc, totalDebit: td, closing: r2(opening + tc - td), entries: rows });
            }
            if (method === "POST" || method === "PUT") {
                if (!String(body.name || "").trim()) fail("Supplier name is required");
                const fields = { name: body.name.trim(), phone: body.phone || null, email: body.email || null, company: body.company || null, address: body.address || null, note: body.note || null, openingDue: r2(num(body.openingDue)), status: body.status === undefined ? true : Boolean(body.status) };
                if (method === "POST") {
                    const s = { id: nextId(inv.suppliers), ...fields, createdAt: nowIso() };
                    inv.suppliers.push(s);
                    return done("Supplier added", s);
                }
                const s = supplierOf(inv, id);
                if (!s) fail("Supplier not found");
                Object.assign(s, fields);
                return done("Supplier updated", s);
            }
            if (method === "DELETE") {
                if (inv.purchases.some((p) => p.supplierId === id) || inv.payments.some((p) => p.supplierId === id)) fail("This supplier has purchases or payments. Mark it inactive instead of deleting.");
                inv.suppliers = inv.suppliers.filter((s) => s.id !== id);
                return done("Supplier deleted", null);
            }
            const bal = balances(inv);
            const status = sp.get("status");
            const data = inv.suppliers.filter((s) => (status === "active" ? s.status : status === "inactive" ? !s.status : true)).sort((a, b) => b.id - a.id).map((s) => ({ ...s, ...bal.get(s.id) }));
            const totals = data.reduce((t, s) => ({ openingDue: r2(t.openingDue + s.openingDue), totalPurchase: r2(t.totalPurchase + s.totalPurchase), totalPaid: r2(t.totalPaid + s.totalPaid), totalReturn: r2(t.totalReturn + s.totalReturn), payable: r2(t.payable + Math.max(0, s.balance)), advance: r2(t.advance + Math.max(0, -s.balance)) }), { openingDue: 0, totalPurchase: 0, totalPaid: 0, totalReturn: 0, payable: 0, advance: 0 });
            return { success: true, data, totals };
        }

        // ---- purchases
        if (path[0] === "purchases") {
            const id = int(path[1]);
            const pur = id ? inv.purchases.find((p) => p.id === id) : null;
            if (id && !pur) fail("Purchase not found");
            if (pur && path[2] === "receive") {
                if (pur.status !== "ORDERED") fail("Only an ordered (not yet received) purchase can be received");
                pur.status = "RECEIVED";
                pur.receivedAt = nowIso();
                applyStock(db, pur.items.map((i) => ({ productId: i.productId, productVariantId: i.productVariantId, delta: i.quantity, cost: pur.updateCost ? r2(i.unitCost * (pur.grandTotal / pur.subtotal)) : undefined })), { type: "PURCHASE", refType: "purchase", refId: pur.id, refLabel: `Purchase ${pur.purchaseNo}` });
                return done("Stock received", shapePurchase(inv, pur));
            }
            if (pur && path[2] === "cancel") {
                if (pur.status === "CANCELLED") fail("Purchase is already cancelled");
                if (inv.returns.some((r) => r.purchaseId === pur.id)) fail("This purchase has returns. Delete the returns first, then cancel.");
                if (pur.status === "RECEIVED") applyStock(db, pur.items.map((i) => ({ productId: i.productId, productVariantId: i.productVariantId, delta: -i.quantity })), { type: "PURCHASE_CANCEL", refType: "purchase", refId: pur.id, refLabel: `Purchase ${pur.purchaseNo} cancelled` });
                pur.status = "CANCELLED";
                return done("Purchase cancelled", shapePurchase(inv, pur));
            }
            if (pur && method === "DELETE") {
                if (pur.status === "RECEIVED") fail("A received purchase cannot be deleted. Cancel it instead (stock is taken back out).");
                if (inv.payments.some((p) => p.purchaseId === pur.id)) fail("This purchase has payments. Delete the payments first.");
                inv.purchases = inv.purchases.filter((p) => p.id !== pur.id);
                return done("Purchase deleted", null);
            }
            if (pur && method === "PATCH") {
                if (body.invoiceNo !== undefined) pur.invoiceNo = body.invoiceNo || null;
                if (body.note !== undefined) pur.note = body.note || null;
                return done("Purchase updated", shapePurchase(inv, pur));
            }
            if (pur) return ok(shapePurchase(inv, pur));
            if (method === "POST") {
                if (!supplierOf(inv, body.supplierId)) fail("Choose a supplier");
                const lines = resolveLines(db, body.items);
                const newId = nextId(inv.purchases);
                const items = lines.map((l, i) => {
                    const q = int(l.quantity);
                    const c = r2(num(l.unitCost));
                    if (!q || q < 1) fail(`Line ${i + 1}: quantity must be at least 1`);
                    return { id: newId * 100 + i, productId: l.productId, productVariantId: l.productVariantId, productName: l.productName, variantLabel: l.variantLabel, sku: l.sku, quantity: q, unitCost: c, lineTotal: r2(q * c), returnedQty: 0 };
                });
                const subtotal = r2(items.reduce((s, i) => s + i.lineTotal, 0));
                const otherCost = r2(num(body.otherCost));
                const discount = r2(num(body.discount));
                const grandTotal = r2(subtotal + otherCost - discount);
                const paid = r2(num(body.paidAmount));
                if (grandTotal < 0) fail("Discount is more than the bill");
                if (paid > grandTotal) fail("Paid amount is more than the bill");
                const status = body.status === "ORDERED" ? "ORDERED" : "RECEIVED";
                const p = { id: newId, purchaseNo: nextNo(inv, "PUR"), supplierId: Number(body.supplierId), date: docDate(body.date), invoiceNo: body.invoiceNo || null, status, receivedAt: status === "RECEIVED" ? nowIso() : null, subtotal, otherCost, discount, grandTotal, updateCost: body.updateCost !== false, note: body.note || null, createdBy: "EkhoneIT Admin", createdAt: nowIso(), items };
                inv.purchases.push(p);
                if (status === "RECEIVED") applyStock(db, items.map((i) => ({ productId: i.productId, productVariantId: i.productVariantId, delta: i.quantity, cost: p.updateCost ? r2(i.unitCost * (subtotal ? grandTotal / subtotal : 1)) : undefined })), { type: "PURCHASE", refType: "purchase", refId: p.id, refLabel: `Purchase ${p.purchaseNo}` });
                if (paid) inv.payments.push({ id: nextId(inv.payments), paymentNo: nextNo(inv, "SPY"), supplierId: p.supplierId, purchaseId: p.id, date: p.date, amount: paid, method: body.paymentMethod || "Cash", reference: null, note: `Paid with ${p.purchaseNo}`, createdBy: "EkhoneIT Admin" });
                return done(status === "RECEIVED" ? "Purchase saved and stock received" : "Purchase order saved", shapePurchase(inv, p));
            }
            const search = (sp.get("search") || "").toLowerCase();
            const pid = int(sp.get("productId"));
            const list = inv.purchases
                .filter((p) => inRange(p.date, sp) && (!int(sp.get("supplierId")) || p.supplierId === int(sp.get("supplierId"))) && (!sp.get("status") || p.status === sp.get("status")) && (!pid || p.items.some((i) => i.productId === pid)))
                .map((p) => shapePurchase(inv, p))
                .filter((p) => !search || [p.purchaseNo, p.invoiceNo, p.supplier?.name].some((x) => x?.toLowerCase().includes(search)))
                .sort((a, b) => new Date(b.date) - new Date(a.date) || b.id - a.id);
            const counted = list.filter((p) => p.status !== "CANCELLED");
            const totals = counted.reduce((t, p) => ({ quantity: t.quantity + p.quantity, subtotal: r2(t.subtotal + p.subtotal), otherCost: r2(t.otherCost + p.otherCost), discount: r2(t.discount + p.discount), grandTotal: r2(t.grandTotal + p.grandTotal), paid: r2(t.paid + p.paid), returned: r2(t.returned + p.returned), due: r2(t.due + p.due) }), { quantity: 0, subtotal: 0, otherCost: 0, discount: 0, grandTotal: 0, paid: 0, returned: 0, due: 0 });
            const sm = new Map();
            counted.forEach((p) => p.items.forEach((i) => {
                const k = unitKey(i.productId, i.productVariantId);
                const x = sm.get(k) || { productId: i.productId, productVariantId: i.productVariantId, productName: i.productName, variantLabel: i.variantLabel, sku: i.sku, quantity: 0, returnedQty: 0, amount: 0 };
                x.quantity += i.quantity; x.returnedQty += i.returnedQty; x.amount = r2(x.amount + i.lineTotal);
                sm.set(k, x);
            }));
            const page = Math.max(1, int(sp.get("page")) || 1);
            const limit = Math.min(100, int(sp.get("limit")) || 20);
            return { success: true, data: list.slice((page - 1) * limit, page * limit), totals, itemSummary: [...sm.values()].map((x) => ({ ...x, avgCost: x.quantity ? r2(x.amount / x.quantity) : 0 })).sort((a, b) => b.quantity - a.quantity), pagination: { page, limit, total: list.length, pages: Math.ceil(list.length / limit) } };
        }

        // ---- supplier payments
        if (path[0] === "supplier-payments") {
            if (method === "POST") {
                const amount = r2(num(body.amount));
                if (!(amount > 0)) fail("Amount must be more than 0");
                if (!supplierOf(inv, body.supplierId)) fail("Choose a supplier");
                if (body.purchaseId) {
                    const p = inv.purchases.find((x) => x.id === Number(body.purchaseId));
                    const due = shapePurchase(inv, p).due;
                    if (amount > due) fail(`Amount is more than the due of ${p.purchaseNo} (৳${due})`);
                }
                const pay = { id: nextId(inv.payments), paymentNo: nextNo(inv, "SPY"), supplierId: Number(body.supplierId), purchaseId: body.purchaseId ? Number(body.purchaseId) : null, date: docDate(body.date), amount, method: body.method || "Cash", reference: body.reference || null, note: body.note || null, createdBy: "EkhoneIT Admin" };
                inv.payments.push(pay);
                return done("Payment recorded", pay);
            }
            if (method === "DELETE") {
                inv.payments = inv.payments.filter((p) => p.id !== int(path[1]));
                return done("Payment deleted", null);
            }
            const list = inv.payments
                .filter((p) => inRange(p.date, sp) && (!int(sp.get("supplierId")) || p.supplierId === int(sp.get("supplierId"))))
                .sort((a, b) => new Date(b.date) - new Date(a.date))
                .map((p) => ({ ...p, supplier: { id: p.supplierId, name: supplierOf(inv, p.supplierId)?.name }, purchase: p.purchaseId ? { id: p.purchaseId, purchaseNo: inv.purchases.find((x) => x.id === p.purchaseId)?.purchaseNo } : null }));
            return { success: true, data: list, total: r2(list.reduce((s, p) => s + num(p.amount), 0)) };
        }

        // ---- purchase returns
        if (path[0] === "purchase-returns") {
            if (method === "POST") {
                const pur = inv.purchases.find((p) => p.id === Number(body.purchaseId));
                if (!pur || pur.status !== "RECEIVED") fail("Only received purchases can be returned");
                const wanted = (body.items || []).filter((i) => int(i.quantity) > 0);
                if (!wanted.length) fail("Enter a return quantity for at least one item");
                const items = wanted.map((w) => {
                    const pi = pur.items.find((x) => x.id === Number(w.purchaseItemId));
                    const q = int(w.quantity);
                    if (q > pi.quantity - pi.returnedQty) fail(`${pi.productName}: only ${pi.quantity - pi.returnedQty} left to return`);
                    const c = w.unitCost === undefined || w.unitCost === "" ? pi.unitCost : r2(num(w.unitCost));
                    return { pi, q, c };
                });
                const id = nextId(inv.returns);
                const r = { id, returnNo: nextNo(inv, "PRT"), supplierId: pur.supplierId, purchaseId: pur.id, date: docDate(body.date), totalAmount: r2(items.reduce((s, i) => s + i.q * i.c, 0)), reason: body.reason || null, note: body.note || null, createdBy: "EkhoneIT Admin", items: items.map((i, k) => ({ id: id * 100 + k, purchaseItemId: i.pi.id, productId: i.pi.productId, productVariantId: i.pi.productVariantId, productName: i.pi.productName, variantLabel: i.pi.variantLabel, sku: i.pi.sku, quantity: i.q, unitCost: i.c, lineTotal: r2(i.q * i.c) })) };
                items.forEach((i) => (i.pi.returnedQty += i.q));
                inv.returns.push(r);
                applyStock(db, r.items.map((i) => ({ productId: i.productId, productVariantId: i.productVariantId, delta: -i.quantity })), { type: "PURCHASE_RETURN", refType: "purchase_return", refId: id, refLabel: `Return ${r.returnNo} (${pur.purchaseNo})` });
                return done("Purchase return saved", shapeReturn(inv, r));
            }
            if (method === "DELETE") {
                const r = inv.returns.find((x) => x.id === int(path[1]));
                if (!r) fail("Return not found");
                const pur = inv.purchases.find((p) => p.id === r.purchaseId);
                r.items.forEach((i) => { const pi = pur?.items.find((x) => x.id === i.purchaseItemId); if (pi) pi.returnedQty -= i.quantity; });
                applyStock(db, r.items.map((i) => ({ productId: i.productId, productVariantId: i.productVariantId, delta: i.quantity })), { type: "PURCHASE_RETURN", refType: "purchase_return", refId: r.id, refLabel: `Return ${r.returnNo} deleted (stock back)` });
                inv.returns = inv.returns.filter((x) => x.id !== r.id);
                return done("Return deleted and stock put back", null);
            }
            const data = inv.returns.filter((r) => inRange(r.date, sp) && (!int(sp.get("supplierId")) || r.supplierId === int(sp.get("supplierId")))).sort((a, b) => new Date(b.date) - new Date(a.date)).map((r) => shapeReturn(inv, r));
            return { success: true, data, totals: { quantity: data.reduce((s, r) => s + r.quantity, 0), amount: r2(data.reduce((s, r) => s + r.totalAmount, 0)) } };
        }

        // ---- adjustments
        const itemMatch = (i) => (!sp.get("type") || i.type === sp.get("type")) && (!sp.get("reason") || i.reason === sp.get("reason")) && (!int(sp.get("productId")) || i.productId === int(sp.get("productId")));
        if (path[0] === "adjustments") {
            if (method === "POST") {
                const lines = resolveLines(db, body.items);
                const id = nextId(inv.adjustments);
                const items = lines.map((l, k) => {
                    const q = int(l.quantity);
                    if (!q || q < 1) fail(`Line ${k + 1}: quantity must be at least 1`);
                    return { id: id * 100 + k, productId: l.productId, productVariantId: l.productVariantId, productName: l.productName, variantLabel: l.variantLabel, sku: l.sku, type: l.type === "ADDITION" ? "ADDITION" : "SUBTRACTION", reason: l.reason || "Other", quantity: q, unitCost: r2(l.costPrice), lineValue: r2(q * l.costPrice) };
                });
                const a = { id, adjustmentNo: nextNo(inv, "ADJ"), date: docDate(body.date), note: body.note || null, createdBy: "EkhoneIT Admin", items };
                inv.adjustments.push(a);
                applyStock(db, items.map((i) => ({ productId: i.productId, productVariantId: i.productVariantId, delta: i.type === "ADDITION" ? i.quantity : -i.quantity })), { type: "ADJUSTMENT", refType: "adjustment", refId: id, refLabel: `Adjustment ${a.adjustmentNo}${items.length === 1 ? ` · ${items[0].reason}` : ""}` });
                return done("Stock adjusted", shapeAdj(a));
            }
            if (method === "DELETE") {
                const a = inv.adjustments.find((x) => x.id === int(path[1]));
                if (!a) fail("Adjustment not found");
                applyStock(db, a.items.map((i) => ({ productId: i.productId, productVariantId: i.productVariantId, delta: i.type === "ADDITION" ? -i.quantity : i.quantity })), { type: "ADJUSTMENT", refType: "adjustment", refId: a.id, refLabel: `Adjustment ${a.adjustmentNo} deleted (reversed)` });
                inv.adjustments = inv.adjustments.filter((x) => x.id !== a.id);
                return done("Adjustment deleted and reversed", null);
            }
            const data = inv.adjustments.filter((a) => inRange(a.date, sp) && a.items.some(itemMatch)).sort((a, b) => new Date(b.date) - new Date(a.date)).map(shapeAdj);
            return { success: true, data, reasons: ADJ_REASONS };
        }
        if (path[0] === "loss-report") {
            const items = inv.adjustments.filter((a) => inRange(a.date, sp)).flatMap((a) => a.items.filter(itemMatch).map((i) => ({ ...i, adjustment: { adjustmentNo: a.adjustmentNo, date: a.date, createdBy: a.createdBy } })));
            const loss = items.filter((i) => i.type === "SUBTRACTION");
            const gain = items.filter((i) => i.type === "ADDITION");
            const group = (list, key, base) => {
                const m = new Map();
                list.forEach((i) => { const g = m.get(key(i)) || { ...base(i), quantity: 0, value: 0, entries: 0 }; g.quantity += i.quantity; g.value = r2(g.value + i.lineValue); g.entries += 1; m.set(key(i), g); });
                return [...m.values()].sort((a, b) => b.value - a.value);
            };
            const lossValue = r2(loss.reduce((s, i) => s + i.lineValue, 0));
            const gainValue = r2(gain.reduce((s, i) => s + i.lineValue, 0));
            return ok({
                lossQty: loss.reduce((s, i) => s + i.quantity, 0), lossValue, gainQty: gain.reduce((s, i) => s + i.quantity, 0), gainValue, netValue: r2(gainValue - lossValue),
                byReason: group(loss, (i) => i.reason, (i) => ({ reason: i.reason })),
                byProduct: group(loss, (i) => unitKey(i.productId, i.productVariantId), (i) => ({ productId: i.productId, productVariantId: i.productVariantId, productName: i.productName, variantLabel: i.variantLabel, sku: i.sku })),
                lines: loss.sort((a, b) => new Date(b.adjustment.date) - new Date(a.adjustment.date)),
            });
        }
        return { success: true, data: [] };
    } catch (err) {
        if (err instanceof DemoError) {
            // apiClient throws on !res.ok; the demo returns the same message as a failed call
            throw new Error(err.message);
        }
        throw err;
    }
}
