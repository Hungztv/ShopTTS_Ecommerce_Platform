"use client";

import { useEffect } from "react";
import { useRouter, usePathname } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/contexts/AuthContext";
import {
  User,
  Package,
  Settings,
  LogOut,
  ChevronRight,
  Store,
  Heart,
  ArrowLeft,
} from "lucide-react";

const menuItems = [
  { href: "/account", label: "Hồ sơ tài khoản", icon: User, exact: true },
  { href: "/account/orders", label: "Đơn hàng của tôi", icon: Package },
  { href: "/account/wishlist", label: "Sản phẩm yêu thích", icon: Heart },
  { href: "/account/shop-registration", label: "Đăng ký bán hàng", icon: Store },
  { href: "/account/shop", label: "Shop của tôi", icon: Store },
  { href: "/account/settings", label: "Cài đặt", icon: Settings },
];

export default function AccountLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, isLoading, isAuthenticated, signOut } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.push("/login?redirect=" + encodeURIComponent(pathname));
    }
  }, [isLoading, isAuthenticated, router, pathname]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[var(--bg-secondary)]">
        <div className="animate-spin rounded-full h-9 w-9 border-2 border-slate-300 border-t-[#0E1116] dark:border-slate-700 dark:border-t-white" />
      </div>
    );
  }

  if (!isAuthenticated) return null;

  const handleSignOut = async () => {
    await signOut();
    router.push("/");
  };

  return (
    <div className="min-h-screen bg-[var(--bg-secondary)]">
      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8 pb-5 border-b border-[var(--border-color)] flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#868C98]">
              KHÁCH HÀNG · SHOPTTS
            </p>
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#0E1116] dark:text-white mt-1">
              Tài khoản của tôi
            </h1>
            <p className="text-sm text-[#525866] dark:text-[#9CA3AF] mt-0.5">
              {user?.metadata?.full_name || user?.email}
            </p>
          </div>
          <Link href="/" className="btn-secondary text-xs py-2.5 px-4 self-start sm:self-auto">
            <ArrowLeft className="w-3.5 h-3.5" />
            Về trang chủ
          </Link>
        </div>

        <div className="flex flex-col lg:flex-row gap-8">
          {/* Sidebar */}
          <aside className="lg:w-64 shrink-0">
            <nav className="card p-2 space-y-0.5">
              {menuItems.map((item) => {
                const isActive = item.exact
                  ? pathname === item.href
                  : pathname.startsWith(item.href);

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm transition-colors ${
                      isActive
                        ? "bg-[#0E1116] dark:bg-white text-white dark:text-[#0E1116] font-semibold"
                        : "text-[#525866] dark:text-[#A1A7B3] hover:text-[#0E1116] dark:hover:text-white hover:bg-[var(--bg-secondary)]"
                    }`}
                  >
                    <item.icon className="w-4 h-4 shrink-0" />
                    <span className="flex-1 truncate">{item.label}</span>
                    <ChevronRight className="w-3.5 h-3.5 opacity-60" />
                  </Link>
                );
              })}

              <div className="pt-2 mt-2 border-t border-[var(--border-color)]">
                <button
                  onClick={handleSignOut}
                  className="flex items-center gap-3 px-3.5 py-2.5 w-full rounded-lg text-left text-sm font-medium text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors cursor-pointer"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Đăng xuất</span>
                </button>
              </div>
            </nav>
          </aside>

          {/* Main Content */}
          <main className="flex-1 min-w-0">{children}</main>
        </div>
      </div>
    </div>
  );
}
