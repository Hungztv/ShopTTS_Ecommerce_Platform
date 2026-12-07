import React from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

interface SectionHeaderProps {
  icon?: React.ElementType;
  iconColor?: string;
  eyebrow?: string;
  title: string;
  subtitle?: string;
  href?: string;
  badge?: React.ReactNode;
  rightSlot?: React.ReactNode;
}

/**
 * Editorial typographic section header — hairline rule, monospace eyebrow, tight display heading.
 * Replaces generic AI-template rounded gradient icon boxes.
 */
export function SectionHeader({
  eyebrow,
  title,
  subtitle,
  href,
  badge,
  rightSlot,
}: SectionHeaderProps) {
  return (
    <div className="pt-5 border-t border-[var(--border-color)] flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
      <div className="space-y-1.5">
        {eyebrow && (
          <p className="font-mono text-[11px] font-semibold uppercase tracking-[0.14em] text-[#868C98]">
            {eyebrow}
          </p>
        )}
        <div className="flex items-center gap-3 flex-wrap">
          <h2 className="font-display text-2xl sm:text-[28px] font-extrabold text-[#0E1116] dark:text-white tracking-[-0.025em] leading-tight">
            {title}
          </h2>
          {badge}
        </div>
        {subtitle && (
          <p className="text-xs sm:text-sm text-[#525866] dark:text-[#9CA3AF]">
            {subtitle}
          </p>
        )}
      </div>

      <div className="flex items-center gap-3 self-start sm:self-end shrink-0">
        {rightSlot}
        {href && (
          <Link
            href={href}
            className="group inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-[#0E1116] dark:text-white hover:text-blue-700 dark:hover:text-blue-400 transition-colors"
          >
            <span>Xem tất cả</span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
          </Link>
        )}
      </div>
    </div>
  );
}
