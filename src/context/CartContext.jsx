"use client";

import {
  createContext,
  useContext,
  useState,
  useEffect,
  useRef,
  useCallback,
} from "react";
import toast from "react-hot-toast";

const CartContext = createContext(null);

const CART_STORAGE_KEY = "slh_cart_items";
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL;
const REALTIME_POLL_INTERVAL_MS = 12000;

export function CartProvider({ children }) {
  const [cartItems, setCartItems] = useState([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isHydrated, setIsHydrated] = useState(false);

  const cartItemsRef = useRef(cartItems);
  const isSyncingRef = useRef(false);

  useEffect(() => {
    cartItemsRef.current = cartItems;
  }, [cartItems]);

  // Load cart from localStorage on client mount
  useEffect(() => {
    let active = true;
    Promise.resolve().then(() => {
      if (!active) return;
      try {
        const stored =
          typeof window !== "undefined"
            ? localStorage.getItem(CART_STORAGE_KEY)
            : null;
        if (stored) {
          const parsed = JSON.parse(stored);
          if (Array.isArray(parsed)) {
            setCartItems(parsed);
            cartItemsRef.current = parsed;
          }
        }
      } catch (err) {
        console.error("Failed to parse cart items from localStorage:", err);
      } finally {
        if (active) setIsHydrated(true);
      }
    });

    return () => {
      active = false;
    };
  }, []);

  // Cross-tab localStorage sync
  useEffect(() => {
    const handleStorageChange = (e) => {
      if (e.key === CART_STORAGE_KEY) {
        try {
          const next = e.newValue ? JSON.parse(e.newValue) : [];
          if (Array.isArray(next)) {
            setCartItems(next);
            cartItemsRef.current = next;
          }
        } catch (err) {
          console.error("Failed to sync cart across tabs:", err);
        }
      }
    };

    window.addEventListener("storage", handleStorageChange);
    return () => window.removeEventListener("storage", handleStorageChange);
  }, []);

  // Save to localStorage whenever cart changes
  const saveCart = useCallback((items) => {
    setCartItems(items);
    cartItemsRef.current = items;
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
    } catch (err) {
      console.error("Failed to save cart items to localStorage:", err);
    }
  }, []);

  /**
   * Validate all cart items against live MongoDB product status (isActive, isOutOfStock, variant price)
   */
  const validateCartItems = useCallback(async () => {
    const currentItems = cartItemsRef.current;
    if (
      !API_BASE_URL ||
      !Array.isArray(currentItems) ||
      currentItems.length === 0 ||
      isSyncingRef.current
    ) {
      return;
    }

    isSyncingRef.current = true;
    try {
      const res = await fetch(`${API_BASE_URL}/products/validate-cart`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          items: currentItems.map((item) => ({
            key: item.key,
            productId: item.productId,
            variantId: item.variantId,
            duration: item.duration,
          })),
        }),
      });

      if (!res.ok) return;
      const data = await res.json();
      if (!data?.success || !Array.isArray(data.data)) return;

      const byKey = new Map();
      const byProductId = new Map();
      for (const entry of data.data) {
        if (entry?.key) byKey.set(entry.key, entry);
        if (entry?.productId) byProductId.set(String(entry.productId), entry);
      }

      setCartItems((prevItems) => {
        if (!Array.isArray(prevItems) || prevItems.length === 0) {
          return prevItems;
        }

        let hasChanged = false;
        const nextItems = prevItems.map((item) => {
          const live =
            byKey.get(item.key) || byProductId.get(String(item.productId));
          if (!live) return item;

          const nextStatus = live.availabilityStatus || "available";
          const nextIsActive = live.isActive !== false;
          const nextIsOutOfStock = Boolean(live.isOutOfStock);
          const nextPrice =
            live.exists && typeof live.price === "number"
              ? live.price
              : item.price;
          const nextOriginalPrice = live.exists
            ? live.originalPrice ?? null
            : item.originalPrice ?? null;
          const nextTitle = live.exists && live.title ? live.title : item.title;
          const nextImage =
            live.exists && live.image !== undefined ? live.image : item.image;
          const nextSlug = live.exists && live.slug ? live.slug : item.slug;

          if (
            (item.availabilityStatus || "available") !== nextStatus ||
            (item.isActive !== false) !== nextIsActive ||
            Boolean(item.isOutOfStock) !== nextIsOutOfStock ||
            item.price !== nextPrice ||
            (item.originalPrice ?? null) !== nextOriginalPrice ||
            item.title !== nextTitle ||
            item.image !== nextImage ||
            item.slug !== nextSlug
          ) {
            hasChanged = true;
            return {
              ...item,
              title: nextTitle,
              slug: nextSlug,
              image: nextImage,
              price: nextPrice,
              originalPrice: nextOriginalPrice,
              isActive: nextIsActive,
              isOutOfStock: nextIsOutOfStock,
              availabilityStatus: nextStatus,
            };
          }

          return item;
        });

        if (hasChanged) {
          cartItemsRef.current = nextItems;
          try {
            localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(nextItems));
          } catch (err) {
            console.error("Failed to persist validated cart:", err);
          }
          return nextItems;
        }

        return prevItems;
      });
    } catch {
      // Silently ignore transient network issues during background sync
    } finally {
      isSyncingRef.current = false;
    }
  }, []);

  // Trigger validation immediately once hydrated or whenever cart drawer opens
  useEffect(() => {
    if (!isHydrated) return;
    if (cartItemsRef.current.length > 0) {
      validateCartItems();
    }
  }, [isHydrated, isCartOpen, validateCartItems]);

  // Real-time background polling + window focus / tab visibility sync
  useEffect(() => {
    if (!isHydrated) return;

    const handleVisibilityOrFocus = () => {
      if (
        document.visibilityState === "visible" &&
        cartItemsRef.current.length > 0
      ) {
        validateCartItems();
      }
    };

    const intervalId = setInterval(() => {
      if (
        document.visibilityState === "visible" &&
        cartItemsRef.current.length > 0
      ) {
        validateCartItems();
      }
    }, REALTIME_POLL_INTERVAL_MS);

    window.addEventListener("focus", handleVisibilityOrFocus);
    document.addEventListener("visibilitychange", handleVisibilityOrFocus);

    return () => {
      clearInterval(intervalId);
      window.removeEventListener("focus", handleVisibilityOrFocus);
      document.removeEventListener("visibilitychange", handleVisibilityOrFocus);
    };
  }, [isHydrated, validateCartItems]);

  /**
   * Add item to cart
   */
  const addToCart = (product, variant, quantity = 1) => {
    if (!product || !product._id) return;

    if (product.isActive === false) {
      toast.error("This product is currently unavailable.");
      return;
    }

    if (product.isOutOfStock) {
      toast.error("This product is currently out of stock.");
      return;
    }

    const selectedVariant = variant || product.variants?.[0] || {
      id: 1,
      duration: "Standard",
      price: 0,
      originalPrice: null,
    };

    const variantId = selectedVariant.id || 1;
    const duration = selectedVariant.duration || "Standard";
    const itemKey = `${product._id}_${variantId}_${duration}`;

    const existingIndex = cartItems.findIndex((item) => item.key === itemKey);
    let updated;

    if (existingIndex > -1) {
      updated = [...cartItems];
      updated[existingIndex] = {
        ...updated[existingIndex],
        quantity: updated[existingIndex].quantity + quantity,
        isActive: true,
        isOutOfStock: false,
        availabilityStatus: "available",
      };
    } else {
      const newItem = {
        key: itemKey,
        productId: product._id,
        title: product.title,
        slug: product.slug,
        image: product.image,
        variantId,
        duration,
        price: Number(selectedVariant.price) || 0,
        originalPrice: selectedVariant.originalPrice
          ? Number(selectedVariant.originalPrice)
          : null,
        quantity: Math.max(1, quantity),
        isActive: true,
        isOutOfStock: false,
        availabilityStatus: "available",
      };
      updated = [...cartItems, newItem];
    }

    saveCart(updated);
    toast.success(`${product.title} (${duration}) added to cart!`);
  };

  /**
   * Remove item by key
   */
  const removeFromCart = (key) => {
    const updated = cartItems.filter((item) => item.key !== key);
    saveCart(updated);
    toast.success("Item removed from cart");
  };

  /**
   * Remove all out-of-stock or hidden/unavailable items in one click
   */
  const removeUnavailableItems = () => {
    const updated = cartItems.filter((item) => {
      const isUnavailable =
        item.availabilityStatus === "out_of_stock" ||
        item.availabilityStatus === "unavailable" ||
        item.isOutOfStock === true ||
        item.isActive === false;
      return !isUnavailable;
    });
    saveCart(updated);
    toast.success("Unavailable items removed from cart");
  };

  /**
   * Update quantity (only for available items)
   */
  const updateQuantity = (key, qty) => {
    const cleanQty = Math.max(1, parseInt(qty, 10) || 1);
    const updated = cartItems.map((item) => {
      if (item.key === key) {
        if (
          item.availabilityStatus === "out_of_stock" ||
          item.availabilityStatus === "unavailable" ||
          item.isOutOfStock === true ||
          item.isActive === false
        ) {
          return item;
        }
        return { ...item, quantity: cleanQty };
      }
      return item;
    });
    saveCart(updated);
  };

  /**
   * Clear all items
   */
  const clearCart = () => {
    saveCart([]);
    try {
      localStorage.removeItem(CART_STORAGE_KEY);
    } catch (err) {
      console.error(err);
    }
  };

  const isItemUnavailable = (item) =>
    item.availabilityStatus === "out_of_stock" ||
    item.availabilityStatus === "unavailable" ||
    item.isOutOfStock === true ||
    item.isActive === false;

  const totalCount = cartItems.reduce((acc, item) => acc + item.quantity, 0);

  const subtotal = cartItems.reduce((acc, item) => {
    if (isItemUnavailable(item)) return acc;
    return acc + (Number(item.price) || 0) * item.quantity;
  }, 0);

  const unavailableCount = cartItems.filter(isItemUnavailable).length;
  const hasUnavailableItems = unavailableCount > 0;

  return (
    <CartContext.Provider
      value={{
        cartItems: isHydrated ? cartItems : [],
        isCartOpen,
        setIsCartOpen,
        addToCart,
        removeFromCart,
        removeUnavailableItems,
        updateQuantity,
        clearCart,
        validateCartItems,
        totalCount: isHydrated ? totalCount : 0,
        subtotal: isHydrated ? subtotal : 0,
        hasUnavailableItems: isHydrated ? hasUnavailableItems : false,
        unavailableCount: isHydrated ? unavailableCount : 0,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart must be used within a CartProvider");
  }
  return context;
}
