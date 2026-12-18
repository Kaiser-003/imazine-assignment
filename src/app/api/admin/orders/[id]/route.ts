import { NextRequest, NextResponse } from "next/server";
import { authenticate } from "@/lib/authenticate";
import { pool } from "@/lib/db";

const ALLOWED_STATUSES = ["Pending", "Shipped", "Delivered", "Cancelled"] as const;

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = authenticate(request);
  if ("response" in auth) return auth.response;

  const { id } = await context.params;
  const orderId = Number(id);
  if (!Number.isInteger(orderId) || orderId <= 0) {
    return NextResponse.json({ message: "Invalid order ID" }, { status: 400 });
  }

  try {
    const body = (await request.json()) as { status?: unknown };
    const status = typeof body.status === "string" ? body.status : "";

    if (!ALLOWED_STATUSES.includes(status as (typeof ALLOWED_STATUSES)[number])) {
      return NextResponse.json(
        { message: "Invalid order status" },
        { status: 400 }
      );
    }

    const result = await pool.query<{ id: number; status: string }>(
      `UPDATE orders
       SET status = $1, updated_at = NOW()
       WHERE id = $2
       RETURNING id, status`,
      [status, orderId]
    );

    if (result.rows.length === 0) {
      return NextResponse.json({ message: "Order not found" }, { status: 404 });
    }

    return NextResponse.json({
      message: "Order status updated",
      order: result.rows[0],
    });
  } catch (error) {
    console.error("Admin order PATCH error:", error);
    return NextResponse.json(
      { message: "Failed to update order status" },
      { status: 500 }
    );
  }
}
