# Architecture

## Application shape

Ocean / Live uses a dependency-free browser client and a small Node.js server. The client reads a normalized JSON registry through `/api/vessels`. UI components are generated from registry records, so adding a vessel does not require changing the interface. A separate candidate registry preserves researched sources that do not meet production admission requirements.

## Data model

Each vessel has a stable identifier, official name, organization, country, classification, status, region, official source, schedule source, and a list of streams. Each stream has a stable identifier, media type, category, provider adapter, provider identifier, status, source URL, embed permission, discovery method, and verification date.

The registry lives in `data/vessels.json`. Stable identifiers preserve selections even when providers rotate individual live video IDs.

## Playback adapters

`src/providers.js` contains the provider allowlist. It supports privacy-enhanced YouTube embeds, native HTML5 video, refreshable official camera images, and an official-page fallback. Each adapter creates media only after a viewer selects a source or adds it to the watch deck. Collapsed vessels consume no streaming bandwidth.

`scripts/lib/discovery.mjs` implements provider discovery. YouTube channels use the official Data API when a server-side key is configured. Direct video and camera sources use HTTP metadata, modification time, and content type. The refresh command stores results in `data/status-cache.json` and applies longer intervals to inactive sources.

Additional providers can be added by implementing an embed URL, iframe permissions, and sandbox policy in the adapter map. Registry validation should be extended at the same time.

## State and failure isolation

Directory state stays in the browser. Search, filters, expanded vessels, loaded players, and the watch deck update independently. A failed third-party player remains inside its own card and cannot crash the directory.

The server exposes only local curated data. It does not proxy media, inspect arbitrary URLs, or expose credentials. Content Security Policy restricts frames to the configured privacy-enhanced YouTube host.

## Design system

The interface uses deep neutral ocean surfaces, aqua for confirmed activity and verification, amber for scheduled events, and muted gray for offline states. Typography combines a narrow display face for navigation and headings with a readable sans serif for controls. Spacing, color, radii, and borders are defined as CSS tokens.

The visual language is called Signal Depth. It treats the directory as a calm broadcast instrument. Sparse telemetry, quiet sonar geometry, and disciplined alignment keep attention on the live source once playback starts.
