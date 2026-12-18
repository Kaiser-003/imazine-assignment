import { NextResponse } from "next/server";
import { pool } from "@/lib/db";

export async function GET() {
  const start = Date.now();
  try {
    const result = await pool.query<{ database: string; user: string }>(
      "SELECT current_database() AS database, current_user AS user"
    );
    const performance = `${Date.now() - start}ms`;

    return NextResponse.json(
      {
        success: true,
        data: result.rows[0],
        performance,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("DB test error:", error);
    return NextResponse.json(
      {
        success: false,
        message: "Database connection failed",
      },
      { status: 500 }
    );
  }
}
