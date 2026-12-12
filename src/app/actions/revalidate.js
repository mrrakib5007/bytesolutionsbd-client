"use server";

import { updateTag, revalidatePath } from "next/cache";

/**
 * Immediately expires Next.js server cache for all product pages, category counts & sitemap
 * while keeping Static/ISR + Partial Prerendering SEO intact.
 */
export async function revalidateProductsCache(slug) {
  try {
    updateTag("products");
    updateTag("categories");

    if (slug && typeof slug === "string") {
      updateTag(`product-${slug}`);
      revalidatePath(`/products/${slug}`, "page");
    }

    revalidatePath("/", "page");
    revalidatePath("/products", "page");
    revalidatePath("/products/[slug]", "page");
    revalidatePath("/wa-sender-pro", "page");
    revalidatePath("/sitemap.xml");
  } catch (err) {
    console.error("Failed to revalidate products cache:", err);
  }
}

/**
 * Immediately expires Next.js server cache for homepage & storefront categories.
 */
export async function revalidateCategoriesCache() {
  try {
    updateTag("categories");
    updateTag("products");

    revalidatePath("/", "page");
    revalidatePath("/products", "page");
  } catch (err) {
    console.error("Failed to revalidate categories cache:", err);
  }
}

/**
 * Immediately expires Next.js server cache for software downloads pages & sitemap.
 */
export async function revalidateDownloadsCache(slug) {
  try {
    updateTag("downloads");

    if (slug && typeof slug === "string") {
      updateTag(`download-${slug}`);
      revalidatePath(`/downloads/${slug}`, "page");
    }

    revalidatePath("/downloads", "page");
    revalidatePath("/downloads/[slug]", "page");
    revalidatePath("/sitemap.xml");
  } catch (err) {
    console.error("Failed to revalidate downloads cache:", err);
  }
}
