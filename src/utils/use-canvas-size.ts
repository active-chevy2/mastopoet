import { RefObject, useEffect, useLayoutEffect, useState } from "react";
import { ratios, RatioId } from "../config";

export interface CanvasSize {
  width: number;
  height: number;
}

export interface FitLayout {
  postWidth: number;
  postHeight: number;
  canvas: CanvasSize;
}

const minWidth = 360;
const maxWidth = 1400;
const step = 8;

/** Finds the narrowest post layout whose wrapped height fits the ratio, so text is as large as possible. */
function computeLayout(el: HTMLElement, ratioId: RatioId): FitLayout {
  const ratio = ratios.find((r) => r.id === ratioId) ?? ratios[0];
  const target = ratio.w / ratio.h;
  let width = minWidth;
  let height = 0;
  for (; width <= maxWidth; width += step) {
    el.style.width = `${width}px`;
    height = el.offsetHeight;
    if (height <= width / target) break;
  }
  width = Math.min(width, maxWidth);
  el.style.width = `${width}px`;
  height = el.offsetHeight;
  const canvasWidth = Math.ceil(Math.max(width, height * target));
  const canvasHeight = Math.ceil(canvasWidth / target);
  return {
    postWidth: width,
    postHeight: height,
    canvas: { width: canvasWidth, height: canvasHeight },
  };
}

export default function useFitLayout(
  ref: RefObject<HTMLElement>,
  ratioId: RatioId,
  deps: unknown[],
) {
  const [layout, setLayout] = useState<FitLayout>({
    postWidth: 600,
    postHeight: 300,
    canvas: { width: 600, height: 600 },
  });

  const update = () => {
    const el = ref.current;
    if (!el) return;
    const next = computeLayout(el, ratioId);
    setLayout((prev) =>
      prev.postWidth === next.postWidth &&
      prev.postHeight === next.postHeight &&
      prev.canvas.width === next.canvas.width &&
      prev.canvas.height === next.canvas.height
        ? prev
        : next,
    );
  };

  useLayoutEffect(update, [ratioId, ...deps]);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.addEventListener("load", update, true);
    document.fonts?.ready.then(update);
    return () => el.removeEventListener("load", update, true);
  }, [ratioId, ...deps]);

  return layout;
}
