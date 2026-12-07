"use client";

import React, { useRef, useEffect, useCallback } from "react";

interface Tilt3DProps {
  children: React.ReactNode;
  className?: string;
  /** Maximum tilt angle in degrees (subtle 4-8 feels physical, not gimmicky) */
  maxTilt?: number;
  /** Perspective depth in px */
  perspective?: number;
  /** Subtle hover elevation scale */
  scale?: number;
  /** Enable pointer-tracking specular glass glare */
  glare?: boolean;
  /** Maximum opacity of the glare overlay */
  glareOpacity?: number;
  /** Disable tilt when needed */
  disabled?: boolean;
}

/**
 * Physics-damped 3D spatial tilt container using requestAnimationFrame lerp.
 * Zero idle CPU: stops its rAF loop automatically once the spring settles.
 */
export default function Tilt3D({
  children,
  className = "",
  maxTilt = 6,
  perspective = 1100,
  scale = 1.012,
  glare = true,
  glareOpacity = 0.14,
  disabled = false,
}: Tilt3DProps) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const glareRef = useRef<HTMLDivElement>(null);

  const state = useRef({
    rx: 0,
    ry: 0,
    s: 1,
    gx: 50,
    gy: 50,
    go: 0,
    targetRx: 0,
    targetRy: 0,
    targetS: 1,
    targetGx: 50,
    targetGy: 50,
    targetGo: 0,
    rafId: 0,
    running: false,
    reducedMotion: false,
  });

  useEffect(() => {
    if (typeof window !== "undefined") {
      state.current.reducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
      ).matches;
    }
    return () => {
      if (state.current.rafId) cancelAnimationFrame(state.current.rafId);
    };
  }, []);

  const tick = useCallback(() => {
    const st = state.current;
    const el = wrapRef.current;
    if (!el) {
      st.running = false;
      return;
    }

    const lerp = 0.12;
    st.rx += (st.targetRx - st.rx) * lerp;
    st.ry += (st.targetRy - st.ry) * lerp;
    st.s += (st.targetS - st.s) * lerp;
    st.gx += (st.targetGx - st.gx) * 0.16;
    st.gy += (st.targetGy - st.gy) * 0.16;
    st.go += (st.targetGo - st.go) * 0.14;

    el.style.transform = `perspective(${perspective}px) rotateX(${st.rx.toFixed(
      3
    )}deg) rotateY(${st.ry.toFixed(3)}deg) scale3d(${st.s.toFixed(4)}, ${st.s.toFixed(
      4
    )}, 1)`;

    if (glareRef.current) {
      glareRef.current.style.opacity = st.go.toFixed(3);
      glareRef.current.style.background = `radial-gradient(circle 280px at ${st.gx.toFixed(
        1
      )}% ${st.gy.toFixed(1)}%, rgba(255,255,255,0.65), transparent 72%)`;
    }

    const settled =
      Math.abs(st.targetRx - st.rx) < 0.015 &&
      Math.abs(st.targetRy - st.ry) < 0.015 &&
      Math.abs(st.targetS - st.s) < 0.0005 &&
      Math.abs(st.targetGo - st.go) < 0.003;

    if (settled) {
      st.rx = st.targetRx;
      st.ry = st.targetRy;
      st.s = st.targetS;
      st.go = st.targetGo;
      if (st.targetRx === 0 && st.targetRy === 0 && st.targetS === 1) {
        el.style.transform = "";
      }
      if (glareRef.current && st.targetGo === 0) {
        glareRef.current.style.opacity = "0";
      }
      st.running = false;
      return;
    }

    st.rafId = requestAnimationFrame(tick);
  }, [perspective]);

  const startLoop = useCallback(() => {
    const st = state.current;
    if (!st.running) {
      st.running = true;
      st.rafId = requestAnimationFrame(tick);
    }
  }, [tick]);

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (disabled || state.current.reducedMotion || e.pointerType === "touch") return;
    const el = wrapRef.current;
    if (!el) return;

    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;

    const st = state.current;
    st.targetRy = (px - 0.5) * 2 * maxTilt;
    st.targetRx = (0.5 - py) * 2 * maxTilt;
    st.targetS = scale;
    st.targetGx = px * 100;
    st.targetGy = py * 100;
    st.targetGo = glare ? glareOpacity : 0;
    startLoop();
  };

  const handlePointerLeave = () => {
    const st = state.current;
    st.targetRx = 0;
    st.targetRy = 0;
    st.targetS = 1;
    st.targetGo = 0;
    startLoop();
  };

  return (
    <div
      ref={wrapRef}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className={`relative preserve-3d will-change-transform ${className}`}
    >
      {children}
      {glare && (
        <div
          ref={glareRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-[inherit] opacity-0 mix-blend-overlay z-20"
        />
      )}
    </div>
  );
}
