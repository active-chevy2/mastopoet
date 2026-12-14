import { Ref, useEffect, useState } from "react";
import PostItem, { Post } from "./PostItem";
import { Options, postScale } from "../config";
import { CanvasSize } from "../utils/use-canvas-size";

interface PostContainerProps {
  post: Post;
  canvas: CanvasSize;
  postSize: CanvasSize;
  rendering: boolean;
  screenshotRef: Ref<HTMLDivElement>;
  postRef: Ref<HTMLDivElement>;
  options: Options;
  onImageLoadError: (host: string) => void;
}

export default function PostContainer({
  post,
  canvas,
  postSize,
  rendering,
  screenshotRef,
  postRef,
  options,
  onImageLoadError,
}: PostContainerProps) {
  const [viewportWidth, setViewportWidth] = useState(window.innerWidth);

  useEffect(() => {
    const onResize = () => setViewportWidth(window.innerWidth);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  const scale = rendering ? 1 : Math.min(1, (viewportWidth - 16) / canvas.width);

  return (
    <div className="flex-center">
      <div
        style={{
          width: canvas.width * scale,
          height: canvas.height * scale,
        }}
      >
        <div
          className={`theme-${options.theme} gradient-box canvas-box`}
          style={{
            width: canvas.width,
            height: canvas.height,
            borderRadius: rendering ? "0" : "1rem",
            background: options.background,
            transform: `scale(${scale})`,
            transformOrigin: "top left",
          }}
          ref={screenshotRef}
          data-testid="canvas-box"
        >
          <div
            style={{
              width: 600 * postScale,
              height: postSize.height * postScale,
              flex: "none",
            }}
          >
            <div
              className="canvas-post"
              style={{
                transform: `scale(${postScale})`,
                transformOrigin: "top left",
              }}
            >
              <PostItem
                refInstance={postRef}
                interactionsPref={options.interactions}
                post={post}
                onImageLoadError={onImageLoadError}
                options={options}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
