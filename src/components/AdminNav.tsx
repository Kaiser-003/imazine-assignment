"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

const NAV_ITEMS = [
  { href: "/admin", label: "Dashboard" },
  { href: "/admin/orders", label: "Orders" },
  { href: "/admin/products", label: "Products" },
];

export default function AdminNav() {
  const pathname = usePathname();
  const router = useRouter();

  function handleLogout() {
    localStorage.removeItem("token");
    router.push("/");
  }

  return (
    <header className="w-full border-b border-[#0B0B0C]/15 bg-[#F7F6F2]">
      <div className="max-w-6xl mx-auto px-4 sm:px-8 py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center justify-between">
          <Link
            href="/admin"
            className="font-heading text-lg sm:text-xl font-semibold tracking-tight transition-opacity duration-200 hover:opacity-70"
          >
            IMAZINE <span className="text-xs uppercase tracking-widest opacity-50 ml-1">Admin</span>
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="sm:hidden text-xs uppercase tracking-widest border border-[#0B0B0C]/25 px-3 py-1.5 transition-all duration-200 hover:border-[#0B0B0C] hover:bg-[#0B0B0C] hover:text-[#F7F6F2] active:scale-[0.98] cursor-pointer"
          >
            Logout
          </button>
        </div>

        <nav className="flex items-center gap-2 sm:gap-3 overflow-x-auto">
          {NAV_ITEMS.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`text-xs sm:text-sm uppercase tracking-wider px-3.5 py-2 border transition-all duration-200 whitespace-nowrap ${
                  active
                    ? "bg-[#0B0B0C] text-[#F7F6F2] border-[#0B0B0C]"
                    : "border-[#0B0B0C]/20 text-[#0B0B0C] hover:border-[#0B0B0C]"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
          <button
            type="button"
            onClick={handleLogout}
            className="hidden sm:inline-flex text-xs sm:text-sm uppercase tracking-wider border border-[#0B0B0C]/25 px-3.5 py-2 transition-all duration-200 hover:border-[#0B0B0C] hover:bg-[#0B0B0C] hover:text-[#F7F6F2] active:scale-[0.98] cursor-pointer"
          >
            Logout
          </button>
        </nav>
      </div>
    </header>
  );
}
