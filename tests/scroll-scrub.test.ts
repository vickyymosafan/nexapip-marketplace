import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  clamp,
  computeAtlasCoordinates,
  computeIntroTransform,
  evaluateScrubCapability,
  interpolateSectionMascot,
  MASCOT_ATLAS_SPEC,
  MASCOT_VIDEO_SPEC,
  stepInertialProgress,
} from "../src/components/hero/scroll-scrub";

describe("Presentation: Hero Maskot 3D NexaPip & Lintasan Section", () => {
  it("menjaga batas clamp dan konfigurasi aset media NexaPip tanpa jeda audio", () => {
    assert.equal(clamp(-0.5, 0, 1), 0);
    assert.equal(clamp(1.7, 0, 1), 1);

    assert.equal(MASCOT_VIDEO_SPEC.posterSrc, "/media/nexapip-mascot-poster.v1.webp");
    assert.equal(MASCOT_VIDEO_SPEC.audioSrc, "/media/nexapip-mascot-audio.v1.m4a");
    assert.equal("audioDelayMs" in MASCOT_VIDEO_SPEC, false);
    assert.equal(MASCOT_VIDEO_SPEC.introDurationMs, 7917);
    assert.equal(MASCOT_ATLAS_SPEC.sheetUrls[0], "/media/nexapip-mascot-atlas-0.v1.webp");
  });

  it("mengaktifkan animasi di semua layar dan hanya menonaktifkan saat Save-Data aktif", () => {
    assert.deepEqual(
      evaluateScrubCapability({
        prefersReducedMotion: true,
        saveData: false,
        viewportWidth: 1440,
      }),
      { enabled: true, reason: "ok" }
    );

    assert.deepEqual(
      evaluateScrubCapability({
        prefersReducedMotion: false,
        saveData: true,
        viewportWidth: 1440,
      }),
      { enabled: false, reason: "save-data" }
    );

    assert.deepEqual(
      evaluateScrubCapability({
        prefersReducedMotion: false,
        saveData: false,
        viewportWidth: 390,
      }),
      { enabled: true, reason: "ok" }
    );
  });

  it("memetakan koordinat sprite atlas dan interpolasi inersia sampai berhenti tepat di target", () => {
    assert.deepEqual(computeAtlasCoordinates(0), {
      sheetIndex: 0,
      sx: 0,
      sy: 0,
      sw: MASCOT_ATLAS_SPEC.frameWidth,
      sh: MASCOT_ATLAS_SPEC.frameHeight,
    });

    assert.deepEqual(computeAtlasCoordinates(41), {
      sheetIndex: 1,
      sx: MASCOT_ATLAS_SPEC.frameWidth,
      sy: 0,
      sw: MASCOT_ATLAS_SPEC.frameWidth,
      sh: MASCOT_ATLAS_SPEC.frameHeight,
    });

    const step = stepInertialProgress(0, 0.5, 0.016, 11);
    assert.equal(step.settled, false);
    assert.ok(step.next > 0 && step.next < 0.5);

    const exactStop = stepInertialProgress(0.4998, 0.5, 0.016, 11);
    assert.equal(exactStop.settled, true);
    assert.equal(exactStop.next, 0.5);
  });

  it("menghitung kurva intro zoom-out ke zoom-in dan lintasan dock lintas section tanpa keluar batas", () => {
    const startIntro = computeIntroTransform(0);
    const midIntro = computeIntroTransform(0.7);
    const endIntro = computeIntroTransform(1);

    assert.equal(startIntro.frameIndex, 0);
    assert.ok(startIntro.scale < 0.6);
    assert.ok(midIntro.scale > 1.0);
    assert.equal(endIntro.frameIndex, MASCOT_ATLAS_SPEC.totalFrames - 1);
    assert.equal(endIntro.scale, 1);

    const docks = [
      { id: "hero", docCenterX: 680, docCenterY: 400, height: 420 },
      { id: "flow", docCenterX: 1120, docCenterY: 980, height: 160 },
      { id: "pillars", docCenterX: 220, docCenterY: 1600, height: 160 },
      { id: "studio", docCenterX: 900, docCenterY: 2600, height: 176 },
    ];

    const atStart = interpolateSectionMascot(docks, 0, 1366, 768, 2200);
    assert.equal(atStart.activeDockId, "hero");
    assert.equal(atStart.viewCenterX, 680);

    const atMid = interpolateSectionMascot(docks, 900, 1366, 768, 2200);
    assert.ok(atMid.tiltDeg !== 0);
    assert.ok(atMid.viewCenterX >= 80 && atMid.viewCenterX <= 1286);
    assert.ok(atMid.frameIndex > 0 && atMid.frameIndex < 189);

    const atEnd = interpolateSectionMascot(docks, 2200, 1366, 768, 2200);
    assert.equal(atEnd.activeDockId, "studio");
    assert.equal(atEnd.frameIndex, 189);
    assert.equal(atEnd.tiltDeg, 0);
  });
});
