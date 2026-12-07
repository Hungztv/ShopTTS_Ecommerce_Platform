"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  LayoutGrid,
  Smartphone,
  Laptop,
  Tablet,
  Headphones,
  Watch,
  Cable,
  Tv,
  Camera,
  Gamepad2,
  Home,
  Package,
  Shirt,
} from "lucide-react";
import { categoriesPublicService, type Category } from "@/lib/services/public-api";

function getCategoryIcon(name: string) {
  const lower = name.toLowerCase();
  if (lower.includes("điện thoại") || lower.includes("phone")) return Smartphone;
  if (lower.includes("laptop") || lower.includes("máy tính")) return Laptop;
  if (lower.includes("tablet") || lower.includes("bảng")) return Tablet;
  if (lower.includes("tai nghe") || lower.includes("âm thanh") || lower.includes("headphone"))
    return Headphones;
  if (lower.includes("đồng hồ") || lower.includes("watch")) return Watch;
  if (lower.includes("phụ kiện") || lower.includes("sạc") || lower.includes("accessory"))
    return Cable;
  if (lower.includes("tv") || lower.includes("tivi") || lower.includes("màn hình")) return Tv;
  if (lower.includes("máy ảnh") || lower.includes("camera")) return Camera;
  if (lower.includes("gaming") || lower.includes("game")) return Gamepad2;
  if (lower.includes("gia dụng") || lower.includes("nhà") || lower.includes("home")) return Home;
  if (lower.includes("thời trang") || lower.includes("áo") || lower.includes("fashion"))
    return Shirt;
  return Package;
}

export default function CategoryNav() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;
    categoriesPublicService
      .getAll()
      .then((data) => {
        if (isMounted) setCategories(data || []);
      })
      .catch(() => {})
      .finally(() => {
        if (isMounted) setLoading(false);
      });
    return () => {
      isMounted = false;
    };
  }, []);

  if (loading || categories.length === 0) return null;

  return (
    <section className="py-4 bg-[var(--bg-secondary)]">
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-0.5">
          <Link
            href="/products"
            className="shrink-0 inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-[#0E1116] dark:bg-white text-white dark:text-[#0E1116] text-xs font-semibold hover:bg-blue-700 dark:hover:bg-blue-600 dark:hover:text-white transition-colors"
          >
            <LayoutGrid className="w-3.5 h-3.5" />
            Tất cả
          </Link>

          {categories.map((category) => {
            const Icon = getCategoryIcon(category.name);
            return (
              <Link
                key={category.id}
                href={`/products?category=${category.id}`}
                className="shrink-0 inline-flex items-center gap-2 px-3.5 py-2 rounded-lg bg-[var(--bg-primary)] border border-[var(--border-color)] hover:border-[#0E1116] dark:hover:border-white text-[#525866] dark:text-[#A1A7B3] hover:text-[#0E1116] dark:hover:text-white text-xs font-semibold transition-colors"
              >
                {category.image ? (
                  <img
                    src={category.image}
                    alt=""
                    className="w-4 h-4 rounded object-cover shrink-0"
                  />
                ) : (
                  <Icon className="w-3.5 h-3.5 shrink-0" />
                )}
                <span>{category.name}</span>
                {typeof category.productCount === "number" && category.productCount > 0 && (
                  <span className="font-mono text-[10px] text-[#868C98]">
                    {category.productCount}
                  </span>
                )}
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
