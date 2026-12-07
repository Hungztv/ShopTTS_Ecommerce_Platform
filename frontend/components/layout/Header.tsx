"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import {
  Search,
  ShoppingBag,
  User,
  Heart,
  Menu,
  X,
  ChevronDown,
  Moon,
  Sun,
  Package,
  LogOut,
  Settings,
  Store,
  ShieldCheck,
  ArrowRight,
  Command,
  ArrowLeftRight,
} from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { useCart } from "@/contexts/CartContext";
import { useWishlist } from "@/contexts/WishlistContext";
import { useCompare } from "@/contexts/CompareContext";
import { useStorefrontUI } from "@/contexts/StorefrontUIContext";
import { useTheme } from "@/components/theme-provider";
import NotificationBell from "@/components/layout/NotificationBell";
import { categoriesService } from "@/lib/services/admin/categories-service";
import type { Category } from "@/lib/services/admin/dashboard-service";

export default function Header() {
  const pathname = usePathname();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const [isCategoryOpen, setIsCategoryOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const [categories, setCategories] = useState<Category[]>([]);
  const [isCategoriesLoading, setIsCategoriesLoading] = useState(true);

  const { user, isAuthenticated, signOut } = useAuth();
  const { cartCount } = useCart();
  const { wishlistCount } = useWishlist();
  const { compareCount } = useCompare();
  const { openCartDrawer, openCommandSearch } = useStorefrontUI();
  const { resolvedTheme, setTheme } = useTheme();

  const handleSignOut = async () => {
    await signOut();
    setIsUserMenuOpen(false);
  };

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 10);
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    let isMounted = true;
    categoriesService
      .getAll()
      .then((data) => {
        if (isMounted) setCategories(data.filter((item) => !item.isDeleted));
      })
      .catch(() => {})
      .finally(() => {
        if (isMounted) setIsCategoriesLoading(false);
      });
    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (!target.closest("[data-dropdown='user']")) setIsUserMenuOpen(false);
      if (!target.closest("[data-dropdown='category']")) setIsCategoryOpen(false);
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  return (
    <header
      className={`sticky top-0 z-50 transition-all duration-200 border-b ${
        isScrolled
          ? "bg-white/90 dark:bg-[#0A0B0E]/90 backdrop-blur-xl border-[var(--border-color)]"
          : "bg-[var(--bg-primary)] border-[var(--border-color)]"
      }`}
    >
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex items-center justify-between h-16 gap-4">
          {/* Brand Wordmark */}
          <Link href="/" className="flex items-center gap-2.5 shrink-0 group">
            <div className="w-8 h-8 rounded-lg overflow-hidden border border-[var(--border-color)]">
              <Image
                src="/logo.png"
                alt="ShopTTS"
                width={32}
                height={32}
                className="w-full h-full object-cover"
                priority
              />
            </div>
            <span className="font-display text-lg font-extrabold tracking-tight text-[#0E1116] dark:text-white">
              SHOPTTS
            </span>
          </Link>

          {/* Clean Text Navigation */}
          <nav className="hidden lg:flex items-center gap-1">
            <div className="relative" data-dropdown="category">
              <button
                onClick={() => setIsCategoryOpen((v) => !v)}
                className="flex items-center gap-1 px-3 py-2 text-sm font-medium text-[#525866] dark:text-[#A1A7B3] hover:text-[#0E1116] dark:hover:text-white transition-colors cursor-pointer"
              >
                Danh mục
                <ChevronDown
                  className={`w-3.5 h-3.5 transition-transform duration-200 ${
                    isCategoryOpen ? "rotate-180" : ""
                  }`}
                />
              </button>

              {isCategoryOpen && (
                <div className="absolute left-0 top-full mt-2 w-64 bg-[var(--bg-primary)] rounded-xl shadow-xl border border-[var(--border-color)] p-1.5 animate-fade-in-down z-50">
                  <Link
                    href="/products"
                    onClick={() => setIsCategoryOpen(false)}
                    className="flex items-center justify-between px-3 py-2 text-xs font-mono font-bold uppercase tracking-wider text-[#0E1116] dark:text-white hover:bg-[var(--bg-secondary)] rounded-lg mb-1"
                  >
                    <span>Tất cả sản phẩm</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                  <div className="h-px bg-[var(--border-color)] my-1" />
                  <div className="max-h-72 overflow-y-auto space-y-0.5">
                    {isCategoriesLoading ? (
                      <div className="px-3 py-3 text-xs text-slate-400">Đang tải...</div>
                    ) : categories.length === 0 ? (
                      <div className="px-3 py-3 text-xs text-slate-400">Chưa có danh mục</div>
                    ) : (
                      categories.map((cat) => (
                        <Link
                          key={cat.id}
                          href={`/products?category=${cat.id}`}
                          onClick={() => setIsCategoryOpen(false)}
                          className="block px-3 py-2 text-sm text-[#525866] dark:text-[#A1A7B3] hover:text-[#0E1116] dark:hover:text-white hover:bg-[var(--bg-secondary)] rounded-lg transition-colors truncate"
                        >
                          {cat.name}
                        </Link>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            {[
              { href: "/products", label: "Sản phẩm" },
              { href: "/shops", label: "Gian hàng" },
              { href: "/deals", label: "Flash Sale", accent: true },
              { href: "/contact", label: "Hỗ trợ" },
            ].map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className={`px-3 py-2 text-sm font-medium transition-colors relative ${
                  isActive(item.href)
                    ? "text-[#0E1116] dark:text-white font-semibold"
                    : item.accent
                    ? "text-red-600 dark:text-red-400 hover:text-red-700"
                    : "text-[#525866] dark:text-[#A1A7B3] hover:text-[#0E1116] dark:hover:text-white"
                }`}
              >
                {item.label}
                {isActive(item.href) && (
                  <span className="absolute left-3 right-3 -bottom-[19px] h-[2px] bg-[#0E1116] dark:bg-white" />
                )}
              </Link>
            ))}
          </nav>

          {/* Compact Command Search Trigger */}
          <button
            onClick={openCommandSearch}
            className="hidden md:flex flex-1 max-w-xs xl:max-w-sm items-center gap-2.5 h-9 px-3 rounded-lg bg-[var(--bg-secondary)] border border-[var(--border-color)] hover:border-[var(--border-strong)] text-left transition-colors cursor-pointer"
          >
            <Search className="w-3.5 h-3.5 text-slate-400 shrink-0" />
            <span className="flex-1 text-xs text-slate-500 dark:text-slate-400 truncate">
              Tìm sản phẩm, gian hàng...
            </span>
            <kbd className="inline-flex items-center gap-0.5 px-1.5 py-0.5 text-[10px] font-mono text-slate-500 bg-[var(--bg-primary)] rounded border border-[var(--border-color)]">
              <Command className="w-2.5 h-2.5" />K
            </kbd>
          </button>

          {/* Right Controls */}
          <div className="flex items-center gap-1">
            <button
              onClick={openCommandSearch}
              className="md:hidden p-2 rounded-lg text-[#525866] dark:text-[#A1A7B3] hover:bg-[var(--bg-secondary)]"
              aria-label="Tìm kiếm"
            >
              <Search className="w-4.5 h-4.5" />
            </button>

            <button
              onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
              className="p-2 rounded-lg text-[#525866] dark:text-[#A1A7B3] hover:text-[#0E1116] dark:hover:text-white hover:bg-[var(--bg-secondary)] transition-colors cursor-pointer"
              aria-label="Đổi giao diện Sáng/Tối"
            >
              {resolvedTheme === "dark" ? (
                <Sun className="w-4 h-4" />
              ) : (
                <Moon className="w-4 h-4" />
              )}
            </button>

            {compareCount > 0 && (
              <Link
                href="/compare"
                className="hidden sm:inline-flex relative p-2 rounded-lg text-[#525866] dark:text-[#A1A7B3] hover:bg-[var(--bg-secondary)] transition-colors"
                title="So sánh"
              >
                <ArrowLeftRight className="w-4 h-4" />
                <span className="absolute -top-0.5 -right-0.5 min-w-[16px] h-4 px-1 bg-[#0E1116] dark:bg-white text-white dark:text-[#0E1116] text-[10px] rounded-full flex items-center justify-center font-mono font-bold">
                  {compareCount}
                </span>
              </Link>
            )}

            {isAuthenticated && <NotificationBell />}

            <Link
              href="/account/wishlist"
              className="relative p-2 rounded-lg text-[#525866] dark:text-[#A1A7B3] hover:text-[#0E1116] dark:hover:text-white hover:bg-[var(--bg-secondary)] transition-colors"
              aria-label="Yêu thích"
            >
              <Heart className="w-4 h-4" />
              {wishlistCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 min-w-[16px] h-4 px-1 bg-red-600 text-white text-[10px] rounded-full flex items-center justify-center font-mono font-bold">
                  {wishlistCount > 99 ? "99+" : wishlistCount}
                </span>
              )}
            </Link>

            {/* Quick Cart Drawer */}
            <button
              onClick={openCartDrawer}
              className="inline-flex items-center gap-1.5 h-9 px-3 rounded-lg bg-[#0E1116] dark:bg-white text-white dark:text-[#0E1116] hover:bg-blue-700 dark:hover:bg-blue-500 dark:hover:text-white text-xs font-semibold transition-colors cursor-pointer"
              aria-label="Mở giỏ hàng"
            >
              <ShoppingBag className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Giỏ</span>
              <span className="font-mono text-[11px] opacity-90">
                ({cartCount > 99 ? "99+" : cartCount})
              </span>
            </button>

            {/* User Menu */}
            <div className="relative" data-dropdown="user">
              <button
                onClick={() => setIsUserMenuOpen((v) => !v)}
                className="w-9 h-9 rounded-lg border border-[var(--border-color)] hover:border-[var(--border-strong)] flex items-center justify-center text-[#0E1116] dark:text-white font-mono text-xs font-bold transition-colors cursor-pointer"
                aria-label="Tài khoản"
              >
                {isAuthenticated && user?.metadata?.full_name ? (
                  user.metadata.full_name.charAt(0).toUpperCase()
                ) : (
                  <User className="w-4 h-4" />
                )}
              </button>

              {isUserMenuOpen && (
                <div className="absolute right-0 top-full mt-2 w-56 bg-[var(--bg-primary)] rounded-xl shadow-xl border border-[var(--border-color)] p-1.5 animate-fade-in-down z-50">
                  {isAuthenticated ? (
                    <>
                      <div className="px-3 py-2 border-b border-[var(--border-color)] mb-1">
                        <p className="font-semibold text-[#0E1116] dark:text-white text-sm truncate">
                          {user?.metadata?.full_name || "Thành viên"}
                        </p>
                        <p className="text-xs text-slate-400 truncate">{user?.email}</p>
                      </div>
                      {[
                        { icon: User, label: "Tài khoản", href: "/account" },
                        { icon: Package, label: "Đơn hàng", href: "/account/orders" },
                        { icon: Settings, label: "Cài đặt", href: "/account/settings" },
                      ].map((item) => (
                        <Link
                          key={item.href}
                          href={item.href}
                          className="flex items-center gap-2.5 px-3 py-2 text-sm text-[#525866] dark:text-[#A1A7B3] hover:text-[#0E1116] dark:hover:text-white hover:bg-[var(--bg-secondary)] rounded-lg transition-colors"
                          onClick={() => setIsUserMenuOpen(false)}
                        >
                          <item.icon className="w-4 h-4" />
                          {item.label}
                        </Link>
                      ))}
                      {user?.roles?.some(
                        (r) =>
                          r.toLowerCase() === "seller" || r.toLowerCase() === "admin"
                      ) && (
                        <Link
                          href="/seller/analytics"
                          className="flex items-center gap-2.5 px-3 py-2 text-sm text-emerald-700 dark:text-emerald-400 hover:bg-[var(--bg-secondary)] rounded-lg font-medium"
                          onClick={() => setIsUserMenuOpen(false)}
                        >
                          <Store className="w-4 h-4" />
                          Seller Center
                        </Link>
                      )}
                      {user?.roles?.some((r) => r.toLowerCase() === "admin") && (
                        <Link
                          href="/admin"
                          className="flex items-center gap-2.5 px-3 py-2 text-sm text-blue-700 dark:text-blue-400 hover:bg-[var(--bg-secondary)] rounded-lg font-medium"
                          onClick={() => setIsUserMenuOpen(false)}
                        >
                          <ShieldCheck className="w-4 h-4" />
                          Admin Panel
                        </Link>
                      )}
                      <button
                        onClick={handleSignOut}
                        className="w-full flex items-center gap-2.5 px-3 py-2 text-sm text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30 rounded-lg mt-1 border-t border-[var(--border-color)] pt-2 cursor-pointer"
                      >
                        <LogOut className="w-4 h-4" />
                        Đăng xuất
                      </button>
                    </>
                  ) : (
                    <div className="space-y-1.5 p-1">
                      <Link
                        href="/login"
                        className="btn-primary w-full text-xs py-2.5"
                        onClick={() => setIsUserMenuOpen(false)}
                      >
                        Đăng nhập
                      </Link>
                      <Link
                        href="/register"
                        className="btn-secondary w-full text-xs py-2.5"
                        onClick={() => setIsUserMenuOpen(false)}
                      >
                        Đăng ký
                      </Link>
                    </div>
                  )}
                </div>
              )}
            </div>

            <button
              onClick={() => setIsMenuOpen((v) => !v)}
              className="lg:hidden p-2 rounded-lg text-[#525866] dark:text-[#A1A7B3] hover:bg-[var(--bg-secondary)]"
              aria-label="Menu"
            >
              {isMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Nav */}
      {isMenuOpen && (
        <div className="lg:hidden border-t border-[var(--border-color)] bg-[var(--bg-primary)] animate-fade-in-down">
          <nav className="max-w-7xl mx-auto px-4 py-3 space-y-1">
            {[
              { label: "Trang chủ", href: "/" },
              { label: "Sản phẩm", href: "/products" },
              { label: "Gian hàng", href: "/shops" },
              { label: "Flash Sale", href: "/deals" },
              { label: "So sánh", href: "/compare" },
              { label: "Liên hệ", href: "/contact" },
            ].map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="block px-3 py-2.5 rounded-lg text-sm font-medium text-[#0E1116] dark:text-white hover:bg-[var(--bg-secondary)]"
                onClick={() => setIsMenuOpen(false)}
              >
                {item.label}
              </Link>
            ))}
          </nav>
        </div>
      )}
    </header>
  );
}
