"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  FiArrowRight,
  FiSend,
  FiPenTool,
  FiBriefcase,
  FiCpu,
  FiShield,
  FiTv,
  FiCode,
  FiDatabase,
  FiGrid,
  FiPackage,
  FiTag,
  FiLayers,
  FiGlobe,
  FiZap,
  FiSmartphone,
  FiMonitor,
} from "react-icons/fi";
import SectionHeading from "@/components/Shared/SectionHeading";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL;

export const CATEGORY_ICON_MAP = {
  FiSend,
  FiGrid,
  FiCpu,
  FiShield,
  FiPenTool,
  FiBriefcase,
  FiCode,
  FiTv,
  FiDatabase,
  FiPackage,
  FiTag,
  FiLayers,
  FiGlobe,
  FiZap,
  FiSmartphone,
  FiMonitor,
};

export default function CategorySection({ initialCategories = [] }) {
  const [fetchedCategories, setFetchedCategories] = useState([]);
  const [loading, setLoading] = useState(initialCategories.length === 0);

  useEffect(() => {
    if (initialCategories.length > 0) return;

    let isMounted = true;

    fetch(`${API_BASE_URL}/categories`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!isMounted) return;
        const list = Array.isArray(data?.data)
          ? data.data
          : Array.isArray(data)
          ? data
          : [];
        if (list.length > 0) {
          setFetchedCategories(list);
        }
      })
      .catch((error) => {
        console.error("Failed to load categories from API:", error);
      })
      .finally(() => {
        if (isMounted) {
          setLoading(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, [initialCategories.length]);

  const categories =
    initialCategories.length > 0 ? initialCategories : fetchedCategories;

  const displayedCategories = categories.slice(0, 10);
  const hasMoreCategories = categories.length > 10;

  return (
    <section className="py-12 sm:py-16 lg:py-20 bg-neutral-50/60">
      <div className="mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading badge="Categories" title="Browse by Category" />

        {loading ? (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 md:grid-cols-4 lg:grid-cols-5 lg:gap-5">
            {Array.from({ length: 5 }).map((_, idx) => (
              <div
                key={idx}
                className="h-32 w-full animate-pulse rounded-2xl bg-gray-200/60"
              />
            ))}
          </div>
        ) : displayedCategories.length > 0 ? (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 md:grid-cols-4 lg:grid-cols-5 lg:gap-5">
            {displayedCategories.map((item) => {
              const title = item.name || item.title || "Category";
              const Icon = CATEGORY_ICON_MAP[item.icon] || FiGrid;
              const count = Number(item.productCount) || 0;
              const countLabel =
                typeof item.productCount === "number"
                  ? `${count} ${count === 1 ? "Product" : "Products"}`
                  : item.itemCount || "Explore Products";

              return (
                <Link
                  key={item._id || item.slug || title}
                  href={`/products?category=${encodeURIComponent(title)}`}
                  className="group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-gray-200/80 bg-white p-4 sm:p-5 shadow-xs transition-all duration-300 hover:-translate-y-1 hover:border-(--primary)/40 hover:shadow-lg active:scale-98"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex h-10 w-10 sm:h-11 sm:w-11 items-center justify-center rounded-xl bg-(--primary)/10 text-(--primary) transition-all duration-300 group-hover:bg-(--primary) group-hover:text-white">
                      <Icon className="h-5 w-5" />
                    </div>

                    <span className="flex h-7 w-7 items-center justify-center rounded-full text-neutral-400 opacity-0 transition-all duration-200 group-hover:opacity-100 group-hover:text-(--primary) group-hover:translate-x-0.5">
                      <FiArrowRight className="h-3.5 w-3.5" />
                    </span>
                  </div>

                  <div className="mt-4 sm:mt-5">
                    <h3 className="text-sm font-bold text-neutral-900 group-hover:text-(--primary) transition-colors duration-200 sm:text-base line-clamp-1">
                      {title}
                    </h3>
                    <p className="mt-1 text-xs text-neutral-500">{countLabel}</p>
                  </div>
                </Link>
              );
            })}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-gray-200 bg-white py-10 text-center text-sm text-gray-500">
            No categories available right now.
          </div>
        )}

        {hasMoreCategories && (
          <div className="mt-8 flex justify-center sm:mt-10 lg:mt-12">
            <Link
              href="/products"
              className="group inline-flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-6 py-3 text-sm font-semibold text-neutral-800 shadow-xs transition-all duration-200 hover:border-(--primary) hover:text-(--primary) active:scale-95 sm:text-base"
            >
              <span>View All Categories</span>
              <FiArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
            </Link>
          </div>
        )}
      </div>
    </section>
  );
}
