import {
  InteractionsPreference,
  Options,
  RatioId,
  Theme,
  defaultRatio,
  ratios,
} from "../config";
import { CanvasSize } from "../utils/use-canvas-size";

interface OptionsProps {
  options: Options;
  setOptions: (options: Options) => void;
  canvas: CanvasSize;
}

export default function OptionsEditor({
  options,
  setOptions,
  canvas,
}: OptionsProps) {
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
    </div>
  );
}
