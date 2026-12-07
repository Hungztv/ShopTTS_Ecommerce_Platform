"use client";

import { useEffect, useState, useMemo } from "react";
import {
  ArrowLeftRight,
  Trash2,
  Loader2,
  ArrowLeft,
  Star,
  ShoppingBag,
  X,
  Trophy,
  Award,
} from "lucide-react";
import { useCompare } from "@/contexts/CompareContext";
import { useCart } from "@/contexts/CartContext";
import { useAuth } from "@/contexts/AuthContext";
import { toast } from "sonner";
import Link from "next/link";
import { formatPrice } from "@/lib/utils/product-mapper";

export default function ComparePage() {
  const { compare, isLoading, removeItem, clearAll, fetchCompare } = useCompare();
  const { addItem: addToCart, isInCart } = useCart();
  const { isAuthenticated } = useAuth();
  const [isClearing, setIsClearing] = useState(false);
  const [addingToCartIds, setAddingToCartIds] = useState<Set<number>>(new Set());

  useEffect(() => {
    if (isAuthenticated) fetchCompare();
  }, [isAuthenticated, fetchCompare]);

  const items = compare?.items ?? [];

  // Smart highlights: lowest price & highest rating
  const { bestPriceId, bestRatingId } = useMemo(() => {
    if (items.length < 2) return { bestPriceId: null, bestRatingId: null };
    let lowest = items[0];
    let highest = items[0];
    for (const item of items) {
      if (item.productPrice < lowest.productPrice) lowest = item;
      if (item.averageScore > highest.averageScore) highest = item;
    }
    return { bestPriceId: lowest.id, bestRatingId: highest.id };
  }, [items]);

  const handleClearAll = async () => {
    if (!confirm("Xóa tất cả sản phẩm so sánh?")) return;
    setIsClearing(true);
    const ok = await clearAll();
    if (ok) toast.success("Đã xóa tất cả");
    else toast.error("Không thể xóa");
    setIsClearing(false);
  };

  const handleAddToCart = async (productId: number) => {
    setAddingToCartIds((prev) => new Set(prev).add(productId));
    const ok = await addToCart(productId, 1);
    if (ok) toast.success("Đã thêm vào giỏ hàng!");
    else toast.error("Không thể thêm vào giỏ");
    setAddingToCartIds((prev) => {
      const n = new Set(prev);
      n.delete(productId);
      return n;
    });
  };

  if (!isAuthenticated) {
    return (
      <div className="min-h-[65vh] bg-[var(--bg-secondary)] flex items-center justify-center px-4">
        <div className="text-center max-w-sm">
          <div className="w-16 h-16 rounded-2xl bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 flex items-center justify-center mx-auto mb-5">
            <ArrowLeftRight className="w-8 h-8" />
          </div>
          <h2 className="font-display text-2xl font-extrabold text-slate-900 dark:text-white mb-2">
            Đăng nhập để so sánh sản phẩm
          </h2>
          <p className="text-sm text-slate-500 mb-6">
            Đối chiếu giá bán, đánh giá và thông số lên đến 5 sản phẩm cùng lúc.
          </p>
          <Link href="/login" className="btn-primary text-sm">
            Đăng nhập ngay
          </Link>
        </div>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="min-h-[65vh] bg-[var(--bg-secondary)] flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="min-h-[65vh] bg-[var(--bg-secondary)] flex items-center justify-center px-4">
        <div className="text-center max-w-sm">
          <div className="w-16 h-16 rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-400 flex items-center justify-center mx-auto mb-5">
            <ArrowLeftRight className="w-8 h-8" />
          </div>
          <h2 className="font-display text-2xl font-extrabold text-slate-900 dark:text-white mb-2">
            Chưa có sản phẩm so sánh
          </h2>
          <p className="text-sm text-slate-500 mb-6">
            Nhấn nút So sánh trên bất kỳ sản phẩm nào để đối chiếu trực quan tại đây.
          </p>
          <Link href="/products" className="btn-primary text-sm">
            <ShoppingBag className="w-4 h-4" />
            Khám phá sản phẩm
          </Link>
        </div>
      </div>
    );
  }

  const rows: {
    label: string;
    render: (item: (typeof items)[0]) => React.ReactNode;
  }[] = [
    {
      label: "Hình ảnh",
      render: (item) => (
        <div className="space-y-2">
          <div className="flex items-center justify-center gap-1.5 min-h-[22px]">
            {item.id === bestPriceId && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 text-[10px] font-bold">
                <Trophy className="w-3 h-3" />
                Giá tốt nhất
              </span>
            )}
            {item.id === bestRatingId && (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-50 dark:bg-amber-950/50 text-amber-600 dark:text-amber-400 text-[10px] font-bold">
                <Award className="w-3 h-3" />
                Điểm cao nhất
              </span>
            )}
          </div>
          <Link
            href={
              item.productSlug ? `/products/${item.productSlug}` : `/products/${item.productId}`
            }
            className="block"
          >
            <img
              src={item.productImage}
              alt={item.productName}
              className="w-full h-40 object-cover rounded-xl hover:scale-[1.03] transition-transform"
            />
          </Link>
        </div>
      ),
    },
    {
      label: "Sản phẩm",
      render: (item) => (
        <Link
          href={
            item.productSlug ? `/products/${item.productSlug}` : `/products/${item.productId}`
          }
          className="font-display font-bold text-slate-900 dark:text-white hover:text-blue-600 dark:hover:text-blue-400 transition-colors line-clamp-2 text-sm"
        >
          {item.productName}
        </Link>
      ),
    },
    {
      label: "Giá bán",
      render: (item) => (
        <div>
          <span className="font-mono text-lg font-extrabold text-blue-600 dark:text-blue-400 tabular-nums">
            {formatPrice(item.productPrice)}
          </span>
          {item.productCapitalPrice > item.productPrice && (
            <span className="block font-mono text-xs text-slate-400 line-through tabular-nums">
              {formatPrice(item.productCapitalPrice)}
            </span>
          )}
        </div>
      ),
    },
    {
      label: "Thương hiệu",
      render: (item) => (
        <span className="text-sm font-medium text-slate-700 dark:text-slate-300">
          {item.brandName}
        </span>
      ),
    },
    {
      label: "Danh mục",
      render: (item) => (
        <span className="px-2.5 py-1 rounded-lg bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 text-xs font-semibold">
          {item.categoryName}
        </span>
      ),
    },
    {
      label: "Đánh giá",
      render: (item) => (
        <div className="inline-flex items-center gap-1.5">
          <Star className="w-4 h-4 text-amber-400 fill-amber-400" />
          <span className="font-mono font-bold text-sm">{item.averageScore.toFixed(1)}</span>
          <span className="text-xs text-slate-400">({item.ratingCount})</span>
        </div>
      ),
    },
    {
      label: "Tình trạng",
      render: (item) => (
        <span
          className={`px-2.5 py-1 text-xs font-bold rounded-full ${
            item.isInStock
              ? "bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400"
              : "bg-rose-50 dark:bg-rose-950/40 text-rose-500"
          }`}
        >
          {item.isInStock ? "Còn hàng" : "Hết hàng"}
        </span>
      ),
    },
    {
      label: "Đã bán",
      render: (item) => (
        <span className="font-mono text-sm font-semibold text-slate-700 dark:text-slate-300 tabular-nums">
          {item.productSoldOut.toLocaleString()}
        </span>
      ),
    },
    {
      label: "Mô tả",
      render: (item) => (
        <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-4 leading-relaxed text-left">
          {item.productDescription || "—"}
        </p>
      ),
    },
  ];

  return (
    <div className="min-h-screen bg-[var(--bg-secondary)] py-8">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex items-center justify-between mb-6 gap-4">
          <div className="flex items-center gap-3">
            <Link
              href="/products"
              className="p-2.5 rounded-xl bg-white dark:bg-[#111520] border border-slate-200 dark:border-slate-800 hover:border-blue-500 transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
            </Link>
            <div>
              <h1 className="font-display text-2xl font-extrabold text-slate-900 dark:text-white">
                So sánh sản phẩm thông minh
              </h1>
              <p className="text-xs sm:text-sm text-slate-500">
                Đang đối chiếu{" "}
                <strong className="font-mono">
                  {items.length}/{compare?.maxItems ?? 5}
                </strong>{" "}
                sản phẩm
              </p>
            </div>
          </div>
          <button
            onClick={handleClearAll}
            disabled={isClearing}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-semibold text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/30 rounded-xl transition-colors cursor-pointer"
          >
            {isClearing ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Trash2 className="w-4 h-4" />
            )}
            Xóa tất cả
          </button>
        </div>

        <div className="card overflow-x-auto">
          <table className="w-full min-w-[640px]">
            <thead>
              <tr>
                <th className="text-left p-4 w-36 text-xs font-bold uppercase tracking-wider text-slate-400 border-b border-slate-100 dark:border-slate-800">
                  Tiêu chí
                </th>
                {items.map((item) => (
                  <th
                    key={item.id}
                    className="p-4 text-center border-b border-slate-100 dark:border-slate-800 relative"
                    style={{ minWidth: 210 }}
                  >
                    <button
                      onClick={() => removeItem(item.id)}
                      className="absolute top-3 right-3 w-7 h-7 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center hover:bg-rose-100 hover:text-rose-500 transition-colors cursor-pointer"
                      title="Xóa"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((row, idx) => (
                <tr
                  key={row.label}
                  className={
                    idx % 2 === 0 ? "bg-slate-50/50 dark:bg-slate-900/40" : ""
                  }
                >
                  <td className="p-4 text-xs font-bold uppercase tracking-wider text-slate-500 border-r border-slate-100 dark:border-slate-800">
                    {row.label}
                  </td>
                  {items.map((item) => (
                    <td
                      key={item.id}
                      className="p-4 text-center align-middle border-r last:border-r-0 border-slate-100 dark:border-slate-800"
                    >
                      {row.render(item)}
                    </td>
                  ))}
                </tr>
              ))}
              <tr className="border-t border-slate-200 dark:border-slate-800">
                <td className="p-4 text-xs font-bold uppercase tracking-wider text-slate-500 border-r border-slate-100 dark:border-slate-800">
                  Thao tác
                </td>
                {items.map((item) => {
                  const alreadyInCart = isInCart(item.productId);
                  return (
                    <td key={item.id} className="p-4 text-center">
                      <button
                        onClick={() => handleAddToCart(item.productId)}
                        disabled={
                          !item.isInStock ||
                          addingToCartIds.has(item.productId) ||
                          alreadyInCart
                        }
                        className={`w-full py-2.5 text-xs sm:text-sm font-semibold rounded-xl transition-all cursor-pointer ${
                          alreadyInCart
                            ? "bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800"
                            : !item.isInStock
                            ? "bg-slate-100 dark:bg-slate-800 text-slate-400 cursor-not-allowed"
                            : "btn-primary"
                        }`}
                      >
                        {addingToCartIds.has(item.productId) ? (
                          <Loader2 className="w-4 h-4 animate-spin mx-auto" />
                        ) : alreadyInCart ? (
                          "Đã trong giỏ"
                        ) : item.isInStock ? (
                          "Thêm vào giỏ"
                        ) : (
                          "Hết hàng"
                        )}
                      </button>
                    </td>
                  );
                })}
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
