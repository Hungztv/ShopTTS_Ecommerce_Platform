"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  X,
  Star,
  Store,
  Minus,
  Plus,
  ShieldCheck,
  Truck,
  RotateCcw,
  ArrowUpRight,
  Sparkles,
  Check,
  AlertCircle,
  CreditCard,
} from "lucide-react";
import { useStorefrontUI } from "@/contexts/StorefrontUIContext";
import { productsPublicService, type Product } from "@/lib/services/public-api";
import { formatPrice } from "@/lib/utils/product-mapper";
import AddToCartButton from "@/components/ui/AddToCartButton";
import WishlistButton from "@/components/ui/WishlistButton";
import CompareButton from "@/components/ui/CompareButton";

export default function QuickViewModal() {
  const { quickViewProduct, closeQuickView } = useStorefrontUI();
  const [fullProduct, setFullProduct] = useState<Product | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [zoomOrigin, setZoomOrigin] = useState({ x: 50, y: 50, active: false });

  useEffect(() => {
    if (!quickViewProduct) {
      setFullProduct(null);
      setQuantity(1);
      return;
    }

    document.body.style.overflow = "hidden";
    let isMounted = true;

    productsPublicService
      .getById(quickViewProduct.id)
      .then((data) => {
        if (isMounted && data) setFullProduct(data);
      })
      .catch(() => {});

    return () => {
      isMounted = false;
      document.body.style.overflow = "";
    };
  }, [quickViewProduct]);

  if (!quickViewProduct) return null;

  const productUrl = quickViewProduct.slug
    ? `/products/${quickViewProduct.slug}`
    : `/products/${quickViewProduct.id}`;

  const price = fullProduct?.price ?? quickViewProduct.price;
  const originalPrice =
    fullProduct?.capitalPrice && fullProduct.capitalPrice > price
      ? fullProduct.capitalPrice
      : quickViewProduct.originalPrice;
  const discount =
    originalPrice && originalPrice > price
      ? Math.round(((originalPrice - price) / originalPrice) * 100)
      : 0;
  const stock = fullProduct?.quantity ?? 99;
  const monthlyInstallment = Math.ceil(price / 6);

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center p-4 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label={`Xem nhanh ${quickViewProduct.name}`}
    >
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-slate-950/65 backdrop-blur-sm transition-opacity"
        onClick={closeQuickView}
      />

      {/* Modal Panel */}
      <div className="relative z-10 w-full max-w-4xl max-h-[90vh] overflow-y-auto rounded-3xl bg-white dark:bg-[#111520] border border-slate-200/80 dark:border-slate-800 shadow-2xl animate-scale-in">
        {/* Close */}
        <button
          onClick={closeQuickView}
          className="absolute top-4 right-4 z-20 w-9 h-9 rounded-full bg-white/90 dark:bg-slate-800/90 border border-slate-200 dark:border-slate-700 flex items-center justify-center text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 transition-colors shadow-sm"
          aria-label="Đóng xem nhanh"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="grid md:grid-cols-2">
          {/* Left: Interactive Zoomable Image */}
          <div
            className="relative bg-slate-100/80 dark:bg-slate-900/80 aspect-square md:aspect-auto md:min-h-[460px] overflow-hidden cursor-zoom-in"
            onMouseMove={(e) => {
              const rect = e.currentTarget.getBoundingClientRect();
              const x = ((e.clientX - rect.left) / rect.width) * 100;
              const y = ((e.clientY - rect.top) / rect.height) * 100;
              setZoomOrigin({ x, y, active: true });
            }}
            onMouseLeave={() => setZoomOrigin((z) => ({ ...z, active: false }))}
          >
            <img
              src={fullProduct?.image || quickViewProduct.image}
              alt={quickViewProduct.name}
              className="w-full h-full object-cover transition-transform duration-300 ease-out"
              style={{
                transformOrigin: `${zoomOrigin.x}% ${zoomOrigin.y}%`,
                transform: zoomOrigin.active ? "scale(1.65)" : "scale(1)",
              }}
            />

            {/* Badges */}
            <div className="absolute top-4 left-4 flex flex-col gap-2">
              {discount > 0 && (
                <span className="badge badge-sale text-xs px-3 py-1">
                  -{discount}%
                </span>
              )}
              {quickViewProduct.customBadge && (
                <span className="badge bg-blue-600 text-white text-xs px-3 py-1">
                  <Sparkles className="w-3 h-3" />
                  {quickViewProduct.customBadge}
                </span>
              )}
            </div>

            <div className="absolute bottom-3 left-3 px-2.5 py-1 rounded-full bg-slate-950/60 backdrop-blur-md text-[11px] text-white/90 font-medium pointer-events-none">
              Di chuột để phóng to ảnh
            </div>
          </div>

          {/* Right: Info & Quick Buy */}
          <div className="p-6 sm:p-7 flex flex-col justify-between gap-5">
            <div className="space-y-4">
              {/* Category + Brand + Shop */}
              <div className="flex flex-wrap items-center gap-2 pr-8">
                {quickViewProduct.category && (
                  <span className="px-2.5 py-1 rounded-lg bg-blue-50 dark:bg-blue-950/50 text-blue-700 dark:text-blue-300 text-xs font-semibold">
                    {quickViewProduct.category}
                  </span>
                )}
                {fullProduct?.brandName && (
                  <span className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 text-xs font-medium">
                    {fullProduct.brandName}
                  </span>
                )}
                {(fullProduct?.shopName || quickViewProduct.shopName) && (
                  <Link
                    href={`/shops/${fullProduct?.shopSlug || quickViewProduct.shopSlug || ""}`}
                    onClick={closeQuickView}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 text-xs font-medium hover:underline"
                  >
                    <Store className="w-3 h-3" />
                    {fullProduct?.shopName || quickViewProduct.shopName}
                  </Link>
                )}
              </div>

              {/* Title */}
              <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white leading-snug">
                {quickViewProduct.name}
              </h2>

              {/* Rating & Stock */}
              <div className="flex items-center gap-3 flex-wrap text-sm">
                <div className="flex items-center gap-1">
                  <Star className="w-4 h-4 text-amber-400 fill-amber-400" />
                  <span className="font-bold text-slate-800 dark:text-white tabular-nums">
                    {(fullProduct?.averageRating ?? quickViewProduct.rating).toFixed(1)}
                  </span>
                  <span className="text-slate-400">
                    ({fullProduct?.totalReviews ?? quickViewProduct.reviews} đánh giá)
                  </span>
                </div>
                <span className="text-slate-300 dark:text-slate-700">•</span>
                {stock > 0 ? (
                  <span className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400 font-medium text-xs">
                    <Check className="w-3.5 h-3.5" />
                    {fullProduct ? `Còn ${stock} sản phẩm` : "Còn hàng"}
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 text-rose-500 font-medium text-xs">
                    <AlertCircle className="w-3.5 h-3.5" />
                    Hết hàng
                  </span>
                )}
              </div>

              {/* Price Box */}
              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900/70 border border-slate-200/70 dark:border-slate-800 space-y-2">
                <div className="flex items-baseline gap-2.5 flex-wrap">
                  <span className="font-mono text-2xl sm:text-3xl font-extrabold text-blue-600 dark:text-blue-400 tabular-nums">
                    {formatPrice(price)}
                  </span>
                  {originalPrice && originalPrice > price && (
                    <span className="font-mono text-sm text-slate-400 line-through tabular-nums">
                      {formatPrice(originalPrice)}
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                  <CreditCard className="w-3.5 h-3.5 text-blue-500" />
                  <span>
                    Trả góp 0% chỉ từ{" "}
                    <strong className="font-mono text-slate-800 dark:text-slate-200">
                      {formatPrice(monthlyInstallment)}/tháng
                    </strong>{" "}
                    (6 kỳ)
                  </span>
                </div>
              </div>

              {/* Description excerpt */}
              {fullProduct?.description && (
                <p className="text-sm text-slate-600 dark:text-slate-400 line-clamp-3 leading-relaxed">
                  {fullProduct.description}
                </p>
              )}

              {/* Quantity & Actions */}
              <div className="space-y-3 pt-1">
                <div className="flex items-center gap-3">
                  <span className="text-sm font-medium text-slate-600 dark:text-slate-400">
                    Số lượng
                  </span>
                  <div className="inline-flex items-center rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60">
                    <button
                      onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                      className="w-9 h-9 flex items-center justify-center hover:bg-slate-200/60 dark:hover:bg-slate-700 rounded-l-xl transition-colors"
                      aria-label="Giảm số lượng"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="w-11 text-center font-mono font-bold text-sm tabular-nums">
                      {quantity}
                    </span>
                    <button
                      onClick={() => setQuantity((q) => Math.min(stock || 99, q + 1))}
                      className="w-9 h-9 flex items-center justify-center hover:bg-slate-200/60 dark:hover:bg-slate-700 rounded-r-xl transition-colors"
                      aria-label="Tăng số lượng"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <div className="flex-1">
                    <AddToCartButton
                      productId={quickViewProduct.id}
                      quantity={quantity}
                      variant="button"
                    />
                  </div>
                  <WishlistButton productId={quickViewProduct.id} variant="icon" />
                  <CompareButton productId={quickViewProduct.id} variant="icon" />
                </div>
              </div>
            </div>

            {/* Footer assurances + Full link */}
            <div className="pt-4 border-t border-slate-100 dark:border-slate-800 space-y-3">
              <div className="grid grid-cols-3 gap-2 text-[11px] text-slate-500 dark:text-slate-400">
                <div className="flex items-center gap-1.5">
                  <Truck className="w-3.5 h-3.5 text-blue-500 shrink-0" />
                  <span>Freeship &gt;500k</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                  <span>Chính hãng 100%</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <RotateCcw className="w-3.5 h-3.5 text-amber-500 shrink-0" />
                  <span>Đổi trả 30 ngày</span>
                </div>
              </div>

              <Link
                href={productUrl}
                onClick={closeQuickView}
                className="w-full flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-sm font-semibold text-blue-600 dark:text-blue-400 bg-blue-50/70 dark:bg-blue-950/30 hover:bg-blue-100 dark:hover:bg-blue-950/50 transition-colors"
              >
                Xem chi tiết & đánh giá đầy đủ
                <ArrowUpRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
