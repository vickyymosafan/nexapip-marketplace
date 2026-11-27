export interface ScrubCapabilityInput {
  prefersReducedMotion: boolean;
  saveData: boolean;
  viewportWidth: number;
  hardwareConcurrency?: number;
}

export interface ScrubCapabilityDecision {
  enabled: boolean;
  reason: "ok" | "save-data";
}

export interface AtlasFrameRect {
  sheetIndex: number;
  sx: number;
  sy: number;
  sw: number;
  sh: number;
}

export interface IntroMascotTransform {
  frameIndex: number;
  scale: number;
  translateY: number;
  opacity: number;
  progress: number;
}

export interface DockWaypoint {
  id: string;
  docCenterX: number;
  docCenterY: number;
  height: number;
}

export interface DockAnchorProfile {
  anchorYRatio: number;
  heightScale: number;
}

/**
 * Profil jangkar vertikal & proporsi skala maskot untuk tiap dock section halaman utama
 * agar sepatu maskot mendarat tepat di atas pedestal/podium masing-masing section.
 */
export function resolveDockAnchorProfile(dockId: string): DockAnchorProfile {
  switch (dockId) {
    case "hero":
      return { anchorYRatio: 0.5, heightScale: 1.0 };
    case "flow":
      return { anchorYRatio: 0.46, heightScale: 0.88 };
    case "pillars":
      return { anchorYRatio: 0.42, heightScale: 0.78 };
    case "catalog":
      return { anchorYRatio: 0.41, heightScale: 0.78 };
    case "studio":
      return { anchorYRatio: 0.4, heightScale: 0.86 };
    default:
      return { anchorYRatio: 0.5, heightScale: 0.9 };
  }
}

export interface RoamingMascotPose {
  activeDockId: string;
  viewCenterX: number;
  viewCenterY: number;
  scale: number;
  tiltDeg: number;
  scrollRatio: number;
  frameIndex: number;
}

export const MASCOT_VIDEO_SPEC = {
  posterSrc: "/media/nexapip-mascot-poster.v1.webp",
  audioSrc: "/media/nexapip-mascot-audio.v1.m4a",
  width: 728,
  height: 940,
  totalFrames: 190,
  introDurationMs: 7917,
  introMaxLockMs: 9600,
} as const;

export const MASCOT_ATLAS_SPEC = {
  sheetUrls: [
    "/media/nexapip-mascot-atlas-0.v1.webp",
    "/media/nexapip-mascot-atlas-1.v1.webp",
    "/media/nexapip-mascot-atlas-2.v1.webp",
    "/media/nexapip-mascot-atlas-3.v1.webp",
    "/media/nexapip-mascot-atlas-4.v1.webp",
  ],
  frameWidth: 384,
  frameHeight: 496,
  cols: 8,
  framesPerSheet: 40,
  totalFrames: 190,
} as const;

export function clamp(value: number, min: number, max: number): number {
  if (value <= min) return min;
  if (value >= max) return max;
  return value;
}

export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

export function smoothstep(t: number): number {
  const c = clamp(t, 0, 1);
  return c * c * (3 - 2 * c);
}

/**
 * Menghitung koordinat sumber sprite atlas untuk indeks frame tertentu (0..189).
 */
export function computeAtlasCoordinates(frameIndex: number): AtlasFrameRect {
  const clamped = clamp(Math.round(frameIndex), 0, MASCOT_ATLAS_SPEC.totalFrames - 1);
  const sheetIndex = Math.floor(clamped / MASCOT_ATLAS_SPEC.framesPerSheet);
  const localIndex = clamped % MASCOT_ATLAS_SPEC.framesPerSheet;
  const col = localIndex % MASCOT_ATLAS_SPEC.cols;
  const row = Math.floor(localIndex / MASCOT_ATLAS_SPEC.cols);

  return {
    sheetIndex,
    sx: col * MASCOT_ATLAS_SPEC.frameWidth,
    sy: row * MASCOT_ATLAS_SPEC.frameHeight,
    sw: MASCOT_ATLAS_SPEC.frameWidth,
    sh: MASCOT_ATLAS_SPEC.frameHeight,
  };
}

/**
 * Kurva transformasi Zoom-Out ke Zoom-In untuk intro maskot otomatis di Hero (t01 in [0..1]).
 */
export function computeIntroTransform(t01: number): IntroMascotTransform {
  const t = clamp(t01, 0, 1);
  const easeOut = 1 - Math.pow(1 - t, 3);
  const pulseBell = Math.sin(clamp((t - 0.15) / 0.85, 0, 1) * Math.PI);
  const scale = lerp(0.54, 1.0, easeOut) + 0.075 * pulseBell;
  const translateY = lerp(28, 0, easeOut);
  const opacity = t < 0.12 ? lerp(0.72, 1, t / 0.12) : 1;
  const frameIndex = clamp(
    Math.round(t * (MASCOT_ATLAS_SPEC.totalFrames - 1)),
    0,
    MASCOT_ATLAS_SPEC.totalFrames - 1
  );

  return {
    frameIndex,
    scale: Number(scale.toFixed(4)),
    translateY: Number(translateY.toFixed(2)),
    opacity: Number(opacity.toFixed(3)),
    progress: t,
  };
}

/**
 * Menginterpolasi posisi, skala, rotasi miring dinamis, dan frame maskot menyusuri dock tiap section
 * tanpa menabrak konten atau keluar batas viewport.
 */
