"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import StoreHeader from "@/components/StoreHeader";
import { getCart, saveCart, type CartItem } from "@/lib/cart";
import { formatCurrency } from "@/lib/format";

export default function CartPage() {
  const [items, setItems] = useState<CartItem[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    queueMicrotask(() => {
      setItems(getCart());
      setLoaded(true);
    });
  }, []);

  function updateQuantity(productId: number, delta: number) {
    const next = items
      .map((item) => {
        if (item.productId !== productId) return item;
        const qty = Math.min(Math.max(1, item.quantity + delta), item.stock);
        return { ...item, quantity: qty };
      });
    setItems(next);
    saveCart(next);
  }

  function removeItem(productId: number) {
    const next = items.filter((item) => item.productId !== productId);
    setItems(next);
    saveCart(next);
  }

  const subtotalCents = items.reduce(
    (sum, item) => sum + item.priceCents * item.quantity,
    0
  );

  return (
    <div className="min-h-screen flex flex-col bg-[#F7F6F2] text-[#0B0B0C]">
      <StoreHeader />

      <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-8 py-10 sm:py-16">
        <div className="mb-8">
          <p className="text-xs uppercase tracking-[0.2em] text-[#0B0B0C]/60 mb-2">
            Shopping Bag
          </p>
          <h1 className="font-heading text-3xl sm:text-4xl font-semibold tracking-tight">
            Your Cart
          </h1>
        </div>

        {!loaded ? (
          <p className="text-xs uppercase tracking-[0.2em] text-[#0B0B0C]/60 py-12">
            Loading cart...
          </p>
        ) : items.length === 0 ? (
          <div className="border border-dashed border-[#0B0B0C]/25 p-12 text-center space-y-4">
            <p className="text-sm text-[#0B0B0C]/70">Your cart is empty.</p>
            <Link
              href="/store"
              className="inline-block bg-[#0B0B0C] text-[#F7F6F2] px-6 py-3 text-xs uppercase tracking-widest transition-all duration-200 hover:bg-[#0B0B0C]/90"
            >
              Browse Store
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2 space-y-4">
              {items.map((item) => (
                <div
                  key={item.productId}
                  className="border border-[#0B0B0C]/15 p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-20 h-20 bg-[#0B0B0C]/5 border border-[#0B0B0C]/10 flex items-center justify-center p-2 shrink-0">
                      {item.image ? (
                        <img
                          src={item.image}
                          alt={item.name}
                          className="w-full h-full object-contain"
                        />
                      ) : (
                        <span className="text-[10px] uppercase text-[#0B0B0C]/40">
                          No Image
                        </span>
                      )}
                    </div>
                    <div>
                      <Link
                        href={`/products/${item.slug}`}
                        className="font-heading text-base font-semibold hover:underline"
                      >
                        {item.name}
                      </Link>
                      <p className="text-xs text-[#0B0B0C]/65 mt-1">
                        {formatCurrency(item.priceCents)} each
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between sm:justify-end gap-4">
                    <div className="inline-flex items-center border border-[#0B0B0C]/25">
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.productId, -1)}
                        className="px-3 py-1.5 text-sm hover:bg-[#0B0B0C] hover:text-[#F7F6F2] transition-colors cursor-pointer"
                      >
                        −
                      </button>
                      <span className="px-3.5 py-1.5 text-sm font-medium">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => updateQuantity(item.productId, 1)}
                        className="px-3 py-1.5 text-sm hover:bg-[#0B0B0C] hover:text-[#F7F6F2] transition-colors cursor-pointer"
                      >
                        +
                      </button>
                    </div>

                    <span className="font-heading text-base font-semibold min-w-[80px] text-right">
                      {formatCurrency(item.priceCents * item.quantity)}
                    </span>

                    <button
                      type="button"
                      onClick={() => removeItem(item.productId)}
                      className="text-xs uppercase tracking-wider text-[#0B0B0C]/60 hover:text-[#0B0B0C] underline cursor-pointer"
                    >
                      Remove
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <aside className="border border-[#0B0B0C]/15 p-6 h-fit space-y-5">
              <h2 className="font-heading text-lg font-semibold">
                Order Summary
              </h2>
              <div className="space-y-2 text-sm border-b border-[#0B0B0C]/15 pb-4">
                <div className="flex justify-between">
                  <span className="text-[#0B0B0C]/70">Subtotal</span>
                  <span>{formatCurrency(subtotalCents)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[#0B0B0C]/70">Shipping</span>
                  <span>Free (COD)</span>
                </div>
              </div>
              <div className="flex justify-between font-heading text-lg font-semibold">
                <span>Total</span>
                <span>{formatCurrency(subtotalCents)}</span>
              </div>
              <Link
                href="/checkout"
                className="block w-full text-center bg-[#0B0B0C] text-[#F7F6F2] py-3.5 px-5 text-xs sm:text-sm uppercase tracking-widest transition-all duration-200 hover:bg-[#0B0B0C]/90 active:scale-[0.99]"
              >
                Proceed to Checkout
              </Link>
            </aside>
          </div>
        )}
      </main>
    </div>
  );
}
