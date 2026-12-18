import { NextRequest, NextResponse } from "next/server";
import { authenticate } from "@/lib/authenticate";
import { pool } from "@/lib/db";

export async function GET(request: NextRequest) {
  const auth = authenticate(request);
  if ("response" in auth) return auth.response;

  try {
    const ordersResult = await pool.query<{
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
    }>(`
      SELECT id, order_number, customer_name, customer_phone, shipping_address,
             pincode, payment_method, status, total_cents, created_at
      FROM orders
      ORDER BY created_at DESC
    `);

    const itemsResult = await pool.query<{
      order_id: number;
      product_name: string;
      unit_price_cents: number;
      quantity: number;
    }>(`
      SELECT order_id, product_name, unit_price_cents, quantity
      FROM order_items
      ORDER BY id ASC
    `);

    const itemsByOrder = new Map<
      number,
      { product_name: string; unit_price_cents: number; quantity: number }[]
    >();
    for (const item of itemsResult.rows) {
      const list = itemsByOrder.get(item.order_id) ?? [];
      list.push({
        product_name: item.product_name,
        unit_price_cents: item.unit_price_cents,
        quantity: item.quantity,
      });
      itemsByOrder.set(item.order_id, list);
    }

    const orders = ordersResult.rows.map((order) => ({
      ...order,
      items: itemsByOrder.get(order.id) ?? [],
    }));

    return NextResponse.json({ orders });
  } catch (error) {
    console.error("Admin orders GET error:", error);
    return NextResponse.json(
      { message: "Failed to load orders" },
      { status: 500 }
    );
  }
}
