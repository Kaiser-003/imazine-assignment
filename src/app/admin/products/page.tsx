"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import AdminNav from "@/components/AdminNav";
import { formatCurrency } from "@/lib/format";

interface ProductRecord {
  id: number;
  name: string;
  slug: string;
  description: string;
  details: string;
  price_cents: number;
  images: string[];
  stock: number;
  is_active: boolean;
}

export default function AdminProductsPage() {
  const router = useRouter();
  const [products, setProducts] = useState<ProductRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [editingId, setEditingId] = useState<number | null>(null);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [details, setDetails] = useState("");
  const [priceInr, setPriceInr] = useState("");
  const [stock, setStock] = useState("10");
  const [isActive, setIsActive] = useState(true);
  const [images, setImages] = useState<string[]>([""]);

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      router.replace("/");
      return;
    }

    fetch("/api/admin/products", {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then(async (res) => {
        if (res.status === 401) {
          localStorage.removeItem("token");
          router.replace("/");
          return;
        }
        const data = (await res.json()) as { products?: ProductRecord[] };
        setProducts(data.products ?? []);
        setLoading(false);
      })
      .catch(() => {
        setLoading(false);
      });
  }, [router]);

  function resetForm() {
    setEditingId(null);
    setName("");
    setDescription("");
    setDetails("");
    setPriceInr("");
    setStock("10");
    setIsActive(true);
    setImages([""]);
    setError(null);
  }

  function startEdit(product: ProductRecord) {
    setEditingId(product.id);
    setName(product.name);
    setDescription(product.description);
    setDetails(product.details);
    setPriceInr((product.price_cents / 100).toString());
    setStock(product.stock.toString());
    setIsActive(product.is_active);
    setImages(product.images.length > 0 ? product.images : [""]);
    setError(null);
    setFeedback(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function handleImageChange(index: number, value: string) {
    setImages((prev) => prev.map((img, i) => (i === index ? value : img)));
  }

  function addImageField() {
    setImages((prev) => [...prev, ""]);
  }

  function removeImageField(index: number) {
    setImages((prev) => {
      const next = prev.filter((_, i) => i !== index);
      return next.length > 0 ? next : [""];
    });
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    setFeedback(null);

    const token = localStorage.getItem("token");
    if (!token) {
      router.replace("/");
      return;
    }

    const parsedPrice = Number(priceInr);
    const parsedStock = Number(stock);

    if (!name.trim() || !description.trim()) {
      setError("Product name and description are required.");
      return;
    }
    if (!Number.isFinite(parsedPrice) || parsedPrice < 0) {
      setError("Enter a valid price in INR.");
      return;
    }
    if (!Number.isInteger(parsedStock) || parsedStock < 0) {
      setError("Enter a valid non-negative stock quantity.");
      return;
    }

    const cleanedImages = images.map((img) => img.trim()).filter(Boolean);

    setSaving(true);
    try {
      const url = editingId
        ? `/api/admin/products/${editingId}`
        : "/api/admin/products";
      const method = editingId ? "PATCH" : "POST";

      const res = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          name: name.trim(),
          description: description.trim(),
          details: details.trim(),
          priceInr: parsedPrice,
          stock: parsedStock,
          images: cleanedImages,
          isActive,
        }),
      });

      if (res.status === 401) {
        localStorage.removeItem("token");
        router.replace("/");
        return;
      }

      const data = (await res.json()) as {
        message?: string;
        product?: ProductRecord;
      };

      if (!res.ok || !data.product) {
        setError(data.message || "Failed to save product.");
        setSaving(false);
        return;
      }

      if (editingId) {
        setProducts((prev) =>
          prev.map((p) => (p.id === editingId ? data.product! : p))
        );
        setFeedback("Product updated.");
      } else {
        setProducts((prev) => [data.product!, ...prev]);
        setFeedback("Product created.");
      }

      resetForm();
    } catch {
      setError("Network error while saving product.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(productId: number) {
    const token = localStorage.getItem("token");
    if (!token) {
      router.replace("/");
      return;
    }

    setFeedback(null);
    setError(null);

    try {
      const res = await fetch(`/api/admin/products/${productId}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });

      if (res.status === 401) {
        localStorage.removeItem("token");
        router.replace("/");
        return;
      }

      if (!res.ok) {
        setError("Failed to delete product.");
        return;
      }

      setProducts((prev) => prev.filter((p) => p.id !== productId));
      if (editingId === productId) resetForm();
      setFeedback("Product deleted.");
    } catch {
      setError("Network error while deleting product.");
    }
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#F7F6F2] text-[#0B0B0C]">
      <AdminNav />

      <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-8 py-8 sm:py-12 space-y-12">
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-[#0B0B0C]/60 mb-2">
            Catalog
          </p>
          <h1 className="font-heading text-2xl sm:text-4xl font-semibold tracking-tight">
            Product Management
          </h1>
        </div>

        {feedback && (
          <div className="border border-[#0B0B0C] bg-[#0B0B0C] text-[#F7F6F2] px-4 py-2.5 text-xs sm:text-sm">
            {feedback}
          </div>
        )}

        {error && (
          <div className="border border-[#0B0B0C] bg-[#0B0B0C] text-[#F7F6F2] px-4 py-2.5 text-xs sm:text-sm">
            {error}
          </div>
        )}

        <section className="border border-[#0B0B0C]/15 p-6 sm:p-8">
          <div className="flex items-center justify-between mb-6">
            <h2 className="font-heading text-lg sm:text-xl font-semibold">
              {editingId ? "Edit Product" : "Add New Product"}
            </h2>
            {editingId && (
              <button
                type="button"
                onClick={resetForm}
                className="text-xs uppercase tracking-wider border border-[#0B0B0C]/25 px-3 py-1.5 hover:border-[#0B0B0C] cursor-pointer"
              >
                Cancel Edit
              </button>
            )}
          </div>

          <form onSubmit={handleSubmit} className="space-y-5" noValidate>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              <div>
                <label className="block text-xs uppercase tracking-wider font-medium mb-2 text-[#0B0B0C]/80">
                  Product Name
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="IMAZINE Studio Headphones"
                  className="w-full bg-transparent border border-[#0B0B0C]/25 px-3.5 py-2.5 text-sm outline-none focus:border-[#0B0B0C]"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs uppercase tracking-wider font-medium mb-2 text-[#0B0B0C]/80">
                    Price (INR ₹)
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    required
                    value={priceInr}
                    onChange={(e) => setPriceInr(e.target.value)}
                    placeholder="4999"
                    className="w-full bg-transparent border border-[#0B0B0C]/25 px-3.5 py-2.5 text-sm outline-none focus:border-[#0B0B0C]"
                  />
                </div>
                <div>
                  <label className="block text-xs uppercase tracking-wider font-medium mb-2 text-[#0B0B0C]/80">
                    Stock
                  </label>
                  <input
                    type="number"
                    min="0"
                    step="1"
                    required
                    value={stock}
                    onChange={(e) => setStock(e.target.value)}
                    className="w-full bg-transparent border border-[#0B0B0C]/25 px-3.5 py-2.5 text-sm outline-none focus:border-[#0B0B0C]"
                  />
                </div>
              </div>
            </div>

            <div>
              <label className="block text-xs uppercase tracking-wider font-medium mb-2 text-[#0B0B0C]/80">
                Description
              </label>
              <textarea
                rows={3}
                required
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Short product overview..."
                className="w-full bg-transparent border border-[#0B0B0C]/25 px-3.5 py-2.5 text-sm outline-none focus:border-[#0B0B0C]"
              />
            </div>

            <div>
              <label className="block text-xs uppercase tracking-wider font-medium mb-2 text-[#0B0B0C]/80">
                Product Details (Specs)
              </label>
              <input
                type="text"
                value={details}
                onChange={(e) => setDetails(e.target.value)}
                placeholder="40mm drivers · 48h battery · USB-C"
                className="w-full bg-transparent border border-[#0B0B0C]/25 px-3.5 py-2.5 text-sm outline-none focus:border-[#0B0B0C]"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="block text-xs uppercase tracking-wider font-medium text-[#0B0B0C]/80">
                  Product Images (URLs or /path)
                </label>
                <button
                  type="button"
                  onClick={addImageField}
                  className="text-xs uppercase tracking-wider border border-[#0B0B0C]/25 px-2.5 py-1 hover:border-[#0B0B0C] cursor-pointer"
                >
                  + Add Image
                </button>
              </div>
              <div className="space-y-2.5">
                {images.map((img, idx) => (
                  <div key={idx} className="flex gap-2">
                    <input
                      type="text"
                      value={img}
                      onChange={(e) => handleImageChange(idx, e.target.value)}
                      placeholder="/products/image.jpg"
                      className="flex-1 bg-transparent border border-[#0B0B0C]/25 px-3.5 py-2 text-sm outline-none focus:border-[#0B0B0C]"
                    />
                    <button
                      type="button"
                      onClick={() => removeImageField(idx)}
                      className="text-xs uppercase tracking-wider border border-[#0B0B0C]/25 px-3 py-2 hover:bg-[#0B0B0C] hover:text-[#F7F6F2] transition-colors cursor-pointer"
                    >
                      Remove
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex items-center gap-3">
              <input
                id="product-active"
                type="checkbox"
                checked={isActive}
                onChange={(e) => setIsActive(e.target.checked)}
                className="h-4 w-4 accent-[#0B0B0C]"
              />
              <label
                htmlFor="product-active"
                className="text-xs uppercase tracking-wider font-medium"
              >
                Active on Storefront
              </label>
            </div>

            <button
              type="submit"
              disabled={saving}
              className="bg-[#0B0B0C] text-[#F7F6F2] px-6 py-3 text-xs sm:text-sm uppercase tracking-wider transition-all duration-200 hover:bg-[#0B0B0C]/90 active:scale-[0.98] disabled:opacity-50 cursor-pointer"
            >
              {saving
                ? "Saving..."
                : editingId
                  ? "Update Product"
                  : "Create Product"}
            </button>
          </form>
        </section>

        <section>
          <h2 className="font-heading text-lg sm:text-xl font-semibold mb-4">
            All Products ({products.length})
          </h2>

          {loading ? (
            <p className="text-xs uppercase tracking-[0.2em] text-[#0B0B0C]/60 py-8">
              Loading products...
            </p>
          ) : products.length === 0 ? (
            <div className="border border-dashed border-[#0B0B0C]/25 p-10 text-center">
              <p className="text-sm text-[#0B0B0C]/65">
                No products yet. Add your first product above.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {products.map((product) => (
                <article
                  key={product.id}
                  className="border border-[#0B0B0C]/15 p-5 flex flex-col justify-between gap-4 transition-colors duration-200 hover:border-[#0B0B0C]/40"
                >
                  <div>
                    <div className="flex items-start justify-between gap-3 mb-2">
                      <h3 className="font-heading text-base sm:text-lg font-semibold">
                        {product.name}
                      </h3>
                      <span className="font-heading text-base font-semibold whitespace-nowrap">
                        {formatCurrency(product.price_cents)}
                      </span>
                    </div>
                    <p className="text-xs sm:text-sm text-[#0B0B0C]/75 line-clamp-2 mb-3">
                      {product.description}
                    </p>
                    <p className="text-xs text-[#0B0B0C]/60">
                      Stock: {product.stock} ·{" "}
                      {product.is_active ? "Active" : "Hidden"} ·{" "}
                      {product.images.length} image(s)
                    </p>
                  </div>

                  <div className="flex items-center gap-2 pt-2 border-t border-[#0B0B0C]/10">
                    <button
                      type="button"
                      onClick={() => startEdit(product)}
                      className="text-xs uppercase tracking-wider border border-[#0B0B0C]/25 px-3.5 py-1.5 hover:border-[#0B0B0C] hover:bg-[#0B0B0C] hover:text-[#F7F6F2] transition-all cursor-pointer"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(product.id)}
                      className="text-xs uppercase tracking-wider border border-[#0B0B0C]/25 px-3.5 py-1.5 hover:border-[#0B0B0C] hover:bg-[#0B0B0C] hover:text-[#F7F6F2] transition-all cursor-pointer"
                    >
                      Delete
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
