import { Ref, useEffect, useState } from "react";
import PostItem, { Post } from "./PostItem";
import { Options, themeBackgrounds } from "../config";
import { FitLayout } from "../utils/use-canvas-size";

interface PostContainerProps {
  post: Post;
  layout: FitLayout;
  rendering: boolean;
  screenshotRef: Ref<HTMLDivElement>;
  measureRef: Ref<HTMLDivElement>;
  options: Options;
  onImageLoadError: (host: string) => void;
}

export default function PostContainer({
  post,
  layout,
  rendering,
  screenshotRef,
  measureRef,
  options,
  onImageLoadError,
}: PostContainerProps) {
  const [viewportWidth, setViewportWidth] = useState(window.innerWidth);

  useEffect(() => {
    const onResize = () => setViewportWidth(window.innerWidth);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  const { canvas } = layout;
  const scale = rendering ? 1 : Math.min(1, (viewportWidth - 16) / canvas.width);
  const radius = Math.round(canvas.width * 0.03);

  return (
    <div className="flex-center">
      <div
        className={`theme-${options.theme} fit-layout post-measure`}
        ref={measureRef}
        aria-hidden="true"
      >
        <PostItem
          interactionsPref={options.interactions}
          post={post}
          onImageLoadError={() => undefined}
          options={options}
        />
      </div>
      <div
        style={{
          width: canvas.width * scale,
          height: canvas.height * scale,
        }}
      >
        <div
          className={`theme-${options.theme} fit-layout canvas-box`}
          style={{
            width: canvas.width,
            height: canvas.height,
            borderRadius: radius,
            background: themeBackgrounds[options.theme],
            transform: `scale(${scale})`,
            transformOrigin: "top left",
          }}
          ref={screenshotRef}
          data-testid="canvas-box"
        >
          <div className="canvas-post" style={{ width: layout.postWidth }}>
            <PostItem
              interactionsPref={options.interactions}
              post={post}
              onImageLoadError={onImageLoadError}
              options={options}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
