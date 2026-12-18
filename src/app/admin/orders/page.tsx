"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import AdminNav from "@/components/AdminNav";
import { formatCurrency } from "@/lib/format";

const STATUSES = ["Pending", "Shipped", "Delivered", "Cancelled"] as const;

interface OrderItem {
  product_name: string;
  unit_price_cents: number;
  quantity: number;
}

interface OrderRecord {
  id: number;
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

export default function AdminOrdersPage() {
  const router = useRouter();
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState<number | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [filter, setFilter] = useState<string>("All");

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      router.replace("/");
      return;
    }

    fetch("/api/admin/orders", {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then(async (res) => {
        if (res.status === 401) {
          localStorage.removeItem("token");
          router.replace("/");
          return;
        }
        const data = (await res.json()) as { orders?: OrderRecord[] };
        setOrders(data.orders ?? []);
        setLoading(false);
      })
      .catch(() => {
        setLoading(false);
      });
  }, [router]);

  async function handleStatusChange(orderId: number, newStatus: string) {
    const token = localStorage.getItem("token");
    if (!token) {
      router.replace("/");
      return;
    }

    setUpdatingId(orderId);
    setFeedback(null);

    try {
      const res = await fetch(`/api/admin/orders/${orderId}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status: newStatus }),
      });

      if (res.status === 401) {
        localStorage.removeItem("token");
        router.replace("/");
        return;
      }

      if (!res.ok) {
        setFeedback("Failed to update order status.");
        setUpdatingId(null);
        return;
      }

      setOrders((prev) =>
        prev.map((o) => (o.id === orderId ? { ...o, status: newStatus } : o))
      );
      setFeedback(`Order status updated to ${newStatus}.`);
    } catch {
      setFeedback("Network error while updating status.");
    } finally {
      setUpdatingId(null);
    }
  }

  const filteredOrders =
    filter === "All" ? orders : orders.filter((o) => o.status === filter);

  return (
    <div className="min-h-screen flex flex-col bg-[#F7F6F2] text-[#0B0B0C]">
      <AdminNav />

      <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-8 py-8 sm:py-12">
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4 mb-8">
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-[#0B0B0C]/60 mb-2">
              Order Management
            </p>
            <h1 className="font-heading text-2xl sm:text-4xl font-semibold tracking-tight">
              Customer Orders
            </h1>
          </div>

          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            {["All", ...STATUSES].map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setFilter(s)}
                className={`text-xs uppercase tracking-wider px-3 py-1.5 border transition-all duration-200 whitespace-nowrap cursor-pointer ${
                  filter === s
                    ? "bg-[#0B0B0C] text-[#F7F6F2] border-[#0B0B0C]"
                    : "border-[#0B0B0C]/20 hover:border-[#0B0B0C]"
                }`}
              >
                {s}
              </button>
            ))}
          </div>
        </div>

        {feedback && (
          <div className="mb-6 border border-[#0B0B0C] bg-[#0B0B0C] text-[#F7F6F2] px-4 py-2.5 text-xs sm:text-sm">
            {feedback}
          </div>
        )}

        {loading ? (
          <p className="text-xs uppercase tracking-[0.2em] text-[#0B0B0C]/60 py-12">
            Loading orders...
          </p>
        ) : filteredOrders.length === 0 ? (
          <div className="border border-dashed border-[#0B0B0C]/25 p-10 text-center">
            <p className="text-sm text-[#0B0B0C]/65">
              No {filter === "All" ? "" : filter.toLowerCase() + " "}orders
              found.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredOrders.map((order) => (
              <article
                key={order.id}
                className="border border-[#0B0B0C]/15 p-5 sm:p-6 transition-colors duration-200 hover:border-[#0B0B0C]/40"
              >
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-[#0B0B0C]/10 pb-4 mb-4">
                  <div>
                    <p className="font-heading text-base sm:text-lg font-semibold">
                      {order.order_number}
                    </p>
                    <p className="text-xs text-[#0B0B0C]/60 mt-0.5">
                      {new Date(order.created_at).toLocaleString("en-IN", {
                        dateStyle: "medium",
                        timeStyle: "short",
                      })}{" "}
                      · {order.payment_method}
                    </p>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className="font-heading text-base sm:text-lg font-semibold">
                      {formatCurrency(order.total_cents)}
                    </span>
                    <select
                      aria-label={`Status for ${order.order_number}`}
                      value={order.status}
                      disabled={updatingId === order.id}
                      onChange={(e) =>
                        handleStatusChange(order.id, e.target.value)
                      }
                      className="bg-[#F7F6F2] border border-[#0B0B0C]/30 px-3 py-1.5 text-xs uppercase tracking-wider outline-none focus:border-[#0B0B0C] cursor-pointer disabled:opacity-50"
                    >
                      {STATUSES.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs sm:text-sm">
                  <div>
                    <p className="uppercase tracking-wider text-[11px] text-[#0B0B0C]/55 mb-1">
                      Customer
                    </p>
                    <p className="font-medium">{order.customer_name}</p>
                    <p className="text-[#0B0B0C]/75">{order.customer_phone}</p>
                    <p className="text-[#0B0B0C]/75 mt-1">
                      {order.shipping_address}, {order.pincode}
                    </p>
                  </div>

                  <div>
                    <p className="uppercase tracking-wider text-[11px] text-[#0B0B0C]/55 mb-1">
                      Items
                    </p>
                    <ul className="space-y-1">
                      {order.items.map((item, idx) => (
                        <li
                          key={`${order.id}-${idx}`}
                          className="flex justify-between text-[#0B0B0C]/85"
                        >
                          <span>
                            {item.product_name} × {item.quantity}
                          </span>
                          <span>
                            {formatCurrency(
                              item.unit_price_cents * item.quantity
                            )}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
