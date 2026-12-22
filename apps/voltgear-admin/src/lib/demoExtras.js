// Demo-only data + API handlers for the newer admin features (packaging,
// courier pipeline, paid / unpaid returns, follow-ups, full accounting heads).
// Everything runs in the browser on the localStorage demo database.

const DAY = 24 * 60 * 60 * 1000;

const DEFAULT_HEADS = [
    ["AH-INC-001", "Direct Product Sales", "INCOME", "Revenue from direct e-commerce product orders", true],
    ["AH-INC-002", "Delivery / Shipping Charges Collected", "INCOME", "Delivery fees collected from customers", true],
    ["AH-INC-003", "Other Income & Cashback", "INCOME", "Discounts received, cashbacks, or auxiliary receipts", false],
    ["AH-INC-004", "Affiliate & Partner Commission", "INCOME", "Incomes from affiliates, ads or brand partnerships", false],
    ["AH-EXP-001", "Digital Marketing & Ads", "EXPENSE", "Facebook ads, Google ads, TikTok promos, influencer marketing", true],
    ["AH-EXP-002", "Courier Delivery Charges", "EXPENSE", "Extra courier bills only. Order delivery and return charges are counted automatically in Profit & Loss.", true],
    ["AH-EXP-003", "Packaging & Supplies", "EXPENSE", "Boxes, flyers, bubble wrap, poly bags, tape, and labels", true],
    ["AH-EXP-004", "Staff Salaries & Allowances", "EXPENSE", "Employee salaries, bonuses, and staff incentives", false],
    ["AH-EXP-005", "Office Rent & Warehouse", "EXPENSE", "Monthly office and warehouse rental payments", false],
    ["AH-EXP-006", "Utilities (Electricity, Internet)", "EXPENSE", "Electricity, internet, water, and gas bills", false],
    ["AH-EXP-007", "Software, Domain & Hosting", "EXPENSE", "Cloud servers, domain renewals, SaaS subscriptions", false],
    ["AH-EXP-008", "Returned / Damaged Goods Loss", "EXPENSE", "Damaged or lost parcels. Return courier charges are counted automatically in Profit & Loss.", true],
    ["AH-EXP-009", "Office Stationery & Refreshment", "EXPENSE", "Tea, snacks, cleaning, printing papers, and consumables", false],
    ["AH-EXP-010", "Miscellaneous Expenses", "EXPENSE", "Uncategorized day-to-day general expenses", false],
    ["AH-EXP-011", "Payment Gateway & bKash Fees", "EXPENSE", "bKash, Nagad, card gateway and courier COD charges", false],
    ["AH-EXP-012", "Transport & Conveyance", "EXPENSE", "Local transport, fuel, product pickup", false],
];

const NEW_CUSTOMERS = [
    { name: "Mahmudul Karim", phone: "01712345601", address: "House 7, Road 3, Mirpur 10", upazila: "Mirpur", district: "Dhaka", division: "Dhaka" },
    { name: "Sabrina Akter", phone: "01812345602", address: "GEC Circle, Nasirabad", upazila: "Panchlaish", district: "Chattogram", division: "Chattogram" },
    { name: "Imran Hossain", phone: "01912345603", address: "Zindabazar, Lamabazar Road", upazila: "Sylhet Sadar", district: "Sylhet", division: "Sylhet" },
    { name: "Nadia Islam", phone: "01512345604", address: "Shaheb Bazar, Boalia", upazila: "Boalia", district: "Rajshahi", division: "Rajshahi" },
    { name: "Rakib Chowdhury", phone: "01612345605", address: "KDA Avenue, Sonadanga", upazila: "Sonadanga", district: "Khulna", division: "Khulna" },
];

// [customerIndex, status, hoursAgo, courier, shipmentStatus, courierStatus, settlement]
const NEW_ORDERS = [
    [0, "ReadyToShip", 2, null, null, null, null],
    [1, "Shipped", 5, "STEADFAST", "InTransit", "in_transit", null],
    [2, "Hold", 7, "PATHAO", "Hold", "On Hold", null],
    [3, "Returned", 9, "STEADFAST", "PartialDelivered", "partial_delivered", { outcome: "PAID_RETURN", collected: "fee" }],
    [4, "Cancelled", 11, "STEADFAST", "Cancelled", "cancelled", { outcome: "UNPAID_RETURN", collected: 0 }],
    [0, "Delivered", 4, "STEADFAST", "Delivered", "delivered", { outcome: "DELIVERED", collected: "full" }],
];
const HOUR = 60 * 60 * 1000;

