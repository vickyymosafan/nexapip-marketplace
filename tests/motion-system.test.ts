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
    assert.match(shellSrc, /\.nx-section-seam/);
    assert.match(shellSrc, /dataset\.nxSeamIn\s*=\s*"true"/);
    assert.match(shellSrc, /delete\s+target\.dataset\.nxIn/);
    assert.match(shellSrc, /delete\s+target\.dataset\.nxSeamIn/);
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
    const pageStageBlock = globalsCss.match(
      /\.nx-page-stage\s*\{[^}]*\}/,
    )?.[0];
    assert.ok(pageStageBlock, "Expected .nx-page-stage block in globals.css");
    assert.match(
      pageStageBlock,
      /animation:\s*nx-page-enter\s+520ms\s+var\(--nx-ease-expo\)\s+backwards;/,
      ".nx-page-stage must use fill-mode backwards so it never traps position: fixed descendants",
    );
    assert.doesNotMatch(
      pageStageBlock,
      /\b(?:both|forwards)\b/,
      ".nx-page-stage must NOT retain transform/filter via both/forwards fill-mode",
    );
    assert.match(globalsCss, /\.nx-route-beam/);
    assert.match(globalsCss, /\.nx-route-wash/);
    assert.match(globalsCss, /filter:\s*blur\(6px\)/);

    // Floating mascot must portal directly onto document.body and stay above section cards
    const mascotDirectorSrc = readProjectFile(
      "src/components/hero/HomeMascotDirector.tsx",
    );
    assert.match(mascotDirectorSrc, /createPortal\(/);
    assert.match(mascotDirectorSrc, /document\.body/);
    assert.match(mascotDirectorSrc, /data-mascot-floating="true"/);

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

    // Scroll-driven universal section exit-entry seams & kinetic micro-interactions
    for (const selector of [
      ".nx-parallax-depth",
      ".nx-section-seam::before",
      ".nx-section-seam::after",
      ".nx-scroll-section-body",
      ".nx-scroll-section-enter-only",
      ".nx-section-exit-bridge",
      "@keyframes nx-section-enter",
      "@keyframes nx-section-exit",
      "@keyframes nx-section-exit-glide",
      "@keyframes nx-seam-expand",
      "@keyframes nx-seam-dim",
      "@keyframes nx-seam-aura-bloom",
      "@keyframes nx-seam-aura-dim",
      ".nx-btn-shine",
      ".nx-btn-arrow-up",
      ".nx-media-zoom",
      ".nx-nav-link",
      ".nx-card-sheen",
    ]) {
      assert.ok(globalsCss.includes(selector), `Missing selector/keyframe: ${selector}`);
    }

    assert.match(
      globalsCss,
      /animation-range:\s*entry 0% entry 36%,\s*exit 20% exit 92%;/,
      "Universal .nx-scroll-section-body must animate both entry and exit ranges",
    );

    assert.match(
      globalsCss,
      /view-timeline:\s*--nx-seam-tl block;/,
      ".nx-section-seam must declare a named view-timeline so ::before/::after track the whole section",
    );

    const footerShellBlock = globalsCss.match(
      /\.nx-footer-neon-shell\s*\{[^}]*\}/,
    )?.[0];
    assert.ok(footerShellBlock, "Expected .nx-footer-neon-shell block in globals.css");
    assert.match(
      footerShellBlock,
      /overflow:\s*clip;/,
      ".nx-footer-neon-shell must use overflow: clip so view() is not trapped",
    );
    assert.doesNotMatch(
      footerShellBlock,
      /overflow:\s*hidden;/,
      ".nx-footer-neon-shell must NOT use overflow: hidden (traps view() scroll timelines)",
    );

    // Accessibility media queries
    assert.match(globalsCss, /@media\s*\(prefers-reduced-motion:\s*no-preference\)/);
    assert.match(globalsCss, /@media\s*\(prefers-reduced-motion:\s*reduce\)/);
    assert.match(globalsCss, /@media\s*\(forced-colors:\s*active\)/);

    // Existing styles preserved
    assert.match(globalsCss, /\.nx-footer-neon-shell/);
    assert.match(globalsCss, /\.nx-promo-surface/);
  });

  it("defines hero scroll bridge & scroll cue in hero.css without shadowing universal globals.css section exit-entry rules", () => {
    const heroCss = readProjectFile("src/components/hero/hero.css");

    assert.match(heroCss, /\.nx-hero-scroll-bridge/);
    assert.match(heroCss, /@keyframes\s+nx-hero-exit-glide/);
    assert.match(heroCss, /animation-range:\s*exit 0% exit 75%;/);

    assert.match(heroCss, /\.nx-scroll-cue\s+\.nx-scroll-cue-icon/);
    assert.match(heroCss, /@keyframes\s+nx-cue-float/);
    assert.match(heroCss, /translate3d\(0,\s*5px,\s*0\)/);

    // Ensure hero.css does not shadow universal .nx-scroll-section-body entry+exit rules from globals.css
    assert.doesNotMatch(
      heroCss,
      /@keyframes\s+nx-scroll-section-rise/,
      "hero.css must not shadow universal entry+exit section choreography from globals.css",
    );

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

  it("wires universal section seams and exit-entry bridges across all homepage sections, SiteFooter, and inner routes", () => {
    const targets: Array<{ file: string; tokens: string[] }> = [
      {
        file: "src/app/page.tsx",
        tokens: ["nx-section-seam", "nx-scroll-section-body"],
      },
      {
        file: "src/components/home/NexaPipCuratedStandardsSection.tsx",
        tokens: ["nx-section-seam", "nx-scroll-section-body"],
      },
      {
        file: "src/components/home/NexaPipFeaturedCatalogSection.tsx",
        tokens: ["nx-section-seam", "nx-scroll-section-body"],
      },
      {
        file: "src/components/home/NexaPipDeveloperStudioSection.tsx",
        tokens: ["nx-section-seam", "nx-scroll-section-body"],
      },
      {
        file: "src/components/layout/SiteFooter.tsx",
        tokens: ["nx-section-seam", "nx-scroll-section-enter-only"],
      },
      {
        file: "src/app/market/page.tsx",
        tokens: ["nx-section-exit-bridge", "nx-section-seam", "nx-scroll-section-body"],
      },
      {
        file: "src/app/market/[slug]/page.tsx",
        tokens: ["nx-section-seam", "nx-scroll-section-body"],
      },
      {
        file: "src/app/login/page.tsx",
        tokens: ["nx-section-exit-bridge"],
      },
      {
        file: "src/app/register/page.tsx",
        tokens: ["nx-section-exit-bridge"],
      },
    ];

    for (const target of targets) {
      const src = readProjectFile(target.file);
      for (const token of target.tokens) {
        assert.ok(
          src.includes(token),
          `${target.file} must wire universal section class "${token}"`,
        );
      }
      // Anti-regression guard: any <section> or <footer> carrying nx-section-seam must NOT use overflow-hidden
      // because CSS overflow: hidden establishes a 0px scroll container that traps animation-timeline: view().
      const seamTagMatches = src.match(/<(?:section|footer)\b[^>]*nx-section-seam[^>]*>/g) ?? [];
      for (const tag of seamTagMatches) {
        assert.doesNotMatch(
          tag,
          /\boverflow-hidden\b/,
          `${target.file} seam container must use overflow-clip / overflow-x-clip instead of overflow-hidden: ${tag}`,
        );
      }
    }
  });
});
