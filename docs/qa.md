# Quality assurance

## Automated checks

`npm run verify` checks server, client, provider, and maintenance-script syntax. Node tests validate unique identifiers, provider allowlisting, source URLs, filters, counts, conservative status parsing, and cruise-window behavior.

## Browser results

Browser inspection completed December 14, 2026.

- Desktop layout passed at 1440 × 900.
- Mobile layout passed at 390 × 844 with no page-level horizontal overflow.
- The compact ISC credit remained legible and visually secondary at both breakpoints.
- Search for `Chikyu` returned one matching vessel.
- The Audio filter displayed the intentional no-match state because there are no independent audio-only sources.
- The official Nuyina forward-camera MP4 reached ready state 4, remained muted, and advanced during playback.
- Both Nuyina camera feeds loaded together in the watch deck as two native video players.
- The source inventory rendered all eight production vessels and all Phase 2 research totals.
- No browser console errors appeared during the directory and source-inventory checks.
- Accessibility inspection exposed named controls, accordion expanded states, headings, links, and player titles.
- The simplified top bar contains no buttons; only the home wordmark and ISC credit remain.
- The generated `dist/` package loaded from a nested path, proving GitHub project-page compatibility.
- Relative navigation from the packaged directory to Sources & methods and back passed without console errors.

## Remaining manual checks

- Provider playback during a confirmed YouTube live event
- Four simultaneous watch-deck feeds during overlapping broadcasts
- Screen-reader testing with VoiceOver or NVDA
- Throttled mobile-network performance during third-party playback

## Acceptance notes

The production registry contains eight vessels and nine official sources. None is marked as a confirmed live broadcast on December 14, 2026; Nuyina's two current rolling camera videos are represented separately as near-live. This matches the verified source state and avoids presenting an updating time-lapse as a continuous live broadcast.