/** Moves every seed date forward so the newest seed order is ~1 day old today. */
function rebaseDates(db, now) {
    const stamps = (db.orders || []).map((o) => new Date(o.createdAt || o.orderDate || 0).getTime()).filter(Boolean);
    if (!stamps.length) return;
    const shift = now - DAY - Math.max(...stamps);
    if (shift <= 0) return;
    const move = (v) => (v ? new Date(new Date(v).getTime() + shift).toISOString() : v);
    (db.orders || []).forEach((o) => { o.createdAt = move(o.createdAt); o.updatedAt = move(o.updatedAt); o.orderDate = move(o.orderDate || o.createdAt); });
    (db.transactions || []).forEach((t) => { t.date = move(t.date); });
    (db.customers || []).forEach((c) => { c.createdAt = move(c.createdAt); });
}

const iso = (ms) => new Date(ms).toISOString();
const num = (v) => Number(v || 0);

function makeShipment(order, { courier, status, courierStatus, charge, settlement, at }) {
    const sf = courier !== "PATHAO";
    const code = sf ? `SF${88400000 + order.id}` : `PT-DH-${55000 + order.id}`;
    const ship = {
        id: order.id,
        orderId: order.id,
        courier: sf ? "STEADFAST" : "PATHAO",
        consignmentId: String(sf ? 1200000 + order.id : 9900000 + order.id),
        trackingCode: code,
        invoiceNumber: order.orderNumber,
        recipientName: order.customerName,
        recipientPhone: order.customerPhone,
        recipientAddress: [order.shippingAddress?.address, order.district].filter(Boolean).join(", "),
        codAmount: num(order.grandTotal || order.totalAmount),
        courierStatus,
        status,
        courierCharge: charge,
        isStockRestored: ["Returned", "Cancelled", "PartialDelivered"].includes(status) && Boolean(settlement && settlement.outcome !== "PARTIAL"),
        metadata: settlement ? { settlement } : null,
        createdAt: at,
        updatedAt: at,
    };
    order.courier = sf ? "Steadfast" : "Pathao";
    order.trackingCode = code;
    order.shipment = ship;
    return ship;
}

