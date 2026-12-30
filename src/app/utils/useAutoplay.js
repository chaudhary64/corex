import { useEffect, useState } from "react";
import { prefersReduced } from "./motion";

export default function useAutoplay() {
  const state = useState(() => !prefersReduced());
  const [, setPlaying] = state;

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    // Never restart a carousel the visitor paused.
    const stop = () => {
      if (media.matches) setPlaying(false);
    };
    media.addEventListener("change", stop);
    return () => media.removeEventListener("change", stop);
  }, [setPlaying]);

  return state;
}
