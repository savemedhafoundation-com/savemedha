import { env } from "node:process";
import { CHANNEL_ID, VIDEO_LIMIT } from "../src/utils/healthVideos.js";

// contentDetails.relatedPlaylists.uploads for the channel linked by the foundation.
const UPLOADS = "UU_uthvAHO5md3LTax1msmGQ";

async function list(resource, params, key) {
  const url = new URL(`https://www.googleapis.com/youtube/v3/${resource}`);
  url.search = new URLSearchParams({ ...params, key });
  const response = await fetch(url, { signal: AbortSignal.timeout(3500) });
  if (!response.ok) throw new Error(`${resource} returned ${response.status}`);
  const { items } = await response.json();
  return items;
}

async function getUploads(key) {
  const items = await list("playlistItems", {
    part: "snippet",
    playlistId: UPLOADS,
    maxResults: VIDEO_LIMIT,
  }, key);
  const videos = items
    .map(({ snippet }) => ({
      id: snippet?.resourceId?.videoId,
      title: snippet?.title,
    }))
    .filter(({ id, title }) => id && title);
  if (!videos.length) throw new Error("No uploads");

  try {
    const details = await list("videos", {
      part: "contentDetails",
      id: videos.map(({ id }) => id).join(","),
    }, key);
    const durations = new Map(details.map(item => [item.id, item.contentDetails?.duration]));
    return videos.map(video => ({ ...video, duration: durations.get(video.id) }));
  } catch {
    // Duration is optional. Keep the playable uploads even if details time out.
    return videos;
  }
}

async function getLatestVideos() {
  const key = env.YOUTUBE_API_KEY || env.VITE_YOUTUBE_API_KEY;
  if (key) {
    try {
      return { videos: await getUploads(key) };
    } catch {
      // A rejected key or quota limit must not take down the public feed.
    }
  }

  // Fetch server-side for same-origin access. The browser's XML parser handles
  // Atom namespaces and entity decoding without an additional dependency.
  const response = await fetch(
    `https://www.youtube.com/feeds/videos.xml?channel_id=${CHANNEL_ID}`,
    { signal: AbortSignal.timeout(4500) }
  );
  if (!response.ok) throw new Error("Feed unavailable");
  const feed = await response.text();
  if (!feed.includes("<feed") || !feed.includes("<entry>")) throw new Error("Invalid feed");
  return { feed };
}

export default async function handler(req, res) {
  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    return res.status(405).json({ error: "Method not allowed" });
  }
  try {
    const data = await getLatestVideos();
    res.setHeader("Cache-Control", "public, max-age=60, s-maxage=900, stale-while-revalidate=3600");
    return res.status(200).json(data);
  } catch {
    res.setHeader("Cache-Control", "no-store");
    return res.status(502).json({ error: "YouTube uploads are unavailable" });
  }
}
