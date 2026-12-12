"use client";

import { useState, useMemo } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import {
  FiCheckCircle,
  FiChevronDown,
  FiShield,
  FiZap,
  FiSend,
  FiUsers,
  FiFileText,
  FiBarChart2,
  FiClock,
  FiMessageSquare,
  FiMinus,
  FiPlus,
  FiShoppingBag,
  FiLock,
  FiArrowDown,
  FiX,
  FiStar,
  FiAward,
} from "react-icons/fi";
import Logo from "@/components/Shared/Logo";
import FloatingWhatsApp from "@/components/Home/FloatingWhatsApp";

// Replace with your exact YouTube demo video ID when ready
const DEMO_YOUTUBE_EMBED_URL = "https://www.youtube.com/embed/dQw4w9WgXcQ?rel=0";
const SUPPORT_WHATSAPP_NUMBER = "8801991465007";

const VARIANTS = [
  {
    id: "6-months",
    name: "WA Sender Pro - ৬ মাস লাইসেন্স",
    shortName: "৬ মাস লাইসেন্স (6 Months)",
    duration: "6 Months",
    price: 199,
    regularPrice: 1999,
    badge: "Starter",
    description: "১টি পিসি • সকল প্রো ফিচার • ৬ মাস ফ্রি আপডেট ও সাপোর্ট",
  },
  {
    id: "1-year",
    name: "WA Sender Pro - ১ বছর লাইসেন্স",
    shortName: "১ বছর লাইসেন্স (1 Year)",
    duration: "1 Year",
    price: 349,
    regularPrice: 3499,
    badge: "Most Popular",
    popular: true,
    description: "১টি পিসি • সকল প্রো ফিচার • ১ বছর ফ্রি আপডেট ও প্রায়োরিটি সাপোর্ট",
  },
  {
    id: "lifetime",
    name: "WA Sender Pro - লাইফটাইম লাইসেন্স",
    shortName: "লাইফটাইম লাইসেন্স (Lifetime)",
    duration: "Lifetime",
    price: 499,
    regularPrice: 4999,
    badge: "Best Value",
    description: "১টি পিসি • আজীবন ব্যবহার • সব নতুন আপডেট ও ভিআইপি সাপোর্ট",
  },
];

const FEATURES = [
  {
    icon: FiUsers,
    title: "Google Maps ও Web Data Extractor",
    desc: "Google Maps, ওয়েবসাইট, সোশ্যাল মিডিয়া এবং হোয়াটসঅ্যাপ গ্রুপ থেকে টার্গেটেড কাস্টমারদের ফোন নম্বর ও ইমেইল কালেক্ট করুন।",
  },
  {
    icon: FiSend,
    title: "স্মার্ট Campaigns ও বাল্ক মেসেজ",
    desc: "Excel / CSV ফাইল ইমপোর্ট করে এক ক্লিকেই হাজার হাজার কাস্টমারের কাছে টেক্সট, ছবি, ভিডিও ও PDF ক্যাম্পেইন পাঠান।",
  },
  {
    icon: FiMessageSquare,
    title: "Auto-Reply / KeyMarker চ্যাটবট",
    desc: "Bot Engine অন করে কাস্টমারের কী-ওয়ার্ড অনুযায়ী অটোমেটিক রিপ্লাই সেট করুন (Min/Max হিউম্যান-লাইক ডিলে সহ)।",
  },
  {
    icon: FiFileText,
    title: "Number Tools ও Group Tools",
    desc: "একটিভ হোয়াটসঅ্যাপ নম্বর ফিল্টার, ডাইনামিক নাম এবং গ্রুপ মেম্বার এক্সট্র্যাক্ট ও ম্যানেজমেন্ট সুবিধা।",
  },
  {
    icon: FiBarChart2,
    title: "মাল্টি-অ্যাকাউন্ট ও Quick Replies",
    desc: "একাধিক হোয়াটসঅ্যাপ অ্যাকাউন্ট কানেক্ট করুন এবং সেভ করা Quick Replies ও History রিপোর্ট দিয়ে দ্রুত কাজ করুন।",
  },
  {
    icon: FiShield,
    title: "অ্যাকাউন্ট Warmer ও অ্যান্টি-ব্যান",
    desc: "বিল্ট-ইন WhatsApp Warmer ও স্মার্ট টাইম ডিলে সেটিংস আপনার নম্বরকে ব্যান হওয়া থেকে সুরক্ষিত রাখে।",
  },
];

