"use client";

import { useState, useEffect, useCallback } from "react";
import toast from "react-hot-toast";
import {
  FiSearch,
  FiRefreshCw,
  FiClock,
  FiCheckCircle,
  FiAlertCircle,
} from "react-icons/fi";
import { LuLoader, LuShoppingBag } from "react-icons/lu";
import { MdEdit } from "react-icons/md";
import PromotionOrderModal from "./PromotionOrderModal";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL;

export default function PromotionOrdersTab() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeFilter, setActiveFilter] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedOrder, setSelectedOrder] = useState(null);

  const formatDhakaDateTime = (dateString) => {
    if (!dateString) return "N/A";
    return new Date(dateString).toLocaleString("en-GB", {
      timeZone: "Asia/Dhaka",
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      hour12: true,
    });
  };

  const fetchPromotionOrders = useCallback(async () => {
    setLoading(true);
    try {
      let url = `${API_BASE_URL}/admin/promotion-orders?status=${activeFilter}`;
      if (searchQuery.trim()) {
        url += `&search=${encodeURIComponent(searchQuery.trim())}`;
      }

      const res = await fetch(url, { credentials: "include" });
      const data = await res.json();
      if (res.ok && data.success && Array.isArray(data.data)) {
        setOrders(data.data);
      } else {
        toast.error(data.message || "Failed to load promotion orders");
      }
    } catch (err) {
      console.error("Failed to load promotion orders:", err);
      toast.error("Network error while loading promotion orders.");
    } finally {
      setLoading(false);
    }
  }, [activeFilter, searchQuery]);

  useEffect(() => {
    let active = true;
    const loadPromotionOrders = async () => {
      try {
        let url = `${API_BASE_URL}/admin/promotion-orders?status=${activeFilter}`;
        if (searchQuery.trim()) {
          url += `&search=${encodeURIComponent(searchQuery.trim())}`;
        }
        const res = await fetch(url, { credentials: "include" });
        const data = await res.json();
        if (active && res.ok && data.success && Array.isArray(data.data)) {
          setOrders(data.data);
        }
      } catch (err) {
        console.error("Failed to load promotion orders:", err);
      } finally {
        if (active) setLoading(false);
      }
    };
    loadPromotionOrders();
    return () => {
      active = false;
    };
  }, [activeFilter, searchQuery]);

  const handleOrderUpdated = (updated) => {
    setOrders((prev) =>
      prev.map((o) => (o._id === updated._id ? updated : o))
    );
  };

  const pendingCount = orders.filter((o) => o.orderStatus === "pending").length;

  return (
    <div className="space-y-4">
      {/* Filters & Search */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 bg-white p-3 rounded-2xl border border-gray-200/80 shadow-2xs">
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0">
          {[
            { id: "all", label: "All Promotion" },
            { id: "pending", label: "Pending", count: pendingCount },
            { id: "processing", label: "Processing" },
            { id: "completed", label: "Completed" },
            { id: "cancelled", label: "Cancelled" },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveFilter(tab.id)}
              className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                activeFilter === tab.id
                  ? "bg-(--primary) text-white shadow-xs"
                  : "text-gray-600 hover:bg-gray-100 hover:text-gray-900"
              }`}
            >
              <span>{tab.label}</span>
              {typeof tab.count === "number" && tab.count > 0 && (
                <span className="bg-amber-500 text-white px-1.5 py-0.2 rounded-full text-[10px]">
                  {tab.count}
                </span>
              )}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <div className="relative min-w-60 flex-1">
            <FiSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-gray-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search Order ID, Phone, TrxID..."
              className="w-full pl-9 pr-3.5 py-2 text-xs rounded-xl border border-gray-200 bg-gray-50/50 focus:bg-white focus:border-(--primary) outline-none transition-all"
            />
          </div>
          <button
            type="button"
            onClick={fetchPromotionOrders}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-gray-200 bg-white hover:bg-gray-50 text-xs font-bold text-gray-700 cursor-pointer"
          >
            <FiRefreshCw className={`h-3.5 w-3.5 ${loading ? "animate-spin" : ""}`} />
          </button>
        </div>
      </div>

      {/* Table / Empty / Loading */}
      {loading ? (
        <div className="rounded-2xl border border-gray-200 bg-white p-16 text-center shadow-xs">
          <LuLoader className="h-7 w-7 animate-spin mx-auto text-(--primary)" />
          <p className="mt-2 text-xs font-medium text-gray-500">
            Loading promotion orders...
          </p>
        </div>
      ) : orders.length === 0 ? (
        <div className="rounded-2xl border border-gray-200 bg-white p-16 text-center space-y-3 shadow-xs">
          <div className="inline-flex p-3 rounded-2xl bg-gray-50 border border-gray-200 text-gray-400">
            <LuShoppingBag className="h-7 w-7" />
          </div>
          <h3 className="text-sm font-bold text-gray-900">
            No Promotion Orders Found
          </h3>
          <p className="text-xs text-gray-500 max-w-sm mx-auto">
            Promotion orders from /wa-sender-pro will appear here.
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-gray-200 bg-white shadow-xs">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-gray-100 bg-gray-50/80 text-[11px] font-bold uppercase tracking-wider text-gray-500">
              <tr>
                <th className="px-4 py-3">Order</th>
                <th className="px-4 py-3">Customer</th>
                <th className="px-4 py-3">Packages</th>
                <th className="px-4 py-3">Payment</th>
                <th className="px-4 py-3">Total</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3">Admin Note</th>
                <th className="px-4 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {orders.map((order) => (
                <tr key={order._id} className="hover:bg-gray-50/60">
                  <td className="px-4 py-3 whitespace-nowrap">
                    <span className="font-mono font-bold text-gray-900 block">
                      {order.orderId}
                    </span>
                    <span className="text-[11px] text-gray-400">
                      {formatDhakaDateTime(order.createdAt)}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <p className="font-bold text-gray-900">
                      {order.customer?.name}
                    </p>
                    <p className="text-gray-600">{order.customer?.phone}</p>
                    <p className="text-[11px] text-gray-400">
                      {order.customer?.email}
                    </p>
                  </td>
                  <td className="px-4 py-3">
                    {order.items?.map((item, i) => (
                      <div key={i} className="text-gray-800 font-medium">
                        {item.variantName} × {item.quantity}
                      </div>
                    ))}
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    <span className="font-bold text-gray-900 block">
                      {order.payment?.method}
                    </span>
                    <span className="font-mono text-[11px] text-gray-500 block">
                      {order.payment?.senderNumber}
                    </span>
                    <span className="font-mono text-[11px] font-bold text-(--primary)">
                      {order.payment?.trxId}
                    </span>
                  </td>
                  <td className="px-4 py-3 font-extrabold text-gray-900 whitespace-nowrap">
                    ৳{order.totalAmount}
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap space-y-1">
                    {order.orderStatus === "completed" ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[10px] font-bold text-emerald-700">
                        <FiCheckCircle className="h-3 w-3" /> Completed
                      </span>
                    ) : order.orderStatus === "cancelled" ? (
                      <span className="inline-flex items-center gap-1 rounded-full bg-red-50 px-2.5 py-0.5 text-[10px] font-bold text-red-700">
                        <FiAlertCircle className="h-3 w-3" /> Cancelled
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-0.5 text-[10px] font-bold text-amber-700">
                        <FiClock className="h-3 w-3" /> {order.orderStatus}
                      </span>
                    )}
                    <div className="text-[10px] font-semibold text-gray-500">
                      Pay: {order.paymentStatus}
                    </div>
                  </td>
                  <td className="px-4 py-3 max-w-44 truncate text-gray-600">
                    {order.adminNotes || "—"}
                  </td>
                  <td className="px-4 py-3 text-right whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => setSelectedOrder(order)}
                      className="inline-flex items-center gap-1 rounded-lg bg-(--primary)/10 px-3 py-1.5 text-xs font-bold text-(--primary) hover:bg-(--primary) hover:text-white transition-colors cursor-pointer"
                    >
                      <MdEdit className="h-3.5 w-3.5" />
                      Manage
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {selectedOrder && (
        <PromotionOrderModal
          order={selectedOrder}
          onClose={() => setSelectedOrder(null)}
          onUpdated={handleOrderUpdated}
        />
      )}
    </div>
  );
}
