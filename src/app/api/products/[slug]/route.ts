import { NextRequest, NextResponse } from "next/server";
import { pool } from "@/lib/db";

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ slug: string }> }
) {
  const { slug } = await context.params;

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
    }>(
      `SELECT id, name, slug, description, details, price_cents, images, stock
       FROM products
       WHERE slug = $1 AND is_active = TRUE
       LIMIT 1`,
      [slug]
    );

    if (result.rows.length === 0) {
      return NextResponse.json(
        { message: "Product not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({ product: result.rows[0] });
  } catch (error) {
    console.error("Public product GET error:", error);
    return NextResponse.json(
      { message: "Failed to load product" },
      { status: 500 }
    );
  }
}