const OUTCOME_HIGHLIGHTS = [
  "বাড়তি অ্যাড খরচ ছাড়াই সরাসরি কাস্টমারের ইনবক্সে পৌঁছে সেলস ৩ গুণ বাড়াতে পারবেন",
  "ম্যানুয়ালি মেসেজ পাঠানোর ঝামেলা দূর হয়ে আপনার মূল্যবান সময় বাঁচবে ৯০% পর্যন্ত",
  "Google Maps, ওয়েবসাইট ও গ্রুপ থেকে টার্গেটেড কাস্টমার লিড সংগ্রহ করতে পারবেন",
  "পুরোনো কাস্টমারদের কাছে অফার ও ডিসকাউন্ট পাঠিয়ে নিয়মিত রিপিট অর্ডার পাবেন",
  "Auto-Reply চ্যাটবটের মাধ্যমে অফলাইনে থাকলেও ২৪/৭ কাস্টমারকে উত্তর দিতে পারবেন",
  "Excel বা CSV থেকে নম্বর সেভ ছাড়াই কাস্টমারের নামসহ মেসেজ পাঠাতে পারবেন",
  "অ্যান্টি-ব্যান ডিলে ও Account Warmer দিয়ে হোয়াটসঅ্যাপ নম্বর নিরাপদ রাখতে পারবেন",
  "ই-কমার্স, এজেন্সি বা অনলাইন শপের জন্য সহজ সেটআপ ও ২৪/৭ বাংলা সাপোর্ট পাবেন",
];

const FAQS = [
  {
    q: "অর্ডার করার কতক্ষণ পর সফটওয়্যার ও লাইসেন্স কী পাবো?",
    a: "অর্ডার কনফার্ম করার ৫-১৫ মিনিটের মধ্যেই আপনার ইমেইল বা হোয়াটসঅ্যাপে ডাউনলোড লিংক, লাইসেন্স কী এবং সেটআপ ভিডিও পাঠিয়ে দেওয়া হবে।",
  },
  {
    q: "সফটওয়্যারটি কি মোবাইলে চলবে নাকি কম্পিউটার লাগবে?",
    a: "এটি একটি উইন্ডোজ ডেস্কটপ সফটওয়্যার। আপনার Windows ল্যাপটপ বা ডেস্কটপ পিসিতে খুব সহজেই এটি ব্যবহার করতে পারবেন।",
  },
  {
    q: "সফটওয়্যারটি চালাতে কি কোনো টেকনিক্যাল নলেজ বা কোডিং জানতে হবে?",
    a: "একদমই না! এটি খুবই সহজ ও ইউজার-ফ্রেন্ডলি। QR কোড স্ক্যান করে আপনার হোয়াটসঅ্যাপ কানেক্ট করবেন আর Excel ফাইল দিয়ে মেসেজ পাঠাবেন। সাথে বাংলা ভিডিও টিউটোরিয়াল থাকছেই।",
  },
  {
    q: "একবার কিনলে কি প্রতি মাসে আবার টাকা দিতে হবে?",
    a: "না, কোনো মাসিক হিডেন চার্জ নেই! আপনি আপনার পছন্দমতো ৬ মাস, ১ বছর অথবা লাইফটাইম প্যাকেজ নিতে পারেন। নির্ধারিত সময়ের মধ্যে সব আপডেট একদম ফ্রি পাবেন।",
  },
  {
    q: "সেটআপ করতে কোনো সমস্যা হলে কি সাপোর্ট পাবো?",
    a: "অবশ্যই! যেকোনো সমস্যায় আমাদের হোয়াটসঅ্যাপ সাপোর্ট টিম AnyDesk বা TeamViewer-এর মাধ্যমে সরাসরি আপনার পিসিতে সেটআপ করে দেবে।",
  },
];

const SOFTWARE_IMAGES = [
  {
    src: "/wa-sender/tools-scrapers.jpg",
    badge: "Tools & Scrapers",
    title: "Google Maps Data Extractor",
    caption:
      "Google Maps, ওয়েবসাইট ও গ্রুপ থেকে দ্রুত টার্গেটেড কাস্টমার লিড সংগ্রহ করুন",
  },
  {
    src: "/wa-sender/campaigns-v2.jpg",
    badge: "Campaigns",
    title: "স্মার্ট Campaigns ও কন্টাক্ট ইমপোর্ট",
    caption:
      "Excel বা CSV কন্টাক্ট ইমপোর্ট করে এক ক্লিকেই আনলিমিটেড বাল্ক ক্যাম্পেইন চালান",
  },
  {
    src: "/wa-sender/auto-reply-bot.jpg",
    badge: "Auto-Reply Bot",
    title: "Auto-reply চ্যাটবট",
    caption:
      "কাস্টম কী-ওয়ার্ড ও বট রুলস দিয়ে ২৪/৭ অটোমেটিক কাস্টমার রিপ্লাই দিন",
  },
];

function toBanglaDigits(num) {
  const map = ["০", "১", "২", "৩", "৪", "৫", "৬", "৭", "৮", "৯"];
  return String(num).replace(/\d/g, (d) => map[Number(d)]);
}

