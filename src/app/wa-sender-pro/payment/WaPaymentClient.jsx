"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import toast from "react-hot-toast";
import {
  FiArrowLeft,
  FiCheckCircle,
  FiCopy,
  FiCreditCard,
  FiClock,
} from "react-icons/fi";
import { FaWhatsapp } from "react-icons/fa";
import { LuLoader } from "react-icons/lu";
import Logo from "@/components/Shared/Logo";
import FloatingWhatsApp from "@/components/Home/FloatingWhatsApp";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL;
const SUPPORT_WHATSAPP_NUMBER = "8801991465007";

export default function WaPaymentClient() {
  const [draft, setDraft] = useState(null);
  const [draftLoaded, setDraftLoaded] = useState(false);

  const [paymentMethods, setPaymentMethods] = useState([]);
  const [methodsLoading, setMethodsLoading] = useState(true);
  const [selectedMethod, setSelectedMethod] = useState(null);

  const [senderNumber, setSenderNumber] = useState("");
  const [trxId, setTrxId] = useState("");
  const [customerNote, setCustomerNote] = useState("");
  const [fieldErrors, setFieldErrors] = useState({
    senderNumber: "",
    trxId: "",
  });

  const [submitting, setSubmitting] = useState(false);
  const [completedOrder, setCompletedOrder] = useState(null);

  // Load order draft from sessionStorage (async microtask for hydration & React 19 lint safety)
  useEffect(() => {
    let active = true;
    Promise.resolve().then(() => {
      if (!active) return;
      try {
        const raw = sessionStorage.getItem("bsb_wa_promo_draft");
        if (raw) {
          const parsed = JSON.parse(raw);
          if (
            parsed &&
            parsed.customer &&
            Array.isArray(parsed.items) &&
            parsed.items.length > 0
          ) {
            setDraft(parsed);
          }
        }
      } catch {
        // Ignore parse error
      } finally {
        setDraftLoaded(true);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  // Fetch active payment methods from server
  useEffect(() => {
    let active = true;
    const fetchMethods = async () => {
      try {
        const res = await fetch(`${API_BASE_URL}/payment-methods`);
        const json = await res.json();
        const list = Array.isArray(json?.data)
          ? json.data
          : Array.isArray(json)
          ? json
          : [];
        if (active && list.length > 0) {
          setPaymentMethods(list);
          setSelectedMethod(list[0]);
        }
      } catch (err) {
        console.error("Failed to fetch payment methods:", err);
      } finally {
        if (active) setMethodsLoading(false);
      }
    };
    fetchMethods();
    return () => {
      active = false;
    };
  }, []);

  const handleCopyText = async (text, label = "কপি") => {
    try {
      await navigator.clipboard.writeText(text);
      toast.success(`${label} হয়েছে!`);
    } catch {
      toast.error("কপি করা যায়নি।");
    }
  };

  const handlePaymentSubmit = async (e) => {
    e.preventDefault();
    if (!draft) return;

    if (!selectedMethod) {
      toast.error("অনুগ্রহ করে একটি পেমেন্ট মেথড সিলেক্ট করুন।");
      return;
    }

    const cleanSender = senderNumber.trim();
    const cleanTrx = trxId.trim().toUpperCase();
    const cleanNote = customerNote.trim();
    const alphanumericRegex = /^[a-zA-Z0-9]+$/;

    const errors = { senderNumber: "", trxId: "" };

    if (!cleanSender) {
      errors.senderNumber = "আপনার যে নম্বর থেকে টাকা পাঠিয়েছেন তা লিখুন।";
    } else if (
      !alphanumericRegex.test(cleanSender) ||
      cleanSender.length < 3 ||
      cleanSender.length > 30
    ) {
      errors.senderNumber =
        "সঠিক প্রেরক নম্বর দিন (শুধুমাত্র ইংরেজি অক্ষর ও সংখ্যা, ৩-৩০ অক্ষর)।";
    }

    if (!cleanTrx) {
      errors.trxId = "ট্রানজেকশন আইডি (TrxID) লিখুন।";
    } else if (
      !alphanumericRegex.test(cleanTrx) ||
      cleanTrx.length < 4 ||
      cleanTrx.length > 35
    ) {
      errors.trxId =
        "সঠিক ট্রানজেকশন আইডি দিন (শুধুমাত্র ইংরেজি অক্ষর ও সংখ্যা, ৪-৩৫ অক্ষর)।";
    }

    if (errors.senderNumber || errors.trxId) {
      setFieldErrors(errors);
      toast.error("অনুগ্রহ করে লাল চিহ্নিত পেমেন্ট তথ্য সঠিকভাবে দিন।");
      return;
    }

    setFieldErrors({ senderNumber: "", trxId: "" });
    setSubmitting(true);

    try {
      const res = await fetch(`${API_BASE_URL}/promotion-orders`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customer: draft.customer,
          items: draft.items.map((i) => ({
            variantId: i.variantId,
            quantity: i.quantity,
          })),
          payment: {
            method: selectedMethod.name,
            senderNumber: cleanSender,
            trxId: cleanTrx,
          },
          customerNote: cleanNote,
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        toast.error(data.message || "অর্ডার সাবমিট করা যায়নি।");
        return;
      }

      try {
        sessionStorage.removeItem("bsb_wa_promo_draft");
      } catch {
        // Ignore storage errors
      }

      setCompletedOrder(data.data);
      toast.success("অর্ডার সফলভাবে সম্পন্ন হয়েছে!");
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (err) {
      console.error("Promotion order submit error:", err);
      toast.error("নেটওয়ার্ক সমস্যা হয়েছে, অনুগ্রহ করে আবার চেষ্টা করুন।");
    } finally {
      setSubmitting(false);
    }
  };

  const brandColor = selectedMethod?.color || "#159946";

  return (
    <div className="min-h-screen flex flex-col bg-emerald-50/40 text-gray-900">
      {/* Header */}
      <header className="sticky top-0 z-30 border-b border-emerald-100 bg-white/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3 sm:px-6">
          <Logo size="md" priority />
          <Link
            href="/wa-sender-pro"
            className="inline-flex items-center gap-1.5 rounded-xl border border-gray-200 bg-white px-3.5 py-2 text-xs sm:text-sm font-bold text-gray-700 transition-colors hover:border-(--primary) hover:text-(--primary)"
          >
            <FiArrowLeft className="h-4 w-4" />
            ফিরে যান
          </Link>
        </div>
      </header>

      <main className="flex-1 mx-auto w-full max-w-xl px-4 py-7 sm:py-10">
        {/* 1. Order Success Page View */}
        {completedOrder ? (
          <div className="rounded-3xl border border-emerald-200 bg-white p-6 sm:p-8 shadow-xl space-y-6 text-center">
            <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-(--primary)">
              <FiCheckCircle className="h-9 w-9" />
            </div>

            <div className="space-y-2">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 border border-amber-200 px-3.5 py-1 text-xs font-bold text-amber-700">
                <FiClock className="h-3.5 w-3.5" />
                স্ট্যাটাস: Pending (পেমেন্ট যাচাই চলছে)
              </span>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900">
                অর্ডার সফলভাবে সম্পন্ন হয়েছে!
              </h1>
              <p className="text-sm text-gray-600">
                আপনার পেমেন্ট তথ্য পাওয়া গেছে। যাচাই শেষে ৫-১৫ মিনিটের মধ্যে
                আপনার ইমেইল ও হোয়াটসঅ্যাপে লাইসেন্স ডেলিভারি দেওয়া হবে।
              </p>
            </div>

            {/* Order Number Box */}
            <div className="rounded-2xl border border-emerald-200 bg-emerald-50/60 p-4 flex items-center justify-between gap-3">
              <div className="text-left">
                <span className="block text-xs font-semibold text-gray-500">
                  আপনার অর্ডার নম্বর (Order Number)
                </span>
                <span className="text-lg sm:text-xl font-black tracking-wide text-(--primary)">
                  {completedOrder.orderId}
                </span>
              </div>
              <button
                type="button"
                onClick={() =>
                  handleCopyText(completedOrder.orderId, "অর্ডার নম্বর কপি")
                }
                className="inline-flex items-center gap-1.5 rounded-xl bg-white border border-emerald-200 px-3 py-2 text-xs font-bold text-gray-700 hover:bg-emerald-50 cursor-pointer"
              >
                <FiCopy className="h-3.5 w-3.5" />
                কপি
              </button>
            </div>

            {/* Server-Verified Summary */}
            <div className="rounded-2xl border border-gray-200 bg-gray-50 p-4 text-left space-y-2 text-xs sm:text-sm">
              <div className="flex justify-between">
                <span className="text-gray-500 font-medium">নাম:</span>
                <span className="font-bold text-gray-900">
                  {completedOrder.customer?.name}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500 font-medium">পেমেন্ট মেথড:</span>
                <span className="font-bold text-gray-900">
                  {completedOrder.payment?.method} ({completedOrder.payment?.trxId})
                </span>
              </div>
              <div className="border-t border-gray-200 pt-2 space-y-1">
                {completedOrder.items?.map((item, idx) => (
                  <div
                    key={idx}
                    className="flex justify-between font-semibold text-gray-800"
                  >
                    <span>
                      {item.variantName} × {item.quantity}
                    </span>
                    <span>{item.subtotal}৳</span>
                  </div>
                ))}
                <div className="flex justify-between border-t border-gray-200 pt-2 text-base font-extrabold text-(--primary)">
                  <span>মোট পরিশোধিত বিল:</span>
                  <span>{completedOrder.totalAmount}৳</span>
                </div>
              </div>
            </div>

            {/* Go Back & Support Buttons */}
            <div className="grid gap-3 sm:grid-cols-2 pt-2">
              <Link
                href="/wa-sender-pro"
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-gray-200 bg-white py-3 px-4 text-sm font-bold text-gray-800 hover:bg-gray-50"
              >
                <FiArrowLeft className="h-4 w-4" />
                পেজে ফিরে যান
              </Link>
              <a
                href={`https://wa.me/${SUPPORT_WHATSAPP_NUMBER}?text=${encodeURIComponent(
                  `আসসালামু আলাইকুম, আমার অর্ডার নম্বর: ${completedOrder.orderId}। অর্ডার স্ট্যাটাস জানতে চাচ্ছি।`
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-(--primary) py-3 px-4 text-sm font-extrabold text-white shadow-md shadow-(--primary)/25 hover:bg-(--primary-hover)"
              >
                <FaWhatsapp className="h-4 w-4" />
                সাপোর্টে যোগাযোগ করুন
              </a>
            </div>
          </div>
        ) : !draftLoaded ? (
          <div className="flex flex-col items-center justify-center py-20 gap-3 text-gray-500">
            <LuLoader className="h-8 w-8 animate-spin text-(--primary)" />
            <p className="text-sm font-semibold">লোড হচ্ছে...</p>
          </div>
        ) : !draft ? (
          <div className="rounded-3xl border border-gray-200 bg-white p-8 text-center shadow-sm space-y-4">
            <h1 className="text-xl font-extrabold text-gray-900">
              কোনো অর্ডার তথ্য পাওয়া যায়নি
            </h1>
            <p className="text-sm text-gray-600">
              অনুগ্রহ করে প্রথমে WA Sender Pro পেজ থেকে প্যাকেজ ও বিলিং তথ্য
              পূরণ করে অর্ডার করুন।
            </p>
            <Link
              href="/wa-sender-pro"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-(--primary) px-6 py-3 text-sm font-bold text-white hover:bg-(--primary-hover)"
            >
              <FiArrowLeft className="h-4 w-4" />
              অর্ডার পেজে ফিরে যান
            </Link>
          </div>
        ) : (
          /* 2. Single-Card Centered Secure Payment Form */
          <form
            onSubmit={handlePaymentSubmit}
            noValidate
            className="rounded-3xl border border-gray-100 bg-white p-5 sm:p-8 shadow-xl shadow-emerald-950/5 space-y-5"
          >
            {/* Form Header */}
            <div className="text-center space-y-1">
              <h1 className="text-xl sm:text-2xl font-extrabold text-gray-900">
                নিরাপদ পেমেন্ট ফর্ম
              </h1>
              <p className="text-xs sm:text-sm font-medium text-gray-500">
                WA Sender Pro - অর্ডার পেমেন্ট
              </p>
            </div>

            {/* Compact Order Summary Strip */}
            <div className="rounded-2xl border border-gray-100 bg-slate-50/90 px-4 py-3.5 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="text-sm font-extrabold text-gray-900 truncate">
                  {draft.items
                    .map((i) => `${i.shortName} × ${i.quantity}`)
                    .join(", ")}
                </p>
                <p className="text-xs text-gray-500 truncate mt-0.5">
                  {draft.customer.name} • {draft.customer.phone}
                </p>
              </div>
              <div className="text-right shrink-0">
                <span className="block text-[11px] font-semibold text-gray-400">
                  পরিশোধযোগ্য
                </span>
                <span className="text-xl font-black text-gray-900">
                  {draft.subtotal}৳
                </span>
              </div>
            </div>

            {/* Payment Method Selector */}
            <div className="space-y-2.5">
              <label className="block text-xs font-bold text-gray-700">
                পেমেন্ট মেথড নির্বাচন করুন
              </label>

              {methodsLoading ? (
                <div className="flex items-center gap-2 py-4 text-xs text-gray-500">
                  <LuLoader className="h-4 w-4 animate-spin text-(--primary)" />
                  পেমেন্ট মেথড লোড হচ্ছে...
                </div>
              ) : paymentMethods.length === 0 ? (
                <p className="text-xs text-red-500">
                  কোনো অ্যাক্টিভ পেমেন্ট মেথড পাওয়া যায়নি।
                </p>
              ) : (
                <div className="grid grid-cols-3 gap-2.5">
                  {paymentMethods.map((method) => {
                    const isSelected = selectedMethod?._id === method._id;
                    const mColor = method.color || "#159946";
                    return (
                      <button
                        key={method._id}
                        type="button"
                        onClick={() => setSelectedMethod(method)}
                        style={
                          isSelected
                            ? {
                                borderColor: mColor,
                                backgroundColor: `${mColor}0D`,
                                color: mColor,
                              }
                            : undefined
                        }
                        className={`flex flex-col items-center justify-center gap-1.5 rounded-xl border-2 px-2 py-3 text-center transition-all cursor-pointer ${
                          isSelected
                            ? "shadow-xs"
                            : "border-gray-200 bg-white text-gray-700 hover:border-gray-300"
                        }`}
                      >
                        <div className="h-7 w-7 flex items-center justify-center overflow-hidden">
                          {method.logo ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={method.logo}
                              alt={method.name}
                              className="max-h-full max-w-full object-contain"
                            />
                          ) : (
                            <FiCreditCard className="h-5 w-5" />
                          )}
                        </div>
                        <span className="text-[11px] font-extrabold uppercase tracking-wide truncate max-w-full">
                          {method.name}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Dynamic Payment Box (Number, QR, or Both) */}
            {selectedMethod && (
              <div
                style={{
                  backgroundColor: `${brandColor}12`,
                  borderColor: `${brandColor}45`,
                }}
                className="rounded-2xl border p-4 sm:p-5 space-y-4"
              >
                {/* Brand Header */}
                <div className="flex items-center justify-center gap-2">
                  {selectedMethod.logo && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={selectedMethod.logo}
                      alt={selectedMethod.name}
                      className="h-6 w-6 object-contain rounded"
                    />
                  )}
                  <span
                    style={{ color: brandColor }}
                    className="text-sm sm:text-base font-extrabold"
                  >
                    {selectedMethod.accountName || "Byte Solutions BD"}
                  </span>
                </div>

                {/* Number Row (only if number exists) */}
                {selectedMethod.number && (
                  <div className="flex items-center justify-between gap-2 rounded-xl bg-white px-3.5 py-2.5 border border-gray-100 shadow-2xs">
                    <div className="flex items-baseline gap-1.5 min-w-0">
                      <span className="font-mono text-sm sm:text-base font-extrabold text-gray-900 truncate">
                        {selectedMethod.number}
                      </span>
                      {(selectedMethod.typeLabel || selectedMethod.type) && (
                        <span className="text-[11px] font-semibold text-gray-500 shrink-0">
                          ({selectedMethod.typeLabel || selectedMethod.type})
                        </span>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        handleCopyText(
                          selectedMethod.number,
                          `${selectedMethod.name} নম্বর কপি`
                        )
                      }
                      style={{
                        color: brandColor,
                        borderColor: `${brandColor}40`,
                      }}
                      className="inline-flex items-center gap-1 rounded-lg border bg-white px-2.5 py-1.5 text-xs font-bold hover:opacity-80 shrink-0 cursor-pointer"
                    >
                      <FiCopy className="h-3.5 w-3.5" />
                      কপি
                    </button>
                  </div>
                )}

                {/* QR Code Card (only if qrImage exists) */}
                {selectedMethod.qrImage && (
                  <div className="mx-auto w-fit rounded-2xl bg-white p-3 shadow-sm border border-gray-100">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={selectedMethod.qrImage}
                      alt={`${selectedMethod.name} QR Code`}
                      className="h-44 w-44 sm:h-48 sm:w-48 object-contain"
                    />
                  </div>
                )}

                {/* Single concise helper line */}
                <p
                  style={{ color: brandColor }}
                  className="text-center text-xs font-semibold leading-relaxed"
                >
                  * উপরোক্ত{" "}
                  {selectedMethod.number && selectedMethod.qrImage
                    ? "নম্বর বা QR-এ"
                    : selectedMethod.qrImage
                    ? "QR-এ"
                    : "নম্বরে"}{" "}
                  পেমেন্ট করে নিচের বক্সে প্রেরক নম্বর ও ট্রানজেকশন আইডি দিন।
                </p>
              </div>
            )}

            {/* Payment Verification Inputs */}
            <div className="space-y-3.5">
              <div>
                <label
                  htmlFor="promo-sender-number"
                  className="mb-1.5 block text-xs font-bold text-gray-800"
                >
                  আপনার প্রেরক নম্বর <span className="text-red-500">*</span>
                </label>
                <input
                  id="promo-sender-number"
                  type="text"
                  value={senderNumber}
                  onChange={(e) => {
                    const sanitized = e.target.value.replace(
                      /[^a-zA-Z0-9]/g,
                      ""
                    );
                    setSenderNumber(sanitized);
                    if (fieldErrors.senderNumber) {
                      setFieldErrors((p) => ({ ...p, senderNumber: "" }));
                    }
                  }}
                  placeholder="017XXXXXXXX"
                  maxLength={30}
                  className={`w-full rounded-xl border px-4 py-2.5 text-sm text-gray-900 outline-none transition-all ${
                    fieldErrors.senderNumber
                      ? "border-red-400 bg-red-50/40 focus:border-red-500 focus:bg-white focus:ring-2 focus:ring-red-500/15"
                      : "border-gray-200 bg-white focus:border-(--primary) focus:ring-2 focus:ring-(--primary)/15"
                  }`}
                />
                {fieldErrors.senderNumber && (
                  <p className="mt-1 text-xs font-medium text-red-600">
                    {fieldErrors.senderNumber}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="promo-trx-id"
                  className="mb-1.5 block text-xs font-bold text-gray-800"
                >
                  ট্রানজেকশন আইডি (TrxID){" "}
                  <span className="text-red-500">*</span>
                </label>
                <input
                  id="promo-trx-id"
                  type="text"
                  value={trxId}
                  onChange={(e) => {
                    const sanitized = e.target.value
                      .replace(/[^a-zA-Z0-9]/g, "")
                      .toUpperCase();
                    setTrxId(sanitized);
                    if (fieldErrors.trxId) {
                      setFieldErrors((p) => ({ ...p, trxId: "" }));
                    }
                  }}
                  placeholder="যেমন: BLG74H3X9K"
                  maxLength={35}
                  className={`w-full rounded-xl border px-4 py-2.5 text-sm font-mono uppercase text-gray-900 outline-none transition-all ${
                    fieldErrors.trxId
                      ? "border-red-400 bg-red-50/40 focus:border-red-500 focus:bg-white focus:ring-2 focus:ring-red-500/15"
                      : "border-gray-200 bg-white focus:border-(--primary) focus:ring-2 focus:ring-(--primary)/15"
                  }`}
                />
                {fieldErrors.trxId && (
                  <p className="mt-1 text-xs font-medium text-red-600">
                    {fieldErrors.trxId}
                  </p>
                )}
              </div>

              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <label
                    htmlFor="promo-note"
                    className="block text-xs font-bold text-gray-800"
                  >
                    নোট <span className="text-gray-400 font-normal">(ঐচ্ছিক)</span>
                  </label>
                  <span className="text-[11px] font-medium text-gray-400">
                    {customerNote.length}/100
                  </span>
                </div>
                <input
                  id="promo-note"
                  type="text"
                  maxLength={100}
                  value={customerNote}
                  onChange={(e) => setCustomerNote(e.target.value)}
                  placeholder="অতিরিক্ত কোনো তথ্য থাকলে লিখুন"
                  className="w-full rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm text-gray-900 outline-none transition-all focus:border-(--primary) focus:ring-2 focus:ring-(--primary)/15"
                />
              </div>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={submitting || methodsLoading || !selectedMethod}
              style={{ backgroundColor: brandColor }}
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl py-3.5 px-5 text-base font-extrabold text-white shadow-md transition-all hover:opacity-95 disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer"
            >
              {submitting ? (
                <>
                  <LuLoader className="h-5 w-5 animate-spin" />
                  যাচাই হচ্ছে...
                </>
              ) : (
                <>পেমেন্ট সাবমিট করুন ({draft.subtotal}৳)</>
              )}
            </button>
          </form>
        )}
      </main>

      <footer className="bg-(--primary) py-5 text-center text-xs sm:text-sm font-semibold text-white">
        <div className="mx-auto max-w-5xl px-4">
          <div className="flex items-center justify-center gap-4">
            <Link
              href="/wa-sender-pro"
              className="transition-opacity hover:opacity-80"
            >
              WA Sender Pro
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

      <FloatingWhatsApp />
    </div>
  );
}
