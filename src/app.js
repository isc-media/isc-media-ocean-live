import { createPlayer, isEmbeddable, providerLabel } from "./providers.js";
import { filterVessels, getCounts } from "./state.js";
import { icon } from "./icons.js";

const root = document.querySelector("#app");
let siteAudio = null;
const state = {
  vessels: [],
  verifiedAt: "",
  site: null,
  filter: "all",
  query: "",
  expanded: new Set(["rv-falkor-too"]),
  loadedPlayers: new Set(),
  deck: [],
  soundPlaying: false
};

function escapeHtml(value = "") {
  return value.replace(/[&<>'"]/g, (character) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    "'": "&#039;",
    '"': "&quot;"
  })[character]);
}

function formatDate(value) {
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "America/New_York"
  }).format(new Date(value));
}

function statusText(status) {
  return ({ live: "Live", "near-live": "Camera active", scheduled: "Scheduled", offline: "Offline", unavailable: "Unavailable", ended: "Ended", unknown: "Status unknown" })[status] || status;
}

function headerTemplate(counts) {
  const site = state.site;
  return `
    <header class="topbar">
      <a class="brand" href="#directory" aria-label="Ocean Live home">
        <span class="brand-mark">${icon("waves")}</span>
        <span>${escapeHtml(site.brandBefore)} <i>${escapeHtml(site.brandAccent)}</i> ${escapeHtml(site.brandAfter)}</span>
      </a>
      <a class="isc-credit" href="${escapeHtml(site.brandUrl)}" target="_blank" rel="noopener noreferrer" aria-label="${escapeHtml(site.brandLinkLabel)}">
        <img src="${escapeHtml(site.logoPath)}" alt="${escapeHtml(site.logoAlt)}" />
      </a>
    </header>
    <section class="control-deck" aria-label="Directory controls">
      <div class="signal-summary">
        <span class="summary-pill ${counts.liveVessels ? "is-live" : ""}"><i></i>${counts.liveVessels} live now</span>
        <span>${counts.activeCameras} active cameras</span>
        <span>${counts.scheduledVessels} upcoming</span>
        <span>${counts.sources} verified sources</span>
      </div>
      <div class="filters" role="group" aria-label="Filter vessels">
        ${[
          ["all", "All vessels"],
          ["live", "Live now"],
          ["scheduled", "Upcoming"],
          ["video", "Video"]
        ].map(([value, label]) => `<button type="button" data-filter="${value}" class="filter-button ${state.filter === value ? "active" : ""}" aria-pressed="${state.filter === value}">${label}</button>`).join("")}
        <button type="button" class="filter-button sound-toggle ${state.soundPlaying ? "is-playing" : ""}" data-sound-toggle aria-pressed="${state.soundPlaying}" aria-label="${state.soundPlaying ? "Pause" : "Play"} ${escapeHtml(site.soundLabel)}">
          <span class="sound-indicator" aria-hidden="true"><i></i><i></i><i></i></span>
          <span>${escapeHtml(site.soundLabel)}</span>
        </button>
      </div>
    </section>`;
}

function visualTemplate(vessel, stream) {
  const label = stream.category.toUpperCase();
  const playControl = isEmbeddable(stream)
    ? `<button class="play-button" type="button" data-play="${stream.id}" aria-label="Open ${escapeHtml(stream.name)} player">${icon("play")}</button>`
    : `<a class="play-button" href="${stream.sourceUrl}" target="_blank" rel="noopener noreferrer" aria-label="Open official ${escapeHtml(stream.name)} source">${icon("external")}</a>`;
  return `
    <div class="stream-visual visual-${vessel.id}" data-player-slot="${stream.id}">
      <div class="sonar-grid" aria-hidden="true"><i></i><i></i><i></i><i></i></div>
      <span class="visual-kicker">${escapeHtml(label)}</span>
      <div class="depth-readout" aria-hidden="true"><span>LIVE SOURCE</span><b>— — —</b></div>
      ${playControl}
    </div>`;
}

function streamTemplate(vessel, stream) {
  const inDeck = state.deck.some((item) => item.stream.id === stream.id);
  const embeddable = isEmbeddable(stream);
  return `
    <article class="stream-card" data-stream-card="${stream.id}">
      ${visualTemplate(vessel, stream)}
      <div class="stream-meta">
        <div>
          <span class="eyebrow">${escapeHtml(providerLabel(stream))}</span>
          <h3>${escapeHtml(stream.name)}</h3>
        </div>
        <span class="stream-state state-${stream.status}"><i></i>${escapeHtml(stream.statusLabel)}</span>
      </div>
      <div class="stream-actions">
        ${embeddable ? `<button type="button" class="primary-action" data-play="${stream.id}">${icon("play")} Open player</button>` : `<a class="primary-action" href="${stream.sourceUrl}" target="_blank" rel="noopener noreferrer">${icon("external")} Official feed</a>`}
        <button type="button" class="secondary-action" data-deck="${stream.id}" aria-pressed="${inDeck}" ${inDeck || !embeddable ? "disabled" : ""}>${icon("grid")} ${inDeck ? "In watch deck" : "Add to deck"}</button>
        <a href="${stream.sourceUrl}" target="_blank" rel="noopener noreferrer" aria-label="Open official ${escapeHtml(stream.name)} source">${icon("external")}</a>
      </div>
    </article>`;
}

