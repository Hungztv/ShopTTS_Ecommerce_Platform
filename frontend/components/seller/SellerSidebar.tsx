"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Store,
  Package,
  ShoppingCart,
  Wallet,
  ChevronLeft,
  Menu,
  LogOut,
  Moon,
  Sun,
  ArrowLeft,
  BarChart3,
} from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { useTheme } from "@/components/theme-provider";

const menuItems = [
  { name: "Thống kê & Tổng quan", href: "/seller/analytics", icon: BarChart3 },
  { name: "Thông tin Shop", href: "/seller/shop", icon: Store },
  { name: "Sản phẩm", href: "/seller/products", icon: Package },
  { name: "Đơn hàng", href: "/seller/orders", icon: ShoppingCart },
  { name: "Ví & Đảm bảo", href: "/seller/wallet", icon: Wallet },
];

export default function SellerSidebar() {
  const pathname = usePathname();
  const { user, signOut } = useAuth();
  const { resolvedTheme, setTheme } = useTheme();
  const [collapsed, setCollapsed] = useState(false);

  return (
    <aside
      className={`fixed left-0 top-0 z-40 h-screen bg-[var(--bg-primary)] border-r border-[var(--border-color)] transition-all duration-300 flex flex-col ${
        collapsed ? "w-20" : "w-64"
      }`}
    >
      {/* Header */}
      <div className="flex items-center justify-between h-16 px-4 border-b border-[var(--border-color)] shrink-0">
        {!collapsed && (
          <Link href="/seller/analytics" className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-[#0E1116] dark:bg-white text-white dark:text-[#0E1116] flex items-center justify-center">
              <Store className="w-4 h-4" />
            </div>
            <div className="leading-none">
              <span className="font-display font-extrabold text-sm text-[#0E1116] dark:text-white tracking-tight">
                SHOPTTS
              </span>
              <span className="block font-mono text-[10px] text-emerald-700 dark:text-emerald-400 mt-0.5">
                SELLER CENTER
              </span>
            </div>
          </Link>
        )}
        <button
          onClick={() => setCollapsed((v) => !v)}
          className="p-2 rounded-lg text-[#525866] dark:text-[#9CA3AF] hover:bg-[var(--bg-secondary)] transition-colors cursor-pointer"
          aria-label="Thu gọn thanh bên"
        >
          {collapsed ? <Menu className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
        </button>
      </div>

      {/* Menu */}
      <nav className="flex-1 p-3 space-y-0.5 overflow-y-auto">
        {menuItems.map((item) => {
          const isActive =
            pathname === item.href || pathname?.startsWith(item.href + "/");

          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors ${
                isActive
                  ? "bg-[#0E1116] dark:bg-white text-white dark:text-[#0E1116] font-semibold"
                  : "text-[#525866] dark:text-[#A1A7B3] hover:text-[#0E1116] dark:hover:text-white hover:bg-[var(--bg-secondary)]"
              } ${collapsed ? "justify-center" : ""}`}
              title={collapsed ? item.name : ""}
            >
              <item.icon className="w-4 h-4 shrink-0" />
              {!collapsed && <span className="truncate">{item.name}</span>}
            </Link>
          );
        })}

        <div className="pt-3 mt-3 border-t border-[var(--border-color)]">
          <Link
            href="/"
            className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-[#868C98] hover:text-[#0E1116] dark:hover:text-white hover:bg-[var(--bg-secondary)] transition-colors ${
              collapsed ? "justify-center" : ""
            }`}
            title={collapsed ? "Về trang chủ" : ""}
          >
            <ArrowLeft className="w-4 h-4 shrink-0" />
            {!collapsed && <span>Về cửa hàng</span>}
          </Link>
        </div>
      </nav>

      {/* Footer */}
      <div className="p-3 border-t border-[var(--border-color)] space-y-1 shrink-0">
        <button
          onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
          className={`flex items-center gap-3 w-full px-3 py-2 rounded-lg text-sm text-[#525866] dark:text-[#A1A7B3] hover:bg-[var(--bg-secondary)] transition-colors cursor-pointer ${
            collapsed ? "justify-center" : ""
          }`}
        >
          {resolvedTheme === "dark" ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          {!collapsed && <span>{resolvedTheme === "dark" ? "Chế độ sáng" : "Chế độ tối"}</span>}
        </button>

        {!collapsed && user && (
          <div className="flex items-center gap-2.5 px-3 py-2">
            <div className="w-7 h-7 rounded-md bg-[var(--bg-secondary)] border border-[var(--border-color)] flex items-center justify-center font-mono text-xs font-bold text-[#0E1116] dark:text-white shrink-0">
              {user.email?.[0]?.toUpperCase() || "S"}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-semibold text-[#0E1116] dark:text-white truncate">
                {user.metadata?.full_name || "Seller"}
              </p>
              <p className="text-[11px] text-[#868C98] truncate">{user.email}</p>
            </div>
          </div>
        )}

        <button
          onClick={signOut}
          className={`flex items-center gap-3 w-full px-3 py-2 rounded-lg text-sm text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors cursor-pointer ${
            collapsed ? "justify-center" : ""
          }`}
        >
          <LogOut className="w-4 h-4" />
          {!collapsed && <span>Đăng xuất</span>}
        </button>
      </div>
    </aside>
  );
}
