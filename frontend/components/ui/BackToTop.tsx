"use client";

import { useEffect, useState } from "react";
import { ArrowUp } from "lucide-react";

export default function BackToTop() {
  const [visible, setVisible] = useState(false);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    const onScroll = () => {
      const scrollTop = window.scrollY;
      const docHeight =
        document.documentElement.scrollHeight - window.innerHeight;
      const pct = docHeight > 0 ? Math.min(100, (scrollTop / docHeight) * 100) : 0;
      setProgress(pct);
      setVisible(scrollTop > 360);
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  if (!visible) return null;

  return (
    <button
      onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
      aria-label="Lên đầu trang"
      className="fixed bottom-6 left-6 z-40 w-11 h-11 rounded-full p-[2.5px] shadow-lg transition-all duration-300 hover:scale-110 active:scale-95 cursor-pointer"
      style={{
        background: `conic-gradient(#2563eb ${progress}%, rgba(148,163,184,0.25) ${progress}%)`,
      }}
    >
      <span className="w-full h-full rounded-full bg-white dark:bg-[#111520] text-slate-700 dark:text-slate-200 flex items-center justify-center">
        <ArrowUp className="w-4 h-4" />
      </span>
    </button>
  );
}
