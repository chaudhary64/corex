import { useRef } from "react";

export default function useSlideSwipe(index, count, onChange) {
  const start = useRef(null);
  return {
    onPointerDown(event) {
      if (event.pointerType !== "touch") return;
      start.current = event.isPrimary
        ? { id: event.pointerId, x: event.clientX, y: event.clientY }
        : null;
    },
    onPointerCancel() {
      start.current = null;
    },
    onPointerUp(event) {
      const point = start.current;
      if (!point || point.id !== event.pointerId) return;
      start.current = null;
      const dx = event.clientX - point.x;
      const dy = event.clientY - point.y;
      if (Math.abs(dx) < 40 || Math.abs(dx) < Math.abs(dy) * 1.5) return;
      onChange((index + count - Math.sign(dx)) % count);
    },
  };
}
