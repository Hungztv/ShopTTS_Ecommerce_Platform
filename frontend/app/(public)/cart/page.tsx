"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ShoppingBag,
  Trash2,
  Minus,
  Plus,
  ArrowLeft,
  PackageX,
  Loader2,
  Truck,
  Sparkles,
  ArrowRight,
  ShieldCheck,
} from "lucide-react";
import { useCart } from "@/contexts/CartContext";
import { useAuth } from "@/contexts/AuthContext";
import { formatPrice } from "@/lib/utils/product-mapper";
import { toast } from "sonner";

const FREE_SHIPPING_THRESHOLD = 500000;

export default function CartPage() {
  const { cart, isLoading, fetchCart, updateItem, removeItem, clearAll } = useCart();
  const { isAuthenticated } = useAuth();
  const [updatingIds, setUpdatingIds] = useState<Set<number>>(new Set());
  const [removingIds, setRemovingIds] = useState<Set<number>>(new Set());
  const [isClearing, setIsClearing] = useState(false);

  useEffect(() => {
    if (isAuthenticated) {
      fetchCart();
    }
  }, [isAuthenticated, fetchCart]);

  const handleUpdateQuantity = async (
    cartId: number,
    newQuantity: number,
    maxQuantity: number
  ) => {
    if (newQuantity < 1 || newQuantity > maxQuantity) return;

    setUpdatingIds((prev) => new Set(prev).add(cartId));
    const success = await updateItem(cartId, newQuantity);
    setUpdatingIds((prev) => {
      const next = new Set(prev);
      next.delete(cartId);
      return next;
    });

    if (success) toast.success("Đã cập nhật số lượng");
    else toast.error("Không thể cập nhật số lượng");
  };

  const handleRemoveItem = async (cartId: number, productName: string) => {
    setRemovingIds((prev) => new Set(prev).add(cartId));
    const success = await removeItem(cartId);
    setRemovingIds((prev) => {
      const next = new Set(prev);
      next.delete(cartId);
      return next;
    });

    if (success) toast.success(`Đã xoá "${productName}" khỏi giỏ hàng`);
    else toast.error("Không thể xoá sản phẩm");
  };

  const handleClearCart = async () => {
    if (!confirm("Bạn có chắc muốn xoá toàn bộ giỏ hàng?")) return;
    setIsClearing(true);
    const success = await clearAll();
    setIsClearing(false);
    if (success) toast.success("Đã xoá toàn bộ giỏ hàng");
    else toast.error("Không thể xoá giỏ hàng");
  };

  if (!isAuthenticated) {
    return (
      <div className="min-h-[65vh] flex flex-col items-center justify-center px-4 bg-[var(--bg-secondary)]">
        <div className="w-16 h-16 rounded-2xl bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 flex items-center justify-center mb-5">
          <ShoppingBag className="w-8 h-8" />
        </div>
        <h2 className="font-display text-2xl font-extrabold text-slate-900 dark:text-white mb-2">
          Đăng nhập để xem giỏ hàng
        </h2>
        <p className="text-sm text-slate-500 dark:text-slate-400 mb-6 text-center max-w-sm">
          Đăng nhập tài khoản ShopTTS để đồng bộ giỏ hàng và áp dụng mã giảm giá.
        </p>
        <Link href="/login?redirect=/cart" className="btn-primary text-sm">
          Đăng nhập ngay
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    );
  }

  if (isLoading && !cart) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="h-8 skeleton w-48 mb-6" />
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-28 skeleton rounded-2xl" />
            ))}
          </div>
          <div className="h-64 skeleton rounded-2xl" />
        </div>
      </div>
    );
  }

  if (!cart || cart.items.length === 0) {
    return (
      <div className="min-h-[65vh] flex flex-col items-center justify-center px-4 bg-[var(--bg-secondary)]">
        <div className="w-20 h-20 rounded-2xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center mb-5">
          <PackageX className="w-10 h-10 text-slate-400" />
        </div>
        <h2 className="font-display text-2xl font-extrabold text-slate-900 dark:text-white mb-2">
          Giỏ hàng của bạn đang trống
        </h2>
        <p className="text-sm text-slate-500 dark:text-slate-400 mb-6 text-center max-w-md">
          Hãy khám phá hàng ngàn sản phẩm công nghệ và săn ưu đãi Flash Sale ngay hôm nay.
        </p>
        <Link href="/products" className="btn-primary text-sm">
          <ShoppingBag className="w-4 h-4" />
          Khám phá sản phẩm
        </Link>
      </div>
    );
  }

  const remainingForFreeShip = Math.max(0, FREE_SHIPPING_THRESHOLD - cart.totalPrice);
  const freeShipPercent = Math.min(
    100,
    Math.round((cart.totalPrice / FREE_SHIPPING_THRESHOLD) * 100)
  );

  return (
    <div className="min-h-screen bg-[var(--bg-secondary)] py-8">
      <div className="max-w-7xl mx-auto px-4">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-6">
          <div>
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
              Giỏ hàng của bạn
            </h1>
            <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">
              {cart.totalItems} sản phẩm đã chọn
            </p>
          </div>
          <button
            onClick={handleClearCart}
            disabled={isClearing}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-semibold text-rose-500 border border-rose-200 dark:border-rose-900 hover:bg-rose-50 dark:hover:bg-rose-950/30 rounded-xl transition-colors disabled:opacity-50 self-start cursor-pointer"
          >
            {isClearing ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Trash2 className="w-4 h-4" />
            )}
            Xoá tất cả
          </button>
        </div>

        {/* Free Shipping Banner */}
        <div className="card p-4 sm:p-5 mb-6">
          <div className="flex items-center justify-between text-xs sm:text-sm mb-2">
            {remainingForFreeShip > 0 ? (
              <span className="text-slate-700 dark:text-slate-200 flex items-center gap-2">
                <Truck className="w-4 h-4 text-blue-600 dark:text-blue-400 shrink-0" />
                Mua thêm{" "}
                <strong className="font-mono text-blue-600 dark:text-blue-400">
                  {formatPrice(remainingForFreeShip)}
                </strong>{" "}
                để mở khóa Miễn phí vận chuyển
              </span>
            ) : (
              <span className="text-emerald-600 dark:text-emerald-400 font-semibold flex items-center gap-2">
                <Sparkles className="w-4 h-4 shrink-0" />
                Đơn hàng của bạn đã đủ điều kiện Miễn phí vận chuyển toàn quốc!
              </span>
            )}
            <span className="font-mono font-bold text-slate-500">{freeShipPercent}%</span>
          </div>
          <div className="h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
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

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-8">
          {/* Items */}
          <div className="lg:col-span-2 space-y-3">
            {cart.items.map((item) => {
              const isUpdating = updatingIds.has(item.id);
              const isRemoving = removingIds.has(item.id);

              return (
                <div
                  key={item.id}
                  className={`card flex gap-4 p-4 transition-all ${
                    isRemoving ? "opacity-50 scale-[0.98]" : ""
                  }`}
                >
                  <Link
                    href={`/products/${item.productSlug || item.productId}`}
                    className="shrink-0"
                  >
                    <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-xl overflow-hidden bg-slate-100 dark:bg-slate-800">
                      <img
                        src={item.productImage}
                        alt={item.productName}
                        className="w-full h-full object-cover hover:scale-105 transition-transform"
                      />
                    </div>
                  </Link>

                  <div className="flex-1 min-w-0 flex flex-col justify-between">
                    <div>
                      <Link href={`/products/${item.productSlug || item.productId}`}>
                        <h3 className="font-display font-bold text-slate-900 dark:text-white text-sm sm:text-base line-clamp-2 hover:text-blue-600 dark:hover:text-blue-400 transition-colors">
                          {item.productName}
                        </h3>
                      </Link>
                      <p className="font-mono text-xs sm:text-sm text-blue-600 dark:text-blue-400 font-semibold mt-1 tabular-nums">
                        {formatPrice(item.price)}
                      </p>
                    </div>

                    <div className="flex items-center justify-between mt-3 flex-wrap gap-2">
                      <div className="inline-flex items-center rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900">
                        <button
                          onClick={() =>
                            handleUpdateQuantity(item.id, item.quantity - 1, item.maxQuantity)
                          }
                          disabled={isUpdating || item.quantity <= 1}
                          className="w-8 h-8 flex items-center justify-center hover:bg-slate-200/70 dark:hover:bg-slate-800 rounded-l-xl disabled:opacity-40 cursor-pointer"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="w-10 text-center font-mono text-sm font-bold tabular-nums">
                          {isUpdating ? (
                            <Loader2 className="w-3.5 h-3.5 animate-spin mx-auto" />
                          ) : (
                            item.quantity
                          )}
                        </span>
                        <button
                          onClick={() =>
                            handleUpdateQuantity(item.id, item.quantity + 1, item.maxQuantity)
                          }
                          disabled={isUpdating || item.quantity >= item.maxQuantity}
                          className="w-8 h-8 flex items-center justify-center hover:bg-slate-200/70 dark:hover:bg-slate-800 rounded-r-xl disabled:opacity-40 cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <div className="flex items-center gap-3">
                        <span className="font-mono font-extrabold text-slate-900 dark:text-white text-sm sm:text-base tabular-nums">
                          {formatPrice(item.subtotal)}
                        </span>
                        <button
                          onClick={() => handleRemoveItem(item.id, item.productName)}
                          disabled={isRemoving}
                          className="p-2 text-slate-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/30 rounded-xl transition-colors cursor-pointer"
                          title="Xoá sản phẩm"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Summary */}
          <div className="lg:col-span-1">
            <div className="card p-6 sticky top-28 space-y-5">
              <h2 className="font-display text-lg font-extrabold text-slate-900 dark:text-white">
                Tóm tắt đơn hàng
              </h2>

              <div className="space-y-3 text-sm">
                <div className="flex justify-between text-slate-600 dark:text-slate-400">
                  <span>Tạm tính ({cart.totalItems} sản phẩm)</span>
                  <span className="font-mono font-semibold text-slate-800 dark:text-slate-200 tabular-nums">
                    {formatPrice(cart.totalPrice)}
                  </span>
                </div>
                <div className="flex justify-between text-slate-600 dark:text-slate-400">
                  <span>Phí vận chuyển</span>
                  <span className="text-emerald-600 dark:text-emerald-400 font-semibold">
                    {remainingForFreeShip === 0 ? "Miễn phí" : "Tính khi thanh toán"}
                  </span>
                </div>
                <div className="border-t border-slate-100 dark:border-slate-800 pt-3 flex justify-between items-baseline">
                  <span className="font-bold text-slate-900 dark:text-white text-base">
                    Tổng cộng
                  </span>
                  <span className="font-mono text-2xl font-extrabold text-blue-600 dark:text-blue-400 tabular-nums">
                    {formatPrice(cart.totalPrice)}
                  </span>
                </div>
              </div>

              <div className="space-y-2.5">
                <Link href="/checkout" className="btn-primary w-full text-sm py-3.5">
                  <ShoppingBag className="w-4 h-4" />
                  Tiến hành thanh toán
                </Link>
                <Link href="/products" className="btn-secondary w-full text-sm py-3">
                  <ArrowLeft className="w-4 h-4" />
                  Tiếp tục mua sắm
                </Link>
              </div>

              <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center gap-2 text-xs text-slate-400">
                <ShieldCheck className="w-4 h-4 text-emerald-500 shrink-0" />
                <span>Bảo vệ người mua 100% · Hỗ trợ nhập mã voucher ở bước tiếp theo</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
