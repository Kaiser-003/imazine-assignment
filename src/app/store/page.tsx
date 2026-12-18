"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import StoreHeader from "@/components/StoreHeader";
import { formatCurrency } from "@/lib/format";

interface Product {
  id: number;
  name: string;
  slug: string;
  description: string;
  details: string;
  price_cents: number;
  images: string[];
  stock: number;
}

const FEATURES = [
  {
    title: "Machined Precision",
    body: "Every silhouette is milled and finished for tactile balance and daily durability.",
  },
  {
    title: "Cash on Delivery",
    body: "Simple, transparent ordering across India with pay-at-doorstep convenience.",
  },
  {
    title: "2-Year Warranty",
    body: "Backed by direct replacement support and verified quality inspection.",
  },
];

const REVIEWS = [
  {
    author: "Rohan K.",
    city: "Bengaluru",
    quote:
      "The build quality feels effortless. Zero clutter, just solid hardware that works.",
  },
  {
    author: "Ananya M.",
    city: "Mumbai",
    quote:
      "Delivered in two days with Cash on Delivery. Packaging and finish are top-tier.",
  },
  {
    author: "Vikram S.",
    city: "Delhi",
    quote:
      "Minimalist design that actually elevates my desk setup without screaming for attention.",
  },
];

const FAQS = [
  {
    q: "How does Cash on Delivery (COD) work?",
    a: "Place your order with your delivery address and pincode. You pay the exact order total in cash or UPI at your doorstep when the package arrives.",
  },
  {
    q: "How long does shipping take?",
    a: "Orders are dispatched within 24 hours and typically arrive within 2–5 business days across serviceable Indian pincodes.",
  },
  {
    q: "What is your return policy?",
    a: "We offer a 7-day hassle-free replacement or return for any unused item in its original packaging.",
  },
];

