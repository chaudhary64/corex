import { useEffect, useRef, useState } from "react";
import { FiArrowUpRight } from "react-icons/fi";
import Logo from "./Logo";

export const links = [
  ["home", "Home"], ["programs", "Programs"], ["trainers", "The Club"],
  ["pricing", "Membership"], ["faq", "FAQ"],
];

export default function Nav() {
  const [open, setOpen] = useState(false);
  const [surface, setSurface] = useState("");
  const [hidden, setHidden] = useState(false);
  const [active, setActive] = useState("home");
  const hiddenRef = useRef(false);
  function updateHidden(next) {
    if (hiddenRef.current === next) return;
    hiddenRef.current = next;
    setHidden(next);
  }
  const toggle = useRef(null);
  const header = useRef(null);
  const menu = useRef(null);
  const pendingHash = useRef(null);

  function handleLink(event) {
    const link = event.target.closest('a[href^="#"]');
    if (!link || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    pendingHash.current = null;
    if (!open) return;
    event.preventDefault();
    pendingHash.current = link.hash;
    setOpen(false);
  }

  useEffect(() => {
    if (open || !pendingHash.current) return;
    // Wait for the actual exit transitions, including interrupted entrances.
    // With reduced motion there are no transitions to wait for.
    const animations = menu.current.getAnimations({ subtree: true });
    let cancelled = false;
    Promise.allSettled(animations.map(animation => animation.finished)).then(() => {
      if (cancelled || !pendingHash.current) return;
      window.location.hash = pendingHash.current;
      pendingHash.current = null;
    });
    return () => { cancelled = true; };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const desktop = window.matchMedia("(min-width: 821px)");
    const close = () => setOpen(false);
    desktop.addEventListener("change", close);
    return () => desktop.removeEventListener("change", close);
  }, [open]);

  useEffect(() => {
    const sections = links.map(([id]) => document.getElementById(id));
    const bar = header.current;
    let previous = window.scrollY;
    let travel = 0;
    let lastSurface, lastSection;
    let height, maxY, heroEnd, starts;

    // Read layout only when the page changes size, never for each wheel tick.
    function measure() {
      height = bar.offsetHeight;
      maxY = document.documentElement.scrollHeight - window.innerHeight;
      heroEnd = sections[0].getBoundingClientRect().bottom + window.scrollY;
      starts = sections.map(section => section.getBoundingClientRect().top + window.scrollY - height - 24);
      trackSection();
    }

    function trackSection() {
      const y = Math.max(0, Math.min(window.scrollY, maxY));
      const delta = y - previous;
      previous = y;
      // Accumulate small trackpad movements, restarting when direction changes.
      if (delta * travel < 0) travel = 0;
      travel += delta;
      const heroBottom = heroEnd - y;
      if (heroBottom > 0 || travel <= -12) updateHidden(false);
      else if (delta > 0 && (heroBottom + delta > 0 || travel >= height)) updateHidden(true);

      const nextSurface = heroBottom <= height ? "frosted" : y > 30 ? "over-hero" : "";
      if (nextSurface !== lastSurface) {
        lastSurface = nextSurface;
        setSurface(nextSurface);
      }
      const current = starts.findLastIndex(start => start <= y);
      if (current !== lastSection) {
        lastSection = current;
        setActive(sections[current]?.id ?? "home");
      }
    }
    const observer = new ResizeObserver(measure);
    observer.observe(bar);
    observer.observe(document.body);
    measure();
    window.addEventListener("scroll", trackSection, { passive: true });
    window.addEventListener("resize", measure);
    return () => {
      window.removeEventListener("scroll", trackSection);
      observer.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, []);

  return (
    <header
      ref={header}
      className={open ? "frosted" : surface}
      data-hidden={hidden && !open}
      onFocus={() => updateHidden(false)}
      onKeyDown={event => {
        if (event.key === "Escape" && open) {
          setOpen(false);
          toggle.current.focus();
        }
      }}
      onBlur={event => {
        if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
      }}
      onClick={handleLink}
    >
      <div className="shell nav-bar">
        <Logo />
        <button className="menu-toggle" ref={toggle} aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open} aria-controls="navigation" onClick={event => {
            event.currentTarget.focus({ preventScroll: true });
            pendingHash.current = null;
            setOpen(!open);
          }}>
          <span aria-hidden="true" />
        </button>
        <nav data-lenis-prevent={open ? "" : undefined} ref={menu} id="navigation" aria-label="Main" className={open ? "expanded" : ""}>
          {links.map(([id, label], index) => <a key={id} href={"#" + id}
            style={{ "--enter-order": index }}
            aria-current={active === id ? "location" : undefined}>
            <span className="menu-index" aria-hidden="true">0{index + 1}</span>
            {label}
            <FiArrowUpRight aria-hidden="true" />
          </a>)}
        </nav>
        <a href="#pricing" className="action dark">Join now <FiArrowUpRight /></a>
      </div>
    </header>
  );
}
