import Link from "next/link";
import HeroBanner from "@/components/ui/HeroBanner";
import CategoryNav from "@/components/ui/CategoryNav";
import VoucherVault from "@/components/ui/VoucherVault";
import Reveal from "@/components/ui/Reveal";
import { ArrowRight, Store } from "lucide-react";
import {
  productsPublicService,
  shopsPublicService,
} from "@/lib/services/public-api";
import DynamicHomeSections from "./components/DynamicHomeSections";
import FeaturedShopsSection from "./components/FeaturedShopsSection";

export const dynamic = "force-dynamic";

export default async function Home() {
  const [flashRes, trendingRes, newRes, shopsRes] = await Promise.all([
    productsPublicService.getAll({
      pageSize: 8,
      sortBy: "price",
      sortOrder: "asc",
    }),
    productsPublicService.getAll({ pageSize: 8, page: 2 }),
    productsPublicService.getAll({
      pageSize: 8,
      sortBy: "createdAt",
      sortOrder: "desc",
    }),
    shopsPublicService.getAll(),
  ]);

  const flashDeals = flashRes.items || [];
  const trendingProducts = trendingRes.items || [];
  const newArrivals = newRes.items || [];
  const featuredShops = shopsRes || [];

  const stageProducts =
    newArrivals.length > 0
      ? newArrivals.slice(0, 3)
      : flashDeals.slice(0, 3);

  return (
    <div className="bg-[var(--bg-secondary)]">
      {/* Editorial Hero + Interactive 3D Stage */}
      <HeroBanner featuredProducts={stageProducts} />

      {/* Minimal Category Rail */}
      <CategoryNav />

      {/* 3D Tactile Voucher Strip */}
      <Reveal>
        <VoucherVault />
      </Reveal>

      {/* Dynamic Storefront Sections */}
      <DynamicHomeSections
        initialFlashDeals={flashDeals}
        initialTrending={trendingProducts}
        initialNewArrivals={newArrivals}
      />

      {/* Verified Partner Shops with 3D Tilt */}
      <Reveal>
        <FeaturedShopsSection shops={featuredShops} />
      </Reveal>

      {/* Architectural Split Closing Band (Light/Paper — no dark-box stacking) */}
      <Reveal>
        <section className="py-12 border-t border-[var(--border-color)] bg-[var(--bg-primary)]">
          <div className="max-w-7xl mx-auto px-4">
            <div className="grid md:grid-cols-12 gap-8 items-end">
              <div className="md:col-span-8 space-y-2.5">
                <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#868C98]">
                  DÀNH CHO NHÀ BÁN HÀNG & ĐỐI TÁC
                </p>
                <h2 className="font-display text-2xl sm:text-4xl font-extrabold text-[#0E1116] dark:text-white tracking-[-0.03em] leading-tight">
                  Đưa gian hàng của bạn tiếp cận hàng triệu khách mua thực.
                </h2>
                <p className="text-sm text-[#525866] dark:text-[#9CA3AF] max-w-xl">
                  Không phí duy trì cố định, đối soát minh bạch qua hệ thống Ví Người Bán và công cụ phân tích đơn hàng thời gian thực.
                </p>
              </div>
              <div className="md:col-span-4 flex flex-wrap md:justify-end gap-3">
                <Link href="/products" className="btn-secondary text-sm">
                  Xem toàn bộ sản phẩm
                </Link>
                <Link href="/account/shop-registration" className="btn-primary text-sm">
                  <Store className="w-4 h-4" />
                  Mở Shop ngay
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>
          </div>
        </section>
      </Reveal>
    </div>
  );
}
