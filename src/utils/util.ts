import { Post } from "../components/PostItem";
import lang, { LangItem } from "../lang";
import { Options } from "../config";
import DOMPurify from "dompurify";

export function downloadURI(uri: string, name: string) {
  const link = document.createElement("a");
  link.download = name;
  link.href = uri;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

export function formatDate(date: Date) {
  const months = [
    "Jan",
    "Feb",
    "Mar",
    "Apr",
    "May",
    "Jun",
    "Jul",
    "Aug",
    "Sep",
    "Oct",
    "Nov",
    "Dec",
  ];

  const formattedDate = new Date(date);
  const year = formattedDate.getFullYear();
  const month = months[formattedDate.getMonth()];
  const day = formattedDate.getDate();
  const hours = formattedDate.getHours().toString().padStart(2, "0");
  const minutes = formattedDate.getMinutes().toString().padStart(2, "0");

  return `${month} ${day}, ${year}, ${hours}:${minutes}`;
}

/** Extracts readable plain text from (untrusted) HTML without touching the live DOM. */
export function htmlToPlainText(html: string) {
  const doc = new DOMParser().parseFromString(
    DOMPurify.sanitize(html),
    "text/html",
  );
  doc.querySelectorAll(".invisible").forEach((el) => el.remove());
  doc
    .querySelectorAll("img.emoji")
    .forEach((img) => img.replaceWith(img.getAttribute("alt") ?? ""));
  doc.querySelectorAll("br").forEach((br) => br.replaceWith("\n"));
  doc.querySelectorAll("p").forEach((p) => p.append("\n\n"));
  return (doc.body.textContent ?? "").replace(/\n{3,}/g, "\n\n").trim();
}

/** Cuts post HTML to `max` visible characters, ending with "..." */
export function truncateHtml(html: string, max: number) {
  const doc = new DOMParser().parseFromString(
    DOMPurify.sanitize(html),
    "text/html",
  );
  let count = 0;
  let done = false;
  let truncated = false;
  const walk = (node: Node) => {
    for (const child of Array.from(node.childNodes)) {
      if (done) {
        child.remove();
        continue;
      }
      if (child.nodeType === Node.TEXT_NODE) {
        const chars = Array.from(child.textContent ?? "");
        if (count + chars.length > max) {
          child.textContent =
            chars.slice(0, max - count).join("").trimEnd() + "...";
          done = true;
          truncated = true;
        } else {
          count += chars.length;
        }
      } else if (child.nodeType === Node.ELEMENT_NODE) {
        if ((child as Element).classList.contains("invisible")) continue;
        walk(child);
      }
    }
  };
  walk(doc.body);
  return truncated ? doc.body.innerHTML : html;
}

export function generateAltText(post: Post, options: Options) {
  const language = (lang[options.language] as LangItem) || lang.en;

  const content = htmlToPlainText(post.content);

  let attachmentsText = "";
  if (post.attachments.length === 1) {
    const altText = post.attachments[0].description;
    attachmentsText = `${language.attachments.single.attachments} ${
      altText
        ? language.attachments.single.has.replace("{altText}", altText)
        : language.attachments.single.hasNot
    }`;
  } else if (post.attachments.length > 1) {
    attachmentsText = language.attachments.multiple.attachments.replace(
      "{count}",
      `${post.attachments.length}`,
    );
    post.attachments.forEach((attachment, index) => {
      attachmentsText += attachment.description
        ? language.attachments.multiple.has
            .replace("{index}", `${index + 1}`)
            .replace("{altText}", attachment.description)
        : language.attachments.multiple.hasNot.replace(
            "{index}",
            `${index + 1}`,
          );
    });
  }

  const pollText = post.poll
    ? `${language.poll.intro} ${post.poll
        .map((i) =>
          language.poll.item
            .replace("{percentage}", `${i.percentage}`)
            .replace("{title}", i.title),
        )
        .join(", ")}`
    : "";
  const intro = language.intro
    .replace("{displayName}", htmlToPlainText(post.displayName))
    .replace("{username}", post.username)
    .replace("{date}", formatDate(post.date))
    .replace("{favourites}", `${post.favourites}`)
    .replace("{boosts}", `${post.boosts}`)
    .replace("{replies}", `${post.comments}`);

  return [intro, attachmentsText, pollText, content]
    .filter((i) => i !== "")
    .join("\n\n");
}

function legacyCopy(text: string) {
  const textarea = document.createElement("textarea");
  textarea.value = text;
  textarea.setAttribute("readonly", "");
  textarea.style.position = "fixed";
  textarea.style.opacity = "0";
  document.body.appendChild(textarea);
  textarea.select();
  try {
    if (!document.execCommand("copy")) throw new Error("Copy command failed");
  } finally {
    document.body.removeChild(textarea);
  }
}

// Must be called directly from a user gesture (click handler)
export async function copyAltText(post: Post, options: Options) {
  const text = generateAltText(post, options);
  try {
    await navigator.clipboard.writeText(text);
  } catch (e) {
    legacyCopy(text);
  }
}
