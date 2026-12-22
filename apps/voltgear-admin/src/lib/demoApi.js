import demoSeed from "./demoSeed.json";
import { enrichDemoSeed, handleDemoExtras } from "./demoExtras";
import { handleDemoInventory } from "./demoInventory";
import { handleDemoGlowFeatures } from "./demoGlowFeatures";

// v4: packaging / courier pipeline / returns / follow-ups / full account heads
export const DEMO_STORAGE_KEY = "voltgear_demo_db_v4";

export function isDemoMode() {
  return (
    process.env.NEXT_PUBLIC_DEMO_MODE === "true" ||
    process.env.NEXT_PUBLIC_API_URL === "demo"
  );
}

function cloneSeed() {
  return enrichDemoSeed(JSON.parse(JSON.stringify(demoSeed)));
}

export function getDemoDb() {
  if (typeof window === "undefined") {
    return cloneSeed();
  }
  try {
    const raw = window.localStorage.getItem(DEMO_STORAGE_KEY);
    if (!raw) {
      const fresh = cloneSeed();
      window.localStorage.setItem(DEMO_STORAGE_KEY, JSON.stringify(fresh));
      return fresh;
    }
    return JSON.parse(raw);
  } catch {
    return cloneSeed();
  }
}

export function saveDemoDb(db) {
  if (typeof window !== "undefined") {
    try {
      window.localStorage.setItem(DEMO_STORAGE_KEY, JSON.stringify(db));
    } catch (e) {
      console.warn("Demo localStorage write failed:", e);
    }
  }
}

export function resetDemoDatabase() {
  const fresh = cloneSeed();
  saveDemoDb(fresh);
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event("demo-db-reset"));
  }
  return fresh;
}

// Valid JWT with configurable expiry (default 30 minutes for admin session)
function makeDemoJwt(payload, expiresInSeconds = 30 * 60) {
  const encode = (obj) => {
    const str = JSON.stringify(obj);
    if (typeof window === "undefined") {
      return Buffer.from(str).toString("base64url");
    }
    return btoa(unescape(encodeURIComponent(str)))
      .replace(/\+/g, "-")
      .replace(/\//g, "_")
      .replace(/=+$/, "");
  };
  return `${encode({ alg: "HS256", typ: "JWT" })}.${encode({
    ...payload,
    exp: Math.floor(Date.now() / 1000) + expiresInSeconds,
  })}.demo-signature`;
}

function nextId(arr = []) {
  return arr.reduce((m, item) => Math.max(m, Number(item?.id) || 0), 0) + 1;
}

function parseBody(body) {
  if (!body) return {};
  if (typeof body === "string") {
    try {
      return JSON.parse(body);
    } catch {
      return {};
    }
  }
  return body;
}

function enrichProduct(db, p) {
  const sub =
    db.subCategories.find((s) => Number(s.id) === Number(p.subCategoryId)) ||
    p.subCategory ||
    null;
  const cat = sub
    ? db.categories.find((c) => Number(c.id) === Number(sub.categoryId)) ||
      sub.category
    : null;
  const mainCat = cat
    ? db.mainCategories.find((mc) => Number(mc.id) === Number(cat.mainCategoryId)) ||
      cat.mainCategory
    : null;
  const brand =
    db.brands.find((b) => Number(b.id) === Number(p.brandId)) || p.brand || null;
  const unit =
    db.units.find((u) => Number(u.id) === Number(p.unitId)) || p.unit || null;
  const warranty =
    db.warranties.find((w) => Number(w.id) === Number(p.warrantyId)) ||
    p.warranty ||
    null;
  const variantAttr =
    db.variantAttributes.find(
      (v) => Number(v.id) === Number(p.variantAttributesId)
    ) ||
    p.VariantAttributes ||
    null;

  return {
    ...p,
    subCategory: sub
      ? {
          ...sub,
          category: cat ? { ...cat, mainCategory: mainCat || null } : null,
        }
      : null,
    brand,
    unit,
    warranty,
    VariantAttributes: variantAttr,
  };
}

function computeDashboardSummary(db) {
  const orders = db.orders || [];
  const products = db.products || [];
  const customers = db.customers || [];

  const validOrders = orders.filter(
    (o) => !["Cancelled", "Trash", "Fake"].includes(o.status)
  );
  const totalRevenue = validOrders.reduce(
    (sum, o) => sum + Number(o.totalAmount || 0),
    0
  );
  const totalOrders = orders.length;
  const avgOrderValue =
    validOrders.length > 0 ? Math.round(totalRevenue / validOrders.length) : 0;

  const statusKeys = [
    "Pending",
    "Confirmed",
    "Processing",
    "ReadyToShip",
    "InCourier",
    "ShipLater",
    "Hold",
    "Returned",
    "PreOrder",
    "Shipped",
    "Delivered",
    "Cancelled",
    "Missing",
    "Lost",
    "Fake",
    "Trash",
  ];
  const orderStatusCounts = {};
  for (const k of statusKeys) orderStatusCounts[k] = 0;
  for (const o of orders) {
    if (orderStatusCounts[o.status] !== undefined) {
      orderStatusCounts[o.status] += 1;
    }
  }

  const months = [
    "Dec",
    "Jan",
    "Feb",
    "Mar",
    "Apr",
    "May",
    "Jun",
    "Jul",
    "Aug",
    "Sep",
    "Oct",
    "Nov",
  ];
  const monthlyOrderStatus = months.map((m) => {
    const row = { month: m };
    for (const k of statusKeys) row[k] = 0;
    return row;
  });

  const monthNames = [
    "Jan",
    "Feb",
    "Mar",
    "Apr",
    "May",
    "Jun",
    "Jul",
    "Aug",
    "Sep",
    "Oct",
    "Nov",
    "Dec",
  ];
  for (const o of orders) {
    const d = new Date(o.createdAt || Date.now());
    const mName = monthNames[d.getMonth()];
    const row = monthlyOrderStatus.find((r) => r.month === mName);
    if (row && row[o.status] !== undefined) {
      row[o.status] += 1;
    }
  }

  const salesMap = {};
  for (const o of validOrders) {
    for (const item of o.items || o.orderItems || []) {
      const pid = item.productId;
      if (!salesMap[pid]) {
        salesMap[pid] = {
          id: pid,
          productName: item.productName,
          price: item.price,
          image: item.image,
          totalSold: 0,
          revenue: 0,
        };
      }
      salesMap[pid].totalSold += Number(item.quantity || 1);
      salesMap[pid].revenue += Number(item.total || item.price || 0);
    }
  }

  const courierStats = (name) => {
    const list = orders.filter(
      (o) => (o.courier || "").toLowerCase() === name.toLowerCase()
    );
    const delivered = list.filter((o) => o.status === "Delivered");
    const returned = list.filter((o) => o.status === "Returned");
    const inTransit = list.filter((o) =>
      ["InCourier", "Shipped"].includes(o.status)
    );
    const totalCod = list.reduce((s, o) => s + Number(o.totalAmount || 0), 0);
    const collectedCod = delivered.reduce(
      (s, o) => s + Number(o.totalAmount || 0),
      0
    );
    return {
      total: list.length,
      inTransit: inTransit.length,
      delivered: delivered.length,
      returned: returned.length,
      totalCod,
      collectedCod,
      pendingCod: Math.max(0, totalCod - collectedCod),
    };
  };

  const steadfast = courierStats("Steadfast");
  const pathao = courierStats("Pathao");
  const totalCourier = steadfast.total + pathao.total;
  const totalCodAll = steadfast.totalCod + pathao.totalCod;
  const collectedCodAll = steadfast.collectedCod + pathao.collectedCod;

  return {
    summary: {
      totalRevenue,
      totalOrders,
      totalProducts: products.length,
      totalCustomers: customers.length,
      totalBundles: (db.bundles || []).length,
      activeCustomers: customers.filter((c) => c.status !== false).length,
      avgOrderValue,
      conversionRate: 4.2,
      orderGrowth: "+18%",
      revenueGrowth: "+24%",
    },
    charts: { monthlyOrderStatus },
    recentOrders: [...orders]
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .slice(0, 8)
      .map((o) => ({
        id: o.orderNumber || `#ORD-${o.id}`,
        customer: o.customerName || o.customer?.fullName || "Guest Customer",
        product: o.items?.[0]?.productName || "Gadget Order",
        amount: Number(o.totalAmount || o.grandTotal || 0),
        status: o.status || "Pending",
        date: new Date(o.createdAt || Date.now()).toLocaleDateString("en-US", {
          month: "short",
          day: "numeric",
        }),
      })),
    topProducts: Object.values(salesMap)
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 5)
      .map((tp) => ({
        id: tp.id,
        name: tp.productName || "VoltGear Product",
        thumbnail: tp.image || "",
        sales: tp.totalSold || 0,
        revenue: tp.revenue || 0,
      })),
    orderStatusCounts,
    courierSummary: {
      overall: {
        totalShipments: totalCourier,
        inTransit: steadfast.inTransit + pathao.inTransit,
        delivered: steadfast.delivered + pathao.delivered,
        returned: steadfast.returned + pathao.returned,
        totalCod: totalCodAll,
        collectedCod: collectedCodAll,
        pendingCod: Math.max(0, totalCodAll - collectedCodAll),
        collectionRate:
          totalCodAll > 0
            ? Math.round((collectedCodAll / totalCodAll) * 100)
            : 0,
      },
      steadfast,
      pathao,
    },
  };
}

