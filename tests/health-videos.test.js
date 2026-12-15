import assert from "node:assert/strict";
import test from "node:test";
import { healthVideosFrom } from "../src/utils/healthVideos.js";

test("cards use real durations when supplied and omit unavailable badges", () => {
  const videos = [
    { id: "abc12345678", title: "One", duration: "PT14M24S" },
    { id: "bcd12345678", title: "Two", duration: "PT8S" },
    { id: "cde12345678", title: "Three", duration: "PT1H2S" },
    { id: "def12345678", title: "Four" },
    { id: "efg12345678", title: "Five", duration: "invalid" },
  ];
  assert.deepEqual(
    healthVideosFrom({ videos }).map(video => video.duration),
    ["14:24", "0:08", "1:00:02", "", ""]
  );
});

test("malformed, duplicate and untitled uploads cannot create placeholder cards", () => {
  const valid = { id: "-123456789_", title: "Latest" };
  const videos = [
    null, { id: "placeholder-1", title: "Invalid" }, { id: "abcdefghijk", title: " " },
    valid, { ...valid, title: "Duplicate" },
  ];
  assert.deepEqual(healthVideosFrom({ videos }), [{ ...valid, duration: "" }]);
  assert.deepEqual(healthVideosFrom({ error: "No videos" }), []);
});

test("at most twelve uploads are shown, in channel order", () => {
  const videos = Array.from({ length: 15 }, (_, i) => ({
    id: String(i).padStart(11, "0"),
    title: `Upload ${i}`,
  }));
  assert.deepEqual(
    healthVideosFrom({ videos }).map(video => video.id),
    videos.slice(0, 12).map(video => video.id)
  );
});
