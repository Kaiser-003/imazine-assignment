"use client";

import { Suspense, useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import StoreHeader from "@/components/StoreHeader";
import { addToCart } from "@/lib/cart";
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

function ProductDetailContent() {
  const params = useParams<{ slug: string }>();
  const slug = params?.slug;

  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedImage, setSelectedImage] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);

  useEffect(() => {
    if (!slug) return;
    fetch(`/api/products/${slug}`)
      .then(async (res) => {
        if (!res.ok) {
          setProduct(null);
          setLoading(false);
          return;
        }
        const data = (await res.json()) as { product?: Product };
        setProduct(data.product ?? null);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [slug]);

  function handleAddToCart() {
    if (!product || product.stock <= 0) return;
    addToCart(
      {
        productId: product.id,
        slug: product.slug,
        name: product.name,
        priceCents: product.price_cents,
        image: product.images[0] ?? "",
        stock: product.stock,
      },
      quantity
    );
    setAdded(true);
    setTimeout(() => setAdded(false), 2500);
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#F7F6F2] text-[#0B0B0C]">
      <StoreHeader />

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-8 py-10 sm:py-16">
        <Link
          href="/store"
          className="inline-block text-xs uppercase tracking-widest text-[#0B0B0C]/65 hover:text-[#0B0B0C] mb-8 transition-colors"
        >
          ← Back to Store
        </Link>

        {loading ? (
          <p className="text-xs uppercase tracking-[0.2em] text-[#0B0B0C]/60 py-12">
            Loading product...
          </p>
        ) : !product ? (
          <div className="border border-[#0B0B0C]/15 p-12 text-center">
            <h1 className="font-heading text-2xl font-semibold mb-3">
              Product not found
            </h1>
            <Link
              href="/store"
              className="inline-block mt-2 bg-[#0B0B0C] text-[#F7F6F2] px-5 py-2.5 text-xs uppercase tracking-wider"
            >
              Return to Store
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-16">
            {/* Image Gallery */}
            <div className="space-y-4">
              <div className="aspect-square w-full border border-[#0B0B0C]/15 bg-[#0B0B0C]/5 flex items-center justify-center p-8 overflow-hidden">
                {product.images[selectedImage] ? (
                  <img
                    src={product.images[selectedImage]}
                    alt={product.name}
                    className="w-full h-full object-contain transition-opacity duration-300"
                  />
                ) : (
                  <span className="text-xs uppercase tracking-widest text-[#0B0B0C]/40">
                    No Image
                  </span>
                )}
              </div>

              {product.images.length > 1 && (
                <div className="grid grid-cols-4 gap-3">
                  {product.images.map((img, idx) => (
                    <button
                      key={`${img}-${idx}`}
                      type="button"
                      onClick={() => setSelectedImage(idx)}
                      className={`aspect-square border p-2 bg-[#0B0B0C]/5 transition-all cursor-pointer ${
                        selectedImage === idx
                          ? "border-[#0B0B0C]"
                          : "border-[#0B0B0C]/15 opacity-70 hover:opacity-100"
                      }`}
                    >
                      <img
                        src={img}
                        alt={`${product.name} view ${idx + 1}`}
                        className="w-full h-full object-contain"
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Product Info */}
            <div className="flex flex-col justify-center">
              <p className="text-xs uppercase tracking-[0.2em] text-[#0B0B0C]/60 mb-3">
                IMAZINE · Cash on Delivery Available
              </p>
              <h1 className="font-heading text-3xl sm:text-4xl font-semibold tracking-tight mb-4">
                {product.name}
              </h1>
              <p className="font-heading text-2xl sm:text-3xl font-semibold mb-6">
                {formatCurrency(product.price_cents)}
              </p>

              <p className="text-sm sm:text-base text-[#0B0B0C]/80 leading-relaxed mb-6">
                {product.description}
              </p>

              {product.details && (
                <div className="border-y border-[#0B0B0C]/15 py-4 mb-8">
                  <p className="text-xs uppercase tracking-wider text-[#0B0B0C]/55 mb-1.5">
                    Specifications
                  </p>
                  <p className="text-xs sm:text-sm text-[#0B0B0C]/85">
                    {product.details}
                  </p>
                </div>
              )}

              <div className="space-y-4">
                <div className="flex items-center gap-4">
                  <span className="text-xs uppercase tracking-wider text-[#0B0B0C]/70">
                    Quantity
                  </span>
                  <div className="inline-flex items-center border border-[#0B0B0C]/25">
                    <button
                      type="button"
                      onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                      className="px-3.5 py-2 text-sm hover:bg-[#0B0B0C] hover:text-[#F7F6F2] transition-colors cursor-pointer"
                    >
                      −
                    </button>
                    <span className="px-4 py-2 text-sm font-medium min-w-[40px] text-center">
                      {quantity}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setQuantity((q) => Math.min(product.stock, q + 1))
                      }
                      disabled={product.stock <= 0}
                      className="px-3.5 py-2 text-sm hover:bg-[#0B0B0C] hover:text-[#F7F6F2] transition-colors cursor-pointer disabled:opacity-40"
                    >
                      +
                    </button>
                  </div>
                  <span className="text-xs text-[#0B0B0C]/60">
                    {product.stock > 0
                      ? `${product.stock} in stock`
                      : "Out of stock"}
                  </span>
                </div>

                <div className="flex flex-col sm:flex-row gap-3 pt-2">
                  <button
                    type="button"
                    disabled={product.stock <= 0}
                    onClick={handleAddToCart}
                    className="flex-1 bg-[#0B0B0C] text-[#F7F6F2] py-4 px-6 text-xs sm:text-sm uppercase tracking-widest transition-all duration-200 hover:bg-[#0B0B0C]/90 active:scale-[0.99] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                  >
                    {product.stock <= 0
                      ? "Out of Stock"
                      : added
                        ? "Added to Cart ✓"
                        : "Add to Cart"}
                  </button>

                  {added && (
                    <Link
                      href="/cart"
                      className="border border-[#0B0B0C] py-4 px-6 text-xs sm:text-sm uppercase tracking-widest text-center transition-all duration-200 hover:bg-[#0B0B0C] hover:text-[#F7F6F2]"
                    >
                      View Cart →
                    </Link>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

export default function ProductDetailPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-[#F7F6F2] text-[#0B0B0C]">
          <p className="text-xs uppercase tracking-[0.2em] text-[#0B0B0C]/60">
            Loading product...
          </p>
        </div>
      }
    >
      <ProductDetailContent />
    </Suspense>
  );
}