/** Adds the newer demo data to a fresh seed (runs once per demo database). */
export function enrichDemoSeed(db) {
    if (db.__extrasVersion === 1) return db;
    const now = Date.now();
    db.orders = db.orders || [];
    db.customers = db.customers || [];
    rebaseDates(db, now);
    db.storeSettings = { insideDhakaDeliveryCharge: 80, outsideDhakaDeliveryCharge: 150, ...(db.storeSettings || {}) };

    // ---- customers + orders that show every pipeline stage ----
    const template = db.orders.find((o) => (o.items || o.orderItems || []).length) || db.orders[0];
    const products = (db.products || []).filter((p) => num(p.price) > 0);
    let nextCustomerId = db.customers.reduce((m, c) => Math.max(m, num(c.id)), 0);
    let nextOrderId = db.orders.reduce((m, o) => Math.max(m, num(o.id)), 0);

    const createdCustomers = NEW_CUSTOMERS.map((c) => {
        nextCustomerId += 1;
        const cust = {
            id: nextCustomerId,
            customerCode: `CUST${String(nextCustomerId).padStart(3, "0")}`,
            fullName: c.name,
            email: `${c.name.split(" ")[0].toLowerCase()}@example.com`,
            phone: c.phone,
            status: true,
            createdAt: iso(now - 20 * DAY),
            addresses: [{ id: 100 + nextCustomerId, customerId: nextCustomerId, recipientName: c.name, phoneNumber: c.phone, address: c.address, upazila: c.upazila, district: c.district, division: c.division, city: c.district, country: "Bangladesh", isDefault: true }],
        };
        db.customers.push(cust);
        return { cust, info: c };
    });

    NEW_ORDERS.forEach(([ci, status, hoursAgo, courier, shipStatus, courierStatus, settle], i) => {
        if (!template) return;
        const { cust, info } = createdCustomers[ci];
        const prod = products[(i * 3 + 1) % Math.max(products.length, 1)] || {};
        const price = num(prod.price) || 4500;
        const delivery = info.district === "Dhaka" ? 80 : 120;
        nextOrderId += 1;
        const at = iso(now - hoursAgo * HOUR);
        const item = {
            id: 1000 + nextOrderId,
            orderId: nextOrderId,
            productId: prod.id,
            productName: prod.productName || "Product",
            sku: prod.sku || "",
            quantity: 1,
            price,
            unitPrice: price,
            costPrice: num(prod.costPrice) || Math.round(price * 0.8),
            total: price,
            image: prod.images?.[0] || "",
            product: { id: prod.id, productName: prod.productName, slug: prod.slug, sku: prod.sku, images: prod.images, price: String(price) },
        };
        const order = {
            ...template,
            id: nextOrderId,
            orderNumber: `VG-${1000 + nextOrderId}`,
            customerId: cust.id,
            customerName: cust.fullName,
            customerPhone: cust.phone,
            customerEmail: cust.email,
            customer: { id: cust.id, fullName: cust.fullName, phone: cust.phone, email: cust.email, customerCode: cust.customerCode },
            shippingAddress: { fullName: cust.fullName, recipientName: cust.fullName, phone: cust.phone, phoneNumber: cust.phone, email: cust.email, address: info.address, upazila: info.upazila, city: info.district, district: info.district, division: info.division },
            city: info.district,
            district: info.district,
            division: info.division,
            status,
            paymentStatus: "Unpaid",
            paymentMethod: "Cash on Delivery",
            subtotal: price,
            subTotal: price,
            deliveryCharge: delivery,
            shippingCost: delivery,
            discount: 0,
            totalAmount: price + delivery,
            grandTotal: price + delivery,
            paidAmount: 0,
            orderDate: at,
            createdAt: at,
            updatedAt: at,
            items: [item],
            orderItems: [item],
            courier: "Steadfast",
            trackingCode: "",
            note: "",
        };
        delete order.shipment;
        if (courier) {
            let settlement = null;
            if (settle) {
                const collected = settle.collected === "fee" ? delivery : settle.collected === "full" ? price + delivery : settle.collected;
                settlement = { outcome: settle.outcome, collectedAmount: collected, courierCharge: delivery, needsReview: false, courierStatus, source: "courier", updatedAt: at };
                order.paidAmount = collected;
                order.paymentStatus = collected >= price + delivery ? "Paid" : collected > 0 ? "Partial" : "Unpaid";
            }
            makeShipment(order, { courier, status: shipStatus, courierStatus, charge: settle ? delivery : 0, settlement, at });
        }
        db.orders.unshift(order);
    });

    // ---- shipments for the seed's own courier orders ----
    db.orders.forEach((o) => {
        if (o.shipment) return;
        const charge = num(o.deliveryCharge || o.shippingCost) || 80;
        if (o.status === "Delivered") {
            makeShipment(o, {
                courier: "STEADFAST", status: "Delivered", courierStatus: "delivered", charge,
                settlement: { outcome: "DELIVERED", collectedAmount: num(o.grandTotal || o.totalAmount), courierCharge: charge, needsReview: false, courierStatus: "delivered", source: "courier", updatedAt: o.updatedAt },
                at: o.updatedAt || o.createdAt,
            });
        } else if (o.status === "InCourier") {
            makeShipment(o, { courier: "STEADFAST", status: "InReview", courierStatus: "in_review", charge: 0, settlement: null, at: o.updatedAt || o.createdAt });
        }
    });

    // ---- all default account heads + typical monthly expenses ----
    db.accountHeads = db.accountHeads || [];
    let nextHeadId = db.accountHeads.reduce((m, h) => Math.max(m, num(h.id)), 0);
    const usedCodes = new Set(db.accountHeads.map((h) => h.code));
    DEFAULT_HEADS.forEach(([code, title, type, description, isSystem]) => {
        if (db.accountHeads.some((h) => String(h.title).toLowerCase() === title.toLowerCase())) return;
        let c = code;
        let n = 12;
        while (usedCodes.has(c)) { n += 1; c = `${type === "INCOME" ? "AH-INC-" : "AH-EXP-"}${String(n).padStart(3, "0")}`; }
        usedCodes.add(c);
        nextHeadId += 1;
        db.accountHeads.push({ id: nextHeadId, code: c, title, type, description, status: true, isSystem, createdAt: iso(now - 60 * DAY), updatedAt: iso(now - 60 * DAY), transactionCount: 0, totalAmount: 0 });
    });
    const head = (title) => db.accountHeads.find((h) => h.title === title);
    db.transactions = db.transactions || [];
    let nextTx = db.transactions.reduce((m, t) => Math.max(m, num(t.id)), 0);
    [
        ["Staff Salaries & Allowances", 9500, 3, "Weekly wages: packing & call-center staff"],
        ["Packaging & Supplies", 1800, 4, "Boxes, bubble wrap, tape"],
        ["Utilities (Electricity, Internet)", 1200, 5, "Internet bill"],
        ["Software, Domain & Hosting", 1000, 6, "Hosting & domain"],
    ].forEach(([title, amount, hoursAgo, description]) => {
        const h = head(title);
        if (!h) return;
        nextTx += 1;
        db.transactions.unshift({ id: nextTx, voucherNo: `EXP-DEMO-${nextTx}`, date: iso(now - hoursAgo * HOUR), type: "EXPENSE", amount, description, note: description, paymentMethod: "Cash", headId: h.id, accountHeadId: h.id, accountHead: h, reference: "" });
    });

    db.followUps = [];
    db.followUpsSeeded = false;
    db.__extrasVersion = 1;
    return db;
}

// ---------------------------------------------------------------------------
// Follow-ups (mirrors the server's bucket rules)
// ---------------------------------------------------------------------------
const PAST_CONFIRMATION = ["Processing", "ReadyToShip", "InCourier", "Shipped", "Hold", "ShipLater"];

