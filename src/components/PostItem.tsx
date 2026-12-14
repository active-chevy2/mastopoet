import { ForwardedRef } from "react";
import { formatDate } from "../utils/util";
import { InteractionsPreference, Options } from "../config";
import DOMPurify from "dompurify";
import Attachments from "./Attachments";
import PollView from "./PollView";
import { handleMediaError } from "../utils/media";

export interface Post {
  displayName: string; // HTML!
  plainUsername: string;
  username: string;
  postURL: string; // Embed
  profileURL: string; // Embed
  avatarUrl: string;
  content: string; // HTML!
  favourites: number;
  boosts: number;
  comments: number;
  attachments: Attachment[];
  date: Date;
  poll?: {
    title: string;
    votesCount: number;
    percentage: number;
  }[];
  reactions?: Reactions[];
}

export interface Reactions {
  value?: string;
  url?: string;
  count: number;
}

export interface Attachment {
  type: string;
  url: string;
  previewUrl?: string;
  aspectRatio: number;
  description?: string;
}

export interface PostItemProps {
  post: Post;
  refInstance?: ForwardedRef<HTMLDivElement>;
  interactionsPref: InteractionsPreference;
  onImageLoadError: (host: string) => void;
  options: Options;
}

export default function PostItem({
  post,
  refInstance,
  interactionsPref,
  onImageLoadError,
  options,
}: PostItemProps) {
  const {
    displayName,
    username,
    avatarUrl,
    content,
    favourites,
    boosts,
    comments,
    attachments,
    date,
  } = post;

  return (
    <div className="toot" ref={refInstance}>
      <div className="profile">
        <div className="avatar">
          <img
            src={avatarUrl}
            alt=""
            crossOrigin="anonymous"
            onError={({ currentTarget }) =>
              handleMediaError(currentTarget, avatarUrl, onImageLoadError)
            }
          />
        </div>
        <span className="display-name">
          <bdi>
            <strong
              dangerouslySetInnerHTML={{
                __html: DOMPurify.sanitize(displayName),
              }}
            ></strong>
          </bdi>
          <span className="username">{username}</span>
          {/** Replace with :has when Firefox starts supporting it */}
          {options.interactions === "feed" && (
            <span className="datetime">{formatDate(date)}</span>
          )}
        </span>
      </div>
      <div
        className="content"
        id="content"
        dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(content) }}
      />
      <Attachments
        attachments={attachments}
        onImageLoadError={onImageLoadError}
      />
      <PollView poll={post.poll} />
      {post.reactions && (
        <div className="action-bar">
          {post.reactions?.map((val, index) => (
            <div key={index} className="emoji-reaction">
              {val.value && (
                <span className="emoji-reaction-unicode">{val.value}</span>
              )}
              {val.url && (
                <img className="emoji-reaction-custom" src={val.url} alt="" />
              )}
              <span className="emoji-reaction-count">{val.count}</span>
            </div>
          ))}
        </div>
      )}
      <div className={`action-bar action-bar-${interactionsPref}`}>
        <span className="action-bar-datetime">{formatDate(date)}</span>
        <div className="action">
          <span className="icon-reply" />
          <span className="action-counter">{comments}</span>
          <span className="action-label">Replies</span>
        </div>
        <div className="action">
          <span className="icon-boost" />
          <span className="action-counter">{boosts}</span>
          <span className="action-label">Boosts</span>
        </div>
        {!post.reactions && (
          <div className="action">
            <span className="icon-star" />
            <span className="action-counter">{favourites}</span>
            <span className="action-label">Favourites</span>
          </div>
        )}
      </div>
    </div>
  );
}
