import React from "react";
import { ProductGridSkeleton } from "./components/ProductGridSkeleton";

export default function Loading() {
  return (
    <div className="bg-[var(--bg-secondary)] min-h-screen py-5">
      {/* Bento Hero Skeleton */}
      <div className="max-w-7xl mx-auto px-4 mb-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <div className="lg:col-span-8 h-[340px] rounded-3xl skeleton" />
          <div className="lg:col-span-4 grid gap-4">
            <div className="h-[162px] rounded-3xl skeleton" />
            <div className="h-[162px] rounded-3xl skeleton" />
          </div>
        </div>
      </div>

      {/* Category Rail Skeleton */}
      <div className="max-w-7xl mx-auto px-4 mb-8 flex gap-2.5 overflow-hidden">
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="w-32 h-10 rounded-2xl skeleton shrink-0" />
        ))}
      </div>

      {/* Section Skeleton */}
      <div className="max-w-7xl mx-auto px-4 py-6">
        <div className="h-7 skeleton w-56 mb-6" />
        <ProductGridSkeleton count={5} />
      </div>
    </div>
  );
}
