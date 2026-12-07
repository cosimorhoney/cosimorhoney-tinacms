/*
  Turns whatever an editor pastes (a bare video ID or any YouTube URL) into an
  embed URL. Used by the YouTube block and by its field validation.

  Accepted: dQw4w9WgXcQ, youtu.be/ID, youtube.com/watch?v=ID, /embed/ID,
  /shorts/ID, /live/ID, m./music./youtube-nocookie.com variants, with or
  without https://. A start time in the link (t=90, t=1m30s, start=90) is kept.
  Playlists work too: youtube.com/playlist?list=…, or any of the above with
  list=… (plays that video within the playlist).
*/

const ID = /^[\w-]{11}$/;

function parseUrl(input: string): URL | null {
  try {
    return new URL(/^https?:\/\//i.test(input) ? input : `https://${input}`);
  } catch {
    return null;
  }
}

export function youtubeId(input?: string | null): string | null {
  const value = (input ?? "").trim();
  if (!value) return null;
  if (ID.test(value)) return value;

  const url = parseUrl(value);
  if (!url) return null;
  const host = url.hostname.replace(/^(www|m|music)\./, "");
  let id: string | null | undefined = null;

  if (host === "youtu.be") {
    id = url.pathname.split("/")[1];
  } else if (host === "youtube.com" || host === "youtube-nocookie.com") {
    id =
      url.searchParams.get("v") ??
      url.pathname.match(/^\/(?:embed|shorts|live|v)\/([\w-]{11})/)?.[1];
  }
  // "videoseries" (a playlist embed) happens to be 11 characters long.
  return id && ID.test(id) && id !== "videoseries" ? id : null;
}

/** The playlist ID from a link's list= parameter, if any. */
export function youtubePlaylist(input?: string | null): string | null {
  const value = (input ?? "").trim();
  if (!value || ID.test(value)) return null;
  const list = parseUrl(value)?.searchParams.get("list");
  return list && /^[\w-]+$/.test(list) ? list : null;
}

/** True for youtube.com/shorts/… links, which are vertical. */
export function isYouTubeShort(input?: string | null): boolean {
  return /youtube\.com\/shorts\//i.test(input ?? "");
}

/** Start time in seconds from t= / start= ("90", "90s", "1m30s", "1h2m3s"). */
function youtubeStart(input: string): number | null {
  const url = parseUrl(input.trim());
  const t = url?.searchParams.get("t") ?? url?.searchParams.get("start");
  if (!t) return null;
  if (/^\d+s?$/.test(t)) return parseInt(t, 10);
  const m = t.match(/^(?:(\d+)h)?(?:(\d+)m)?(?:(\d+)s)?$/);
  if (!m) return null;
  const [, h = "0", min = "0", s = "0"] = m;
  return Number(h) * 3600 + Number(min) * 60 + Number(s) || null;
}

/**
 * rel=0 keeps suggested videos to the same channel. enablejsapi=1 lets the
 * slider pause the video when its slide moves out of view.
 */
export function youtubeEmbedUrl(input?: string | null): string | null {
  const id = youtubeId(input);
  const list = youtubePlaylist(input);
  if (!id && !list) return null;
  const params = new URLSearchParams({ rel: "0", enablejsapi: "1" });
  if (list) params.set("list", list);
  const start = youtubeStart(input ?? "");
  if (start) params.set("start", String(start));
  return `https://www.youtube.com/embed/${id ?? "videoseries"}?${params}`;
}
