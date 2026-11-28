"use client";

import gadgetGearSeed from "@/data/gadgetGearDemo.json";

const STORAGE_PREFIX = "softx_demo_v1_";
const CART_PREFIX = "softx_demo_cart_v1_";
const WISHLIST_PREFIX = "softx_demo_wishlist_v1_";
const SYNC_EVENT = "softx-demo-updated";

const SEEDS = {
  "gadget-gear": gadgetGearSeed,
};

function clone(obj) {
  return JSON.parse(JSON.stringify(obj));
}

export function getSeedForSlug(slug) {
  return clone(SEEDS[slug] || gadgetGearSeed);
}

export function getDemoData(slug = "gadget-gear") {
  if (typeof window === "undefined") {
    return getSeedForSlug(slug);
  }
  const key = `${STORAGE_PREFIX}${slug}`;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) {
      const seeded = getSeedForSlug(slug);
      window.localStorage.setItem(key, JSON.stringify(seeded));
      return seeded;
    }
    return JSON.parse(raw);
  } catch {
    return getSeedForSlug(slug);
  }
}

export function saveDemoData(slug = "gadget-gear", data) {
  if (typeof window === "undefined") return;
  const key = `${STORAGE_PREFIX}${slug}`;
  window.localStorage.setItem(key, JSON.stringify(data));
  window.dispatchEvent(new CustomEvent(SYNC_EVENT, { detail: { slug } }));
}

export function resetDemoData(slug = "gadget-gear") {
  const fresh = getSeedForSlug(slug);
  saveDemoData(slug, fresh);
  return fresh;
}

export function subscribeDemoData(slug, onChange) {
  if (typeof window === "undefined") return () => {};
  const key = `${STORAGE_PREFIX}${slug}`;

  const handleCustom = (e) => {
    if (!e.detail?.slug || e.detail.slug === slug) {
      onChange(getDemoData(slug));
    }
  };
  const handleStorage = (e) => {
    if (e.key === key) {
      onChange(getDemoData(slug));
    }
  };

  window.addEventListener(SYNC_EVENT, handleCustom);
  window.addEventListener("storage", handleStorage);
  return () => {
    window.removeEventListener(SYNC_EVENT, handleCustom);
    window.removeEventListener("storage", handleStorage);
  };
}

// ---------- PRODUCT CRUD ----------
export function createDemoProduct(slug, input) {
  const data = getDemoData(slug);
  const nextId = data.products.reduce((max, p) => Math.max(max, Number(p.id) || 0), 100) + 1;
  const cat = data.categories.find((c) => Number(c.id) === Number(input.categoryId)) || data.categories[0];
  const baseSlug = (input.productName || "product")
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-");

  const newProduct = {
    id: nextId,
    slug: `${baseSlug}-${nextId}`,
    sku: input.sku || `VG-${nextId}`,
    productName: input.productName,
    categoryId: cat ? cat.id : 1,
    categoryName: cat ? cat.name : "Gadgets",
    brand: input.brand || "VoltGear",
    price: Number(input.price) || 0,
    regularPrice: input.regularPrice ? Number(input.regularPrice) : Number(input.price) || 0,
    costPrice: input.costPrice ? Number(input.costPrice) : 0,
    quantity: Number(input.quantity) || 10,
    status: input.status !== false,
    isNewArrival: Boolean(input.isNewArrival ?? true),
    images:
      Array.isArray(input.images) && input.images.length > 0
        ? input.images
        : [
            input.imageUrl ||
              "https://cdn.dummyjson.com/product-images/mobile-accessories/apple-airpods/thumbnail.webp",
          ],
    description: input.description || "Premium tech accessory backed by VoltGear BD warranty.",
  };

  data.products = [newProduct, ...data.products];

  // Link to selected collections if provided
  if (Array.isArray(input.collectionIds) && input.collectionIds.length > 0) {
    data.collections = data.collections.map((col) => {
      if (input.collectionIds.includes(col.id)) {
        return {
          ...col,
          productIds: Array.from(new Set([newProduct.id, ...(col.productIds || [])])),
        };
      }
      return col;
    });
  }

  saveDemoData(slug, data);
  return newProduct;
}

