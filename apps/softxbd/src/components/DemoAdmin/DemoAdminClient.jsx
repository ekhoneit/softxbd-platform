"use client";

import { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import Image from "next/image";
import { toast } from "react-hot-toast";
import {
  LayoutDashboard,
  Package,
  PlusCircle,
  Layers3,
  ListTree,
  Sparkles,
  Image as ImageIcon,
  ShoppingCart,
  Settings,
  LogOut,
  RotateCcw,
  Search,
  Trash2,
  Edit3,
  KeyRound,
  ShieldCheck,
  TrendingUp,
  DollarSign,
  Box,
  X,
  FileText,
  Printer,
  Check,
  Upload,
  Menu,
  ChevronDown,
  Clock,
  CheckCircle2,
  Truck,
  XCircle,
  Cpu,
  Award,
  Ruler,
  Settings2,
  Boxes,
  RefreshCcw,
  FileSpreadsheet,
  Landmark,
  BarChart3,
  Scale,
  Calendar,
  BaggageClaim,
  BadgePercent,
  Scissors,
  LayoutTemplate,
  Users,
  UsersRound,
  Store,
  Phone,
  MailQuestion,
  Shield,
  Key,
  ChartColumn,
  Palette,
  CopyCheck,
  GitBranch,
} from "lucide-react";
import DemoAdminExtraViews from "@/components/DemoAdmin/DemoAdminViews";
import GlowDashboardView from "@/components/DemoAdmin/GlowDashboardView";
import Marquee from "react-fast-marquee";
import {
  getDemoData,
  subscribeDemoData,
  resetDemoData,
  createDemoProduct,
  updateDemoProduct,
  deleteDemoProduct,
  createDemoCategory,
  deleteDemoCategory,
  toggleProductInCollection,
  addHeroSlide,
  deleteHeroSlide,
  addBentoCard,
  deleteBentoCard,
  updateDemoOrderStatus,
  updateStoreSettings,
} from "@/lib/demoStore";

const PRESET_GADGET_IMAGES = [
  {
    label: "AirPods Max",
    url: "https://cdn.dummyjson.com/product-images/mobile-accessories/apple-airpods-max-silver/thumbnail.webp",
  },
  {
    label: "AirPods Pro",
    url: "https://cdn.dummyjson.com/product-images/mobile-accessories/apple-airpods/thumbnail.webp",
  },
  {
    label: "Gold Smartwatch",
    url: "https://cdn.dummyjson.com/product-images/mobile-accessories/apple-watch-series-4-gold/thumbnail.webp",
  },
  {
    label: "MacBook Pro 14",
    url: "https://cdn.dummyjson.com/product-images/laptops/apple-macbook-pro-14-inch-space-grey/thumbnail.webp",
  },
  {
    label: "MagSafe Power Bank",
    url: "https://cdn.dummyjson.com/product-images/mobile-accessories/apple-magsafe-battery-pack/thumbnail.webp",
  },
  {
    label: "iPhone 13 Pro",
    url: "https://cdn.dummyjson.com/product-images/smartphones/iphone-13-pro/thumbnail.webp",
  },
];

const ORDER_STATUS_BADGES = {
  Pending: { bg: "bg-amber-50 text-amber-700 ring-amber-600/20", icon: Clock },
  Confirmed: { bg: "bg-sky-50 text-sky-700 ring-sky-600/20", icon: CheckCircle2 },
  Processing: { bg: "bg-purple-50 text-purple-700 ring-purple-600/20", icon: Box },
  Shipped: { bg: "bg-indigo-50 text-indigo-700 ring-indigo-600/20", icon: Truck },
  Delivered: { bg: "bg-emerald-50 text-emerald-700 ring-emerald-600/20", icon: CheckCircle2 },
  Cancelled: { bg: "bg-red-50 text-red-700 ring-red-600/20", icon: XCircle },
};

export default function DemoAdminClient({ slug = "gadget-gear" }) {
  const [authed, setAuthed] = useState(false);
  const [loginEmail, setLoginEmail] = useState("admin@ekhoneit.com");
  const [loginPassword, setLoginPassword] = useState("ekhoneit1234");
  const [tab, setTab] = useState("dashboard");
  const [data, setData] = useState(null);

  // Glow Admin layout state
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [expanded, setExpanded] = useState({
    products: true,
    categories: false,
    inventory: false,
    sales: false,
    accounting: false,
    courier: false,
    marketing: false,
    "landing-page": false,
    cms: false,
    acl: false,
    analytics: false,
    settings: false,
  });

  // Products filter/edit state
  const [search, setSearch] = useState("");
  const [editingProduct, setEditingProduct] = useState(null);
  const [invoiceOrder, setInvoiceOrder] = useState(null);

  // Create Product Form
  const [pName, setPName] = useState("");
  const [pBrand, setPBrand] = useState("VoltGear");
  const [pSku, setPSku] = useState("");
  const [pCatId, setPCatId] = useState(1);
  const [pPrice, setPPrice] = useState("");
  const [pRegPrice, setPRegPrice] = useState("");
  const [pQty, setPQty] = useState("25");
  const [pImageUrl, setPImageUrl] = useState(PRESET_GADGET_IMAGES[0].url);
  const [pDesc, setPDesc] = useState("");
  const [pColIds, setPColIds] = useState([1]);

  // Category Form
  const [catName, setCatName] = useState("");

  // CMS Forms
  const [heroTitle, setHeroTitle] = useState("");
  const [heroBadge, setHeroBadge] = useState("NEW DROP");
  const [heroSub, setHeroSub] = useState("");
  const [heroPrice, setHeroPrice] = useState("");
  const [heroImg, setHeroImg] = useState(PRESET_GADGET_IMAGES[1].url);

  const [bentoTitle, setBentoTitle] = useState("");
  const [bentoCat, setBentoCat] = useState("TECH EDIT");
  const [bentoSub, setBentoSub] = useState("");
  const [bentoImg, setBentoImg] = useState(PRESET_GADGET_IMAGES[2].url);

  useEffect(() => {
    if (typeof window !== "undefined") {
      if (window.sessionStorage.getItem(`softx_admin_auth_${slug}`) === "true") {
        setAuthed(true);
      }
    }
    setData(getDemoData(slug));
    return subscribeDemoData(slug, (updated) => setData(updated));
  }, [slug]);

  const handleLogin = (e) => {
    e.preventDefault();
    if (loginEmail.trim() === "admin@ekhoneit.com" && loginPassword === "ekhoneit1234") {
      setAuthed(true);
      window.sessionStorage.setItem(`softx_admin_auth_${slug}`, "true");
      toast.success("Logged into EkhoneIT Admin Demo!");
    } else {
      toast.error("Invalid demo credentials. Use admin@ekhoneit.com / ekhoneit1234");
    }
  };

  const handleLogout = () => {
    setAuthed(false);
    setUserMenuOpen(false);
    window.sessionStorage.removeItem(`softx_admin_auth_${slug}`);
  };

  const handleFileUpload = (e, setter) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 1500000) {
      toast.error("Please choose an image under 1.5MB for localStorage demo");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setter(reader.result);
        toast.success("Image loaded into local preview");
      }
    };
    reader.readAsDataURL(file);
  };

  const handleCreateProduct = (e) => {
    e.preventDefault();
    if (!pName.trim() || !pPrice) {
      toast.error("Product name and price are required");
      return;
    }
    createDemoProduct(slug, {
      productName: pName.trim(),
      brand: pBrand.trim() || "VoltGear",
      sku: pSku.trim(),
      categoryId: Number(pCatId),
      price: Number(pPrice),
      regularPrice: pRegPrice ? Number(pRegPrice) : Number(pPrice),
      quantity: Number(pQty) || 15,
      imageUrl: pImageUrl,
      description: pDesc.trim(),
      collectionIds: pColIds,
    });
    toast.success("Product created & synced to Frontend Demo!");
    setPName("");
    setPSku("");
    setPPrice("");
    setPRegPrice("");
    setPDesc("");
    setTab("products");
  };

  const handleSaveEdit = (e) => {
    e.preventDefault();
    if (!editingProduct) return;
    updateDemoProduct(slug, editingProduct.id, {
      productName: editingProduct.productName,
      price: Number(editingProduct.price),
      regularPrice: Number(editingProduct.regularPrice),
      quantity: Number(editingProduct.quantity),
      brand: editingProduct.brand,
      categoryId: Number(editingProduct.categoryId),
      status: editingProduct.status,
      images: editingProduct.images,
      description: editingProduct.description,
    });
    toast.success("Product updated & synced to Frontend!");
    setEditingProduct(null);
  };

  const handleReset = () => {
    const fresh = resetDemoData(slug);
    setData(fresh);
    toast.success("Demo data reset to original JSON seed!");
  };

  const metrics = useMemo(() => {
    if (!data) return { revenue: 0, orders: 0, products: 0, stock: 0, statusCounts: {} };
    const statusCounts = {};
    let revenue = 0;
    for (const o of data.orders || []) {
      statusCounts[o.status] = (statusCounts[o.status] || 0) + 1;
      if (o.status !== "Cancelled") revenue += Number(o.grandTotal || 0);
    }
    const stock = (data.products || []).reduce((sum, p) => sum + Number(p.quantity || 0), 0);
    return {
      revenue,
      orders: (data.orders || []).length,
      products: (data.products || []).length,
      stock,
      statusCounts,
    };
  }, [data]);

  const filteredProducts = useMemo(() => {
    if (!data?.products) return [];
    const q = search.trim().toLowerCase();
    if (!q) return data.products;
    return data.products.filter(
      (p) =>
        p.productName.toLowerCase().includes(q) ||
        (p.sku || "").toLowerCase().includes(q) ||
        (p.categoryName || "").toLowerCase().includes(q)
    );
  }, [data, search]);

  if (!authed) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-950 to-slate-900 flex items-center justify-center p-4">
        <div className="bg-white rounded-3xl max-w-md w-full p-7 sm:p-8 shadow-2xl border border-slate-200">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-xl bg-blue-600 text-white flex items-center justify-center">
                <ShieldCheck size={20} />
              </div>
              <div>
                <h1 className="text-lg font-extrabold text-slate-900">EkhoneIT Admin Demo</h1>
                <p className="text-xs text-slate-500">VoltGear BD • Glow-Parity ERP</p>
              </div>
            </div>
            <Link href="/" className="text-xs font-bold text-blue-600 hover:underline">
              Back to EkhoneIT
            </Link>
          </div>

          <div className="mb-5 p-3.5 rounded-2xl bg-blue-50 border border-blue-100 flex items-start gap-2.5 text-xs text-blue-900">
            <KeyRound size={16} className="text-blue-600 shrink-0 mt-0.5" />
            <div>
              <p className="font-bold">Pre-filled Demo Credentials:</p>
              <p className="font-mono mt-0.5">Email: admin@ekhoneit.com</p>
              <p className="font-mono">Pass: ekhoneit1234</p>
            </div>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">Admin Email</label>
              <input
                type="email"
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-blue-500"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">Password</label>
              <input
                type="password"
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-none focus:border-blue-500"
              />
            </div>
            <button
              type="submit"
              className="w-full py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-bold shadow-md shadow-blue-600/20 transition-all cursor-pointer"
            >
              Sign In to Demo Admin Panel
            </button>
          </form>
        </div>
      </div>
    );
  }

  if (!data) return null;

  const selectTab = (id) => {
    setTab(id);
    setMobileOpen(false);
  };

  const navGroups = [
    { id: "dashboard", name: "Dashboard", icon: LayoutDashboard },
    {
      id: "products",
      name: "Products",
      icon: Package,
      sub: [
        { id: "products", name: "All Products", icon: Package },
        { id: "create-product", name: "Create Product", icon: PlusCircle },
      ],
    },
    {
      id: "categories",
      name: "Categories",
      icon: Layers3,
      sub: [
        { id: "main-category", name: "Main Category", icon: Layers3 },
        { id: "categories", name: "Category", icon: ListTree },
        { id: "sub-category", name: "Sub Category", icon: GitBranch },
      ],
    },
    { id: "collections", name: "Collections", icon: Sparkles },
    { id: "brands", name: "Brands", icon: Award },
    { id: "unit", name: "Units", icon: Ruler },
    { id: "variant-attributes", name: "Variant Attributes", icon: Settings2 },
    { id: "warranties", name: "Warranties", icon: ShieldCheck },
    {
      id: "inventory",
      name: "Inventory",
      icon: Boxes,
      sub: [
        { id: "manage-stock", name: "Manage Stock", icon: Boxes },
        { id: "stock-adjustment", name: "Stock Adjustment", icon: RefreshCcw },
      ],
    },
    {
      id: "sales",
      name: "Sales",
      icon: ShoppingCart,
      sub: [
        { id: "orders", name: "Online Orders", icon: ShoppingCart },
        { id: "invoice", name: "Invoices", icon: FileSpreadsheet },
      ],
    },
    {
      id: "accounting",
      name: "Accounting",
      icon: Landmark,
      sub: [
        { id: "accounting", name: "Accounting Dashboard", icon: LayoutDashboard },
        { id: "accounting-heads", name: "Account Heads", icon: ListTree },
        { id: "accounting-transactions", name: "Income & Expense", icon: FileText },
        { id: "accounting-pnl", name: "Profit & Loss (P&L)", icon: Scale },
        { id: "accounting-date", name: "Date-wise Report", icon: Calendar },
        { id: "accounting-courier", name: "Courier-wise Sales", icon: Truck },
      ],
    },
    {
      id: "courier",
      name: "Courier",
      icon: BaggageClaim,
      sub: [
        { id: "steadfast", name: "SteadFast", icon: Truck },
        { id: "pathao", name: "Pathao", icon: Truck },
      ],
    },
    {
      id: "marketing",
      name: "Marketing",
      icon: BadgePercent,
      sub: [{ id: "discount", name: "Discounts", icon: Scissors }],
    },
    {
      id: "landing-page",
      name: "Build Landing Page",
      icon: LayoutTemplate,
      sub: [
        { id: "landing-pages", name: "All Landing Pages", icon: LayoutTemplate },
        { id: "landing-pages-create", name: "Create Landing Page", icon: PlusCircle },
      ],
    },
    { id: "customers", name: "Customers", icon: Users },
    {
      id: "cms",
      name: "CMS",
      icon: FileText,
      sub: [
        { id: "cms", name: "Hero Section", icon: FileText },
        { id: "popup-banner", name: "Popup Banner", icon: Sparkles },
        { id: "cms", name: "Landing Page (Bento)", icon: LayoutDashboard },
        { id: "testimonials", name: "Testimonials", icon: UsersRound },
        { id: "our-store", name: "Our Stores", icon: Store },
        { id: "settings", name: "Contact", icon: Phone },
        { id: "enquiry-us", name: "Enquiries", icon: MailQuestion },
      ],
    },
    {
      id: "acl",
      name: "Access Control",
      icon: Shield,
      sub: [
        { id: "admin-management", name: "All Users", icon: ShieldCheck },
        { id: "role-management", name: "Role Manage", icon: Shield },
        { id: "create-role", name: "Role Create", icon: Key },
        { id: "create-permissions", name: "Permissions", icon: Key },
      ],
    },
    {
      id: "analytics",
      name: "Analytics & Tracking",
      icon: ChartColumn,
      sub: [{ id: "google-analytics", name: "Google Analytics", icon: BarChart3 }],
    },
    {
      id: "settings",
      name: "Settings",
      icon: Settings,
      sub: [
        { id: "settings", name: "My Account", icon: Settings },
        { id: "branding-settings", name: "Branding & Colors", icon: Palette },
        { id: "duplicate-order-settings", name: "Duplicate Orders", icon: CopyCheck },
      ],
    },
  ];

  const SidebarBody = ({ isMobile = false }) => (
    <div className="flex flex-col h-full bg-white rounded-xl overflow-hidden">
      {/* Brand Header */}
      <div className="flex-shrink-0 p-5 border-b border-gray-100 flex items-center justify-center relative">
        {isMobile && (
          <button
            onClick={() => setMobileOpen(false)}
            className="absolute right-3 p-2 rounded-lg hover:bg-gray-100 cursor-pointer"
          >
            <X className="w-5 h-5 text-gray-600" />
          </button>
        )}
        {sidebarCollapsed && !isMobile ? (
          <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center shadow-md">
            <Cpu className="w-5 h-5 text-white" />
          </div>
        ) : (
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-600 to-slate-900 text-white flex items-center justify-center shadow-sm">
              <Cpu size={18} />
            </div>
            <div>
              <span className="text-base font-extrabold text-slate-900 block leading-none">
                {data.storeSettings.siteTitle}
              </span>
              <span className="text-[10px] font-bold text-blue-600 uppercase tracking-wider">
                Admin Panel
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Exact 19-Group Glow Admin Navigation */}
      <nav className="flex-1 overflow-y-auto p-3 space-y-1 text-xs">
        {navGroups.map((grp) => {
          const Icon = grp.icon;
          if (!grp.sub) {
            const active = tab === grp.id;
            return (
              <button
                key={grp.id}
                onClick={() => selectTab(grp.id)}
                className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl font-bold transition-colors cursor-pointer ${
                  active
                    ? "bg-blue-600 text-white shadow-sm"
                    : "text-slate-700 hover:bg-blue-50 hover:text-blue-700"
                }`}
              >
                <Icon size={16} />
                {(!sidebarCollapsed || isMobile) && <span>{grp.name}</span>}
              </button>
            );
          }

          const isOpen = Boolean(expanded[grp.id]);
          return (
            <div key={grp.id}>
              <button
                onClick={() => setExpanded((p) => ({ ...p, [grp.id]: !p[grp.id] }))}
                className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl font-bold text-slate-700 hover:bg-slate-50 cursor-pointer"
              >
                <span className="flex items-center gap-3">
                  <Icon size={16} />
                  {(!sidebarCollapsed || isMobile) && <span>{grp.name}</span>}
                </span>
                {(!sidebarCollapsed || isMobile) && (
                  <ChevronDown
                    size={13}
                    className={`transition-transform ${isOpen ? "rotate-180" : ""}`}
                  />
                )}
              </button>
              {isOpen && (!sidebarCollapsed || isMobile) && (
                <div className="pl-4 space-y-0.5 mt-0.5">
                  {grp.sub.map((s) => {
                    const SubIcon = s.icon;
                    const active = tab === s.id;
                    return (
                      <button
                        key={s.name}
                        onClick={() => selectTab(s.id)}
                        className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg font-semibold cursor-pointer ${
                          active
                            ? "bg-blue-50 text-blue-700 font-bold"
                            : "text-slate-600 hover:bg-slate-50"
                        }`}
                      >
                        <SubIcon size={14} />
                        <span>{s.name}</span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </nav>

      {/* Sidebar Bottom */}
      <div className="p-3 border-t border-gray-100 space-y-2">
        <button
          onClick={handleReset}
          className="w-full py-2 px-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
        >
          <RotateCcw size={14} />
          {(!sidebarCollapsed || isMobile) && <span>Reset Demo Data</span>}
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F5F7FA] font-sans text-slate-800">
      {/* Mobile Sidebar */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-sm"
            onClick={() => setMobileOpen(false)}
          />
          <div className="fixed inset-y-0 left-0 w-72 max-w-[85vw] p-3 flex flex-col">
            <SidebarBody isMobile />
          </div>
        </div>
      )}

      {/* Desktop Floating White Sidebar (Exact Glow Style) */}
      <aside
        className={`hidden lg:fixed lg:inset-y-0 lg:z-40 lg:flex lg:flex-col transition-all duration-300 ease-in-out m-4 rounded-xl bg-white border border-gray-100/50 shadow-[0_8px_20px_rgb(0,0,0,0.08)] ${
          sidebarCollapsed ? "lg:w-20" : "lg:w-64"
        }`}
      >
        <SidebarBody />
      </aside>

      {/* Main Content Wrapper */}
      <div className={`transition-all duration-300 ${sidebarCollapsed ? "lg:pl-24" : "lg:pl-72"}`}>
        {/* Glow Floating Topbar */}
        <div className="sticky top-0 z-30 bg-white border border-slate-200 shadow-sm mx-4 sm:mx-7 my-3 rounded-xl">
          <div className="flex h-14 items-center justify-between px-4 gap-3">
            <div className="flex items-center gap-3">
              <button
                onClick={() => setSidebarCollapsed((p) => !p)}
                className="hidden lg:inline-flex h-10 w-10 items-center justify-center text-gray-500 hover:bg-gray-100 rounded-lg cursor-pointer"
              >
                <Menu className="h-5 w-5" />
              </button>
              <button
                onClick={() => setMobileOpen(true)}
                className="lg:hidden inline-flex h-10 w-10 items-center justify-center text-gray-700 hover:bg-gray-100 rounded-lg cursor-pointer"
              >
                <Menu className="h-5 w-5" />
              </button>

              <Link
                href={`/frontend-demo/${slug}`}
                target="_blank"
                className="group flex items-center gap-2 px-3.5 py-2 rounded-lg border border-blue-600/20 text-blue-600 hover:bg-blue-600 hover:text-white transition-all text-xs font-bold tracking-wide uppercase shadow-sm"
              >
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-600 opacity-75 group-hover:bg-white"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-blue-600 group-hover:bg-white"></span>
                </span>
                <span>Website Live</span>
              </Link>
            </div>

            {/* Center Notice (Glow Marquee) */}
            <div className="hidden md:flex flex-1 justify-center mx-4 overflow-hidden">
              <div className="w-full max-w-4xl">
                <Marquee pauseOnHover speed={55} gradient gradientColor="white" gradientWidth={40}>
                  <span className="text-xs font-semibold text-blue-700 whitespace-nowrap mr-12">
                    ⚡ Notice: Updates made from this EkhoneIT Admin Panel reflect immediately on the live Frontend Demo via your browser&apos;s localStorage.
                  </span>
                </Marquee>
              </div>
            </div>

            {/* User Menu */}
            <div className="relative">
              <button
                onClick={() => setUserMenuOpen((p) => !p)}
                className="flex items-center gap-2 h-10 px-2.5 rounded-lg hover:bg-gray-100 cursor-pointer"
              >
                <div className="w-8 h-8 bg-gradient-to-br from-blue-600 to-slate-900 rounded flex items-center justify-center shadow-sm">
                  <span className="text-white font-semibold text-xs">SA</span>
                </div>
                <ChevronDown className="h-4 w-4 text-gray-600" />
              </button>

              {userMenuOpen && (
                <div className="absolute right-0 mt-2 w-56 rounded-xl shadow-2xl bg-white border border-gray-200 z-50 overflow-hidden">
                  <div className="px-4 py-3 bg-slate-50 border-b border-gray-200">
                    <p className="font-bold text-gray-900 text-xs">EkhoneIT Demo Admin</p>
                    <p className="text-[11px] text-gray-500">admin@ekhoneit.com</p>
                  </div>
                  <Link
                    href="/"
                    className="block px-4 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                  >
                    Back to EkhoneIT Home
                  </Link>
                  <button
                    onClick={handleLogout}
                    className="w-full flex items-center gap-2 px-4 py-2.5 text-xs font-semibold text-red-600 hover:bg-red-50 border-t border-gray-100 cursor-pointer"
                  >
                    <LogOut className="h-4 w-4" />
                    <span>Sign out</span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* MAIN PANEL */}
        <main className="py-4 px-4 sm:px-7 space-y-6">
          {/* TAB 1: EXACT GLOW DASHBOARD WITH RECHARTS */}
          {tab === "dashboard" && (
            <GlowDashboardView data={data} onNavigate={(nextTab) => selectTab(nextTab)} />
          )}

          {/* TAB 2: ALL PRODUCTS */}
          {tab === "products" && (
            <div className="bg-white rounded-2xl border border-slate-200 p-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
                <div>
                  <h2 className="text-lg font-extrabold text-slate-900">
                    All Products ({filteredProducts.length})
                  </h2>
                  <p className="text-xs text-slate-500">
                    Create, edit, or delete products — changes reflect immediately in Frontend Demo.
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <div className="relative">
                    <Search
                      size={14}
                      className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                    />
                    <input
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      placeholder="Search SKU or name..."
                      className="pl-8 pr-3 py-2 rounded-xl border border-slate-200 text-xs focus:outline-none focus:border-blue-500"
                    />
                  </div>
                  <button
                    onClick={() => selectTab("create-product")}
                    className="px-3.5 py-2 rounded-xl bg-blue-600 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                  >
                    <PlusCircle size={14} />
                    <span>Add Product</span>
                  </button>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 text-slate-500">
                      <th className="py-3 font-bold">Product</th>
                      <th className="py-3 font-bold">Category</th>
                      <th className="py-3 font-bold">Price</th>
                      <th className="py-3 font-bold">Stock</th>
                      <th className="py-3 font-bold">Status</th>
                      <th className="py-3 font-bold text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredProducts.map((p) => (
                      <tr key={p.id} className="hover:bg-slate-50/80">
                        <td className="py-3 flex items-center gap-3">
                          <Image
                            src={p.images?.[0] || ""}
                            alt={p.productName}
                            width={42}
                            height={42}
                            className="rounded-lg bg-slate-100 object-contain p-1 shrink-0"
                          />
                          <div>
                            <p className="font-bold text-slate-900 line-clamp-1">{p.productName}</p>
                            <p className="text-[11px] font-mono text-slate-400">{p.sku}</p>
                          </div>
                        </td>
                        <td className="py-3 font-semibold text-slate-600">{p.categoryName}</td>
                        <td className="py-3 font-extrabold text-slate-900">
                          ৳{Number(p.price).toLocaleString()}
                        </td>
                        <td className="py-3 font-bold">{p.quantity}</td>
                        <td className="py-3">
                          <button
                            onClick={() => {
                              updateDemoProduct(slug, p.id, { status: !p.status });
                              toast.success("Product visibility updated");
                            }}
                            className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold cursor-pointer ${
                              p.status !== false
                                ? "bg-emerald-50 text-emerald-700"
                                : "bg-slate-100 text-slate-500"
                            }`}
                          >
                            {p.status !== false ? "Active" : "Hidden"}
                          </button>
                        </td>
                        <td className="py-3 text-right space-x-1.5">
                          <button
                            onClick={() => setEditingProduct({ ...p })}
                            className="p-1.5 rounded-lg bg-blue-50 text-blue-600 hover:bg-blue-100 cursor-pointer"
                          >
                            <Edit3 size={14} />
                          </button>
                          <button
                            onClick={() => {
                              deleteDemoProduct(slug, p.id);
                              toast.success(`Deleted "${p.productName}"`);
                            }}
                            className="p-1.5 rounded-lg bg-rose-50 text-rose-600 hover:bg-rose-100 cursor-pointer"
                          >
                            <Trash2 size={14} />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB 3: CREATE PRODUCT */}
          {tab === "create-product" && (
            <div className="bg-white rounded-2xl border border-slate-200 p-6 max-w-3xl">
              <h2 className="text-lg font-extrabold text-slate-900 mb-1">Create Demo Product</h2>
              <p className="text-xs text-slate-500 mb-5">
                Saved directly to your browser&apos;s <code className="font-mono">localStorage</code>{" "}
                — instantly visible in Frontend Demo.
              </p>

              <form onSubmit={handleCreateProduct} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs font-bold text-slate-700 block mb-1">
                      Product Name *
                    </label>
                    <input
                      required
                      value={pName}
                      onChange={(e) => setPName(e.target.value)}
                      placeholder="e.g. Keychron K2 Pro Mechanical Keyboard"
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-bold text-slate-700 block mb-1">Category *</label>
                    <select
                      value={pCatId}
                      onChange={(e) => setPCatId(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                    >
                      {data.categories.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div>
                    <label className="text-xs font-bold text-slate-700 block mb-1">
                      Sale Price (৳) *
                    </label>
                    <input
                      required
                      type="number"
                      value={pPrice}
                      onChange={(e) => setPPrice(e.target.value)}
                      placeholder="8500"
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-bold text-slate-700 block mb-1">
                      Regular Price (৳)
                    </label>
                    <input
                      type="number"
                      value={pRegPrice}
                      onChange={(e) => setPRegPrice(e.target.value)}
                      placeholder="9900"
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-bold text-slate-700 block mb-1">Stock Qty</label>
                    <input
                      type="number"
                      value={pQty}
                      onChange={(e) => setPQty(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-bold text-slate-700 block mb-1">Brand</label>
                    <input
                      value={pBrand}
                      onChange={(e) => setPBrand(e.target.value)}
                      placeholder="Keychron"
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1.5">
                    Product Image (URL, Upload, or Quick Preset)
                  </label>
                  <div className="flex flex-wrap gap-2 mb-2.5">
                    {PRESET_GADGET_IMAGES.map((img) => (
                      <button
                        type="button"
                        key={img.label}
                        onClick={() => setPImageUrl(img.url)}
                        className={`p-1.5 rounded-xl border text-[10px] font-bold flex items-center gap-1.5 cursor-pointer ${
                          pImageUrl === img.url
                            ? "border-blue-600 bg-blue-50 text-blue-700"
                            : "border-slate-200 text-slate-600"
                        }`}
                      >
                        <Image src={img.url} alt={img.label} width={24} height={24} className="object-contain" />
                        <span>{img.label}</span>
                      </button>
                    ))}
                  </div>
                  <div className="flex flex-col sm:flex-row gap-2">
                    <input
                      value={pImageUrl}
                      onChange={(e) => setPImageUrl(e.target.value)}
                      placeholder="https://..."
                      className="flex-1 px-3 py-2 rounded-xl border border-slate-200 text-xs font-mono"
                    />
                    <label className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-bold text-slate-700 cursor-pointer">
                      <Upload size={14} />
                      <span>Upload Local File</span>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => handleFileUpload(e, setPImageUrl)}
                      />
                    </label>
                  </div>
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1.5">
                    Show in Collections
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {data.collections.map((col) => {
                      const checked = pColIds.includes(col.id);
                      return (
                        <button
                          type="button"
                          key={col.id}
                          onClick={() =>
                            setPColIds((prev) =>
                              checked ? prev.filter((x) => x !== col.id) : [...prev, col.id]
                            )
                          }
                          className={`px-3 py-1.5 rounded-xl text-xs font-bold border flex items-center gap-1.5 cursor-pointer ${
                            checked
                              ? "bg-blue-600 text-white border-blue-600"
                              : "bg-white text-slate-700 border-slate-200"
                          }`}
                        >
                          {checked && <Check size={12} />}
                          <span>{col.name}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <label className="text-xs font-bold text-slate-700 block mb-1">Description</label>
                  <textarea
                    rows={3}
                    value={pDesc}
                    onChange={(e) => setPDesc(e.target.value)}
                    placeholder="Key features, warranty, and highlights..."
                    className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
                  />
                </div>

                <button
                  type="submit"
                  className="px-6 py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-bold shadow-md cursor-pointer"
                >
                  Save & Publish to Storefront
                </button>
              </form>
            </div>
          )}

          {/* TAB 4: CATEGORIES & COLLECTIONS */}
          {(tab === "categories" || tab === "collections") && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
                <h2 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
                  <ListTree size={16} className="text-blue-600" />
                  <span>Categories</span>
                </h2>
                <div className="flex gap-2">
                  <input
                    value={catName}
                    onChange={(e) => setCatName(e.target.value)}
                    placeholder="New category name..."
                    className="flex-1 px-3 py-2 rounded-xl border border-slate-200 text-xs"
                  />
                  <button
                    onClick={() => {
                      if (!catName.trim()) return;
                      createDemoCategory(slug, { name: catName.trim() });
                      setCatName("");
                      toast.success("Category created");
                    }}
                    className="px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-bold cursor-pointer"
                  >
                    Add
                  </button>
                </div>
                <div className="divide-y divide-slate-100">
                  {data.categories.map((c) => (
                    <div key={c.id} className="py-2.5 flex items-center justify-between text-xs">
                      <span className="font-bold text-slate-800">{c.name}</span>
                      <button
                        onClick={() => {
                          deleteDemoCategory(slug, c.id);
                          toast.success("Category removed");
                        }}
                        className="p-1.5 text-rose-500 hover:bg-rose-50 rounded-lg cursor-pointer"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
                <h2 className="text-base font-extrabold text-slate-900 flex items-center gap-2">
                  <Sparkles size={16} className="text-blue-600" />
                  <span>Collections & Product Mapping</span>
                </h2>
                {data.collections.map((col) => (
                  <div key={col.id} className="p-3.5 rounded-xl border border-slate-200 space-y-2">
                    <p className="text-xs font-extrabold text-blue-700">{col.name}</p>
                    <div className="flex flex-wrap gap-1.5">
                      {data.products.slice(0, 8).map((p) => {
                        const active = (col.productIds || []).includes(p.id);
                        return (
                          <button
                            key={p.id}
                            onClick={() => toggleProductInCollection(slug, col.id, p.id)}
                            className={`px-2 py-1 rounded-lg text-[10px] font-bold border cursor-pointer ${
                              active
                                ? "bg-blue-600 text-white border-blue-600"
                                : "bg-slate-50 text-slate-600 border-slate-200"
                            }`}
                          >
                            {p.productName.slice(0, 22)}...
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 5: HERO & BENTO CMS */}
          {tab === "cms" && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
                <h2 className="text-base font-extrabold text-slate-900">Hero Slider Manager</h2>
                <div className="space-y-2.5 p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                  <input
                    value={heroTitle}
                    onChange={(e) => setHeroTitle(e.target.value)}
                    placeholder="Headline"
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs bg-white"
                  />
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      value={heroBadge}
                      onChange={(e) => setHeroBadge(e.target.value)}
                      placeholder="Badge"
                      className="px-3 py-2 rounded-lg border border-slate-200 text-xs bg-white"
                    />
                    <input
                      value={heroPrice}
                      onChange={(e) => setHeroPrice(e.target.value)}
                      placeholder="Price (optional)"
                      type="number"
                      className="px-3 py-2 rounded-lg border border-slate-200 text-xs bg-white"
                    />
                  </div>
                  <input
                    value={heroSub}
                    onChange={(e) => setHeroSub(e.target.value)}
                    placeholder="Subtitle..."
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs bg-white"
                  />
                  <input
                    value={heroImg}
                    onChange={(e) => setHeroImg(e.target.value)}
                    placeholder="Image URL"
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs bg-white font-mono"
                  />
                  <button
                    onClick={() => {
                      if (!heroTitle.trim()) return toast.error("Title required");
                      addHeroSlide(slug, {
                        title: heroTitle,
                        badge: heroBadge,
                        sub_title: heroSub,
                        price: heroPrice,
                        image: heroImg,
                      });
                      setHeroTitle("");
                      setHeroSub("");
                      toast.success("Hero slide added & synced!");
                    }}
                    className="w-full py-2 rounded-lg bg-blue-600 text-white text-xs font-bold cursor-pointer"
                  >
                    Add Hero Slide
                  </button>
                </div>

                <div className="space-y-2">
                  {data.heroSliders.map((s) => (
                    <div
                      key={s.id}
                      className="flex items-center justify-between p-2.5 rounded-xl border border-slate-200 text-xs"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <Image
                          src={s.image}
                          alt={s.title}
                          width={38}
                          height={38}
                          className="rounded-lg bg-slate-100 object-contain p-1"
                        />
                        <span className="font-bold truncate">{s.title}</span>
                      </div>
                      <button
                        onClick={() => {
                          deleteHeroSlide(slug, s.id);
                          toast.success("Slide removed");
                        }}
                        className="p-1.5 text-rose-500 hover:bg-rose-50 rounded-lg cursor-pointer"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
                <h2 className="text-base font-extrabold text-slate-900">
                  Bento Image Gallery (5-Card Grid)
                </h2>
                <div className="space-y-2.5 p-3.5 rounded-xl bg-slate-50 border border-slate-200">
                  <input
                    value={bentoTitle}
                    onChange={(e) => setBentoTitle(e.target.value)}
                    placeholder="Bento Card Title"
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs bg-white"
                  />
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      value={bentoCat}
                      onChange={(e) => setBentoCat(e.target.value)}
                      placeholder="Category Pill"
                      className="px-3 py-2 rounded-lg border border-slate-200 text-xs bg-white"
                    />
                    <input
                      value={bentoSub}
                      onChange={(e) => setBentoSub(e.target.value)}
                      placeholder="Subtitle"
                      className="px-3 py-2 rounded-lg border border-slate-200 text-xs bg-white"
                    />
                  </div>
                  <input
                    value={bentoImg}
                    onChange={(e) => setBentoImg(e.target.value)}
                    placeholder="Image URL"
                    className="w-full px-3 py-2 rounded-lg border border-slate-200 text-xs bg-white font-mono"
                  />
                  <button
                    onClick={() => {
                      if (!bentoTitle.trim()) return toast.error("Title required");
                      addBentoCard(slug, {
                        title: bentoTitle,
                        category: bentoCat,
                        sub_title: bentoSub,
                        image: bentoImg,
                      });
                      setBentoTitle("");
                      setBentoSub("");
                      toast.success("Bento card added!");
                    }}
                    className="w-full py-2 rounded-lg bg-blue-600 text-white text-xs font-bold cursor-pointer"
                  >
                    Add Bento Card
                  </button>
                </div>

                <div className="space-y-2">
                  {data.bentoCards.map((b) => (
                    <div
                      key={b.id}
                      className="flex items-center justify-between p-2.5 rounded-xl border border-slate-200 text-xs"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <Image
                          src={b.image}
                          alt={b.title}
                          width={38}
                          height={38}
                          className="rounded-lg bg-slate-100 object-contain p-1"
                        />
                        <span className="font-bold truncate">{b.title}</span>
                      </div>
                      <button
                        onClick={() => {
                          deleteBentoCard(slug, b.id);
                          toast.success("Bento card removed");
                        }}
                        className="p-1.5 text-rose-500 hover:bg-rose-50 rounded-lg cursor-pointer"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 6: ORDERS & INVOICES */}
          {tab === "orders" && (
            <div className="bg-white rounded-2xl border border-slate-200 p-5">
              <h2 className="text-lg font-extrabold text-slate-900 mb-1">
                Online Orders & Invoices ({data.orders.length})
              </h2>
              <p className="text-xs text-slate-500 mb-4">
                Any checkout placed on Frontend Demo appears here immediately.
              </p>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-200 text-slate-500">
                      <th className="py-3 font-bold">Order #</th>
                      <th className="py-3 font-bold">Customer</th>
                      <th className="py-3 font-bold">Phone</th>
                      <th className="py-3 font-bold">Grand Total</th>
                      <th className="py-3 font-bold">Status</th>
                      <th className="py-3 font-bold text-right">Invoice</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {data.orders.map((o) => (
                      <tr key={o.id}>
                        <td className="py-3 font-mono font-bold text-blue-600">{o.orderNumber}</td>
                        <td className="py-3 font-bold">{o.customerName}</td>
                        <td className="py-3 text-slate-600">{o.phone}</td>
                        <td className="py-3 font-extrabold">
                          ৳{Number(o.grandTotal).toLocaleString()}
                        </td>
                        <td className="py-3">
                          <select
                            value={o.status}
                            onChange={(e) => {
                              updateDemoOrderStatus(slug, o.id, e.target.value);
                              toast.success(`Order ${o.orderNumber} -> ${e.target.value}`);
                            }}
                            className="px-2.5 py-1 rounded-lg border border-slate-200 text-xs font-bold"
                          >
                            {["Pending", "Confirmed", "Processing", "Shipped", "Delivered", "Cancelled"].map(
                              (st) => (
                                <option key={st} value={st}>
                                  {st}
                                </option>
                              )
                            )}
                          </select>
                        </td>
                        <td className="py-3 text-right">
                          <button
                            onClick={() => setInvoiceOrder(o)}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-blue-50 text-blue-700 font-bold cursor-pointer"
                          >
                            <FileText size={13} />
                            <span>Invoice</span>
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB 7: STORE SETTINGS */}
          {tab === "settings" && (
            <div className="bg-white rounded-2xl border border-slate-200 p-6 max-w-xl space-y-4">
              <h2 className="text-lg font-extrabold text-slate-900">Store Settings</h2>
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">Store Title</label>
                <input
                  value={data.storeSettings.siteTitle}
                  onChange={(e) => updateStoreSettings(slug, { siteTitle: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">Phone</label>
                <input
                  value={data.storeSettings.phone}
                  onChange={(e) => updateStoreSettings(slug, { phone: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">Email</label>
                <input
                  value={data.storeSettings.email}
                  onChange={(e) => updateStoreSettings(slug, { email: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
                />
              </div>
              <div>
                <label className="text-xs font-bold text-slate-700 block mb-1">Address</label>
                <input
                  value={data.storeSettings.address}
                  onChange={(e) => updateStoreSettings(slug, { address: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-xl border border-slate-200 text-sm"
                />
              </div>
              <p className="text-xs text-emerald-600 font-semibold">
                Changes auto-save to localStorage and sync immediately to Frontend Demo.
              </p>
            </div>
          )}

          {/* ALL REMAINING GLOW ADMIN MODULES */}
          {![
            "dashboard",
            "products",
            "create-product",
            "categories",
            "collections",
            "cms",
            "orders",
            "settings",
          ].includes(tab) && (
            <DemoAdminExtraViews
              slug={slug}
              tab={tab}
              data={data}
              onOpenInvoice={(ord) => setInvoiceOrder(ord)}
            />
          )}
        </main>
      </div>

      {/* EDIT PRODUCT MODAL */}
      {editingProduct && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-4">
              <h3 className="text-base font-extrabold">Edit Product</h3>
              <button
                onClick={() => setEditingProduct(null)}
                className="p-1 rounded-lg hover:bg-slate-100 cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>
            <form onSubmit={handleSaveEdit} className="space-y-3">
              <div>
                <label className="text-xs font-bold block mb-1">Product Name</label>
                <input
                  required
                  value={editingProduct.productName}
                  onChange={(e) =>
                    setEditingProduct({ ...editingProduct, productName: e.target.value })
                  }
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                />
              </div>
              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="text-xs font-bold block mb-1">Price (৳)</label>
                  <input
                    type="number"
                    value={editingProduct.price}
                    onChange={(e) =>
                      setEditingProduct({ ...editingProduct, price: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold block mb-1">Regular (৳)</label>
                  <input
                    type="number"
                    value={editingProduct.regularPrice}
                    onChange={(e) =>
                      setEditingProduct({ ...editingProduct, regularPrice: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold block mb-1">Stock</label>
                  <input
                    type="number"
                    value={editingProduct.quantity}
                    onChange={(e) =>
                      setEditingProduct({ ...editingProduct, quantity: e.target.value })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm"
                  />
                </div>
              </div>
              <button
                type="submit"
                className="w-full py-2.5 rounded-xl bg-blue-600 text-white text-sm font-bold cursor-pointer"
              >
                Save Changes
              </button>
            </form>
          </div>
        </div>
      )}

      {/* INVOICE PREVIEW MODAL */}
      {invoiceOrder && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-200 pb-3">
              <div>
                <h3 className="text-lg font-black text-slate-900">
                  {data.storeSettings.siteTitle} — INVOICE
                </h3>
                <p className="text-xs text-slate-500">
                  {invoiceOrder.orderNumber} • {new Date(invoiceOrder.createdAt).toLocaleString()}
                </p>
              </div>
              <button
                onClick={() => setInvoiceOrder(null)}
                className="p-1.5 rounded-lg hover:bg-slate-100 cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>
            <div className="text-xs space-y-1 text-slate-700">
              <p>
                <strong>Customer:</strong> {invoiceOrder.customerName} ({invoiceOrder.phone})
              </p>
              <p>
                <strong>Address:</strong> {invoiceOrder.address}
              </p>
              <p>
                <strong>Payment:</strong> {invoiceOrder.paymentMethod} • Status:{" "}
                <strong>{invoiceOrder.status}</strong>
              </p>
            </div>
            <div className="border-t border-b border-slate-200 py-3 space-y-2 text-xs">
              {invoiceOrder.items.map((it, i) => (
                <div key={i} className="flex justify-between">
                  <span>
                    {it.productName} × {it.quantity}
                  </span>
                  <span className="font-bold">
                    ৳{(Number(it.price) * it.quantity).toLocaleString()}
                  </span>
                </div>
              ))}
            </div>
            <div className="flex justify-between text-sm font-black text-blue-700">
              <span>Grand Total</span>
              <span>৳{Number(invoiceOrder.grandTotal).toLocaleString()}</span>
            </div>
            <button
              onClick={() => window.print()}
              className="w-full py-2.5 rounded-xl bg-slate-900 text-white text-xs font-bold flex items-center justify-center gap-2 cursor-pointer"
            >
              <Printer size={14} />
              <span>Print Invoice</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
