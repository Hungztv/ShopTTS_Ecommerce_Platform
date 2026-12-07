"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import Link from "next/link";
import { ArrowUpRight, Move3D, Star } from "lucide-react";
import type { Product, Slider } from "@/lib/services/public-api";
import { formatPrice } from "@/lib/utils/product-mapper";

interface StageItem {
  id: number | string;
  code: string;
  category: string;
  title: string;
  subtitle: string;
  price?: number;
  originalPrice?: number;
  rating?: number;
  image?: string;
  href: string;
}

const ARCHITECTURAL_SHOWCASE: StageItem[] = [
  {
    id: "arch-01",
    code: "ED-01",
    category: "FLAGSHIP MOBILE",
    title: "Thiết bị di động & Âm thanh hi-res",
    subtitle: "Tuyển chọn chính hãng · Bảo hành điện tử 24 tháng",
    price: 24990000,
    originalPrice: 28990000,
    rating: 4.9,
    href: "/products",
  },
  {
    id: "arch-02",
    code: "ED-02",
    category: "WORKSTATION",
    title: "Laptop & Không gian làm việc tối giản",
    subtitle: "Hiệu năng bền bỉ cho lập trình, thiết kế và sáng tạo",
    price: 18490000,
    originalPrice: 21500000,
    rating: 4.8,
    href: "/products",
  },
  {
    id: "arch-03",
    code: "ED-03",
    category: "FLASH DROP",
    title: "Ưu đãi khung giờ vàng hôm nay",
    subtitle: "Giảm trực tiếp đến 50% · Giao nhanh toàn quốc",
    price: 1290000,
    originalPrice: 2490000,
    rating: 5.0,
    href: "/deals",
  },
];

interface HeroStage3DProps {
  featuredProducts?: Product[];
  sliders?: Slider[];
}

