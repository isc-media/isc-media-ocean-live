# Limitations and roadmap

## Current limitations

- YouTube channel-live embeds display the provider’s unavailable state when no event is active. The app cannot replace that provider-controlled message.
- Live confirmation is conservative. Cruise windows remain scheduled or unknown until an official source confirms a broadcast.
- YouTube playback controls are provider-owned. The app cannot coordinate volume across cross-origin iframes, so all players start muted and viewers choose the audible source.
- The Phase 2 production registry includes eight vessels and nine verified official sources. Institutions without a persistent vessel-attributed public endpoint remain in the candidate registry rather than appearing as playable entries.
- Nuyina's official cameras are rolling MP4 time-lapses, so they are labeled near-live instead of live. BAS and AWI images are retained but marked unavailable while their published files are stale.
- RV Investigator's official page documents a 24/7 stream but does not currently expose an embeddable endpoint; the directory therefore uses an official-page fallback.
- Vessel positions are omitted because a consistent, free, licensed, authoritative real-time position source was not verified for all listed vessels.
- Google Fonts require a network request. System fallbacks preserve layout when the font service is unavailable.

## Prioritized roadmap

1. Add server-side YouTube Data API checks when the operator supplies a protected API key and quota policy.
2. Add official HLS and DASH adapters when institutions document public embed permission.
3. Promote candidates only after a stable vessel-attributed public endpoint passes verification.
4. Add expedition schedules and optional notifications.
5. Add licensed vessel images with attribution stored in the registry.
6. Add an optional map using authorized delayed or real-time vessel positions.
7. Add saved watch decks and exhibition mode.
