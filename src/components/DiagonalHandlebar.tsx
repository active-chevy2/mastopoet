import { useRef } from "react";
import { maxWidth } from "../config";
import { useHandlebarDrag } from "../utils/use-handlebar-drag";

interface HandlebarProps {
  width: number;
  setWidth: (width: number) => void;
  height: number;
  setHeight: (height: number) => void;
  side: "right" | "left";
}
export default function DiagonalHandlebar({
  width,
  setWidth,
  height,
  setHeight,
  side,
}: HandlebarProps) {
  const ref = useRef<HTMLDivElement>(null);
  const { holding, onPointerDown } = useHandlebarDrag(() => {
    const ratio = isNaN(height / width) ? 0.5 : height / width;

    const x =
      side === "left"
        ? (ref.current?.getBoundingClientRect().left || 0) + width / 2 + 4 // 4 for centering
        : (ref.current?.getBoundingClientRect().right || 0) - width / 2 - 4;

    return (event) => {
      const difference = side === "left" ? x - event.pageX : event.pageX - x;
      const newWidth = Math.min(Math.max(difference * 2, 0), maxWidth);

      setWidth(newWidth);
      setHeight(newWidth * ratio);
    };
  });

  return (
    <div
      className={`handlebar diagonal-${side}`}
      onPointerDown={onPointerDown}
      ref={ref}
    >
      <svg
        viewBox="0 0 16 16"
        height={8}
        width={8}
        className={holding ? "active" : ""}
      >
        <circle cx="8" cy="8" r={8} fill={"currentColor"} />
      </svg>
    </div>
  );
}
