"use client";

import Link from "next/link";
import { Star, Store, Eye } from "lucide-react";
import AddToCartButton from "@/components/ui/AddToCartButton";
import WishlistButton from "@/components/ui/WishlistButton";
import CompareButton from "@/components/ui/CompareButton";
import Tilt3D from "@/components/ui/Tilt3D";
import { formatPrice } from "@/lib/utils/product-mapper";
import { useStorefrontUI } from "@/contexts/StorefrontUIContext";

interface ProductCardProps {
  id: number;
  name: string;
  slug?: string;
  image: string;
  price: number;
  originalPrice?: number;
  rating: number;
  reviews: number;
  badge?: "sale" | "new" | "hot";
  customBadge?: string;
  category: string;
  shopName?: string;
  shopSlug?: string;
  layout?: "grid" | "list";
  showDealBar?: boolean;
}

export default function ProductCard({
  id,
  name,
  slug,
  image,
  price,
  originalPrice,
  rating,
  reviews,
  badge,
  customBadge,
  category,
  shopName,
  shopSlug,
  layout = "grid",
  showDealBar = false,
}: ProductCardProps) {
  const { openQuickView } = useStorefrontUI();
  const productUrl = slug ? `/products/${slug}` : `/products/${id}`;

  const discount =
    originalPrice && originalPrice > price
      ? Math.round(((originalPrice - price) / originalPrice) * 100)
      : 0;

  const claimedPct = showDealBar ? 45 + ((id * 17) % 45) : 0;

  const handleQuickView = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    openQuickView({
      id,
      name,
      slug,
      image,
      price,
      originalPrice,
      rating,
      reviews,
      badge,
      customBadge,
      category,
      shopName,
      shopSlug,
    });
  };

  if (layout === "list") {
    return (
      <div className="card group flex flex-col sm:flex-row gap-4 p-4">
        <div className="relative w-full sm:w-48 h-48 rounded-xl overflow-hidden bg-[var(--bg-secondary)] shrink-0">
          <Link href={productUrl} className="block w-full h-full">
            <img
              src={image}
              alt={name}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              loading="lazy"
            />
          </Link>
          {(customBadge || badge) && (
            <div className="absolute top-2.5 left-2.5">
              <span
                className={`badge ${
                  customBadge
                    ? "bg-[#0E1116] text-white"
                    : badge === "sale"
                    ? "badge-sale"
                    : badge === "new"
                    ? "badge-new"
                    : "badge-hot"
                }`}
              >
                {customBadge
                  ? customBadge
                  : badge === "sale"
                  ? `-${discount}%`
                  : badge === "new"
                  ? "MỚI"
                  : "HOT"}
              </span>
            </div>
          )}
        </div>

        <div className="flex-1 min-w-0 flex flex-col justify-between gap-3">
          <div>
            <div className="flex items-center gap-2.5 flex-wrap mb-1.5">
              {category && (
                <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-[#868C98]">
                  {category}
                </span>
              )}
              {shopName && (
                <Link
                  href={`/shops/${shopSlug || ""}`}
                  className="inline-flex items-center gap-1 text-xs text-[#525866] dark:text-[#9CA3AF] hover:text-blue-700 transition-colors"
                >
                  <Store className="w-3 h-3" />
                  {shopName}
                </Link>
              )}
            </div>

            <Link href={productUrl}>
              <h3 className="font-display font-bold text-base sm:text-lg text-[#0E1116] dark:text-white group-hover:text-blue-700 dark:group-hover:text-blue-400 transition-colors line-clamp-2">
                {name}
              </h3>
            </Link>

            <div className="flex items-center gap-1.5 mt-2 text-xs text-[#525866] dark:text-[#9CA3AF]">
              <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
              <span className="font-mono font-bold text-[#0E1116] dark:text-white tabular-nums">
                {rating > 0 ? rating.toFixed(1) : "5.0"}
              </span>
              <span className="text-[#868C98]">({reviews.toLocaleString()})</span>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[var(--border-color)]">
            <div className="flex items-baseline gap-2.5">
              <span className="font-mono text-xl font-bold text-[#0E1116] dark:text-white tabular-nums">
                {formatPrice(price)}
              </span>
              {originalPrice && originalPrice > price && (
                <span className="font-mono text-xs text-[#868C98] line-through tabular-nums">
                  {formatPrice(originalPrice)}
                </span>
              )}
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={handleQuickView}
                className="btn-secondary !py-2 !px-3 text-xs"
              >
                <Eye className="w-3.5 h-3.5" />
                Xem nhanh
              </button>
              <CompareButton productId={id} variant="icon" className="!w-9 !h-9" />
              <WishlistButton productId={id} variant="icon" className="!w-9 !h-9" />
              <div className="w-36">
                <AddToCartButton productId={id} variant="button" className="!py-2 !text-xs" />
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <Tilt3D maxTilt={5} scale={1.012} glareOpacity={0.12} className="h-full rounded-2xl">
      <article className="card group relative flex flex-col h-full">
        {/* Top Left Minimal Badge */}
        {(customBadge || badge) && (
          <div className="absolute top-3 left-3 z-10 pointer-events-none">
            <span
              className={`badge ${
                customBadge
                  ? "bg-[#0E1116] dark:bg-white text-white dark:text-[#0E1116]"
                  : badge === "sale"
                  ? "badge-sale"
                  : badge === "new"
                  ? "badge-new"
                  : "badge-hot"
              }`}
            >
              {customBadge
                ? customBadge
                : badge === "sale"
                ? `-${discount}%`
                : badge === "new"
                ? "MỚI"
                : "HOT"}
            </span>
          </div>
        )}

        {/* Top Right Wishlist */}
        <WishlistButton
          productId={id}
          variant="icon"
          className="absolute top-3 right-3 z-10 !w-8 !h-8"
        />

        {/* Gallery Image Frame */}
        <div className="relative aspect-[4/3] sm:aspect-square overflow-hidden bg-[var(--bg-secondary)]">
          <Link href={productUrl} className="block w-full h-full">
            <img
              src={image}
              alt={name}
              loading="lazy"
              className="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
            />
          </Link>

          {/* Subtle Hover Dock */}
          <div className="absolute inset-x-2.5 bottom-2.5 z-10 flex items-center gap-1.5 opacity-0 translate-y-1.5 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-200">
            <button
              onClick={handleQuickView}
              className="flex-1 h-8 px-2.5 rounded-lg bg-[#0E1116]/90 dark:bg-white/95 text-white dark:text-[#0E1116] backdrop-blur-md text-[11px] font-semibold hover:bg-blue-700 hover:text-white transition-colors inline-flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Eye className="w-3.5 h-3.5" />
              Xem nhanh
            </button>
            <CompareButton productId={id} variant="icon" className="!w-8 !h-8 !rounded-lg" />
          </div>
        </div>

        {/* Content */}
        <div className="p-3.5 sm:p-4 flex flex-col flex-1 justify-between gap-3">
          <div>
            <div className="flex items-center justify-between gap-2 mb-1">
              <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-[#868C98] truncate">
                {category || "SHOPTTS"}
              </span>
              {shopName && (
                <Link
                  href={`/shops/${shopSlug || ""}`}
                  onClick={(e) => e.stopPropagation()}
                  className="inline-flex items-center gap-1 text-[11px] text-[#868C98] hover:text-[#0E1116] dark:hover:text-white transition-colors truncate max-w-[100px]"
                  title={shopName}
                >
                  <Store className="w-3 h-3 shrink-0" />
                  <span className="truncate">{shopName}</span>
                </Link>
              )}
            </div>

            <Link href={productUrl}>
              <h3 className="font-display font-bold text-sm text-[#0E1116] dark:text-white line-clamp-2 group-hover:text-blue-700 dark:group-hover:text-blue-400 transition-colors leading-snug min-h-[2.45rem]">
                {name}
              </h3>
            </Link>

            <div className="flex items-center gap-1.5 mt-1.5">
              <Star className="w-3 h-3 text-amber-500 fill-amber-500 shrink-0" />
              <span className="font-mono text-[11px] font-bold text-[#0E1116] dark:text-slate-200 tabular-nums">
                {rating > 0 ? rating.toFixed(1) : "5.0"}
              </span>
              <span className="font-mono text-[10px] text-[#868C98] tabular-nums">
                ({reviews.toLocaleString()})
              </span>
            </div>
          </div>

          <div className="space-y-2.5 pt-1">
            <div className="flex items-baseline gap-2 flex-wrap">
              <span className="font-mono text-base font-bold text-[#0E1116] dark:text-white tabular-nums">
                {formatPrice(price)}
              </span>
              {originalPrice && originalPrice > price && (
                <span className="font-mono text-[11px] text-[#868C98] line-through tabular-nums">
                  {formatPrice(originalPrice)}
                </span>
              )}
            </div>

            {showDealBar && (
              <div className="space-y-1">
                <div className="h-1 w-full rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
                  <div
                    className="h-full bg-red-600"
                    style={{ width: `${claimedPct}%` }}
                  />
                </div>
                <p className="font-mono text-[10px] text-[#868C98] flex justify-between">
                  <span>ĐÃ BÁN</span>
                  <span className="text-red-600 dark:text-red-400 font-bold">
                    {claimedPct}%
                  </span>
                </p>
              </div>
            )}

            <AddToCartButton
              productId={id}
              variant="button"
              className="!py-2 !text-xs !rounded-lg"
            />
          </div>
        </div>
      </article>
    </Tilt3D>
  );
}