function bucketFor(order, now) {
    const s = order.status;
    if (s === "Pending") return ["PENDING_CONFIRMATION", "Order Confirmation", "Pending", 0];
    if (s === "Confirmed") return ["CONFIRMED", "Confirmed Order", "Converted", num(order.grandTotal || order.totalAmount)];
    if (s === "Cancelled" || s === "Returned") return ["CANCELLED", "Cancelled Order", "Pending", 0];
    const deliveredAt = new Date(order.shipment?.status === "Delivered" ? order.shipment.updatedAt : order.updatedAt || order.createdAt).getTime();
    if (s === "Delivered" && deliveredAt <= now - 30 * DAY) return ["REPEAT_REFILL", "Repeat Sales", "Pending", 0];
    if (num(order.grandTotal || order.totalAmount) >= 20000 && s !== "Delivered") return ["VIP_HIGH_VALUE", "VIP Follow-up", "Pending", 0];
    return null;
}

function taskFromOrder(order, bucket, followUpType, status, recovered, nowIso) {
    return {
        id: Number(order.id) * 10 + 1,
        taskCode: `FU-${order.id}-${bucket.slice(0, 3)}`,
        bucket,
        followUpType,
        customerId: order.customerId || null,
        customerName: order.customerName || order.shippingAddress?.fullName || "Customer",
        customerPhone: order.customerPhone || order.shippingAddress?.phone || "",
        customerEmail: order.customerEmail || null,
        customerHistoryBadge: num(order.grandTotal) >= 20000 ? "VIP" : "New",
        deliverySuccessRate: 100,
        orderId: order.id,
        orderNumber: order.orderNumber,
        abandonedOrderId: null,
        cartItems: (order.items || order.orderItems || []).map((it) => ({ productId: it.productId, productName: it.productName, quantity: it.quantity, price: num(it.price || it.unitPrice), image: it.image || "" })),
        totalAmount: num(order.grandTotal || order.totalAmount),
        orderDate: order.createdAt,
        assignedAgentId: null,
        assignedAgentName: null,
        status,
        attemptCount: 0,
        maxAttempts: 3,
        nextFollowUpAt: nowIso,
        lastContactedAt: null,
        convertedOrderId: null,
        recoveredRevenue: recovered,
        notes: null,
        createdAt: nowIso,
        updatedAt: nowIso,
        logs: [],
    };
}

function syncFollowUps(db) {
    const now = Date.now();
    const nowIso = iso(now);
    db.followUps = db.followUps || [];
    if (!db.followUpsSeeded) {
        // two abandoned checkouts so the "Failed Order" tab has examples
        const p = (db.products || [])[0] || {};
        [["Tanjila Rahman", "01755123456", 2 * 60 * 60 * 1000], ["Arif Billah", "01866123456", 26 * 60 * 60 * 1000]].forEach(([name, phone, ago], i) => {
            db.followUps.push({
                id: 9000 + i, taskCode: `FU-FL-${9000 + i}`, bucket: "FAILED_ORDER", followUpType: "Abandoned Cart",
                customerId: null, customerName: name, customerPhone: phone, customerEmail: null, customerHistoryBadge: "New", deliverySuccessRate: 100,
                orderId: null, orderNumber: null, abandonedOrderId: 9000 + i,
                cartItems: [{ productId: p.id, productName: p.productName || "Product", quantity: 1, price: num(p.price), image: p.images?.[0] || "" }],
                totalAmount: num(p.price) + 80, orderDate: iso(now - ago), assignedAgentId: null, assignedAgentName: null,
                status: "Pending", attemptCount: 0, maxAttempts: 3, nextFollowUpAt: iso(now - ago + 30 * 60 * 1000), lastContactedAt: null,
                convertedOrderId: null, recoveredRevenue: 0, notes: null, createdAt: iso(now - ago), updatedAt: iso(now - ago), logs: [],
            });
        });
        db.followUpsSeeded = true;
    }
    for (const order of db.orders || []) {
        const existing = db.followUps.find((t) => Number(t.orderId) === Number(order.id));
        if (existing && existing.bucket === "PENDING_CONFIRMATION" && PAST_CONFIRMATION.includes(order.status)) {
            Object.assign(existing, { bucket: "CONFIRMED", followUpType: "Confirmed Order", status: "Converted", recoveredRevenue: num(order.grandTotal), updatedAt: nowIso });
            continue;
        }
        const b = bucketFor(order, now);
        if (!b) continue;
        const [bucket, followUpType, status, recovered] = b;
        if (!existing) {
            db.followUps.push(taskFromOrder(order, bucket, followUpType, status, recovered, nowIso));
        } else if (existing.bucket !== bucket) {
            Object.assign(existing, { bucket, followUpType, updatedAt: nowIso, ...(bucket === "REPEAT_REFILL" ? { status: "Pending", attemptCount: 0, nextFollowUpAt: nowIso } : {}), ...(bucket === "CANCELLED" ? { status: "Pending" } : {}) });
        }
    }
}

