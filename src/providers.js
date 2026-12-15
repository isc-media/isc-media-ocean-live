const PROVIDERS = {
  "youtube-channel": {
    label: "YouTube Live",
    embedUrl(stream) {
      if (stream.dynamicBroadcastId) {
        return `https://www.youtube-nocookie.com/embed/${encodeURIComponent(stream.dynamicBroadcastId)}?autoplay=1&mute=1&rel=0&modestbranding=1`;
      }
      const channel = encodeURIComponent(stream.providerId);
      return `https://www.youtube-nocookie.com/embed/live_stream?channel=${channel}&autoplay=1&mute=1&rel=0&modestbranding=1`;
    },
    allow: "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share",
    sandbox: "allow-scripts allow-same-origin allow-presentation allow-popups"
  },
  "youtube-video": {
    label: "YouTube Live",
    embedUrl(stream) {
      return `https://www.youtube-nocookie.com/embed/${encodeURIComponent(stream.providerId)}?autoplay=1&mute=1&rel=0&modestbranding=1`;
    },
    allow: "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share",
    sandbox: "allow-scripts allow-same-origin allow-presentation allow-popups"
  },
  "html5-video": {
    label: "Official HTML5 video",
    create(stream, title) {
      const video = document.createElement("video");
      video.className = "stream-native-video";
      video.controls = true;
      video.playsInline = true;
      video.preload = "metadata";
      video.muted = true;
      video.title = title;
      video.poster = stream.thumbnail || "";
      const source = document.createElement("source");
      source.src = stream.providerId;
      source.type = stream.mimeType || "video/mp4";
      video.append(source);
      return video;
    }
  },
  "refresh-image": {
    label: "Official live camera",
    create(stream, title) {
      const figure = document.createElement("figure");
      figure.className = "refresh-image-player";
      const image = document.createElement("img");
      image.alt = title;
      image.src = cacheBustedUrl(stream.providerId);
      figure.append(image);
      const interval = window.setInterval(() => {
        if (!figure.isConnected) {
          window.clearInterval(interval);
          return;
        }
        image.src = cacheBustedUrl(stream.providerId);
      }, Math.max(60, stream.refreshSeconds || 300) * 1000);
      return figure;
    }
  },
  "official-page": {
    label: "Official live page"
  }
};

function cacheBustedUrl(url) {
  const parsed = new URL(url);
  parsed.searchParams.set("oceanLiveRefresh", Date.now().toString());
  return parsed.toString();
}

export function getProvider(stream) {
  const provider = PROVIDERS[stream.provider];
  if (!provider) throw new Error(`Unsupported stream provider: ${stream.provider}`);
  return provider;
}

export function createPlayer(stream, title) {
  const provider = getProvider(stream);
  if (provider.create) return provider.create(stream, title);
  if (!provider.embedUrl) throw new Error(`Provider is not embeddable: ${stream.provider}`);
  const iframe = document.createElement("iframe");
  iframe.className = "stream-iframe";
  iframe.title = title;
  iframe.src = provider.embedUrl(stream);
  iframe.allow = provider.allow;
  iframe.sandbox = provider.sandbox;
  iframe.referrerPolicy = "strict-origin-when-cross-origin";
  iframe.allowFullscreen = true;
  return iframe;
}

export function providerLabel(stream) {
  return getProvider(stream).label;
}

export function isEmbeddable(stream) {
  const provider = getProvider(stream);
  return stream.embedAllowed !== false && Boolean(provider.create || provider.embedUrl);
}
