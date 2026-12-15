# Operations

## Routine status refresh

Run `node scripts/refresh-status.mjs` every five minutes while any source is live or near-live, every fifteen minutes for scheduled sources, every thirty minutes for unknown sources, and every six hours for inactive sources. The persistent cache enforces these intervals when a scheduler invokes the command more frequently. The process reads only trusted official URLs configured in the registry.

Review `unknown` records manually. Promote a stream to `live` only when an official API, livestream page, or provider response explicitly confirms a current broadcast. Never infer live status from a channel page, cruise window, or reachable iframe.

## Adding a vessel

Add the vessel and its streams to `data/vessels.json`. Use unique lowercase identifiers, official HTTPS sources, and one of the allowlisted provider names. Record the verification time and discovery method. Run `npm run verify` before deployment.

Brand, title, logo, and footer text are configured in `data/site.json`. See `EDITING.md` for the routine editing guide.

## Publishing

Run `npm run build` to create the static `dist/` directory. The GitHub Pages workflow publishes that directory on every push to `main`. Configure custom domains in the repository's Pages settings; custom-workflow deployments do not use a repository `CNAME` file.

## Disabling a source

Set its status to `unavailable`, explain the reason in `statusLabel`, and retain its source and verification history. Remove a record only when the official source has been permanently retired or was added in error.

## Incident handling

If a provider fails, verify its official source before changing state. Rate limits and temporary network failures should become `unknown`. Expired video IDs should be replaced with a stable channel-live identifier when the provider supports one.

The app sends video directly from the provider to the viewer. Bandwidth and player availability remain subject to provider behavior, regional restrictions, browser policy, and the viewer’s network.

## Resource profile

The local service uses one Node.js process, small JSON files, and no database. Normal directory requests do not contact external providers. Third-party traffic begins only after playback. Status refresh uses cached requests and exponential backoff. YouTube discovery uses the official API only when `YOUTUBE_API_KEY` is configured.
