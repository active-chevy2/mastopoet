import { Post } from "./components/PostItem";

export const maxWidth = 400; // Max width (of gradient) after message width
export const defaultWidth = 200;

export const maxHeight = 200; // Max height (of gradient) after message height
export const defaultHeight = 100;

export const maxPostChars = 500; // Longer posts are cut off with "..."
export const canvasPadding = 20; // Minimum space (px) around the post
export const postScale = 1.5625; // Post size inside the image (1 = 100%)

export const ratios = [
  { id: "1:1", label: "1:1 (Square)", w: 1, h: 1 },
  { id: "4:3", label: "4:3 (Landscape)", w: 4, h: 3 },
  { id: "3:4", label: "3:4 (Portrait)", w: 3, h: 4 },
  { id: "5:4", label: "5:4 (Landscape)", w: 5, h: 4 },
  { id: "4:5", label: "4:5 (Instagram portrait)", w: 4, h: 5 },
  { id: "16:9", label: "16:9 (Wide landscape)", w: 16, h: 9 },
  { id: "9:16", label: "9:16 (Story / phone screen)", w: 9, h: 16 },
  { id: "1.91:1", label: "1.91:1 (Link card)", w: 191, h: 100 },
] as const;

export type RatioId = (typeof ratios)[number]["id"];

export const defaultRatio: RatioId = "1:1";

export const themes = [
  "bird-ui",
  "bird-ui-light",
  "mastodon",
  "mastodon-white-interactions",
  "mastodon-light",
] as const;

export const themeBackgrounds: Record<(typeof themes)[number], string> = {
  "bird-ui": "#1e2028",
  "bird-ui-light": "#f7f9f9",
  mastodon: "#313543",
  "mastodon-white-interactions": "#313543",
  "mastodon-light": "#ffffff",
};

export type Theme = (typeof themes)[number];
export type InteractionsPreference =
  | "normal"
  | "normal no-replies"
  | "feed"
  | "feed no-date"
  | "hidden";

export interface Options {
  theme: Theme;
  interactions: InteractionsPreference;
  background: string;
  scale: number;
  language: string;
  ratio?: RatioId;
}

export const welcomePost: Post = {
  username: "@raikas@mementomori.social",
  plainUsername: "raikas",
  displayName: "Roni Äikäs ⚛️",
  attachments: [],
  avatarUrl: "/raikasdev.jpg",
  boosts: 0,
  comments: 0,
  favourites: 0,
  date: new Date(1690503611282),
  content: `<p>Hello and welcome to <a href="https://mementomori.social/tags/Mastopoet" class="mention hashtag" rel="tag">#<span>Mastopoet</span></a> !<br />Paste a Mastodon post URL in the field above and play with the options to create perfect screenshots!</p><p>Source code (licensed under MIT) -&gt; <a href="https://github.com/raikasdev/mastopoet" target="_blank" rel="nofollow noopener noreferrer" translate="no"><span class="invisible">https://</span><span class="">github.com/raikasdev/mastopoet</span><span class="invisible"></span></a><br />Reach out to me -&gt; <a href="https://mementomori.social/@raikas" target="_blank" rel="nofollow noopener noreferrer" translate="no"><span class="invisible">https://</span><span class="">mementomori.social/@raikas</span><span class="invisible"></span></a>${import.meta.env.VITE_HIDE_DEVELOPER_KOFI_AD === "true"
      ? ""
      : '<br /><br />If you enjoy Mastopoet, consider buying me a coffee ☕<br />at <a href="https://ko-fi.com/raikasdev" target="_blank" rel="nofollow noopener noreferrer" translate="no"><span class="invisible">https://</span><span class="">ko-fi.com/raikasdev</span></a>, I would really appreciate it ❤️!</p>'
    }`,
  postURL: 'https://mastopoet.raikas.dev',
  profileURL: 'https://mementomori.social/@raikas'
};
