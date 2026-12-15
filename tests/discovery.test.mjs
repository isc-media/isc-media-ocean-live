import test from "node:test";
import assert from "node:assert/strict";
import { detectNoaaStatus, statusFromWindow, stripMarkup } from "../src/discovery.js";
import { checkHttpMedia, detectOfficialPageStatus, discoverYouTubeChannel, ttlForStatus } from "../scripts/lib/discovery.mjs";

test("NOAA in-port copy resolves offline", () => {
  assert.equal(detectNoaaStatus("<h2>Status: In Port</h2><p>Okeanos Explorer is in port.</p>"), "offline");
});

test("at-sea copy stays unknown until a broadcast is confirmed", () => {
  assert.equal(detectNoaaStatus("<h2>Status: At Sea</h2>"), "unknown");
});

test("cruise windows never infer a confirmed live broadcast", () => {
  assert.equal(statusFromWindow("2026-12-14", "2026-12-20", "2027-01-18"), "scheduled");
  assert.equal(statusFromWindow("2026-12-24", "2026-12-20", "2027-01-18"), "unknown");
  assert.equal(statusFromWindow("2027-02-01", "2026-12-20", "2027-01-18"), "offline");
});

test("markup is removed before status parsing", () => {
  assert.equal(stripMarkup("<style>x</style><p>Hello&nbsp; ocean</p>"), "Hello ocean");
});

test("fresh official video resolves as near-live", async () => {
  const fetchImpl = async () => new Response(null, {status: 200, headers: {"content-type": "video/mp4", "last-modified": "Sun, 14 Dec 2026 22:00:00 GMT", etag: "test"}});
  const result = await checkHttpMedia({providerId: "https://example.test/cam.mp4", kind: "video"}, new Date("2026-12-14T23:00:00Z"), fetchImpl);
  assert.equal(result.status, "near-live");
});

test("stale official image resolves unavailable", async () => {
  const fetchImpl = async () => new Response(null, {status: 200, headers: {"content-type": "image/jpeg", "last-modified": "Tue, 01 Dec 2026 00:00:00 GMT"}});
  const result = await checkHttpMedia({providerId: "https://example.test/cam.jpg", kind: "image"}, new Date("2026-12-14T23:00:00Z"), fetchImpl);
  assert.equal(result.status, "unavailable");
});

test("YouTube discovery skips cleanly without a key", async () => {
  const result = await discoverYouTubeChannel({providerId: "UC123"}, "");
  assert.equal(result.skipped, true);
});

test("official pages distinguish unavailable from live", () => {
  assert.equal(detectOfficialPageStatus("<p>The stream is currently unavailable</p>"), "unavailable");
  assert.equal(detectOfficialPageStatus("<strong>Live now</strong>"), "live");
});

test("refresh intervals back off when sources are offline", () => {
  assert.ok(ttlForStatus("offline") > ttlForStatus("live"));
});
