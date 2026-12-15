# Editing Ocean / Live

The public site is intentionally data-driven. Most routine changes do not require editing HTML, CSS, or JavaScript.

## Change the name, logo, or footer

Edit `data/site.json`.

- `title` controls the browser-tab title.
- `brandBefore`, `brandAccent`, and `brandAfter` control the top-left wordmark.
- `brandUrl`, `logoPath`, and `logoAlt` control the ISC credit.
- `footerText` and `sourcesLabel` control the footer.

Replace `assets/isc-logo.png` with another PNG using the same filename, or update `logoPath`.

## Change the looping site sound

Replace `assets/oceanlive-m1.mp3` with another web-ready MP3 using the same filename, or update `soundPath` and `soundLabel` in `data/site.json`. The Sound control plays the file in a continuous loop until the visitor pauses it.

## Add or update vessels

Edit `data/vessels.json`. Copy an existing vessel or stream record so the field structure remains consistent. Every vessel and stream needs a unique lowercase `id`.

Supported provider values are:

- `youtube-channel`
- `youtube-video`
- `html5-video`
- `refresh-image`
- `official-page`

Run `npm run verify` after editing. The tests catch duplicate IDs, unsupported providers, and malformed source records.

## Preview locally

```bash
npm start
```

Open `http://127.0.0.1:4173`.

## Build the uploadable site

```bash
npm run build
```

Upload the contents of `dist/` to any static host. GitHub Pages builds this folder automatically through the included workflow.
