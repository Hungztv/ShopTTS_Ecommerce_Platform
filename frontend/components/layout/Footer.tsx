"use client";

import { ArrowUpRight, Send, Check } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { toast } from "sonner";

const footerLinks = {
  discover: [
    { label: "Tất cả sản phẩm", href: "/products" },
    { label: "Flash Sale hôm nay", href: "/deals" },
    { label: "Hệ thống gian hàng", href: "/shops" },
    { label: "So sánh sản phẩm", href: "/compare" },
  ],
  sellers: [
    { label: "Đăng ký mở Shop", href: "/account/shop-registration" },
    { label: "Kênh Người Bán", href: "/seller/analytics" },
    { label: "Quản lý đơn hàng", href: "/seller/orders" },
    { label: "Ví người bán", href: "/seller/wallet" },
  ],
  support: [
    { label: "Liên hệ & Hỗ trợ", href: "/contact" },
    { label: "Đơn hàng của tôi", href: "/account/orders" },
    { label: "Danh sách yêu thích", href: "/account/wishlist" },
    { label: "Cài đặt tài khoản", href: "/account/settings" },
  ],
};

export default function Footer() {
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubscribed(true);
    setEmail("");
    toast.success("Đã đăng ký nhận thông báo ưu đãi! Mã SHOPTTS50K đã sẵn sàng.");
    setTimeout(() => setSubscribed(false), 4000);
  };

  return (
    <footer className="bg-[#0B0D10] text-slate-300 border-t border-white/10">
      <div className="max-w-7xl mx-auto px-4 py-14">
        {/* Top Editorial Row: Brand + Clean Inline Newsletter */}
        <div className="pb-12 border-b border-white/10 flex flex-col lg:flex-row lg:items-end justify-between gap-8">
          <div className="max-w-md space-y-3">
            <Link href="/" className="font-display text-2xl font-extrabold tracking-tight text-white">
              SHOPTTS
            </Link>
            <p className="text-sm text-slate-400 leading-relaxed">
              Sàn thương mại điện tử đa gian hàng với công cụ so sánh trực quan, kiểm duyệt chính hãng và trợ lý mua sắm theo nhu cầu thực tế.
            </p>
          </div>

          <form onSubmit={handleSubscribe} className="w-full lg:w-auto lg:min-w-[380px]">
            <label className="block font-mono text-[11px] uppercase tracking-[0.14em] text-slate-400 mb-2">
              Nhận lịch Flash Sale & Mã giảm 50K
            </label>
            <div className="flex gap-2">
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="email@domain.com"
                required
                className="flex-1 px-3.5 py-2.5 rounded-lg bg-white/[0.05] border border-white/12 focus:border-blue-500 outline-none text-white text-sm placeholder:text-slate-500"
              />
              <button
                type="submit"
                className="px-4 py-2.5 rounded-lg bg-white text-[#0E1116] hover:bg-blue-600 hover:text-white font-semibold text-sm transition-colors inline-flex items-center gap-1.5 cursor-pointer shrink-0"
              >
                {subscribed ? (
                  <>
                    <Check className="w-4 h-4" />
                    Đã lưu
                  </>
                ) : (
                  <>
                    Đăng ký
                    <Send className="w-3.5 h-3.5" />
                  </>
                )}
              </button>
            </div>
          </form>
        </div>

        {/* Directory Columns */}
        <div className="py-12 grid grid-cols-2 md:grid-cols-4 gap-8">
          <div className="col-span-2 md:col-span-1 space-y-2.5 text-xs text-slate-400">
            <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-slate-500 mb-3">
              Liên hệ
            </p>
            <p>
              Hotline: <strong className="font-mono text-white">1900 1234 56</strong>
            </p>
            <p>support@shoptts.vn</p>
            <p className="text-slate-500">Yên Nghĩa, Hà Đông, Hà Nội</p>
          </div>

          <div>
            <h4 className="font-mono text-[11px] uppercase tracking-[0.14em] text-slate-500 mb-3.5">
              Khám phá
            </h4>
            <ul className="space-y-2.5 text-sm">
              {footerLinks.discover.map((link) => (
                <li key={link.label}>
                  <Link
                    href={link.href}
                    className="text-slate-400 hover:text-white transition-colors inline-flex items-center gap-1 group"
                  >
                    {link.label}
                    <ArrowUpRight className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity" />
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="font-mono text-[11px] uppercase tracking-[0.14em] text-slate-500 mb-3.5">
              Kênh Người Bán
            </h4>
            <ul className="space-y-2.5 text-sm">
              {footerLinks.sellers.map((link) => (
                <li key={link.label}>
                  <Link
                    href={link.href}
                    className="text-slate-400 hover:text-white transition-colors inline-flex items-center gap-1 group"
                  >
                    {link.label}
                    <ArrowUpRight className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity" />
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="font-mono text-[11px] uppercase tracking-[0.14em] text-slate-500 mb-3.5">
              Tài khoản
            </h4>
            <ul className="space-y-2.5 text-sm">
              {footerLinks.support.map((link) => (
                <li key={link.label}>
                  <Link
                    href={link.href}
                    className="text-slate-400 hover:text-white transition-colors inline-flex items-center gap-1 group"
                  >
                    {link.label}
                    <ArrowUpRight className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity" />
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Colophon */}
        <div className="pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-500">
          <p className="font-mono">© {new Date().getFullYear()} SHOPTTS</p>
          <div className="flex items-center gap-5">
            <Link href="/contact" className="hover:text-slate-300 transition-colors">
              Điều khoản
            </Link>
            <Link href="/contact" className="hover:text-slate-300 transition-colors">
              Bảo mật
            </Link>
            <Link href="/contact" className="hover:text-slate-300 transition-colors">
              Đổi trả 30 ngày
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
