import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { filterVessels, getCounts } from "../src/state.js";

const registry = JSON.parse(await readFile(new URL("../data/vessels.json", import.meta.url), "utf8"));

test("registry has stable and unique identifiers", () => {
  const vesselIds = registry.vessels.map((vessel) => vessel.id);
  const streamIds = registry.vessels.flatMap((vessel) => vessel.streams.map((stream) => stream.id));
  assert.equal(new Set(vesselIds).size, vesselIds.length);
  assert.equal(new Set(streamIds).size, streamIds.length);
});

test("every production stream is verified and uses an allowlisted provider", () => {
  const providers = new Set(["youtube-channel", "html5-video", "refresh-image", "official-page"]);
  for (const vessel of registry.vessels) {
    assert.match(vessel.officialUrl, /^https:\/\//);
    assert.ok(["live", "near-live", "scheduled", "offline", "unknown", "unavailable", "ended"].includes(vessel.status));
    assert.ok(vessel.location?.sourceUrl);
    for (const stream of vessel.streams) {
      assert.ok(providers.has(stream.provider));
      if (stream.provider === "youtube-channel") assert.match(stream.providerId, /^UC[\w-]{22}$/);
      else assert.match(stream.providerId, /^https:\/\//);
      assert.match(stream.sourceUrl, /^https:\/\//);
      assert.ok(stream.discoveryAdapter);
      assert.ok(stream.verifiedAt);
    }
  }
});

test("filtering searches vessel and organization fields", () => {
  assert.equal(filterVessels(registry.vessels, "all", "NOAA").length, 1);
  assert.equal(filterVessels(registry.vessels, "scheduled", "").length, 1);
  assert.equal(filterVessels(registry.vessels, "audio", "").length, 0);
});

test("counts summarize verified sources", () => {
  assert.deepEqual(getCounts(registry.vessels), {
    liveVessels: 0,
    activeCameras: 2,
    scheduledVessels: 1,
    sources: 9
  });
});