function computeAccountingKpis(db) {
  const orders = db.orders || [];
  const txs = db.transactions || [];
  const validOrders = orders.filter(
    (o) => !["Cancelled", "Trash", "Fake"].includes(o.status)
  );
  const totalSales = validOrders.reduce(
    (s, o) => s + Number(o.totalAmount || 0),
    0
  );
  const totalCollection = validOrders.reduce(
    (s, o) => s + Number(o.paidAmount || 0),
    0
  );
  const shippingCost = validOrders.reduce(
    (s, o) => s + Number(o.deliveryCharge || 0),
    0
  );
  const cogs = validOrders.reduce(
    (s, o) =>
      s +
      (o.items || []).reduce(
        (isum, i) => isum + Number(i.costPrice || i.price * 0.8) * Number(i.quantity || 1),
        0
      ),
    0
  );
  const operatingExpensesOnly = txs
    .filter((t) => t.type === "EXPENSE")
    .reduce((s, t) => s + Number(t.amount || 0), 0);
  const otherIncome = txs
    .filter((t) => t.type === "INCOME" && !t.reference?.startsWith("VG-"))
    .reduce((s, t) => s + Number(t.amount || 0), 0);
  const grossProfit = Math.max(0, totalSales - cogs);
  const totalExpenses = operatingExpensesOnly + shippingCost;
  const netProfit = grossProfit - operatingExpensesOnly;

  return {
    success: true,
    message: "Dashboard KPIs retrieved successfully",
    data: {
      kpis: {
        totalSales,
        totalCollection,
        otherIncome,
        totalRevenue: totalSales + otherIncome,
        shippingCost,
        totalExpenses,
        totalExpense: totalExpenses,
        operatingExpensesOnly,
        grossProfit,
        grossProfitMargin:
          totalSales > 0 ? Number(((grossProfit / totalSales) * 100).toFixed(1)) : 0,
        netProfit,
        netProfitMargin:
          totalSales > 0 ? Number(((netProfit / totalSales) * 100).toFixed(1)) : 0,
        totalDue: Math.max(0, totalSales - totalCollection),
        cogs,
        returns: {
          count: orders.filter((o) => o.status === "Returned").length,
          totalValue: 0,
          directRefunds: 0,
        },
        courierCharges: shippingCost,
        totalOrders: validOrders.length,
      },
      recentTransactions: [...txs].reverse().slice(0, 10),
      filterApplied: { startDate: null, endDate: null, status: "all" },
    },
  };
}

