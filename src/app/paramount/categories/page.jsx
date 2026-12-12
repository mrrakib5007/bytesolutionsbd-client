"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import toast from "react-hot-toast";
import {
  FiTag,
  FiPlus,
  FiEdit2,
  FiTrash2,
  FiRefreshCw,
  FiExternalLink,
  FiX,
  FiCheckCircle,
  FiAlertCircle,
  FiGrid,
} from "react-icons/fi";
import { LuLoader } from "react-icons/lu";
import ConfirmModal from "@/components/Shared/ConfirmModal";
import { CATEGORY_ICON_MAP } from "@/components/Home/CategorySection";
import { revalidateCategoriesCache } from "@/app/actions/revalidate";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL;

const ICON_OPTIONS = Object.keys(CATEGORY_ICON_MAP);

function CategoryFormModal({ isOpen, onClose, editingCategory, onSaved, nextOrder }) {
  const isEditing = Boolean(editingCategory);
  const [name, setName] = useState(() => editingCategory?.name || "");
  const [icon, setIcon] = useState(() => editingCategory?.icon || "FiGrid");
  const [order, setOrder] = useState(() =>
    editingCategory?.order !== undefined ? editingCategory.order : nextOrder
  );
  const [isActive, setIsActive] = useState(() =>
    editingCategory ? editingCategory.isActive !== false : true
  );
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    const cleanName = name.trim();
    if (!cleanName) {
      toast.error("Category name is required.");
      return;
    }

    try {
      setSaving(true);
      const url = isEditing
        ? `${API_BASE_URL}/admin/categories/${editingCategory._id}`
        : `${API_BASE_URL}/admin/categories`;
      const method = isEditing ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({
          name: cleanName,
          icon,
          order: Number(order) || 0,
          isActive,
        }),
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.message || "Failed to save category.");
      }

      await revalidateCategoriesCache();
      toast.success(
        isEditing
          ? "Category updated successfully!"
          : "New category created successfully!"
      );
      onSaved();
      onClose();
    } catch (err) {
      toast.error(err.message || "Could not save category.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/60 backdrop-blur-xs"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className="relative w-full max-w-lg max-h-[90vh] bg-white rounded-2xl shadow-2xl border border-gray-200 overflow-hidden flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="shrink-0 flex items-center justify-between px-5 sm:px-6 py-4 border-b border-gray-100 bg-gray-50/70">
          <div>
            <h3 className="text-base font-extrabold text-gray-900">
              {isEditing ? "Edit Category" : "Add New Category"}
            </h3>
            <p className="text-xs text-gray-500 mt-0.5">
              Displayed on homepage Browse by Category and product forms
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-xl text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition-colors cursor-pointer"
          >
            <FiX className="h-5 w-5" />
          </button>
        </div>

        {/* Scrollable Form */}
        <form
          onSubmit={handleSubmit}
          className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-4 slim-scrollbar"
        >
          <div>
            <label className="block text-xs font-bold text-gray-700 mb-1.5">
              Category Name <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Marketing & Sales"
              maxLength={60}
              className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-xs sm:text-sm text-gray-900 focus:outline-none focus:ring-2 focus:ring-(--primary)/30 focus:border-(--primary)"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-gray-700 mb-2">
              Select Category Icon
            </label>
            <div className="grid grid-cols-8 gap-2">
              {ICON_OPTIONS.map((iconKey) => {
                const IconComp = CATEGORY_ICON_MAP[iconKey] || FiGrid;
                const isSelected = icon === iconKey;
                return (
                  <button
                    key={iconKey}
                    type="button"
                    onClick={() => setIcon(iconKey)}
                    title={iconKey.replace(/^Fi/, "")}
                    className={`flex items-center justify-center h-10 rounded-xl border transition-all cursor-pointer ${
                      isSelected
                        ? "border-(--primary) bg-emerald-50 text-(--primary) ring-1 ring-(--primary)"
                        : "border-gray-200 bg-white text-gray-600 hover:bg-gray-50"
                    }`}
                  >
                    <IconComp className="h-4 w-4" />
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
            <div>
              <label className="block text-xs font-bold text-gray-700 mb-1.5">
                Display Order
              </label>
              <input
                type="number"
                min={0}
                value={order}
                onChange={(e) => setOrder(e.target.value)}
                className="w-full px-3.5 py-2 rounded-xl border border-gray-200 text-xs sm:text-sm text-gray-900 font-mono focus:outline-none focus:ring-2 focus:ring-(--primary)/30 focus:border-(--primary)"
              />
            </div>

            <div className="flex items-center justify-between p-3 rounded-xl bg-gray-50 border border-gray-200 sm:mt-5">
              <span className="text-xs font-bold text-gray-800">
                {isActive ? "Active (Visible)" : "Hidden"}
              </span>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  checked={isActive}
                  onChange={(e) => setIsActive(e.target.checked)}
                  className="sr-only peer"
                />
                <div className="w-10 h-5.5 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-0.5 after:left-0.5 after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4.5 after:w-4.5 after:transition-all peer-checked:bg-(--primary)" />
              </label>
            </div>
          </div>

          <div className="pt-3 border-t border-gray-100 flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              disabled={saving}
              className="px-4 py-2 rounded-xl border border-gray-200 text-xs font-bold text-gray-700 hover:bg-gray-50 transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-1.5 px-5 py-2 rounded-xl bg-(--primary) hover:bg-(--primary-hover) text-xs font-bold text-white shadow-xs transition-all cursor-pointer disabled:opacity-50"
            >
              {saving ? (
                <>
                  <LuLoader className="h-3.5 w-3.5 animate-spin" />
                  <span>Saving...</span>
                </>
              ) : (
                <span>{isEditing ? "Update Category" : "Create Category"}</span>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function AdminCategoriesPage() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);
  const [togglingId, setTogglingId] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const fetchCategories = useCallback(async () => {
    try {
      setLoading(true);
      const res = await fetch(`${API_BASE_URL}/admin/categories`, {
        method: "GET",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data?.message || "Failed to load categories.");
      }
      setCategories(Array.isArray(data.data) ? data.data : []);
      setError(null);
    } catch (err) {
      setError(err?.message || "Failed to load categories.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let ignore = false;

    fetch(`${API_BASE_URL}/admin/categories`, {
      method: "GET",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (ignore) return;
        if (data?.success && Array.isArray(data.data)) {
          setCategories(data.data);
          setError(null);
        } else {
          setError(data?.message || "Failed to load categories.");
        }
        setLoading(false);
      })
      .catch((err) => {
        if (!ignore) {
          setError(err?.message || "Failed to load categories.");
          setLoading(false);
        }
      });

    return () => {
      ignore = true;
    };
  }, []);

  const handleToggleStatus = async (cat) => {
    try {
      setTogglingId(cat._id);
      const res = await fetch(
        `${API_BASE_URL}/admin/categories/${cat._id}/toggle-status`,
        {
          method: "PATCH",
          credentials: "include",
        }
      );
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.message || "Failed to update status.");
      }

      setCategories((prev) =>
        prev.map((c) =>
          c._id === cat._id ? { ...c, isActive: data.data.isActive } : c
        )
      );
      await revalidateCategoriesCache();
      toast.success(data.message || "Category status updated.");
    } catch (err) {
      toast.error(err.message || "Failed to update category status.");
    } finally {
      setTogglingId(null);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      setDeleting(true);
      const res = await fetch(
        `${API_BASE_URL}/admin/categories/${deleteTarget._id}`,
        {
          method: "DELETE",
          credentials: "include",
        }
      );
      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.message || "Failed to delete category.");
      }

      setCategories((prev) => prev.filter((c) => c._id !== deleteTarget._id));
      setDeleteTarget(null);
      await revalidateCategoriesCache();
      toast.success("Category deleted successfully.");
    } catch (err) {
      toast.error(err.message || "Could not delete category.");
    } finally {
      setDeleting(false);
    }
  };

  const activeCount = categories.filter((c) => c.isActive !== false).length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 flex-wrap">
            <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight text-gray-900 flex items-center gap-2">
              <FiTag className="h-5 w-5 text-(--primary)" />
              <span>Categories Management</span>
            </h1>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
              {categories.length} Total
            </span>
            <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-gray-100 text-gray-700">
              {activeCount} Active
            </span>
          </div>
          <p className="text-xs sm:text-sm text-gray-500 mt-1">
            Manage storefront Browse by Category cards and product category options.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={fetchCategories}
            disabled={loading}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-gray-200 bg-white hover:bg-gray-50 text-xs font-bold text-gray-700 shadow-2xs transition-colors cursor-pointer"
          >
            <FiRefreshCw
              className={`h-3.5 w-3.5 ${
                loading ? "animate-spin text-(--primary)" : ""
              }`}
            />
            <span className="hidden sm:inline">Refresh</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setEditingCategory(null);
              setIsModalOpen(true);
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-(--primary) hover:bg-(--primary-hover) text-white text-xs font-bold shadow-xs transition-all cursor-pointer"
          >
            <FiPlus className="h-4 w-4" />
            <span>Add Category</span>
          </button>
        </div>
      </div>

      {/* Categories Grid */}
      {loading ? (
        <div className="rounded-2xl border border-gray-200 bg-white p-16 text-center shadow-xs">
          <LuLoader className="h-7 w-7 animate-spin mx-auto text-(--primary)" />
          <p className="mt-2 text-xs font-medium text-gray-500">
            Loading categories...
          </p>
        </div>
      ) : error ? (
        <div className="rounded-2xl border border-rose-200 bg-rose-50/50 p-8 text-center space-y-3">
          <FiAlertCircle className="h-8 w-8 text-rose-500 mx-auto" />
          <p className="text-xs font-semibold text-rose-700">{error}</p>
          <button
            type="button"
            onClick={fetchCategories}
            className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold cursor-pointer"
          >
            Try Again
          </button>
        </div>
      ) : categories.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-gray-300 bg-white p-14 text-center space-y-3">
          <FiTag className="h-8 w-8 text-gray-400 mx-auto" />
          <h3 className="text-sm font-bold text-gray-900">No Categories Yet</h3>
          <p className="text-xs text-gray-500">
            Create your first product category to display on the homepage.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {categories.map((cat) => {
            const IconComp = CATEGORY_ICON_MAP[cat.icon] || FiGrid;
            const isActive = cat.isActive !== false;
            const isToggling = togglingId === cat._id;

            return (
              <div
                key={cat._id}
                className={`flex flex-col justify-between rounded-2xl border bg-white p-4 sm:p-5 shadow-xs transition-all ${
                  isActive
                    ? "border-gray-200/90 hover:border-gray-300"
                    : "border-gray-200/60 bg-gray-50/60 opacity-80"
                }`}
              >
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-(--primary)/10 text-(--primary) shrink-0">
                      <IconComp className="h-5 w-5" />
                    </div>

                    <div className="flex items-center gap-1.5">
                      <span className="px-2 py-0.5 rounded-md bg-gray-100 text-gray-600 font-mono text-[10px] font-bold">
                        #{cat.order ?? 0}
                      </span>
                      <span
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          isActive
                            ? "bg-emerald-50 text-emerald-700 border border-emerald-200/70"
                            : "bg-gray-200 text-gray-600"
                        }`}
                      >
                        <FiCheckCircle className="h-2.5 w-2.5" />
                        {isActive ? "Active" : "Hidden"}
                      </span>
                    </div>
                  </div>

                  <div>
                    <h3 className="text-sm sm:text-base font-bold text-gray-900 truncate">
                      {cat.name}
                    </h3>
                    <div className="mt-1 flex items-center justify-between text-xs text-gray-500">
                      <span>
                        {cat.productCount || 0}{" "}
                        {cat.productCount === 1 ? "Product" : "Products"}
                      </span>
                      <Link
                        href={`/products?category=${encodeURIComponent(cat.name)}`}
                        target="_blank"
                        className="inline-flex items-center gap-1 text-[11px] font-semibold text-(--primary) hover:underline"
                      >
                        <span>View</span>
                        <FiExternalLink className="h-3 w-3" />
                      </Link>
                    </div>
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-gray-100 flex items-center justify-between gap-2">
                  <label
                    className="inline-flex items-center gap-2 cursor-pointer"
                    title="Toggle visibility on homepage"
                  >
                    <input
                      type="checkbox"
                      checked={isActive}
                      disabled={isToggling}
                      onChange={() => handleToggleStatus(cat)}
                      className="sr-only peer"
                    />
                    <div className="w-9 h-5 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-0.5 after:left-0.5 after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-(--primary) peer-disabled:opacity-50 relative" />
                    <span className="text-[11px] font-semibold text-gray-600">
                      {isActive ? "Visible" : "Hidden"}
                    </span>
                  </label>

                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingCategory(cat);
                        setIsModalOpen(true);
                      }}
                      className="p-1.5 rounded-lg border border-gray-200 text-gray-600 hover:text-(--primary) hover:bg-gray-50 transition-colors cursor-pointer"
                      title="Edit Category"
                    >
                      <FiEdit2 className="h-3.5 w-3.5" />
                    </button>

                    <button
                      type="button"
                      onClick={() => setDeleteTarget(cat)}
                      className="p-1.5 rounded-lg border border-gray-200 text-gray-400 hover:text-rose-600 hover:border-rose-200 hover:bg-rose-50 transition-colors cursor-pointer"
                      title="Delete Category"
                    >
                      <FiTrash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Add / Edit Category Modal */}
      <CategoryFormModal
        key={editingCategory?._id || `new-${categories.length}`}
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false);
          setEditingCategory(null);
        }}
        editingCategory={editingCategory}
        nextOrder={categories.length + 1}
        onSaved={fetchCategories}
      />

      {/* Delete Confirmation Modal */}
      <ConfirmModal
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
        title="Delete Category?"
        message={`Are you sure you want to delete the category "${deleteTarget?.name}"? Existing products in this category will remain untouched.`}
        confirmText="Delete Category"
        cancelText="Cancel"
        variant="danger"
        loading={deleting}
      />
    </div>
  );
}
