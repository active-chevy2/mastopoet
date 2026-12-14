import { Ref, useEffect, useMemo, useRef, useState } from "react";
import PostItem, { Post } from "./PostItem";
import { Options, maxHeight, maxWidth } from "../config";
import HorizontalHandlebar from "./HorizontalHandlebar";
import VerticalHandlebar from "./VerticalHandlebar";
import DiagonalHandlebar from "./DiagonalHandlebar";

interface PostContainerProps {
  post: Post;
  height: number;
  setHeight: (val: number) => void;
  width: number;
  setWidth: (val: number) => void;
  rendering: boolean;
  screenshotRef: Ref<HTMLDivElement>;
  options: Options;
  onImageLoadError: (host: string) => void;
}

export default function PostContainer({
  post,
  height,
  setHeight,
  width,
  setWidth,
  rendering,
  screenshotRef,
  options,
  onImageLoadError,
}: PostContainerProps) {
  const ref = useRef<HTMLDivElement>(null);
  const sizeRef = useRef<HTMLDivElement>(null);
  const [viewportWidth, setViewportWidth] = useState(window.innerWidth);

  useEffect(() => {
    const onResize = () => setViewportWidth(window.innerWidth);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  useMemo(() => {
    if (!sizeRef.current) return;
    sizeRef.current.style.height = rendering
      ? `${Math.ceil(sizeRef.current.clientHeight)}px`
      : "";
  }, [rendering]);

  const fitsDesktop = viewportWidth > 608 + maxWidth;

  return (
    <div className="flex-center">
      {/** Scaling, width 600px + 8px for handles */}
      <div
        style={{
          padding: fitsDesktop
            ? `${(maxHeight - height) / 2}px ${(maxWidth - width) / 2}px`
            : "0",
          transform: `scale(${
            fitsDesktop ? 1 : rendering ? 1 : viewportWidth / (608 + width)
          })`,
        }}
        ref={sizeRef}
      >
        <div
          className={`theme-${options.theme} gradient-box ${
            width == 0 && height == 0 ? "" : "gradient"
          } dynamic-padding`}
          style={{
            padding: `${height / 2}px ${width / 2}px`,
            borderRadius: rendering ? "0" : "1rem",
            background: width == 0 && height == 0 ? "" : options.background,
          }}
          ref={screenshotRef}
        >
          <HorizontalHandlebar width={width} setWidth={setWidth} side="left" />
          <DiagonalHandlebar
            width={width}
            setWidth={setWidth}
            height={height}
            setHeight={setHeight}
            side="left"
          />
          <VerticalHandlebar
            height={height}
            setHeight={setHeight}
            side={"top"}
          />
          <div>
            <PostItem
              refInstance={ref}
              interactionsPref={options.interactions}
              post={post}
              onImageLoadError={onImageLoadError}
              options={options}
            />
          </div>
          <VerticalHandlebar
            height={height}
            setHeight={setHeight}
            side={"bottom"}
          />
          <DiagonalHandlebar
            width={width}
            setWidth={setWidth}
            height={height}
            setHeight={setHeight}
            side="right"
          />
          <HorizontalHandlebar
            width={width}
            setWidth={setWidth}
            side="right"
          />
        </div>
      </div>
    </div>
  );
}