function vesselTemplate(vessel) {
  const isExpanded = state.expanded.has(vessel.id);
  return `
    <article class="vessel-card status-${vessel.status}" data-vessel="${vessel.id}">
      <h2>
        <button class="vessel-trigger" type="button" aria-expanded="${isExpanded}" aria-controls="panel-${vessel.id}" data-toggle-vessel="${vessel.id}">
          <span class="vessel-emblem" aria-hidden="true">${icon("ship")}<i></i></span>
          <span class="vessel-identity">
            <strong>${escapeHtml(vessel.name)}</strong>
            <small>${escapeHtml(vessel.organization)}</small>
          </span>
          <span class="vessel-telemetry">
          <span class="status-line"><i></i>${statusText(vessel.status)} · ${vessel.streams.length} ${vessel.streams.length === 1 ? "source" : "sources"}</span>
            <small>${escapeHtml(vessel.region)}</small>
          </span>
          <span class="expand-icon">${icon("chevron")}</span>
        </button>
      </h2>
      <div class="vessel-panel" id="panel-${vessel.id}" ${isExpanded ? "" : "hidden"}>
        <div class="vessel-status-note">
          <span>${vessel.status === "scheduled" ? icon("calendar") : icon("info")}</span>
          <p><strong>${escapeHtml(vessel.statusLabel)}</strong>${escapeHtml(vessel.statusDetail)}</p>
          <a href="${vessel.scheduleUrl}" target="_blank" rel="noopener noreferrer">Official status ${icon("external")}</a>
        </div>
        <div class="streams-grid">
          ${vessel.streams.map((stream) => streamTemplate(vessel, stream)).join("")}
        </div>
      </div>
    </article>`;
}

function deckTemplate() {
  if (!state.deck.length) return "";
  return `
    <aside id="watch-deck" class="watch-deck" aria-label="Watch deck">
      <div class="deck-head">
        <div><span class="eyebrow">MULTIVIEW</span><h2>Watch deck</h2></div>
        <button type="button" class="close-deck" aria-label="Close watch deck">${icon("close")}</button>
      </div>
      <div class="deck-grid deck-size-${state.deck.length}">
        ${state.deck.map(({ vessel, stream }) => `
          <article class="deck-player" data-deck-player="${stream.id}">
            <div class="deck-player-slot"></div>
            <div><span>${escapeHtml(vessel.shortName)}</span><strong>${escapeHtml(stream.name)}</strong><button type="button" data-remove-deck="${stream.id}" aria-label="Remove ${escapeHtml(stream.name)}">${icon("close")}</button></div>
          </article>`).join("")}
      </div>
      <p class="deck-note">Players begin muted. Use each player’s controls to choose one audible feed.</p>
    </aside>`;
}

function emptyTemplate() {
  const message = state.filter === "live" ? "No verified vessels are broadcasting right now." : "No vessels match this view.";
  return `<div class="empty-state">${icon("waves")}<h2>${message}</h2><p>Upcoming expeditions remain listed in the full directory.</p><button type="button" data-filter="all">View all vessels</button></div>`;
}

function render({ preserveFocus = false } = {}) {
  const activeId = preserveFocus ? document.activeElement?.id : null;
  const counts = getCounts(state.vessels);
  const visibleVessels = filterVessels(state.vessels, state.filter, state.query);
  root.innerHTML = `
    <div class="ambient-field" aria-hidden="true"></div>
    ${headerTemplate(counts)}
    <main id="directory" class="directory" tabindex="-1">
      <div class="directory-head">
        <div><span class="eyebrow">GLOBAL DIRECTORY</span><h1>Research vessels</h1></div>
        <p>Verified ${formatDate(state.verifiedAt)} ${icon("verify", "Verified")}</p>
      </div>
      <div class="vessel-list">${visibleVessels.length ? visibleVessels.map(vesselTemplate).join("") : emptyTemplate()}</div>
    </main>
    <footer><span>${escapeHtml(state.site.footerText)}</span><a href="./docs/sources.html">${escapeHtml(state.site.sourcesLabel)}</a></footer>
    ${deckTemplate()}
    <div class="toast" role="status" aria-live="polite"></div>`;
  bindEvents();
  hydrateLoadedPlayers();
  hydrateDeckPlayers();
  if (activeId) document.getElementById(activeId)?.focus();
}

function findStream(streamId) {
  for (const vessel of state.vessels) {
    const stream = vessel.streams.find((candidate) => candidate.id === streamId);
    if (stream) return { vessel, stream };
  }
  return null;
}

