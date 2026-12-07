"use client";

import { useState, useEffect, useCallback, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import {
  Search,
  SlidersHorizontal,
  X,
  Grid3X3,
  LayoutList,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
} from "lucide-react";
import ProductCard from "@/components/ui/ProductCard";
import {
  productsPublicService,
  categoriesPublicService,
  brandsPublicService,
  type Product,
  type Category,
  type Brand,
  type PaginatedResponse,
} from "@/lib/services/public-api";
import { mapProduct, formatPrice } from "@/lib/utils/product-mapper";
import { trackSearch } from "@/lib/services/behavior-service";
import { useStorefrontUI } from "@/contexts/StorefrontUIContext";

const PRICE_PRESETS = [
  { label: "Dưới 1 triệu", min: undefined, max: 1000000 },
  { label: "1 - 5 triệu", min: 1000000, max: 5000000 },
  { label: "5 - 15 triệu", min: 5000000, max: 15000000 },
  { label: "Trên 15 triệu", min: 15000000, max: undefined },
];

function ProductsContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const { openChatbot } = useStorefrontUI();

  const categoryId = searchParams.get("category")
    ? parseInt(searchParams.get("category")!)
    : undefined;
  const brandId = searchParams.get("brand")
    ? parseInt(searchParams.get("brand")!)
    : undefined;
  const search = searchParams.get("search") || "";
  const minPrice = searchParams.get("minPrice")
    ? parseInt(searchParams.get("minPrice")!)
    : undefined;
  const maxPrice = searchParams.get("maxPrice")
    ? parseInt(searchParams.get("maxPrice")!)
    : undefined;
  const sortBy = searchParams.get("sortBy") || "createdAt";
  const sortOrder = (searchParams.get("sortOrder") as "asc" | "desc") || "desc";
  const page = searchParams.get("page") ? parseInt(searchParams.get("page")!) : 1;

  const [products, setProducts] = useState<PaginatedResponse<Product>>({
    items: [],
    totalCount: 0,
    page: 1,
    pageSize: 12,
    totalPages: 0,
  });
  const [categories, setCategories] = useState<Category[]>([]);
  const [brands, setBrands] = useState<Brand[]>([]);
  const [loading, setLoading] = useState(true);
  const [showMobileFilter, setShowMobileFilter] = useState(false);
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");

  const [searchInput, setSearchInput] = useState(search);
  const [priceRange, setPriceRange] = useState({
    min: minPrice?.toString() || "",
    max: maxPrice?.toString() || "",
  });

  useEffect(() => {
    setSearchInput(search);
    setPriceRange({
      min: minPrice?.toString() || "",
      max: maxPrice?.toString() || "",
    });
  }, [search, minPrice, maxPrice]);

  useEffect(() => {
    Promise.all([
      categoriesPublicService.getAll(),
      brandsPublicService.getAll(),
    ]).then(([cats, brs]) => {
      setCategories(cats);
      setBrands(brs);
    });
  }, []);

  useEffect(() => {
    let isMounted = true;
    setLoading(true);
    productsPublicService
      .getAll({
        page,
        pageSize: 12,
        categoryId,
        brandId,
        search,
        minPrice,
        maxPrice,
        sortBy,
        sortOrder,
      })
      .then((data) => {
        if (!isMounted) return;
        setProducts(data);
        setLoading(false);
        if (search.trim()) {
          trackSearch(search.trim(), "products_catalog");
        }
      });
    return () => {
      isMounted = false;
    };
  }, [page, categoryId, brandId, search, minPrice, maxPrice, sortBy, sortOrder]);

  const updateFilters = useCallback(
    (params: Record<string, string | undefined>) => {
      const newParams = new URLSearchParams(searchParams.toString());
      Object.entries(params).forEach(([key, value]) => {
        if (value) newParams.set(key, value);
        else newParams.delete(key);
      });
      if (!params.page) newParams.delete("page");
      router.push(`/products?${newParams.toString()}`);
    },
    [searchParams, router]
  );

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    updateFilters({ search: searchInput.trim() || undefined });
  };

  const handlePriceFilter = () => {
    updateFilters({
      minPrice: priceRange.min || undefined,
      maxPrice: priceRange.max || undefined,
    });
  };

  const applyPreset = (min?: number, max?: number) => {
    setPriceRange({ min: min?.toString() || "", max: max?.toString() || "" });
    updateFilters({
      minPrice: min?.toString(),
      maxPrice: max?.toString(),
    });
  };

  const clearAllFilters = () => {
    router.push("/products");
    setSearchInput("");
    setPriceRange({ min: "", max: "" });
  };

  const activeFilterCount = [categoryId, brandId, search, minPrice, maxPrice].filter(
    Boolean
  ).length;

  const activeCategoryName = categories.find((c) => c.id === categoryId)?.name;

  const renderFilterSections = (closeOnPick = false) => (
    <div className="space-y-6">
      {/* Categories */}
      <div>
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">
          Danh mục
        </h3>
        <div className="space-y-1 max-h-56 overflow-y-auto pr-1">
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => {
                updateFilters({
                  category: categoryId === cat.id ? undefined : cat.id.toString(),
                });
                if (closeOnPick) setShowMobileFilter(false);
              }}
              className={`w-full text-left px-3 py-2 rounded-xl text-sm transition-colors cursor-pointer flex items-center justify-between ${
                categoryId === cat.id
                  ? "bg-blue-600 text-white font-semibold shadow-xs"
                  : "text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
              }`}
            >
              <span className="truncate">{cat.name}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Brands */}
      <div>
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">
          Thương hiệu
        </h3>
        <div className="flex flex-wrap gap-1.5 max-h-48 overflow-y-auto">
          {brands.map((brand) => (
            <button
              key={brand.id}
              onClick={() => {
                updateFilters({
                  brand: brandId === brand.id ? undefined : brand.id.toString(),
                });
                if (closeOnPick) setShowMobileFilter(false);
              }}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                brandId === brand.id
                  ? "bg-blue-600 border-blue-600 text-white"
                  : "bg-slate-50 dark:bg-slate-800/70 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-blue-400"
              }`}
            >
              {brand.name}
            </button>
          ))}
        </div>
      </div>

      {/* Quick Price Presets + Custom Range */}
      <div>
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">
          Mức giá nhanh
        </h3>
        <div className="grid grid-cols-2 gap-1.5 mb-3">
          {PRICE_PRESETS.map((preset) => {
            const isSelected = minPrice === preset.min && maxPrice === preset.max;
            return (
              <button
                key={preset.label}
                onClick={() => {
                  applyPreset(preset.min, preset.max);
                  if (closeOnPick) setShowMobileFilter(false);
                }}
                className={`px-2.5 py-2 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                  isSelected
                    ? "bg-blue-50 dark:bg-blue-950/50 border-blue-500 text-blue-600 dark:text-blue-400"
                    : "border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-blue-400"
                }`}
              >
                {preset.label}
              </button>
            );
          })}
        </div>

        <div className="flex gap-2 items-center">
          <input
            type="number"
            placeholder="Từ (đ)"
            value={priceRange.min}
            onChange={(e) => setPriceRange((p) => ({ ...p, min: e.target.value }))}
            className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white text-xs outline-none focus:border-blue-500"
          />
          <span className="text-slate-400">-</span>
          <input
            type="number"
            placeholder="Đến (đ)"
            value={priceRange.max}
            onChange={(e) => setPriceRange((p) => ({ ...p, max: e.target.value }))}
            className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white text-xs outline-none focus:border-blue-500"
          />
        </div>
        <button
          onClick={() => {
            handlePriceFilter();
            if (closeOnPick) setShowMobileFilter(false);
          }}
          className="w-full mt-2.5 py-2 bg-slate-900 dark:bg-blue-600 hover:opacity-90 text-white rounded-xl text-xs font-semibold transition-all cursor-pointer"
        >
          Áp dụng khoảng giá
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[var(--bg-secondary)]">
      {/* Header Banner */}
      <div className="bg-white dark:bg-[#111520] border-b border-slate-200/80 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-4 py-6">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <h1 className="font-display text-2xl md:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
                {activeCategoryName || "Tất cả sản phẩm"}
              </h1>
              <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                Hiển thị{" "}
                <strong className="font-mono text-slate-800 dark:text-white">
                  {products.totalCount}
                </strong>{" "}
                sản phẩm chính hãng
              </p>
            </div>

            <form onSubmit={handleSearch} className="flex gap-2 max-w-md w-full md:w-auto">
              <div className="relative flex-1">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input
                  type="text"
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  placeholder="Tìm kiếm trong danh mục..."
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 outline-none transition-all bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white text-sm"
                />
              </div>
              <button
                type="submit"
                className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-sm font-semibold transition-colors cursor-pointer"
              >
                Tìm
              </button>
            </form>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-6">
        <div className="flex gap-6">
          {/* Desktop Sidebar */}
          <aside className="hidden lg:block w-68 shrink-0">
            <div className="bg-white dark:bg-[#111520] rounded-2xl p-5 border border-slate-200/80 dark:border-slate-800 shadow-xs sticky top-28 space-y-6">
              <div className="flex items-center justify-between">
                <h2 className="font-display font-bold text-base text-slate-900 dark:text-white">
                  Bộ lọc thông minh
                </h2>
                {activeFilterCount > 0 && (
                  <button
                    onClick={clearAllFilters}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-rose-500 hover:underline cursor-pointer"
                  >
                    <RotateCcw className="w-3 h-3" />
                    Đặt lại
                  </button>
                )}
              </div>

              {renderFilterSections(false)}

              {/* Quiet Advisor Note */}
              <div className="pt-4 border-t border-[var(--border-color)]">
                <p className="font-mono text-[10px] uppercase tracking-wider text-[#868C98]">
                  TƯ VẤN THEO NGÂN SÁCH
                </p>
                <p className="text-xs text-[#525866] dark:text-[#9CA3AF] mt-1 leading-relaxed">
                  Chưa rõ cấu hình phù hợp? Nhắn nhu cầu để lọc nhanh.
                </p>
                <button
                  onClick={() =>
                    openChatbot("Tư vấn giúp tôi chọn sản phẩm tốt nhất theo ngân sách")
                  }
                  className="mt-2.5 btn-secondary w-full !py-2 text-xs"
                >
                  Hỏi trợ lý sản phẩm
                </button>
              </div>
            </div>
          </aside>

          {/* Main Grid */}
          <main className="flex-1 min-w-0">
            {/* Toolbar */}
            <div className="flex items-center justify-between gap-3 mb-5">
              <button
                onClick={() => setShowMobileFilter(true)}
                className="lg:hidden inline-flex items-center gap-2 px-4 py-2 bg-white dark:bg-[#111520] rounded-xl border border-slate-200 dark:border-slate-800 text-sm font-semibold text-slate-700 dark:text-slate-200"
              >
                <SlidersHorizontal className="w-4 h-4" />
                Bộ lọc
                {activeFilterCount > 0 && (
                  <span className="px-1.5 py-0.5 text-[10px] font-mono bg-blue-600 text-white rounded-full">
                    {activeFilterCount}
                  </span>
                )}
              </button>

              <div className="flex items-center gap-3 ml-auto">
                <select
                  value={`${sortBy}-${sortOrder}`}
                  onChange={(e) => {
                    const [sb, so] = e.target.value.split("-");
                    updateFilters({ sortBy: sb, sortOrder: so });
                  }}
                  className="px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111520] text-slate-700 dark:text-slate-200 text-sm font-medium focus:border-blue-500 outline-none cursor-pointer"
                >
                  <option value="createdAt-desc">Mới nhất</option>
                  <option value="price-asc">Giá thấp đến cao</option>
                  <option value="price-desc">Giá cao đến thấp</option>
                  <option value="name-asc">Tên A - Z</option>
                </select>

                <div className="hidden sm:flex items-center gap-1 bg-white dark:bg-[#111520] rounded-xl border border-slate-200 dark:border-slate-800 p-1">
                  <button
                    onClick={() => setViewMode("grid")}
                    aria-label="Hiển thị dạng lưới"
                    className={`p-2 rounded-lg transition-colors cursor-pointer ${
                      viewMode === "grid"
                        ? "bg-blue-600 text-white"
                        : "text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
                    }`}
                  >
                    <Grid3X3 className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => setViewMode("list")}
                    aria-label="Hiển thị dạng danh sách"
                    className={`p-2 rounded-lg transition-colors cursor-pointer ${
                      viewMode === "list"
                        ? "bg-blue-600 text-white"
                        : "text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
                    }`}
                  >
                    <LayoutList className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>

            {/* Active Filter Pills */}
            {activeFilterCount > 0 && (
              <div className="flex flex-wrap items-center gap-2 mb-5">
                {search && (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-blue-50 dark:bg-blue-950/50 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800 rounded-full text-xs font-semibold">
                    Tìm: &ldquo;{search}&rdquo;
                    <button
                      onClick={() => {
                        setSearchInput("");
                        updateFilters({ search: undefined });
                      }}
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                )}
                {categoryId && (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-blue-50 dark:bg-blue-950/50 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800 rounded-full text-xs font-semibold">
                    {activeCategoryName}
                    <button onClick={() => updateFilters({ category: undefined })}>
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                )}
                {brandId && (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-blue-50 dark:bg-blue-950/50 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800 rounded-full text-xs font-semibold">
                    {brands.find((b) => b.id === brandId)?.name}
                    <button onClick={() => updateFilters({ brand: undefined })}>
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                )}
                {(minPrice || maxPrice) && (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-blue-50 dark:bg-blue-950/50 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-800 rounded-full text-xs font-semibold font-mono">
                    {minPrice ? formatPrice(minPrice) : "0đ"} —{" "}
                    {maxPrice ? formatPrice(maxPrice) : "∞"}
                    <button
                      onClick={() =>
                        updateFilters({ minPrice: undefined, maxPrice: undefined })
                      }
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                )}
              </div>
            )}

            {/* Product List / Grid */}
            {loading ? (
              <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4">
                {Array.from({ length: 12 }).map((_, i) => (
                  <div key={i} className="card p-3 space-y-3">
                    <div className="aspect-square skeleton" />
                    <div className="h-4 skeleton w-3/4" />
                    <div className="h-5 skeleton w-1/2" />
                    <div className="h-9 skeleton w-full" />
                  </div>
                ))}
              </div>
            ) : products.items.length > 0 ? (
              <div
                className={
                  viewMode === "grid"
                    ? "grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4"
                    : "space-y-4"
                }
              >
                {products.items.map((product) => (
                  <ProductCard
                    key={product.id}
                    {...mapProduct(product)}
                    layout={viewMode}
                  />
                ))}
              </div>
            ) : (
              <div className="text-center py-16 bg-white dark:bg-[#111520] rounded-3xl border border-slate-200/80 dark:border-slate-800 px-6">
                <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center">
                  <Search className="w-7 h-7 text-slate-400" />
                </div>
                <h3 className="font-display text-lg font-bold text-slate-800 dark:text-white mb-1.5">
                  Không tìm thấy sản phẩm phù hợp
                </h3>
                <p className="text-sm text-slate-500 dark:text-slate-400 mb-6">
                  Thử nới rộng khoảng giá, đổi danh mục hoặc tìm với từ khoá khác.
                </p>
                <button
                  onClick={clearAllFilters}
                  className="btn-primary text-sm"
                >
                  Xóa tất cả bộ lọc
                </button>
              </div>
            )}

            {/* Pagination */}
            {products.totalPages > 1 && (
              <div className="flex items-center justify-center gap-1.5 mt-10">
                <button
                  onClick={() => updateFilters({ page: (page - 1).toString() })}
                  disabled={page <= 1}
                  className="p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111520] hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-40 cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>

                {Array.from({ length: Math.min(5, products.totalPages) }).map((_, i) => {
                  let pageNum = i + 1;
                  if (products.totalPages > 5) {
                    if (page > 3) pageNum = page - 2 + i;
                    if (page > products.totalPages - 2)
                      pageNum = products.totalPages - 4 + i;
                  }
                  return (
                    <button
                      key={pageNum}
                      onClick={() => updateFilters({ page: pageNum.toString() })}
                      className={`w-10 h-10 rounded-xl font-mono text-sm font-bold transition-all cursor-pointer ${
                        page === pageNum
                          ? "bg-blue-600 text-white shadow-md"
                          : "bg-white dark:bg-[#111520] border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-blue-400"
                      }`}
                    >
                      {pageNum}
                    </button>
                  );
                })}

                <button
                  onClick={() => updateFilters({ page: (page + 1).toString() })}
                  disabled={page >= products.totalPages}
                  className="p-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#111520] hover:bg-slate-50 dark:hover:bg-slate-800 disabled:opacity-40 cursor-pointer"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            )}
          </main>
        </div>
      </div>

      {/* Mobile Filter Drawer */}
      {showMobileFilter && (
        <div className="fixed inset-0 z-50 lg:hidden flex justify-end">
          <div
            className="absolute inset-0 bg-slate-950/55 backdrop-blur-xs"
            onClick={() => setShowMobileFilter(false)}
          />
          <div className="relative z-10 w-80 max-w-full h-full bg-white dark:bg-[#111520] p-6 overflow-y-auto shadow-2xl animate-slide-in-right">
            <div className="flex items-center justify-between mb-6">
              <h2 className="font-display font-bold text-lg text-slate-900 dark:text-white">
                Bộ lọc sản phẩm
              </h2>
              <button
                onClick={() => setShowMobileFilter(false)}
                className="p-1.5 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            {renderFilterSections(true)}
          </div>
        </div>
      )}
    </div>
  );
}

export default function ProductsPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-[var(--bg-secondary)]">
          <div className="animate-spin rounded-full h-8 w-8 border-2 border-blue-200 border-t-blue-600" />
        </div>
      }
    >
      <ProductsContent />
    </Suspense>
  );
}
