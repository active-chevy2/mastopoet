import { RefObject, useEffect, useState } from "react";
import { canvasPadding, postScale, ratios, RatioId } from "../config";

export interface CanvasSize {
  width: number;
  height: number;
}

/** Smallest canvas with the exact ratio that fits the post plus padding. */
export function fitRatio(
  postWidth: number,
  postHeight: number,
  ratioId: RatioId,
): CanvasSize {
  const ratio = ratios.find((r) => r.id === ratioId) ?? ratios[0];
  const target = ratio.w / ratio.h;
  const minW = postWidth * postScale + canvasPadding * 2;
  const minH = postHeight * postScale + canvasPadding * 2;
  if (minW / minH > target) {
    return { width: minW, height: Math.ceil(minW / target) };
  }
  return { width: Math.ceil(minH * target), height: minH };
}

export default function usePostSize(ref: RefObject<HTMLElement>, deps: unknown[]) {
  const [size, setSize] = useState({ width: 600, height: 300 });

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const measure = () =>
      setSize({ width: el.offsetWidth, height: el.offsetHeight });
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);

  return size;
}
