"use client";

import { useEffect, useState } from "react";

interface FlashSaleCountdownProps {
  compact?: boolean;
  dark?: boolean;
}

function getTimeUntilNextSlot() {
  const now = new Date();
  // Next 6-hour flash sale cycle (00:00, 06:00, 12:00, 18:00, 24:00)
  const nextSlotHour = Math.ceil((now.getHours() + 1) / 6) * 6;
  const target = new Date(now);
  target.setHours(nextSlotHour, 0, 0, 0);
  const diff = Math.max(0, Math.floor((target.getTime() - now.getTime()) / 1000));
  const hours = Math.floor(diff / 3600);
  const minutes = Math.floor((diff % 3600) / 60);
  const seconds = diff % 60;
  return {
    hours: String(hours).padStart(2, "0"),
    minutes: String(minutes).padStart(2, "0"),
    seconds: String(seconds).padStart(2, "0"),
  };
}

export default function FlashSaleCountdown({
  compact = false,
  dark = false,
}: FlashSaleCountdownProps) {
  const [time, setTime] = useState<{ hours: string; minutes: string; seconds: string } | null>(
    null
  );

  useEffect(() => {
    setTime(getTimeUntilNextSlot());
    const id = setInterval(() => {
      setTime(getTimeUntilNextSlot());
    }, 1000);
    return () => clearInterval(id);
  }, []);

  const display = time ?? { hours: "02", minutes: "45", seconds: "00" };

  const boxClass = dark
    ? "bg-white/15 border border-white/20 text-white"
    : "bg-slate-900 dark:bg-rose-500/20 dark:border dark:border-rose-500/30 text-white dark:text-rose-300";

  const sizeClass = compact
    ? "min-w-[28px] h-7 px-1.5 text-xs rounded-md"
    : "min-w-[36px] h-9 px-2 text-sm sm:text-base rounded-lg";

  return (
    <div className="inline-flex items-center gap-1 font-mono font-bold tabular-nums" aria-label="Thời gian còn lại của Flash Sale">
      <span className={`${boxClass} ${sizeClass} inline-flex items-center justify-center`}>
        {display.hours}
      </span>
      <span className={dark ? "text-white/70" : "text-rose-500 font-extrabold"}>:</span>
      <span className={`${boxClass} ${sizeClass} inline-flex items-center justify-center`}>
        {display.minutes}
      </span>
      <span className={dark ? "text-white/70" : "text-rose-500 font-extrabold"}>:</span>
      <span className={`${boxClass} ${sizeClass} inline-flex items-center justify-center`}>
        {display.seconds}
      </span>
    </div>
  );
}
