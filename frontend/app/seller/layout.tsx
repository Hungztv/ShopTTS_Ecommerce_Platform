"use client";

import { ReactNode, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";
import SellerSidebar from "@/components/seller/SellerSidebar";

export default function SellerLayout({ children }: { children: ReactNode }) {
  const { user, isAuthenticated, isLoading, refreshUserRoles } = useAuth();
  const router = useRouter();
  const hasRefreshedRoles = useRef(false);
  const [isRefreshingRoles, setIsRefreshingRoles] = useState(false);

  const isSeller =
    user?.roles?.some(
      (role) => role.toLowerCase() === "seller" || role.toLowerCase() === "admin"
    ) ?? false;

  useEffect(() => {
    if (isLoading || isRefreshingRoles) return;

    if (!isAuthenticated) {
      router.push("/login");
      return;
    }

    if (!isSeller && !hasRefreshedRoles.current) {
      hasRefreshedRoles.current = true;
      const timer = window.setTimeout(() => setIsRefreshingRoles(true), 0);
      refreshUserRoles().finally(() => {
        window.clearTimeout(timer);
        setIsRefreshingRoles(false);
      });
      return;
    }

    if (!isSeller) {
      router.push("/account");
    }
  }, [
    isLoading,
    isAuthenticated,
    isSeller,
    router,
    refreshUserRoles,
    isRefreshingRoles,
  ]);

  if (isLoading || isRefreshingRoles) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[var(--bg-secondary)]">
        <div className="flex flex-col items-center gap-3">
          <div className="w-9 h-9 border-2 border-slate-300 border-t-[#0E1116] dark:border-slate-700 dark:border-t-white rounded-full animate-spin" />
          <p className="text-xs font-mono text-[#868C98]">ĐANG TẢI KÊNH NGƯỜI BÁN...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated || !isSeller) return null;

  return (
    <div className="min-h-screen bg-[var(--bg-secondary)]">
      <SellerSidebar />
      <main className="lg:ml-64 transition-all duration-300 relative z-10">
        {children}
      </main>
    </div>
  );
}
