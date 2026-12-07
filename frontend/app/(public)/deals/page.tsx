"use client";

import { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import { Tag, ArrowRight, Loader2 } from "lucide-react";
import { productsPublicService, type Product } from "@/lib/services/public-api";
import ProductCard from "@/components/ui/ProductCard";
import FlashSaleCountdown from "@/components/ui/FlashSaleCountdown";
import VoucherVault from "@/components/ui/VoucherVault";
import { mapProduct, calculateDiscount } from "@/lib/utils/product-mapper";

export default function DealsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [sortBy, setSortBy] = useState<"discount" | "price">("discount");

  useEffect(() => {
    const fetchDeals = async () => {
      setIsLoading(true);
      try {
        const data = await productsPublicService.getAll({ pageSize: 50 });
        const dealsProducts = data.items.filter(
          (p) => p.capitalPrice && p.capitalPrice > p.price
        );
        setProducts(dealsProducts.length > 0 ? dealsProducts : data.items.slice(0, 12));
      } catch (error) {
        console.error("Error fetching deals:", error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchDeals();
  }, []);

  const categories = useMemo(() => {
    const set = new Set<string>();
    products.forEach((p) => {
      if (p.categoryName) set.add(p.categoryName);
    });
    return Array.from(set);
  }, [products]);

  const filteredProducts = useMemo(() => {
    const list =
      selectedCategory === "all"
        ? [...products]
        : products.filter((p) => p.categoryName === selectedCategory);

    if (sortBy === "discount") {
      return list.sort(
        (a, b) =>
          calculateDiscount(b.capitalPrice || 0, b.price) -
          calculateDiscount(a.capitalPrice || 0, a.price)
      );
    }
    return list.sort((a, b) => a.price - b.price);
  }, [products, selectedCategory, sortBy]);

  const maxDiscount =
    products.length > 0
      ? Math.max(...products.map((p) => calculateDiscount(p.capitalPrice || 0, p.price)))
      : 0;

  return (
    <div className="min-h-screen bg-[var(--bg-secondary)]">
      {/* Architectural Dark Header */}
      <div className="bg-[#0E1116] text-white border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 py-12 sm:py-14 flex flex-col lg:flex-row lg:items-end justify-between gap-8">
          <div className="max-w-2xl space-y-2.5">
            <p className="font-mono text-[11px] font-bold uppercase tracking-[0.16em] text-red-500">
              LIVE FLASH DROP · SHOPTTS
            </p>
            <h1 className="font-display text-3xl sm:text-5xl font-extrabold tracking-[-0.03em]">
              Flash Sale hôm nay
            </h1>
            <p className="text-slate-400 text-sm sm:text-base">
              Giảm trực tiếp đến{" "}
              <strong className="font-mono text-white">
                {maxDiscount > 0 ? `${maxDiscount}%` : "50%"}
              </strong>{" "}
              cho các mẫu tuyển chọn. Số lượng cập nhật theo khung giờ.
            </p>
          </div>

          <div className="flex flex-col items-start lg:items-end gap-2 shrink-0">
            <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-slate-400">
              KẾT THÚC SAU
            </span>
            <FlashSaleCountdown dark />
          </div>
        </div>
      </div>

      <VoucherVault />

      <div className="max-w-7xl mx-auto px-4 pb-16 pt-2">
        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-20">
            <Loader2 className="w-8 h-8 text-[#0E1116] dark:text-white animate-spin mb-3" />
            <p className="text-sm text-[#868C98]">Đang tải danh sách ưu đãi...</p>
          </div>
        ) : products.length === 0 ? (
          <div className="text-center py-20 card">
            <Tag className="w-9 h-9 text-[#868C98] mx-auto mb-4" />
            <h2 className="font-display text-xl font-bold text-[#0E1116] dark:text-white mb-2">
              Chưa có ưu đãi Flash Sale
            </h2>
            <p className="text-sm text-[#525866] dark:text-[#9CA3AF] mb-6">
              Khám phá toàn bộ sản phẩm đang mở bán trên ShopTTS.
            </p>
            <Link href="/products" className="btn-primary text-sm">
              Xem tất cả sản phẩm
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        ) : (
          <>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
              <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
                <button
                  onClick={() => setSelectedCategory("all")}
                  className={`px-3.5 py-2 rounded-lg text-xs font-semibold shrink-0 transition-colors cursor-pointer ${
                    selectedCategory === "all"
                      ? "bg-[#0E1116] dark:bg-white text-white dark:text-[#0E1116]"
                      : "bg-[var(--bg-primary)] border border-[var(--border-color)] text-[#525866] dark:text-[#9CA3AF]"
                  }`}
                >
                  Tất cả ({products.length})
                </button>
                {categories.map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setSelectedCategory(cat)}
                    className={`px-3.5 py-2 rounded-lg text-xs font-semibold shrink-0 transition-colors cursor-pointer ${
                      selectedCategory === cat
                        ? "bg-[#0E1116] dark:bg-white text-white dark:text-[#0E1116]"
                        : "bg-[var(--bg-primary)] border border-[var(--border-color)] text-[#525866] dark:text-[#9CA3AF] hover:border-[#0E1116]"
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>

              <div className="inline-flex items-center p-1 rounded-lg bg-[var(--bg-primary)] border border-[var(--border-color)] text-xs font-semibold shrink-0 self-start">
                <button
                  onClick={() => setSortBy("discount")}
                  className={`px-3 py-1 rounded-md transition-colors cursor-pointer ${
                    sortBy === "discount"
                      ? "bg-[#0E1116] dark:bg-white text-white dark:text-[#0E1116]"
                      : "text-[#868C98]"
                  }`}
                >
                  Giảm sâu nhất
                </button>
                <button
                  onClick={() => setSortBy("price")}
                  className={`px-3 py-1 rounded-md transition-colors cursor-pointer ${
                    sortBy === "price"
                      ? "bg-[#0E1116] dark:bg-white text-white dark:text-[#0E1116]"
                      : "text-[#868C98]"
                  }`}
                >
                  Giá thấp nhất
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
              {filteredProducts.map((product) => (
                <ProductCard key={product.id} {...mapProduct(product)} showDealBar />
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
