"use client";

import { useState } from "react";
import { ArrowLeftRight, Loader2, Check } from "lucide-react";
import { useCompare } from "@/contexts/CompareContext";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";
import Link from "next/link";

interface CompareButtonProps {
  productId: number;
  variant?: "icon" | "button";
  className?: string;
}

export default function CompareButton({
  productId,
  variant = "icon",
  className = "",
}: CompareButtonProps) {
  const { isInCompare, addItem, removeByProductId, canAddMore } = useCompare();
  const { isAuthenticated } = useAuth();
  const [isProcessing, setIsProcessing] = useState(false);

  const inCompare = isInCompare(productId);

  const handleToggle = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (!isAuthenticated) {
      toast.error("Vui lòng đăng nhập để so sánh sản phẩm");
      return;
    }

    if (isProcessing) return;
    setIsProcessing(true);

    if (inCompare) {
      const ok = await removeByProductId(productId);
      if (ok) toast.success("Đã bỏ khỏi so sánh");
      else toast.error("Không thể bỏ khỏi so sánh");
    } else {
      if (!canAddMore()) {
        toast.error("Chỉ so sánh tối đa 5 sản phẩm");
        setIsProcessing(false);
        return;
      }
      const ok = await addItem(productId);
      if (ok) toast.success("Đã thêm vào so sánh");
      else toast.error("Không thể thêm vào so sánh");
    }

    setIsProcessing(false);
  };

  if (variant === "icon") {
    if (!isAuthenticated) {
      return (
        <Link
          href="/login"
          className={`w-10 h-10 rounded-xl flex items-center justify-center bg-white/95 dark:bg-slate-900/95 backdrop-blur-sm text-slate-600 dark:text-slate-300 border border-slate-200/80 dark:border-slate-700 hover:border-blue-500 hover:text-blue-600 transition-all shadow-md ${className}`}
          title="Đăng nhập để so sánh"
          onClick={(e) => e.stopPropagation()}
        >
          <ArrowLeftRight className="w-4 h-4" />
        </Link>
      );
    }

    return (
      <button
        onClick={handleToggle}
        disabled={isProcessing}
        className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all shadow-md cursor-pointer ${
          inCompare
            ? "bg-blue-600 text-white"
            : "bg-white/95 dark:bg-slate-900/95 backdrop-blur-sm text-slate-600 dark:text-slate-300 border border-slate-200/80 dark:border-slate-700 hover:border-blue-500 hover:text-blue-600"
        } ${className}`}
        title={inCompare ? "Bỏ so sánh" : "So sánh"}
      >
        {isProcessing ? (
          <Loader2 className="w-4 h-4 animate-spin" />
        ) : inCompare ? (
          <Check className="w-4 h-4" />
        ) : (
          <ArrowLeftRight className="w-4 h-4" />
        )}
      </button>
    );
  }

  if (!isAuthenticated) {
    return (
      <Link
        href="/login"
        className={`flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold border border-slate-200 dark:border-slate-700 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800 transition-all ${className}`}
      >
        <ArrowLeftRight className="w-4 h-4" />
        So sánh
      </Link>
    );
  }

  return (
    <button
      onClick={handleToggle}
      disabled={isProcessing || (!inCompare && !canAddMore())}
      className={`flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold rounded-xl transition-all cursor-pointer ${
        inCompare
          ? "bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 border border-blue-200 dark:border-blue-800"
          : "border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800"
      } ${className}`}
    >
      {isProcessing ? (
        <Loader2 className="w-4 h-4 animate-spin" />
      ) : (
        <ArrowLeftRight className="w-4 h-4" />
      )}
      {inCompare ? "Đang so sánh" : "So sánh"}
    </button>
  );
}
