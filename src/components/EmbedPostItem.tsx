import { formatDate } from "../utils/util";
import DOMPurify from "dompurify";
import { PostItemProps } from "./PostItem";
import Attachments from "./Attachments";
import PollView from "./PollView";
import { handleMediaError } from "../utils/media";

export default function EmbedPostItem({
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
    postURL,
    profileURL,
  } = post;

  return (
    <div className="toot" ref={refInstance}>
      <div className="profile">
        <a href={profileURL} className="avatar">
          <img
            src={avatarUrl}
            alt=""
            crossOrigin="anonymous"
            onError={({ currentTarget }) =>
              handleMediaError(currentTarget, avatarUrl, onImageLoadError)
            }
          />
        </a>
        <span className="display-name">
          <a href={profileURL}>
            <bdi>
              <strong
                dangerouslySetInnerHTML={{
                  __html: DOMPurify.sanitize(displayName),
                }}
              ></strong>
            </bdi>
          </a>
          <a href={profileURL} className="username">
            {username}
          </a>
          {/** Replace with :has when Firefox starts supporting it */}
          {options.interactions === "feed" && (
            <a href={postURL} className="datetime">
              {formatDate(date)}
            </a>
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
