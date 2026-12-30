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

function entrance(trigger) {
  return gsap.timeline({
    defaults: { duration: .7, ease: "power3.out", clearProps: "transform,opacity" },
    scrollTrigger: {
      trigger, start: "clamp(top 86%)", once: true, fastScrollEnd: true,
    },
  });
}

function revealCopy(group, trigger) {
  const tl = entrance(trigger);
  const label = group.querySelector(".kicker");
  const words = group.querySelectorAll(".word-mask > span");
  const details = group.querySelectorAll(":scope > .action");
  if (label) tl.from(label, { opacity: 0, x: -24, duration: .5 }, 0);
  if (words.length) tl.from(words, { yPercent: 115, stagger: .03, duration: .8 }, .09);
  if (details.length) tl.from(details, { opacity: 0, y: 24, ease: EASE.out }, .28);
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
            yPercent: 110, duration: .8, stagger: .03, ease: "power3.out",
          }, 0)
          .from(all(".intro, .actions, .hero .controls"), {
            opacity: 0, y: 14, duration: .65, stagger: .03,
          }, .38)
          .from(all(".pulse"), { opacity: 0, duration: .36 }, .51);
        gsap.ticker.add(() => intro.play(), true);
      }

      revealCopy(all("#programs")[0], all("#programs .kicker")[0]);
      revealCopy(closing.current, closing.current);

      if (CSS.supports("animation-timeline: view()")) return;
      const club = all(".club-image")[0];
      // The overscan keeps both edges covered throughout the pan.
      gsap.fromTo(club.querySelector("img"), { yPercent: -6, scale: 1.15 }, {
        yPercent: 6, scale: 1.15, ease: "none",
        scrollTrigger: { trigger: club, start: "top bottom", end: "bottom top", scrub: .35 },
      });
    });

    media.add({ motion, stacked: "(max-width: 740px)" }, ({ conditions }) => {
      if (!conditions.motion) return;
      const grid = main.current.querySelector("#programs .tiles");
      const row = conditions.stacked ? null : entrance(grid);
      Array.from(grid.children).forEach((card, index) => {
        const cover = card.querySelector(".tile-cover");
        const tl = row ?? entrance(card);
        gsap.set(cover, { yPercent: 0, y: 0 });
        tl.to(cover, {
          yPercent: 100, duration: .9, clearProps: "transform",
        }, conditions.stacked ? 0 : index * .03);
      });
    });
    return () => media.revert();
  }, { scope: main });
}
