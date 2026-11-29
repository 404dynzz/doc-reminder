"use client";

import { Suspense, useEffect, useRef, type ReactNode, type RefObject } from "react";
import { usePathname } from "next/navigation";
import Lenis from "lenis";
import "lenis/dist/lenis.css";
import { MotionConfig } from "motion/react";

function LenisRouteSync({ lenisRef }: { lenisRef: RefObject<Lenis | null> }) {
  const pathname = usePathname();

  useEffect(() => {
    const lenis = lenisRef.current;
    if (!lenis) return;

    lenis.resize();
    if (!window.location.hash) {
      lenis.scrollTo(0, { immediate: true });
    }
  }, [pathname, lenisRef]);

  return null;
}

interface MotionScrollProviderProps {
  children: ReactNode;
}

export function MotionScrollProvider({ children }: MotionScrollProviderProps) {
  const lenisRef = useRef<Lenis | null>(null);

  useEffect(() => {
    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (reducedMotion) {
      return;
    }

    const lenis = new Lenis({
      autoRaf: true,
      lerp: 0.1,
      anchors: true,
      stopInertiaOnNavigate: true,
      respectReducedMotion: true,
    });
    lenisRef.current = lenis;

    const resizeObserver = new ResizeObserver(() => {
      lenis.resize();
    });
    resizeObserver.observe(document.body);

    return () => {
      resizeObserver.disconnect();
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <Suspense fallback={null}>
        <LenisRouteSync lenisRef={lenisRef} />
      </Suspense>
      {children}
    </MotionConfig>
  );
}
