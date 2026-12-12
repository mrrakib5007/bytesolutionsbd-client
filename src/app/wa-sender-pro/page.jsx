import { Anek_Bangla } from "next/font/google";
import WaSenderProClient from "./WaSenderProClient";

const anekBangla = Anek_Bangla({
  subsets: ["bengali", "latin"],
  weight: ["400", "500", "600", "700", "800"],
  display: "swap",
});

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL;

async function getWaSenderProduct() {
  if (!API_BASE_URL) return null;

  for (const slug of ["wa-sender-pro", "wa-sender-marketing-suite"]) {
    try {
      const res = await fetch(`${API_BASE_URL}/products/${slug}`, {
        next: { revalidate: 60, tags: ["products", `product-${slug}`] },
      });
      if (res.ok) {
        const data = await res.json();
        if (data && Array.isArray(data.variants) && data.variants.length > 0) {
          return data;
        }
      }
    } catch (error) {
      console.error(`Failed to fetch '${slug}' for /wa-sender-pro:`, error);
    }
  }
  return null;
}

export const metadata = {
  title: "WA Sender Pro - অটোমেটিক হোয়াটসঅ্যাপ মার্কেটিং সফটওয়্যার | Byte Solutions BD",
  description:
    "এক ক্লিকে হাজার হাজার কাস্টমারের কাছে পৌঁছান! অ্যান্টি-ব্যান প্রোটেকশন, Excel/CSV ইমপোর্ট, গ্রুপ কন্টাক্ট এক্সট্র্যাক্টর ও অটো-রিপ্লাই সহ WA Sender Pro কিনুন বিশেষ অফারে।",
  alternates: {
    canonical: "/wa-sender-pro",
  },
  openGraph: {
    title: "WA Sender Pro - অটোমেটিক হোয়াটসঅ্যাপ মার্কেটিং সফটওয়্যার",
    description:
      "সময় ও খরচ বাঁচিয়ে সেলস ৩ গুণ বাড়ান! অ্যান্টি-ব্যান প্রোটেকশন সহ WA Sender Pro এখন বিশেষ ডিসকাউন্ট অফারে।",
    url: "/wa-sender-pro",
    type: "website",
    images: [
      {
        url: "/wa-sender/campaigns-v2.jpg",
        width: 1200,
        height: 630,
        alt: "WA Sender Pro - Byte Solutions BD",
      },
    ],
  },
};

export default async function WaSenderProPage() {
  const product = await getWaSenderProduct();

  return (
    <div className={anekBangla.className}>
      <WaSenderProClient serverVariants={product?.variants || null} />
    </div>
  );
}
