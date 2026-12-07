"use client";

import { useEffect, useRef, useState, ReactNode } from "react";

type RevealVariant = "flip-up" | "tilt-left" | "tilt-right" | "zoom-depth";

interface ScrollReveal3DProps {
  children: ReactNode;
  className?: string;
  delay?: number;
  variant?: RevealVariant;
  durationMs?: number;
}

const HIDDEN_TRANSFORMS: Record<RevealVariant, string> = {
  "flip-up": "perspective(1200px) rotateX(10deg) translate3d(0, 32px, 0) scale(0.96)",
  "tilt-left": "perspective(1200px) rotateY(-8deg) rotateX(5deg) translate3d(-24px, 20px, 0) scale(0.96)",
  "tilt-right": "perspective(1200px) rotateY(8deg) rotateX(5deg) translate3d(24px, 20px, 0) scale(0.96)",
  "zoom-depth": "perspective(1200px) translate3d(0, 24px, -60px) scale(0.92)",
};

const VISIBLE_TRANSFORM = "perspective(1200px) rotateX(0deg) rotateY(0deg) translate3d(0, 0, 0) scale(1)";

/**
 * Lightweight GPU-composited 3D scroll-reveal wrapper using IntersectionObserver.
 * Animates perspective + rotation + depth without React scroll-loop re-renders.
 */
export function ScrollReveal3D({
  children,
  className = "",
  delay = 0,
  variant = "flip-up",
  durationMs = 700,
}: ScrollReveal3DProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    if (
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      setVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setVisible(true);
            observer.unobserve(entry.target);
          }
        }
      },
      { threshold: 0.08, rootMargin: "0px 0px -24px 0px" }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      className={className}
      style={{
        transform: visible ? VISIBLE_TRANSFORM : HIDDEN_TRANSFORMS[variant],
        opacity: visible ? 1 : 0,
        transformOrigin: "center bottom",
        transitionProperty: "transform, opacity",
        transitionDuration: `${durationMs}ms`,
        transitionDelay: `${delay}ms`,
        transitionTimingFunction: "cubic-bezier(0.16, 1, 0.3, 1)",
        willChange: visible ? "auto" : "transform, opacity",
      }}
    >
      {children}
    </div>
  );
}

interface Hero3DStageProps {
  children: ReactNode;
  className?: string;
}

/**
 * Wraps the Hero Showreel stage with direct-DOM scroll depth + subtle desktop cursor 3D tilt.
 * Runs via requestAnimationFrame with zero React re-renders so Lenis stays 120fps.
 */
export function Hero3DStage({ children, className = "" }: Hero3DStageProps) {
  const stageRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    let mouseRotX = 0;
    let mouseRotY = 0;
    let scrollProgress = 0;
    let rafId = 0;
    let dirty = true;

    const isFinePointer = window.matchMedia("(pointer: fine)").matches;

    const applyTransform = () => {
      rafId = 0;
      if (!el) return;
      const scrollTiltX = -scrollProgress * 6;
      const scrollScale = 1 - scrollProgress * 0.045;
      const scrollTranslateY = scrollProgress * -16;
      const rotX = scrollTiltX + mouseRotX;
      const rotY = mouseRotY;

      el.style.transform = `perspective(1200px) rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg) translate3d(0, ${scrollTranslateY.toFixed(1)}px, 0) scale(${scrollScale.toFixed(4)})`;
    };

    const scheduleFrame = () => {
      if (!rafId) {
        rafId = window.requestAnimationFrame(applyTransform);
      }
    };

    const onScroll = () => {
      const y = window.scrollY || 0;
      scrollProgress = Math.min(1, Math.max(0, y / 620));
      scheduleFrame();
    };

    const onMouseMove = (e: MouseEvent) => {
      if (!isFinePointer) return;
      const rect = el.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      const nx = (e.clientX - rect.left) / rect.width - 0.5;
      const ny = (e.clientY - rect.top) / rect.height - 0.5;
      mouseRotY = nx * 6;
      mouseRotX = -ny * 5;
      scheduleFrame();
    };

    const onMouseLeave = () => {
      mouseRotX = 0;
      mouseRotY = 0;
      scheduleFrame();
    };

    if (dirty) {
      dirty = false;
      onScroll();
    }

    window.addEventListener("scroll", onScroll, { passive: true });
    if (isFinePointer) {
      el.addEventListener("mousemove", onMouseMove, { passive: true });
      el.addEventListener("mouseleave", onMouseLeave, { passive: true });
    }

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener("scroll", onScroll);
      if (isFinePointer) {
        el.removeEventListener("mousemove", onMouseMove);
        el.removeEventListener("mouseleave", onMouseLeave);
      }
    };
  }, []);

  return (
    <div
      ref={stageRef}
      className={className}
      style={{
        transform: "perspective(1200px) rotateX(0deg) rotateY(0deg) translate3d(0, 0, 0) scale(1)",
        transition: "transform 180ms cubic-bezier(0.22, 1, 0.36, 1)",
        transformStyle: "preserve-3d",
      }}
    >
      {children}
    </div>
  );
}
