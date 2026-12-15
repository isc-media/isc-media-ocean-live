# Phase 2 completion report

Verified December 14, 2026.

## Quantitative results

| Measure | Result |
|---|---:|
| Organizations investigated | 23 |
| Research vessels investigated | 32 |
| Verified production vessels | 8 |
| Candidate or excluded vessels | 24 |
| Verified video sources | 7 |
| Verified periodic image sources | 2 |
| Independent audio-only sources | 0 |
| Video sources containing provider audio | 4 |
| Provider families supported | 4 |
| Sources with automated discovery or freshness checks | 8 |
| Sources supporting embedded playback | 8 |
| Confirmed live broadcasts tested | 0 |
| Active near-live videos tested | 2 |
| Sources requiring manual endpoint maintenance | 1 |
| Production vessels with official location data | 8 |

## Implementation status

### Implemented

- YouTube channel-live and discovered-video adapters
- Native HTML5 MP4 playback
- Refreshable official camera images
- External official-page fallback for sources that cannot be embedded
- HTTP freshness validation using content type, modification time, and ETag
- Optional YouTube Data API discovery for live and scheduled broadcasts
- Dynamic expansion of simultaneous discovered YouTube events
- Persistent status cache with status-dependent refresh intervals
- Retry behavior with exponential backoff
- Candidate registry for unresolved, retired, planned, and location-only vessels
- Location metadata architecture without adding a map to the primary interface
- Compact Inner Space Center attribution in the header

### Tested

- Thirteen automated tests covering registry integrity, source allowlisting, status parsing, media freshness, YouTube no-key behavior, search, counts, and cache intervals
- Direct HTTP validation of both Nuyina MP4 camera files
- Direct HTTP validation of British Antarctic Survey and Panomax camera images
- Automated refresh across all nine production sources
- Desktop and mobile directory layouts

### Verified

- Nuyina forward and aft rolling camera videos were current on December 14, 2026
- Sir David Attenborough’s official webcam endpoint exists but was stale
- Polarstern’s official Panomax endpoint exists but was stale
- Investigator has a documented public 24/7 stream whose official page reported it unavailable
- Chikyu used JAMSTEC’s official channel for a December 4 ship broadcast
- Okeanos Explorer, Nautilus, and Falkor (too) retain their official recurring broadcast infrastructure

### Partially implemented

- YouTube automatic discovery requires an operator-provided `YOUTUBE_API_KEY`. The key stays server-side. Without it, curated channel embeds and official schedule states continue working.
- Simultaneous YouTube feeds are expanded when the API returns multiple embeddable events. This could not be exercised because no listed research vessel was broadcasting during validation.
- Audio works through provider video controls. No independent vessel audio-only endpoint was verified.

### Unavailable

- Confirmed live expedition playback during the validation window
- Independent mission-control or hydrophone audio tied to a listed vessel
- An embeddable direct endpoint for RV Investigator
- Current public cameras for the researched WHOI, Scripps, NOC, GEOMAR, MBARI, and OOI vessels

## Provider support

| Provider | Playback | Discovery | Current validation |
|---|---|---|---|
| YouTube | Privacy-enhanced iframe | Data API live and upcoming search | Adapter tested. No current live vessel event |
| HTML5 MP4 | Native video controls | HTTP metadata freshness | Two Nuyina feeds current |
| Refreshable JPEG | In-page image with timed refresh | HTTP metadata freshness | BAS and Polarstern endpoints available but stale |
| Official page | External authorized fallback | Official status text | Investigator unavailable |

## Operating cost

The application requires one small Node.js process and static storage. Direct media remains hosted by its publisher. HTTP verification is free. YouTube Data API use is free within Google’s standard quota, though quota allocation requires an operator project and API key. No paid service was introduced.

## Research boundary

Production admission requires official evidence of a public vessel-attributed feed. A research vessel’s onboard camera capability, internal ROV video, historical broadcast, or institutional YouTube channel does not satisfy that requirement by itself. The candidate registry preserves those findings for later verification.
