"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import {
  Store,
  Search,
  Package,
  ShieldCheck,
  ArrowUpRight,
  Star,
  ArrowRight,
} from "lucide-react";
import { shopsPublicService, type ShopPublic } from "@/lib/services/public-api";
import Tilt3D from "@/components/ui/Tilt3D";

export default function ShopsDirectoryPage() {
  const [shops, setShops] = useState<ShopPublic[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  useEffect(() => {
    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const data = await shopsPublicService.getAll(search);
        setShops(data);
      } catch (err) {
        console.error("Failed to load shops:", err);
      } finally {
        setLoading(false);
      }
    }, 250);

    return () => clearTimeout(timer);
  }, [search]);

  return (
    <div className="min-h-screen bg-[var(--bg-secondary)]">
      {/* Architectural Header */}
      <div className="bg-[var(--bg-primary)] border-b border-[var(--border-color)]">
        <div className="max-w-7xl mx-auto px-4 py-10 flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#868C98]">
              ĐỐI TÁC XÁC THỰC · SHOPTTS
            </p>
            <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-[#0E1116] dark:text-white tracking-[-0.03em]">
              Hệ thống gian hàng
            </h1>
            <p className="text-sm text-[#525866] dark:text-[#9CA3AF]">
              Tìm kiếm trực tiếp các cửa hàng chính hãng được kiểm duyệt trên toàn hệ thống.
            </p>
          </div>

          <div className="relative w-full md:w-80">
            <input
              type="text"
              placeholder="Tìm tên gian hàng..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 rounded-lg bg-[var(--bg-secondary)] border border-[var(--border-color)] focus:border-[#0E1116] dark:focus:border-white text-sm outline-none"
            />
            <Search className="w-4 h-4 text-[#868C98] absolute left-3.5 top-1/2 -translate-y-1/2" />
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-8">
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {[1, 2, 3, 4, 5, 6].map((n) => (
              <div key={n} className="card p-6 space-y-4">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-xl skeleton" />
                  <div className="space-y-2 flex-1">
                    <div className="h-4 skeleton w-3/4" />
                    <div className="h-3 skeleton w-1/2" />
                  </div>
                </div>
                <div className="h-10 skeleton" />
              </div>
            ))}
          </div>
        ) : shops.length === 0 ? (
          <div className="text-center py-16 card p-8">
            <Store className="w-12 h-12 text-[#868C98] mx-auto mb-4" />
            <h3 className="font-display text-xl font-bold text-[#0E1116] dark:text-white mb-2">
              Không tìm thấy gian hàng nào
            </h3>
            <p className="text-[#525866] dark:text-[#9CA3AF] text-sm max-w-md mx-auto mb-6">
              Thử đổi từ khóa tìm kiếm hoặc quay lại danh sách đầy đủ.
            </p>
            <button onClick={() => setSearch("")} className="btn-primary text-sm">
              Xem tất cả gian hàng
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {shops.map((shop) => (
              <Tilt3D key={shop.id} maxTilt={5} scale={1.012} glareOpacity={0.12} className="rounded-2xl">
                <Link
                  href={`/shops/${shop.slug}`}
                  className="card group p-6 flex flex-col justify-between h-full"
                >
                  <div>
                    <div className="flex items-center gap-4 mb-4">
                      {shop.logoUrl ? (
                        <img
                          src={shop.logoUrl}
                          alt={shop.name}
                          className="w-14 h-14 rounded-xl object-cover border border-[var(--border-color)] shrink-0"
                        />
                      ) : (
                        <div className="w-14 h-14 rounded-xl bg-[#0E1116] dark:bg-white text-white dark:text-[#0E1116] flex items-center justify-center font-display font-extrabold text-xl shrink-0">
                          {shop.name.charAt(0).toUpperCase()}
                        </div>
                      )}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-1.5 mb-1">
                          <h3 className="font-display text-base font-bold text-[#0E1116] dark:text-white truncate group-hover:text-blue-700 dark:group-hover:text-blue-400 transition-colors">
                            {shop.name}
                          </h3>
                          <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                        </div>
                        <div className="flex items-center gap-3 font-mono text-xs text-[#868C98]">
                          <span className="inline-flex items-center gap-1">
                            <Package className="w-3.5 h-3.5" />
                            {shop.totalProducts || 0} SP
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
                            <strong className="text-[#0E1116] dark:text-white">
                              {shop.averageRating > 0 ? shop.averageRating.toFixed(1) : "5.0"}
                            </strong>
                          </span>
                        </div>
                      </div>
                    </div>

                    <p className="text-[#525866] dark:text-[#9CA3AF] text-sm line-clamp-2 mb-4 leading-relaxed">
                      {shop.description ||
                        "Gian hàng chính hãng cung cấp sản phẩm đa dạng trên ShopTTS."}
                    </p>
                  </div>

                  <div className="pt-4 border-t border-[var(--border-color)] flex items-center justify-between text-xs font-semibold text-[#0E1116] dark:text-white group-hover:text-blue-700 dark:group-hover:text-blue-400">
                    <span>Ghé thăm gian hàng</span>
                    <ArrowUpRight className="w-4 h-4" />
                  </div>
                </Link>
              </Tilt3D>
            ))}
          </div>
        )}

        {/* Quiet Seller Registration Bar */}
        <div className="mt-12 card p-6 sm:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#868C98] mb-1">
              MỞ RỘNG KINH DOANH
            </p>
            <h3 className="font-display text-xl font-bold text-[#0E1116] dark:text-white">
              Đăng ký mở gian hàng chính thức trên ShopTTS
            </h3>
            <p className="text-sm text-[#525866] dark:text-[#9CA3AF] mt-1">
              Miễn phí khởi tạo · Tích hợp sẵn ví đối soát và bảng phân tích doanh thu.
            </p>
          </div>
          <Link href="/account/shop-registration" className="btn-primary text-sm shrink-0">
            Đăng ký mở Shop
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </div>
  );
}
