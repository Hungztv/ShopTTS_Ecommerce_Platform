"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  Star,
  Minus,
  Plus,
  ChevronLeft,
  ChevronRight,
  Truck,
  ShieldCheck,
  RotateCcw,
  Package,
  MessageCircle,
  Store,
  Share2,
  Check,
  AlertCircle,
  CreditCard,
  Move3D,
  ZoomIn,
  MessageSquare,
} from "lucide-react";
import { productsPublicService, type Product } from "@/lib/services/public-api";
import { formatPrice, mapRecommendedProduct } from "@/lib/utils/product-mapper";
import ProductCard from "@/components/ui/ProductCard";
import Tilt3D from "@/components/ui/Tilt3D";
import {
  trackProductView,
  trackDwellTime,
  getAlsoViewed,
  getPersonalizedRecommendations,
  type RecommendedProduct,
} from "@/lib/services/behavior-service";
import AddToCartButton from "@/components/ui/AddToCartButton";
import WishlistButton from "@/components/ui/WishlistButton";
import CompareButton from "@/components/ui/CompareButton";
import ProductRatings from "@/components/product/ProductRatings";
import { useAuth } from "@/contexts/AuthContext";
import { useStorefrontUI } from "@/contexts/StorefrontUIContext";
import { toast } from "sonner";

