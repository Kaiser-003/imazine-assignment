import { NextRequest, NextResponse } from "next/server";
import { authenticate } from "@/lib/authenticate";
import { pool } from "@/lib/db";

export async function GET(request: NextRequest) {
  const auth = authenticate(request);
  if ("response" in auth) return auth.response;

  try {
    const summaryResult = await pool.query<{
      total_orders: string;
      total_revenue_cents: string;
      pending_orders: string;
    }>(`
      SELECT
        COUNT(*)::text AS total_orders,
        COALESCE(SUM(CASE WHEN status <> 'Cancelled' THEN total_cents ELSE 0 END), 0)::text AS total_revenue_cents,
        COUNT(*) FILTER (WHERE status = 'Pending')::text AS pending_orders
      FROM orders
    `);

    const chartResult = await pool.query<{
      day: string;
      orders: string;
      revenue_cents: string;
    }>(`
      SELECT
        TO_CHAR(created_at AT TIME ZONE 'UTC', 'Mon DD') AS day,
        COUNT(*)::text AS orders,
        COALESCE(SUM(CASE WHEN status <> 'Cancelled' THEN total_cents ELSE 0 END), 0)::text AS revenue_cents
      FROM orders
      WHERE created_at >= NOW() - INTERVAL '14 days'
      GROUP BY DATE(created_at AT TIME ZONE 'UTC'), TO_CHAR(created_at AT TIME ZONE 'UTC', 'Mon DD')
      ORDER BY DATE(created_at AT TIME ZONE 'UTC') ASC
    `);

    const summary = summaryResult.rows[0];

    return NextResponse.json({
      totalOrders: Number(summary?.total_orders ?? 0),
      totalRevenueCents: Number(summary?.total_revenue_cents ?? 0),
      pendingOrders: Number(summary?.pending_orders ?? 0),
      chartData: chartResult.rows.map((row) => ({
        day: row.day,
        orders: Number(row.orders),
        revenueCents: Number(row.revenue_cents),
      })),
    });
  } catch (error) {
    console.error("Admin stats error:", error);
    return NextResponse.json(
      { message: "Failed to load dashboard statistics" },
      { status: 500 }
    );
  }
}