export default function HeroStage3D({
  featuredProducts = [],
  sliders = [],
}: HeroStage3DProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const stageRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const shadowRef = useRef<HTMLDivElement>(null);
  const sheenRef = useRef<HTMLDivElement>(null);

  const items: StageItem[] = (() => {
    if (featuredProducts.length >= 2) {
      return featuredProducts.slice(0, 3).map((p, idx) => ({
        id: p.id,
        code: `0${idx + 1}`,
        category: (p.categoryName || "TUYỂN CHỌN").toUpperCase(),
        title: p.name,
        subtitle: p.shopName ? `Phân phối bởi ${p.shopName}` : "Chính hãng ShopTTS",
        price: p.price,
        originalPrice:
          p.capitalPrice && p.capitalPrice > p.price ? p.capitalPrice : undefined,
        rating: p.averageRating || 4.9,
        image: p.image,
        href: p.slug ? `/products/${p.slug}` : `/products/${p.id}`,
      }));
    }
    if (sliders.length > 0) {
      return sliders.slice(0, 3).map((s, idx) => ({
        id: s.id,
        code: `0${idx + 1}`,
        category: "NỔI BẬT",
        title: s.title || s.name,
        subtitle: s.description || "Ưu đãi độc quyền tại ShopTTS",
        image: s.image,
        href: s.link || "/products",
      }));
    }
    return ARCHITECTURAL_SHOWCASE;
  })();

  const current = items[activeIndex % items.length];

  // Auto cycle gently every 6.5s
  useEffect(() => {
    if (items.length <= 1) return;
    const id = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % items.length);
    }, 6500);
    return () => clearInterval(id);
  }, [items.length]);

  // Smooth spring-damped 3D pointer interaction + idle subtle breathing
  const phys = useRef({
    rx: 5,
    ry: -8,
    targetRx: 5,
    targetRy: -8,
    gx: 35,
    gy: 25,
    targetGx: 35,
    targetGy: 25,
    hovering: false,
    rafId: 0,
  });

  const animate = useCallback((time: number) => {
    const p = phys.current;
    if (!p.hovering) {
      // Gentle physical levitation orbit when idle
      p.targetRx = Math.sin(time * 0.0009) * 4.5 + 3.5;
      p.targetRy = Math.cos(time * 0.0007) * 7.5 - 4;
      p.targetGx = 50 + Math.cos(time * 0.0007) * 28;
      p.targetGy = 35 + Math.sin(time * 0.0009) * 18;
    }

    p.rx += (p.targetRx - p.rx) * 0.085;
    p.ry += (p.targetRy - p.ry) * 0.085;
    p.gx += (p.targetGx - p.gx) * 0.1;
    p.gy += (p.targetGy - p.gy) * 0.1;

    if (cardRef.current) {
      cardRef.current.style.transform = `perspective(1200px) rotateX(${p.rx.toFixed(
        2
      )}deg) rotateY(${p.ry.toFixed(2)}deg)`;
    }
    if (shadowRef.current) {
      shadowRef.current.style.transform = `translate3d(${(-p.ry * 1.4).toFixed(
        1
      )}px, ${(p.rx * 1.2 + 24).toFixed(1)}px, 0) scale(0.92)`;
    }
    if (sheenRef.current) {
      sheenRef.current.style.background = `radial-gradient(circle 340px at ${p.gx.toFixed(
        1
      )}% ${p.gy.toFixed(1)}%, rgba(255,255,255,0.22), transparent 65%)`;
    }

    p.rafId = requestAnimationFrame(animate);
  }, []);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    phys.current.rafId = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(phys.current.rafId);
  }, [animate]);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === "touch" || !stageRef.current) return;
    const rect = stageRef.current.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width;
    const y = (e.clientY - rect.top) / rect.height;

    phys.current.hovering = true;
    phys.current.targetRy = (x - 0.5) * 24;
    phys.current.targetRx = (0.5 - y) * 18;
    phys.current.targetGx = x * 100;
    phys.current.targetGy = y * 100;
  };

  const handlePointerLeave = () => {
    phys.current.hovering = false;
  };

  const discount =
    current.originalPrice && current.price && current.originalPrice > current.price
      ? Math.round(((current.originalPrice - current.price) / current.originalPrice) * 100)
      : 0;

  return (
    <div
      ref={stageRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className="relative w-full min-h-[380px] sm:min-h-[430px] flex flex-col items-center justify-center select-none py-4"
    >
      {/* Subtle Architectural Floor Reticle */}
      <div
        aria-hidden="true"
        className="absolute inset-4 rounded-3xl border border-dashed border-slate-300/70 dark:border-white/10 pointer-events-none"
      />
      <div
        aria-hidden="true"
        className="absolute w-72 h-72 rounded-full border border-slate-300/50 dark:border-white/[0.06] pointer-events-none animate-orbit-slow"
        style={{ borderStyle: "dashed" }}
      />

      {/* Dynamic Floor Shadow shifted opposite tilt */}
      <div
        ref={shadowRef}
        aria-hidden="true"
        className="absolute w-[74%] h-20 rounded-full bg-slate-900/20 dark:bg-black/70 blur-2xl pointer-events-none"
      />

      {/* 3D Floating Spatial Assembly */}
      <div
        ref={cardRef}
        className="relative w-full max-w-[390px] preserve-3d will-change-transform"
      >
        {/* Main Physical Plinth (Z = 0) */}
        <div className="relative rounded-2xl bg-[#0E1116] dark:bg-[#14171F] text-white border border-white/12 shadow-[var(--shadow-3d)] overflow-hidden p-5 sm:p-6">
          {/* Dynamic Specular Sheen */}
          <div
            ref={sheenRef}
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-10"
          />

          {/* Top Hardware Bar */}
          <div className="flex items-center justify-between text-[11px] font-mono text-slate-400 pb-4 border-b border-white/10">
            <span className="inline-flex items-center gap-1.5 text-white/90">
              <span className="w-1.5 h-1.5 rounded-full bg-blue-500" />
              {current.category}
            </span>
            <span className="inline-flex items-center gap-1 text-slate-400">
              <Move3D className="w-3.5 h-3.5" />
              3D STAGE · {current.code}
            </span>
          </div>

          {/* Visual Frame (Z = 28px) */}
          <div
            className="relative mt-4 rounded-xl overflow-hidden aspect-[16/10] bg-[#161A24] border border-white/10"
            style={{ transform: "translateZ(28px)" }}
          >
            {current.image ? (
              <img
                src={current.image}
                alt={current.title}
                className="w-full h-full object-cover"
              />
            ) : (
              /* Bespoke Geometric 3D Wireframe Object when DB is offline */
              <div className="w-full h-full relative flex items-center justify-center overflow-hidden bg-[radial-gradient(circle_at_30%_20%,#1e3a8a_0%,#0e1116_68%)]">
                <div
                  className="w-36 h-36 rounded-2xl border border-white/25 bg-white/[0.04] backdrop-blur-xs shadow-2xl flex items-center justify-center relative"
                  style={{ transform: "rotateZ(12deg)" }}
                >
                  <div className="w-24 h-24 rounded-xl border border-blue-400/50 bg-blue-500/10 flex items-center justify-center">
                    <span className="font-mono text-2xl font-bold tracking-widest text-white/90">
                      {current.code}
                    </span>
                  </div>
                  <div className="absolute -top-2 -right-2 w-4 h-4 rounded-full bg-blue-500 ring-4 ring-blue-500/20" />
                  <div className="absolute -bottom-1.5 -left-1.5 w-3 h-3 rounded-sm bg-white/70" />
                </div>
                <div className="absolute bottom-3 left-3 font-mono text-[10px] tracking-widest text-white/50 uppercase">
                  SHOPTTS · ARCHIVE SERIES
                </div>
              </div>
            )}

            {discount > 0 && (
              <span className="absolute top-3 left-3 badge badge-sale">
                -{discount}%
              </span>
            )}
          </div>

          {/* Copy & Price Layer (Z = 42px) */}
          <div
            className="mt-4 space-y-2.5"
            style={{ transform: "translateZ(42px)" }}
          >
            <h3 className="font-display text-lg font-bold text-white leading-snug line-clamp-1">
              {current.title}
            </h3>
            <p className="text-xs text-slate-400 line-clamp-1">{current.subtitle}</p>

            <div className="pt-2 flex items-center justify-between gap-3">
              <div>
                {current.price ? (
                  <div className="flex items-baseline gap-2">
                    <span className="font-mono text-lg font-bold text-white tabular-nums">
                      {formatPrice(current.price)}
                    </span>
                    {current.originalPrice && (
                      <span className="font-mono text-xs text-slate-500 line-through tabular-nums">
                        {formatPrice(current.originalPrice)}
                      </span>
                    )}
                  </div>
                ) : (
                  <span className="font-mono text-xs uppercase tracking-wider text-slate-300">
                    Khám phá ngay
                  </span>
                )}
              </div>

              <Link
                href={current.href}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-white text-[#0E1116] hover:bg-blue-500 hover:text-white text-xs font-bold transition-colors shrink-0"
              >
                Xem
                <ArrowUpRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </div>

        {/* Floating Depth Spec Chip — Top Right (Z = 68px) */}
        {current.rating && (
          <div
            className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white dark:bg-[#191D26] text-[#0E1116] dark:text-white border border-slate-200 dark:border-white/15 shadow-xl absolute -top-3.5 -right-3.5 pointer-events-none"
            style={{ transform: "translateZ(68px)" }}
          >
            <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
            <span className="font-mono text-xs font-bold tabular-nums">
              {current.rating.toFixed(1)}
            </span>
            <span className="text-[10px] text-slate-400 font-medium">VERIFIED</span>
          </div>
        )}
      </div>

      {/* Minimal Numbered Stage Switcher */}
      {items.length > 1 && (
        <div className="relative z-20 flex items-center gap-1.5 mt-6">
          {items.map((item, idx) => (
            <button
              key={item.id}
              onClick={() => setActiveIndex(idx)}
              className={`px-3 py-1 rounded-lg font-mono text-[11px] font-bold transition-all cursor-pointer border ${
                idx === activeIndex
                  ? "bg-[#0E1116] dark:bg-white text-white dark:text-[#0E1116] border-transparent"
                  : "bg-white/80 dark:bg-white/5 text-slate-500 dark:text-slate-400 border-slate-200 dark:border-white/10 hover:border-slate-400"
              }`}
            >
              0{idx + 1}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
