"use client";

import React, {
  createContext,
  useContext,
  useState,
  useCallback,
  useEffect,
  type ReactNode,
} from "react";

export interface QuickViewProduct {
  id: number;
  name: string;
  slug?: string;
  image: string;
  price: number;
  originalPrice?: number;
  rating: number;
  reviews: number;
  category: string;
  shopName?: string;
  shopSlug?: string;
  badge?: "sale" | "new" | "hot";
  customBadge?: string;
}

interface StorefrontUIContextType {
  // Cart Drawer
  isCartDrawerOpen: boolean;
  openCartDrawer: () => void;
  closeCartDrawer: () => void;
  toggleCartDrawer: () => void;

  // Command Search Modal (Ctrl+K)
  isCommandSearchOpen: boolean;
  openCommandSearch: () => void;
  closeCommandSearch: () => void;

  // Product Quick View Modal
  quickViewProduct: QuickViewProduct | null;
  openQuickView: (product: QuickViewProduct) => void;
  closeQuickView: () => void;

  // AI Chatbot Launcher
  openChatbot: (prompt?: string) => void;
}

const StorefrontUIContext = createContext<StorefrontUIContextType | undefined>(undefined);

export function StorefrontUIProvider({ children }: { children: ReactNode }) {
  const [isCartDrawerOpen, setIsCartDrawerOpen] = useState(false);
  const [isCommandSearchOpen, setIsCommandSearchOpen] = useState(false);
  const [quickViewProduct, setQuickViewProduct] = useState<QuickViewProduct | null>(null);

  const openCartDrawer = useCallback(() => {
    setIsCommandSearchOpen(false);
    setQuickViewProduct(null);
    setIsCartDrawerOpen(true);
  }, []);

  const closeCartDrawer = useCallback(() => setIsCartDrawerOpen(false), []);
  const toggleCartDrawer = useCallback(() => setIsCartDrawerOpen((v) => !v), []);

  const openCommandSearch = useCallback(() => {
    setIsCartDrawerOpen(false);
    setQuickViewProduct(null);
    setIsCommandSearchOpen(true);
  }, []);

  const closeCommandSearch = useCallback(() => setIsCommandSearchOpen(false), []);

  const openQuickView = useCallback((product: QuickViewProduct) => {
    setIsCommandSearchOpen(false);
    setIsCartDrawerOpen(false);
    setQuickViewProduct(product);
  }, []);

  const closeQuickView = useCallback(() => setQuickViewProduct(null), []);

  const openChatbot = useCallback((prompt?: string) => {
    setIsCommandSearchOpen(false);
    setIsCartDrawerOpen(false);
    setQuickViewProduct(null);
    if (typeof window !== "undefined") {
      window.dispatchEvent(
        new CustomEvent("shoptts:open-chatbot", { detail: { prompt } })
      );
    }
  }, []);

  // Global keyboard shortcuts: Ctrl+K / Cmd+K for Command Search, Escape to close overlays
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setIsCommandSearchOpen((prev) => !prev);
      } else if (e.key === "Escape") {
        setIsCommandSearchOpen(false);
        setIsCartDrawerOpen(false);
        setQuickViewProduct(null);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  return (
    <StorefrontUIContext.Provider
      value={{
        isCartDrawerOpen,
        openCartDrawer,
        closeCartDrawer,
        toggleCartDrawer,
        isCommandSearchOpen,
        openCommandSearch,
        closeCommandSearch,
        quickViewProduct,
        openQuickView,
        closeQuickView,
        openChatbot,
      }}
    >
      {children}
    </StorefrontUIContext.Provider>
  );
}

export function useStorefrontUI(): StorefrontUIContextType {
  const ctx = useContext(StorefrontUIContext);
  if (!ctx) {
    throw new Error("useStorefrontUI must be used inside StorefrontUIProvider");
  }
  return ctx;
}
