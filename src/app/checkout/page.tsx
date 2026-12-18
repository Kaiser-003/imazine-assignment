"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import StoreHeader from "@/components/StoreHeader";
import { getCart, saveCart, type CartItem } from "@/lib/cart";
import { formatCurrency } from "@/lib/format";

export default function CheckoutPage() {
  const router = useRouter();
  const [items, setItems] = useState<CartItem[]>([]);
  const [loaded, setLoaded] = useState(false);

  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [shippingAddress, setShippingAddress] = useState("");
  const [pincode, setPincode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    queueMicrotask(() => {
      setItems(getCart());
      setLoaded(true);
    });
  }, []);

  const totalCents = items.reduce(
    (sum, item) => sum + item.priceCents * item.quantity,
    0
  );

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);

    if (
      !customerName.trim() ||
      !customerPhone.trim() ||
      !shippingAddress.trim() ||
      !pincode.trim()
    ) {
      setError("Please fill in all required shipping fields.");
      return;
    }

    if (!/^\d{10}$/.test(customerPhone.replace(/\D/g, "").slice(-10))) {
      setError("Please enter a valid 10-digit phone number.");
      return;
    }

    if (!/^\d{6}$/.test(pincode.trim())) {
      setError("Please enter a valid 6-digit pincode.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName: customerName.trim(),
          customerPhone: customerPhone.trim(),
          shippingAddress: shippingAddress.trim(),
          pincode: pincode.trim(),
          items: items.map((i) => ({
            productId: i.productId,
            quantity: i.quantity,
          })),
        }),
      });

      const data = (await res.json()) as {
        orderNumber?: string;
        message?: string;
      };

      if (!res.ok || !data.orderNumber) {
        setError(data.message || "Unable to place order.");
        setSubmitting(false);
        return;
      }

      saveCart([]);
      router.push(`/orders/${data.orderNumber}`);
    } catch {
      setError("Network error. Please try again.");
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#F7F6F2] text-[#0B0B0C]">
      <StoreHeader />

      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-8 py-10 sm:py-16">
        <div className="mb-8">
          <p className="text-xs uppercase tracking-[0.2em] text-[#0B0B0C]/60 mb-2">
            Cash on Delivery
          </p>
          <h1 className="font-heading text-3xl sm:text-4xl font-semibold tracking-tight">
            Checkout
          </h1>
        </div>

        {!loaded ? (
          <p className="text-xs uppercase tracking-[0.2em] text-[#0B0B0C]/60 py-12">
            Loading checkout...
          </p>
        ) : items.length === 0 ? (
          <div className="border border-dashed border-[#0B0B0C]/25 p-12 text-center space-y-4">
            <p className="text-sm text-[#0B0B0C]/70">
              Your cart is empty. Add products before checking out.
            </p>
            <Link
              href="/store"
              className="inline-block bg-[#0B0B0C] text-[#F7F6F2] px-6 py-3 text-xs uppercase tracking-widest"
            >
              Return to Store
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <form
              onSubmit={handleSubmit}
              className="lg:col-span-2 border border-[#0B0B0C]/15 p-6 sm:p-8 space-y-5"
              noValidate
            >
              <h2 className="font-heading text-lg font-semibold mb-2">
                Delivery Details
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label className="block text-xs uppercase tracking-wider font-medium mb-2 text-[#0B0B0C]/80">
                    Full Name
                  </label>
                  <input
                    type="text"
                    required
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Rohan Kulkarni"
                    className="w-full bg-transparent border border-[#0B0B0C]/25 px-3.5 py-3 text-sm outline-none focus:border-[#0B0B0C]"
                  />
                </div>

                <div>
                  <label className="block text-xs uppercase tracking-wider font-medium mb-2 text-[#0B0B0C]/80">
                    Phone Number
                  </label>
                  <input
                    type="tel"
                    required
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    placeholder="9876543210"
                    className="w-full bg-transparent border border-[#0B0B0C]/25 px-3.5 py-3 text-sm outline-none focus:border-[#0B0B0C]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs uppercase tracking-wider font-medium mb-2 text-[#0B0B0C]/80">
                  Complete Address
                </label>
                <textarea
                  rows={3}
                  required
                  value={shippingAddress}
                  onChange={(e) => setShippingAddress(e.target.value)}
                  placeholder="House/Flat No., Street, Landmark, City, State"
                  className="w-full bg-transparent border border-[#0B0B0C]/25 px-3.5 py-3 text-sm outline-none focus:border-[#0B0B0C]"
                />
              </div>

              <div className="max-w-xs">
                <label className="block text-xs uppercase tracking-wider font-medium mb-2 text-[#0B0B0C]/80">
                  Pincode
                </label>
                <input
                  type="text"
                  required
                  maxLength={6}
                  value={pincode}
                  onChange={(e) => setPincode(e.target.value)}
                  placeholder="560001"
                  className="w-full bg-transparent border border-[#0B0B0C]/25 px-3.5 py-3 text-sm outline-none focus:border-[#0B0B0C]"
                />
              </div>

              <div className="border border-[#0B0B0C]/20 p-4 bg-[#0B0B0C]/5">
                <p className="text-xs uppercase tracking-wider font-semibold mb-1">
                  Payment Method: Cash on Delivery (COD)
                </p>
                <p className="text-xs text-[#0B0B0C]/70">
                  Pay {formatCurrency(totalCents)} when your order is delivered.
                </p>
              </div>

              {error && (
                <div
                  role="alert"
                  className="border border-[#0B0B0C] bg-[#0B0B0C] text-[#F7F6F2] px-4 py-2.5 text-xs sm:text-sm"
                >
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={submitting}
                className="w-full bg-[#0B0B0C] text-[#F7F6F2] py-4 px-6 text-xs sm:text-sm uppercase tracking-widest transition-all duration-200 hover:bg-[#0B0B0C]/90 active:scale-[0.99] disabled:opacity-50 cursor-pointer"
              >
                {submitting ? "Placing Order..." : "Place COD Order"}
              </button>
            </form>

            <aside className="border border-[#0B0B0C]/15 p-6 h-fit space-y-4">
              <h2 className="font-heading text-lg font-semibold">
                Order Items
              </h2>
              <ul className="space-y-2.5 text-xs sm:text-sm border-b border-[#0B0B0C]/15 pb-4">
                {items.map((item) => (
                  <li key={item.productId} className="flex justify-between gap-2">
                    <span className="text-[#0B0B0C]/80">
                      {item.name} × {item.quantity}
                    </span>
                    <span className="font-medium whitespace-nowrap">
                      {formatCurrency(item.priceCents * item.quantity)}
                    </span>
                  </li>
                ))}
              </ul>
              <div className="flex justify-between font-heading text-lg font-semibold">
                <span>Total (COD)</span>
                <span>{formatCurrency(totalCents)}</span>
              </div>
            </aside>
          </div>
        )}
      </main>
    </div>
  );
}