export function updateDemoProduct(slug, productId, updates) {
  const data = getDemoData(slug);
  const cat = updates.categoryId
    ? data.categories.find((c) => Number(c.id) === Number(updates.categoryId))
    : null;

  data.products = data.products.map((p) => {
    if (Number(p.id) !== Number(productId)) return p;
    return {
      ...p,
      ...updates,
      ...(cat ? { categoryId: cat.id, categoryName: cat.name } : {}),
      price: updates.price !== undefined ? Number(updates.price) : p.price,
      regularPrice:
        updates.regularPrice !== undefined ? Number(updates.regularPrice) : p.regularPrice,
      quantity: updates.quantity !== undefined ? Number(updates.quantity) : p.quantity,
    };
  });

  saveDemoData(slug, data);
  return data;
}

export function deleteDemoProduct(slug, productId) {
  const data = getDemoData(slug);
  data.products = data.products.filter((p) => Number(p.id) !== Number(productId));
  data.collections = data.collections.map((c) => ({
    ...c,
    productIds: (c.productIds || []).filter((id) => Number(id) !== Number(productId)),
  }));
  saveDemoData(slug, data);
  return data;
}

// ---------- CATEGORY & COLLECTION CRUD ----------
export function createDemoCategory(slug, input) {
  const data = getDemoData(slug);
  const nextId = data.categories.reduce((max, c) => Math.max(max, Number(c.id) || 0), 0) + 1;
  const catSlug = (input.name || "category")
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-");
  const newCat = {
    id: nextId,
    name: input.name,
    slug: catSlug,
    image:
      input.image ||
      "https://cdn.dummyjson.com/product-images/mobile-accessories/apple-airpods/thumbnail.webp",
    status: true,
    priority: data.categories.length + 1,
  };
  data.categories.push(newCat);
  saveDemoData(slug, data);
  return newCat;
}

export function deleteDemoCategory(slug, categoryId) {
  const data = getDemoData(slug);
  data.categories = data.categories.filter((c) => Number(c.id) !== Number(categoryId));
  saveDemoData(slug, data);
  return data;
}

export function toggleProductInCollection(slug, collectionId, productId) {
  const data = getDemoData(slug);
  data.collections = data.collections.map((col) => {
    if (Number(col.id) !== Number(collectionId)) return col;
    const exists = (col.productIds || []).includes(Number(productId));
    return {
      ...col,
      productIds: exists
        ? col.productIds.filter((id) => Number(id) !== Number(productId))
        : [...(col.productIds || []), Number(productId)],
    };
  });
  saveDemoData(slug, data);
  return data;
}

// ---------- CMS (HERO / BENTO / MIDBANNER / SETTINGS) ----------
export function addHeroSlide(slug, slide) {
  const data = getDemoData(slug);
  const nextId = data.heroSliders.reduce((max, s) => Math.max(max, Number(s.id) || 0), 0) + 1;
  data.heroSliders.unshift({
    id: nextId,
    badge: slide.badge || "FEATURED",
    title: slide.title || "",
    sub_title: slide.sub_title || "",
    image: slide.image,
    link: slide.link || "#all-products",
    categoryLink: slide.categoryLink || "#collections",
    price: slide.price ? Number(slide.price) : null,
    priority: 1,
  });
  saveDemoData(slug, data);
  return data;
}

export function deleteHeroSlide(slug, slideId) {
  const data = getDemoData(slug);
  data.heroSliders = data.heroSliders.filter((s) => Number(s.id) !== Number(slideId));
  saveDemoData(slug, data);
  return data;
}

