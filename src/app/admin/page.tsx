"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import AdminNav from "@/components/AdminNav";
import { formatCurrency } from "@/lib/format";

interface ChartPoint {
  day: string;
  orders: number;
  revenueCents: number;
}

interface DashboardStats {
  totalOrders: number;
  totalRevenueCents: number;
  pendingOrders: number;
  chartData: ChartPoint[];
}

export default function AdminDashboardPage() {
  const router = useRouter();
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      router.replace("/");
      return;
    }

    fetch("/api/admin/stats", {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    })
      .then(async (res) => {
        if (res.status === 401) {
          localStorage.removeItem("token");
          router.replace("/");
          return;
        }
        if (!res.ok) {
          throw new Error("Failed to load stats");
        }
        const data = (await res.json()) as DashboardStats;
        setStats(data);
        setLoading(false);
      })
      .catch(() => {
        setError("Unable to load dashboard metrics.");
        setLoading(false);
      });
  }, [router]);

  const maxOrders = stats?.chartData.length
    ? Math.max(...stats.chartData.map((d) => d.orders), 1)
    : 1;

  return (
    <div className="min-h-screen flex flex-col bg-[#F7F6F2] text-[#0B0B0C]">
      <AdminNav />

      <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-8 py-8 sm:py-12">
        <div className="mb-8">
          <p className="text-xs uppercase tracking-[0.2em] text-[#0B0B0C]/60 mb-2">
            Overview
          </p>
          <h1 className="font-heading text-2xl sm:text-4xl font-semibold tracking-tight">
            Store Performance
          </h1>
        </div>

        {loading ? (
          <p className="text-xs uppercase tracking-[0.2em] text-[#0B0B0C]/60 py-12">
            Loading metrics...
          </p>
        ) : error ? (
          <div className="border border-[#0B0B0C] bg-[#0B0B0C] text-[#F7F6F2] px-4 py-3 text-sm">
            {error}
          </div>
        ) : (
          <div className="space-y-10">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-6">
              <div className="border border-[#0B0B0C]/15 p-6 transition-colors duration-200 hover:border-[#0B0B0C]">
                <p className="text-xs uppercase tracking-wider text-[#0B0B0C]/60 mb-3">
                  Total Orders
                </p>
                <p className="font-heading text-3xl sm:text-4xl font-semibold">
                  {stats?.totalOrders ?? 0}
                </p>
              </div>

              <div className="border border-[#0B0B0C]/15 p-6 transition-colors duration-200 hover:border-[#0B0B0C]">
                <p className="text-xs uppercase tracking-wider text-[#0B0B0C]/60 mb-3">
                  Total Revenue
                </p>
                <p className="font-heading text-3xl sm:text-4xl font-semibold">
                  {formatCurrency(stats?.totalRevenueCents ?? 0)}
                </p>
              </div>

              <div className="border border-[#0B0B0C]/15 p-6 transition-colors duration-200 hover:border-[#0B0B0C]">
                <p className="text-xs uppercase tracking-wider text-[#0B0B0C]/60 mb-3">
                  Pending Orders
                </p>
                <p className="font-heading text-3xl sm:text-4xl font-semibold">
                  {stats?.pendingOrders ?? 0}
                </p>
              </div>
            </div>

            <section className="border border-[#0B0B0C]/15 p-6 sm:p-8">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-8">
                <div>
                  <h2 className="font-heading text-lg sm:text-xl font-semibold">
                    Order Volume (Last 14 Days)
                  </h2>
                  <p className="text-xs text-[#0B0B0C]/60 mt-1">
                    Daily COD orders and revenue performance
                  </p>
                </div>
              </div>

              {!stats?.chartData.length ? (
                <div className="py-12 text-center border border-dashed border-[#0B0B0C]/20">
                  <p className="text-sm text-[#0B0B0C]/60">
                    No orders placed yet. Orders will appear here once customers
                    complete checkout.
                  </p>
                </div>
              ) : (
                <div className="flex items-end gap-3 sm:gap-5 h-52 pt-6 overflow-x-auto">
                  {stats.chartData.map((point) => {
                    const heightPct = Math.max(
                      Math.round((point.orders / maxOrders) * 100),
                      8
                    );
                    return (
                      <div
                        key={point.day}
                        className="flex-1 min-w-[44px] flex flex-col items-center gap-2 h-full justify-end group"
                      >
                        <span className="text-[11px] font-medium opacity-70 group-hover:opacity-100 transition-opacity">
                          {point.orders}
                        </span>
                        <div className="w-full max-w-[40px] bg-[#0B0B0C]/10 h-36 flex items-end">
                          <div
                            style={{ height: `${heightPct}%` }}
                            className="w-full bg-[#0B0B0C] transition-all duration-300 group-hover:opacity-80"
                            title={`${point.day}: ${point.orders} orders (${formatCurrency(point.revenueCents)})`}
                          />
                        </div>
                        <span className="text-[11px] uppercase tracking-wider text-[#0B0B0C]/60 whitespace-nowrap">
                          {point.day}
                        </span>
                      </div>
                    );
                  })}
                </div>
              )}
            </section>
          </div>
        )}
      </main>
    </div>
  );
}
