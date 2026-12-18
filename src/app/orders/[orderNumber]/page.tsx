"use client";

import { Suspense, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import StoreHeader from "@/components/StoreHeader";
import { formatCurrency } from "@/lib/format";

interface OrderItem {
  product_name: string;
  unit_price_cents: number;
  quantity: number;
}

interface OrderDetails {
  order_number: string;
  customer_name: string;
  customer_phone: string;
  shipping_address: string;
  pincode: string;
  payment_method: string;
  status: string;
  total_cents: number;
  created_at: string;
  items: OrderItem[];
}

function OrderSuccessContent() {
  const params = useParams<{ orderNumber: string }>();
  const orderNumber = params?.orderNumber;

  const [order, setOrder] = useState<OrderDetails | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!orderNumber) return;
    fetch(`/api/orders/${orderNumber}`)
      .then(async (res) => {
        if (!res.ok) {
          setOrder(null);
          setLoading(false);
          return;
        }
        const data = (await res.json()) as { order?: OrderDetails };
        setOrder(data.order ?? null);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [orderNumber]);

  return (
    <div className="min-h-screen flex flex-col bg-[#F7F6F2] text-[#0B0B0C]">
      <StoreHeader />

      <main className="flex-1 max-w-3xl w-full mx-auto px-4 sm:px-8 py-12 sm:py-20">
        {loading ? (
          <p className="text-xs uppercase tracking-[0.2em] text-[#0B0B0C]/60 py-12">
            Loading order confirmation...
          </p>
        ) : !order ? (
          <div className="border border-[#0B0B0C]/15 p-10 text-center space-y-4">
            <h1 className="font-heading text-2xl font-semibold">
              Order not found
            </h1>
            <Link
              href="/store"
              className="inline-block bg-[#0B0B0C] text-[#F7F6F2] px-6 py-3 text-xs uppercase tracking-widest"
            >
              Return to Store
            </Link>
          </div>
        ) : (
          <div className="border border-[#0B0B0C]/15 p-6 sm:p-10 space-y-8">
            <div>
              <p className="text-xs uppercase tracking-[0.2em] text-[#0B0B0C]/60 mb-2">
                Order Confirmed · {order.payment_method}
              </p>
              <h1 className="font-heading text-2xl sm:text-4xl font-semibold tracking-tight">
                Thank you, {order.customer_name}
              </h1>
              <p className="text-sm text-[#0B0B0C]/75 mt-2">
                Your Cash on Delivery order has been placed. Order ID:{" "}
                <span className="font-semibold text-[#0B0B0C]">
                  {order.order_number}
                </span>
              </p>
            </div>

            <div className="border-y border-[#0B0B0C]/15 py-5 space-y-3">
              <p className="text-xs uppercase tracking-wider text-[#0B0B0C]/60">
                Ordered Items
              </p>
              <ul className="space-y-2 text-sm">
                {order.items.map((item, idx) => (
                  <li key={idx} className="flex justify-between">
                    <span>
                      {item.product_name} × {item.quantity}
                    </span>
                    <span>
                      {formatCurrency(item.unit_price_cents * item.quantity)}
                    </span>
                  </li>
                ))}
              </ul>
              <div className="flex justify-between font-heading text-lg font-semibold pt-3 border-t border-[#0B0B0C]/10">
                <span>Amount Due on Delivery</span>
                <span>{formatCurrency(order.total_cents)}</span>
              </div>
            </div>

            <div className="text-xs sm:text-sm space-y-1 text-[#0B0B0C]/75">
              <p className="uppercase tracking-wider text-[11px] text-[#0B0B0C]/55">
                Shipping Address
              </p>
              <p className="font-medium text-[#0B0B0C]">{order.customer_name}</p>
              <p>{order.customer_phone}</p>
              <p>
                {order.shipping_address}, {order.pincode}
              </p>
            </div>

            <Link
              href="/store"
              className="inline-block bg-[#0B0B0C] text-[#F7F6F2] px-6 py-3.5 text-xs uppercase tracking-widest transition-all duration-200 hover:bg-[#0B0B0C]/90"
            >
              Continue Shopping
            </Link>
          </div>
        )}
      </main>
    </div>
  );
}

export default function OrderSuccessPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-[#F7F6F2] text-[#0B0B0C]">
          <p className="text-xs uppercase tracking-[0.2em] text-[#0B0B0C]/60">
            Loading order...
          </p>
        </div>
      }
    >
      <OrderSuccessContent />
    </Suspense>
  );
}
