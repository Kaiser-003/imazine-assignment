"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { getCartCount } from "@/lib/cart";

export default function StoreHeader() {
  const [count, setCount] = useState(0);

  useEffect(() => {
    const sync = () => setCount(getCartCount());
    sync();
    window.addEventListener("cart-updated", sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener("cart-updated", sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  return (
    <header className="w-full border-b border-[#0B0B0C]/15 bg-[#F7F6F2] sticky top-0 z-30">
      <div className="max-w-6xl mx-auto px-4 sm:px-8 py-4 flex items-center justify-between gap-4">
        <Link
          href="/store"
          className="font-heading text-lg sm:text-xl font-semibold tracking-tight transition-opacity duration-200 hover:opacity-70"
        >
          IMAZINE
        </Link>

        <nav className="flex items-center gap-3 sm:gap-6">
          <Link
            href="/store#collection"
            className="text-xs sm:text-sm uppercase tracking-wider hover:opacity-65 transition-opacity"
          >
            Collection
          </Link>
          <Link
            href="/cart"
            className="text-xs sm:text-sm uppercase tracking-wider border border-[#0B0B0C]/25 px-3.5 py-2 transition-all duration-200 hover:border-[#0B0B0C] hover:bg-[#0B0B0C] hover:text-[#F7F6F2] active:scale-[0.98]"
          >
            Cart ({count})
          </Link>
          <Link
            href="/dashboard"
            className="hidden sm:inline-flex text-xs uppercase tracking-wider opacity-70 hover:opacity-100 transition-opacity"
          >
            Account
          </Link>
        </nav>
      </div>
    </header>
  );
}
