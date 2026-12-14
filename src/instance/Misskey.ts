import { AxiosError } from "axios";
import { Attachment, Post, Reactions } from "../components/PostItem";
import BaseInstance from "./BaseInstance";
import { axiosInstance } from "../utils/axios";
import { buildDisplayName, emojiTag, escapeHtml } from "../utils/html";

interface MisskeyReaction {
  [emojiName: string]: number;
}

interface MisskeyGuestReaction {
  [emojiName: string]: string;
}

interface MisskeyInstanceInterface {
  name: string;
  softwareName: string;
  softwareVersion: string;
  iconUrl: string;
  faviconUrl: string;
  themeColor: string;
}

interface MisskeyUser {
  id: string;
  name: string;
  username: string;
  host?: string;
  avatarUrl: string;
  avatarBlurhash: string;
  isAdmin: boolean;
  isModerator: boolean;
  isBot?: boolean;
  isCat?: boolean;
  isLocked?: boolean;
  speakAsCat?: boolean;
  instance?: MisskeyInstanceInterface;
  emojis: MisskeyReaction;
}

interface MisskeyFileProperty {
  width: number;
  height: number;
  orientation: number;
  avgColor: string;
}

interface MisskeyFile {
  id: string;
  createdAt: string;
  name: string;
  type: string;
  md5: string;
  size: number;
  isSensitive: boolean;
  blurHash: string;
  properties?: MisskeyFileProperty;
  url: string;
  thumbnailUrl: string;
  comment: string;
  userId: string;
  user: MisskeyUser;
}

interface MisskeyNotesResponse {
  id: string;
  createdAt: string;
  deletedAt: string;
  text?: string;
  cw: string;
  userId: string;
  user: MisskeyUser;
  replyId?: string;
  renoteId?: string;
  reply?: MisskeyNotesResponse;
  renote?: MisskeyNotesResponse;
  isHidden: boolean;
  visibility: string;
  mentions: string[];
  visibleUserIds: string[];
  fileIds: string[];
  files: MisskeyFile[];
  tags: string;
  channelId: string;
  channel: object;
  localOnly: boolean;
  reactions: MisskeyReaction;
  reactionEmojis: MisskeyGuestReaction;
  renoteCount: number;
  repliesCount: number;
  emojis: MisskeyReaction;
  uri?: string;
  url?: string;
}

type TEmojiReplacer = { [emoji: string]: string };

class MisskeyCrossingInstanceException extends Error {}

