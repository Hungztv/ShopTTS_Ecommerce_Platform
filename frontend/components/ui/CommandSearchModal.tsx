"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import {
  Search,
  X,
  Clock,
  TrendingUp,
  Store,
  ArrowRight,
  Sparkles,
  Flame,
  ArrowLeftRight,
  ShoppingCart,
  Sun,
  Moon,
  Loader2,
  Eye,
  CornerDownLeft,
} from "lucide-react";
import { useStorefrontUI } from "@/contexts/StorefrontUIContext";
import { useTheme } from "@/components/theme-provider";
import {
  productsPublicService,
  shopsPublicService,
  type Product,
  type ShopPublic,
} from "@/lib/services/public-api";
import { formatPrice, mapProduct } from "@/lib/utils/product-mapper";
import { trackSearch } from "@/lib/services/behavior-service";

const RECENT_KEY = "shoptts_recent_searches";
const TRENDING_TAGS = [
  "iPhone",
  "Laptop",
  "Tai nghe",
  "Đồng hồ thông minh",
  "Bàn phím cơ",
  "Sạc dự phòng",
];

export default function CommandSearchModal() {
  const router = useRouter();
  const {
    isCommandSearchOpen,
    closeCommandSearch,
    openQuickView,
    openCartDrawer,
    openChatbot,
  } = useStorefrontUI();
  const { resolvedTheme, setTheme } = useTheme();

  const [query, setQuery] = useState("");
  const [recentSearches, setRecentSearches] = useState<string[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [shops, setShops] = useState<ShopPublic[]>([]);
  const [loading, setLoading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  // Load recent searches & focus input
  useEffect(() => {
    if (isCommandSearchOpen) {
      document.body.style.overflow = "hidden";
      setTimeout(() => inputRef.current?.focus(), 60);
      try {
        const stored = localStorage.getItem(RECENT_KEY);
        if (stored) setRecentSearches(JSON.parse(stored));
      } catch {}
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [isCommandSearchOpen]);

  // Debounced live API search
  useEffect(() => {
    if (!isCommandSearchOpen) return;
    const trimmed = query.trim();
    if (!trimmed) {
      setProducts([]);
      setShops([]);
      setLoading(false);
      return;
    }

    let cancelled = false;
    setLoading(true);
    const timer = setTimeout(async () => {
      try {
        const [prodRes, shopRes] = await Promise.all([
          productsPublicService.getAll({ search: trimmed, pageSize: 5 }),
          shopsPublicService.getAll(trimmed),
        ]);
        if (!cancelled) {
          setProducts(prodRes.items || []);
          setShops((shopRes || []).slice(0, 3));
        }
      } catch {
        if (!cancelled) {
          setProducts([]);
          setShops([]);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }, 240);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [query, isCommandSearchOpen]);

  const saveRecent = (term: string) => {
    const clean = term.trim();
    if (!clean) return;
    const next = [clean, ...recentSearches.filter((r) => r !== clean)].slice(0, 5);
    setRecentSearches(next);
    try {
      localStorage.setItem(RECENT_KEY, JSON.stringify(next));
    } catch {}
  };

  const clearRecent = () => {
    setRecentSearches([]);
    try {
      localStorage.removeItem(RECENT_KEY);
    } catch {}
  };

  const submitSearch = (term: string) => {
    const clean = term.trim();
    if (!clean) return;
    saveRecent(clean);
    trackSearch(clean, "command_palette");
    closeCommandSearch();
    setQuery("");
    router.push(`/products?search=${encodeURIComponent(clean)}`);
  };

  if (!isCommandSearchOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[75] flex items-start justify-center pt-[8vh] sm:pt-[12vh] px-4"
      role="dialog"
      aria-modal="true"
      aria-label="Tìm kiếm thông minh"
    >
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-slate-950/60 backdrop-blur-sm"
        onClick={closeCommandSearch}
      />

      {/* Palette Box */}
      <div className="relative z-10 w-full max-w-2xl rounded-3xl bg-white dark:bg-[#111520] border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden animate-scale-in">
        {/* Search Input Row */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            submitSearch(query);
          }}
          className="flex items-center gap-3 px-5 py-4 border-b border-slate-100 dark:border-slate-800"
        >
          {loading ? (
            <Loader2 className="w-5 h-5 text-blue-600 animate-spin shrink-0" />
          ) : (
            <Search className="w-5 h-5 text-blue-600 dark:text-blue-400 shrink-0" />
          )}
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Tìm sản phẩm, thương hiệu, cửa hàng hoặc lệnh nhanh..."
            className="flex-1 bg-transparent text-slate-900 dark:text-white placeholder:text-slate-400 text-base outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              aria-label="Xoá từ khoá"
            >
              <X className="w-4 h-4" />
            </button>
          )}
          <kbd className="hidden sm:inline-flex items-center px-2 py-1 text-[11px] font-mono text-slate-400 bg-slate-100 dark:bg-slate-800 rounded-md border border-slate-200 dark:border-slate-700">
            ESC
          </kbd>
        </form>

        {/* Results / Discovery Body */}
        <div className="max-h-[65vh] overflow-y-auto p-4 sm:p-5 space-y-5">
          {/* Empty Query: Recent + Trending + Quick Actions */}
          {!query.trim() ? (
            <>
              {recentSearches.length > 0 && (
                <div>
                  <div className="flex items-center justify-between mb-2.5">
                    <span className="text-xs font-semibold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5" />
                      Tìm kiếm gần đây
                    </span>
                    <button
                      onClick={clearRecent}
                      className="text-xs text-slate-400 hover:text-rose-500 transition-colors"
                    >
                      Xoá lịch sử
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {recentSearches.map((term) => (
                      <button
                        key={term}
                        onClick={() => submitSearch(term)}
                        className="px-3 py-1.5 rounded-full bg-slate-100 dark:bg-slate-800 hover:bg-blue-50 dark:hover:bg-blue-950/50 hover:text-blue-600 dark:hover:text-blue-400 text-xs font-medium text-slate-700 dark:text-slate-300 transition-colors"
                      >
                        {term}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 flex items-center gap-1.5 mb-2.5">
                  <TrendingUp className="w-3.5 h-3.5 text-rose-500" />
                  Xu hướng nổi bật
                </p>
                <div className="flex flex-wrap gap-2">
                  {TRENDING_TAGS.map((tag) => (
                    <button
                      key={tag}
                      onClick={() => setQuery(tag)}
                      className="px-3.5 py-1.5 rounded-full border border-slate-200 dark:border-slate-700 hover:border-blue-500 dark:hover:border-blue-500 hover:bg-blue-50/70 dark:hover:bg-blue-950/40 text-xs font-medium text-slate-700 dark:text-slate-300 transition-all"
                    >
                      {tag}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2.5">
                  Điều hướng & tiện ích nhanh
                </p>
                <div className="grid sm:grid-cols-2 gap-2">
                  <button
                    onClick={() => {
                      closeCommandSearch();
                      router.push("/deals");
                    }}
                    className="flex items-center gap-3 p-3 rounded-2xl hover:bg-slate-50 dark:hover:bg-slate-800/70 transition-colors text-left border border-transparent hover:border-slate-200/80 dark:hover:border-slate-700"
                  >
                    <div className="w-9 h-9 rounded-xl bg-rose-50 dark:bg-rose-950/40 text-rose-500 flex items-center justify-center">
                      <Flame className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-slate-800 dark:text-white">
                        Săn Flash Sale
                      </p>
                      <p className="text-xs text-slate-400">Ưu đãi giảm sốc hôm nay</p>
                    </div>
                  </button>

                  <button
                    onClick={() => openChatbot("Tư vấn giúp tôi sản phẩm đáng mua nhất hôm nay")}
                    className="flex items-center gap-3 p-3 rounded-2xl hover:bg-slate-50 dark:hover:bg-slate-800/70 transition-colors text-left border border-transparent hover:border-slate-200/80 dark:hover:border-slate-700"
                  >
                    <div className="w-9 h-9 rounded-xl bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 flex items-center justify-center">
                      <Sparkles className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-slate-800 dark:text-white">
                        Hỏi Trợ lý AI ShopTTS
                      </p>
                      <p className="text-xs text-slate-400">Tư vấn theo ngân sách & nhu cầu</p>
                    </div>
                  </button>

                  <button
                    onClick={openCartDrawer}
                    className="flex items-center gap-3 p-3 rounded-2xl hover:bg-slate-50 dark:hover:bg-slate-800/70 transition-colors text-left border border-transparent hover:border-slate-200/80 dark:hover:border-slate-700"
                  >
                    <div className="w-9 h-9 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
                      <ShoppingCart className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-slate-800 dark:text-white">
                        Mở Giỏ hàng nhanh
                      </p>
                      <p className="text-xs text-slate-400">Kiểm tra Freeship & thanh toán</p>
                    </div>
                  </button>

                  <button
                    onClick={() => {
                      setTheme(resolvedTheme === "dark" ? "light" : "dark");
                      closeCommandSearch();
                    }}
                    className="flex items-center gap-3 p-3 rounded-2xl hover:bg-slate-50 dark:hover:bg-slate-800/70 transition-colors text-left border border-transparent hover:border-slate-200/80 dark:hover:border-slate-700"
                  >
                    <div className="w-9 h-9 rounded-xl bg-amber-50 dark:bg-amber-950/40 text-amber-500 flex items-center justify-center">
                      {resolvedTheme === "dark" ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-slate-800 dark:text-white">
                        Đổi giao diện {resolvedTheme === "dark" ? "Sáng" : "Tối"}
                      </p>
                      <p className="text-xs text-slate-400">Tối ưu hiển thị theo môi trường</p>
                    </div>
                  </button>

                  <button
                    onClick={() => {
                      closeCommandSearch();
                      router.push("/shops");
                    }}
                    className="flex items-center gap-3 p-3 rounded-2xl hover:bg-slate-50 dark:hover:bg-slate-800/70 transition-colors text-left border border-transparent hover:border-slate-200/80 dark:hover:border-slate-700"
                  >
                    <div className="w-9 h-9 rounded-xl bg-cyan-50 dark:bg-cyan-950/40 text-cyan-600 dark:text-cyan-400 flex items-center justify-center">
                      <Store className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-slate-800 dark:text-white">
                        Hệ thống gian hàng
                      </p>
                      <p className="text-xs text-slate-400">Khám phá đối tác xác thực</p>
                    </div>
                  </button>

                  <button
                    onClick={() => {
                      closeCommandSearch();
                      router.push("/compare");
                    }}
                    className="flex items-center gap-3 p-3 rounded-2xl hover:bg-slate-50 dark:hover:bg-slate-800/70 transition-colors text-left border border-transparent hover:border-slate-200/80 dark:hover:border-slate-700"
                  >
                    <div className="w-9 h-9 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 flex items-center justify-center">
                      <ArrowLeftRight className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-slate-800 dark:text-white">
                        So sánh sản phẩm
                      </p>
                      <p className="text-xs text-slate-400">Đối chiếu thông số & giá bán</p>
                    </div>
                  </button>
                </div>
              </div>
            </>
          ) : (
            /* Live Search Results */
            <div className="space-y-5">
              {products.length > 0 && (
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                      Sản phẩm phù hợp
                    </span>
                    <button
                      onClick={() => submitSearch(query)}
                      className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-1"
                    >
                      Xem tất cả
                      <ArrowRight className="w-3 h-3" />
                    </button>
                  </div>
                  <div className="space-y-1.5">
                    {products.map((prod) => (
                      <div
                        key={prod.id}
                        className="flex items-center gap-3 p-2.5 rounded-2xl hover:bg-slate-50 dark:hover:bg-slate-800/70 transition-colors group"
                      >
                        <button
                          onClick={() => {
                            saveRecent(query);
                            closeCommandSearch();
                            router.push(`/products/${prod.slug || prod.id}`);
                          }}
                          className="flex items-center gap-3 flex-1 min-w-0 text-left"
                        >
                          <img
                            src={prod.image || "/placeholder.jpg"}
                            alt={prod.name}
                            className="w-12 h-12 rounded-xl object-cover bg-slate-100 dark:bg-slate-800 shrink-0"
                          />
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-semibold text-slate-800 dark:text-white truncate group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                              {prod.name}
                            </p>
                            <p className="text-xs text-slate-400 truncate">
                              {prod.categoryName || "Sản phẩm"}
                              {prod.shopName ? ` • ${prod.shopName}` : ""}
                            </p>
                          </div>
                          <span className="font-mono text-sm font-bold text-blue-600 dark:text-blue-400 shrink-0 tabular-nums">
                            {formatPrice(prod.price)}
                          </span>
                        </button>
                        <button
                          onClick={() => openQuickView(mapProduct(prod))}
                          className="p-2 rounded-xl text-slate-400 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-950/50 transition-colors shrink-0"
                          title="Xem nhanh"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {shops.length > 0 && (
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
                    Gian hàng liên quan
                  </p>
                  <div className="space-y-1.5">
                    {shops.map((shop) => (
                      <button
                        key={shop.id}
                        onClick={() => {
                          closeCommandSearch();
                          router.push(`/shops/${shop.slug}`);
                        }}
                        className="w-full flex items-center gap-3 p-2.5 rounded-2xl hover:bg-slate-50 dark:hover:bg-slate-800/70 transition-colors text-left"
                      >
                        <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-950/50 text-blue-600 flex items-center justify-center overflow-hidden shrink-0">
                          {shop.logoUrl ? (
                            <img src={shop.logoUrl} alt={shop.name} className="w-full h-full object-cover" />
                          ) : (
                            <Store className="w-5 h-5" />
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-semibold text-slate-800 dark:text-white truncate">
                            {shop.name}
                          </p>
                          <p className="text-xs text-slate-400">
                            {shop.totalProducts} sản phẩm
                          </p>
                        </div>
                        <ArrowRight className="w-4 h-4 text-slate-400" />
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {!loading && products.length === 0 && shops.length === 0 && (
                <div className="py-8 text-center">
                  <p className="text-sm text-slate-500 dark:text-slate-400 mb-3">
                    Không tìm thấy kết quả trực tiếp cho &ldquo;{query}&rdquo;
                  </p>
                  <div className="flex items-center justify-center gap-2">
                    <button
                      onClick={() => submitSearch(query)}
                      className="px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 transition-colors"
                    >
                      Tìm toàn bộ danh mục
                    </button>
                    <button
                      onClick={() => openChatbot(`Tìm giúp tôi sản phẩm: ${query}`)}
                      className="px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 text-xs font-semibold hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors inline-flex items-center gap-1.5"
                    >
                      <Sparkles className="w-3.5 h-3.5 text-blue-500" />
                      Nhờ AI tư vấn
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer Hints */}
        <div className="px-5 py-3 bg-slate-50 dark:bg-slate-900/80 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-[11px] text-slate-400">
          <div className="flex items-center gap-3">
            <span className="inline-flex items-center gap-1">
              <CornerDownLeft className="w-3 h-3" /> Enter để tìm
            </span>
            <span>ESC để đóng</span>
          </div>
          <span className="font-medium text-blue-600 dark:text-blue-400">ShopTTS Smart Search</span>
        </div>
      </div>
    </div>
  );
}
