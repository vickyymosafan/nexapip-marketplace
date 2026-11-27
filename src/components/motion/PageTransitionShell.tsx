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
    let raf2: number | null = null;
    let mutationRaf: number | null = null;
    let failsafeTimer: number | null = null;
    let cancelled = false;

    const revealAllStatic = () => {
      delete root.dataset.nxMotion;
      const nodes = document.querySelectorAll<HTMLElement>("[data-nx-reveal]");
      nodes.forEach((el) => {
        el.dataset.nxIn = "true";
      });
    };

    const teardownObservers = () => {
      if (raf1 !== null) {
        window.cancelAnimationFrame(raf1);
        raf1 = null;
      }
      if (raf2 !== null) {
        window.cancelAnimationFrame(raf2);
        raf2 = null;
      }
      if (mutationRaf !== null) {
        window.cancelAnimationFrame(mutationRaf);
        mutationRaf = null;
      }
      if (failsafeTimer !== null) {
        window.clearTimeout(failsafeTimer);
        failsafeTimer = null;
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
            if (entry.isIntersecting || entry.boundingClientRect.top < 0) {
              const target = entry.target as HTMLElement;
              target.dataset.nxIn = "true";
              observer?.unobserve(target);
            }
          }
        },
        {
          threshold: 0.08,
          rootMargin: "0px 0px -28px 0px",
        },
      );

      const scanRevealTargets = () => {
        if (cancelled || reducedMq.matches) return;
        const viewportCutoff = window.innerHeight * 0.96;
        const initialBatch: HTMLElement[] = [];
        const nodes = document.querySelectorAll<HTMLElement>("[data-nx-reveal]");

        nodes.forEach((el) => {
          if (el.dataset.nxIn === "true") return;
          const rect = el.getBoundingClientRect();
          if (rect.top < viewportCutoff) {
            initialBatch.push(el);
          } else {
            observer?.observe(el);
          }
        });

        if (initialBatch.length > 0) {
          if (raf1 !== null) window.cancelAnimationFrame(raf1);
          if (raf2 !== null) window.cancelAnimationFrame(raf2);
          raf1 = window.requestAnimationFrame(() => {
            raf1 = null;
            raf2 = window.requestAnimationFrame(() => {
              raf2 = null;
              if (cancelled) return;
              initialBatch.forEach((el) => {
                el.dataset.nxIn = "true";
                observer?.unobserve(el);
              });
            });
          });
        }
      };

      scanRevealTargets();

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
            observer?.unobserve(el);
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
        className="nx-route-beam pointer-events-none fixed inset-x-0 top-16 z-50 h-[2px] origin-left bg-gradient-to-r from-[#C8F970]/40 via-[#E4FFB8] to-[#C8F970] shadow-[0_0_12px_rgba(200,249,112,0.75)]"
      />
      <div className="nx-page-stage">{children}</div>
    </>
  );
}
