const YOUTUBE_API = "https://www.googleapis.com/youtube/v3";

export async function fetchWithRetry(url, options = {}, fetchImpl = fetch) {
  const attempts = options.attempts || 3;
  let lastError;
  for (let attempt = 0; attempt < attempts; attempt += 1) {
    try {
      const requestOptions = {...options};
      delete requestOptions.attempts;
      requestOptions.signal ||= AbortSignal.timeout(15_000);
      const response = await fetchImpl(url, requestOptions);
      if (response.ok || (response.status >= 400 && response.status < 500)) return response;
      lastError = new Error(`${url} returned ${response.status}`);
    } catch (error) {
      lastError = error;
    }
    if (attempt < attempts - 1) await new Promise((resolve) => setTimeout(resolve, 400 * 2 ** attempt));
  }
  throw lastError;
}

export async function checkHttpMedia(stream, now = new Date(), fetchImpl = fetch) {
  const response = await fetchWithRetry(stream.providerId, {method: "HEAD"}, fetchImpl);
  if (!response.ok) return {status: "unavailable", statusLabel: `HTTP ${response.status}`};
  const contentType = response.headers.get("content-type") || "";
  const lastModifiedRaw = response.headers.get("last-modified");
  const lastModified = lastModifiedRaw ? new Date(lastModifiedRaw) : null;
  const ageHours = lastModified ? (now.getTime() - lastModified.getTime()) / 3_600_000 : null;
  const maxAgeHours = stream.kind === "image" ? 24 : 6;
  const expectedType = stream.kind === "image" ? "image/" : "video/";
  if (!contentType.startsWith(expectedType)) return {status: "unavailable", statusLabel: `Unexpected ${contentType || "content type"}`, contentType, lastModified: lastModifiedRaw};
  if (ageHours !== null && ageHours > maxAgeHours) return {status: "unavailable", statusLabel: `Stale for ${Math.floor(ageHours)} hours`, contentType, lastModified: lastModifiedRaw};
  return {status: "near-live", statusLabel: stream.kind === "image" ? "Camera image current" : "Updated time-lapse", contentType, lastModified: lastModifiedRaw, etag: response.headers.get("etag")};
}

export async function discoverYouTubeChannel(stream, apiKey, fetchImpl = fetch) {
  if (!apiKey) return {skipped: true, reason: "YOUTUBE_API_KEY is not configured"};
  const search = async (eventType) => {
    const params = new URLSearchParams({part: "snippet", channelId: stream.providerId, eventType, type: "video", maxResults: "10", key: apiKey});
    const response = await fetchWithRetry(`${YOUTUBE_API}/search?${params}`, {}, fetchImpl);
    if (!response.ok) throw new Error(`YouTube search returned ${response.status}`);
    return response.json();
  };
  const [liveSearch, upcomingSearch] = await Promise.all([search("live"), search("upcoming")]);
  const candidates = [...liveSearch.items, ...upcomingSearch.items];
  if (!candidates.length) return {status: "offline", broadcasts: []};
  const ids = candidates.map((item) => item.id.videoId).join(",");
  const params = new URLSearchParams({part: "snippet,status,liveStreamingDetails", id: ids, key: apiKey});
  const response = await fetchWithRetry(`${YOUTUBE_API}/videos?${params}`, {}, fetchImpl);
  if (!response.ok) throw new Error(`YouTube details returned ${response.status}`);
  const details = await response.json();
  const broadcasts = details.items.filter((item) => item.status?.embeddable && item.status?.privacyStatus === "public").map((item) => ({
    videoId: item.id,
    title: item.snippet.title,
    thumbnail: item.snippet.thumbnails?.high?.url || item.snippet.thumbnails?.default?.url || "",
    scheduledStartTime: item.liveStreamingDetails?.scheduledStartTime || null,
    actualStartTime: item.liveStreamingDetails?.actualStartTime || null,
    status: item.liveStreamingDetails?.actualStartTime ? "live" : "scheduled"
  }));
  const status = broadcasts.some((item) => item.status === "live") ? "live" : broadcasts.length ? "scheduled" : "offline";
  return {status, broadcasts};
}

export function detectOfficialPageStatus(html) {
  const text = html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").toLocaleLowerCase();
  if (text.includes("status: in port") || text.includes("is in port")) return "offline";
  if (text.includes("currently unavailable") || text.includes("stream is unavailable")) return "unavailable";
  if (text.includes("status: live") || text.includes("live now")) return "live";
  return "unknown";
}

export function ttlForStatus(status) {
  if (status === "live" || status === "near-live") return 5 * 60_000;
  if (status === "scheduled") return 15 * 60_000;
  if (status === "unknown") return 30 * 60_000;
  return 6 * 60 * 60_000;
}
