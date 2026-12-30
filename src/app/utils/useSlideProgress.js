import { useLayoutEffect, useRef } from "react";
import gsap from "gsap";
import { prefersReduced } from "./motion";

export default function useSlideProgress(index, setIndex, count, playing, duration) {
  const progress = useRef(null);
  const timer = useRef(null);
  const seeking = useRef(false);
  const running = useRef(false);
  useLayoutEffect(() => {
    const bar = progress.current;
    const start = index / count;
    // Ease back at the loop boundary and seek smoothly after manual navigation.
    seeking.current = !prefersReduced() && Math.abs(gsap.getProperty(bar, "scaleX") - start) > .001;
    const seekDuration = seeking.current ? .35 : 0;
    const seek = gsap.to(bar, {
      scaleX: start, duration: seekDuration, ease: "power2.out",
    });
    timer.current = gsap.fromTo(bar, { scaleX: start }, {
      scaleX: (index + 1) / count,
      paused: true, immediateRender: false, duration: duration - seekDuration, ease: "none",
      onComplete: () => setIndex((index + 1) % count),
    });
    seek.eventCallback("onComplete", () => {
      seeking.current = false;
      if (running.current) timer.current.play();
    });
    return () => {
      seek.kill();
      timer.current.kill();
    };
  }, [index, count, duration, setIndex]);
  useLayoutEffect(() => {
    running.current = playing;
    timer.current.paused(!playing || seeking.current);
  }, [index, playing, count, duration, setIndex]);

  return progress;
}
