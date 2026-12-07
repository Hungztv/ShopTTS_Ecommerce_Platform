"use client";

import { useState } from "react";
import { ShoppingBag, Check, Loader2, LogIn } from "lucide-react";
import { useCart } from "@/contexts/CartContext";
import { useAuth } from "@/contexts/AuthContext";
import { useStorefrontUI } from "@/contexts/StorefrontUIContext";
import { toast } from "sonner";
import Link from "next/link";

interface AddToCartButtonProps {
  productId: number;
  quantity?: number;
  variant?: "icon" | "button";
  className?: string;
}

export default function AddToCartButton({
  productId,
  quantity = 1,
  variant = "button",
  className = "",
}: AddToCartButtonProps) {
  const { addItem, isInCart } = useCart();
  const { isAuthenticated } = useAuth();
  const { openCartDrawer } = useStorefrontUI();
  const [isAdding, setIsAdding] = useState(false);
  const [justAdded, setJustAdded] = useState(false);

  const alreadyInCart = isInCart(productId);

  const handleAddToCart = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (!isAuthenticated) {
      toast.error("Vui lòng đăng nhập để thêm vào giỏ hàng");
      return;
    }

    if (isAdding) return;

    setIsAdding(true);
    const success = await addItem(productId, quantity);
    setIsAdding(false);

    if (success) {
      setJustAdded(true);
      toast.success("Đã thêm vào giỏ hàng", {
        action: {
          label: "Xem giỏ",
          onClick: () => openCartDrawer(),
        },
      });
      setTimeout(() => setJustAdded(false), 2000);
    } else {
      toast.error("Không thể thêm vào giỏ hàng");
    }
  };

  if (variant === "icon") {
    if (!isAuthenticated) {
      return (
        <Link
          href="/login"
          className={`w-9 h-9 rounded-lg flex items-center justify-center bg-[#0E1116] dark:bg-white text-white dark:text-[#0E1116] hover:bg-blue-700 hover:text-white transition-colors ${className}`}
          title="Đăng nhập để thêm vào giỏ"
        >
          <LogIn className="w-4 h-4" />
        </Link>
      );
    }

    return (
      <button
        onClick={handleAddToCart}
        disabled={isAdding}
        className={`w-9 h-9 rounded-lg flex items-center justify-center transition-colors cursor-pointer ${
          justAdded || alreadyInCart
            ? "bg-emerald-700 text-white"
            : "bg-[#0E1116] dark:bg-white text-white dark:text-[#0E1116] hover:bg-blue-700 hover:text-white"
        } ${className}`}
        title={alreadyInCart ? "Đã có trong giỏ" : "Thêm vào giỏ"}
      >
        {isAdding ? (
          <Loader2 className="w-4 h-4 animate-spin" />
        ) : justAdded || alreadyInCart ? (
          <Check className="w-4 h-4" />
        ) : (
          <ShoppingBag className="w-4 h-4" />
        )}
      </button>
    );
  }

  if (!isAuthenticated) {
    return (
      <Link
        href="/login"
        className={`w-full flex items-center justify-center gap-1.5 py-2.5 text-sm font-semibold rounded-xl bg-[#0E1116] dark:bg-white text-white dark:text-[#0E1116] hover:bg-blue-700 dark:hover:bg-blue-600 dark:hover:text-white transition-colors ${className}`}
      >
        <LogIn className="w-3.5 h-3.5" />
        Đăng nhập để mua
      </Link>
    );
  }

  return (
    <button
      onClick={handleAddToCart}
      disabled={isAdding}
      className={`w-full flex items-center justify-center gap-1.5 py-2.5 text-sm font-semibold rounded-xl transition-colors cursor-pointer ${
        justAdded || alreadyInCart
          ? "bg-emerald-700 text-white"
          : "bg-[#0E1116] dark:bg-white text-white dark:text-[#0E1116] hover:bg-blue-700 dark:hover:bg-blue-600 dark:hover:text-white"
      } disabled:opacity-70 ${className}`}
    >
      {isAdding ? (
        <>
          <Loader2 className="w-3.5 h-3.5 animate-spin" />
          Đang thêm...
        </>
      ) : justAdded || alreadyInCart ? (
        <>
          <Check className="w-3.5 h-3.5" />
          {alreadyInCart ? "Đã trong giỏ" : "Đã thêm"}
        </>
      ) : (
        <>
          <ShoppingBag className="w-3.5 h-3.5" />
          Thêm vào giỏ
        </>
      )}
    </button>
  );
}
