"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

interface UserProfile {
  id: number;
  name: string;
  email: string;
}

export default function DashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      router.replace("/");
      return;
    }

    fetch("/api/myself", {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    })
      .then(async (res) => {
        if (!res.ok) {
          localStorage.removeItem("token");
          router.replace("/");
          return;
        }
        const json = (await res.json()) as { data: UserProfile };
        setUser(json.data);
        setLoading(false);
      })
      .catch(() => {
        router.replace("/");
      });
  }, [router]);

  function handleLogout() {
    localStorage.removeItem("token");
    router.push("/");
  }

  if (loading) {
    return (
      <main className="min-h-screen flex items-center justify-center bg-[#F7F6F2] text-[#0B0B0C]">
        <p className="text-xs uppercase tracking-[0.2em] text-[#0B0B0C]/60">
          Verifying session...
        </p>
      </main>
    );
  }

  return (
    <main className="min-h-screen flex flex-col justify-between px-4 py-8 sm:px-8 sm:py-10 bg-[#F7F6F2] text-[#0B0B0C]">
      <header className="w-full max-w-5xl mx-auto flex items-center justify-between border-b border-[#0B0B0C]/15 pb-5">
        <Link
          href="/"
          className="font-heading text-lg sm:text-xl font-semibold tracking-tight transition-opacity duration-200 hover:opacity-70"
        >
          IMAZINE
        </Link>
        <button
          type="button"
          onClick={handleLogout}
          className="text-xs sm:text-sm uppercase tracking-widest border border-[#0B0B0C]/25 px-4 py-2 transition-all duration-200 hover:border-[#0B0B0C] hover:bg-[#0B0B0C] hover:text-[#F7F6F2] active:scale-[0.98] cursor-pointer"
        >
          Logout
        </button>
      </header>

      <section className="w-full max-w-5xl mx-auto py-12 flex-1">
        <p className="text-xs uppercase tracking-[0.2em] text-[#0B0B0C]/60 mb-2">
          Protected Area
        </p>
        <h1 className="font-heading text-3xl sm:text-4xl font-semibold tracking-tight mb-6">
          Welcome, {user?.name}
        </h1>
        <div className="border border-[#0B0B0C]/15 p-6 sm:p-8 max-w-xl">
          <p className="text-xs uppercase tracking-wider text-[#0B0B0C]/60 mb-1">
            Authenticated Account
          </p>
          <p className="text-sm font-medium">{user?.email}</p>
          <p className="text-xs text-[#0B0B0C]/60 mt-4">
            Ready for e-commerce tables (products, carts, orders) and admin
            management.
          </p>
          <div className="mt-6">
            <Link
              href="/store"
              className="inline-flex items-center justify-center bg-[#0B0B0C] text-[#F7F6F2] px-5 py-3 text-xs uppercase tracking-widest transition-all duration-200 hover:bg-[#0B0B0C]/90 active:scale-[0.98]"
            >
              Visit Store
            </Link>
          </div>
        </div>
      </section>

      <footer className="w-full max-w-5xl mx-auto text-xs text-[#0B0B0C]/50">
        IMAZINE · Protected Session
      </footer>
    </main>
  );
}
