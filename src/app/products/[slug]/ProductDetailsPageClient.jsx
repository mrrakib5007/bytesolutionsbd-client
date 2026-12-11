"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCart } from "@/context/CartContext";
import {
  FiStar,
  FiDownload,
  FiShield,
  FiRefreshCw,
  FiMinus,
  FiPlus,
  FiCheckCircle,
} from "react-icons/fi";
import { LuShoppingBag } from "react-icons/lu";

export default function ProductDetailsPageClient({ product }) {
  const router = useRouter();
  const { addToCart } = useCart();
  const isOutOfStock = Boolean(product.isOutOfStock);
  const [selectedVariant, setSelectedVariant] = useState(
    product.variants?.[0] || null
  );
  const [quantity, setQuantity] = useState(1);

  const handleAddToCart = () => {
    if (isOutOfStock) return;
    addToCart(product, selectedVariant, quantity);
  };

  const handleBuyNow = () => {
    if (isOutOfStock) return;
    addToCart(product, selectedVariant, quantity);
    router.push("/checkout");
  };

  return (
    <div className="min-h-screen bg-white text-slate-800">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <nav className="mb-6 flex items-center gap-2 text-sm">
          <Link
            href="/"
            className="font-bold text-gray-500 transition-colors hover:text-(--primary)"
          >
            Home
          </Link>
          <span className="text-slate-400">»</span>
          <Link
            href="/products"
            className="font-bold text-gray-500 transition-colors hover:text-(--primary)"
          >
            Products
          </Link>
          <span className="text-slate-400">»</span>
          <span className="font-bold text-(--primary)">{product.title}</span>
        </nav>

        <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12 lg:gap-14">
          <div className="lg:col-span-6">
            <div className="relative aspect-950/700 w-full overflow-hidden rounded-2xl border border-slate-200 bg-slate-100">
              <Image
                src={product.image}
                alt={product.title}
                fill
                priority
                className={`object-cover ${isOutOfStock ? "grayscale opacity-75" : ""}`}
                sizes="(max-width: 1024px) 100vw, 50vw"
              />
              {isOutOfStock && (
                <div className="absolute top-4 left-4 z-10">
                  <span className="rounded-lg bg-neutral-600 px-3 py-1 text-xs font-bold text-white shadow-sm">
                    Stock Out
                  </span>
                </div>
              )}
            </div>
          </div>

          <div className="flex flex-col lg:col-span-6">
            <div className="flex items-center gap-2.5 flex-wrap">
              <Link
                href={`/products?category=${encodeURIComponent(product.category || "")}`}
                className={`text-sm font-semibold hover:underline w-fit ${
                  isOutOfStock ? "text-slate-500" : "text-(--primary)"
                }`}
              >
                {product.category}
              </Link>
              {isOutOfStock && (
                <span className="inline-flex items-center rounded-full bg-neutral-200 px-3 py-0.5 text-xs font-bold text-neutral-700 border border-neutral-300">
                  Stock Out
                </span>
              )}
            </div>

            <h1
              className={`mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl ${
                isOutOfStock ? "text-slate-500" : "text-slate-900"
              }`}
            >
              {product.title}
            </h1>

            <div className="mt-3 flex items-center gap-1.5 text-sm">
              <FiStar className="h-4 w-4 fill-amber-400 text-amber-400" />
              <span className="font-medium text-slate-700">
                {product.rating} rating
              </span>
              <span className="text-slate-400">
                ({product.reviewsCount} reviews)
              </span>
            </div>

            <p className="mt-4 text-base leading-relaxed text-slate-600">
              {product.shortDescription}
            </p>

            <div className="mt-6">
              <div className="flex items-baseline gap-3">
                <span
                  className={`text-4xl font-extrabold ${
                    isOutOfStock ? "text-slate-400" : "text-slate-900"
                  }`}
                >
                  ৳{selectedVariant ? selectedVariant.price.toFixed(2) : "0.00"}
                </span>
                {selectedVariant?.originalPrice && (
                  <span className="text-lg text-slate-400 line-through">
                    ৳{selectedVariant.originalPrice.toFixed(2)}
                  </span>
                )}
              </div>
            </div>

            {product.variants && product.variants.length > 0 && (
              <div className="mt-6">
                <label className="text-sm font-semibold text-slate-900">
                  Select Plan / Duration
                </label>
                <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  {product.variants.map((variant) => {
                    const isSelected = selectedVariant?.id === variant.id;
                    return (
                      <button
                        key={variant.id}
                        type="button"
                        onClick={() => setSelectedVariant(variant)}
                        className={`flex flex-col items-start rounded-xl border p-3.5 text-left transition-all ${
                          isSelected
                            ? "border-(--primary) bg-emerald-50/40 text-emerald-950 shadow-xs ring-1 ring-(--primary)"
                            : "border-slate-200 bg-white text-slate-800 hover:border-slate-300 hover:bg-slate-50"
                        }`}
                      >
                        <span className="text-sm font-bold">
                          {variant.duration}
                        </span>
                        <span
                          className={`mt-1 text-xs ${
                            isSelected ? "text-emerald-700" : "text-slate-500"
                          }`}
                        >
                          ৳{variant.price.toFixed(2)}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
              <div
                className={`flex h-11 w-full items-center justify-between rounded-xl border border-slate-200 px-3 sm:w-auto sm:justify-center sm:px-2 ${
                  isOutOfStock ? "bg-slate-100 opacity-60" : "bg-white"
                }`}
              >
                <button
                  type="button"
                  disabled={isOutOfStock}
                  onClick={() => setQuantity((prev) => Math.max(1, prev - 1))}
                  className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-600 hover:bg-slate-100 active:scale-95 disabled:cursor-not-allowed"
                >
                  <FiMinus className="h-4 w-4" />
                </button>
                <span className="w-12 text-center text-sm font-semibold text-slate-900 sm:w-10">
                  {quantity}
                </span>
                <button
                  type="button"
                  disabled={isOutOfStock}
                  onClick={() => setQuantity((prev) => prev + 1)}
                  className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-600 hover:bg-slate-100 active:scale-95 disabled:cursor-not-allowed"
                >
                  <FiPlus className="h-4 w-4" />
                </button>
              </div>

              {isOutOfStock ? (
                <button
                  type="button"
                  disabled
                  className="flex h-11 w-full items-center justify-center gap-2 rounded-xl border border-neutral-300 bg-neutral-200 px-8 text-sm font-bold text-neutral-500 cursor-not-allowed sm:w-auto"
                >
                  <LuShoppingBag className="h-4 w-4" />
                  <span>Currently Out of Stock</span>
                </button>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={handleAddToCart}
                    className="flex h-11 w-full items-center justify-center gap-2 rounded-xl border border-(--primary) bg-white px-6 text-sm font-semibold text-emerald-700 transition-colors hover:bg-emerald-50 active:scale-98 sm:w-auto cursor-pointer"
                  >
                    <LuShoppingBag className="h-4 w-4" />
                    <span>Add to Cart</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleBuyNow}
                    className="flex h-11 w-full items-center justify-center rounded-xl bg-(--primary) px-7 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-(--primary-hover) active:scale-98 sm:w-auto cursor-pointer"
                  >
                    Buy Now
                  </button>
                </>
              )}
            </div>
            
          </div>
        </div>

        <div className="mt-14 border-t border-slate-200 pt-10">
          <div className="max-w-4xl space-y-8">
            <div>
              <h2 className="text-2xl font-bold text-slate-900">
                Product Description
              </h2>
              <p className="mt-4 text-base leading-relaxed text-slate-600">
                {product.longDescription}
              </p>
            </div>

            {product.features && product.features.length > 0 && (
              <div>
                <h3 className="text-xl font-bold text-slate-900">
                  Key Features
                </h3>
                <ul className="mt-4 grid grid-cols-1 gap-3.5 sm:grid-cols-2">
                  {product.features.map((feature, index) => (
                    <li
                      key={index}
                      className="flex items-start gap-3 rounded-xl border border-slate-100 bg-slate-50/60 p-3.5"
                    >
                      <FiCheckCircle className="mt-0.5 h-5 w-5 shrink-0 text-(--primary)" />
                      <span className="text-sm font-medium text-slate-700">
                        {feature}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}