function followUpPayload(db) {
    const tasks = [...db.followUps].sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));
    const now = new Date();
    const start = new Date(now); start.setHours(0, 0, 0, 0);
    const end = new Date(now); end.setHours(23, 59, 59, 999);
    const active = tasks.filter((t) => !["Converted", "Archived", "Not Interested"].includes(t.status));
    const count = (b) => tasks.filter((t) => t.bucket === b).length;
    return {
        success: true,
        tasks,
        bucketCounts: { ALL: tasks.length, FAILED_ORDER: count("FAILED_ORDER"), PENDING_CONFIRMATION: count("PENDING_CONFIRMATION"), CONFIRMED: count("CONFIRMED"), CANCELLED: count("CANCELLED"), REPEAT_REFILL: count("REPEAT_REFILL"), VIP_HIGH_VALUE: count("VIP_HIGH_VALUE") },
        kpis: {
            todayScheduled: active.filter((t) => t.nextFollowUpAt && new Date(t.nextFollowUpAt) >= start && new Date(t.nextFollowUpAt) <= end).length,
            overdue: active.filter((t) => t.nextFollowUpAt && new Date(t.nextFollowUpAt) < now).length,
            convertedToday: tasks.filter((t) => t.status === "Converted" && new Date(t.updatedAt) >= start).length,
            recoveredRevenue: tasks.filter((t) => t.status === "Converted").reduce((s, t) => s + num(t.recoveredRevenue), 0),
            totalActive: active.length,
            dueSoonCount: 0,
        },
    };
}

const WITH_COURIER = (o) => o?.shipment && !["Cancelled", "Returned"].includes(o.shipment.status);

// ---------------------------------------------------------------------------
// Profit & Loss with real courier charges and paid / unpaid returns
// ---------------------------------------------------------------------------
function inRange(dateStr, searchParams) {
    const period = searchParams.get("period");
    const d = new Date(dateStr || 0);
    const now = new Date();
    let from = null;
    let to = null;
    const sd = searchParams.get("startDate");
    const ed = searchParams.get("endDate");
    if (sd || ed) {
        from = sd ? new Date(sd) : null;
        to = ed ? new Date(new Date(ed).setHours(23, 59, 59, 999)) : null;
    } else if (period === "today") { from = new Date(now.setHours(0, 0, 0, 0)); }
    else if (period === "yesterday") { const y = new Date(); y.setDate(y.getDate() - 1); from = new Date(y.setHours(0, 0, 0, 0)); to = new Date(new Date(from).setHours(23, 59, 59, 999)); }
    else if (period === "last_7_days" || period === "7days") { from = new Date(Date.now() - 7 * DAY); }
    else if (period === "this_month") { from = new Date(now.getFullYear(), now.getMonth(), 1); }
    else if (period === "last_month") { from = new Date(now.getFullYear(), now.getMonth() - 1, 1); to = new Date(now.getFullYear(), now.getMonth(), 0, 23, 59, 59, 999); }
    else if (period === "this_year") { from = new Date(now.getFullYear(), 0, 1); }
    else if (period === "last_year") { from = new Date(now.getFullYear() - 1, 0, 1); to = new Date(now.getFullYear() - 1, 11, 31, 23, 59, 59, 999); }
    if (from && d < from) return false;
    if (to && d > to) return false;
    return true;
}

