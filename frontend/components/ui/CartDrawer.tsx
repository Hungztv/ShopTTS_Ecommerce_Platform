"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  X,
  ShoppingBag,
  Trash2,
  Minus,
  Plus,
  Truck,
  ArrowRight,
  Loader2,
  Sparkles,
  LogIn,
  Flame,
} from "lucide-react";
import { useStorefrontUI } from "@/contexts/StorefrontUIContext";
import { useCart } from "@/contexts/CartContext";
import { useAuth } from "@/contexts/AuthContext";
import { formatPrice } from "@/lib/utils/product-mapper";
import { toast } from "sonner";

const FREE_SHIPPING_THRESHOLD = 500000;

export default function CartDrawer() {
  const { isCartDrawerOpen, closeCartDrawer } = useStorefrontUI();
  const { cart, isLoading, fetchCart, updateItem, removeItem } = useCart();
  const { isAuthenticated } = useAuth();
  const [busyId, setBusyId] = useState<number | null>(null);

  useEffect(() => {
    if (isCartDrawerOpen) {
      document.body.style.overflow = "hidden";
      if (isAuthenticated) {
        fetchCart();
      }
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [isCartDrawerOpen, isAuthenticated, fetchCart]);

  if (!isCartDrawerOpen) return null;

  const items = cart?.items ?? [];
  const totalPrice = cart?.totalPrice ?? 0;
  const remainingForFreeShip = Math.max(0, FREE_SHIPPING_THRESHOLD - totalPrice);
  const freeShipPercent = Math.min(100, Math.round((totalPrice / FREE_SHIPPING_THRESHOLD) * 100));

  const handleQty = async (cartId: number, nextQty: number, maxQty: number) => {
    if (nextQty < 1 || nextQty > maxQty) return;
    setBusyId(cartId);
    const ok = await updateItem(cartId, nextQty);
    setBusyId(null);
    if (!ok) toast.error("Không thể cập nhật số lượng");
  };

  const handleRemove = async (cartId: number, name: string) => {
    setBusyId(cartId);
    const ok = await removeItem(cartId);
    setBusyId(null);
    if (ok) toast.success(`Đã xoá "${name}"`);
    else toast.error("Không thể xoá sản phẩm");
  };

  return (
    <div className="fixed inset-0 z-[65] flex justify-end" role="dialog" aria-modal="true" aria-label="Giỏ hàng nhanh">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-slate-950/55 backdrop-blur-xs transition-opacity"
        onClick={closeCartDrawer}
      />

      {/* Slide-over Drawer */}
      <aside className="relative z-10 w-full max-w-md h-full bg-white dark:bg-[#111520] border-l border-slate-200/80 dark:border-slate-800 shadow-2xl flex flex-col animate-slide-in-right">
        {/* Header */}
        <div className="px-5 py-4 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-400 flex items-center justify-center">
              <ShoppingBag className="w-4 h-4" />
            </div>
            <div>
              <h2 className="font-bold text-slate-900 dark:text-white text-base leading-tight">
                Giỏ hàng của bạn
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {cart?.totalItems ? `${cart.totalItems} sản phẩm đã chọn` : "Xem nhanh & thanh toán"}
              </p>
            </div>
          </div>

          <button
            onClick={closeCartDrawer}
            className="w-8 h-8 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-center text-slate-500 transition-colors"
            aria-label="Đóng giỏ hàng"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Free Shipping Meter */}
        {isAuthenticated && items.length > 0 && (
          <div className="px-5 py-3.5 bg-slate-50/90 dark:bg-slate-900/60 border-b border-slate-100 dark:border-slate-800">
            <div className="flex items-center justify-between text-xs mb-2">
              {remainingForFreeShip > 0 ? (
                <span className="text-slate-600 dark:text-slate-300 flex items-center gap-1.5">
                  <Truck className="w-3.5 h-3.5 text-blue-600 dark:text-blue-400 shrink-0" />
                  Mua thêm{" "}
                  <strong className="font-mono text-blue-600 dark:text-blue-400">
                    {formatPrice(remainingForFreeShip)}
                  </strong>{" "}
                  để Freeship
                </span>
              ) : (
                <span className="text-emerald-600 dark:text-emerald-400 font-semibold flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 shrink-0" />
                  Chúc mừng! Bạn đã được Miễn phí vận chuyển
                </span>
              )}
              <span className="font-mono text-[11px] font-bold text-slate-500">
                {freeShipPercent}%
              </span>
            </div>
            <div className="h-2 w-full rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-500 ${
                  remainingForFreeShip === 0
                    ? "bg-gradient-to-r from-emerald-500 to-teal-400"
                    : "bg-gradient-to-r from-blue-600 to-cyan-500"
                }`}
                style={{ width: `${freeShipPercent}%` }}
              />
            </div>
          </div>
        )}

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5">
          {!isAuthenticated ? (
            <div className="h-full flex flex-col items-center justify-center text-center px-4">
              <div className="w-16 h-16 rounded-2xl bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 flex items-center justify-center mb-4">
                <LogIn className="w-7 h-7" />
              </div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-1.5">
                Đăng nhập để mở giỏ hàng
              </h3>
              <p className="text-sm text-slate-500 dark:text-slate-400 mb-6 max-w-xs">
                Đồng bộ giỏ hàng, mã giảm giá và theo dõi đơn hàng trên mọi thiết bị của bạn.
              </p>
              <Link
                href="/login"
                onClick={closeCartDrawer}
                className="btn-primary w-full max-w-[240px]"
              >
                Đăng nhập ngay
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          ) : isLoading && !cart ? (
            <div className="space-y-4">
              {[1, 2, 3].map((i) => (
                <div key={i} className="flex gap-3 p-3 rounded-2xl border border-slate-100 dark:border-slate-800">
                  <div className="w-20 h-20 skeleton shrink-0" />
                  <div className="flex-1 space-y-2.5 py-1">
                    <div className="h-4 skeleton w-4/5" />
                    <div className="h-4 skeleton w-1/3" />
                    <div className="h-7 skeleton w-24" />
                  </div>
                </div>
              ))}
            </div>
          ) : items.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center px-4">
              <div className="w-16 h-16 rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-400 flex items-center justify-center mb-4">
                <ShoppingBag className="w-7 h-7" />
              </div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white mb-1.5">
                Giỏ hàng đang trống
              </h3>
              <p className="text-sm text-slate-500 dark:text-slate-400 mb-6 max-w-xs">
                Khám phá hàng ngàn sản phẩm công nghệ, phụ kiện và ưu đãi Flash Sale hôm nay.
              </p>
              <div className="flex flex-col sm:flex-row gap-2.5 w-full max-w-xs">
                <Link
                  href="/deals"
                  onClick={closeCartDrawer}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-rose-500 hover:bg-rose-600 text-white text-sm font-semibold transition-colors"
                >
                  <Flame className="w-4 h-4" />
                  Săn Deal
                </Link>
                <Link
                  href="/products"
                  onClick={closeCartDrawer}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold transition-colors"
                >
                  Sản phẩm
                </Link>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              {items.map((item) => {
                const isBusy = busyId === item.id;
                return (
                  <div
                    key={item.id}
                    className={`flex gap-3.5 p-3 rounded-2xl bg-slate-50/70 dark:bg-slate-900/60 border border-slate-200/60 dark:border-slate-800 transition-opacity ${
                      isBusy ? "opacity-60" : ""
                    }`}
                  >
                    <Link
                      href={`/products/${item.productSlug || item.productId}`}
                      onClick={closeCartDrawer}
                      className="w-20 h-20 rounded-xl overflow-hidden bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 shrink-0"
                    >
                      <img
                        src={item.productImage || "/placeholder.jpg"}
                        alt={item.productName}
                        className="w-full h-full object-cover"
                      />
                    </Link>

                    <div className="flex-1 min-w-0 flex flex-col justify-between">
                      <div className="flex items-start justify-between gap-2">
                        <Link
                          href={`/products/${item.productSlug || item.productId}`}
                          onClick={closeCartDrawer}
                          className="text-sm font-semibold text-slate-800 dark:text-white line-clamp-2 hover:text-blue-600 dark:hover:text-blue-400 transition-colors leading-snug"
                        >
                          {item.productName}
                        </Link>
                        <button
                          onClick={() => handleRemove(item.id, item.productName)}
                          disabled={isBusy}
                          className="p-1 text-slate-400 hover:text-rose-500 rounded-lg transition-colors shrink-0"
                          aria-label="Xoá sản phẩm"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <div className="flex items-center justify-between mt-2">
                        <div className="inline-flex items-center rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800">
                          <button
                            onClick={() => handleQty(item.id, item.quantity - 1, item.maxQuantity)}
                            disabled={isBusy || item.quantity <= 1}
                            className="w-7 h-7 flex items-center justify-center hover:bg-slate-100 dark:hover:bg-slate-700 rounded-l-lg disabled:opacity-40"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="w-8 text-center font-mono text-xs font-bold tabular-nums">
                            {isBusy ? <Loader2 className="w-3 h-3 animate-spin mx-auto" /> : item.quantity}
                          </span>
                          <button
                            onClick={() => handleQty(item.id, item.quantity + 1, item.maxQuantity)}
                            disabled={isBusy || item.quantity >= item.maxQuantity}
                            className="w-7 h-7 flex items-center justify-center hover:bg-slate-100 dark:hover:bg-slate-700 rounded-r-lg disabled:opacity-40"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>

                        <span className="font-mono text-sm font-bold text-blue-600 dark:text-blue-400 tabular-nums">
                          {formatPrice(item.subtotal)}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Footer */}
        {isAuthenticated && items.length > 0 && (
          <div className="p-5 border-t border-slate-100 dark:border-slate-800 bg-white dark:bg-[#111520] space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm text-slate-500 dark:text-slate-400">Tạm tính</span>
              <span className="font-mono text-xl font-extrabold text-slate-900 dark:text-white tabular-nums">
                {formatPrice(totalPrice)}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <Link
                href="/cart"
                onClick={closeCartDrawer}
                className="btn-secondary text-sm py-3"
              >
                Xem giỏ hàng
              </Link>
              <Link
                href="/checkout"
                onClick={closeCartDrawer}
                className="btn-primary text-sm py-3"
              >
                Thanh toán
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}
