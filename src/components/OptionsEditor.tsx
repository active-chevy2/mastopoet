import { useState } from "react";
import {
  InteractionsPreference,
  Options,
  RatioId,
  Theme,
  defaultRatio,
  ratios,
} from "../config";
import { CanvasSize } from "../utils/use-canvas-size";

const toHexColor = (value: string) =>
  /^#[0-9a-f]{6}$/i.test(value) ? value : "#6364ff";

interface OptionsProps {
  options: Options;
  setOptions: (options: Options) => void;
  canvas: CanvasSize;
}

const colorPresets = [
  "linear-gradient(to bottom right, #fc5c7d, #6a82fb)",
  "linear-gradient(to bottom right, #FF61D2, #FE9090)",
  "linear-gradient(to bottom right, #FD8451, #FFBD6F)",
  "linear-gradient(to bottom right, #00C0FF, #4218B8)",
  "linear-gradient(to bottom right, #FDFCFB, #E2D1C3)",
  "linear-gradient(to bottom right, #FF3E9D, #0E1F40)",
  "linear-gradient(to bottom right, #12c2e9, #c471ed, #f64f59)",
];

export default function OptionsEditor({
  options,
  setOptions,
  canvas,
}: OptionsProps) {
  const [customOpen, setCustomOpen] = useState(false);
  const [customBackground, setCustomBackground] = useState(options.background);

  return (
    <div className="options-editor">
      <div className="option-stack">
        <div className="option">
          <label htmlFor="theme-select">Theme</label>
          <select
            name="theme-select"
            id="theme-select"
            value={options.theme}
            onChange={(event) =>
              setOptions({
                ...options,
                theme: event.currentTarget.value as Theme,
              })
            }
          >
            <option value="bird-ui">Bird UI (Dark)</option>
            <option value="bird-ui-light">Bird UI (Light)</option>
            <option value="mastodon">Mastodon (Dark)</option>
            <option value="mastodon-white-interactions">
              Mastodon (Dark + light interactions)
            </option>
            <option value="mastodon-light">Mastodon (Light)</option>
          </select>
        </div>
        <div className="option">
          <label htmlFor="ratio-select">Image ratio</label>
          <select
            name="ratio-select"
            id="ratio-select"
            data-testid="ratio-select"
            value={options.ratio ?? defaultRatio}
            onChange={(event) =>
              setOptions({
                ...options,
                ratio: event.currentTarget.value as RatioId,
              })
            }
          >
            {ratios.map((r) => (
              <option key={r.id} value={r.id}>
                {r.label}
              </option>
            ))}
          </select>
        </div>
        <div className="option">
          <label htmlFor="scale-select">Output scale</label>
          <select
            name="scale-select"
            id="scale-select"
            value={options.scale}
            onChange={(event) =>
              setOptions({
                ...options,
                scale: parseInt(event.currentTarget.value),
              })
            }
          >
            {[1, 2, 3, 4, 6].map((n) => (
              <option key={n} value={n}>
                {n}x ({canvas.width * n} × {canvas.height * n} px)
              </option>
            ))}
          </select>
        </div>
      </div>
      <div className="option-stack">
        <div className="option">
          <label htmlFor="interactions-select">Interactions appearance</label>
          <select
            name="interactions-select"
            id="interactions-select"
            value={options.interactions}
            onChange={(event) =>
              setOptions({
                ...options,
                interactions: event.currentTarget
                  .value as InteractionsPreference,
              })
            }
          >
            <option value="feed">Feed (icons)</option>
            <option value="feed no-date">Feed (icons, no date)</option>
            <option value="normal">Normal (text)</option>
            <option value="normal no-replies">Normal (text, no replies)</option>
            <option value="hidden">Hidden</option>
          </select>
        </div>
        <div className="option">
          <label htmlFor="language-select">ALT text language</label>
          <select
            name="language-select"
            id="language-select"
            value={options.language}
            onChange={(event) =>
              setOptions({
                ...options,
                language: event.currentTarget.value,
              })
            }
          >
            <option value="en">🇬🇧 English</option>
            <option value="fi">🇫🇮 Suomi</option>
            <option value="de">🇩🇪 Deutsch</option>
          </select>
        </div>
      </div>
      <div className="option">
        <label htmlFor="color-grid">Background</label>
        <div className="color-grid" id="color-grid">
          {colorPresets.map((color, index) => (
            <button
              className="color"
              key={color}
              style={{
                background: color,
              }}
              onClick={() => setOptions({ ...options, background: color })}
              aria-label={`Change color gradient to option ${index + 1}`}
            />
          ))}
          <button
            className="color"
            style={{
              background: "transparent",
            }}
            onClick={() => {
              setCustomBackground(options.background);
              setCustomOpen((open) => !open);
            }}
            aria-label="Set custom background"
            aria-expanded={customOpen}
            aria-controls="custom-background-popover"
            data-testid="custom-background-toggle"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="icon icon-tabler icon-tabler-color-picker"
              width="24"
              height="24"
              viewBox="0 0 24 24"
              strokeWidth="2"
              stroke="currentColor"
              fill="none"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path stroke="none" d="M0 0h24v24H0z" fill="none"></path>
              <path d="M11 7l6 6"></path>
              <path d="M4 16l11.7 -11.7a1 1 0 0 1 1.4 0l2.6 2.6a1 1 0 0 1 0 1.4l-11.7 11.7h-4v-4z"></path>
            </svg>
          </button>
        </div>
        {customOpen && (
          <form
            className="custom-background"
            id="custom-background-popover"
            data-testid="custom-background-popover"
            onSubmit={(event) => {
              event.preventDefault();
              if (!customBackground.trim()) return;
              setOptions({ ...options, background: customBackground.trim() });
              setCustomOpen(false);
            }}
          >
            <label htmlFor="custom-background-color">Solid colour</label>
            <input
              id="custom-background-color"
              type="color"
              value={toHexColor(customBackground)}
              onChange={(event) => {
                setCustomBackground(event.currentTarget.value);
                setOptions({ ...options, background: event.currentTarget.value });
              }}
            />
            <label htmlFor="custom-background-css">
              CSS background (e.g. a gradient from uigradients.com)
            </label>
            <input
              id="custom-background-css"
              type="text"
              value={customBackground}
              placeholder="linear-gradient(to right, #fc5c7d, #6a82fb)"
              onChange={(event) => setCustomBackground(event.currentTarget.value)}
            />
            <div className="custom-background-actions">
              <button type="submit" className="render-button">
                Apply
              </button>
              <button
                type="button"
                className="render-button secondary"
                onClick={() => setCustomOpen(false)}
              >
                Close
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
