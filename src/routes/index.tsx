import { useEffect, useMemo, useRef, useState } from "react";
import { Post } from "../components/PostItem";
import html2canvas from "html2canvas";
import {
  copyAltText,
  downloadURI,
  generateAltText,
  truncateHtml,
} from "../utils/util";
import emojiRegex from "emoji-regex";
import emoji from "emojilib";
import PostContainer from "../components/PostContainer";
import usePostSize, { fitRatio } from "../utils/use-canvas-size";
import {
  Options,
  defaultRatio,
  maxPostChars,
  themeBackgrounds,
  welcomePost,
} from "../config";
import SearchForm from "../components/SearchForm";
import { useObjectState } from "../utils/use-object-state";
import OptionsEditor from "../components/OptionsEditor";
import fetchPost from "../instance/_main";

import CORSAlert from "../components/CORSAlert";
import addExif from "../utils/piexif";

type ExportFormat = "jpg" | "png";

function IndexPage() {
  const [fullPost, setPost] = useState<Post>(welcomePost);
  const post = useMemo(
    () => ({ ...fullPost, content: truncateHtml(fullPost.content, maxPostChars) }),
    [fullPost],
  );
  const [message, setMessage] = useState("");
  const [rendering, setRendering] = useState(false);
  const [options, setOptions] = useObjectState<Options>(
    localStorage.getItem("options")
      ? JSON.parse(localStorage.getItem("options") as string)
      : {
          theme: "bird-ui",
          interactions: "feed",
          background: "linear-gradient(to right, #fc5c7d, #6a82fb)",
          scale: 2,
          language: "en",
        },
  );
  const postRef = useRef<HTMLDivElement>(null);
  const postSize = usePostSize(postRef, [post, options.theme, options.interactions]);
  const canvas = fitRatio(
    postSize.width,
    postSize.height,
    options.ratio ?? defaultRatio,
  );

  const [corsHost, setCorsHost] = useState("");

  // Saving options to local storage
  useEffect(() => {
    localStorage.setItem("options", JSON.stringify(options));
  }, [options]);

  /** Screenshotting */
  const screenshotRef = useRef<HTMLDivElement>(null);
  const exporting = useRef(false);
  const [format, setFormat] = useState<ExportFormat>("jpg");
  const exportImage = (nextFormat: ExportFormat) => {
    setFormat(nextFormat);
    setMessage("");
    setRendering(true);
  };

  useEffect(() => {
    if (!rendering || exporting.current) return;
    exporting.current = true;
    (async () => {
      try {
        if (!screenshotRef.current) return;
        const isPng = format === "png";
        const canvas = await html2canvas(screenshotRef.current, {
          allowTaint: true,
          useCORS: true,
          scale: options.scale,
          backgroundColor: isPng ? null : themeBackgrounds[options.theme],
          ignoreElements: (element) => element.classList.contains("handlebar"),
        });
        const timeStamp = post?.date
          .toLocaleDateString("en-GB")
          .split("/")
          .join(""); // DDMMYYYY
        const fileName = `mastopoet-${
          post?.plainUsername || "unknown-user"
        }-${timeStamp}.${format}`;

        if (isPng) {
          downloadURI(canvas.toDataURL("image/png"), fileName);
          return;
        }

        const dataUri = canvas.toDataURL("image/jpeg", 1.0);
        const altText = generateAltText(post, options).replaceAll(
          emojiRegex(),
          (value) => {
            if (!emoji[value]) return "unknown emoji";
            return `${(emoji[value][0] ?? "unknown").replaceAll(
              "_",
              " ",
            )} emoji`;
          },
        ); // Need to make it safe for EXIF

        try {
          downloadURI(addExif(dataUri, altText), fileName);
        } catch (e) {
          console.error(e);
          downloadURI(dataUri, fileName);
          setMessage("Saving with EXIF metadata failed.");
        }
      } catch (e) {
        console.error(e);
        setMessage("Saving failed. Images may be blocked by CORS issues.");
      } finally {
        exporting.current = false;
        setRendering(false);
      }
    })();
  }, [rendering, format, post, options]);

  const [copyStatus, setCopyStatus] = useState<"idle" | "copied" | "error">(
    "idle",
  );
  const copyAlt = async () => {
    try {
      await copyAltText(post, options);
      setCopyStatus("copied");
    } catch (e) {
      console.error(e);
      setCopyStatus("error");
    }
  };

  useEffect(() => {
    if (copyStatus === "idle") return;
    const timeout = setTimeout(() => setCopyStatus("idle"), 2500);
    return () => clearTimeout(timeout);
  }, [copyStatus]);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const url = params.get("url");

    if (url) {
      (async () => {
        try {
          const response = await fetchPost(url);
          setPost(response);
          setCorsHost("");
        } catch (e) {
          setMessage("Query URL is not a valid post");
        }
      })();
    }
  }, []);

  /** End screenshotting */

  return (
    <>
      <div className="center-text">
        <h1>Mastopoet</h1>
        <p>The Mastodon post screenshot tool</p>
        <p data-testid="message" role="status">
          {message}
        </p>
      </div>
      {corsHost !== "" && <CORSAlert host={corsHost} />}

      <SearchForm
        submitUrl={async (url) => {
          setMessage("");
          try {
            const response = await fetchPost(url);
            setPost(response);
            setCorsHost("");
          } catch (e) {
            setMessage(
              e instanceof Error ? e.message : "Unknown error occurred",
            );
          }
        }}
      />
      {post && (
        <OptionsEditor
          options={options}
          setOptions={setOptions}
          canvas={canvas}
        />
      )}
      <div
        className="flex-center button-grid"
        style={{ marginBottom: "0.5rem" }}
      >
        {post && (
          <>
            <button
              className="render-button"
              onClick={() => exportImage("jpg")}
              disabled={rendering}
              data-testid="download-jpg-button"
            >
              Download .jpg
            </button>
            <button
              className="render-button"
              onClick={() => exportImage("png")}
              disabled={rendering}
              data-testid="download-png-button"
            >
              Download .png
            </button>
            <button
              className="render-button"
              onClick={copyAlt}
              data-testid="copy-alt-button"
            >
              {copyStatus === "copied" ? "Copied!" : "Copy ALT text"}
            </button>
          </>
        )}
      </div>
      {copyStatus === "error" && (
        <p className="center-text" role="alert" data-testid="copy-error">
          Could not copy to the clipboard. Check your browser permissions.
        </p>
      )}
      {post && (
        <PostContainer
          post={post}
          canvas={canvas}
          postSize={postSize}
          postRef={postRef}
          rendering={rendering}
          screenshotRef={screenshotRef}
          options={options}
          onImageLoadError={(host) => setCorsHost(host)}
        />
      )}
    </>
  );
}

export default IndexPage;
