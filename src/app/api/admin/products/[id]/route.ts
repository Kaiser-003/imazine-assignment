import { NextRequest, NextResponse } from "next/server";
import { authenticate } from "@/lib/authenticate";
import { pool } from "@/lib/db";

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = authenticate(request);
  if ("response" in auth) return auth.response;

  const { id } = await context.params;
  const productId = Number(id);
  if (!Number.isInteger(productId) || productId <= 0) {
    return NextResponse.json({ message: "Invalid product ID" }, { status: 400 });
  }

  try {
    const body = (await request.json()) as {
      name?: unknown;
      description?: unknown;
      details?: unknown;
      priceInr?: unknown;
      stock?: unknown;
      images?: unknown;
      isActive?: unknown;
    };

    const name = typeof body.name === "string" ? body.name.trim() : "";
    const description =
      typeof body.description === "string" ? body.description.trim() : "";
    const details = typeof body.details === "string" ? body.details.trim() : "";
    const priceInr = Number(body.priceInr);
    const stock = Number(body.stock);
    const isActive = typeof body.isActive === "boolean" ? body.isActive : true;
    const images = Array.isArray(body.images)
      ? body.images
          .filter((img): img is string => typeof img === "string")
          .map((img) => img.trim())
          .filter(Boolean)
      : [];

    if (!name || !description) {
      return NextResponse.json(
        { message: "Product name and description are required" },
        { status: 400 }
      );
    }

    if (!Number.isFinite(priceInr) || priceInr < 0) {
      return NextResponse.json(
        { message: "Price must be a valid non-negative number" },
        { status: 400 }
      );
    }

    if (!Number.isInteger(stock) || stock < 0) {
      return NextResponse.json(
        { message: "Stock must be a valid non-negative integer" },
        { status: 400 }
      );
    }

    const priceCents = Math.round(priceInr * 100);

    const result = await pool.query(
      `UPDATE products
       SET name = $1,
           description = $2,
           details = $3,
           price_cents = $4,
           images = $5,
           stock = $6,
           is_active = $7,
           updated_at = NOW()
       WHERE id = $8
       RETURNING id, name, slug, description, details, price_cents, images, stock, is_active, created_at`,
      [name, description, details, priceCents, images, stock, isActive, productId]
    );

    if (result.rows.length === 0) {
      return NextResponse.json({ message: "Product not found" }, { status: 404 });
    }

    return NextResponse.json({
      message: "Product updated",
      product: result.rows[0],
    });
  } catch (error) {
    console.error("Admin product PATCH error:", error);
    return NextResponse.json(
      { message: "Failed to update product" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const auth = authenticate(request);
  if ("response" in auth) return auth.response;

  const { id } = await context.params;
  const productId = Number(id);
  if (!Number.isInteger(productId) || productId <= 0) {
    return NextResponse.json({ message: "Invalid product ID" }, { status: 400 });
  }

  try {
    const result = await pool.query(
      "DELETE FROM products WHERE id = $1 RETURNING id",
      [productId]
    );

    if (result.rows.length === 0) {
      return NextResponse.json({ message: "Product not found" }, { status: 404 });
    }

    return NextResponse.json({ message: "Product deleted" });
  } catch (error) {
    console.error("Admin product DELETE error:", error);
    return NextResponse.json(
      { message: "Failed to delete product" },
      { status: 500 }
    );
  }
}
