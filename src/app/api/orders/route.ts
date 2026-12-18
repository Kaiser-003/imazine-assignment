import { NextRequest, NextResponse } from "next/server";
import { pool } from "@/lib/db";

interface OrderItemInput {
  productId: number;
  quantity: number;
}

export async function POST(request: NextRequest) {
  let client;
  try {
    const body = (await request.json()) as {
      customerName?: unknown;
      customerPhone?: unknown;
      shippingAddress?: unknown;
      pincode?: unknown;
      items?: unknown;
    };

    const customerName =
      typeof body.customerName === "string" ? body.customerName.trim() : "";
    const customerPhone =
      typeof body.customerPhone === "string" ? body.customerPhone.trim() : "";
    const shippingAddress =
      typeof body.shippingAddress === "string"
        ? body.shippingAddress.trim()
        : "";
    const pincode =
      typeof body.pincode === "string" ? body.pincode.trim() : "";

    if (!customerName || !customerPhone || !shippingAddress || !pincode) {
      return NextResponse.json(
        { message: "All shipping fields are required." },
        { status: 400 }
      );
    }

    if (!/^\d{10}$/.test(customerPhone.replace(/\D/g, "").slice(-10))) {
      return NextResponse.json(
        { message: "Please enter a valid 10-digit phone number." },
        { status: 400 }
      );
    }

    if (!/^\d{6}$/.test(pincode)) {
      return NextResponse.json(
        { message: "Please enter a valid 6-digit pincode." },
        { status: 400 }
      );
    }

    const rawItems = Array.isArray(body.items) ? body.items : [];
    const items: OrderItemInput[] = rawItems
      .map((item) => ({
        productId: Number((item as { productId?: unknown }).productId),
        quantity: Number((item as { quantity?: unknown }).quantity),
      }))
      .filter(
        (item) =>
          Number.isInteger(item.productId) &&
          item.productId > 0 &&
          Number.isInteger(item.quantity) &&
          item.quantity > 0
      );

    if (items.length === 0) {
      return NextResponse.json(
        { message: "Your cart is empty." },
        { status: 400 }
      );
    }

    client = await pool.connect();
    await client.query("BEGIN");

    let totalCents = 0;
    const resolvedItems: {
      productId: number;
      productName: string;
      unitPriceCents: number;
      quantity: number;
    }[] = [];

    for (const item of items) {
      const productRes = await client.query<{
        id: number;
        name: string;
        price_cents: number;
        stock: number;
        is_active: boolean;
      }>(
        `SELECT id, name, price_cents, stock, is_active
         FROM products
         WHERE id = $1
         FOR UPDATE`,
        [item.productId]
      );

      const product = productRes.rows[0];
      if (!product || !product.is_active) {
        await client.query("ROLLBACK");
        return NextResponse.json(
          { message: "One or more products are no longer available." },
          { status: 400 }
        );
      }

      if (product.stock < item.quantity) {
        await client.query("ROLLBACK");
        return NextResponse.json(
          {
            message: `Insufficient stock for ${product.name}. Only ${product.stock} left.`,
          },
          { status: 400 }
        );
      }

      await client.query(
        `UPDATE products SET stock = stock - $1, updated_at = NOW() WHERE id = $2`,
        [item.quantity, product.id]
      );

      totalCents += product.price_cents * item.quantity;
      resolvedItems.push({
        productId: product.id,
        productName: product.name,
        unitPriceCents: product.price_cents,
        quantity: item.quantity,
      });
    }

    const orderNumber = `IMZ-${Date.now().toString(36).toUpperCase()}-${Math.floor(
      100 + Math.random() * 900
    )}`;

    const orderRes = await client.query<{ id: number }>(
      `INSERT INTO orders (
         order_number, customer_name, customer_phone, shipping_address,
         pincode, payment_method, status, total_cents
       )
       VALUES ($1, $2, $3, $4, $5, 'COD', 'Pending', $6)
       RETURNING id`,
      [
        orderNumber,
        customerName,
        customerPhone,
        shippingAddress,
        pincode,
        totalCents,
      ]
    );

    const orderId = orderRes.rows[0].id;

    for (const resolved of resolvedItems) {
      await client.query(
        `INSERT INTO order_items (order_id, product_id, product_name, unit_price_cents, quantity)
         VALUES ($1, $2, $3, $4, $5)`,
        [
          orderId,
          resolved.productId,
          resolved.productName,
          resolved.unitPriceCents,
          resolved.quantity,
        ]
      );
    }

    await client.query("COMMIT");

    return NextResponse.json(
      {
        message: "Order placed successfully",
        orderNumber,
        totalCents,
      },
      { status: 201 }
    );
  } catch (error) {
    if (client) {
      await client.query("ROLLBACK").catch(() => {});
    }
    console.error("Create order error:", error);
    return NextResponse.json(
      { message: "Failed to place order. Please try again." },
      { status: 500 }
    );
  } finally {
    client?.release();
  }
}
