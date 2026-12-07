"use client";

import { useEffect, useState } from "react";
import { Copy, Check } from "lucide-react";
import { getActiveCoupons, type ChatCoupon } from "@/lib/services/chatbot-service";
import { formatPrice } from "@/lib/utils/product-mapper";
import Tilt3D from "@/components/ui/Tilt3D";
import { toast } from "sonner";

const FALLBACK_VOUCHERS: ChatCoupon[] = [
  {
    code: "SHOPTTS50K",
    name: "Đơn hàng đầu tiên",
    description: "Áp dụng toàn sàn",
    discount: "50.000đ",
    minOrder: 300000,
    expiresAt: "Hôm nay",
    remaining: 42,
  },
  {
    code: "FREESHIPMAX",
    name: "Hỗ trợ vận chuyển",
    description: "Giao nhanh toàn quốc",
    discount: "30.000đ",
    minOrder: 199000,
    expiresAt: "Trong tuần",
    remaining: 88,
  },
  {
    code: "TECHWEEK10",
    name: "Nhóm hàng công nghệ",
    description: "Điện thoại, Laptop & Phụ kiện",
    discount: "10%",
    minOrder: 1000000,
    expiresAt: "Có hạn",
    remaining: 19,
  },
  {
    code: "VIPMEMBER",
    name: "Thanh toán trực tuyến",
    description: "Giảm trực tiếp vào đơn",
    discount: "120.000đ",
    minOrder: 1500000,
    expiresAt: "Tháng này",
    remaining: 25,
  },
];

const SAVED_KEY = "shoptts_saved_vouchers";

export default function VoucherVault() {
  const [coupons, setCoupons] = useState<ChatCoupon[]>([]);
  const [savedCodes, setSavedCodes] = useState<string[]>([]);
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(SAVED_KEY);
      if (saved) setSavedCodes(JSON.parse(saved));
    } catch {}

    let isMounted = true;
    getActiveCoupons()
      .then((data) => {
        if (!isMounted) return;
        setCoupons(data && data.length > 0 ? data.slice(0, 4) : FALLBACK_VOUCHERS);
      })
      .catch(() => {
        if (isMounted) setCoupons(FALLBACK_VOUCHERS);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  const handleCopy = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code);
    } catch {}

    setCopiedCode(code);
    setTimeout(() => setCopiedCode(null), 2000);

    if (!savedCodes.includes(code)) {
      const next = [...savedCodes, code];
      setSavedCodes(next);
      try {
        localStorage.setItem(SAVED_KEY, JSON.stringify(next));
      } catch {}
    }
    toast.success(`Đã sao chép mã ${code} — dùng trực tiếp tại bước thanh toán.`);
  };

  if (coupons.length === 0) return null;

  return (
    <section className="py-8">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex items-end justify-between gap-4 mb-5">
          <div>
            <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#868C98]">
              MÃ ƯU ĐÃI HIỆN HÀNH
            </p>
            <h2 className="font-display text-xl sm:text-2xl font-extrabold text-[#0E1116] dark:text-white mt-1">
              Voucher áp dụng ngay
            </h2>
          </div>
          <span className="hidden sm:inline font-mono text-[11px] text-[#868C98]">
            CHẠM ĐỂ SAO CHÉP
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
          {coupons.map((coupon, idx) => {
            const isCopied = copiedCode === coupon.code;
            const isSaved = savedCodes.includes(coupon.code);
            const isHighlight = idx === 0;

            return (
              <Tilt3D key={coupon.code} maxTilt={7} scale={1.015} glareOpacity={0.18} className="rounded-xl">
                <div className="voucher-ticket flex rounded-xl bg-[var(--bg-primary)] border border-[var(--border-color)] hover:border-[var(--border-strong)] overflow-hidden transition-colors">
                  {/* Left Stub */}
                  <div
                    className={`w-24 shrink-0 p-3 flex flex-col items-center justify-center text-center border-r border-dashed ${
                      isHighlight
                        ? "bg-[#0E1116] dark:bg-white text-white dark:text-[#0E1116] border-white/25 dark:border-black/20"
                        : "bg-[var(--bg-secondary)] text-[#0E1116] dark:text-white border-[var(--border-strong)]"
                    }`}
                  >
                    <span className="font-mono text-[9px] uppercase tracking-widest opacity-70">
                      GIẢM
                    </span>
                    <span className="font-mono font-bold text-sm mt-0.5 tabular-nums">
                      {coupon.discount}
                    </span>
                  </div>

                  {/* Right Details */}
                  <div className="flex-1 p-3.5 flex flex-col justify-between min-w-0">
                    <div>
                      <div className="flex items-center justify-between gap-1">
                        <span className="font-mono text-xs font-bold text-blue-700 dark:text-blue-400 truncate">
                          {coupon.code}
                        </span>
                        {coupon.remaining > 0 && (
                          <span className="font-mono text-[10px] text-[#868C98] shrink-0">
                            ×{coupon.remaining}
                          </span>
                        )}
                      </div>
                      <p className="text-xs font-semibold text-[#0E1116] dark:text-white truncate mt-0.5">
                        {coupon.name}
                      </p>
                      <p className="text-[11px] text-[#868C98] mt-0.5 truncate">
                        {coupon.minOrder > 0
                          ? `Đơn từ ${formatPrice(coupon.minOrder)}`
                          : "Không yêu cầu tối thiểu"}
                      </p>
                    </div>

                    <button
                      onClick={() => handleCopy(coupon.code)}
                      className={`mt-2.5 w-full py-1.5 px-2.5 rounded-lg text-[11px] font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                        isCopied
                          ? "bg-emerald-700 text-white"
                          : isSaved
                          ? "bg-[var(--bg-secondary)] text-[#0E1116] dark:text-white border border-[var(--border-strong)]"
                          : "bg-[#0E1116] dark:bg-white text-white dark:text-[#0E1116] hover:bg-blue-700 dark:hover:bg-blue-500 dark:hover:text-white"
                      }`}
                    >
                      {isCopied ? (
                        <>
                          <Check className="w-3 h-3" />
                          Đã sao chép
                        </>
                      ) : isSaved ? (
                        <>
                          <Copy className="w-3 h-3" />
                          Đã lưu · Chép lại
                        </>
                      ) : (
                        <>
                          <Copy className="w-3 h-3" />
                          Sao chép mã
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </Tilt3D>
            );
          })}
        </div>
      </div>
    </section>
  );
}
