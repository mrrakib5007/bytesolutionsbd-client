"use client";

import { useState } from "react";
import toast from "react-hot-toast";
import { FiX, FiSave, FiUser, FiCreditCard, FiPackage } from "react-icons/fi";
import { LuLoader } from "react-icons/lu";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL;

export default function PromotionOrderModal({ order, onClose, onUpdated }) {
  const [orderStatus, setOrderStatus] = useState(order?.orderStatus || "pending");
  const [paymentStatus, setPaymentStatus] = useState(
    order?.paymentStatus || "pending"
  );
  const [adminNotes, setAdminNotes] = useState(order?.adminNotes || "");
  const [saving, setSaving] = useState(false);

  if (!order) return null;

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch(
        `${API_BASE_URL}/admin/promotion-orders/${order._id}/status`,
        {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          credentials: "include",
          body: JSON.stringify({
            orderStatus,
            paymentStatus,
            adminNotes,
          }),
        }
      );

      const data = await res.json();
      if (!res.ok || !data.success) {
        toast.error(data.message || "Failed to update promotion order");
        return;
      }

      toast.success("Promotion order updated successfully");
      onUpdated(data.data);
      onClose();
    } catch (err) {
      console.error("Failed to update promotion order:", err);
      toast.error("Network error while updating promotion order");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-xs">
      <div className="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl space-y-5">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-gray-100 pb-3">
          <div>
            <h2 className="text-lg font-extrabold text-gray-900">
              Manage Promotion Order
            </h2>
            <p className="text-xs font-mono text-gray-500 mt-0.5">
              {order.orderId}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full p-2 text-gray-400 hover:bg-gray-100 hover:text-gray-700 cursor-pointer"
          >
            <FiX className="h-5 w-5" />
          </button>
        </div>

        {/* Customer & Payment Details */}
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="rounded-xl border border-gray-200 bg-gray-50/70 p-3.5 space-y-1.5 text-xs">
            <div className="flex items-center gap-1.5 font-bold text-gray-800 mb-1">
              <FiUser className="h-3.5 w-3.5 text-(--primary)" />
              Customer Details
            </div>
            <p>
              <span className="text-gray-500">Name:</span>{" "}
              <strong className="text-gray-900">{order.customer?.name}</strong>
            </p>
            <p>
              <span className="text-gray-500">Phone:</span>{" "}
              <strong className="text-gray-900">{order.customer?.phone}</strong>
            </p>
            <p>
              <span className="text-gray-500">Email:</span>{" "}
              <strong className="text-gray-900">{order.customer?.email}</strong>
            </p>
          </div>

          <div className="rounded-xl border border-gray-200 bg-gray-50/70 p-3.5 space-y-1.5 text-xs">
            <div className="flex items-center gap-1.5 font-bold text-gray-800 mb-1">
              <FiCreditCard className="h-3.5 w-3.5 text-(--primary)" />
              Payment Details
            </div>
            <p>
              <span className="text-gray-500">Method:</span>{" "}
              <strong className="text-gray-900">{order.payment?.method}</strong>
            </p>
            <p>
              <span className="text-gray-500">Sender:</span>{" "}
              <strong className="font-mono text-gray-900">
                {order.payment?.senderNumber}
              </strong>
            </p>
            <p>
              <span className="text-gray-500">TrxID:</span>{" "}
              <strong className="font-mono text-(--primary)">
                {order.payment?.trxId}
              </strong>
            </p>
          </div>
        </div>

        {/* Ordered Items */}
        <div className="rounded-xl border border-gray-200 p-3.5 space-y-2 text-xs">
          <div className="flex items-center gap-1.5 font-bold text-gray-800">
            <FiPackage className="h-3.5 w-3.5 text-(--primary)" />
            Ordered Packages
          </div>
          <div className="divide-y divide-gray-100">
            {order.items?.map((item, idx) => (
              <div key={idx} className="flex justify-between py-1.5">
                <span className="font-semibold text-gray-800">
                  {item.variantName} × {item.quantity} (৳{item.unitPrice})
                </span>
                <span className="font-bold text-gray-900">৳{item.subtotal}</span>
              </div>
            ))}
          </div>
          <div className="flex justify-between border-t border-gray-200 pt-2 text-sm font-extrabold text-(--primary)">
            <span>Total Verified Amount</span>
            <span>৳{order.totalAmount}</span>
          </div>
        </div>

        {order.customerNote && (
          <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-3 text-xs text-amber-900">
            <strong>Customer Note:</strong> {order.customerNote}
          </div>
        )}

        {/* Admin Update Form */}
        <form onSubmit={handleSave} className="space-y-4 border-t border-gray-100 pt-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1.5">
                Order Status
              </label>
              <select
                value={orderStatus}
                onChange={(e) => setOrderStatus(e.target.value)}
                className="w-full rounded-xl border border-gray-200 bg-white px-3 py-2 text-xs font-semibold text-gray-800 outline-none focus:border-(--primary)"
              >
                <option value="pending">Pending</option>
                <option value="processing">Processing</option>
                <option value="completed">Completed</option>
                <option value="cancelled">Cancelled</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1.5">
                Payment Status
              </label>
              <select
                value={paymentStatus}
                onChange={(e) => setPaymentStatus(e.target.value)}
                className="w-full rounded-xl border border-gray-200 bg-white px-3 py-2 text-xs font-semibold text-gray-800 outline-none focus:border-(--primary)"
              >
                <option value="pending">Pending</option>
                <option value="verified">Verified</option>
                <option value="failed">Failed</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-700 mb-1.5">
              Extra Admin Note (Internal)
            </label>
            <textarea
              rows={3}
              value={adminNotes}
              onChange={(e) => setAdminNotes(e.target.value)}
              placeholder="Add internal note, license delivery note, or follow-up details..."
              className="w-full rounded-xl border border-gray-200 bg-gray-50/50 px-3.5 py-2.5 text-xs text-gray-900 outline-none focus:bg-white focus:border-(--primary)"
            />
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-gray-200 px-4 py-2 text-xs font-bold text-gray-700 hover:bg-gray-50 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-1.5 rounded-xl bg-(--primary) px-5 py-2 text-xs font-bold text-white hover:bg-(--primary-hover) disabled:opacity-50 cursor-pointer"
            >
              {saving ? (
                <>
                  <LuLoader className="h-3.5 w-3.5 animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  <FiSave className="h-3.5 w-3.5" />
                  Save Changes
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
