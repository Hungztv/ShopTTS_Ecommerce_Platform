"use client";

import { useState, useEffect } from "react";
import { ArrowRight, Search, Flame, MessageSquare } from "lucide-react";
import Link from "next/link";
import {
  slidersPublicService,
  type Slider,
  type Product,
} from "@/lib/services/public-api";
import FlashSaleCountdown from "@/components/ui/FlashSaleCountdown";
import HeroStage3D from "@/components/ui/HeroStage3D";
import { useStorefrontUI } from "@/contexts/StorefrontUIContext";

interface HeroBannerProps {
  featuredProducts?: Product[];
}

export default function HeroBanner({ featuredProducts = [] }: HeroBannerProps) {
  const [sliders, setSliders] = useState<Slider[]>([]);
  const { openCommandSearch, openChatbot } = useStorefrontUI();

  useEffect(() => {
    let isMounted = true;
    slidersPublicService
      .getActive()
      .then((data) => {
        if (isMounted) setSliders(data || []);
      })
      .catch(() => {});
    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <section className="relative bg-[var(--bg-secondary)] border-b border-[var(--border-color)] overflow-hidden">
      <div className="atelier-grid-bg">
        <div className="max-w-7xl mx-auto px-4 py-10 sm:py-14 lg:py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center">
            {/* Left Editorial Thesis (7 cols) */}
            <div className="lg:col-span-7 space-y-6">
              {/* Quiet Monospace Eyebrow */}
              <div className="inline-flex items-center gap-3 text-[11px] font-mono font-semibold uppercase tracking-[0.14em] text-slate-500 dark:text-slate-400">
                <span className="inline-flex items-center gap-1.5 text-[#0E1116] dark:text-white">
                  <span className="w-2 h-2 rounded-full bg-blue-600" />
                  SHOPTTS FLAGSHIP
                </span>
                <span className="text-slate-300 dark:text-slate-700">/</span>
                <span>CHÍNH HÃNG · ĐA GIAN HÀNG</span>
              </div>

              {/* Bold Editorial Headline */}
              <h1 className="font-display text-4xl sm:text-5xl lg:text-[54px] font-extrabold text-[#0E1116] dark:text-white leading-[1.06] tracking-[-0.035em] max-w-2xl">
                Mua đúng món cần.
                <br />
                <span className="text-slate-400 dark:text-slate-500">
                  Minh bạch từng mức giá.
                </span>
              </h1>

              {/* Plain, Grounded Copy */}
              <p className="text-sm sm:text-base text-[#525866] dark:text-[#A1A7B3] leading-relaxed max-w-xl">
                Tập hợp các gian hàng xác thực với công cụ so sánh trực tiếp, tìm kiếm tức thì và tư vấn theo ngân sách — không quảng cáo rườm rà.
              </p>

              {/* Primary & Secondary Actions */}
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Link href="/products" className="btn-primary text-sm px-6 py-3.5">
                  Khám phá danh mục
                  <ArrowRight className="w-4 h-4" />
                </Link>

                <button
                  onClick={openCommandSearch}
                  className="btn-secondary text-sm px-5 py-3.5"
                >
                  <Search className="w-4 h-4 text-slate-400" />
                  <span>Tìm nhanh</span>
                  <kbd className="ml-1 px-1.5 py-0.5 text-[10px] font-mono rounded bg-slate-100 dark:bg-slate-800 text-slate-500 border border-slate-200 dark:border-slate-700">
                    ⌘K
                  </kbd>
                </button>

                <button
                  onClick={() =>
                    openChatbot("Tư vấn giúp tôi chọn sản phẩm phù hợp nhất theo ngân sách")
                  }
                  className="inline-flex items-center gap-1.5 px-3.5 py-3 text-sm font-semibold text-slate-600 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400 transition-colors cursor-pointer"
                >
                  <MessageSquare className="w-4 h-4" />
                  Hỏi trợ lý
                </button>
              </div>

              {/* Minimal Live Flash Sale Strip */}
              <div className="pt-4 border-t border-[var(--border-color)] flex flex-wrap items-center justify-between gap-4 max-w-xl">
                <Link
                  href="/deals"
                  className="group inline-flex items-center gap-3"
                >
                  <span className="inline-flex items-center gap-1.5 font-mono text-xs font-bold uppercase tracking-wider text-red-600 dark:text-red-400">
                    <Flame className="w-3.5 h-3.5" />
                    Flash Sale
                  </span>
                  <FlashSaleCountdown compact />
                  <span className="text-xs font-semibold text-slate-600 dark:text-slate-300 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors inline-flex items-center gap-1">
                    Giảm đến 50%
                    <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                  </span>
                </Link>
              </div>
            </div>

            {/* Right Interactive 3D Stage (5 cols) */}
            <div className="lg:col-span-5">
              <HeroStage3D featuredProducts={featuredProducts} sliders={sliders} />
            </div>
          </div>
        </div>
      </div>

      {/* Single Hairline Specification Strip (Replaces Cliché 4-Card Trust Grid) */}
      <div className="border-t border-[var(--border-color)] bg-[var(--bg-primary)]">
        <div className="max-w-7xl mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-x-6 gap-y-2 text-[11px] font-mono uppercase tracking-[0.08em] text-[#525866] dark:text-[#9CA3AF]">
          <span>01 · FREESHIP ĐƠN TỪ 500.000Đ</span>
          <span>02 · 100% GIAN HÀNG XÁC THỰC</span>
          <span>03 · ĐỔI TRẢ MINH BẠCH 30 NGÀY</span>
          <span>04 · TRẢ GÓP 0% LÃI SUẤT</span>
        </div>
      </div>
    </section>
  );
}
