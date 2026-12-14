import { AxiosError } from "axios";
import { Attachment, Post } from "../components/PostItem";
import { axiosInstance } from "../utils/axios";
import { CustomEmoji, buildDisplayName, replaceEmojis } from "../utils/html";

interface MastodonMediaAttachment {
  type: string;
  url: string;
  preview_url?: string;
  meta?: {
    original?: { aspect?: number; width?: number; height?: number };
  };
  description?: string;
}

function getAspectRatio(mediaAttachment: MastodonMediaAttachment) {
  const original = mediaAttachment.meta?.original;
  return (
    original?.aspect ||
    (original?.width && original?.height
      ? original.width / original.height
      : 16 / 9)
  );
}

async function resolveUsername(acct: string, host: string) {
  if (acct.includes("@")) return acct;

  console.debug("Local toot, looking up username from WebFinger...");
  const webFingerURL = new URL(`https://${host}/.well-known/webfinger`);
  webFingerURL.searchParams.set("resource", `acct:${acct}@${host}`);
  try {
    const res = await axiosInstance.get(webFingerURL.toString());
    const subject = res.data.subject;
    if (typeof subject !== "string" || subject === "") throw new Error();
    return subject.replace(/^acct:/, "");
  } catch (e) {
    // If WebFinger lookup fails, just resort to lazy domain
    return `${acct}@${host}`;
  }
}

export async function fetchMastodonApiPost(
  url: URL,
  postId: string,
): Promise<Post> {
  if (url.protocol !== "https:") throw new Error("Protocol must be HTTPS");

  try {
    const targetUrl = new URL(`https://${url.host}/api/v1/statuses/${postId}`);
    const res = await axiosInstance.get(targetUrl.toString());

    return await mastodonStatusToPost(res.data, url.host);
  } catch (e) {
    if (e instanceof AxiosError) {
      if (!e.response) throw new Error("Failed to reach API");
      if (e.response.status === 404)
        throw new Error("Post not found. Is it private?");
    }
    throw new Error("Unknown error trying to reach Mastodon instance");
  }
}

export async function mastodonStatusToPost(
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  obj: any,
  host: string,
): Promise<Post> {
  const username = `@${await resolveUsername(obj.account.acct, host)}`;

  const content = replaceEmojis(obj.content, (obj.emojis ?? []) as CustomEmoji[]);

  const attachments = ((obj.media_attachments ?? []) as MastodonMediaAttachment[]).map(
    (mediaAttachment): Attachment => ({
      type: mediaAttachment.type,
      url: mediaAttachment.url,
      previewUrl: mediaAttachment.preview_url,
      aspectRatio: getAspectRatio(mediaAttachment),
      description: mediaAttachment.description,
    }),
  );

  const displayName = buildDisplayName(
    obj.account.display_name === ""
      ? obj.account.username
      : obj.account.display_name,
    (obj.account.emojis ?? []) as CustomEmoji[],
    30,
  );

  const pollTotal =
    obj.poll?.options.reduce(
      (acc: number, option: { votes_count: number }) =>
        acc + (option.votes_count ?? 0),
      0,
    ) || 1;

  const poll = obj.poll?.options.map(
    (option: { title: string; votes_count: number }) => ({
      title: option.title,
      votesCount: option.votes_count ?? 0,
      percentage: Math.round(((option.votes_count ?? 0) / pollTotal) * 100),
    }),
  );

  return {
    username,
    plainUsername: obj.account.username,
    displayName,
    avatarUrl: obj.account.avatar,
    boosts: obj.reblogs_count,
    comments: obj.replies_count,
    postURL: obj.url,
    profileURL: obj.account.url,
    favourites: obj.favourites_count,
    content,
    attachments,
    poll,
    date: new Date(obj.created_at),
  };
}
