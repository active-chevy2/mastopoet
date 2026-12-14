import { useState } from "react";

/** Starts a drag on pointer down; `createMoveHandler` is called once per drag. */
export function useHandlebarDrag(
  createMoveHandler: () => (event: PointerEvent) => void,
) {
  const [holding, setHolding] = useState(false);

  const onPointerDown = (event: React.PointerEvent) => {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    event.preventDefault();
    setHolding(true);

    const onMove = createMoveHandler();
    const onEnd = () => {
      setHolding(false);
      document.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerup", onEnd);
      document.removeEventListener("pointercancel", onEnd);
    };

    document.addEventListener("pointermove", onMove);
    document.addEventListener("pointerup", onEnd);
    document.addEventListener("pointercancel", onEnd);
  };

  return { holding, onPointerDown };
}
