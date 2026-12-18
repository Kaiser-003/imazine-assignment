import { NextRequest, NextResponse } from "next/server";
import { pool } from "@/lib/db";

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ orderNumber: string }> }
) {
  const { orderNumber } = await context.params;

  try {
    const orderRes = await pool.query<{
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
    }>(
      `SELECT id, order_number, customer_name, customer_phone, shipping_address,
              pincode, payment_method, status, total_cents, created_at
       FROM orders
       WHERE order_number = $1
       LIMIT 1`,
      [orderNumber]
    );

    const order = orderRes.rows[0];
    if (!order) {
      return NextResponse.json({ message: "Order not found" }, { status: 404 });
    }

    const itemsRes = await pool.query<{
      product_name: string;
      unit_price_cents: number;
      quantity: number;
    }>(
      `SELECT product_name, unit_price_cents, quantity
       FROM order_items
       WHERE order_id = $1
       ORDER BY id ASC`,
      [order.id]
    );

    return NextResponse.json({
      order: {
        ...order,
        items: itemsRes.rows,
      },
    });
  } catch (error) {
    console.error("Get order error:", error);
    return NextResponse.json(
      { message: "Failed to load order" },
      { status: 500 }
    );
  }
}