export default function ProductDetailPage() {
  const params = useParams();
  const router = useRouter();
  const slug = params.slug as string;
  const { user } = useAuth();
  const { openChatbot } = useStorefrontUI();

  const [product, setProduct] = useState<Product | null>(null);
  const [relatedProducts, setRelatedProducts] = useState<RecommendedProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedImage, setSelectedImage] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [activeTab, setActiveTab] = useState<"description" | "specs" | "reviews">(
    "description"
  );
  const [installmentMonths, setInstallmentMonths] = useState<3 | 6 | 12>(6);
  const [inspectMode, setInspectMode] = useState<"3d" | "zoom">("3d");
  const [zoomOrigin, setZoomOrigin] = useState({ x: 50, y: 50, active: false });

  useEffect(() => {
    const startTime = Date.now();
    let loadedProductId: number | null = null;

    const loadProduct = async () => {
      setLoading(true);
      const data = await productsPublicService.getBySlug(slug);
      if (data) {
        setProduct(data);
        loadedProductId = data.id;
        trackProductView(data.id);

        try {
          let related = await getAlsoViewed(data.id, 5);
          if (!related || related.length === 0) {
            related = await getPersonalizedRecommendations(5);
          }
          setRelatedProducts(related.filter((r) => r.id !== data.id));
        } catch {}
      }
      setLoading(false);
    };
    loadProduct();

    return () => {
      if (loadedProductId) {
        const elapsedSeconds = (Date.now() - startTime) / 1000;
        if (elapsedSeconds >= 3) {
          trackDwellTime(loadedProductId, elapsedSeconds);
        }
      }
    };
  }, [slug]);

  const handleShare = async () => {
    const url = typeof window !== "undefined" ? window.location.href : "";
    try {
      if (navigator.share) {
        await navigator.share({ title: product?.name, url });
      } else {
        await navigator.clipboard.writeText(url);
        toast.success("Đã sao chép liên kết sản phẩm");
      }
    } catch {
      try {
        await navigator.clipboard.writeText(url);
        toast.success("Đã sao chép liên kết sản phẩm");
      } catch {}
    }
  };

  const images = product ? [product.image || "/placeholder.jpg"] : [];
  const discount =
    product?.capitalPrice && product.capitalPrice > product.price
      ? Math.round(((product.capitalPrice - product.price) / product.capitalPrice) * 100)
      : 0;

  if (loading) {
    return (
      <div className="min-h-screen bg-[var(--bg-secondary)]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
          <div className="h-4 w-48 skeleton mb-8" />
          <div className="grid lg:grid-cols-2 gap-8 lg:gap-12">
            <div className="aspect-square skeleton rounded-2xl" />
            <div className="space-y-4">
              <div className="h-6 skeleton w-32" />
              <div className="h-10 skeleton w-4/5" />
              <div className="h-24 skeleton w-full rounded-xl" />
              <div className="h-14 skeleton w-full rounded-xl" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-[70vh] bg-[var(--bg-secondary)] flex items-center justify-center px-4">
        <div className="text-center max-w-sm">
          <Package className="w-10 h-10 text-[#868C98] mx-auto mb-4" />
          <h1 className="font-display text-2xl font-bold text-[#0E1116] dark:text-white mb-2">
            Không tìm thấy sản phẩm
          </h1>
          <p className="text-sm text-[#525866] dark:text-[#9CA3AF] mb-6">
            Sản phẩm này có thể đã ngừng kinh doanh hoặc đường dẫn không tồn tại.
          </p>
          <button onClick={() => router.push("/products")} className="btn-primary text-sm">
            Xem sản phẩm khác
          </button>
        </div>
      </div>
    );
  }

  const stockStatus =
    product.quantity > 10
      ? { label: "Còn hàng", color: "text-emerald-700 dark:text-emerald-400", icon: Check }
      : product.quantity > 0
      ? {
          label: `Còn ${product.quantity} sản phẩm`,
          color: "text-amber-600 dark:text-amber-400",
          icon: AlertCircle,
        }
      : { label: "Tạm hết hàng", color: "text-red-600", icon: AlertCircle };

  const StockIcon = stockStatus.icon;
  const monthlyPayment = Math.ceil((product.price * quantity) / installmentMonths);

  return (
    <div className="min-h-screen bg-[var(--bg-secondary)] pb-24 lg:pb-12">
      {/* Breadcrumb */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-5 pb-2">
        <nav className="flex items-center gap-2 font-mono text-xs text-[#868C98] overflow-x-auto no-scrollbar">
          <Link href="/" className="hover:text-[#0E1116] dark:hover:text-white whitespace-nowrap">
            TRANG CHỦ
          </Link>
          <span>/</span>
          <Link href="/products" className="hover:text-[#0E1116] dark:hover:text-white whitespace-nowrap">
            SẢN PHẨM
          </Link>
          {product.categoryName && (
            <>
              <span>/</span>
              <Link
                href={`/products?category=${product.categoryId}`}
                className="hover:text-[#0E1116] dark:hover:text-white whitespace-nowrap uppercase"
              >
                {product.categoryName}
              </Link>
            </>
          )}
          <span>/</span>
          <span className="text-[#0E1116] dark:text-white font-semibold truncate max-w-[220px]">
            {product.name}
          </span>
        </nav>
      </div>

      {/* Main Product Grid */}
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-5">
        <div className="grid lg:grid-cols-2 gap-8 lg:gap-12">
          {/* Left: Switchable 3D Spatial Stage / Precision Zoom Loupe */}
          <div className="space-y-3">
            {/* Mode Switcher */}
            <div className="flex items-center justify-between">
              <span className="font-mono text-[11px] uppercase tracking-wider text-[#868C98]">
                {inspectMode === "3d"
                  ? "Rê chuột để nghiêng không gian 3D"
                  : "Rê chuột để phóng to chi tiết"}
              </span>
              <div className="inline-flex p-0.5 rounded-lg bg-[var(--bg-primary)] border border-[var(--border-color)] text-[11px] font-semibold">
                <button
                  onClick={() => setInspectMode("3d")}
                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md transition-colors cursor-pointer ${
                    inspectMode === "3d"
                      ? "bg-[#0E1116] dark:bg-white text-white dark:text-[#0E1116]"
                      : "text-[#525866] dark:text-[#9CA3AF]"
                  }`}
                >
                  <Move3D className="w-3.5 h-3.5" />
                  3D
                </button>
                <button
                  onClick={() => setInspectMode("zoom")}
                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md transition-colors cursor-pointer ${
                    inspectMode === "zoom"
                      ? "bg-[#0E1116] dark:bg-white text-white dark:text-[#0E1116]"
                      : "text-[#525866] dark:text-[#9CA3AF]"
                  }`}
                >
                  <ZoomIn className="w-3.5 h-3.5" />
                  Phóng to
                </button>
              </div>
            </div>

            <Tilt3D
              maxTilt={11}
              scale={1.01}
              glare={inspectMode === "3d"}
              glareOpacity={0.18}
              disabled={inspectMode === "zoom"}
              className="rounded-2xl"
            >
              <div
                className={`relative bg-[var(--bg-primary)] rounded-2xl overflow-hidden border border-[var(--border-color)] shadow-[var(--shadow-md)] ${
                  inspectMode === "zoom" ? "cursor-zoom-in" : "cursor-grab"
                }`}
                onMouseMove={(e) => {
                  if (inspectMode !== "zoom") return;
                  const rect = e.currentTarget.getBoundingClientRect();
                  const x = ((e.clientX - rect.left) / rect.width) * 100;
                  const y = ((e.clientY - rect.top) / rect.height) * 100;
                  setZoomOrigin({ x, y, active: true });
                }}
                onMouseLeave={() => setZoomOrigin((z) => ({ ...z, active: false }))}
              >
                <img
                  src={images[selectedImage]}
                  alt={product.name}
                  className="w-full aspect-square object-cover transition-transform duration-300 ease-out"
                  style={
                    inspectMode === "zoom"
                      ? {
                          transformOrigin: `${zoomOrigin.x}% ${zoomOrigin.y}%`,
                          transform: zoomOrigin.active ? "scale(1.7)" : "scale(1)",
                        }
                      : undefined
                  }
                />

                {discount > 0 && (
                  <span
                    className="absolute top-4 left-4 badge badge-sale text-xs px-2.5 py-1"
                    style={inspectMode === "3d" ? { transform: "translateZ(36px)" } : undefined}
                  >
                    -{discount}%
                  </span>
                )}

                <div className="absolute top-4 right-4 z-10 flex items-center gap-2">
                  <button
                    onClick={handleShare}
                    className="w-9 h-9 rounded-lg glass flex items-center justify-center text-[#0E1116] dark:text-white hover:bg-white dark:hover:bg-slate-800 transition-colors cursor-pointer"
                    title="Chia sẻ sản phẩm"
                  >
                    <Share2 className="w-4 h-4" />
                  </button>
                  <WishlistButton productId={product.id} variant="icon" className="!w-9 !h-9" />
                </div>

                {images.length > 1 && (
                  <>
                    <button
                      onClick={() =>
                        setSelectedImage((i) => (i > 0 ? i - 1 : images.length - 1))
                      }
                      className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 glass rounded-lg flex items-center justify-center"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() =>
                        setSelectedImage((i) => (i < images.length - 1 ? i + 1 : 0))
                      }
                      className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 glass rounded-lg flex items-center justify-center"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </>
                )}
              </div>
            </Tilt3D>
          </div>

          {/* Right: Info & Purchase Controls */}
          <div className="space-y-5">
            <div className="flex items-center gap-2 flex-wrap font-mono text-[11px] uppercase tracking-wider">
              {product.categoryName && (
                <Link
                  href={`/products?category=${product.categoryId}`}
                  className="text-blue-700 dark:text-blue-400 font-bold hover:underline"
                >
                  {product.categoryName}
                </Link>
              )}
              {product.brandName && (
                <>
                  <span className="text-slate-300 dark:text-slate-700">/</span>
                  <span className="text-[#868C98]">{product.brandName}</span>
                </>
              )}
            </div>

            <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#0E1116] dark:text-white tracking-[-0.03em] leading-tight">
              {product.name}
            </h1>

            <div className="flex items-center gap-4 flex-wrap text-sm">
              <div className="flex items-center gap-1.5">
                <div className="flex items-center gap-0.5">
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      className={`w-4 h-4 ${
                        i < Math.floor(product.averageRating || 0)
                          ? "text-amber-500 fill-amber-500"
                          : "text-slate-200 dark:text-slate-800"
                      }`}
                    />
                  ))}
                </div>
                <span className="font-mono font-bold text-[#0E1116] dark:text-white tabular-nums">
                  {(product.averageRating || 0).toFixed(1)}
                </span>
                <span className="text-[#868C98] text-xs">
                  ({product.totalReviews || 0} đánh giá)
                </span>
              </div>

              <span className="text-slate-300 dark:text-slate-700">|</span>

              <div className={`inline-flex items-center gap-1.5 text-xs font-semibold ${stockStatus.color}`}>
                <StockIcon className="w-3.5 h-3.5" />
                {stockStatus.label}
              </div>
            </div>

            {/* Price & 0% Installment Calculator */}
            <div className="card p-5 space-y-4">
              <div className="flex items-baseline gap-3 flex-wrap">
                <span className="font-mono text-3xl sm:text-4xl font-bold text-[#0E1116] dark:text-white tabular-nums">
                  {formatPrice(product.price)}
                </span>
                {product.capitalPrice && product.capitalPrice > product.price && (
                  <span className="font-mono text-base text-[#868C98] line-through tabular-nums">
                    {formatPrice(product.capitalPrice)}
                  </span>
                )}
                {discount > 0 && (
                  <span className="font-mono text-xs font-bold text-red-600 dark:text-red-400">
                    Tiết kiệm {formatPrice(product.capitalPrice! - product.price)}
                  </span>
                )}
              </div>

              <div className="pt-3.5 border-t border-[var(--border-color)]">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#525866] dark:text-[#9CA3AF]">
                    <CreditCard className="w-3.5 h-3.5" />
                    Trả góp 0% lãi suất
                  </span>
                  <div className="inline-flex rounded-lg bg-[var(--bg-secondary)] p-0.5 text-[11px] font-mono font-bold border border-[var(--border-color)]">
                    {([3, 6, 12] as const).map((m) => (
                      <button
                        key={m}
                        onClick={() => setInstallmentMonths(m)}
                        className={`px-2.5 py-1 rounded-md transition-colors cursor-pointer ${
                          installmentMonths === m
                            ? "bg-[#0E1116] dark:bg-white text-white dark:text-[#0E1116]"
                            : "text-[#868C98]"
                        }`}
                      >
                        {m}T
                      </button>
                    ))}
                  </div>
                </div>
                <p className="text-xs text-[#525866] dark:text-[#9CA3AF] mt-2">
                  Ước tính{" "}
                  <strong className="font-mono text-sm text-[#0E1116] dark:text-white tabular-nums">
                    {formatPrice(monthlyPayment)}/tháng
                  </strong>{" "}
                  trong {installmentMonths} tháng ({quantity} sản phẩm)
                </p>
              </div>
            </div>

            {/* Quantity & Buy */}
            <div className="space-y-3.5">
              <div className="flex items-center justify-between flex-wrap gap-3">
                <div className="flex items-center gap-3">
                  <span className="text-xs font-mono uppercase tracking-wider text-[#868C98]">
                    Số lượng
                  </span>
                  <div className="flex items-center bg-[var(--bg-primary)] rounded-lg border border-[var(--border-color)]">
                    <button
                      onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                      className="w-9 h-9 flex items-center justify-center hover:bg-[var(--bg-secondary)] rounded-l-lg cursor-pointer"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="w-11 text-center font-mono font-bold text-sm tabular-nums">
                      {quantity}
                    </span>
                    <button
                      onClick={() => setQuantity((q) => Math.min(product.quantity || 99, q + 1))}
                      className="w-9 h-9 flex items-center justify-center hover:bg-[var(--bg-secondary)] rounded-r-lg cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <button
                  onClick={() =>
                    openChatbot(`Phân tích ưu nhược điểm của "${product.name}" giúp tôi`)
                  }
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#525866] dark:text-[#9CA3AF] hover:text-blue-700 dark:hover:text-blue-400 transition-colors cursor-pointer"
                >
                  <MessageSquare className="w-3.5 h-3.5" />
                  Tư vấn sản phẩm này
                </button>
              </div>

              <div className="flex gap-2.5">
                <div className="flex-1">
                  <AddToCartButton
                    productId={product.id}
                    quantity={quantity}
                    variant="button"
                    className="!py-3.5 !text-sm"
                  />
                </div>
                <CompareButton productId={product.id} variant="button" />
              </div>
            </div>

            {/* Verified Shop */}
            {(product.shopName || product.shopId) && (
              <div className="card p-4 flex items-center gap-3.5">
                <Link
                  href={`/shops/${product.shopSlug || product.shopId}`}
                  className="w-11 h-11 rounded-lg overflow-hidden bg-[#0E1116] dark:bg-white text-white dark:text-[#0E1116] flex items-center justify-center shrink-0"
                >
                  {product.shopLogoUrl ? (
                    <img
                      src={product.shopLogoUrl}
                      alt={product.shopName || "Shop"}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <Store className="w-5 h-5" />
                  )}
                </Link>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1.5">
                    <Link
                      href={`/shops/${product.shopSlug || product.shopId}`}
                      className="font-display font-bold text-sm text-[#0E1116] dark:text-white hover:text-blue-700 truncate"
                    >
                      {product.shopName || `Shop #${product.shopId}`}
                    </Link>
                    <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                  </div>
                  <p className="text-xs text-[#868C98]">Gian hàng xác thực</p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <Link
                    href={`/shops/${product.shopSlug || product.shopId}`}
                    className="btn-secondary !py-1.5 !px-3 text-xs"
                  >
                    Xem Shop
                  </Link>
                  {product.shopOwnerUserId && user?.id !== product.shopOwnerUserId && (
                    <button
                      onClick={() => router.push(`/chat?userId=${product.shopOwnerUserId}`)}
                      className="btn-secondary !py-1.5 !px-3 text-xs"
                    >
                      <MessageCircle className="w-3.5 h-3.5" />
                      Chat
                    </button>
                  )}
                </div>
              </div>
            )}

            {/* Quiet Assurances Row */}
            <div className="grid grid-cols-3 gap-2.5 pt-1 text-xs">
              {[
                { icon: Truck, label: "Giao nhanh 1-3 ngày" },
                { icon: ShieldCheck, label: "Bảo hành chính hãng" },
                { icon: RotateCcw, label: "Đổi trả 30 ngày" },
              ].map((item) => (
                <div
                  key={item.label}
                  className="flex items-center gap-2 px-3 py-2.5 rounded-lg bg-[var(--bg-primary)] border border-[var(--border-color)] text-[#525866] dark:text-[#9CA3AF]"
                >
                  <item.icon className="w-4 h-4 text-[#0E1116] dark:text-white shrink-0" />
                  <span className="leading-tight font-medium">{item.label}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Detail Tabs */}
        <div className="mt-10 card">
          <div className="flex border-b border-[var(--border-color)]">
            {[
              { key: "description", label: "Mô tả sản phẩm" },
              { key: "specs", label: "Thông số kỹ thuật" },
              { key: "reviews", label: `Đánh giá (${product.totalReviews || 0})` },
            ].map((tab) => (
              <button
                key={tab.key}
                onClick={() =>
                  setActiveTab(tab.key as "description" | "specs" | "reviews")
                }
                className={`flex-1 py-3.5 px-4 text-center text-sm font-semibold transition-colors relative cursor-pointer ${
                  activeTab === tab.key
                    ? "text-[#0E1116] dark:text-white"
                    : "text-[#868C98] hover:text-[#0E1116] dark:hover:text-white"
                }`}
              >
                {tab.label}
                {activeTab === tab.key && (
                  <div className="absolute bottom-0 inset-x-0 h-[2px] bg-[#0E1116] dark:bg-white" />
                )}
              </button>
            ))}
          </div>

          <div className="p-6 lg:p-8">
            {activeTab === "description" && (
              <p className="text-[#525866] dark:text-[#A1A7B3] leading-relaxed text-[15px] whitespace-pre-line">
                {product.description || "Chưa có mô tả chi tiết cho sản phẩm này."}
              </p>
            )}

            {activeTab === "specs" && (
              <div className="divide-y divide-[var(--border-color)]">
                {[
                  { label: "Thương hiệu", value: product.brandName || "Chưa cập nhật" },
                  { label: "Danh mục", value: product.categoryName || "Chưa cập nhật" },
                  {
                    label: "Tình trạng",
                    value: product.quantity > 0 ? "Còn hàng" : "Hết hàng",
                  },
                  { label: "Tồn kho", value: `${product.quantity} sản phẩm` },
                ].map((spec) => (
                  <div key={spec.label} className="flex items-center py-3.5 text-sm">
                    <span className="w-40 font-mono text-xs uppercase text-[#868C98] shrink-0">
                      {spec.label}
                    </span>
                    <span className="font-semibold text-[#0E1116] dark:text-white">
                      {spec.value}
                    </span>
                  </div>
                ))}
              </div>
            )}

            {activeTab === "reviews" && <ProductRatings productId={product.id} />}
          </div>
        </div>

        {/* Related */}
        {relatedProducts.length > 0 && (
          <div className="mt-12 pt-6 border-t border-[var(--border-color)]">
            <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#868C98] mb-1">
              CÓ THỂ BẠN QUAN TÂM
            </p>
            <h2 className="font-display text-2xl font-extrabold text-[#0E1116] dark:text-white mb-6">
              Sản phẩm tương tự
            </h2>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
              {relatedProducts.map((rel) => (
                <ProductCard key={rel.id} {...mapRecommendedProduct(rel)} />
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Sticky Mobile Buy Bar */}
      <div className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-[var(--bg-primary)]/95 backdrop-blur-lg border-t border-[var(--border-color)] px-4 py-3 flex items-center gap-3">
        <div className="min-w-0">
          <p className="font-mono text-[10px] uppercase text-[#868C98]">Tạm tính</p>
          <p className="font-mono text-base font-bold text-[#0E1116] dark:text-white tabular-nums truncate">
            {formatPrice(product.price * quantity)}
          </p>
        </div>
        <div className="flex-1">
          <AddToCartButton
            productId={product.id}
            quantity={quantity}
            variant="button"
            className="!py-3 !text-sm"
          />
        </div>
      </div>
    </div>
  );
}
