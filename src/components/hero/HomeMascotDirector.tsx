"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  clamp,
  computeAtlasCoordinates,
  computeIntroTransform,
  evaluateScrubCapability,
  interpolateSectionMascot,
  lerp,
  MASCOT_ATLAS_SPEC,
  MASCOT_VIDEO_SPEC,
  resolveDockAnchorProfile,
  stepInertialProgress,
  type DockWaypoint,
} from "./scroll-scrub";

export interface MascotDirectorTelemetry {
  phase: "loading" | "intro" | "roaming" | "static";
  scrollLocked: boolean;
  activeDockId: string;
  introProgress: number;
  scrollRatio: number;
  currentFrame: number;
  sheetsLoaded: number;
  presentedFrames: number;
  isSettled: boolean;
  viewX: number;
  viewY: number;
  scale: number;
  tiltDeg: number;
  audioState: "idle" | "playing" | "blocked" | "ended";
}

interface NavigatorWithConnection extends Navigator {
  connection?: { saveData?: boolean };
}

async function decodeAtlasBitmap(
  url: string,
  signal: AbortSignal
): Promise<CanvasImageSource> {
  const res = await fetch(url, { signal, cache: "force-cache" });
  if (!res.ok) {
    throw new Error(`Atlas fetch gagal (${res.status}): ${url}`);
  }
  const blob = await res.blob();
  if (typeof createImageBitmap === "function") {
    return createImageBitmap(blob);
  }
  const objUrl = URL.createObjectURL(blob);
  const img = new Image();
  img.src = objUrl;
  await img.decode();
  URL.revokeObjectURL(objUrl);
  return img;
}

/**
 * Orkestrator tunggal maskot 3D NexaPip pada halaman utama:
 * 1. Saat halaman dibuka di atas (Hero), mengunci scroll sementara dan otomatis memutar
 *    seluruh 190 frame maskot zoom-out -> zoom-in disertai audio langsung sejak awal intro.
 * 2. Setelah intro selesai, membuka scroll dan membawa maskot menyusuri tiap dock section tanpa tabrakan.
 */
