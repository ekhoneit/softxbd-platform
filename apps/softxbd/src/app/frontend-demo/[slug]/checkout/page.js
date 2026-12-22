"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { useParams } from "next/navigation";
import { toast } from "react-hot-toast";
import { CheckCircle2, ShieldCheck, Truck } from "lucide-react";
import DemoShell, { buildDemoHref } from "@/components/DemoStore/DemoShell";
import {
  getDemoData,
  getDemoCart,
  saveDemoCart,
  placeDemoOrder,
} from "@/lib/demoStore";

export default function DemoCheckoutPage() {
  const { slug } = useParams();
  const [data, setData] = useState(null);
  const [cart, setCart] = useState([]);
  const [placedOrder, setPlacedOrder] = useState(null);

  const [customerName, setCustomerName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [address, setAddress] = useState("");
  const [area, setArea] = useState("Inside Dhaka");
  const [paymentMethod, setPaymentMethod] = useState("COD");

  useEffect(() => {
    setData(getDemoData(slug));
    setCart(getDemoCart(slug));
  }, [slug]);

  if (!data) return null;

  const subtotal = cart.reduce((sum, i) => sum + Number(i.price) * i.quantity, 0);
  const shippingCost =
    area === "Inside Dhaka"
      ? Number(data.storeSettings?.insideDhakaCharge ?? 70)
      : Number(data.storeSettings?.outsideDhakaCharge ?? 130);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (cart.length === 0) return toast.error("Your cart is empty");
    if (!customerName.trim() || !phone.trim() || !address.trim()) {
      return toast.error("Please fill in required delivery fields");
    }

    const order = placeDemoOrder(slug, {
      customerName: customerName.trim(),
      phone: phone.trim(),
      email: email.trim() || "customer@ekhoneit.com",
      address: address.trim(),
      area,
      paymentMethod,
      subtotal,
      shippingCost,
      grandTotal: subtotal + shippingCost,
      items: cart,
    });
    saveDemoCart(slug, []);
    setCart([]);
    setPlacedOrder(order);
    toast.success(`Order ${order.orderNumber} confirmed!`);
  };

  if (placedOrder) {
    return (
      <DemoShell slug={slug}>
        <div className="max-w-xl mx-auto px-4 py-16 text-center">
          <div className="bg-white rounded-3xl border border-slate-200 p-8 shadow-sm">
            <div className="w-14 h-14 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto mb-4">
              <CheckCircle2 size={30} />
            </div>
            <h1 className="text-2xl font-extrabold text-slate-900">Order Confirmed!</h1>
            <p className="text-sm text-slate-600 mt-2">
              Order Number: <strong className="font-mono text-blue-600">{placedOrder.orderNumber}</strong>
            </p>
            <p className="text-xs text-slate-500 mt-1">
              Saved in your browser localStorage — visible immediately in Admin Demo → Orders.
            </p>
            <div className="mt-6 flex flex-col sm:flex-row gap-3 justify-center">
              <Link
                href={buildDemoHref(slug, `/track-order?order=${placedOrder.orderNumber}`)}
                className="px-5 py-2.5 rounded-xl bg-blue-600 text-white text-xs font-bold"
              >
                Track This Order
              </Link>
              <Link
                href={`/admin-demo/${slug}`}
                className="px-5 py-2.5 rounded-xl bg-slate-900 text-white text-xs font-bold"
              >
                View in Admin Panel
              </Link>
            </div>
          </div>
        </div>
      </DemoShell>
    );
  }

  return (
    <DemoShell slug={slug}>
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mb-6">Checkout</h1>

        {cart.length === 0 ? (
          <div className="bg-white rounded-3xl border border-slate-200 p-12 text-center">
            <p className="text-sm font-semibold text-slate-600">Your cart is currently empty.</p>
            <Link
              href={buildDemoHref(slug, "/product")}
              className="inline-block mt-4 px-5 py-2.5 rounded-xl bg-blue-600 text-white text-xs font-bold"
            >
              Browse Products
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-7 bg-white rounded-3xl border border-slate-200 p-6 space-y-4">
              <h2 className="text-base font-extrabold text-slate-900">Shipping Information</h2>
              <div>
                <label className="text-xs font-bold block mb-1">Full Name *</label>
                <input
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Enter your full name"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold block mb-1">Mobile Number *</label>
                  <input
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="017XXXXXXXX"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold block mb-1">Email</label>
                  <input
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                  />
                </div>
              </div>
              <div>
                <label className="text-xs font-bold block mb-1">Full Delivery Address *</label>
                <input
                  required
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="House, Road, Area, District"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-bold block mb-1">Delivery Area</label>
                  <select
                    value={area}
                    onChange={(e) => setArea(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm"
                  >
                    <option value="Inside Dhaka">Inside Dhaka (৳70)</option>
                    <option value="Outside Dhaka">Outside Dhaka (৳130)</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs font-bold block mb-1">Payment Method</label>
                  <select
                    value={paymentMethod}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm"
                  >
                    <option value="COD">Cash on Delivery</option>
                    <option value="OnlinePayment">bKash / Nagad / Card</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="lg:col-span-5 bg-white rounded-3xl border border-slate-200 p-6 space-y-4 h-fit">
              <h2 className="text-base font-extrabold text-slate-900">Order Summary</h2>
              <div className="space-y-3 max-h-64 overflow-y-auto">
                {cart.map((it) => (
                  <div key={it.productId} className="flex items-center gap-3 text-xs">
                    <Image
                      src={it.image}
                      alt={it.productName}
                      width={44}
                      height={44}
                      className="rounded-lg bg-slate-50 object-contain p-1"
                    />
                    <div className="flex-1 min-w-0">
                      <p className="font-bold truncate">{it.productName}</p>
                      <p className="text-slate-500">Qty: {it.quantity}</p>
                    </div>
                    <span className="font-extrabold">
                      ৳{(Number(it.price) * it.quantity).toLocaleString()}
                    </span>
                  </div>
                ))}
              </div>
              <div className="border-t border-slate-200 pt-3 space-y-1.5 text-xs">
                <div className="flex justify-between">
                  <span className="text-slate-500">Subtotal</span>
                  <span className="font-bold">৳{subtotal.toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500 flex items-center gap-1">
                    <Truck size={13} /> Shipping ({area})
                  </span>
                  <span className="font-bold">৳{shippingCost.toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-base font-black text-blue-600 pt-2 border-t border-slate-100">
                  <span>Grand Total</span>
                  <span>৳{(subtotal + shippingCost).toLocaleString()}</span>
                </div>
              </div>
              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-bold shadow-md cursor-pointer"
              >
                Place Order
              </button>
              <p className="text-[11px] text-slate-400 flex items-center justify-center gap-1">
                <ShieldCheck size={13} /> Demo Sandbox Checkout (No real payment charged)
              </p>
            </div>
          </form>
        )}
      </div>
    </DemoShell>
  );
}