function profitAndLoss(db, searchParams) {
    const orders = (db.orders || []).filter((o) => inRange(o.createdAt || o.orderDate, searchParams));
    const settlementOf = (o) => o.shipment?.metadata?.settlement || null;
    let totalSales = 0, gross = 0, discounts = 0, shipCollected = 0, cogs = 0, shipCost = 0, partialShortfall = 0, actualCount = 0;
    let paidReturnCount = 0, unpaidReturnCount = 0, returnFees = 0, returnCourierCost = 0;

    orders.forEach((o) => {
        if (o.status === "Delivered") {
            let sale = num(o.grandTotal || o.totalAmount);
            const st = settlementOf(o);
            if (st && ["PARTIAL", "DELIVERED"].includes(st.outcome) && st.collectedAmount != null && num(st.collectedAmount) < sale) {
                partialShortfall += sale - num(st.collectedAmount);
                sale = num(st.collectedAmount);
            }
            totalSales += sale;
            gross += num(o.subtotal || o.subTotal || o.totalAmount);
            discounts += num(o.discount);
            shipCollected += num(o.shippingCost || o.deliveryCharge);
            (o.items || o.orderItems || []).forEach((it) => { cogs += (num(it.costPrice) || num(it.price) * 0.65) * num(it.quantity || 1); });
            const actual = num(o.shipment?.courierCharge);
            if (actual > 0) actualCount += 1;
            shipCost += actual > 0 ? actual : num(o.shippingCost || o.deliveryCharge);
        } else if ((o.status === "Returned" || o.status === "Cancelled") && o.shipment) {
            const st = settlementOf(o);
            const charge = num(o.shipment.courierCharge);
            returnCourierCost += charge > 0 ? charge : num(o.shippingCost || o.deliveryCharge);
            if (st?.outcome === "PAID_RETURN") { paidReturnCount += 1; returnFees += num(st.collectedAmount); }
            else unpaidReturnCount += 1;
        }
    });

    const txs = (db.transactions || []).filter((t) => inRange(t.date, searchParams));
    const otherIncome = txs.filter((t) => t.type === "INCOME" && !/order .* payment/i.test(t.description || "")).reduce((s, t) => s + num(t.amount), 0);
    const byHead = {};
    let recorded = 0;
    txs.filter((t) => t.type === "EXPENSE").forEach((t) => {
        const h = t.accountHead?.title || "General Expenses";
        byHead[h] = (byHead[h] || 0) + num(t.amount);
        recorded += num(t.amount);
    });
    const totalRevenue = totalSales + returnFees + otherIncome;
    const grossProfit = totalSales + returnFees - cogs - shipCost - returnCourierCost;
    const base = totalSales + returnFees;
    const netProfit = grossProfit + otherIncome - recorded;
    const r2 = (v) => Math.round(v * 100) / 100;
    const contact = db.contact || {};
    return {
        success: true,
        data: {
            period: { startDate: searchParams.get("startDate"), endDate: searchParams.get("endDate") },
            companyInfo: { name: db.storeSettings?.siteTitle || "VoltGear BD", address: contact.address || "Dhaka, Bangladesh", phone: contact.phone_number || contact.phone || "", email: contact.primary_email || contact.email || "" },
            revenue: { totalSales: r2(totalSales), grossProductSales: r2(gross), discountsAndPromos: r2(discounts), netProductSales: r2(gross - discounts), shippingIncome: r2(shipCollected), returnDeliveryFees: r2(returnFees), partialDeliveryShortfall: r2(partialShortfall), otherIncome: r2(otherIncome), totalRevenue: r2(totalRevenue) },
            shippingCost: { totalShippingCost: r2(shipCost), orderCount: orders.filter((o) => o.status === "Delivered").length, actualChargeCount: actualCount, returnCourierCost: r2(returnCourierCost) },
            cogs: { costOfGoodsSold: r2(cogs), itemsSoldOrderCount: orders.filter((o) => o.status === "Delivered").length },
            grossProfit: { amount: r2(grossProfit), marginPercent: base > 0 ? r2((grossProfit / base) * 100) : 0 },
            operatingExpenses: { breakdown: Object.entries(byHead).map(([head, amount]) => ({ head, amount: r2(amount) })), accountHeadExpenses: r2(recorded), shippingCost: r2(shipCost), returnCourierCost: r2(returnCourierCost), total: r2(recorded + shipCost + returnCourierCost) },
            returnsAndLosses: { directRefunds: 0, returnCount: 0, paidReturnCount, unpaidReturnCount, returnDeliveryFees: r2(returnFees), returnCourierCost: r2(returnCourierCost) },
            netProfit: { amount: r2(netProfit), marginPercent: totalRevenue > 0 ? r2((netProfit / totalRevenue) * 100) : 0 },
        },
    };
}