export function HomeMascotDirector({ children }: { children: React.ReactNode }) {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const canvasWrapRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [portalHost, setPortalHost] = useState<HTMLElement | null>(null);

  useEffect(() => {
    setPortalHost(document.body);
  }, []);

  useEffect(() => {
    if (!portalHost) return;
    const root = rootRef.current;
    const canvasWrap = canvasWrapRef.current;
    const canvas = canvasRef.current;
    const audioEl = audioRef.current;
    if (!root || !canvasWrap || !canvas) return;

    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    const nav = navigator as NavigatorWithConnection;
    const capability = evaluateScrubCapability({
      prefersReducedMotion: false,
      saveData: Boolean(nav.connection?.saveData),
      viewportWidth: window.innerWidth,
      hardwareConcurrency: navigator.hardwareConcurrency,
    });

    const telemetry: MascotDirectorTelemetry = {
      phase: capability.enabled ? "loading" : "static",
      scrollLocked: false,
      activeDockId: "hero",
      introProgress: 0,
      scrollRatio: 0,
      currentFrame: 1,
      sheetsLoaded: 0,
      presentedFrames: 0,
      isSettled: true,
      viewX: window.innerWidth * 0.5,
      viewY: window.innerHeight * 0.5,
      scale: 1,
      tiltDeg: 0,
      audioState: "idle",
    };

    const publishTelemetry = () => {
      if (typeof window !== "undefined") {
        (
          window as Window & { __NEXAPIP_MASCOT_STATE__?: MascotDirectorTelemetry }
        ).__NEXAPIP_MASCOT_STATE__ = { ...telemetry };
      }
    };
    publishTelemetry();

    if (!capability.enabled) {
      const heroSec = root.querySelector<HTMLElement>("[data-mascot-section='hero']");
      if (heroSec) heroSec.dataset.heroCue = "done";
      return;
    }

    let disposed = false;
    const abortController = new AbortController();
    const sheets: (CanvasImageSource | null)[] = Array.from(
      { length: MASCOT_ATLAS_SPEC.sheetUrls.length },
      () => null
    );

    let docks: DockWaypoint[] = [];
    let dockEls: HTMLElement[] = [];
    let lastDrawnFrame = -1;
    let rafId: number | null = null;
    let lockTimerId: number | null = null;
    let settleTimerId: number | null = null;
    let isLocked = false;
    let phase: MascotDirectorTelemetry["phase"] = "loading";
    let removeGestureListeners: (() => void) | null = null;

    let curX = window.innerWidth * 0.5;
    let curY = window.innerHeight * 0.5;
    let curScale = 0.85;
    let curTilt = 0;
    let curScrollRatio = 0;
    let targetScrollRatio = 0;
    let lastFrameTs: number | null = null;

    const setPhaseState = (nextPhase: MascotDirectorTelemetry["phase"]) => {
      phase = nextPhase;
      telemetry.phase = nextPhase;
      canvasWrap.dataset.phase = nextPhase;
    };

    const setScrollLock = (locked: boolean) => {
      // Tetap bebas gulir (non-blocking): tandai status fase intro di DOM tanpa mengunci input atau scroll pengguna
      isLocked = locked;
      telemetry.scrollLocked = false;
      root.dataset.introLocked = locked ? "true" : "false";
    };

    const updateHeroProgress = (progress: number) => {
      const heroSec = root.querySelector<HTMLElement>(".nx-scrub-hero");
      const progressBar = root.querySelector<HTMLElement>("#nx-hero-progress-bar");
      if (heroSec) {
        heroSec.style.setProperty("--scrub-progress", progress.toFixed(4));
      }
      if (progressBar) {
        progressBar.style.transform = `scaleX(${progress.toFixed(4)})`;
      }
    };

    const setActiveDockHighlight = (activeId: string) => {
      canvasWrap.dataset.activeDock = activeId;
      for (const el of dockEls) {
        const isActive = el.dataset.mascotDock === activeId;
        el.dataset.dockActive = isActive ? "true" : "false";
      }
      const activeSection = root.querySelector<HTMLElement>(
        `[data-mascot-section="${activeId}"]`
      );
      if (activeSection) {
        activeSection.dataset.sectionVisible = "true";
      }
    };

    const measureDocks = (forceQuery = false) => {
      if (
        forceQuery ||
        dockEls.length === 0 ||
        dockEls.some((el) => !el.isConnected)
      ) {
        dockEls = Array.from(root.querySelectorAll<HTMLElement>("[data-mascot-dock]"));
      }
      const scrollY = window.scrollY || window.pageYOffset || 0;
      const measured: DockWaypoint[] = [];
      for (const el of dockEls) {
        const rect = el.getBoundingClientRect();
        if (rect.width <= 0 || rect.height <= 0) continue;
        const id = el.dataset.mascotDock ?? "hero";
        const profile = resolveDockAnchorProfile(id);
        measured.push({
          id,
          docCenterX: rect.left + rect.width / 2,
          docCenterY: rect.top + scrollY + rect.height * profile.anchorYRatio,
          height: Math.max(88, rect.height * profile.heightScale),
        });
      }
      if (measured.length > 0) {
        docks = measured.sort((a, b) => a.docCenterY - b.docCenterY);
      }
    };

    const drawFrame = (frameZeroBased: number, force = false): boolean => {
      const idx = clamp(
        Math.round(frameZeroBased),
        0,
        MASCOT_ATLAS_SPEC.totalFrames - 1
      );
      if (!force && idx === lastDrawnFrame) return true;
      const coords = computeAtlasCoordinates(idx);
      const sheet = sheets[coords.sheetIndex];
      if (!sheet) return false;

      ctx.clearRect(0, 0, MASCOT_ATLAS_SPEC.frameWidth, MASCOT_ATLAS_SPEC.frameHeight);
      ctx.drawImage(
        sheet,
        coords.sx,
        coords.sy,
        coords.sw,
        coords.sh,
        0,
        0,
        MASCOT_ATLAS_SPEC.frameWidth,
        MASCOT_ATLAS_SPEC.frameHeight
      );
      lastDrawnFrame = idx;
      telemetry.presentedFrames += 1;
      telemetry.currentFrame = idx + 1;
      return true;
    };

    const applyCanvasTransform = (
      viewX: number,
      viewY: number,
      scale: number,
      tiltDeg: number,
      opacity = 1
    ) => {
      const x = viewX - MASCOT_ATLAS_SPEC.frameWidth / 2;
      const y = viewY - MASCOT_ATLAS_SPEC.frameHeight / 2;
      canvasWrap.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(
        2
      )}px, 0) scale(${scale.toFixed(4)}) rotate(${tiltDeg.toFixed(2)}deg)`;
      canvasWrap.style.opacity = String(opacity);
      telemetry.viewX = Math.round(viewX);
      telemetry.viewY = Math.round(viewY);
      telemetry.scale = Number(scale.toFixed(3));
      telemetry.tiltDeg = Number(tiltDeg.toFixed(2));
    };

    const revealCanvasHideSsrPoster = () => {
      const poster = root.querySelector<HTMLElement>("[data-mascot-poster='hero']");
      if (poster) {
        poster.style.opacity = "0";
      }
      canvasWrap.dataset.ready = "true";
    };

    const tickRoaming = (now: number) => {
      rafId = null;
      if (disposed || phase !== "roaming") {
        lastFrameTs = null;
        return;
      }

      const prev = lastFrameTs ?? now - 16.67;
      lastFrameTs = now;
      const dt = clamp((now - prev) / 1000, 0.001, 0.05);

      // Re-ukur semua dock secara langsung agar transform masuk/keluar section tidak pernah menyisakan offset basi
      measureDocks();
      const scrollY = window.scrollY || window.pageYOffset || 0;
      const maxDocScroll = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight
      );
      const pose = interpolateSectionMascot(
        docks,
        scrollY,
        window.innerWidth,
        window.innerHeight,
        maxDocScroll
      );
      targetScrollRatio = pose.scrollRatio;

      const factor = 1 - Math.exp(-11 * dt);
      curX = lerp(curX, pose.viewCenterX, factor);
      curY = lerp(curY, pose.viewCenterY, factor);
      curScale = lerp(curScale, pose.scale, factor);
      curTilt = lerp(curTilt, pose.tiltDeg, factor);

      const { next: nextRatio, settled: ratioSettled } = stepInertialProgress(
        curScrollRatio,
        targetScrollRatio,
        dt,
        11
      );
      curScrollRatio = nextRatio;

      const posDiff =
        Math.abs(pose.viewCenterX - curX) +
        Math.abs(pose.viewCenterY - curY) +
        Math.abs(pose.scale - curScale) * 200 +
        Math.abs(pose.tiltDeg - curTilt);

      const settled = ratioSettled && posDiff < 0.45;
      if (settled) {
        curX = pose.viewCenterX;
        curY = pose.viewCenterY;
        curScale = pose.scale;
        curTilt = pose.tiltDeg;
      }

      const frameIdx = Math.round(
        curScrollRatio * (MASCOT_ATLAS_SPEC.totalFrames - 1)
      );
      drawFrame(frameIdx);
      applyCanvasTransform(curX, curY, curScale, curTilt, 1);
      setActiveDockHighlight(pose.activeDockId);
      updateHeroProgress(curScrollRatio);

      telemetry.activeDockId = pose.activeDockId;
      telemetry.scrollRatio = Number(curScrollRatio.toFixed(4));
      telemetry.isSettled = settled;
      publishTelemetry();

      if (!settled) {
        rafId = window.requestAnimationFrame(tickRoaming);
      } else {
        lastFrameTs = null;
      }
    };

    const scheduleRoamingTick = () => {
      if (disposed || phase !== "roaming") return;
      if (rafId === null) {
        rafId = window.requestAnimationFrame(tickRoaming);
      }
    };

    const enterRoamingMode = () => {
      if (disposed) return;
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
      lastFrameTs = null;
      setScrollLock(false);
      if (lockTimerId !== null) {
        window.clearTimeout(lockTimerId);
        lockTimerId = null;
      }
      setPhaseState("roaming");
      telemetry.introProgress = 1;
      const heroSec = root.querySelector<HTMLElement>("[data-mascot-section='hero']");
      if (heroSec) {
        heroSec.dataset.heroCue = "done";
      }

      measureDocks(true);
      const scrollY = window.scrollY || window.pageYOffset || 0;
      const maxDocScroll = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight
      );
      const pose = interpolateSectionMascot(
        docks,
        scrollY,
        window.innerWidth,
        window.innerHeight,
        maxDocScroll
      );
      curX = pose.viewCenterX;
      curY = pose.viewCenterY;
      curScale = pose.scale;
      curTilt = pose.tiltDeg;
      curScrollRatio = pose.scrollRatio;
      targetScrollRatio = pose.scrollRatio;

      drawFrame(pose.frameIndex, true);
      applyCanvasTransform(curX, curY, curScale, curTilt, 1);
      setActiveDockHighlight(pose.activeDockId);
      updateHeroProgress(pose.scrollRatio);
      telemetry.activeDockId = pose.activeDockId;
      telemetry.scrollRatio = pose.scrollRatio;
      telemetry.isSettled = true;
      publishTelemetry();
      scheduleRoamingTick();
    };

    const runAutoplayIntro = () => {
      if (disposed) return;
      measureDocks(true);
      const heroDock = docks.find((d) => d.id === "hero") ?? docks[0];
      if (!heroDock) {
        enterRoamingMode();
        return;
      }

      setPhaseState("intro");
      telemetry.isSettled = false;
      setScrollLock(true);
      setActiveDockHighlight("hero");
      revealCanvasHideSsrPoster();
      const heroSec = root.querySelector<HTMLElement>("[data-mascot-section='hero']");
      if (heroSec) {
        heroSec.dataset.heroCue = "play";
      }

      const startMs = performance.now();
      let unlockBound = false;

      const tryPlayIntroAudio = async () => {
        if (!audioEl || disposed) return;
        try {
          audioEl.muted = false;
          audioEl.volume = 0.9;
          audioEl.currentTime = 0;
          await audioEl.play();
          telemetry.audioState = "playing";
          publishTelemetry();
        } catch {
          telemetry.audioState = "blocked";
          publishTelemetry();
          if (!unlockBound) {
            unlockBound = true;
            const cleanupGesture = () => {
              window.removeEventListener("pointerdown", handleFirstGesture);
              window.removeEventListener("keydown", handleFirstGesture);
              removeGestureListeners = null;
            };
            const handleFirstGesture = () => {
              cleanupGesture();
              if (telemetry.audioState === "blocked") {
                void tryPlayIntroAudio();
              }
            };
            removeGestureListeners = cleanupGesture;
            window.addEventListener("pointerdown", handleFirstGesture);
            window.addEventListener("keydown", handleFirstGesture);
          }
        }
      };

      void tryPlayIntroAudio();

      lockTimerId = window.setTimeout(() => {
        if (phase === "intro") {
          enterRoamingMode();
        }
      }, MASCOT_VIDEO_SPEC.introMaxLockMs);

      const stepIntro = (now: number) => {
        rafId = null;
        if (disposed || phase !== "intro") return;
        const elapsed = now - startMs;
        const t01 = clamp(elapsed / MASCOT_VIDEO_SPEC.introDurationMs, 0, 1);
        const intro = computeIntroTransform(t01);

        measureDocks();
        const liveHero = docks.find((d) => d.id === "hero") ?? docks[0] ?? heroDock;
        const scrollY = window.scrollY || window.pageYOffset || 0;
        const heroBaseScale = liveHero.height / MASCOT_ATLAS_SPEC.frameHeight;
        const viewX = liveHero.docCenterX;
        const viewY = liveHero.docCenterY - scrollY + intro.translateY;

        drawFrame(intro.frameIndex);
        applyCanvasTransform(
          viewX,
          viewY,
          heroBaseScale * intro.scale,
          0,
          intro.opacity
        );
        updateHeroProgress(intro.progress);

        telemetry.introProgress = Number(t01.toFixed(3));
        publishTelemetry();

        if (t01 < 1) {
          rafId = window.requestAnimationFrame(stepIntro);
        } else {
          enterRoamingMode();
        }
      };

      rafId = window.requestAnimationFrame(stepIntro);
    };

    const onScroll = () => {
      const scrollY = window.scrollY || window.pageYOffset || 0;
      if (phase === "intro" && scrollY > 12) {
        // Pengguna mulai menggulir: langsung beralih ke mode roaming agar maskot mengikuti tiap section secara instan
        enterRoamingMode();
        return;
      }
      if (isLocked && phase === "intro") {
        return;
      }
      measureDocks();
      scheduleRoamingTick();
    };

    const onResize = () => {
      measureDocks(true);
      if (phase === "roaming") {
        scheduleRoamingTick();
      }
    };

    const initialScrollY = window.scrollY || window.pageYOffset || 0;
    const playIntroOnOpen = initialScrollY <= 12;
    if (playIntroOnOpen) {
      setScrollLock(true);
      updateHeroProgress(0);
    }

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize, { passive: true });
    window.addEventListener("hashchange", onResize, { passive: true });

    const pageStageEl = root.closest<HTMLElement>(".nx-page-stage");
    pageStageEl?.addEventListener("animationend", onResize);
    settleTimerId = window.setTimeout(() => {
      if (!disposed) {
        onResize();
      }
    }, 650);

    const resizeObserver =
      "ResizeObserver" in window ? new ResizeObserver(onResize) : null;
    resizeObserver?.observe(root);

    const sectionEls = Array.from(
      root.querySelectorAll<HTMLElement>("[data-mascot-section]")
    );
    const sectionObserver =
      "IntersectionObserver" in window
        ? new IntersectionObserver(
            (entries) => {
              for (const entry of entries) {
                if (entry.isIntersecting) {
                  (entry.target as HTMLElement).dataset.sectionVisible = "true";
                }
              }
            },
            { threshold: 0.16 }
          )
        : null;
    for (const sec of sectionEls) {
      sectionObserver?.observe(sec);
    }

    const bootstrapAtlases = async () => {
      const urls = MASCOT_ATLAS_SPEC.sheetUrls;
      try {
        sheets[0] = await decodeAtlasBitmap(urls[0], abortController.signal);
        if (disposed) return;
        telemetry.sheetsLoaded += 1;

        const restPromise = Promise.all(
          urls.slice(1).map(async (url, i) => {
            const bmp = await decodeAtlasBitmap(url, abortController.signal);
            if (disposed) return;
            sheets[i + 1] = bmp;
            telemetry.sheetsLoaded += 1;
            publishTelemetry();
          })
        );

        const liveScrollY = window.scrollY || window.pageYOffset || 0;
        if (playIntroOnOpen && liveScrollY <= 12) {
          runAutoplayIntro();
        } else {
          revealCanvasHideSsrPoster();
          enterRoamingMode();
        }

        await restPromise;
      } catch (err) {
        if (!abortController.signal.aborted) {
          console.warn("[NexaPip Mascot Director] Gagal memuat atlas:", err);
          setScrollLock(false);
        }
      }
    };

    const onAudioEnded = () => {
      if (!disposed) {
        telemetry.audioState = "ended";
        publishTelemetry();
      }
    };
    audioEl?.addEventListener("ended", onAudioEnded);

    void bootstrapAtlases();

    return () => {
      disposed = true;
      setScrollLock(false);
      abortController.abort();
      if (audioEl) {
        audioEl.pause();
      }
      audioEl?.removeEventListener("ended", onAudioEnded);
      removeGestureListeners?.();
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      if (lockTimerId !== null) window.clearTimeout(lockTimerId);
      if (settleTimerId !== null) window.clearTimeout(settleTimerId);
      for (const s of sheets) {
        if (s && "close" in s && typeof s.close === "function") {
          s.close();
        }
      }
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      window.removeEventListener("hashchange", onResize);
      pageStageEl?.removeEventListener("animationend", onResize);
      resizeObserver?.disconnect();
      sectionObserver?.disconnect();
    };
  }, [portalHost]);

  const floatingOverlay = (
    <div
      ref={canvasWrapRef}
      data-mascot-floating="true"
      data-ready="false"
      data-phase="loading"
      data-active-dock="hero"
      aria-hidden="true"
      className="nx-mascot-cutout nx-mascot-floating pointer-events-none opacity-0 will-change-transform select-none"
      style={{
        width: `${MASCOT_ATLAS_SPEC.frameWidth}px`,
        height: `${MASCOT_ATLAS_SPEC.frameHeight}px`,
        transformOrigin: "center center",
      }}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-6 -z-10 rounded-full bg-[radial-gradient(circle_at_50%_45%,rgba(200,249,112,0.18),transparent_68%)] blur-2xl"
      />
      <canvas
        ref={canvasRef}
        width={MASCOT_ATLAS_SPEC.frameWidth}
        height={MASCOT_ATLAS_SPEC.frameHeight}
        className="h-full w-full"
      />
    </div>
  );

  return (
    <div ref={rootRef} className="relative">
      <audio
        ref={audioRef}
        src={MASCOT_VIDEO_SPEC.audioSrc}
        preload="auto"
        playsInline
      />

      {portalHost ? createPortal(floatingOverlay, portalHost) : null}

      {children}
    </div>
  );
}
