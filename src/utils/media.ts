const CORS_PROXY: string =
  import.meta.env.VITE_CORS_PROXY || "https://corsproxy.io";
const CORS_PROXY_KEY: string = import.meta.env.VITE_CORS_PROXY_KEY ?? "31bc7921";

export function handleMediaError(
  currentTarget: HTMLImageElement | HTMLVideoElement | HTMLAudioElement,
  originalUrl: string,
  onImageLoadError: (host: string) => void,
) {
  let absoluteUrl = originalUrl;
  let host = window.location.host;
  try {
    const parsed = new URL(originalUrl, window.location.origin);
    absoluteUrl = parsed.toString();
    host = parsed.host;
  } catch {
    // Keep the fallbacks above
  }

  if (currentTarget.src.startsWith(CORS_PROXY)) {
    onImageLoadError(host);
    return;
  }

  currentTarget.src = `${CORS_PROXY}?key=${CORS_PROXY_KEY}&url=${encodeURIComponent(
    absoluteUrl,
  )}`;
}
