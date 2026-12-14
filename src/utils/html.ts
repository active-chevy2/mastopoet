export interface CustomEmoji {
  shortcode: string;
  url: string;
}

const HTML_ESCAPES: Record<string, string> = {
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&#39;",
};

export const escapeHtml = (value: string) =>
  value.replace(/[&<>"']/g, (char) => HTML_ESCAPES[char]);

export const emojiTag = (shortcode: string, url: string) =>
  `<img class="emoji" src="${escapeHtml(url)}" alt="${escapeHtml(
    `:${shortcode}:`,
  )}" />`;

/** Replaces `:shortcode:` tokens in trusted-HTML `content` with emoji images. */
export function replaceEmojis(content: string, emojis: CustomEmoji[]) {
  return emojis.reduce(
    (html, emoji) =>
      html.replaceAll(`:${emoji.shortcode}:`, emojiTag(emoji.shortcode, emoji.url)),
    content,
  );
}

/**
 * Builds safe display name HTML from plain text. Truncates by visible
 * characters (a custom emoji counts as one) and never cuts a `:shortcode:`.
 */
export function buildDisplayName(
  name: string,
  emojis: CustomEmoji[],
  maxVisible = Infinity,
) {
  const emojiMap = new Map(emojis.map((e) => [e.shortcode, e.url]));
  let count = 0;
  let html = "";

  for (const token of name.split(/(:[A-Za-z0-9_]+:)/g)) {
    if (token === "") continue;
    if (count >= maxVisible) return `${html}…`;

    const shortcode = token.slice(1, -1);
    const emojiUrl = emojiMap.get(shortcode);
    if (emojiUrl) {
      html += emojiTag(shortcode, emojiUrl);
      count += 1;
      continue;
    }

    const chars = Array.from(token);
    const remaining = maxVisible - count;
    if (chars.length > remaining) {
      return `${html}${escapeHtml(chars.slice(0, remaining).join(""))}…`;
    }
    html += escapeHtml(token);
    count += chars.length;
  }

  return html;
}
