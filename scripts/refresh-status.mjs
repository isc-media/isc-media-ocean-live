import { readFile, writeFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { checkHttpMedia, detectOfficialPageStatus, discoverYouTubeChannel, fetchWithRetry, ttlForStatus } from "./lib/discovery.mjs";

const registryPath = fileURLToPath(new URL("../data/vessels.json", import.meta.url));
const cachePath = fileURLToPath(new URL("../data/status-cache.json", import.meta.url));
const registry = JSON.parse(await readFile(registryPath, "utf8"));
const cache = await readFile(cachePath, "utf8").then(JSON.parse).catch(() => ({entries: {}}));
const now = new Date();
const apiKey = process.env.YOUTUBE_API_KEY || "";

function isFresh(entry) {
  return entry && now.getTime() - new Date(entry.checkedAt).getTime() < ttlForStatus(entry.result.status);
}

async function inspect(stream) {
  const cached = cache.entries[stream.id];
  if (isFresh(cached)) return cached.result;
  let result;
  if (stream.discoveryAdapter === "http-media") {
    result = await checkHttpMedia(stream, now);
  } else if (stream.discoveryAdapter === "youtube-channel") {
    result = await discoverYouTubeChannel(stream, apiKey);
  } else if (stream.discoveryAdapter === "official-page") {
    const response = await fetchWithRetry(stream.sourceUrl);
    result = response.ok
      ? {status: detectOfficialPageStatus(await response.text()), broadcasts: []}
      : {status: stream.status, reason: `Official page returned ${response.status}`, broadcasts: []};
  } else {
    result = {status: "unknown", reason: "No discovery adapter"};
  }
  cache.entries[stream.id] = {checkedAt: now.toISOString(), result};
  return result;
}

for (const vessel of registry.vessels) {
  for (const stream of vessel.streams) {
    try {
      const result = await inspect(stream);
      if (result.skipped) continue;
      stream.status = result.status;
      stream.statusLabel = result.statusLabel || ({live: "Live now", scheduled: "Scheduled", offline: "Offline", unavailable: "Unavailable", "near-live": "Camera active", unknown: "Status unknown"})[result.status];
      stream.dynamicBroadcastId = result.broadcasts?.find((item) => item.status === "live")?.videoId || result.broadcasts?.[0]?.videoId || null;
      stream.discoveredBroadcasts = result.broadcasts || [];
      stream.lastAttemptedVerification = now.toISOString();
      if (result.status !== "unknown") stream.lastSuccessfulVerification = now.toISOString();
    } catch (error) {
      stream.status = "unknown";
      stream.statusLabel = "Verification unavailable";
      stream.lastAttemptedVerification = now.toISOString();
      stream.verificationError = error.message;
    }
  }
  const statuses = vessel.streams.map((stream) => stream.status);
  vessel.status = ["live", "near-live", "scheduled", "unknown", "unavailable", "offline", "ended"].find((status) => statuses.includes(status)) || "unknown";
}

registry.verifiedAt = now.toISOString();
cache.updatedAt = now.toISOString();
await Promise.all([
  writeFile(registryPath, `${JSON.stringify(registry, null, 2)}\n`),
  writeFile(cachePath, `${JSON.stringify(cache, null, 2)}\n`)
]);
console.log(`Checked ${registry.vessels.length} vessels and ${registry.vessels.flatMap((vessel) => vessel.streams).length} sources at ${registry.verifiedAt}`);
