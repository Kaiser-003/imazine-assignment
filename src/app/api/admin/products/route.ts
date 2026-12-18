import { NextRequest, NextResponse } from "next/server";
import { authenticate } from "@/lib/authenticate";
import { pool } from "@/lib/db";

function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export async function GET(request: NextRequest) {
  const auth = authenticate(request);
  if ("response" in auth) return auth.response;

  try {
    const result = await pool.query<{
      id: number;
      name: string;
      slug: string;
      description: string;
      details: string;
      price_cents: number;
      images: string[];
      stock: number;
      is_active: boolean;
      created_at: string;
    }>(`
      SELECT id, name, slug, description, details, price_cents, images, stock, is_active, created_at
      FROM products
      ORDER BY created_at DESC
    `);

    return NextResponse.json({ products: result.rows });
  } catch (error) {
    console.error("Admin products GET error:", error);
    return NextResponse.json(
      { message: "Failed to load products" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  const auth = authenticate(request);
  if ("response" in auth) return auth.response;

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

    const baseSlug = slugify(name) || `product-${Date.now()}`;
    const existing = await pool.query<{ id: number }>(
      "SELECT id FROM products WHERE slug = $1",
      [baseSlug]
    );
    const slug =
      existing.rows.length > 0 ? `${baseSlug}-${Date.now().toString().slice(-4)}` : baseSlug;

    const priceCents = Math.round(priceInr * 100);

    const result = await pool.query(
      `INSERT INTO products (name, slug, description, details, price_cents, images, stock, is_active)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
       RETURNING id, name, slug, description, details, price_cents, images, stock, is_active, created_at`,
      [name, slug, description, details, priceCents, images, stock, isActive]
    );

    return NextResponse.json(
      { message: "Product created", product: result.rows[0] },
      { status: 201 }
    );
  } catch (error) {
    console.error("Admin products POST error:", error);
    return NextResponse.json(
      { message: "Failed to create product" },
      { status: 500 }
    );
  }
}
