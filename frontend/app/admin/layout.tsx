"use client";

import { ReactNode, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";
import Sidebar from "@/components/admin/Sidebar";

export default function AdminLayout({ children }: { children: ReactNode }) {
  const { user, isAuthenticated, isLoading } = useAuth();
  const router = useRouter();
  const isAdmin =
    user?.roles?.some((role) => role.toLowerCase() === "admin") ?? false;

  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      router.push("/login");
      return;
    }

    if (!isLoading && isAuthenticated && !isAdmin) {
      router.push("/");
    }
  }, [isLoading, isAuthenticated, isAdmin, router]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[var(--bg-secondary)]">
        <div className="flex flex-col items-center gap-3">
          <div className="w-9 h-9 border-2 border-slate-300 border-t-[#0E1116] dark:border-slate-700 dark:border-t-white rounded-full animate-spin" />
          <p className="text-xs font-mono text-[#868C98]">ĐANG TẢI HỆ THỐNG...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated || !isAdmin) return null;

  return (
    <div className="min-h-screen bg-[var(--bg-secondary)]">
      <Sidebar />
      <main className="lg:ml-64 transition-all duration-300 relative z-10">
        {children}
      </main>
    </div>
  );
}