export function interpolateSectionMascot(
  docks: readonly DockWaypoint[],
  scrollY: number,
  viewportWidth: number,
  viewportHeight: number,
  maxDocScroll?: number
): RoamingMascotPose {
  if (docks.length === 0) {
    return {
      activeDockId: "hero",
      viewCenterX: viewportWidth * 0.5,
      viewCenterY: viewportHeight * 0.5,
      scale: 1,
      tiltDeg: 0,
      scrollRatio: 0,
      frameIndex: 0,
    };
  }

  if (docks.length === 1) {
    const d = docks[0];
    const scale = d.height / MASCOT_ATLAS_SPEC.frameHeight;
    return {
      activeDockId: d.id,
      viewCenterX: d.docCenterX,
      viewCenterY: d.docCenterY - scrollY,
      scale,
      tiltDeg: 0,
      scrollRatio: 0,
      frameIndex: 0,
    };
  }

  const first = docks[0];
  const last = docks[docks.length - 1];

  const validMaxScroll =
    typeof maxDocScroll === "number" && maxDocScroll > 0
      ? maxDocScroll
      : Math.max(1, last.docCenterY - viewportHeight * 0.46);

  const pageRatio = clamp(scrollY / validMaxScroll, 0, 1);

  const heroViewY = clamp(
    first.docCenterY,
    viewportHeight * 0.3,
    viewportHeight * 0.65
  );
  const lastViewYAtEnd = clamp(
    last.docCenterY - validMaxScroll,
    viewportHeight * 0.25,
    viewportHeight * 0.72
  );
  const focusDocY = scrollY + lerp(heroViewY, lastViewYAtEnd, pageRatio);

  const totalSpan = Math.max(1, last.docCenterY - first.docCenterY);
  const scrollRatio = clamp((focusDocY - first.docCenterY) / totalSpan, 0, 1);
  const frameIndex = clamp(
    Math.round(scrollRatio * (MASCOT_ATLAS_SPEC.totalFrames - 1)),
    0,
    MASCOT_ATLAS_SPEC.totalFrames - 1
  );

  if (focusDocY <= first.docCenterY) {
    const scale = first.height / MASCOT_ATLAS_SPEC.frameHeight;
    return {
      activeDockId: first.id,
      viewCenterX: first.docCenterX,
      viewCenterY: first.docCenterY - scrollY,
      scale,
      tiltDeg: 0,
      scrollRatio: 0,
      frameIndex: 0,
    };
  }

  if (focusDocY >= last.docCenterY) {
    const scale = last.height / MASCOT_ATLAS_SPEC.frameHeight;
    const viewCenterY = clamp(
      last.docCenterY - scrollY,
      Math.max(112, last.height * 0.56),
      Math.max(140, viewportHeight - last.height * 0.46)
    );
    return {
      activeDockId: last.id,
      viewCenterX: last.docCenterX,
      viewCenterY,
      scale,
      tiltDeg: 0,
      scrollRatio: 1,
      frameIndex: MASCOT_ATLAS_SPEC.totalFrames - 1,
    };
  }

  let segIdx = 0;
  for (let i = 0; i < docks.length - 1; i++) {
    if (focusDocY >= docks[i].docCenterY && focusDocY <= docks[i + 1].docCenterY) {
      segIdx = i;
      break;
    }
  }

  const a = docks[segIdx];
  const b = docks[segIdx + 1];
  const span = Math.max(1, b.docCenterY - a.docCenterY);
  const uRaw = clamp((focusDocY - a.docCenterY) / span, 0, 1);
  const uDwell = clamp((uRaw - 0.18) / 0.64, 0, 1);
  const u = smoothstep(uDwell);

  const height = lerp(a.height, b.height, u);
  const scale = height / MASCOT_ATLAS_SPEC.frameHeight;
  const halfWidth = (MASCOT_ATLAS_SPEC.frameWidth * scale) / 2;

  const rawX = lerp(a.docCenterX, b.docCenterX, u);
  const minX = halfWidth + 10;
  const maxX = Math.max(minX, viewportWidth - halfWidth - 10);
  const viewCenterX = clamp(rawX, minX, maxX);

  const docCenterY = lerp(a.docCenterY, b.docCenterY, u);
  const viewCenterY = clamp(
    docCenterY - scrollY,
    Math.max(112, height * 0.56),
    Math.max(140, viewportHeight - height * 0.46)
  );

  const dxDir = Math.sign(b.docCenterX - a.docCenterX);
  const tiltDeg = Math.sin(uDwell * Math.PI) * dxDir * 6.5;

  return {
    activeDockId: uRaw < 0.5 ? a.id : b.id,
    viewCenterX,
    viewCenterY,
    scale,
    tiltDeg: Number(tiltDeg.toFixed(2)),
    scrollRatio,
    frameIndex,
  };
}

/**
 * Interpolasi inersia independen frame-rate (exponential smoothing).
 */
export function stepInertialProgress(
  current: number,
  target: number,
  dtSeconds: number,
  dampingPerSecond: number = 11
): { next: number; settled: boolean } {
  const safeTarget = clamp(target, 0, 1);
  const diff = safeTarget - current;
  if (Math.abs(diff) <= 0.00035) {
    return { next: safeTarget, settled: true };
  }
  const dt = clamp(dtSeconds, 0.001, 0.05);
  const factor = 1 - Math.exp(-dampingPerSecond * dt);
  const next = clamp(current + diff * factor, 0, 1);
  const settled = Math.abs(safeTarget - next) <= 0.00035;
  return { next: settled ? safeTarget : next, settled };
}

/**
 * Menentukan apakah perangkat menjalankan animasi maskot aktif (hanya hormati Save-Data).
 */
export function evaluateScrubCapability(
  input: ScrubCapabilityInput
): ScrubCapabilityDecision {
  if (input.saveData) {
    return { enabled: false, reason: "save-data" };
  }
  return { enabled: true, reason: "ok" };
}