export default function WaSenderProClient({ serverVariants = null }) {
  const router = useRouter();
  // Normalize server variants from MongoDB (with static fallback)
  const variants = useMemo(() => {
    if (Array.isArray(serverVariants) && serverVariants.length > 0) {
      return serverVariants.map((v, idx) => {
        const price = Number(v.price) || 0;
        const orig = Number(v.originalPrice);
        const regularPrice =
          orig > price ? orig : Math.max(price * 2, price + 500);
        const label = (v.name || v.duration || `Plan ${idx + 1}`).trim();
        const isPopular =
          idx === 1 ||
          label.toLowerCase().includes("1 year") ||
          label.includes("১ বছর");

        return {
          id: String(v.id ?? v._id ?? `plan-${idx}`),
          name: `WA Sender Pro - ${label}`,
          shortName: label,
          duration: v.duration || label,
          price,
          regularPrice,
          popular: isPopular,
        };
      });
    }
    return VARIANTS;
  }, [serverVariants]);

  const minOfferPrice = useMemo(
    () => Math.min(...variants.map((v) => v.price)),
    [variants]
  );

  const minRegularPrice = useMemo(
    () => Math.min(...variants.map((v) => v.regularPrice)),
    [variants]
  );

  // Quantity state per variant (default: popular or first variant = 1)
  const [quantities, setQuantities] = useState(() => {
    const initial = {};
    const defaultVariant =
      variants.find((v) => v.popular) || variants[0];
    variants.forEach((v) => {
      initial[v.id] = defaultVariant && v.id === defaultVariant.id ? 1 : 0;
    });
    return initial;
  });

  // Billing details & inline field errors
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [fieldErrors, setFieldErrors] = useState({
    name: "",
    phone: "",
    email: "",
  });

  // FAQ accordion state
  const [openFaqIndex, setOpenFaqIndex] = useState(0);

  // Image lightbox state
  const [previewImage, setPreviewImage] = useState(null);

  const selectedItems = useMemo(() => {
    return variants.filter((v) => (quantities[v.id] || 0) > 0).map((v) => ({
      ...v,
      quantity: quantities[v.id],
      lineTotal: v.price * quantities[v.id],
      lineRegularTotal: v.regularPrice * quantities[v.id],
    }));
  }, [variants, quantities]);

  const subtotal = useMemo(
    () => selectedItems.reduce((sum, item) => sum + item.lineTotal, 0),
    [selectedItems]
  );

  const totalSavings = useMemo(
    () =>
      selectedItems.reduce(
        (sum, item) => sum + (item.lineRegularTotal - item.lineTotal),
        0
      ),
    [selectedItems]
  );

  const updateQuantity = (id, delta) => {
    setQuantities((prev) => {
      const next = Math.max(0, Math.min(50, (prev[id] || 0) + delta));
      return { ...prev, [id]: next };
    });
  };

  const toggleVariant = (id) => {
    setQuantities((prev) => ({
      ...prev,
      [id]: (prev[id] || 0) > 0 ? 0 : 1,
    }));
  };

  const scrollToOrder = () => {
    const el = document.getElementById("order-section");
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const handleConfirmOrder = (e) => {
    e.preventDefault();

    if (selectedItems.length === 0) {
      toast.error("অনুগ্রহ করে অন্তত একটি প্যাকেজ সিলেক্ট করুন।");
      return;
    }

    const cleanName = customerName.trim();
    const cleanPhone = customerPhone.trim();
    const cleanEmail = customerEmail.trim();

    const errors = { name: "", phone: "", email: "" };

    if (!cleanName) {
      errors.name = "অনুগ্রহ করে আপনার নাম লিখুন।";
    } else if (cleanName.length < 2) {
      errors.name = "নাম কমপক্ষে ২ অক্ষরের হতে হবে।";
    }

    if (!cleanPhone) {
      errors.phone = "অনুগ্রহ করে আপনার ফোন / হোয়াটসঅ্যাপ নম্বর লিখুন।";
    } else if (!/^[+\d][\d\s-]{7,16}$/.test(cleanPhone)) {
      errors.phone = "সঠিক ফোন / হোয়াটসঅ্যাপ নম্বর দিন (যেমন: 017XXXXXXXX)।";
    }

    if (!cleanEmail) {
      errors.email = "অনুগ্রহ করে আপনার ইমেইল অ্যাড্রেস লিখুন।";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      errors.email = "সঠিক ইমেইল অ্যাড্রেস দিন (যেমন: example@gmail.com)।";
    }

    if (errors.name || errors.phone || errors.email) {
      setFieldErrors(errors);
      const firstInvalidId = errors.name
        ? "wa-billing-name"
        : errors.phone
        ? "wa-billing-phone"
        : "wa-billing-email";
      const el = document.getElementById(firstInvalidId);
      if (el) {
        el.scrollIntoView({ behavior: "smooth", block: "center" });
        el.focus({ preventScroll: true });
      }
      toast.error("অনুগ্রহ করে লাল চিহ্নিত তথ্যগুলো সঠিকভাবে পূরণ করুন।");
      return;
    }

    setFieldErrors({ name: "", phone: "", email: "" });

    try {
      sessionStorage.setItem(
        "bsb_wa_promo_draft",
        JSON.stringify({
          customer: {
            name: cleanName,
            phone: cleanPhone,
            email: cleanEmail,
          },
          items: selectedItems.map((item) => ({
            variantId: item.id,
            shortName: item.shortName,
            quantity: item.quantity,
            price: item.price,
            lineTotal: item.lineTotal,
          })),
          subtotal,
          totalSavings,
        })
      );
      router.push("/wa-sender-pro/payment");
    } catch {
      toast.error("পেমেন্ট পেজে যেতে সমস্যা হয়েছে, অনুগ্রহ করে আবার চেষ্টা করুন।");
    }
  };

  return (
    <div className="min-h-screen bg-linear-to-b from-emerald-50/60 via-white to-emerald-50/40 text-gray-900">
      {/* 1. Top Brand Logo Header */}
      <header className="sticky top-0 z-30 border-b border-emerald-100 bg-white/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3 sm:px-6">
          <Logo size="md" priority />
          <button
            type="button"
            onClick={scrollToOrder}
            className="inline-flex items-center gap-1.5 rounded-xl bg-(--primary) px-4 py-2 text-xs sm:text-sm font-bold text-white shadow-sm shadow-(--primary)/25 transition-all hover:bg-(--primary-hover) cursor-pointer"
          >
            <FiShoppingBag className="h-4 w-4" />
            এখনি কিনুন
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-7 sm:px-6 sm:py-10 space-y-12 sm:space-y-16">
        {/* 2. Hero: Bangla Title (কেন এই সফটওয়্যার দরকার ও কেন ব্যবহার করবেন) */}
        <section className="text-center space-y-4">
          <div className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3.5 py-1.5 text-xs font-bold text-(--primary)">
            <FiAward className="h-3.5 w-3.5" />
            সেরা হোয়াটসঅ্যাপ মার্কেটিং সফটওয়্যার
          </div>

          <h1 className="mx-auto max-w-4xl text-2xl sm:text-4xl lg:text-[42px] font-extrabold leading-snug tracking-tight text-gray-900">
            ম্যানুয়ালি মেসেজ পাঠিয়ে সময় নষ্ট আর নয়!{" "}
            <span className="gradient-text">
              এক ক্লিকেই হাজার হাজার কাস্টমারের কাছে আপনার ব্যবসার প্রমোশন
              পাঠিয়ে দিন
            </span>
          </h1>

          <p className="mx-auto max-w-3xl line-clamp-3 text-sm sm:text-base lg:text-lg leading-relaxed text-gray-600">
            আপনার ব্যবসার সেলস বাড়াতে এবং কাস্টমারদের সাথে দ্রুত যোগাযোগ রাখতে
            WA Sender Pro আপনার সেরা সমাধান। কোনো বাড়তি অ্যাড খরচ ছাড়াই
            অটোমেটিক বাল্ক মেসেজিং ও স্মার্ট ডেলিভারির মাধ্যমে এটি আপনার
            মার্কেটিংকে করবে ১০০% সহজ ও লাভজনক।
          </p>

          {/* Trust Pills */}
          <div className="flex flex-wrap items-center justify-center gap-2.5 pt-1 text-xs font-semibold text-gray-700">
            <span className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-200 bg-white px-3 py-1.5 shadow-2xs">
              <FiCheckCircle className="h-4 w-4 text-(--primary)" />
              জেনুইন লাইসেন্স কী
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-200 bg-white px-3 py-1.5 shadow-2xs">
              <FiZap className="h-4 w-4 text-(--primary)" />
              ৫-১৫ মিনিটে ইনস্ট্যান্ট ডেলিভারি
            </span>
            <span className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-200 bg-white px-3 py-1.5 shadow-2xs">
              <FiShield className="h-4 w-4 text-(--primary)" />
              ২৪/৭ বাংলা সাপোর্ট ও সেটআপ গাইড
            </span>
          </div>
        </section>

        {/* 3. Demo YouTube Video Embed */}
        <section className="space-y-4">
          <div className="mx-auto max-w-4xl overflow-hidden rounded-2xl border-2 border-emerald-200 bg-gray-900 shadow-xl shadow-emerald-900/10">
            <div className="relative aspect-video w-full">
              <iframe
                src={DEMO_YOUTUBE_EMBED_URL}
                title="WA Sender Pro Live Demo Video"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                loading="lazy"
                className="absolute inset-0 h-full w-full border-0"
              />
            </div>
          </div>
          <p className="text-center text-xs sm:text-sm font-medium text-gray-500">
            উপরের ভিডিওতে দেখুন মাত্র ২ মিনিটে কীভাবে WA Sender Pro দিয়ে অটোমেটিক ক্যাম্পেইন চালাবেন
          </p>
        </section>

        {/* 4. Short Outcome Title + "এখনি কিনুন" CTA Button */}
        <section className="rounded-2xl border border-emerald-200 bg-linear-to-br from-emerald-50 via-white to-lime-50/60 p-6 sm:p-8 text-center shadow-sm space-y-5">
          <h2 className="text-xl sm:text-2xl lg:text-3xl font-extrabold text-gray-900">
            এই সফটওয়্যার ব্যবহারের মাধ্যমে{" "}
            <span className="gradient-text">আপনার কী কী লাভ হবে?</span>
          </h2>

          <ul className="mx-auto w-fit max-w-full space-y-2.5 text-left">
            {OUTCOME_HIGHLIGHTS.map((point, idx) => (
              <li
                key={idx}
                className="flex items-start gap-2.5 text-sm sm:text-base font-semibold text-gray-800"
              >
                <FiCheckCircle className="mt-0.5 h-5 w-5 shrink-0 text-(--primary)" />
                <span>{point}</span>
              </li>
            ))}
          </ul>

          <div className="pt-1">
            <button
              type="button"
              onClick={scrollToOrder}
              className="inline-flex items-center justify-center gap-2 rounded-2xl bg-(--primary) px-8 py-4 text-base sm:text-lg font-extrabold text-white shadow-lg shadow-(--primary)/30 transition-all hover:-translate-y-0.5 hover:bg-(--primary-hover) cursor-pointer"
            >
              <FiShoppingBag className="h-5 w-5" />
              এখনি কিনুন - বিশেষ ডিসকাউন্টে
              <FiArrowDown className="h-5 w-5" />
            </button>
          </div>
        </section>

        {/* 5. Software Features List */}
        <section className="space-y-6">
          <div className="text-center space-y-2">
            <span className="text-xs font-extrabold uppercase tracking-wider text-(--primary)">
              POWERFUL FEATURES
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-gray-900">
              WA Sender Pro-তে যা যা পাচ্ছেন
            </h2>
            <p className="text-sm sm:text-base text-gray-600">
              ব্যবসায়িক মার্কেটিংয়ের জন্য প্রয়োজনীয় সব প্রিমিয়াম Features এখন
              এক সফটওয়্যারে
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map((feat, idx) => {
              const Icon = feat.icon;
              return (
                <div
                  key={idx}
                  className="group rounded-2xl border border-gray-200 bg-white p-5 transition-all hover:border-(--primary)/40 hover:shadow-md hover:shadow-emerald-900/5"
                >
                  <div className="mb-3 inline-flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-(--primary) transition-colors group-hover:bg-(--primary) group-hover:text-white">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="text-base font-bold text-gray-900 mb-1.5">
                    {feat.title}
                  </h3>
                  <p className="text-xs sm:text-sm leading-relaxed text-gray-600">
                    {feat.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </section>

        {/* 6. Q&A / FAQ Section */}
        <section className="space-y-6">
          <div className="text-center space-y-2">
            <span className="text-xs font-extrabold uppercase tracking-wider text-(--primary)">
              FREQUENTLY ASKED QUESTIONS
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-gray-900">
              আপনার মনে থাকা সাধারণ কিছু প্রশ্ন ও উত্তর
            </h2>
          </div>

          <div className="mx-auto max-w-3xl space-y-3">
            {FAQS.map((item, idx) => {
              const isOpen = openFaqIndex === idx;
              return (
                <div
                  key={idx}
                  className={`overflow-hidden rounded-2xl border transition-colors ${
                    isOpen
                      ? "border-(--primary)/50 bg-emerald-50/30"
                      : "border-gray-200 bg-white"
                  }`}
                >
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaqIndex(isOpen ? -1 : idx)}
                    className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left font-bold text-gray-900 text-sm sm:text-base cursor-pointer"
                  >
                    <span>{item.q}</span>
                    <FiChevronDown
                      className={`h-5 w-5 shrink-0 text-(--primary) transition-transform duration-200 ${
                        isOpen ? "rotate-180" : ""
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="border-t border-emerald-100 px-5 py-3.5 text-xs sm:text-sm leading-relaxed text-gray-700">
                      {item.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        {/* 7. Offer Section + Large Discount Price + 2-4 Software Images */}
        <section className="rounded-3xl border-2 border-(--primary)/30 bg-linear-to-b from-emerald-900 via-emerald-800 to-green-900 p-6 sm:p-10 text-white shadow-xl space-y-8">
          <div className="text-center space-y-3">
            <div className="inline-flex items-center gap-1.5 rounded-full bg-lime-400/20 border border-lime-300/40 px-4 py-1 text-xs font-bold text-lime-200">
              <FiClock className="h-3.5 w-3.5" />
              সীমিত সময়ের মেগা ডিসকাউন্ট অফার!
            </div>

            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold leading-tight">
              আজই অর্ডার করলে পাচ্ছেন{" "}
              <span className="text-lime-300">৯০% পর্যন্ত বিশাল ছাড়!</span>
            </h2>

            <p className="mx-auto max-w-2xl text-sm sm:text-base text-emerald-100">
              নিয়মিত মূল্য প্রায় ২,০০০ টাকা থেকে ৫,০০০ টাকা হলেও এই বিশেষ
              অফারটি সীমিত সময়ের জন্য - তাই আর দেরি না করে, আপনার ব্যবসার
              প্রমোশন বাড়াতে অবিশ্বাস্য মূল্যে আজই কিনুন WA Sender Pro!
            </p>

            {/* Big Discount Price Display */}
            <div className="mx-auto mt-4 flex flex-wrap items-center justify-center gap-4 sm:gap-6 rounded-2xl bg-white/10 backdrop-blur-sm border border-white/15 px-6 py-5 max-w-xl">
              <div className="text-center space-y-1">
                <span className="block text-xs font-semibold uppercase tracking-wider text-red-200">
                  রেগুলার প্রাইস
                </span>
                <span className="text-2xl sm:text-3xl font-extrabold text-red-400 line-through decoration-red-400 decoration-2">
                  {toBanglaDigits(minRegularPrice.toLocaleString("en-US"))}+৳
                </span>
              </div>
              <div className="h-10 w-px bg-white/20 hidden sm:block" />
              <div className="text-center">
                <span className="block text-xs font-bold uppercase tracking-wider text-lime-300">
                  আজকের অফার প্রাইস শুরু মাত্র
                </span>
                <span className="text-4xl sm:text-5xl font-black text-lime-300 tracking-tight">
                  {toBanglaDigits(minOfferPrice.toLocaleString("en-US"))}৳
                </span>
              </div>
            </div>
          </div>

          {/* 3 Real Software UI Showcase Images */}
          <div className="grid gap-5 sm:grid-cols-3">
            {SOFTWARE_IMAGES.map((img, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => setPreviewImage(img)}
                className="group text-left overflow-hidden rounded-2xl border border-white/25 bg-white shadow-lg transition-all hover:-translate-y-1.5 hover:shadow-2xl cursor-pointer"
              >
                <div className="relative aspect-video w-full overflow-hidden bg-slate-100">
                  <Image
                    src={img.src}
                    alt={img.title}
                    fill
                    sizes="(max-width: 640px) 100vw, 33vw"
                    className="object-cover object-center transition-transform duration-300 group-hover:scale-[1.03]"
                  />
                </div>

                <div className="p-4">
                  <h3 className="text-sm sm:text-base font-extrabold text-gray-900 group-hover:text-(--primary) transition-colors">
                    {img.title}
                  </h3>
                  <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-gray-600">
                    {img.caption}
                  </p>
                </div>
              </button>
            ))}
          </div>
        </section>

        {/* 8. Order Section */}
        <section id="order-section" className="scroll-mt-20 space-y-6">
          {/* Instruction Heading */}
          <div className="rounded-2xl border border-emerald-200 bg-emerald-50/80 px-5 py-4 text-center">
            <h2 className="text-lg sm:text-2xl font-extrabold text-gray-900">
              অর্ডার করতে নিচের ফর্মটি পূরণ করে{" "}
              <span className="text-(--primary)">’অর্ডার কনর্ফাম’</span> বাটনে
              ক্লিক করুন
            </h2>
          </div>

          <form onSubmit={handleConfirmOrder} noValidate className="space-y-7">
            {/* 9. Variant Selection Cards with + / - Quantity Controls */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-base sm:text-lg font-extrabold text-gray-900">
                  ১. আপনার পছন্দের প্যাকেজ সিলেক্ট করুন
                </h3>
              </div>

              <div className="grid gap-3.5 md:grid-cols-3">
                {variants.map((variant) => {
                  const qty = quantities[variant.id] || 0;
                  const isSelected = qty > 0;

                  return (
                    <div
                      key={variant.id}
                      className={`relative flex flex-col justify-between rounded-2xl border-2 p-4 sm:p-5 transition-all ${
                        isSelected
                          ? "border-(--primary) bg-emerald-50/50 shadow-md shadow-emerald-900/5"
                          : "border-gray-200 bg-white hover:border-emerald-300"
                      }`}
                    >
                      {variant.popular && (
                        <span className="absolute -top-3 right-4 inline-flex items-center gap-1 rounded-full bg-(--primary) px-3 py-0.5 text-[11px] font-bold text-white shadow-sm">
                          <FiStar className="h-3 w-3" />
                          সর্বাধিক জনপ্রিয়
                        </span>
                      )}

                      <div
                        onClick={() => toggleVariant(variant.id)}
                        className="cursor-pointer space-y-2.5"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex items-center gap-2.5">
                            <input
                              type="checkbox"
                              checked={isSelected}
                              onChange={() => toggleVariant(variant.id)}
                              onClick={(e) => e.stopPropagation()}
                              aria-label={`Select ${variant.shortName}`}
                              className="h-4 w-4 rounded border-gray-300 accent-(--primary) cursor-pointer"
                            />
                            <span className="text-sm sm:text-base font-extrabold text-gray-900">
                              {variant.shortName}
                            </span>
                          </div>
                        </div>

                        <div className="flex items-baseline gap-2 pt-1">
                          <span className="text-2xl font-black text-(--primary)">
                            {toBanglaDigits(variant.price)}৳
                          </span>
                          <span className="text-xs font-semibold text-gray-400 line-through">
                            {toBanglaDigits(variant.regularPrice)}৳
                          </span>
                        </div>
                      </div>

                      {/* + / - Quantity Stepper */}
                      <div className="mt-4 flex items-center justify-between border-t border-gray-200/80 pt-3">
                        <span className="text-xs font-bold text-gray-600">
                          লাইসেন্স সংখ্যা:
                        </span>
                        <div className="inline-flex items-center rounded-xl border border-gray-200 bg-white p-0.5">
                          <button
                            type="button"
                            onClick={() => updateQuantity(variant.id, -1)}
                            disabled={qty === 0}
                            aria-label={`Decrease ${variant.shortName} quantity`}
                            className="flex h-8 w-8 items-center justify-center rounded-lg text-gray-700 transition-colors hover:bg-gray-100 disabled:opacity-40 cursor-pointer"
                          >
                            <FiMinus className="h-3.5 w-3.5" />
                          </button>
                          <span className="min-w-8 text-center text-sm font-extrabold text-gray-900">
                            {qty}
                          </span>
                          <button
                            type="button"
                            onClick={() => updateQuantity(variant.id, 1)}
                            aria-label={`Increase ${variant.shortName} quantity`}
                            className="flex h-8 w-8 items-center justify-center rounded-lg text-(--primary) transition-colors hover:bg-emerald-50 cursor-pointer"
                          >
                            <FiPlus className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* 10. 2-Column Checkout: Billing Details (Left) + Your Order (Right) */}
            <div className="grid gap-6 lg:grid-cols-12 items-start">
              {/* Left Side: Billing Details */}
              <div className="lg:col-span-7 rounded-2xl border border-gray-200 bg-white p-5 sm:p-6 shadow-xs space-y-4">
                <h3 className="border-b border-gray-100 pb-3 text-base sm:text-lg font-extrabold text-gray-900">
                  ২. বিলিং তথ্য (Billing Details)
                </h3>

                <div className="space-y-4">
                  <div>
                    <label
                      htmlFor="wa-billing-name"
                      className="mb-1.5 block text-xs sm:text-sm font-bold text-gray-800"
                    >
                      আপনার নামঃ <span className="text-red-500">*</span>
                    </label>
                    <input
                      id="wa-billing-name"
                      type="text"
                      required
                      value={customerName}
                      onChange={(e) => {
                        setCustomerName(e.target.value);
                        if (fieldErrors.name) {
                          setFieldErrors((prev) => ({ ...prev, name: "" }));
                        }
                      }}
                      aria-invalid={Boolean(fieldErrors.name)}
                      placeholder="আপনার সম্পূর্ণ নাম লিখুন"
                      className={`w-full rounded-xl border px-4 py-3 text-sm text-gray-900 outline-none transition-all ${
                        fieldErrors.name
                          ? "border-red-400 bg-red-50/40 focus:border-red-500 focus:bg-white focus:ring-2 focus:ring-red-500/15"
                          : "border-gray-200 bg-gray-50/50 focus:border-(--primary) focus:bg-white focus:ring-2 focus:ring-(--primary)/15"
                      }`}
                    />
                    {fieldErrors.name && (
                      <p className="mt-1 text-xs font-medium text-red-600">
                        {fieldErrors.name}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="wa-billing-phone"
                      className="mb-1.5 block text-xs sm:text-sm font-bold text-gray-800"
                    >
                      ফোন / হোয়াটসঅ্যাপ নম্বরঃ{" "}
                      <span className="text-red-500">*</span>
                    </label>
                    <input
                      id="wa-billing-phone"
                      type="tel"
                      required
                      value={customerPhone}
                      onChange={(e) => {
                        setCustomerPhone(e.target.value);
                        if (fieldErrors.phone) {
                          setFieldErrors((prev) => ({ ...prev, phone: "" }));
                        }
                      }}
                      aria-invalid={Boolean(fieldErrors.phone)}
                      placeholder="017XXXXXXXX"
                      className={`w-full rounded-xl border px-4 py-3 text-sm text-gray-900 outline-none transition-all ${
                        fieldErrors.phone
                          ? "border-red-400 bg-red-50/40 focus:border-red-500 focus:bg-white focus:ring-2 focus:ring-red-500/15"
                          : "border-gray-200 bg-gray-50/50 focus:border-(--primary) focus:bg-white focus:ring-2 focus:ring-(--primary)/15"
                      }`}
                    />
                    {fieldErrors.phone && (
                      <p className="mt-1 text-xs font-medium text-red-600">
                        {fieldErrors.phone}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="wa-billing-email"
                      className="mb-1.5 block text-xs sm:text-sm font-bold text-gray-800"
                    >
                      ইমেইল অ্যাড্রেসঃ <span className="text-red-500">*</span>
                    </label>
                    <input
                      id="wa-billing-email"
                      type="email"
                      required
                      value={customerEmail}
                      onChange={(e) => {
                        setCustomerEmail(e.target.value);
                        if (fieldErrors.email) {
                          setFieldErrors((prev) => ({ ...prev, email: "" }));
                        }
                      }}
                      aria-invalid={Boolean(fieldErrors.email)}
                      placeholder="example@gmail.com (ডেলিভারি পাওয়ার জন্য)"
                      className={`w-full rounded-xl border px-4 py-3 text-sm text-gray-900 outline-none transition-all ${
                        fieldErrors.email
                          ? "border-red-400 bg-red-50/40 focus:border-red-500 focus:bg-white focus:ring-2 focus:ring-red-500/15"
                          : "border-gray-200 bg-gray-50/50 focus:border-(--primary) focus:bg-white focus:ring-2 focus:ring-(--primary)/15"
                      }`}
                    />
                    {fieldErrors.email && (
                      <p className="mt-1 text-xs font-medium text-red-600">
                        {fieldErrors.email}
                      </p>
                    )}
                  </div>
                </div>
              </div>

              {/* Right Side: Your Order List + Subtotal + Order Confirm Button */}
              <div className="lg:col-span-5 rounded-2xl border-2 border-emerald-200 bg-white p-5 sm:p-6 shadow-sm space-y-4">
                <h3 className="border-b border-gray-100 pb-3 text-base sm:text-lg font-extrabold text-gray-900">
                  Your Order (অর্ডার তালিকা)
                </h3>

                {selectedItems.length === 0 ? (
                  <div className="rounded-xl border border-dashed border-gray-200 bg-gray-50 p-4 text-center text-xs sm:text-sm text-gray-500">
                    কোনো প্যাকেজ সিলেক্ট করা হয়নি। উপরের কার্ড থেকে অন্তত একটি
                    প্যাকেজ সিলেক্ট করুন।
                  </div>
                ) : (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-gray-400">
                      <span>Product</span>
                      <span>Subtotal</span>
                    </div>

                    <div className="divide-y divide-gray-100">
                      {selectedItems.map((item) => (
                        <div
                          key={item.id}
                          className="flex items-start justify-between gap-3 py-2.5 text-sm"
                        >
                          <div>
                            <p className="font-bold text-gray-900">
                              {item.shortName}
                            </p>
                            <p className="text-xs text-gray-500">
                              {item.price} × {item.quantity} টি
                            </p>
                          </div>
                          <span className="font-extrabold text-gray-900 shrink-0">
                            {item.lineTotal}
                          </span>
                        </div>
                      ))}
                    </div>

                    <div className="space-y-2 border-t border-gray-200 pt-3 text-sm">
                      <div className="flex items-center justify-between text-gray-600">
                        <span>Subtotal</span>
                        <span className="font-bold text-gray-900">
                          {subtotal}
                        </span>
                      </div>
                      {totalSavings > 0 && (
                        <div className="flex items-center justify-between text-xs font-semibold text-(--primary)">
                          <span>আজকের অফারে সাশ্রয়</span>
                          <span>- {totalSavings}</span>
                        </div>
                      )}
                      <div className="flex items-center justify-between border-t border-gray-100 pt-2.5 text-base font-extrabold text-gray-900">
                        <span>মোট প্রদেয় (Total)</span>
                        <span className="text-xl text-(--primary)">
                          {subtotal}
                        </span>
                      </div>
                    </div>
                  </div>
                )}

                <div className="rounded-xl bg-emerald-50/80 border border-emerald-100 p-3 text-xs text-emerald-900 flex items-start gap-2">
                  <FiLock className="h-4 w-4 shrink-0 text-(--primary) mt-0.5" />
                  <span>
                    অর্ডার কনফার্ম করার পর আপনাকে নিরাপদ পেমেন্ট গেটওয়েতে
                    নিয়ে যাওয়া হবে।
                  </span>
                </div>

                <button
                  type="submit"
                  disabled={selectedItems.length === 0}
                  className="w-full rounded-xl bg-(--primary) py-3.5 px-5 text-base font-extrabold text-white shadow-md shadow-(--primary)/25 transition-all hover:bg-(--primary-hover) disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer"
                >
                  অর্ডার কনর্ফাম ({subtotal}৳)
                </button>
              </div>
            </div>
          </form>
        </section>
      </main>

      {/* Clean Minimal Footer for Ad Landing Page */}
      <footer className="bg-(--primary) py-5 text-center text-xs sm:text-sm font-semibold text-white">
        <div className="mx-auto max-w-5xl px-4">
          <div className="flex items-center justify-center gap-4">
            <Link
              href="/products"
              className="transition-opacity hover:opacity-80"
            >
              সকল প্রোডাক্ট দেখুন
            </Link>
            <span className="text-white/60">•</span>
            <a
              href={`https://wa.me/${SUPPORT_WHATSAPP_NUMBER}`}
              target="_blank"
              rel="noopener noreferrer"
              className="transition-opacity hover:opacity-80"
            >
              হোয়াটসঅ্যাপ সাপোর্ট
            </a>
          </div>
        </div>
      </footer>

      {/* Software Screenshot Preview Lightbox */}
      {previewImage && (
        <div
          onClick={() => setPreviewImage(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-xs"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-4xl overflow-hidden rounded-2xl bg-white shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-gray-100 px-4 py-3">
              <div>
                <span className="inline-block rounded-full bg-emerald-100 px-2.5 py-0.5 text-[10px] font-extrabold text-(--primary) mr-2">
                  {previewImage.badge}
                </span>
                <span className="text-sm sm:text-base font-extrabold text-gray-900">
                  {previewImage.title}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setPreviewImage(null)}
                aria-label="Close preview"
                className="rounded-full p-1.5 text-gray-400 hover:bg-gray-100 hover:text-gray-700 cursor-pointer"
              >
                <FiX className="h-5 w-5" />
              </button>
            </div>
            <div className="relative aspect-video w-full bg-slate-100">
              <Image
                src={previewImage.src}
                alt={previewImage.title}
                fill
                sizes="100vw"
                className="object-contain"
              />
            </div>
          </div>
        </div>
      )}
      {/* Floating WhatsApp Support Button */}
      <FloatingWhatsApp />
    </div>
  );
}
