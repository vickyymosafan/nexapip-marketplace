"use client";

import { useEffect, type ReactNode } from "react";
import { usePathname } from "next/navigation";

export function PageTransitionShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();

  useEffect(() => {
    const root = document.documentElement;
    const reducedMq = window.matchMedia("(prefers-reduced-motion: reduce)");

    let observer: IntersectionObserver | null = null;
    let mutationObserver: MutationObserver | null = null;
    let raf1: number | null = null;
    let mutationRaf: number | null = null;
    let scrollRaf: number | null = null;
    let failsafeTimer: number | null = null;
    let scrollListenerBound = false;
    let cancelled = false;

    const revealAllStatic = () => {
      delete root.dataset.nxMotion;
      const nodes = document.querySelectorAll<HTMLElement>("[data-nx-reveal]");
      nodes.forEach((el) => {
        el.dataset.nxIn = "true";
      });
    };

    const syncScrollSafety = () => {
      scrollRaf = null;
      if (cancelled || reducedMq.matches) return;
      const cutoff = window.innerHeight * 0.99;
      const resetBelow = window.innerHeight * 1.06;
      const nodes = document.querySelectorAll<HTMLElement>("[data-nx-reveal]");
      nodes.forEach((el) => {
        const rect = el.getBoundingClientRect();
        if (rect.top < cutoff) {
          if (el.dataset.nxIn !== "true") {
            el.dataset.nxIn = "true";
          }
        } else if (rect.top > resetBelow && el.dataset.nxIn === "true") {
          delete el.dataset.nxIn;
        }
      });
    };

    const onPassiveScroll = () => {
      if (cancelled || scrollRaf !== null) return;
      scrollRaf = window.requestAnimationFrame(syncScrollSafety);
    };

    const teardownObservers = () => {
      if (raf1 !== null) {
        window.cancelAnimationFrame(raf1);
        raf1 = null;
      }
      if (mutationRaf !== null) {
        window.cancelAnimationFrame(mutationRaf);
        mutationRaf = null;
      }
      if (scrollRaf !== null) {
        window.cancelAnimationFrame(scrollRaf);
        scrollRaf = null;
      }
      if (failsafeTimer !== null) {
        window.clearTimeout(failsafeTimer);
        failsafeTimer = null;
      }
      if (scrollListenerBound) {
        window.removeEventListener("scroll", onPassiveScroll);
        scrollListenerBound = false;
      }
      if (observer) {
        observer.disconnect();
        observer = null;
      }
      if (mutationObserver) {
        mutationObserver.disconnect();
        mutationObserver = null;
      }
    };

    const startMotion = () => {
      if (cancelled || reducedMq.matches) {
        revealAllStatic();
        return;
      }

      if (typeof IntersectionObserver === "undefined") {
        revealAllStatic();
        return;
      }

      root.dataset.nxMotion = "ready";

      observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            const target = entry.target as HTMLElement;
            if (entry.isIntersecting || entry.boundingClientRect.top < 0) {
              target.dataset.nxIn = "true";
            } else if (entry.boundingClientRect.top > window.innerHeight * 1.04) {
              // Reset halus hanya jika elemen keluar penuh di bawah viewport agar replay saat gulir ulang Section 1 -> 2
              delete target.dataset.nxIn;
            }
          }
        },
        {
          threshold: 0.01,
          rootMargin: "0px 0px 0px 0px",
        },
      );

      const scanRevealTargets = () => {
        if (cancelled || reducedMq.matches) return;
        const viewportCutoff = window.innerHeight * 0.98;
        const initialBatch: HTMLElement[] = [];
        const nodes = document.querySelectorAll<HTMLElement>("[data-nx-reveal]");

        nodes.forEach((el) => {
          observer?.observe(el);
          if (el.dataset.nxIn === "true") return;
          const rect = el.getBoundingClientRect();
          if (rect.top < viewportCutoff) {
            initialBatch.push(el);
          }
        });

        if (initialBatch.length > 0) {
          if (raf1 !== null) window.cancelAnimationFrame(raf1);
          raf1 = window.requestAnimationFrame(() => {
            raf1 = null;
            if (cancelled) return;
            initialBatch.forEach((el) => {
              el.dataset.nxIn = "true";
            });
          });
        }
      };

      scanRevealTargets();

      window.addEventListener("scroll", onPassiveScroll, { passive: true });
      scrollListenerBound = true;

      const mainContent = document.getElementById("main-content");
      if (mainContent && typeof MutationObserver !== "undefined") {
        mutationObserver = new MutationObserver(() => {
          if (cancelled || mutationRaf !== null) return;
          mutationRaf = window.requestAnimationFrame(() => {
            mutationRaf = null;
            scanRevealTargets();
          });
        });
        mutationObserver.observe(mainContent, {
          childList: true,
          subtree: true,
        });
      }

      failsafeTimer = window.setTimeout(() => {
        failsafeTimer = null;
        if (cancelled) return;
        const viewportCutoff = window.innerHeight * 0.96;
        const pending = document.querySelectorAll<HTMLElement>(
          '[data-nx-reveal]:not([data-nx-in="true"])',
        );
        pending.forEach((el) => {
          const rect = el.getBoundingClientRect();
          if (rect.top < viewportCutoff) {
            el.dataset.nxIn = "true";
          }
        });
      }, 900);
    };

    const handleReducedChange = (event: MediaQueryListEvent) => {
      if (event.matches) {
        teardownObservers();
        revealAllStatic();
      } else {
        teardownObservers();
        startMotion();
      }
    };

    if (reducedMq.matches) {
      revealAllStatic();
    } else {
      startMotion();
    }

    reducedMq.addEventListener("change", handleReducedChange);

    return () => {
      cancelled = true;
      teardownObservers();
      reducedMq.removeEventListener("change", handleReducedChange);
    };
  }, [pathname]);

  return (
    <>
      <div
        aria-hidden="true"
        className="nx-route-beam pointer-events-none fixed inset-x-0 top-16 z-50 h-[3px] origin-left bg-gradient-to-r from-[#C8F970]/45 via-[#EEFFD1] to-[#C8F970] shadow-[0_0_18px_3px_rgba(200,249,112,0.85)]"
      />
      <div
        aria-hidden="true"
        className="nx-route-wash pointer-events-none fixed inset-x-0 top-16 z-40 h-36 origin-top bg-[radial-gradient(64%_100%_at_50%_0%,rgba(200,249,112,0.2),transparent_76%)]"
      />
      <div className="nx-page-stage">{children}</div>
    </>
  );
}
