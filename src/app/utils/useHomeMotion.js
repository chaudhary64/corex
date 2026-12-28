import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import "lenis/dist/lenis.css";
import { EASE } from "./motion";

gsap.registerPlugin(useGSAP, ScrollTrigger);

function smoothScroll() {
  const lenis = new Lenis({
    lerp: 0.11,
    autoToggle: true,
    virtualScroll({ event, deltaY }) {
      // Discard queued wheel travel on reversal, before Lenis adds the new delta.
      if (event.type === "wheel" && !event.ctrlKey && lenis.isScrolling === "smooth"
        && deltaY * (lenis.targetScroll - lenis.animatedScroll) < 0) {
        lenis.reset();
      }
    },
  });
  const tick = seconds => lenis.raf(seconds * 1000);
  // Hand hash navigation back to the browser, including the mobile menu's delayed jump.
  function resetOnLink(event) {
    if (event.target.closest?.('a[href^="#"]')) lenis.reset();
  }
  window.addEventListener("click", resetOnLink);
  lenis.on("scroll", ScrollTrigger.update);
  gsap.ticker.add(tick);

  return () => {
    window.removeEventListener("click", resetOnLink);
    gsap.ticker.remove(tick);
    lenis.destroy();
  };
}

export default function useHomeMotion(main, closing) {
  useGSAP(() => {
    const media = gsap.matchMedia(main);
    const motion = "(prefers-reduced-motion: no-preference)";
    media.add(motion + " and (any-pointer: fine)", smoothScroll);
    media.add(motion, () => {
      const all = gsap.utils.selector(main);

      if (window.scrollY < 10 && (!location.hash || location.hash === "#home")) {
        const intro = gsap.timeline({ paused: true, defaults: { ease: "power3.out", clearProps: "transform,opacity" } });
        intro
          .from(all(".photo"), { opacity: 0, xPercent: 5, duration: 1, ease: "power2.out" }, .19)
          .from(all(".hero .kicker"), { opacity: 0, x: -16, duration: .55 }, .04)
          .from(all("h1 > span > span"), {
            yPercent: 110, duration: .8, stagger: .105, ease: "power3.out",
          }, 0)
          .from(all(".intro, .actions, .hero .controls"), {
            opacity: 0, y: 14, duration: .65, stagger: .08,
          }, .38)
          .from(all(".pulse"), { opacity: 0, duration: .36 }, .51)
          .from(all(".stats dl > div"), { opacity: 0, y: 12, duration: .55, stagger: .055 }, .58);
        gsap.ticker.add(() => intro.play(), true);
      }

      function reveal(trigger, targets, options = {}) {
        gsap.from(targets, {
          opacity: 0, y: 18, duration: .62, stagger: .065, ease: EASE.out,
          clearProps: "transform,opacity",
          ...options,
          scrollTrigger: { trigger, start: "top 96%", once: true, fastScrollEnd: true },
        });
      }

      for (const label of all(".block-space .kicker")) {
        const copy = label.parentElement.querySelectorAll(":scope > :is(.kicker, h2, p)");
        reveal(label, copy);
      }
      reveal(all(".story-slides")[0], all(".story-slides"));
      for (const frame of all(".tile, .club-image")) {
        const image = frame.querySelector("img");
        gsap.from(image, {
          scale: 1.065, duration: .85, ease: EASE.out, clearProps: "transform",
          immediateRender: false,
          scrollTrigger: {
            trigger: frame, start: "top bottom", once: true, fastScrollEnd: true,
            onEnter: self => {
              // Skip the zoom when flicking past a group of large photos.
              if (Math.abs(self.getVelocity()) > 1800) self.animation.progress(1);
            },
          },
        });
        const caption = frame.querySelectorAll("span");
        reveal(caption[0], caption, { y: 10, duration: .45, stagger: .045 });
      }

      // Keep prices and features together, even on a fast jump to membership.
      for (const card of all("#pricing .tiles > div")) {
        reveal(card, card, { y: 22, duration: .55 });
      }
      reveal(closing.current, closing.current.children, { stagger: .1, y: 20 });
    });
    return () => media.revert();
  }, { scope: main });
}
