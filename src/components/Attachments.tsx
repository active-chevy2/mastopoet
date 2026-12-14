import { Attachment } from "./PostItem";
import { handleMediaError } from "../utils/media";

interface AttachmentsProps {
  attachments: Attachment[];
  onImageLoadError: (host: string) => void;
}

function AttachmentItem({
  attachment,
  onImageLoadError,
}: {
  attachment: Attachment;
  onImageLoadError: (host: string) => void;
}) {
  const style = { aspectRatio: `${attachment.aspectRatio} / 1` };
  const onError = ({
    currentTarget,
  }: {
    currentTarget: HTMLImageElement | HTMLVideoElement | HTMLAudioElement;
  }) => handleMediaError(currentTarget, attachment.url, onImageLoadError);

  switch (attachment.type) {
    case "image":
      return (
        <img
          src={attachment.url}
          alt={attachment.description ?? ""}
          className="attachment"
          style={style}
          crossOrigin="anonymous"
          onError={onError}
        />
      );
    case "gifv":
      return (
        <video
          src={attachment.url}
          poster={attachment.previewUrl}
          className="attachment"
          style={style}
          muted
          playsInline
          controls={false}
          crossOrigin="anonymous"
          onError={onError}
        />
      );
    case "video":
      return (
        <video
          src={attachment.url}
          poster={attachment.previewUrl}
          className="attachment"
          style={style}
          muted
          playsInline
          controls
          preload="metadata"
          crossOrigin="anonymous"
          onError={onError}
        />
      );
    case "audio":
      return (
        <div className="attachment attachment-audio">
          <span className="attachment-audio-badge">Audio attachment</span>
          <audio
            src={attachment.url}
            controls
            preload="none"
            crossOrigin="anonymous"
            onError={onError}
          />
        </div>
      );
    default:
      return null;
  }
}

export default function Attachments({
  attachments,
  onImageLoadError,
}: AttachmentsProps) {
  if (attachments.length === 0) return null;

  return (
    <div className="gallery-holder">
      <div
        className="image-gallery"
        style={{
          gridTemplateColumns: `repeat(${Math.min(attachments.length, 2)}, minmax(0, 1fr))`,
        }}
      >
        {attachments.map((attachment, index) => (
          <AttachmentItem
            key={`${attachment.url}-${index}`}
            attachment={attachment}
            onImageLoadError={onImageLoadError}
          />
        ))}
      </div>
    </div>
  );
}
