import Link from "next/link";
import { ShieldCheck, Star, Package, ArrowUpRight } from "lucide-react";
import type { ShopPublic } from "@/lib/services/public-api";
import Tilt3D from "@/components/ui/Tilt3D";
import { SectionHeader } from "./SectionHeader";

interface FeaturedShopsSectionProps {
  shops: ShopPublic[];
}

export default function FeaturedShopsSection({ shops }: FeaturedShopsSectionProps) {
  if (!shops || shops.length === 0) return null;

  return (
    <section className="py-10">
      <div className="max-w-7xl mx-auto px-4">
        <SectionHeader
          eyebrow="04 / ĐỐI TÁC XÁC THỰC"
          title="Gian hàng chính hãng nổi bật"
          subtitle="Các cửa hàng được kiểm duyệt chất lượng và bảo hành minh bạch"
          href="/shops"
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {shops.slice(0, 4).map((shop) => (
            <Tilt3D key={shop.id} maxTilt={5} scale={1.012} glareOpacity={0.12} className="rounded-2xl">
              <Link
                href={`/shops/${shop.slug}`}
                className="card group p-5 flex flex-col justify-between gap-4 h-full"
              >
                <div>
                  <div className="flex items-center gap-3.5">
                    <div className="w-12 h-12 rounded-xl overflow-hidden bg-[#0E1116] dark:bg-white text-white dark:text-[#0E1116] flex items-center justify-center font-display font-extrabold text-lg shrink-0 border border-[var(--border-color)]">
                      {shop.logoUrl ? (
                        <img
                          src={shop.logoUrl}
                          alt={shop.name}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        shop.name.charAt(0).toUpperCase()
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-1.5">
                        <h3 className="font-display font-bold text-sm sm:text-base text-[#0E1116] dark:text-white truncate group-hover:text-blue-700 dark:group-hover:text-blue-400 transition-colors">
                          {shop.name}
                        </h3>
                        <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                      </div>
                      <div className="flex items-center gap-3 mt-1 font-mono text-[11px] text-[#868C98]">
                        <span className="inline-flex items-center gap-1">
                          <Star className="w-3 h-3 text-amber-500 fill-amber-500" />
                          <strong className="text-[#0E1116] dark:text-slate-200">
                            {shop.averageRating > 0 ? shop.averageRating.toFixed(1) : "5.0"}
                          </strong>
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Package className="w-3 h-3" />
                          {shop.totalProducts || 0} SP
                        </span>
                      </div>
                    </div>
                  </div>

                  <p className="text-xs text-[#525866] dark:text-[#9CA3AF] line-clamp-2 mt-3.5 leading-relaxed">
                    {shop.description ||
                      "Gian hàng chính hãng trên ShopTTS, cam kết chất lượng và giao hàng toàn quốc."}
                  </p>
                </div>

                <div className="pt-3 border-t border-[var(--border-color)] flex items-center justify-between text-xs font-semibold text-[#0E1116] dark:text-white group-hover:text-blue-700 dark:group-hover:text-blue-400 transition-colors">
                  <span>Ghé thăm gian hàng</span>
                  <ArrowUpRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                </div>
              </Link>
            </Tilt3D>
          ))}
        </div>
      </div>
    </section>
  );
}