export async function handleDemoApi(rawUrl, options = {}) {
  const method = (options.method || "GET").toUpperCase();
  const body = parseBody(options.body);

  let pathname = rawUrl;
  let searchParams = new URLSearchParams();
  try {
    const parsed = new URL(
      rawUrl.startsWith("http") ? rawUrl : `http://demo.local${rawUrl.startsWith("/") ? "" : "/"}${rawUrl}`
    );
    pathname = parsed.pathname;
    searchParams = parsed.searchParams;
  } catch {}
  // "/undefined/api/x" (no API URL configured on the demo host) -> "/api/x"
  const apiAt = pathname.indexOf("/api/");
  if (apiAt > 0) pathname = pathname.slice(apiAt);

  const db = getDemoDb();

  const gfRes = handleDemoGlowFeatures({ pathname, method, body, searchParams, db, save: saveDemoDb });
  if (gfRes !== undefined) return gfRes;

  const invRes = handleDemoInventory({ pathname, method, body, searchParams, db, save: saveDemoDb });
  if (invRes !== undefined) return invRes;

  const extra = handleDemoExtras({ pathname, method, body, searchParams, db, save: saveDemoDb });
  if (extra !== undefined) return extra;

  if (pathname === "/api/admin-auth/login" && method === "POST") {
    const email = body.email || "admin@ekhoneit.com";
    const user = {
      id: "demo-admin-1",
      email,
      name: "EkhoneIT Admin",
      status: "ACTIVE",
      role: { id: db.roles?.[0]?.id || "system_admin", name: "system_admin" },
      permissions: (db.permissions || []).map((p) => p.slug || p.name || p),
    };
    const token = makeDemoJwt({ sub: user.id, email: user.email, role: "system_admin" }, 30 * 60);
    return {
      success: true,
      message: "Demo admin login successful",
      data: {
        session: { access_token: token, refresh_token: "demo-refresh-token" },
        user,
      },
    };
  }
  if (pathname === "/api/admin-auth/refresh-token" && method === "POST") {
    const token = makeDemoJwt({ sub: "demo-admin-1", email: "admin@ekhoneit.com", role: "system_admin" }, 30 * 60);
    return {
      success: true,
      data: {
        session: { access_token: token, refresh_token: "demo-refresh-token" },
      },
    };
  }
  if (pathname === "/api/admin-auth/me") {
    const adminUser = {
      id: "demo-admin-1",
      email: "admin@ekhoneit.com",
      name: "EkhoneIT Admin",
      status: "ACTIVE",
      role: { id: db.roles?.[0]?.id || "system_admin", name: "system_admin" },
      permissions: (db.permissions || []).map((p) => p.slug || p.name || p),
    };
    return {
      success: true,
      data: {
        user: adminUser,
        ...adminUser,
      },
    };
  }
  if (pathname.startsWith("/api/admin-auth/")) {
    return { success: true, message: "OK", data: {} };
  }

  if ((pathname === "/api/auth/login" || pathname === "/api/auth/signup" || pathname === "/api/auth/verify-otp") && method === "POST") {
    const cust =
      db.customers.find(
        (c) =>
          (body.email && c.email === body.email) ||
          (body.phone && c.phone === body.phone)
      ) || db.customers[0];
    const user = {
      id: String(cust.id),
      customerId: cust.id,
      email: body.email || cust.email,
      phone: body.phone || cust.phone,
      fullName: body.fullName || cust.fullName,
      name: body.fullName || cust.fullName,
      role: "customer",
    };
    const token = makeDemoJwt({ sub: user.id, email: user.email, role: "customer" });
    return {
      success: true,
      message: "Demo customer auth successful",
      data: {
        session: { access_token: token, refresh_token: "demo-refresh-token" },
        user,
      },
    };
  }
  if (pathname === "/api/auth/me") {
    const c = db.customers[0];
    return { success: true, data: { id: String(c.id), email: c.email, fullName: c.fullName, phone: c.phone, role: "customer" } };
  }
  if (pathname.startsWith("/api/auth/")) {
    return { success: true, message: "OK", data: {} };
  }

  if (pathname === "/api/store-settings") {
    if (method === "GET") return { success: true, message: "OK", data: db.storeSettings };
    db.storeSettings = { ...db.storeSettings, ...body };
    saveDemoDb(db);
    return { success: true, message: "Store settings updated", data: db.storeSettings };
  }
  if (pathname.startsWith("/api/contact")) {
    if (method === "GET") return { success: true, message: "OK", data: db.contact };
    db.contact = { ...db.contact, ...body };
    saveDemoDb(db);
    return { success: true, message: "Contact updated", data: db.contact };
  }

  if (pathname === "/api/product/grouped") {
    const grouped = {};
    for (const p of db.products) {
      const ep = enrichProduct(db, p);
      const catName = ep.subCategory?.category?.name || "Gadgets";
      if (!grouped[catName]) grouped[catName] = [];
      grouped[catName].push(ep);
    }
    return grouped;
  }
  if (pathname === "/api/product/new") {
    return db.products.slice(0, 8).map((p) => enrichProduct(db, p));
  }
  if (pathname === "/api/product" || pathname === "/api/products") {
    if (method === "GET") {
      let list = db.products.map((p) => enrichProduct(db, p));
      const search = (searchParams.get("search") || "").toLowerCase();
      const cat = (searchParams.get("category") || "").toLowerCase();
      const subCat = (searchParams.get("subCategory") || "").toLowerCase();
      const brand = (searchParams.get("brand") || "").toLowerCase();

      if (search) {
        list = list.filter(
          (p) =>
            p.productName?.toLowerCase().includes(search) ||
            p.sku?.toLowerCase().includes(search) ||
            p.subCategory?.category?.name?.toLowerCase().includes(search)
        );
      }
      if (cat) {
        list = list.filter(
          (p) => p.subCategory?.category?.name?.toLowerCase() === cat
        );
      }
      if (subCat) {
        list = list.filter(
          (p) => p.subCategory?.name?.toLowerCase() === subCat
        );
      }
      if (brand) {
        list = list.filter((p) => p.brand?.name?.toLowerCase() === brand);
      }
      return {
        products: list,
        pagination: { total: list.length, page: 1, limit: 100, totalPages: 1 },
      };
    }
    if (method === "POST") {
      const id = nextId(db.products);
      const slug =
        body.slug ||
        `${(body.productName || "product")
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-")}-${id}`;
      const newProd = enrichProduct(db, {
        id,
        slug,
        sku: body.sku || `VG-${100 + id}`,
        productName: body.productName || "New Gadget",
        sellingType: body.sellingType || "Retail",
        subCategoryId: Number(body.subCategoryId) || db.subCategories[0]?.id,
        brandId: Number(body.brandId) || db.brands[0]?.id,
        unitId: Number(body.unitId) || db.units[0]?.id,
        warrantyId: Number(body.warrantyId) || db.warranties[0]?.id,
        price: String(body.price || 0),
        regularPrice: String(body.regularPrice || body.price || 0),
        costPrice: String(body.costPrice || 0),
        quantity: Number(body.quantity || 10),
        stockStatus: body.stockStatus || "IN_STOCK",
        images: Array.isArray(body.images) && body.images.length
          ? body.images
          : [db.products[0]?.images?.[0] || "/voltgear-logo.svg"],
        description: body.description || "",
        status: body.status !== false,
        visibility: body.visibility || "public",
        insideDhakaDeliveryCharge: String(body.insideDhakaDeliveryCharge || 80),
        outsideDhakaDeliveryCharge: String(body.outsideDhakaDeliveryCharge || 150),
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        ...body,
        id,
        slug,
      });
      db.products.unshift(newProd);
      saveDemoDb(db);
      return { success: true, message: "Product created", product: newProd, data: newProd };
    }
  }
  if (pathname.startsWith("/api/product/id/")) {
    const id = Number(pathname.split("/").pop());
    const found = db.products.find((p) => Number(p.id) === id);
    return found ? { product: enrichProduct(db, found), ...enrichProduct(db, found) } : {};
  }
  if (pathname.startsWith("/api/product/visibility/")) {
    const id = Number(pathname.split("/").pop());
    const idx = db.products.findIndex((p) => Number(p.id) === id);
    if (idx >= 0) {
      db.products[idx] = { ...db.products[idx], ...body };
      saveDemoDb(db);
      return { success: true, product: db.products[idx] };
    }
  }
  if (pathname.startsWith("/api/product/")) {
    const key = pathname.replace("/api/product/", "");
    if (method === "GET") {
      const found =
        db.products.find((p) => p.slug === key || String(p.id) === key) ||
        db.products[0];
      return found ? enrichProduct(db, found) : null;
    }
    if (method === "PUT" || method === "PATCH") {
      const idx = db.products.findIndex(
        (p) => String(p.id) === key || p.slug === key
      );
      if (idx >= 0) {
        db.products[idx] = enrichProduct(db, {
          ...db.products[idx],
          ...body,
          updatedAt: new Date().toISOString(),
        });
        saveDemoDb(db);
        return { success: true, product: db.products[idx], data: db.products[idx] };
      }
    }
    if (method === "DELETE") {
      db.products = db.products.filter(
        (p) => String(p.id) !== key && p.slug !== key
      );
      saveDemoDb(db);
      return { success: true, message: "Product deleted" };
    }
  }

  if (pathname.startsWith("/api/collections/slug/")) {
    const slug = pathname.replace("/api/collections/slug/", "");
    const col = db.collections.find((c) => c.slug === slug) || db.collections[0];
    const prods = db.products
      .filter((p) =>
        (p.collections || []).some((pc) => pc.collection?.slug === col?.slug)
      )
      .map((p) => enrichProduct(db, p));
    return { collection: col, products: prods.length ? prods : db.products.slice(0, 4) };
  }

  // ---- LANDING PAGES (explicit { success, data } wrapper) ----
  if (pathname === "/api/landing-page") {
    const pages = (db.landingPages || []).map((lp) => ({
      ...lp,
      product:
        lp.product ||
        db.products.find((p) => Number(p.id) === Number(lp.productId)) ||
        null,
    }));
    if (method === "GET") {
      return { success: true, data: pages };
    }
    if (method === "POST") {
      const id = nextId(db.landingPages);
      const prod =
        db.products.find((p) => Number(p.id) === Number(body.productId)) || null;
      const created = {
        id,
        status: true,
        isPublished: true,
        views: 0,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        ...body,
        id,
        product: prod ? enrichProduct(db, prod) : null,
      };
      db.landingPages = [created, ...(db.landingPages || [])];
      saveDemoDb(db);
      return { success: true, message: "Landing page created", data: created };
    }
  }
  if (pathname.startsWith("/api/landing-page/slug/")) {
    const slug = decodeURIComponent(pathname.replace("/api/landing-page/slug/", ""));
    const found = (db.landingPages || []).find((lp) => lp.slug === slug);
    if (!found) {
      return { success: false, data: null, message: "Landing page not found" };
    }
    const prod =
      found.product ||
      db.products.find((p) => Number(p.id) === Number(found.productId)) ||
      null;
    return {
      success: true,
      data: { ...found, product: prod ? enrichProduct(db, prod) : null },
    };
  }
  if (pathname.startsWith("/api/landing-page/")) {
    const idStr = pathname.replace("/api/landing-page/", "");
    const list = db.landingPages || [];
    const idx = list.findIndex((x) => String(x.id) === idStr || x.slug === idStr);
    if (method === "GET") {
      return idx >= 0
        ? { success: true, data: list[idx] }
        : { success: false, data: null };
    }
    if (method === "PUT" || method === "PATCH") {
      if (idx >= 0) {
        const prod = body.productId
          ? db.products.find((p) => Number(p.id) === Number(body.productId))
          : list[idx].product;
        list[idx] = {
          ...list[idx],
          ...body,
          product: prod ? enrichProduct(db, prod) : list[idx].product,
          updatedAt: new Date().toISOString(),
        };
        saveDemoDb(db);
        return { success: true, message: "Landing page updated", data: list[idx] };
      }
    }
    if (method === "DELETE") {
      db.landingPages = list.filter((x) => String(x.id) !== idStr);
      saveDemoDb(db);
      return { success: true, message: "Landing page deleted" };
    }
  }

  const arrayResources = [
    ["/api/main-categories", "mainCategories"],
    ["/api/categories", "categories"],
    ["/api/sub-categories", "subCategories"],
    ["/api/brands", "brands"],
    ["/api/unit", "units"],
    ["/api/variant-attributes", "variantAttributes"],
    ["/api/warranty", "warranties"],
    ["/api/collections", "collections"],
    ["/api/bento-gallery", "bentoCards"],
    ["/api/mid-banner", "midBanners"],
    ["/api/hero-sliders", "heroSliders"],
    ["/api/popup-banner", "popupBanners"],
    ["/api/coupon", "coupons"],
    ["/api/bundle-product", "bundles"],
    ["/api/discount-campaign", "campaigns"],
    ["/api/landing-page", "landingPages"],
    ["/api/promos", "promos"],
    ["/api/top-picks", "topPicks"],
    ["/api/blog", "blogs"],
    ["/api/enquiry-us", "enquiries"],
    ["/api/testimonials", "testimonials"],
    ["/api/team-member", "teamMembers"],
    ["/api/our-client", "ourClients"],
    ["/api/our-store", "ourStores"],
  ];

  if (pathname === "/api/popup-banner/active") {
    return db.popupBanners?.[0] || null;
  }

  for (const [prefix, key] of arrayResources) {
    if (pathname === prefix) {
      if (method === "GET") return db[key] || [];
      if (method === "POST") {
        const list = db[key] || [];
        const created = {
          id: nextId(list),
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          status: true,
          ...body,
        };
        list.push(created);
        db[key] = list;
        saveDemoDb(db);
        return { success: true, data: created, ...created };
      }
    }
    if (pathname.startsWith(`${prefix}/`)) {
      const idStr = pathname.slice(prefix.length + 1);
      if (idStr === "reorder" && method === "PUT") {
        return { success: true };
      }
      const list = db[key] || [];
      const idx = list.findIndex((x) => String(x.id) === idStr || x.slug === idStr);
      if (method === "GET") return idx >= 0 ? list[idx] : null;
      if (method === "PUT" || method === "PATCH") {
        if (idx >= 0) {
          list[idx] = { ...list[idx], ...body, updatedAt: new Date().toISOString() };
          saveDemoDb(db);
          return { success: true, data: list[idx], ...list[idx] };
        }
      }
      if (method === "DELETE") {
        db[key] = list.filter((x) => String(x.id) !== idStr && x.slug !== idStr);
        saveDemoDb(db);
        return { success: true, message: "Deleted" };
      }
    }
  }

  if (pathname === "/api/order/without-invoice") {
    return db.orders.slice(0, 3);
  }
  if (pathname === "/api/order/abandoned") {
    if (method === "GET") return db.abandonedOrders || [];
    const created = { id: nextId(db.abandonedOrders), ...body, createdAt: new Date().toISOString() };
    db.abandonedOrders = [created, ...(db.abandonedOrders || [])];
    saveDemoDb(db);
    return { success: true, data: created };
  }
  if (pathname.startsWith("/api/order/track/") || pathname.startsWith("/api/order/track-status/")) {
    const code = pathname.split("/").pop();
    const found =
      db.orders.find((o) => o.orderNumber.toLowerCase() === code.toLowerCase()) ||
      db.orders[0];
    return { success: true, order: found, data: found };
  }
  if (pathname.startsWith("/api/order/customer/email/")) {
    const email = decodeURIComponent(pathname.split("/").pop());
    const list = db.orders.filter((o) => o.customerEmail === email);
    return { orders: list, data: list };
  }
  if (pathname.startsWith("/api/order/customer/")) {
    const cid = Number(pathname.split("/").pop());
    const list = db.orders.filter((o) => Number(o.customerId) === cid);
    return { orders: list, data: list };
  }
  if (pathname === "/api/order") {
    if (method === "GET") {
      let list = [...db.orders];
      const st = searchParams.get("status");
      const q = (searchParams.get("search") || "").toLowerCase();
      if (st && st !== "all") list = list.filter((o) => o.status === st);
      if (q) {
        list = list.filter(
          (o) =>
            o.orderNumber?.toLowerCase().includes(q) ||
            o.customerName?.toLowerCase().includes(q) ||
            o.customerPhone?.includes(q)
        );
      }
      return {
        orders: list,
        pagination: { total: list.length, page: 1, limit: 50, totalPages: 1 },
      };
    }
    if (method === "POST") {
      const id = nextId(db.orders);
      const orderNumber = `VG-${1000 + id}`;
      const items = (body.items || []).map((it, idx) => {
        const prod = db.products.find((p) => Number(p.id) === Number(it.productId)) || db.products[0];
        const qty = Number(it.quantity || 1);
        const price = Number(it.price || prod?.price || 0);
        return {
          id: Date.now() + idx,
          orderId: id,
          productId: prod?.id || it.productId,
          productName: it.productName || prod?.productName || "Product",
          sku: prod?.sku || "",
          quantity: qty,
          price,
          costPrice: Number(prod?.costPrice || price * 0.8),
          total: price * qty,
          image: it.image || prod?.images?.[0] || "",
          product: prod,
        };
      });
      const subtotal =
        Number(body.subtotal) ||
        items.reduce((s, i) => s + Number(i.total || 0), 0);
      const deliveryCharge = Number(body.deliveryCharge || 80);
      const discount = Number(body.discount || 0);
      const totalAmount =
        Number(body.totalAmount) || subtotal + deliveryCharge - discount;

      const newOrder = {
        id,
        orderNumber,
        customerId: body.customerId || 1,
        customerName: body.customerName || body.recipientName || "Demo Customer",
        customerPhone: body.customerPhone || body.phone || "01700000000",
        customerEmail: body.customerEmail || body.email || "guest@ekhoneit.com",
        shippingAddress: body.shippingAddress || body.address || "Dhaka, Bangladesh",
        city: body.city || "Dhaka",
        district: body.district || "Dhaka",
        division: body.division || "Dhaka",
        status: body.status || "Pending",
        paymentStatus: body.paymentStatus || "Pending",
        paymentMethod: body.paymentMethod || "Cash on Delivery",
        courier: body.courier || "Steadfast",
        trackingCode: "",
        subtotal,
        deliveryCharge,
        discount,
        totalAmount,
        grandTotal: totalAmount,
        subTotal: subtotal,
        shippingCost: deliveryCharge,
        orderDate: new Date().toISOString(),
        paidAmount: body.paymentStatus === "Paid" ? totalAmount : 0,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        items,
        orderItems: items,
      };
      db.orders.unshift(newOrder);
      saveDemoDb(db);
      return { success: true, message: "Order placed!", order: newOrder, data: newOrder };
    }
  }
  if (pathname.startsWith("/api/order/")) {
    const id = pathname.replace("/api/order/", "");
    const idx = db.orders.findIndex(
      (o) => String(o.id) === id || o.orderNumber === id
    );
    if (method === "GET") return idx >= 0 ? db.orders[idx] : null;
    if (method === "PUT" || method === "PATCH") {
      if (idx >= 0) {
        db.orders[idx] = {
          ...db.orders[idx],
          ...body,
          updatedAt: new Date().toISOString(),
        };
        saveDemoDb(db);
        return { success: true, order: db.orders[idx], data: db.orders[idx] };
      }
    }
    if (method === "DELETE") {
      db.orders = db.orders.filter(
        (o) => String(o.id) !== id && o.orderNumber !== id
      );
      saveDemoDb(db);
      return { success: true, message: "Order deleted" };
    }
  }

  if (pathname === "/api/customer") {
    if (method === "GET") {
      return {
        customers: db.customers,
        pagination: { total: db.customers.length, page: 1, limit: 50, totalPages: 1 },
      };
    }
    if (method === "POST") {
      const id = nextId(db.customers);
      const created = {
        id,
        customerCode: `CUST00${id}`,
        status: true,
        createdAt: new Date().toISOString(),
        addresses: [],
        ...body,
      };
      db.customers.unshift(created);
      saveDemoDb(db);
      return { success: true, customer: created, data: created };
    }
  }
  if (pathname.startsWith("/api/customer/email/")) {
    const email = decodeURIComponent(pathname.split("/").pop());
    const found = db.customers.find((c) => c.email === email) || db.customers[0];
    return { success: true, customer: found, data: found };
  }
  if (pathname.startsWith("/api/customer/addresses/")) {
    const cid = Number(pathname.split("/").pop());
    const cust = db.customers.find((c) => Number(c.id) === cid) || db.customers[0];
    if (method === "GET") return { addresses: cust?.addresses || [], data: cust?.addresses || [] };
    if (method === "POST") {
      const addr = { id: Date.now(), customerId: cust.id, ...body };
      cust.addresses = [...(cust.addresses || []), addr];
      saveDemoDb(db);
      return { success: true, data: addr };
    }
    return { success: true };
  }
  if (pathname.startsWith("/api/customer/")) {
    const id = Number(pathname.split("/").pop());
    const idx = db.customers.findIndex((c) => Number(c.id) === id);
    if (method === "GET") return idx >= 0 ? db.customers[idx] : null;
    if (method === "PUT" || method === "PATCH") {
      if (idx >= 0) {
        db.customers[idx] = { ...db.customers[idx], ...body };
        saveDemoDb(db);
        return { success: true, customer: db.customers[idx], data: db.customers[idx] };
      }
    }
    if (method === "DELETE") {
      db.customers = db.customers.filter((c) => Number(c.id) !== id);
      saveDemoDb(db);
      return { success: true };
    }
  }

  if (pathname === "/api/dashboard/summary") {
    return computeDashboardSummary(db);
  }
  if (pathname === "/api/accounting/dashboard-kpis") {
    return computeAccountingKpis(db);
  }
  if (pathname === "/api/accounting/heads") {
    if (method === "GET") return { success: true, data: db.accountHeads || [] };
    const created = { id: nextId(db.accountHeads), ...body };
    db.accountHeads.push(created);
    saveDemoDb(db);
    return { success: true, data: created };
  }
  if (pathname === "/api/accounting/transactions") {
    if (method === "GET") {
      const txs = db.transactions || [];
      const totalIncome = txs
        .filter((t) => t.type === "INCOME")
        .reduce((s, t) => s + Number(t.amount || 0), 0);
      const totalExpense = txs
        .filter((t) => t.type === "EXPENSE")
        .reduce((s, t) => s + Number(t.amount || 0), 0);
      return {
        success: true,
        data: {
          transactions: txs,
          summary: {
            totalIncome,
            totalExpense,
            netBalance: totalIncome - totalExpense,
          },
          pagination: {
            totalItems: txs.length,
            totalPages: 1,
            currentPage: 1,
            limit: 20,
          },
        },
      };
    }
    const created = {
      id: nextId(db.transactions),
      date: new Date().toISOString(),
      ...body,
    };
    db.transactions.unshift(created);
    saveDemoDb(db);
    return { success: true, data: created };
  }
  if (pathname === "/api/accounting/reports/sales-collection") {
    const valid = (db.orders || []).filter(
      (o) => !["Cancelled", "Trash", "Fake"].includes(o.status)
    );
    const rows = valid.map((o) => {
      const total = Number(o.grandTotal || o.totalAmount || 0);
      const paid = Number(o.paidAmount || (o.paymentStatus === "Paid" ? total : 0));
      return {
        id: o.id,
        orderNumber: o.orderNumber,
        orderDate: o.orderDate || o.createdAt,
        customerName: o.customerName || o.shippingAddress?.fullName || "Customer",
        customerPhone: o.customerPhone || o.shippingAddress?.phone || "",
        grandTotal: total,
        totalAmount: total,
        paidAmount: paid,
        dueAmount: Math.max(0, total - paid),
        paymentStatus: o.paymentStatus || "Pending",
        status: o.status,
        courier: o.courier || "Steadfast",
      };
    });
    const totalSales = rows.reduce((s, r) => s + r.grandTotal, 0);
    const totalCollected = rows.reduce((s, r) => s + r.paidAmount, 0);
    return {
      success: true,
      data: {
        orders: rows,
        summary: {
          totalSales,
          totalCollected,
          totalDue: Math.max(0, totalSales - totalCollected),
        },
        pagination: {
          totalItems: rows.length,
          totalPages: 1,
          currentPage: 1,
          limit: 20,
        },
      },
    };
  }
  if (pathname === "/api/accounting/reports/date-wise") {
    const byDate = {};
    for (const o of db.orders || []) {
      const day = (o.orderDate || o.createdAt || "").slice(0, 10) || "2026-11-28";
      if (!byDate[day]) {
        byDate[day] = {
          date: day,
          sales: 0,
          collections: 0,
          expenses: 0,
          netCashFlow: 0,
          netFlow: 0,
          ordersCount: 0,
          orderCount: 0,
        };
      }
      const amt = Number(o.grandTotal || o.totalAmount || 0);
      const paid = Number(o.paidAmount || 0);
      byDate[day].sales += amt;
      byDate[day].collections += paid;
      byDate[day].ordersCount += 1;
      byDate[day].orderCount += 1;
    }
    for (const t of db.transactions || []) {
      const day = (t.date || "").slice(0, 10) || "2026-11-28";
      if (!byDate[day]) {
        byDate[day] = {
          date: day,
          sales: 0,
          collections: 0,
          expenses: 0,
          netCashFlow: 0,
          netFlow: 0,
          ordersCount: 0,
          orderCount: 0,
        };
      }
      if (t.type === "EXPENSE") {
        byDate[day].expenses += Number(t.amount || 0);
      }
    }
    const records = Object.values(byDate)
      .map((r) => ({ ...r, netCashFlow: r.collections - r.expenses, netFlow: r.collections - r.expenses }))
      .sort((a, b) => b.date.localeCompare(a.date));
    const totalSales = records.reduce((s, r) => s + r.sales, 0);
    const totalCollections = records.reduce((s, r) => s + r.collections, 0);
    const totalExpenses = records.reduce((s, r) => s + r.expenses, 0);
    return {
      success: true,
      data: {
        records,
        summary: {
          totalSales,
          totalCollections,
          totalExpenses,
          netCashFlow: totalCollections - totalExpenses,
        },
      },
    };
  }
  if (pathname === "/api/accounting/reports/head-wise-expenses") {
    const expTxs = (db.transactions || []).filter((t) => t.type === "EXPENSE");
    const totalExpenses = expTxs.reduce((s, t) => s + Number(t.amount || 0), 0);
    const byHead = {};
    for (const t of expTxs) {
      const title = t.accountHead?.title || "Operating Expense";
      if (!byHead[title]) {
        byHead[title] = { headId: t.headId, head: title, title, amount: 0, count: 0 };
      }
      byHead[title].amount += Number(t.amount || 0);
      byHead[title].count += 1;
    }
    const breakdown = Object.values(byHead).map((b) => ({
      ...b,
      percentage: totalExpenses > 0 ? Number(((b.amount / totalExpenses) * 100).toFixed(1)) : 0,
    }));
    return { success: true, data: { breakdown, totalExpenses } };
  }
  if (pathname === "/api/accounting/reports/product-wise-sales") {
    const prodMap = {};
    for (const o of db.orders || []) {
      if (["Cancelled", "Trash", "Fake"].includes(o.status)) continue;
      for (const it of o.items || o.orderItems || []) {
        const pid = it.productId;
        const catalogProd = (db.products || []).find((pr) => Number(pr.id) === Number(pid));
        const unitSell = Number(it.price || catalogProd?.price || 0);
        const unitCost = Number(it.costPrice || catalogProd?.costPrice || unitSell * 0.8);
        if (!prodMap[pid]) {
          prodMap[pid] = {
            id: pid,
            productId: pid,
            productName: it.productName || catalogProd?.productName || "Gadget",
            sku: it.sku || catalogProd?.sku || `VG-${pid}`,
            category: catalogProd?.subCategory?.category?.name || "Gadgets",
            image: it.image || catalogProd?.images?.[0] || "",
            sellingPrice: unitSell,
            costPrice: unitCost,
            unitsSold: 0,
            revenue: 0,
            totalRevenue: 0,
            cost: 0,
            grossProfit: 0,
            margin: 0,
            profitMargin: 0,
          };
        }
        const qty = Number(it.quantity || 1);
        const rev = Number(it.total || unitSell * qty);
        const cst = unitCost * qty;
        prodMap[pid].unitsSold += qty;
        prodMap[pid].revenue += rev;
        prodMap[pid].totalRevenue += rev;
        prodMap[pid].cost += cst;
      }
    }
    const products = Object.values(prodMap).map((p) => {
      const gp = Math.max(0, p.totalRevenue - p.cost);
      const pm = p.totalRevenue > 0 ? Number(((gp / p.totalRevenue) * 100).toFixed(1)) : 0;
      return {
        ...p,
        grossProfit: gp,
        margin: pm,
        profitMargin: pm,
      };
    });
    const totalRevenue = products.reduce((s, p) => s + p.totalRevenue, 0);
    const totalGrossProfit = products.reduce((s, p) => s + p.grossProfit, 0);
    const totalUnitsSold = products.reduce((s, p) => s + p.unitsSold, 0);
    return {
      success: true,
      data: {
        products,
        summary: {
          totalRevenue,
          totalGrossProfit,
          totalUnitsSold,
          totalProducts: products.length,
        },
        pagination: { totalItems: products.length, totalPages: 1, currentPage: 1, limit: 20 },
      },
    };
  }
  if (pathname === "/api/accounting/reports/profit-and-loss") {
    const k = computeAccountingKpis(db).data.kpis;
    const expTxs = (db.transactions || []).filter((t) => t.type === "EXPENSE");
    const byHead = {};
    for (const t of expTxs) {
      const h = t.accountHead?.title || "Operating Expense";
      byHead[h] = (byHead[h] || 0) + Number(t.amount || 0);
    }
    return {
      success: true,
      data: {
        revenue: {
          totalSales: k.totalSales,
          otherIncome: k.otherIncome,
          totalRevenue: k.totalRevenue,
        },
        cogs: {
          costOfGoodsSold: k.cogs,
          shippingCost: k.shippingCost,
        },
        grossProfit: {
          amount: k.grossProfit,
          margin: k.grossProfitMargin,
        },
        expenses: {
          breakdown: Object.entries(byHead).map(([head, amount]) => ({ head, amount })),
          accountHeadExpenses: k.operatingExpensesOnly,
          shippingCost: k.shippingCost,
          total: k.totalExpenses,
        },
        returns: k.returns,
        netProfit: {
          amount: k.netProfit,
          margin: k.netProfitMargin,
        },
      },
    };
  }
  if (pathname === "/api/accounting/reports/courier-wise") {
    const buildStats = (name) => {
      const list = (db.orders || []).filter(
        (o) => (o.courier || "Steadfast").toLowerCase() === name.toLowerCase()
      );
      const delivered = list.filter((o) => o.status === "Delivered");
      const inTransit = list.filter((o) => ["InCourier", "Shipped"].includes(o.status));
      const returned = list.filter((o) => o.status === "Returned");
      const totalCod = list.reduce((s, o) => s + Number(o.grandTotal || o.totalAmount || 0), 0);
      const collectedCod = delivered.reduce((s, o) => s + Number(o.grandTotal || o.totalAmount || 0), 0);
      return {
        totalShipments: list.length,
        delivered: delivered.length,
        inTransit: inTransit.length,
        returned: returned.length,
        totalCod,
        collectedCod,
        pendingCod: Math.max(0, totalCod - collectedCod),
      };
    };
    const shipments = (db.orders || []).map((o) => ({
      id: o.id,
      orderNumber: o.orderNumber,
      courier: (o.courier || "Steadfast").toUpperCase(),
      trackingCode: o.trackingCode || `TRK-${o.orderNumber}`,
      customerName: o.customerName,
      recipientName: o.customerName || o.shippingAddress?.fullName || "Customer",
      recipientPhone: o.customerPhone || o.shippingAddress?.phone || "",
      status: o.status,
      codAmount: Number(o.grandTotal || o.totalAmount || 0),
      deliveryCharge: Number(o.deliveryCharge || 80),
      courierCharge: Number(o.deliveryCharge || 80),
      createdAt: o.createdAt,
    }));
    return {
      success: true,
      data: {
        couriers: {
          STEADFAST: buildStats("Steadfast"),
          PATHAO: buildStats("Pathao"),
        },
        shipments,
      },
    };
  }
  if (pathname === "/api/rbac/roles") return db.roles || [];
  if (pathname === "/api/rbac/permissions") return db.permissions || [];
  if (pathname === "/api/admin-user") {
    return [
      {
        id: "demo-admin-1",
        name: "EkhoneIT Admin",
        email: "admin@ekhoneit.com",
        status: "ACTIVE",
        role: { id: db.roles?.[0]?.id || "system_admin", name: "system_admin" },
        createdAt: "2026-09-01T10:00:00.000Z",
      },
    ];
  }
  if (pathname === "/api/admin-user/profile") {
    const profile = {
      id: "demo-admin-1",
      name: "EkhoneIT Admin",
      email: "admin@ekhoneit.com",
      status: "ACTIVE",
      role: { id: db.roles?.[0]?.id || "system_admin", name: "system_admin" },
      permissions: (db.permissions || []).map((p) => p.slug || p.name || p),
    };
    return {
      success: true,
      data: profile,
      ...profile,
    };
  }
  if (pathname.startsWith("/api/analytics")) {
    return {
      success: true,
      data: {
        activeUsers: 18,
        pageViews: 1240,
        sessions: 420,
        bounceRate: 32.5,
        topPages: [
          { path: "/", views: 540 },
          { path: "/product", views: 380 },
          { path: "/collections/flagship-audio-edit", views: 190 },
        ],
      },
    };
  }
  if (pathname.startsWith("/api/shipments")) {
    // Fraud check demo: stable sample numbers derived from the phone number
    if (pathname.startsWith("/api/shipments/fraud")) {
      const local = (p) => {
        let d = String(p || "").replace(/\D/g, "");
        if (d.startsWith("88")) d = d.slice(2);
        return d;
      };
      const sample = (phone) => {
        const n = [...phone].reduce((s, c) => s * 31 + Number(c), 7) >>> 0;
        const rows = [["steadfast", "Steadfast"], ["pathao", "Pathao"], ["redx", "RedX"], ["paperfly", "Paperfly"], ["carrybee", "Carrybee"]].map(([key, name], i) => {
          const total = (n >> (i * 3)) % 9;
          const cancelled = phone.endsWith("0") ? Math.ceil(total * 0.6) : (n >> (i * 2)) % 2 && total ? 1 : 0;
          const delivered = total - cancelled;
          return { key, name, status: "ok", total, delivered, cancelled, ratio: total ? Math.round((delivered / total) * 1000) / 10 : null };
        });
        const delivered = rows.reduce((s, r) => s + r.delivered, 0);
        const cancelled = rows.reduce((s, r) => s + r.cancelled, 0);
        const total = delivered + cancelled;
        const ratio = total ? Math.round((delivered / total) * 1000) / 10 : null;
        const risk = !total ? "new" : ratio >= 80 ? "low" : ratio >= 50 ? "medium" : "high";
        return { rows, summary: { total, delivered, cancelled, ratio, risk, source: "couriers" } };
      };
      if (pathname === "/api/shipments/fraud-check/cached") {
        const phones = (body?.phones || []).map(local).filter(Boolean);
        return { success: true, data: { summaries: Object.fromEntries(phones.map((p) => [p, { ...sample(p).summary, reports: 0, checkedAt: new Date().toISOString() }])), pending: [] } };
      }
      if (pathname.startsWith("/api/shipments/fraud-check/")) {
        const phone = local(decodeURIComponent(pathname.split("/").pop()));
        const s = sample(phone);
        return {
          success: true,
          data: { phone, configured: true, couriers: s.rows, summary: s.summary, own: { orders: 0, delivered: 0, returned: 0, cancelled: 0, fake: 0, ratio: null }, reports: [], checkedAt: new Date().toISOString(), cached: false },
        };
      }
      if (pathname.startsWith("/api/shipments/fraud-settings")) {
        const connections = [["steadfast", "Steadfast", "Email", "demo@ekhoneit.com"], ["pathao", "Pathao", "Email or phone", "demo@ekhoneit.com"], ["redx", "RedX", "Phone", ""], ["paperfly", "Paperfly", "Username", ""], ["carrybee", "Carrybee", "Phone", ""]].map(([key, name, userLabel, username]) => ({
          key, name, userLabel, username, hasPassword: Boolean(username), enabled: Boolean(username), source: username ? "admin" : null,
          connected: Boolean(username), lastStatus: username ? "ok" : null, lastError: null, lastTestedAt: username ? new Date().toISOString() : null,
        }));
        if (method === "GET") return { success: true, data: connections };
        if (method === "DELETE") return { success: true, data: connections };
        return { success: true, message: "Connected (demo)", data: { result: { ok: true, message: "Connected (demo)" }, connections } };
      }
      return { success: true, data: null, message: "Saved (demo)" };
    }
    if (pathname === "/api/shipments/balance") {
      return { success: true, data: { balance: 24850 }, balance: 24850 };
    }
    if (pathname.startsWith("/api/shipments/deliver/")) {
      const id = Number(pathname.split("/").pop());
      const ord = db.orders.find((o) => Number(o.id) === id);
      if (ord) {
        ord.status = "Delivered";
        ord.paymentStatus = "Paid";
        ord.paidAmount = Number(ord.grandTotal || ord.totalAmount || 0);
        saveDemoDb(db);
      }
      return { success: true, message: "Shipment marked delivered" };
    }
    if (pathname.startsWith("/api/shipments/return-received/")) {
      const id = Number(pathname.split("/").pop());
      const ord = db.orders.find((o) => Number(o.id) === id);
      if (ord) {
        ord.status = "Returned";
        saveDemoDb(db);
      }
      return { success: true, message: "Return received" };
    }
    if (pathname.startsWith("/api/shipments/sync/") || pathname === "/api/shipments/bulk-sync") {
      return { success: true, message: "Courier status synced" };
    }
    const reqCourier = (searchParams.get("courier") || "").toUpperCase();
    const reqStatus = searchParams.get("status") || "";
    const reqSearch = (searchParams.get("search") || "").toLowerCase();
    const mapOrderToShipment = (o) => {
      const cName = (o.courier || "Steadfast").toUpperCase();
      const sStatus =
        o.status === "Delivered"
          ? "delivered"
          : o.status === "Returned"
          ? "returned"
          : o.status === "InCourier"
          ? "in_review"
          : "pending";
      return {
        id: o.id,
        courier: cName,
        consignmentId: o.trackingCode || `CN-${10000 + o.id}`,
        trackingCode: o.trackingCode || `TRK-${o.orderNumber}`,
        invoiceNumber: o.orderNumber,
        status: sStatus,
        courierStatus: o.status,
        codAmount: Number(o.grandTotal || o.totalAmount || 0),
        deliveryCharge: Number(o.deliveryCharge || 80),
        recipientName: o.customerName,
        recipientPhone: o.customerPhone,
        recipientAddress: o.shippingAddress?.address || "Dhaka, Bangladesh",
        createdAt: o.createdAt,
        order: {
          id: o.id,
          orderNumber: o.orderNumber,
          grandTotal: Number(o.grandTotal || o.totalAmount || 0),
          status: o.status,
          paymentStatus: o.paymentStatus,
          customerName: o.customerName,
        },
      };
    };
    let shipments = (db.orders || []).map(mapOrderToShipment);
    if (reqCourier) {
      shipments = shipments.filter((s) => s.courier === reqCourier);
    }
    if (reqStatus && reqStatus !== "all") {
      shipments = shipments.filter(
        (s) => s.status.toLowerCase() === reqStatus.toLowerCase() || s.courierStatus.toLowerCase() === reqStatus.toLowerCase()
      );
    }
    if (reqSearch) {
      shipments = shipments.filter(
        (s) =>
          s.invoiceNumber.toLowerCase().includes(reqSearch) ||
          s.recipientName.toLowerCase().includes(reqSearch) ||
          s.trackingCode.toLowerCase().includes(reqSearch)
      );
    }
    const kpis = {
      total: shipments.length,
      inTransit: shipments.filter((s) => s.status === "in_review").length,
      delivered: shipments.filter((s) => s.status === "delivered").length,
      returned: shipments.filter((s) => s.status === "returned").length,
      totalCod: shipments.reduce((acc, s) => acc + s.codAmount, 0),
      collectedCod: shipments.filter((s) => s.status === "delivered").reduce((acc, s) => acc + s.codAmount, 0),
      pendingCod: shipments.filter((s) => s.status !== "delivered").reduce((acc, s) => acc + s.codAmount, 0),
    };
    return {
      success: true,
      data: {
        shipments,
        kpis,
        pagination: { total: shipments.length, page: 1, limit: 20, totalPages: 1 },
      },
      shipments,
      kpis,
    };
  }
  if (pathname === "/api/invoice") return { success: true, invoices: db.orders };
  if (pathname === "/api/payments") return { success: true, payments: db.orders.filter((o) => o.paymentStatus === "Paid") };
  if (pathname.startsWith("/api/loyalty-points/balance/")) {
    const cid = pathname.split("/").pop();
    return { success: true, balance: db.loyaltyBalances?.[cid] ?? 250 };
  }
  if (pathname.startsWith("/api/loyalty-points/")) {
    return { success: true, transactions: [] };
  }
  if (pathname === "/api/ai/chat" && method === "POST") {
    return {
      success: true,
      reply:
        "Welcome to VoltGear BD! Ask me about AirPods Max, MacBook Pro 14\", ASUS ZenBook Duo, Smartwatches, or nationwide delivery across Bangladesh.",
    };
  }

  return { success: true, data: [] };
}
