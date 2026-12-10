"use client";

import { usePathname } from "next/navigation";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(useGSAP, ScrollTrigger, SplitText);

// Played on the way down, rewound when the element scrolls back below the fold.
const replay = "play none none reverse";

/**
 * Every scroll-linked animation on the site, in one place. Targets are picked by class or data attribute:
 * - [data-split]: headings whose words rise out of a mask.
 * - [data-reveal]: blocks that slide up and fade in.
 * Never animate the map or the Reddit embeds: transforms on them break panning and the iframes.
 * Reduced motion skips all of it, leaving the plain page.
 */
export function ScrollEffects() {
  const pathname = usePathname();

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add("(prefers-reduced-motion: no-preference)", () => {
        // ---- Header: progress bar and shadow ----
        gsap.fromTo(
          ".scroll-progress",
          { scaleX: 0 },
          { scaleX: 1, ease: "none", scrollTrigger: { start: 0, end: "max", scrub: 0.3 } },
        );
        gsap.fromTo(
          ".header-shadow",
          { opacity: 0 },
          { opacity: 1, ease: "none", scrollTrigger: { start: 0, end: 120, scrub: true } },
        );

        // ---- Hero: video zooms and sinks, text lifts away, panel pulls in ----
        const hero = document.querySelector(".hero-panel");
        if (hero) {
          const heroScroll = { trigger: hero, start: "top top+=80", end: "bottom top", scrub: true };
          gsap.to(".hero-media", { scale: 1.3, yPercent: 18, ease: "none", scrollTrigger: heroScroll });
          gsap.to(".hero-text", { y: -160, opacity: 0, ease: "none", scrollTrigger: heroScroll });
          gsap.to(hero, { scale: 0.9, ease: "none", scrollTrigger: heroScroll });
        }

        // ---- Headings: words rise out of a mask ----
        gsap.utils.toArray<HTMLElement>("[data-split]").forEach((heading) => {
          const split = SplitText.create(heading, { type: "words", mask: "words" });
          gsap.from(split.words, {
            yPercent: 110,
            rotate: 4,
            duration: 0.9,
            ease: "power4.out",
            stagger: 0.07,
            scrollTrigger: { trigger: heading, start: "top 88%", toggleActions: replay },
          });
        });

        // ---- Blocks: slide up and fade in ----
        gsap.utils.toArray<HTMLElement>("[data-reveal]").forEach((block) => {
          gsap.from(block, {
            y: 70,
            opacity: 0,
            duration: 1,
            ease: "power3.out",
            scrollTrigger: { trigger: block, start: "top 90%", toggleActions: replay },
          });
        });

        // ---- Spot cards: rise in as a staggered wave, row by row ----
        // Only cards below the fold start hidden; hiding ones already on screen would make them blink at load.
        const cardsBelowFold = gsap.utils
          .toArray<HTMLElement>(".spot-card")
          .filter((card) => card.getBoundingClientRect().top > window.innerHeight * 0.92);
        gsap.set(cardsBelowFold, { y: 90, opacity: 0, scale: 0.92 });
        ScrollTrigger.batch(".spot-card", {
          start: "top 92%",
          onEnter: (cards) =>
            gsap.to(cards, { y: 0, opacity: 1, scale: 1, duration: 0.8, ease: "back.out(1.4)", stagger: 0.12, overwrite: true }),
          onLeaveBack: (cards) =>
            gsap.to(cards, { y: 90, opacity: 0, scale: 0.92, duration: 0.4, stagger: 0.05, overwrite: true }),
        });

        // ---- Suggest a spot: the pin drops in and bounces ----
        gsap.from(".suggest-pin", {
          y: -180,
          rotate: -25,
          opacity: 0,
          duration: 1.2,
          ease: "bounce.out",
          scrollTrigger: { trigger: ".suggest-pin", start: "top 90%", toggleActions: replay },
        });

        // ---- Join panel: grows to full size as it scrolls in; glows drift across it ----
        const join = document.querySelector(".join-panel");
        if (join) {
          gsap.fromTo(
            join,
            { scale: 0.82, borderRadius: "6rem" },
            { scale: 1, borderRadius: "1.5rem", ease: "none", scrollTrigger: { trigger: join, start: "top bottom", end: "top 45%", scrub: true } },
          );
          gsap.utils.toArray<HTMLElement>(".join-shape").forEach((shape, index) => {
            const direction = index % 2 === 0 ? 1 : -1;
            gsap.fromTo(
              shape,
              { yPercent: -120 * direction, scale: 0.6 },
              { yPercent: 120 * direction, scale: 1.4, ease: "none", scrollTrigger: { trigger: join, start: "top bottom", end: "bottom top", scrub: true } },
            );
          });
        }

        // ---- Footer: columns rise in one after another ----
        gsap.from(".site-footer-column", {
          y: 60,
          opacity: 0,
          duration: 0.9,
          ease: "power3.out",
          stagger: 0.15,
          scrollTrigger: { trigger: ".site-footer-column", start: "top 95%", toggleActions: replay },
        });
      });

      // Content can change height without a resize (map/list toggle on phones, embeds loading), so re-measure.
      // Refreshing jumps the scroll position, which cancels a smooth scroll in progress (back to top, nav
      // links), so it waits until scrolling has been still for a moment.
      let timer = 0;
      let pending = false;
      const scheduleRefresh = () => {
        window.clearTimeout(timer);
        timer = window.setTimeout(() => {
          pending = false;
          ScrollTrigger.refresh();
        }, 200);
      };
      const observer = new ResizeObserver(() => {
        pending = true;
        scheduleRefresh();
      });
      const onScroll = () => {
        if (pending) scheduleRefresh();
      };
      observer.observe(document.body);
      window.addEventListener("scroll", onScroll, { passive: true });

      return () => {
        observer.disconnect();
        window.removeEventListener("scroll", onScroll);
        window.clearTimeout(timer);
        mm.revert();
      };
    },
    // Re-run per page: each page has its own elements to animate.
    { dependencies: [pathname], revertOnUpdate: true },
  );

  return null;
}