export default function StoreHomePage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  useEffect(() => {
    fetch("/api/products")
      .then((res) => res.json())
      .then((data: { products?: Product[] }) => {
        setProducts(data.products ?? []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-[#F7F6F2] text-[#0B0B0C]">
      <StoreHeader />

      <main className="flex-1">
        {/* Hero Section */}
        <section className="max-w-6xl mx-auto px-4 sm:px-8 py-16 sm:py-24 border-b border-[#0B0B0C]/15">
          <p className="text-xs uppercase tracking-[0.25em] text-[#0B0B0C]/60 mb-4">
            IMAZINE · Essential Hardware
          </p>
          <h1 className="font-heading text-4xl sm:text-6xl lg:text-7xl font-semibold tracking-tight leading-[1.05] max-w-4xl">
            Designed with restraint. Built for everyday focus.
          </h1>
          <p className="mt-6 text-sm sm:text-base text-[#0B0B0C]/75 max-w-xl leading-relaxed">
            Precision-crafted audio and desk essentials engineered to remove
            visual noise and elevate your daily workspace.
          </p>
          <div className="mt-8 flex flex-wrap gap-4">
            <a
              href="#collection"
              className="bg-[#0B0B0C] text-[#F7F6F2] px-6 py-3.5 text-xs sm:text-sm uppercase tracking-widest transition-all duration-200 hover:bg-[#0B0B0C]/90 active:scale-[0.98]"
            >
              Explore Collection
            </a>
            <Link
              href="/cart"
              className="border border-[#0B0B0C]/25 px-6 py-3.5 text-xs sm:text-sm uppercase tracking-widest transition-all duration-200 hover:border-[#0B0B0C] active:scale-[0.98]"
            >
              View Cart
            </Link>
          </div>
        </section>

        {/* Product Highlight & Collection */}
        <section
          id="collection"
          className="max-w-6xl mx-auto px-4 sm:px-8 py-16 sm:py-20 border-b border-[#0B0B0C]/15"
        >
          <div className="flex items-end justify-between mb-10">
            <div>
              <p className="text-xs uppercase tracking-[0.2em] text-[#0B0B0C]/60 mb-2">
                Collection
              </p>
              <h2 className="font-heading text-2xl sm:text-4xl font-semibold tracking-tight">
                Featured Products
              </h2>
            </div>
          </div>

          {loading ? (
            <p className="text-xs uppercase tracking-[0.2em] text-[#0B0B0C]/60 py-12">
              Loading collection...
            </p>
          ) : products.length === 0 ? (
            <div className="border border-dashed border-[#0B0B0C]/25 p-12 text-center">
              <p className="text-sm text-[#0B0B0C]/65">
                No products available yet. Add products from the{" "}
                <Link href="/admin/products" className="underline">
                  Admin Panel
                </Link>
                .
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {products.map((product) => (
                <Link
                  key={product.id}
                  href={`/products/${product.slug}`}
                  className="group border border-[#0B0B0C]/15 flex flex-col justify-between transition-all duration-200 hover:border-[#0B0B0C]"
                >
                  <div className="aspect-[4/3] w-full bg-[#0B0B0C]/5 overflow-hidden flex items-center justify-center p-6">
                    {product.images[0] ? (
                      <img
                        src={product.images[0]}
                        alt={product.name}
                        className="w-full h-full object-contain transition-transform duration-300 group-hover:scale-[1.03]"
                      />
                    ) : (
                      <span className="text-xs uppercase tracking-widest text-[#0B0B0C]/40">
                        No Image
                      </span>
                    )}
                  </div>

                  <div className="p-5 sm:p-6 flex-1 flex flex-col justify-between gap-4">
                    <div>
                      <div className="flex items-start justify-between gap-3">
                        <h3 className="font-heading text-lg font-semibold leading-snug">
                          {product.name}
                        </h3>
                        <span className="font-heading text-base font-semibold whitespace-nowrap">
                          {formatCurrency(product.price_cents)}
                        </span>
                      </div>
                      <p className="text-xs sm:text-sm text-[#0B0B0C]/70 mt-2 line-clamp-2">
                        {product.description}
                      </p>
                    </div>

                    <div className="flex items-center justify-between pt-3 border-t border-[#0B0B0C]/10 text-xs uppercase tracking-wider">
                      <span className="text-[#0B0B0C]/60">
                        {product.stock > 0 ? "In Stock" : "Out of Stock"}
                      </span>
                      <span className="group-hover:translate-x-1 transition-transform duration-200">
                        View →
                      </span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </section>

        {/* Key Features */}
        <section className="max-w-6xl mx-auto px-4 sm:px-8 py-16 sm:py-20 border-b border-[#0B0B0C]/15">
          <p className="text-xs uppercase tracking-[0.2em] text-[#0B0B0C]/60 mb-2">
            Why IMAZINE
          </p>
          <h2 className="font-heading text-2xl sm:text-3xl font-semibold tracking-tight mb-10">
            Built around essentials
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {FEATURES.map((feat) => (
              <div key={feat.title} className="border border-[#0B0B0C]/15 p-6">
                <h3 className="font-heading text-lg font-semibold mb-2">
                  {feat.title}
                </h3>
                <p className="text-sm text-[#0B0B0C]/75 leading-relaxed">
                  {feat.body}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Customer Reviews */}
        <section className="max-w-6xl mx-auto px-4 sm:px-8 py-16 sm:py-20 border-b border-[#0B0B0C]/15">
          <p className="text-xs uppercase tracking-[0.2em] text-[#0B0B0C]/60 mb-2">
            Reviews
          </p>
          <h2 className="font-heading text-2xl sm:text-3xl font-semibold tracking-tight mb-10">
            Trusted by customers
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {REVIEWS.map((rev) => (
              <blockquote
                key={rev.author}
                className="border border-[#0B0B0C]/15 p-6 flex flex-col justify-between gap-4"
              >
                <p className="text-sm leading-relaxed text-[#0B0B0C]/85">
                  “{rev.quote}”
                </p>
                <footer className="text-xs uppercase tracking-wider text-[#0B0B0C]/60">
                  {rev.author} · {rev.city}
                </footer>
              </blockquote>
            ))}
          </div>
        </section>

        {/* FAQ */}
        <section className="max-w-4xl mx-auto px-4 sm:px-8 py-16 sm:py-20">
          <p className="text-xs uppercase tracking-[0.2em] text-[#0B0B0C]/60 mb-2">
            Support
          </p>
          <h2 className="font-heading text-2xl sm:text-3xl font-semibold tracking-tight mb-8">
            Frequently Asked Questions
          </h2>
          <div className="divide-y divide-[#0B0B0C]/15 border-y border-[#0B0B0C]/15">
            {FAQS.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={item.q} className="py-4">
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="w-full flex items-center justify-between text-left gap-4 cursor-pointer"
                  >
                    <span className="font-heading text-base sm:text-lg font-medium">
                      {item.q}
                    </span>
                    <span className="text-lg">{isOpen ? "−" : "+"}</span>
                  </button>
                  {isOpen && (
                    <p className="mt-3 text-sm text-[#0B0B0C]/75 leading-relaxed">
                      {item.a}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      </main>

      <footer className="border-t border-[#0B0B0C]/15 bg-[#F7F6F2]">
        <div className="max-w-6xl mx-auto px-4 sm:px-8 py-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#0B0B0C]/60">
          <p className="font-heading text-sm font-semibold text-[#0B0B0C]">
            IMAZINE
          </p>
          <div className="flex items-center gap-6 uppercase tracking-wider">
            <Link href="/store" className="hover:text-[#0B0B0C]">
              Store
            </Link>
            <Link href="/cart" className="hover:text-[#0B0B0C]">
              Cart
            </Link>
            <Link href="/admin" className="hover:text-[#0B0B0C]">
              Admin
            </Link>
          </div>
          <p>© 2026 IMAZINE. Cash on Delivery.</p>
        </div>
      </footer>
    </div>
  );
}
