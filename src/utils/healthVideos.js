export const CHANNEL_ID = "UC_uthvAHO5md3LTax1msmGQ";
export const VIDEO_LIMIT = 12;

function readFeed(xml) {
  const doc = new DOMParser().parseFromString(xml, "application/xml");
  if (doc.documentElement.localName !== "feed") return [];
  return Array.from(doc.getElementsByTagNameNS("*", "entry"), (entry) => ({
    id: entry.getElementsByTagNameNS("*", "videoId")[0]?.textContent.trim(),
    title: entry.getElementsByTagNameNS("http://www.w3.org/2005/Atom", "title")[0]?.textContent,
  }));
}

function formatDuration(value) {
  const parts = /^PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?$/.exec(value);
  if (!parts || parts[0] === "PT") return "";
  const [, hours, minutes = "0", seconds = "0"] = parts;
  const prefix = hours ? hours + ":" + minutes.padStart(2, "0") : minutes;
  return prefix + ":" + seconds.padStart(2, "0");
}

export function healthVideosFrom(payload) {
  const items = typeof payload?.feed === "string" ? readFeed(payload.feed) : payload?.videos;
  if (!Array.isArray(items)) return [];

  const videos = new Map();
  for (const item of items) {
    const { id, title, duration } = item || {};
    if (typeof id !== "string" || !/^[\w-]{11}$/.test(id) || videos.has(id)) continue;
    if (typeof title !== "string" || !title.trim()) continue;
    videos.set(id, { id, title: title.trim(), duration: formatDuration(duration) });
    if (videos.size === VIDEO_LIMIT) break;
  }
  return [...videos.values()];
}
