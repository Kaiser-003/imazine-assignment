"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function RegisterPage() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);

    const trimmedName = name.trim();
    const trimmedEmail = email.trim();
    if (!trimmedName || !trimmedEmail || !password) {
      setError("Name, email, and password are required.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: trimmedName,
          email: trimmedEmail,
          password,
        }),
      });

      const data = (await res.json()) as { message?: string };

      if (!res.ok) {
        setError(data.message || "Registration failed.");
        setLoading(false);
        return;
      }

      router.push("/");
    } catch {
      setError("Network error. Please try again.");
      setLoading(false);
    }
  }

  return (
    <main className="min-h-screen flex flex-col justify-between px-4 py-8 sm:px-8 sm:py-10 bg-[#F7F6F2] text-[#0B0B0C]">
      <header className="w-full max-w-5xl mx-auto flex items-center justify-between">
        <Link
          href="/"
          className="font-heading text-lg sm:text-xl font-semibold tracking-tight transition-opacity duration-200 hover:opacity-70"
        >
          IMAZINE
        </Link>
        <Link
          href="/"
          className="text-xs sm:text-sm uppercase tracking-widest border border-[#0B0B0C]/20 px-3.5 py-2 transition-all duration-200 hover:border-[#0B0B0C] hover:bg-[#0B0B0C] hover:text-[#F7F6F2] active:scale-[0.98]"
        >
          Sign In
        </Link>
      </header>

      <section className="w-full max-w-md mx-auto my-auto py-12">
        <div className="border border-[#0B0B0C]/15 bg-[#F7F6F2] p-6 sm:p-10">
          <div className="mb-8">
            <p className="text-xs uppercase tracking-[0.2em] text-[#0B0B0C]/60 mb-2">
              Get Started
            </p>
            <h1 className="font-heading text-2xl sm:text-3xl font-semibold tracking-tight">
              Create account
            </h1>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5" noValidate>
            <div>
              <label
                htmlFor="register-name"
                className="block text-xs uppercase tracking-wider font-medium mb-2 text-[#0B0B0C]/80"
              >
                Full Name
              </label>
              <input
                id="register-name"
                type="text"
                autoComplete="name"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Alex Mercer"
                className="w-full bg-transparent border border-[#0B0B0C]/25 px-3.5 py-3 text-sm outline-none transition-colors duration-200 focus:border-[#0B0B0C] placeholder:text-[#0B0B0C]/35"
              />
            </div>

            <div>
              <label
                htmlFor="register-email"
                className="block text-xs uppercase tracking-wider font-medium mb-2 text-[#0B0B0C]/80"
              >
                Email Address
              </label>
              <input
                id="register-email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full bg-transparent border border-[#0B0B0C]/25 px-3.5 py-3 text-sm outline-none transition-colors duration-200 focus:border-[#0B0B0C] placeholder:text-[#0B0B0C]/35"
              />
            </div>

            <div>
              <label
                htmlFor="register-password"
                className="block text-xs uppercase tracking-wider font-medium mb-2 text-[#0B0B0C]/80"
              >
                Password
              </label>
              <input
                id="register-password"
                type="password"
                autoComplete="new-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full bg-transparent border border-[#0B0B0C]/25 px-3.5 py-3 text-sm outline-none transition-colors duration-200 focus:border-[#0B0B0C] placeholder:text-[#0B0B0C]/35"
              />
            </div>

            {error && (
              <div
                role="alert"
                className="border border-[#0B0B0C] bg-[#0B0B0C] text-[#F7F6F2] px-3.5 py-2.5 text-xs sm:text-sm"
              >
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-[#0B0B0C] text-[#F7F6F2] py-3.5 px-5 text-sm font-medium tracking-wide uppercase transition-all duration-200 hover:bg-[#0B0B0C]/90 active:scale-[0.99] disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
            >
              {loading ? "Creating account..." : "Create Account"}
            </button>
          </form>

          <p className="mt-6 text-xs text-[#0B0B0C]/65 text-center">
            Already have an account?{" "}
            <Link
              href="/"
              className="underline underline-offset-4 text-[#0B0B0C] hover:opacity-70 transition-opacity duration-200"
            >
              Sign in
            </Link>
          </p>
        </div>
      </section>

      <footer className="w-full max-w-5xl mx-auto text-center sm:text-left text-xs text-[#0B0B0C]/50">
        IMAZINE · Stateless JWT Authentication
      </footer>
    </main>
  );
}