function loadPlayer(streamId) {
  const match = findStream(streamId);
  const slot = document.querySelector(`[data-player-slot="${streamId}"]`);
  if (!match || !slot) return;
  state.loadedPlayers.add(streamId);
  slot.replaceChildren(createPlayer(match.stream, `${match.vessel.name} — ${match.stream.name}`));
  slot.classList.add("player-loaded");
}

function hydrateLoadedPlayers() {
  state.loadedPlayers.forEach(loadPlayer);
}

function hydrateDeckPlayers() {
  state.deck.forEach(({ vessel, stream }) => {
    const slot = document.querySelector(`[data-deck-player="${stream.id}"] .deck-player-slot`);
    if (slot) slot.append(createPlayer(stream, `${vessel.name} — ${stream.name}`));
  });
}

function showToast(message) {
  const toast = document.querySelector(".toast");
  if (!toast) return;
  toast.textContent = message;
  toast.classList.add("show");
  window.setTimeout(() => toast.classList.remove("show"), 2800);
}

function syncSoundControl() {
  const button = document.querySelector("[data-sound-toggle]");
  if (!button || !state.site) return;
  button.classList.toggle("is-playing", state.soundPlaying);
  button.setAttribute("aria-pressed", String(state.soundPlaying));
  button.setAttribute("aria-label", `${state.soundPlaying ? "Pause" : "Play"} ${state.site.soundLabel}`);
}

function initializeSound() {
  siteAudio = new Audio(new URL(state.site.soundPath, document.baseURI));
  siteAudio.loop = true;
  siteAudio.preload = "metadata";
  siteAudio.addEventListener("play", () => {
    state.soundPlaying = true;
    syncSoundControl();
  });
  siteAudio.addEventListener("pause", () => {
    state.soundPlaying = false;
    syncSoundControl();
  });
  siteAudio.addEventListener("error", () => {
    state.soundPlaying = false;
    syncSoundControl();
    showToast("Sound could not be loaded.");
  });
}

function bindEvents() {
  document.querySelectorAll("[data-toggle-vessel]").forEach((button) => button.addEventListener("click", () => {
    const vesselId = button.dataset.toggleVessel;
    state.expanded.has(vesselId) ? state.expanded.delete(vesselId) : state.expanded.add(vesselId);
    render();
    document.querySelector(`[data-toggle-vessel="${vesselId}"]`)?.focus();
  }));

  document.querySelectorAll("[data-filter]").forEach((button) => button.addEventListener("click", () => {
    state.filter = button.dataset.filter;
    render();
  }));

  document.querySelector("[data-sound-toggle]")?.addEventListener("click", async () => {
    if (!siteAudio) return;
    if (!siteAudio.paused) {
      siteAudio.pause();
      return;
    }
    try {
      await siteAudio.play();
    } catch (error) {
      showToast("Your browser blocked sound playback. Try again.");
      console.error(error);
    }
  });

  document.querySelectorAll("[data-play]").forEach((button) => button.addEventListener("click", () => loadPlayer(button.dataset.play)));

  document.querySelectorAll("[data-deck]").forEach((button) => button.addEventListener("click", () => {
    const match = findStream(button.dataset.deck);
    if (!match || state.deck.length >= 4) {
      showToast("The watch deck holds up to four feeds.");
      return;
    }
    state.deck.push(match);
    render();
    showToast(`${match.vessel.shortName} added to the watch deck.`);
  }));

  document.querySelectorAll("[data-remove-deck]").forEach((button) => button.addEventListener("click", () => {
    state.deck = state.deck.filter(({ stream }) => stream.id !== button.dataset.removeDeck);
    render();
  }));

  document.querySelector(".close-deck")?.addEventListener("click", () => {
    state.deck = [];
    render();
  });
}

function expandDiscoveredBroadcasts(registry) {
  return {
    ...registry,
    vessels: registry.vessels.map((vessel) => ({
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
    }))
  };
}

async function init() {
  try {
    const [registryResponse, siteResponse] = await Promise.all([
      fetch(new URL("../data/vessels.json", import.meta.url)),
      fetch(new URL("../data/site.json", import.meta.url))
    ]);
    if (!registryResponse.ok) throw new Error(`Directory request failed with ${registryResponse.status}`);
    if (!siteResponse.ok) throw new Error(`Site configuration request failed with ${siteResponse.status}`);
    const data = expandDiscoveredBroadcasts(await registryResponse.json());
    state.site = await siteResponse.json();
    initializeSound();
    state.vessels = data.vessels;
    state.verifiedAt = data.verifiedAt;
    document.title = state.site.title;
    document.querySelector('meta[name="description"]')?.setAttribute("content", state.site.description);
    render();
  } catch (error) {
    root.innerHTML = `<main class="fatal-state"><h1>Directory unavailable</h1><p>The site data files could not be loaded.</p><button type="button" onclick="location.reload()">Retry</button></main>`;
    console.error(error);
  }
}

init();
