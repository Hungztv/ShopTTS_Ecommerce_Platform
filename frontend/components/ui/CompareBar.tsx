"use client";

import { X, ArrowLeftRight } from "lucide-react";
import { useCompare } from "@/contexts/CompareContext";
import { useAuth } from "@/contexts/AuthContext";
import Link from "next/link";

export default function CompareBar() {
  const { compare, compareCount, maxItems, removeItem } = useCompare();
  const { isAuthenticated } = useAuth();

  if (!isAuthenticated || compareCount === 0) return null;

  const items = compare?.items ?? [];

  return (
    <div className="fixed bottom-4 left-1/2 -translate-x-1/2 z-40 w-[calc(100%-2rem)] max-w-4xl rounded-2xl bg-white/95 dark:bg-[#111520]/95 backdrop-blur-xl border border-slate-200 dark:border-slate-700 shadow-2xl px-4 py-3">
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-3 overflow-x-auto no-scrollbar">
          <div className="flex items-center gap-2 text-sm font-semibold text-slate-800 dark:text-white shrink-0">
            <ArrowLeftRight className="w-4 h-4 text-blue-600 dark:text-blue-400" />
            <span className="font-mono text-xs">
              So sánh ({compareCount}/{maxItems})
            </span>
          </div>
          <div className="flex items-center gap-2">
            {items.map((item) => (
              <div key={item.id} className="relative group shrink-0">
                <div className="w-11 h-11 rounded-xl overflow-hidden border-2 border-blue-200 dark:border-blue-800">
                  <img
                    src={item.productImage}
                    alt={item.productName}
                    className="w-full h-full object-cover"
                  />
                </div>
                <button
                  onClick={() => removeItem(item.id)}
                  className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-rose-500 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                  aria-label="Xóa khỏi so sánh"
                >
                  <X className="w-3 h-3" />
                </button>
              </div>
            ))}
            {[...Array(Math.max(0, maxItems - compareCount))].map((_, i) => (
              <div
                key={`empty-${i}`}
                className="w-11 h-11 rounded-xl border-2 border-dashed border-slate-200 dark:border-slate-700 flex items-center justify-center shrink-0"
              >
                <span className="text-xs text-slate-300 dark:text-slate-600">+</span>
              </div>
            ))}
          </div>
        </div>

        <Link
          href="/compare"
          className="shrink-0 px-5 py-2.5 text-xs sm:text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-xl transition-colors shadow-md"
        >
          So sánh ngay
        </Link>
      </div>
    </div>
  );
}
