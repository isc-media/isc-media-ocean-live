import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL(".", import.meta.url));
const port = Number(process.env.PORT || 4173);
const mimeTypes = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".md": "text/markdown; charset=utf-8"
};

function securityHeaders(contentType) {
  return {
    "Content-Type": contentType,
    "Cache-Control": contentType.startsWith("application/json") ? "no-store" : "public, max-age=300",
    "Content-Security-Policy": "default-src 'self'; script-src 'self'; style-src 'self' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; img-src 'self' data: https://www.antarctica.gov.au https://files.bas.ac.uk https://panodata.panomax.com; media-src 'self' https://www.antarctica.gov.au; frame-src https://www.youtube-nocookie.com; connect-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'",
    "Referrer-Policy": "strict-origin-when-cross-origin",
    "X-Content-Type-Options": "nosniff",
    "Permissions-Policy": "camera=(), microphone=(), geolocation=()"
  };
}

async function sendFile(response, path) {
  const content = await readFile(path);
  const contentType = mimeTypes[extname(path)] || "application/octet-stream";
  response.writeHead(200, securityHeaders(contentType));
  response.end(content);
}

async function sendRegistry(response) {
  const registry = JSON.parse(await readFile(join(root, "data", "vessels.json"), "utf8"));
  registry.vessels = registry.vessels.map((vessel) => ({
    ...vessel,
    streams: vessel.streams.flatMap((stream) => {
      if (!stream.discoveredBroadcasts?.length) return stream;
      return stream.discoveredBroadcasts.map((broadcast, index) => ({
        ...stream,
        id: `${stream.id}-${broadcast.videoId}`,
        name: broadcast.title || `${stream.name} ${index + 1}`,
        provider: "youtube-video",
        providerId: broadcast.videoId,
        dynamicBroadcastId: broadcast.videoId,
        thumbnail: broadcast.thumbnail,
        status: broadcast.status,
        statusLabel: broadcast.status === "live" ? "Live now" : "Scheduled",
        scheduledStartTime: broadcast.scheduledStartTime
      }));
    })
  }));
  const content = Buffer.from(JSON.stringify(registry));
  response.writeHead(200, securityHeaders("application/json; charset=utf-8"));
  response.end(content);
}

const server = createServer(async (request, response) => {
  try {
    const url = new URL(request.url, `http://${request.headers.host || "localhost"}`);
    if (url.pathname === "/api/vessels") {
      await sendRegistry(response);
      return;
    }

    const requested = url.pathname === "/" ? "/index.html" : url.pathname;
    const safePath = normalize(requested).replace(/^(\.\.[/\\])+/, "");
    const filePath = join(root, safePath);
    if (!filePath.startsWith(root)) throw new Error("Invalid path");
    const fileStat = await stat(filePath);
    if (!fileStat.isFile()) throw new Error("Not a file");
    await sendFile(response, filePath);
  } catch {
    response.writeHead(404, securityHeaders("text/plain; charset=utf-8"));
    response.end("Not found");
  }
});

server.listen(port, "127.0.0.1", () => {
  console.log(`Ocean / Live is running at http://127.0.0.1:${port}`);
});
