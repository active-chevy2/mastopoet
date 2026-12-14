import { Post } from "./PostItem";
import { Options } from "../config";
import EmbedPostItem from "./EmbedPostItem";

interface PostContainerProps {
  post: Post;
  height: number;
  width: number;
  options: Options;
}

export default function EmbeddedPostContainer({
  post,
  height,
  width,
  options,
}: PostContainerProps) {
  return (
    <div className="">
      <div>
        <div
          className={`theme-${options.theme} gradient-box ${
            width == 0 && height == 0 ? "" : "gradient"
          } dynamic-padding`}
          style={{
            padding: `${height / 2}px ${width / 2}px`,
            borderRadius: "0",
            background: width == 0 && height == 0 ? "" : options.background,
          }}
        >
          <div>
            <EmbedPostItem
              interactionsPref={options.interactions}
              post={post}
              onImageLoadError={() => null}
              options={options}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
