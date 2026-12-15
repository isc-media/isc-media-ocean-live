# Ocean / Live

Ocean / Live is a single-page directory for verified public ocean-exploration broadcasts and vessel cameras. It opens directly to the vessel list, creates media players only after a viewer asks for one, and keeps near-live cameras, scheduled events, and unconfirmed broadcasts distinct from confirmed live video.

## Run locally

Node.js 20 or newer is required.

```bash
npm start
```

Open `http://127.0.0.1:4173`.

Routine content and branding changes are documented in [EDITING.md](EDITING.md). The main editable files are `data/site.json`, `data/vessels.json`, and `assets/isc-logo.png`.

## Verify

```bash
npm run verify
```

The verification command checks JavaScript syntax, validates the production registry, and tests status parsing and directory behavior.

## Refresh status

```bash
node scripts/refresh-status.mjs
```

The refresh process checks direct media freshness, official organization pages, and optional YouTube live metadata. A cruise in progress remains `unknown` until an authoritative source confirms an active broadcast. This prevents scheduled expeditions and archived video from appearing live.

Set `YOUTUBE_API_KEY` in the server environment to enable automatic discovery of current and upcoming public YouTube broadcasts. The app remains functional without a key.

## Deployment

The public site is fully static. It requires no database, server, paid service, or secret.

### GitHub Pages

1. Create an empty GitHub repository.
2. Upload this project and use `main` as the default branch.
3. In **Settings → Pages**, set **Source** to **GitHub Actions**.
4. Push a change. The included workflow builds and publishes the site.

GitHub will provide a `github.io` address. The site uses relative paths, so it works from both a user site and a repository subdirectory.

### Custom domain

1. Open **Settings → Pages** in the GitHub repository.
2. Enter your domain under **Custom domain** and save it.
3. Add the DNS records shown by GitHub at your domain registrar.
4. Enable **Enforce HTTPS** after GitHub finishes issuing the certificate.

GitHub Actions deployments ignore repository `CNAME` files, so the domain should be configured in the Pages settings.

### Any other static host

```bash
npm run build
```

Upload the contents of `dist/` to Netlify, Cloudflare Pages, S3, a conventional web host, or any service that serves static files.

The optional Node server remains available for local preview with `npm start`.

## Documentation

- [Architecture](docs/architecture.md)
- [Operations](docs/operations.md)
- [Sources and licensing](docs/sources.html)
- [QA results](docs/qa.md)
- [Limitations and roadmap](docs/limitations-roadmap.md)
- [Phase 2 completion report](docs/phase2-report.md)
- [Production source inventory](docs/source-inventory.md)