// ---------------------------------------------------------------------------
// Router: returns a response, or undefined to fall through to demoApi.js
// ---------------------------------------------------------------------------
export function handleDemoExtras({ pathname, method, body, searchParams, db, save }) {
    // ---- follow-ups ----
    if (pathname === "/api/follow-ups" && method === "GET") {
        syncFollowUps(db);
        save(db);
        return followUpPayload(db);
    }
    if (pathname === "/api/follow-ups/sync") {
        syncFollowUps(db);
        save(db);
        return { success: true, message: "Follow-up queue synced", data: { createdCount: 0 } };
    }
    const fu = pathname.match(/^\/api\/follow-ups\/(\d+)\/(claim|log|convert|cancel)$/);
    if (fu) {
        syncFollowUps(db);
        const task = db.followUps.find((t) => Number(t.id) === Number(fu[1]));
        if (!task) return { success: false, __status: 409, message: "Follow-up task not found" };
        const nowIso = new Date().toISOString();
        const agent = body.agentName || task.assignedAgentName || "EkhoneIT Admin";
        const order = db.orders.find((o) => Number(o.id) === Number(task.orderId));
        if (fu[2] === "claim") {
            task.assignedAgentName = task.assignedAgentName || agent;
            task.assignedAgentId = task.assignedAgentId || "demo-admin-1";
        } else if (fu[2] === "log") {
            const d = body.disposition || "";
            task.attemptCount = num(task.attemptCount) + 1;
            task.status = d === "Confirmed" ? "Converted" : d === "Not Interested" ? "Archived" : d === "No Answer" || d === "Switched Off" ? (task.attemptCount >= task.maxAttempts ? "Archived" : "No Answer") : "Call Back Later";
            task.lastContactedAt = nowIso;
            if (body.nextFollowUpAt) task.nextFollowUpAt = body.nextFollowUpAt;
            if (body.note) task.notes = body.note;
            task.logs = [{ id: Date.now(), disposition: d, note: body.note || "", agentName: agent, createdAt: nowIso }, ...(task.logs || [])];
        } else if (fu[2] === "convert") {
            if (order && WITH_COURIER(order)) return { success: false, __status: 409, message: "This order is already with the courier." };
            if (order) { order.status = "Confirmed"; order.updatedAt = nowIso; }
            Object.assign(task, { bucket: "CONFIRMED", followUpType: "Confirmed Order", status: "Converted", recoveredRevenue: num(order?.grandTotal || task.totalAmount), convertedOrderId: task.orderId });
        } else if (fu[2] === "cancel") {
            if (order && WITH_COURIER(order)) return { success: false, __status: 409, message: "This order is already with the courier." };
            if (order) { order.status = "Cancelled"; order.updatedAt = nowIso; }
            Object.assign(task, { bucket: "CANCELLED", followUpType: "Cancelled Order", status: "Archived" });
        }
        task.updatedAt = nowIso;
        save(db);
        return { success: true, task, orderId: task.orderId, data: task };
    }

    // ---- courier dispatch (packaging -> Steadfast / Pathao) ----
    if (pathname === "/api/shipments/create" && method === "POST") {
        const order = db.orders.find((o) => Number(o.id) === Number(body.orderId));
        if (!order) return { success: false, __status: 409, message: "Order not found" };
        if (WITH_COURIER(order)) return { success: false, __status: 409, message: "Order already submitted to a courier" };
        const at = new Date().toISOString();
        const ship = makeShipment(order, { courier: body.courier === "PATHAO" ? "PATHAO" : "STEADFAST", status: "InReview", courierStatus: "in_review", charge: 0, settlement: null, at });
        if (body.codAmountOverride != null) ship.codAmount = num(body.codAmountOverride);
        order.status = "InCourier";
        order.updatedAt = at;
        save(db);
        return { success: true, message: "Shipment created", data: ship };
    }

    // ---- courier settlement (what the courier actually paid) ----
    const st = pathname.match(/^\/api\/shipments\/settlement\/(\d+)$/);
    if (st && method === "POST") {
        const order = db.orders.find((o) => Number(o.shipment?.id) === Number(st[1]));
        if (!order) return { success: false, __status: 409, message: "Shipment not found" };
        const outcome = body.outcome;
        const ship = order.shipment;
        const grand = num(order.grandTotal || order.totalAmount);
        const fallback = outcome === "PAID_RETURN" ? num(order.shippingCost || order.deliveryCharge) : outcome === "UNPAID_RETURN" ? 0 : grand;
        const collected = body.collectedAmount == null ? fallback : num(body.collectedAmount);
        if (body.courierCharge != null) ship.courierCharge = num(body.courierCharge);
        ship.metadata = { ...(ship.metadata || {}), settlement: { outcome, collectedAmount: collected, courierCharge: num(ship.courierCharge) || null, needsReview: false, courierStatus: ship.courierStatus, source: "manual", updatedAt: new Date().toISOString() } };
        if (outcome === "PAID_RETURN" || outcome === "UNPAID_RETURN") {
            if (!(order.status === "Cancelled" && outcome === "UNPAID_RETURN")) order.status = "Returned";
            order.paidAmount = collected;
            order.paymentStatus = collected > 0 ? "Partial" : "Unpaid";
            ship.isStockRestored = true;
        } else {
            order.status = "Delivered";
            order.paidAmount = collected;
            order.paymentStatus = collected >= grand ? "Paid" : "Partial";
        }
        order.updatedAt = new Date().toISOString();
        save(db);
        return { success: true, message: "Courier settlement saved", data: { shipment: ship } };
    }

    // ---- accounting ----
    if (pathname === "/api/accounting/reports/profit-and-loss") return profitAndLoss(db, searchParams);
    if (pathname === "/api/accounting/heads/seed-defaults") return { success: true, message: "Default account heads initialized (0 new heads created)", data: { createdCount: 0 } };

    // ---- customers: addresses + pagination the page expects ----
    if (pathname === "/api/customer" && method === "GET") {
        const q = (searchParams.get("search") || "").toLowerCase();
        let list = (db.customers || []).map((c) => ({ ...c, customerAddresses: c.customerAddresses || c.addresses || [], onlineOrders: (db.orders || []).filter((o) => Number(o.customerId) === Number(c.id)) }));
        if (q) list = list.filter((c) => [c.fullName, c.phone, c.email, c.customerCode].some((v) => String(v || "").toLowerCase().includes(q)));
        const limit = Number(searchParams.get("limit")) || 20;
        const page = Number(searchParams.get("page")) || 1;
        return { customers: list.slice((page - 1) * limit, page * limit), pagination: { currentPage: page, limit, totalItems: list.length, totalPages: Math.max(1, Math.ceil(list.length / limit)) } };
    }

    // ---- upsell: add products to an order (same rules as the real server) ----
    const addItems = pathname.match(/^\/api\/order\/(\d+)\/add-items$/);
    if (addItems && method === "POST") {
        const order = db.orders.find((o) => String(o.id) === addItems[1]);
        if (!order) return { success: false, __status: 404, message: "Order not found" };
        const allowed = ["Pending", "Confirmed", "Processing", "ReadyToShip", "Hold", "ShipLater", "PreOrder"];
        if (WITH_COURIER(order) || !allowed.includes(order.status)) {
            return { success: false, __status: 409, message: "Products can only be added before the parcel is submitted to the courier." };
        }
        const items = Array.isArray(body.items) ? body.items : [];
        if (!items.length) return { success: false, __status: 400, message: "Add at least one product" };
        const lines = [];
        for (const it of items) {
            const product = (db.products || []).find((p) => Number(p.id) === Number(it.productId));
            const qty = parseInt(it.quantity);
            if (!product || !(qty >= 1)) return { success: false, __status: 400, message: "Each product needs a valid quantity (1 or more)" };
            const variant = it.productVariantId ? (product.productVariants || []).find((v) => Number(v.id) === Number(it.productVariantId)) : null;
            const unitPrice = it.unitPrice != null && it.unitPrice !== "" ? num(it.unitPrice) : num(variant?.price ?? product.price);
            lines.push({ product, variant, qty, unitPrice, total: Math.round(unitPrice * qty * 100) / 100 });
        }
        const added = lines.reduce((s, l) => s + l.total, 0);
        const oldShip = num(order.shippingCost ?? order.deliveryCharge);
        const newShip = body.shippingCost != null && body.shippingCost !== "" ? num(body.shippingCost) : oldShip;
        order.orderItems = order.orderItems || order.items || [];
        for (const l of lines) {
            if (l.variant) l.variant.quantity = num(l.variant.quantity) - l.qty;
            else l.product.quantity = num(l.product.quantity) - l.qty;
            order.orderItems.push({
                id: Date.now() + Math.floor(Math.random() * 1000),
                orderId: order.id,
                productId: l.product.id,
                productVariantId: l.variant?.id || null,
                productName: l.product.productName,
                sku: l.variant?.sku || l.product.sku,
                quantity: l.qty,
                unitPrice: l.unitPrice,
                price: l.unitPrice,
                lineTotal: l.total,
                total: l.total,
                image: Array.isArray(l.product.images) ? l.product.images[0] : null,
                product: { id: l.product.id, productName: l.product.productName, slug: l.product.slug, sku: l.product.sku, images: l.product.images, price: l.product.price },
                productVariant: l.variant || null,
            });
        }
        order.items = order.orderItems;
        order.totalAmount = num(order.totalAmount) + added;
        order.subtotal = order.subTotal = num(order.subtotal ?? order.subTotal) + added;
        order.shippingCost = order.deliveryCharge = newShip;
        order.grandTotal = num(order.grandTotal || order.totalAmount) + added + (newShip - oldShip);
        order.dueAmount = Math.max(0, order.grandTotal - num(order.paidAmount));
        const agent = "EkhoneIT Admin";
        const noteLine = `[Upsell by ${agent}] +৳${added}: ${lines.map((l) => `${l.product.productName} × ${l.qty}`).join(", ")}`;
        order.note = order.note ? `${order.note}\n${noteLine}` : noteLine;
        order.updatedAt = new Date().toISOString();
        for (const task of (db.followUps || []).filter((t) => Number(t.orderId) === Number(order.id))) {
            task.totalAmount = order.grandTotal;
            task.cartItems = [...(task.cartItems || []), ...lines.map((l) => ({ productId: l.product.id, productName: l.product.productName, quantity: l.qty, price: l.unitPrice, upsell: true }))];
            task.logs = [{ id: Date.now(), disposition: "Upsell Added", note: noteLine, agentName: agent, createdAt: order.updatedAt }, ...(task.logs || [])];
        }
        save(db);
        return { success: true, message: `Added ${lines.length} product${lines.length > 1 ? "s" : ""} to the order`, data: order };
    }

    // ---- orders: courier lock like the real server ----
    const ord = pathname.match(/^\/api\/order\/(\d+)$/);
    if (ord && (method === "PATCH" || method === "PUT") && body && body.status) {
        const order = db.orders.find((o) => String(o.id) === ord[1]);
        if (order && ["InCourier", "Shipped"].includes(body.status) && body.status !== order.status) {
            return { success: false, __status: 409, message: "Courier statuses update automatically from the courier." };
        }
        if (order && WITH_COURIER(order) && body.status !== order.status) {
            return { success: false, __status: 409, message: "This parcel is with the courier. Its status updates automatically." };
        }
    }
    return undefined;
}
