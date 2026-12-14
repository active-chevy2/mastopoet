import { useRef } from "react";
import { useHandlebarDrag } from "../utils/use-handlebar-drag";

interface HandlebarProps {
  height: number;
  setHeight: (height: number) => void;
  side: "top" | "bottom";
}

export default function VerticalHandlebar({
  height,
  setHeight,
  side,
}: HandlebarProps) {
  const ref = useRef<HTMLDivElement>(null);
  const { holding, onPointerDown } = useHandlebarDrag(() => {
    const globalize = (num: number) => num + window.scrollY;
    const y =
      side === "top"
        ? globalize(ref.current?.getBoundingClientRect().top || 0) +
          height / 2 +
          12
        : globalize(ref.current?.getBoundingClientRect().bottom || 0) -
          height / 2 -
          4;

    return (event) => {
      const difference = side === "top" ? y - event.pageY : event.pageY - y;
      setHeight(difference * 2);
    };
  });

  return (
    <div
      className={`handlebar ${side}`}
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
