import { env } from "node:process";
import assert from "node:assert/strict";
import test from "node:test";
import handler from "../api/youtube.js";

const feedUrl = "https://www.youtube.com/feeds/videos.xml?channel_id=UC_uthvAHO5md3LTax1msmGQ";
const feed = '<feed xmlns="http://www.w3.org/2005/Atom" xmlns:yt="http://www.youtube.com/xml/schemas/2015"><entry><yt:videoId>abcdefghijk</yt:videoId><title>Latest</title></entry></feed>';
const ids = ["abcdefghijk", "lmnopqrstuv"];
const playlist = {
  items: ids.map((videoId, i) => ({
    snippet: { resourceId: { videoId }, title: i ? "Older" : "Latest" },
  })),
};
const denied = () => Response.json({ error: { message: "upstream secret" } }, { status: 403 });

async function request(t, steps, { key = true, method = "GET" } = {}) {
  for (const name of ["YOUTUBE_API_KEY", "VITE_YOUTUBE_API_KEY"]) {
    const old = env[name];
    t.after(() => {
      if (old === undefined) delete env[name];
      else env[name] = old;
    });
    delete env[name];
  }
  if (key) env.YOUTUBE_API_KEY = "unit-test-key";

  const calls = [];
  t.mock.method(globalThis, "fetch", async (input) => {
    calls.push(new URL(input.url ?? input));
    return steps[calls.length - 1]?.[1];
  });
  const res = {
    setHeader() {},
    status(code) { this.code = code; return this; },
    json(body) { this.body = body; },
  };
  await handler({ method }, res);

  // Check calls outside the mock so the handler cannot swallow assertion failures.
  assert.equal(calls.length, steps.length);
  calls.forEach((url, i) => {
    const endpoint = steps[i][0];
    if (endpoint === "feed") return assert.equal(url.href, feedUrl);
    assert.match(url.origin, /^https:\/\/(www|youtube)\.googleapis\.com$/);
    assert.equal(url.pathname, `/youtube/v3/${endpoint}`);
    assert.equal(url.searchParams.get("key"), "unit-test-key");
    if (endpoint === "playlistItems") {
      assert.equal(url.searchParams.get("playlistId"), "UU_uthvAHO5md3LTax1msmGQ");
      assert.equal(url.searchParams.get("part"), "snippet");
    } else {
      assert.equal(url.searchParams.get("id"), ids.join(","));
      assert.equal(url.searchParams.get("part"), "contentDetails");
    }
  });
  return res;
}

test("no API key uses the public channel feed directly", async (t) => {
  const res = await request(t, [["feed", new Response(feed)]], { key: false });
  assert.equal(res.code, 200);
  assert.deepEqual(res.body, { feed });
});

test("joins durations by video ID without reordering uploads", async (t) => {
  const items = [
    { id: ids[1], contentDetails: { duration: "PT2M" } },
    { id: ids[0], contentDetails: { duration: "PT8S" } },
  ];
  const res = await request(t, [
    ["playlistItems", Response.json(playlist)],
    ["videos", Response.json({ items })],
  ]);
  assert.equal(res.code, 200);
  assert.deepEqual(res.body.videos.map(({ id, title, duration }) => [id, title, duration]), [
    [ids[0], "Latest", "PT8S"],
    [ids[1], "Older", "PT2M"],
  ]);
});

test("failed duration lookup preserves the playable uploads", async (t) => {
  const res = await request(t, [["playlistItems", Response.json(playlist)], ["videos", denied()]]);
  assert.equal(res.code, 200);
  assert.deepEqual(res.body.videos.map(video => video.id), ids);
  assert.ok(res.body.videos.every(video => !video.duration));
});

test("playlist quota error falls back to the public feed", async (t) => {
  const quota = Response.json({ error: { errors: [{ reason: "quotaExceeded" }] } }, { status: 403 });
  const res = await request(t, [["playlistItems", quota], ["feed", new Response(feed)]]);
  assert.equal(res.code, 200);
  assert.deepEqual(res.body, { feed });
});

test("failed public feed returns 502 without exposing upstream details", async (t) => {
  const res = await request(t, [["feed", denied()]], { key: false });
  assert.equal(res.code, 502);
  assert.doesNotMatch(JSON.stringify(res.body), /upstream secret/);
});

test("an HTML error page with status 200 is not cached as an uploads feed", async (t) => {
  const res = await request(t, [["feed", new Response("<html>Unavailable</html>")]], { key: false });
  assert.equal(res.code, 502);
});

test("POST is rejected without upstream requests", async (t) => {
  const res = await request(t, [], { method: "POST" });
  assert.equal(res.code, 405);
});
