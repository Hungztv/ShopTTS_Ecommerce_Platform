"use client";

import React, { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import ProductCard from "@/components/ui/ProductCard";
import FlashSaleCountdown from "@/components/ui/FlashSaleCountdown";
import Reveal from "@/components/ui/Reveal";
import { SectionHeader } from "./SectionHeader";
import type { Product } from "@/lib/services/public-api";
import { mapProduct, mapRecommendedProduct } from "@/lib/utils/product-mapper";
import {
  getHomeFeed,
  type RecommendedProduct,
  type PersonalizedHomeFeed,
} from "@/lib/services/behavior-service";
import { useAuth } from "@/contexts/AuthContext";

interface DynamicHomeSectionsProps {
  initialFlashDeals: Product[];
  initialTrending: Product[];
  initialNewArrivals: Product[];
}

type DiscoverySort = "featured" | "price-asc" | "rating-desc";

export default function DynamicHomeSections({
  initialFlashDeals,
  initialTrending,
  initialNewArrivals,
}: DynamicHomeSectionsProps) {
  const { user } = useAuth();
  const [flashDeals, setFlashDeals] = useState<any[]>(initialFlashDeals);
  const [trending, setTrending] = useState<any[]>(initialTrending);
  const [newArrivals, setNewArrivals] = useState<any[]>(initialNewArrivals);
  const [recommended, setRecommended] = useState<RecommendedProduct[]>([]);
  const [recentlyViewed, setRecentlyViewed] = useState<RecommendedProduct[]>([]);
  const [preferredCategories, setPreferredCategories] = useState<string[]>([]);
  const [hasPersonalizedData, setHasPersonalizedData] = useState(false);
  const [trendingSort, setTrendingSort] = useState<DiscoverySort>("featured");

  useEffect(() => {
    let isMounted = true;
    const loadFeed = async () => {
      try {
        const feed: PersonalizedHomeFeed | null = await getHomeFeed(10);
        if (!isMounted) return;

        if (feed) {
          setRecommended(
            feed.recommendedForYou && feed.recommendedForYou.length > 0
              ? feed.recommendedForYou
              : []
          );
          setRecentlyViewed(
            feed.recentlyViewed && feed.recentlyViewed.length > 0
              ? feed.recentlyViewed
              : []
          );

          if (feed.hasPersonalizedData) {
            setHasPersonalizedData(true);
            setPreferredCategories(feed.preferredCategories || []);
            setFlashDeals(
              feed.flashSale && feed.flashSale.length > 0
                ? feed.flashSale
                : initialFlashDeals
            );
            setNewArrivals(
              feed.newArrivals && feed.newArrivals.length > 0
                ? feed.newArrivals
                : initialNewArrivals
            );
            setTrending(
              feed.trending && feed.trending.length > 0
                ? feed.trending
                : initialTrending
            );
          } else {
            setHasPersonalizedData(false);
            setPreferredCategories([]);
            setFlashDeals(initialFlashDeals);
            setNewArrivals(initialNewArrivals);
            setTrending(initialTrending);
          }
        }
      } catch (err) {
        console.warn("[DynamicHomeSections] Error loading personalized feed:", err);
      }
    };

    loadFeed();
    return () => {
      isMounted = false;
    };
  }, [user?.id, initialFlashDeals, initialTrending, initialNewArrivals]);

  const sortedTrending = useMemo(() => {
    const list = [...trending];
    if (trendingSort === "price-asc") {
      return list.sort((a, b) => (a.price ?? 0) - (b.price ?? 0));
    }
    if (trendingSort === "rating-desc") {
      return list.sort(
        (a, b) =>
          (b.averageRating ?? b.averageScore ?? 0) -
          (a.averageRating ?? a.averageScore ?? 0)
      );
    }
    return list;
  }, [trending, trendingSort]);

  const renderCard = (item: any, showDealBar = false) => {
    if ("highlightBadge" in item || "averageScore" in item) {
      return (
        <ProductCard
          key={item.id}
          {...mapRecommendedProduct(item)}
          showDealBar={showDealBar}
        />
      );
    }
    return (
      <ProductCard
        key={item.id}
        {...mapProduct(item)}
        showDealBar={showDealBar}
      />
    );
  };

  return (
    <>
      {/* Personalized Recommendations */}
      {recommended.length > 0 && (
        <Reveal>
          <section className="py-8">
            <div className="max-w-7xl mx-auto px-4">
              <SectionHeader
                eyebrow="00 / GỢI Ý CÁ NHÂN HÓA"
                title="Dành riêng cho bạn"
                subtitle={
                  hasPersonalizedData && preferredCategories.length > 0
                    ? `Dựa trên danh mục bạn quan tâm: ${preferredCategories.join(", ")}`
                    : "Những lựa chọn có điểm đánh giá cao phù hợp nhất với bạn"
                }
                href="/products"
              />

              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
                {recommended.slice(0, 5).map((p) => renderCard(p))}
              </div>
            </div>
          </section>
        </Reveal>
      )}

      {/* 01 / Flash Sale */}
      <Reveal>
        <section className="py-8">
          <div className="max-w-7xl mx-auto px-4">
            <SectionHeader
              eyebrow="01 / FLASH SALE"
              title="Ưu đãi khung giờ vàng"
              subtitle="Giá tốt giới hạn số lượng · Cập nhật mỗi khung giờ"
              badge={<FlashSaleCountdown compact />}
              href="/deals"
            />

            {flashDeals.length > 0 ? (
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
                {flashDeals.slice(0, 5).map((product) => renderCard(product, true))}
              </div>
            ) : (
              <div className="card py-12 px-6 text-center text-sm text-[#525866] dark:text-[#9CA3AF]">
                Hiện chưa tải được danh sách Flash Sale từ máy chủ.{" "}
                <Link href="/products" className="text-blue-700 dark:text-blue-400 font-semibold hover:underline">
                  Xem toàn bộ sản phẩm
                </Link>
              </div>
            )}
          </div>
        </section>
      </Reveal>

      {/* 02 / New Arrivals */}
      <Reveal>
        <section className="py-8">
          <div className="max-w-7xl mx-auto px-4">
            <SectionHeader
              eyebrow="02 / MỚI LÊN KỆ"
              title="Hàng mới về hôm nay"
              subtitle="Sản phẩm chính hãng mới nhất từ các gian hàng đối tác"
              href="/products?sortBy=createdAt&sortOrder=desc"
            />
            {newArrivals.length > 0 ? (
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
                {newArrivals.slice(0, 5).map((product) => renderCard(product))}
              </div>
            ) : (
              <p className="text-center text-[#868C98] py-8 text-sm">
                Chưa có sản phẩm mới
              </p>
            )}
          </div>
        </section>
      </Reveal>

      {/* 03 / Trending */}
      <Reveal>
        <section className="py-8">
          <div className="max-w-7xl mx-auto px-4">
            <SectionHeader
              eyebrow="03 / XU HƯỚNG"
              title="Đang được quan tâm"
              subtitle="Top sản phẩm bán chạy và được đánh giá cao trên ShopTTS"
              rightSlot={
                <div className="inline-flex items-center p-1 rounded-lg bg-[var(--bg-primary)] border border-[var(--border-color)] text-xs font-semibold">
                  {[
                    { key: "featured" as const, label: "Nổi bật" },
                    { key: "price-asc" as const, label: "Giá tốt" },
                    { key: "rating-desc" as const, label: "Đánh giá cao" },
                  ].map((opt) => (
                    <button
                      key={opt.key}
                      onClick={() => setTrendingSort(opt.key)}
                      className={`px-2.5 py-1 rounded-md transition-colors cursor-pointer ${
                        trendingSort === opt.key
                          ? "bg-[#0E1116] dark:bg-white text-white dark:text-[#0E1116]"
                          : "text-[#525866] dark:text-[#9CA3AF] hover:text-[#0E1116] dark:hover:text-white"
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              }
              href="/products"
            />

            {sortedTrending.length > 0 ? (
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
                {sortedTrending.slice(0, 5).map((product) => renderCard(product))}
              </div>
            ) : (
              <p className="text-center text-[#868C98] py-8 text-sm">
                Chưa có sản phẩm xu hướng
              </p>
            )}
          </div>
        </section>
      </Reveal>

      {/* Recently Viewed */}
      {recentlyViewed.length > 0 && (
        <Reveal>
          <section className="py-8">
            <div className="max-w-7xl mx-auto px-4">
              <SectionHeader
                eyebrow="LỊCH SỬ XEM"
                title="Sản phẩm bạn vừa xem"
                subtitle="Quay lại nhanh các mẫu bạn vừa tham khảo"
              />
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
                {recentlyViewed.slice(0, 5).map((product) => renderCard(product))}
              </div>
            </div>
          </section>
        </Reveal>
      )}
    </>
  );
}
