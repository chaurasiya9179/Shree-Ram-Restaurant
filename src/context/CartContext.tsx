"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import type { CartItem, MenuItem, ServiceMode } from "@/types/domain";

interface CartContextValue {
  items: CartItem[];
  serviceMode: ServiceMode;
  isDrawerOpen: boolean;
  totalCount: number;
  subtotalInr: number;
  setServiceMode: (mode: ServiceMode) => void;
  openDrawer: () => void;
  closeDrawer: () => void;
  addItem: (item: MenuItem, quantity?: number, specialInstructions?: string) => void;
  updateQuantity: (menuItemId: string, quantity: number) => void;
  updateInstructions: (menuItemId: string, instructions: string) => void;
  removeItem: (menuItemId: string) => void;
  clearCart: () => void;
}

const STORAGE_KEY = "shree_ram_cart_v1";

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [serviceMode, setServiceModeState] = useState<ServiceMode>("dine_in");
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as {
          items?: CartItem[];
          serviceMode?: ServiceMode;
        };
        if (Array.isArray(parsed.items)) {
          setItems(parsed.items);
        }
        if (
          parsed.serviceMode === "dine_in" ||
          parsed.serviceMode === "takeaway" ||
          parsed.serviceMode === "delivery"
        ) {
          setServiceModeState(parsed.serviceMode);
        }
      }
    } catch {
      // Ignore malformed localStorage state.
    } finally {
      setHydrated(true);
    }
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ items, serviceMode })
      );
    } catch {
      // Ignore storage quota errors.
    }
  }, [items, serviceMode, hydrated]);

  const setServiceMode = useCallback((mode: ServiceMode) => {
    setServiceModeState(mode);
  }, []);

  const openDrawer = useCallback(() => setIsDrawerOpen(true), []);
  const closeDrawer = useCallback(() => setIsDrawerOpen(false), []);

  const addItem = useCallback(
    (menuItem: MenuItem, quantity = 1, specialInstructions?: string) => {
      setItems((prev) => {
        const existing = prev.find((entry) => entry.menuItemId === menuItem.id);
        if (existing) {
          return prev.map((entry) =>
            entry.menuItemId === menuItem.id
              ? {
                  ...entry,
                  quantity: Math.min(50, entry.quantity + quantity),
                  specialInstructions:
                    specialInstructions !== undefined
                      ? specialInstructions
                      : entry.specialInstructions,
                }
              : entry
          );
        }
        return [
          ...prev,
          {
            menuItemId: menuItem.id,
            slug: menuItem.slug,
            name: menuItem.name,
            priceInr: Number(menuItem.price_inr),
            quantity: Math.max(1, Math.min(50, quantity)),
            imageUrl: menuItem.image_url,
            isIllustrativeImage: menuItem.is_illustrative_image,
            specialInstructions,
          },
        ];
      });
      setIsDrawerOpen(true);
    },
    []
  );

  const updateQuantity = useCallback((menuItemId: string, quantity: number) => {
    setItems((prev) => {
      if (quantity <= 0) {
        return prev.filter((entry) => entry.menuItemId !== menuItemId);
      }
      return prev.map((entry) =>
        entry.menuItemId === menuItemId
          ? { ...entry, quantity: Math.min(50, quantity) }
          : entry
      );
    });
  }, []);

  const updateInstructions = useCallback(
    (menuItemId: string, instructions: string) => {
      setItems((prev) =>
        prev.map((entry) =>
          entry.menuItemId === menuItemId
            ? { ...entry, specialInstructions: instructions }
            : entry
        )
      );
    },
    []
  );

  const removeItem = useCallback((menuItemId: string) => {
    setItems((prev) => prev.filter((entry) => entry.menuItemId !== menuItemId));
  }, []);

  const clearCart = useCallback(() => {
    setItems([]);
  }, []);

  const totalCount = useMemo(
    () => items.reduce((sum, item) => sum + item.quantity, 0),
    [items]
  );

  const subtotalInr = useMemo(
    () => items.reduce((sum, item) => sum + item.priceInr * item.quantity, 0),
    [items]
  );

  const value = useMemo(
    () => ({
      items,
      serviceMode,
      isDrawerOpen,
      totalCount,
      subtotalInr,
      setServiceMode,
      openDrawer,
      closeDrawer,
      addItem,
      updateQuantity,
      updateInstructions,
      removeItem,
      clearCart,
    }),
    [
      items,
      serviceMode,
      isDrawerOpen,
      totalCount,
      subtotalInr,
      setServiceMode,
      openDrawer,
      closeDrawer,
      addItem,
      updateQuantity,
      updateInstructions,
      removeItem,
      clearCart,
    ]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error("useCart must be used within CartProvider");
  }
  return ctx;
}
