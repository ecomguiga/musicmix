// Shoutcast integration utilities

/**
 * @param {{ shoutcast_ip?: string, shoutcast_port?: string|number, mountpoint?: string, stream_url?: string } | null | undefined} config
 * @returns {string | null}
 */
export function buildStreamUrl(config) {
  if (!config) return null;
  if (config.stream_url && config.stream_url.trim()) return config.stream_url.trim();
  if (!config.shoutcast_ip) return null;
  const port = config.shoutcast_port || "8000";
  const proto = port === "443" ? "https" : "http";
  const mount = config.mountpoint
    ? "/" + config.mountpoint.replace(/^\//, "")
    : "";
  return `${proto}://${config.shoutcast_ip.trim()}:${port}${mount}`;
}

/**
 * @param {{ shoutcast_ip?: string, shoutcast_port?: string|number } | null | undefined} config
 * @returns {string|null}
 */
function buildBase(config) {
  if (!config || !config.shoutcast_ip) return null;
  const port = config.shoutcast_port || "8000";
  const proto = String(port) === "443" ? "https" : "http";
  return `${proto}://${config.shoutcast_ip.trim()}:${port}`;
}

/**
 * Polls Shoutcast /7.html for metadata.
 * Returns { currentListeners, isLive, peakListeners, song } or null.
 */
/**
 * @param {{ shoutcast_ip?: string, shoutcast_port?: string|number } | null | undefined} config
 * @returns {Promise<{
 *   currentListeners: number,
 *   isLive: boolean,
 *   peakListeners: number,
 *   currentSong: string,
 *   bitrate: number,
 * } | null>}
 */
export async function fetchShoutcastStats(config) {
  const base = buildBase(config);
  if (!base) return null;

  // Attempt 1: /7.html (Shoutcast v1 + v2 compatible)
  try {
    const res = await fetch(`${base}/7.html`, { cache: "no-store" });
    if (res.ok) {
      const text = await res.text();
      const bodyMatch = text.match(/<body[^>]*>([\s\S]*?)<\/body>/i);
      const content = bodyMatch ? bodyMatch[1].trim() : text.trim();
      const parts = content.split(",");
      if (parts.length >= 7) {
        const currentListeners = parseInt(parts[0]) || 0;
        const streamStatus = parseInt(parts[1]);
        const peakListeners = parseInt(parts[2]) || 0;
        const bitrate = parseInt(parts[5]) || 0;
        const song = parts.slice(6).join(",").trim();
        return {
          currentListeners,
          isLive: streamStatus === 1,
          peakListeners,
          currentSong: song,
          bitrate,
        };
      }
    }
  } catch {
    // CORS or network — fall through
  }

  // Attempt 2: /statistics JSON (Shoutcast v2)
  try {
    const res = await fetch(`${base}/statistics`, {
      cache: "no-store",
      headers: { Accept: "application/json" },
    });
    if (res.ok) {
      const ct = res.headers.get("content-type") || "";
      if (ct.includes("json")) {
        const data = await res.json();
        const streamStats = data.streamstats?.streamstat || data.streamstats || data;
        const arr = Array.isArray(streamStats) ? streamStats : [streamStats];
        const s = arr[0] || {};
        return {
          currentListeners: parseInt(s.currentlisteners) || 0,
          isLive: parseInt(s.streamstatus) === 1,
          peakListeners: parseInt(s.maxlisteners) || 0,
          currentSong: s.songtitle || s.song || "",
          bitrate: parseInt(s.bitrate) || 0,
        };
      }
    }
  } catch {
    // ignore
  }

  return null;
}

/**
 * Fetches album art from iTunes Search API (CORS-friendly).
 */
/**
 * @param {string} songTitle
 * @returns {Promise<string | null>}
 */
export async function fetchAlbumArt(songTitle) {
  if (!songTitle || !songTitle.trim()) return null;
  try {
    const term = encodeURIComponent(songTitle.replace(/\s*-\s*/g, " ").trim());
    const res = await fetch(
      `https://itunes.apple.com/search?term=${term}&entity=song&limit=1`
    );
    if (res.ok) {
      const data = await res.json();
      if (data.results && data.results.length > 0) {
        return (data.results[0].artworkUrl100 || "").replace("100x100", "300x300");
      }
    }
  } catch {
    // ignore
  }
  return null;
}

/**
 * @param {string} raw
 * @returns {{ artist: string, title: string }}
 */
export function parseSongTitle(raw) {
  if (!raw || !raw.trim()) {
    return { artist: "", title: "" };
  }

  const normalized = raw.trim();
  const parts = normalized
    .split(/[-–—|\/]/)
    .map((part) => part.trim())
    .filter(Boolean);

  if (parts.length >= 2) {
    return {
      artist: parts[0],
      title: parts.slice(1).join(" - "),
    };
  }

  return { artist: "", title: normalized };
}