export default class MisskeyInstance extends BaseInstance {
  private regexEmojiMatch: RegExp = /:[^:\s]*:/gm;
  // One pass over plain text: URL | @mention | #hashtag | :emoji:
  private regexToken: RegExp =
    /(https?:\/\/(?:www\.)?[-a-zA-Z0-9@:%._+~#=]{1,256}\.[a-zA-Z0-9()]{1,24}\b[-a-zA-Z0-9()@:%_+.~#?&/=]*)|(\B@[\w-]+(?:@(?:[\w-]+\.)+[\w-]{2,})?)|(\B#[\p{L}\p{N}_]+)|(:[^:\s]+:)/gu;

  public async execute(): Promise<Post> {
    // TODO: instance/api/notes/show [POST]
    // TODO: instance/api/users/show [POST] [If there's mentions over there]
    if (this.url.protocol !== "https:")
      throw new Error("Protocol must be HTTPS");

    try {
      const uri = new URL(`https://${this.url.host}/api/notes/show`);
      const note = await axiosInstance.post(uri.toString(), {
        noteId: this.postId,
      });
      const dataNote: MisskeyNotesResponse = note.data;

      if (dataNote.user.instance)
        throw new MisskeyCrossingInstanceException(
          `MISKEY_CROSSING_INSTANCE_${dataNote.user.instance.name}`,
        );

      const username = `@${dataNote.user.username}@${this.url.host}`;

      const attachments: Attachment[] = (dataNote.files ?? []).map((val) => ({
        type: this.fileType(val.type),
        url: val.url,
        previewUrl: val.thumbnailUrl || undefined,
        aspectRatio:
          val.properties?.width && val.properties?.height
            ? val.properties.width / val.properties.height
            : 1,
        description: val.comment,
      }));

      const avatarUrl = dataNote.user.avatarUrl;

      let content = "";
      if (dataNote.text) {
        const regexContentEmoji = dataNote.text.match(this.regexEmojiMatch);
        const contentEmoji = await this.parseArrayEmoji(
          !regexContentEmoji ? [] : regexContentEmoji,
        );
        content = this.parseContent(contentEmoji, dataNote.text);
      }

      const rawName = dataNote.user.name || dataNote.user.username;
      const displayNameEmoji = await this.parseArrayEmoji(
        rawName.match(this.regexEmojiMatch) ?? [],
      );
      const displayName = buildDisplayName(
        rawName,
        Object.entries(displayNameEmoji).map(([shortcode, url]) => ({
          shortcode,
          url,
        })),
      );

      const reactions = await this.fetchReaction(
        dataNote.reactions,
        dataNote.reactionEmojis,
      );

      return {
        username,
        attachments,
        avatarUrl,
        content,
        displayName,
        reactions,
        plainUsername: dataNote.user.username,
        boosts: dataNote.renoteCount,
        comments: dataNote.repliesCount,
        postURL: dataNote.url || dataNote.uri || "",
        profileURL: `https://${dataNote.user.host || this.url.host}/@${
          dataNote.user.username
        }`,
        favourites: this.parseReactionToFavourites(dataNote.reactions),
        date: new Date(dataNote.createdAt),
      };
    } catch (e) {
      console.error(e);
      if (e instanceof AxiosError) {
        if (!e.response) throw new Error("Failed to reach API");
        if (e.response.status === 404)
          throw new Error("Post not found. Is it private?");
      }
      if (e instanceof MisskeyCrossingInstanceException)
        throw new Error("Crossing instance for Misskey is not supported!");

      throw new Error("Unknown error trying to reach Misskey instance");
    }
  }

  // TODO: Can you change this to reaction list like Misskey things?
  private parseReactionToFavourites(reaction: MisskeyReaction): number {
    let count = 0;
    Object.keys(reaction).forEach((react) => {
      if (typeof reaction[react] !== "number") return;
      count += reaction[react];
    });
    return count;
  }

  private async getEmojiFromInstance(
    emoji: string,
    host: string = this.url.host,
  ): Promise<string> {
    const uri = new URL(`https://${host}/api/emoji`);
    const emojiFetch = await axiosInstance.post(uri.toString(), {
      name: emoji,
    });
    return emojiFetch.data.url as string;
  }

  private async fetchReaction(
    reaction: MisskeyReaction,
    guestReaction: MisskeyGuestReaction,
  ): Promise<Reactions[]> {
    const data: Reactions[] = [];

    await Promise.all(
      Object.keys(reaction).map(async (react) => {
        if (react[0] !== ":" && react[react.length - 1] !== ":") {
          data.push({ value: react, count: reaction[react] });
          return;
        }

        const originalReact = react;
        react = react.replace("@.:", ":");
        react = react.substring(1, react.length - 1);

        if (Object.keys(guestReaction).includes(react)) {
          data.push({
            url: guestReaction[react],
            count: reaction[originalReact],
          });
          return;
        }

        const guestDomain = react.match("@")
          ? react.split("@")[1]
          : this.url.host;
        react = guestDomain === this.url.host ? react : react.split("@")[0];
        const emoji = await this.getEmojiFromInstance(react, guestDomain);

        data.push({ url: emoji, count: reaction[originalReact] });
      }),
    );

    return data;
  }

  private async parseArrayEmoji(setlist: string[]): Promise<TEmojiReplacer> {
    setlist = setlist.map((val) => val.substring(1, val.length - 1));
    const newSetlist = [...new Set(setlist)];
    const retSetlist: {
      [emoji: string]: string;
    } = {};

    await Promise.all(
      newSetlist.map(async (val) => {
        try {
          retSetlist[val] = await this.getEmojiFromInstance(val);
        } catch (e) {
          // Not a custom emoji (e.g. "12:30:45"), leave as plain text
        }
      }),
    );

    return retSetlist;
  }

  private fileType(mime: string | undefined): string {
    if (mime?.startsWith("video/")) return "video";
    if (mime?.startsWith("audio/")) return "audio";
    return "image";
  }

  private link(href: string, label: string): string {
    return `<a href="${escapeHtml(href)}">${escapeHtml(label)}</a>`;
  }

  private parseInline(emoji: TEmojiReplacer, text: string): string {
    let html = "";
    let last = 0;

    for (const match of text.matchAll(this.regexToken)) {
      const [token, uri, user, hashtag, emojiToken] = match;
      html += escapeHtml(text.slice(last, match.index));
      last = (match.index ?? 0) + token.length;

      if (uri) {
        const trimmed = uri.replace(/[.,;:!?]+$/, "");
        last -= uri.length - trimmed.length;
        html += this.link(new URL(trimmed).toString(), trimmed);
      } else if (user) {
        html += this.link(`https://${this.url.host}/${user}`, user);
      } else if (hashtag) {
        html += this.link(
          new URL(
            `https://${this.url.host}/tags/${encodeURIComponent(hashtag.substring(1))}`,
          ).toString(),
          hashtag,
        );
      } else {
        const name = emojiToken.slice(1, -1);
        html += emoji[name]
          ? emojiTag(name, emoji[name])
          : escapeHtml(emojiToken);
      }
    }

    return (html + escapeHtml(text.slice(last))).replace(/\n/g, "<br />");
  }

  private parseContent(emoji: TEmojiReplacer, text: string): string {
    return text
      .split(/\n(?:[ \t]*\n)+/)
      .map((paragraph) => `<p>${this.parseInline(emoji, paragraph)}</p>`)
      .join("");
  }
}
