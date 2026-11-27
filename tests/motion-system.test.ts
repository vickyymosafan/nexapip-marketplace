import assert from "node:assert/strict";
import { readFileSync, existsSync } from "node:fs";
import path from "node:path";
import { describe, it } from "node:test";

const ROOT = process.cwd();

function readProjectFile(relPath: string): string {
  const fullPath = path.join(ROOT, relPath);
  assert.equal(existsSync(fullPath), true, `Expected file to exist: ${relPath}`);
  return readFileSync(fullPath, "utf8");
}

describe("Sitewide Motion System", () => {
  it("wraps App Router pages with PageTransitionShell in src/app/template.tsx", () => {
    const templateSrc = readProjectFile("src/app/template.tsx");

    assert.match(templateSrc, /PageTransitionShell/);
    assert.match(
      templateSrc,
      /<PageTransitionShell>\{children\}<\/PageTransitionShell>/,
      "src/app/template.tsx should wrap {children} with PageTransitionShell",
    );
  });

  it("implements reduced-motion guard, reveal arming, observers, and route stage in PageTransitionShell.tsx", () => {
    const shellSrc = readProjectFile(
      "src/components/motion/PageTransitionShell.tsx",
    );

    assert.match(shellSrc, /"use client"/);
    assert.match(shellSrc, /usePathname/);
    assert.match(shellSrc, /prefers-reduced-motion:\s*reduce/);
    assert.match(shellSrc, /dataset\.nxMotion\s*=\s*"ready"/);
    assert.match(shellSrc, /delete\s+root\.dataset\.nxMotion/);
    assert.match(shellSrc, /\[data-nx-reveal\]/);
    assert.match(shellSrc, /IntersectionObserver/);
    assert.match(shellSrc, /MutationObserver/);
    assert.match(shellSrc, /getElementById\("main-content"\)/);
    assert.match(shellSrc, /dataset\.nxIn\s*=\s*"true"/);
    assert.match(shellSrc, /nx-page-stage/);
    assert.match(shellSrc, /nx-route-beam/);
    assert.match(shellSrc, /nx-route-wash/);
    assert.match(shellSrc, /delete\s+target\.dataset\.nxIn/);
    assert.match(shellSrc, /removeEventListener\("change"/);
    assert.match(shellSrc, /900/);
  });

  it("defines view transitions, top-layer dialog transitions, scroll reveals, micro-interactions, and reduced-motion guards in globals.css", () => {
    const globalsCss = readProjectFile("src/styles/globals.css");

    // Motion tokens
    for (const token of [
      "--nx-ease-expo: cubic-bezier(0.16, 1, 0.3, 1);",
      "--nx-dur-fast: 220ms;",
      "--nx-dur-base: 560ms;",
      "--nx-dur-slow: 760ms;",
    ]) {
      assert.ok(globalsCss.includes(token), `Missing motion token: ${token}`);
    }

    // Upgraded nx-route-swap without opacity dip
    const routeSwapBlock = globalsCss.match(
      /@keyframes\s+nx-route-swap\s*\{(?:[^{}]*|\{[^{}]*\})*\}/,
    )?.[0];
    assert.ok(routeSwapBlock, "Expected @keyframes nx-route-swap block");
    assert.match(routeSwapBlock, /clip-path:\s*inset\(0 0 14% 0\)/);
    assert.match(routeSwapBlock, /clip-path:\s*inset\(0 0 0% 0\)/);
    assert.doesNotMatch(
      routeSwapBlock,
      /opacity:\s*0(?:\.\d+)?/,
      "nx-route-swap must keep opacity: 1 to avoid WCAG contrast dips",
    );

    // Cross-Document View Transitions
    assert.match(globalsCss, /@view-transition\s*\{\s*navigation:\s*auto;\s*\}/);
    assert.match(globalsCss, /::view-transition-old\(root\)/);
    assert.match(globalsCss, /::view-transition-new\(root\)/);
    assert.match(globalsCss, /::view-transition-group\(\*\)/);

    // Native <dialog> top-layer transitions
    assert.match(globalsCss, /@starting-style/);
    assert.match(globalsCss, /transition-behavior:\s*allow-discrete;/);
    assert.match(globalsCss, /transition-property:[^;]*overlay/);
    assert.match(globalsCss, /dialog\[open\]/);
    assert.match(globalsCss, /dialog\[open\]::backdrop/);

    // Page stage, route beam & atmospheric top wash
    assert.match(globalsCss, /\.nx-page-stage/);
    assert.match(globalsCss, /\.nx-route-beam/);
    assert.match(globalsCss, /\.nx-route-wash/);
    assert.match(globalsCss, /filter:\s*blur\(6px\)/);

    // Scroll reveal variants gated by html[data-nx-motion="ready"] + contrast-safe keyframe bursts
    assert.match(globalsCss, /html\[data-nx-motion="ready"\]\s+\[data-nx-reveal\]/);
    for (const variant of [
      "heading",
      "text",
      "up",
      "card",
      "media",
      "left",
      "right",
      "btn",
    ]) {
      assert.ok(
        globalsCss.includes(
          `html[data-nx-motion="ready"] [data-nx-reveal="${variant}"]:not([data-nx-in="true"])`,
        ),
        `Missing scroll reveal variant: ${variant}`,
      );
      assert.ok(
        globalsCss.includes(
          `html[data-nx-motion="ready"] [data-nx-reveal="${variant}"][data-nx-in="true"]`,
        ),
        `Missing cinematic entry burst for variant: ${variant}`,
      );
    }

    for (const keyframe of [
      "@keyframes nx-enter-heading",
      "@keyframes nx-enter-text",
      "@keyframes nx-enter-up",
      "@keyframes nx-enter-card",
      "@keyframes nx-enter-media",
      "@keyframes nx-enter-side",
      "@keyframes nx-enter-btn",
    ]) {
      assert.ok(globalsCss.includes(keyframe), `Missing keyframe burst: ${keyframe}`);
    }

    assert.match(
      globalsCss,
      /\.nx-stagger-grid\s*>\s*\.nx-stagger-item:not\(\[data-nx-reveal\]\)/,
      "Legacy .nx-stagger-item must not conflict with [data-nx-reveal] cards",
    );

    // Scroll-driven parallax & kinetic micro-interactions
    for (const selector of [
      ".nx-parallax-depth",
      ".nx-btn-shine",
      ".nx-btn-arrow-up",
      ".nx-media-zoom",
      ".nx-nav-link",
      ".nx-card-sheen",
    ]) {
      assert.ok(globalsCss.includes(selector), `Missing selector: ${selector}`);
    }

    // Accessibility media queries
    assert.match(globalsCss, /@media\s*\(prefers-reduced-motion:\s*no-preference\)/);
    assert.match(globalsCss, /@media\s*\(prefers-reduced-motion:\s*reduce\)/);
    assert.match(globalsCss, /@media\s*\(forced-colors:\s*active\)/);

    // Existing styles preserved
    assert.match(globalsCss, /\.nx-footer-neon-shell/);
    assert.match(globalsCss, /\.nx-promo-surface/);
  });

  it("defines hero scroll bridge, scroll cue, enhanced scroll-driven seams, and reduced-motion resets in hero.css", () => {
    const heroCss = readProjectFile("src/components/hero/hero.css");

    assert.match(heroCss, /\.nx-hero-scroll-bridge/);
    assert.match(heroCss, /@keyframes\s+nx-hero-exit-glide/);
    assert.match(heroCss, /animation-range:\s*exit 0% exit 75%;/);

    assert.match(heroCss, /\.nx-scroll-cue\s+\.nx-scroll-cue-icon/);
    assert.match(heroCss, /@keyframes\s+nx-cue-float/);
    assert.match(heroCss, /translate3d\(0,\s*5px,\s*0\)/);

    assert.match(heroCss, /translate3d\(0,\s*52px,\s*0\)\s*scale\(0\.958\)/);
    assert.match(heroCss, /animation-range:\s*entry 0% entry 38%;/);

    assert.match(heroCss, /@keyframes\s+nx-seam-expand/);
    assert.match(heroCss, /scaleX\(0\.08\)/);
    assert.match(heroCss, /animation-range:\s*entry 0% entry 40%;/);
    assert.match(heroCss, /\.nx-section-seam::after/);
    assert.match(heroCss, /@keyframes\s+nx-seam-aura-bloom/);

    // Reduced-motion reset covers new hero motion classes
    const reducedBlockMatch = heroCss.match(
      /@media\s*\(prefers-reduced-motion:\s*reduce\)\s*\{([\s\S]*)\}\s*$/,
    );
    assert.ok(reducedBlockMatch, "Expected prefers-reduced-motion: reduce block in hero.css");
    const reducedBlock = reducedBlockMatch[1];
    assert.match(reducedBlock, /\.nx-hero-scroll-bridge/);
    assert.match(reducedBlock, /\.nx-scroll-cue/);

    // Existing studio & mascot styles preserved
    assert.match(heroCss, /\.nx-sec03-studio/);
    assert.match(heroCss, /\.nx-sec04-studio/);
    assert.match(heroCss, /\.nx-sec05-studio/);
    assert.match(heroCss, /\.nx-mascot-cutout/);
  });
});