export function addBentoCard(slug, card) {
  const data = getDemoData(slug);
  const nextId = data.bentoCards.reduce((max, b) => Math.max(max, Number(b.id) || 0), 0) + 1;
  data.bentoCards.push({
    id: nextId,
    title: card.title,
    sub_title: card.sub_title || "",
    image: card.image,
    link: card.link || "#all-products",
    category: card.category || "TECH",
    priority: data.bentoCards.length + 1,
  });
  saveDemoData(slug, data);
  return data;
}

export function deleteBentoCard(slug, cardId) {
  const data = getDemoData(slug);
  data.bentoCards = data.bentoCards.filter((b) => Number(b.id) !== Number(cardId));
  saveDemoData(slug, data);
  return data;
}

export function updateStoreSettings(slug, settings) {
  const data = getDemoData(slug);
  data.storeSettings = { ...data.storeSettings, ...settings };
  saveDemoData(slug, data);
  return data;
}

export function addGenericItem(slug, key, item) {
  const data = getDemoData(slug);
  const arr = Array.isArray(data[key]) ? data[key] : [];
  const nextId = arr.reduce((m, x) => Math.max(m, Number(x.id) || 0), 0) + 1;
  const created = { id: nextId, ...item };
  data[key] = [created, ...arr];
  saveDemoData(slug, data);
  return created;
}

export function deleteGenericItem(slug, key, id) {
  const data = getDemoData(slug);
  if (!Array.isArray(data[key])) return data;
  data[key] = data[key].filter((x) => Number(x.id) !== Number(id));
  saveDemoData(slug, data);
  return data;
}

export function updateNestedSection(slug, key, patch) {
  const data = getDemoData(slug);
  data[key] = { ...(data[key] || {}), ...patch };
  saveDemoData(slug, data);
  return data;
}

// ---------- ORDERS ----------
export function placeDemoOrder(slug, orderInput) {
  const data = getDemoData(slug);
  const nextId = data.orders.reduce((max, o) => Math.max(max, Number(o.id) || 0), 0) + 1;
  const orderNumber = `VG-${1000 + nextId}`;
  const newOrder = {
    id: nextId,
    orderNumber,
    ...orderInput,
    status: "Pending",
    createdAt: new Date().toISOString(),
  };
  data.orders = [newOrder, ...data.orders];
  saveDemoData(slug, data);
  return newOrder;
}

export function updateDemoOrderStatus(slug, orderId, status) {
  const data = getDemoData(slug);
  data.orders = data.orders.map((o) => (Number(o.id) === Number(orderId) ? { ...o, status } : o));
  saveDemoData(slug, data);
  return data;
}

// ---------- CART & WISHLIST ----------
export function getDemoCart(slug = "gadget-gear") {
  if (typeof window === "undefined") return [];
  try {
    return JSON.parse(window.localStorage.getItem(`${CART_PREFIX}${slug}`) || "[]");
  } catch {
    return [];
  }
}

export function saveDemoCart(slug = "gadget-gear", items) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(`${CART_PREFIX}${slug}`, JSON.stringify(items));
  window.dispatchEvent(new CustomEvent(SYNC_EVENT, { detail: { slug } }));
}

export function getDemoWishlist(slug = "gadget-gear") {
  if (typeof window === "undefined") return [];
  try {
    return JSON.parse(window.localStorage.getItem(`${WISHLIST_PREFIX}${slug}`) || "[]");
  } catch {
    return [];
  }
}

export function toggleDemoWishlist(slug = "gadget-gear", productId) {
  if (typeof window === "undefined") return [];
  const current = getDemoWishlist(slug);
  const exists = current.includes(productId);
  const next = exists ? current.filter((id) => id !== productId) : [...current, productId];
  window.localStorage.setItem(`${WISHLIST_PREFIX}${slug}`, JSON.stringify(next));
  window.dispatchEvent(new CustomEvent(SYNC_EVENT, { detail: { slug } }));
  return next;
}
