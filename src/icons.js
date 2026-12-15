export function icon(name, label = "") {
  const paths = {
    waves: '<path d="M2 7c2.4-2.6 4.8 2.6 7.2 0S14 9.6 16.4 7M2 12c2.4-2.6 4.8 2.6 7.2 0s4.8 2.6 7.2 0"/>',
    search: '<circle cx="8" cy="8" r="5"/><path d="m12 12 4 4"/>',
    close: '<path d="m4 4 12 12M16 4 4 16"/>',
    chevron: '<path d="m5 7 5 5 5-5"/>',
    play: '<path d="m7 5 8 5-8 5Z"/>',
    grid: '<rect x="3" y="3" width="5" height="5" rx="1"/><rect x="12" y="3" width="5" height="5" rx="1"/><rect x="3" y="12" width="5" height="5" rx="1"/><rect x="12" y="12" width="5" height="5" rx="1"/>',
    external: '<path d="M11 4h5v5M16 4l-7 7"/><path d="M14 11v5H4V6h5"/>',
    verify: '<path d="m4 10 4 4 8-9"/>',
    calendar: '<rect x="3" y="5" width="14" height="12" rx="2"/><path d="M6 3v4M14 3v4M3 9h14"/>',
    ship: '<path d="M3 11h14l-3 5H6Z"/><path d="M7 11V5h6v6M9 5V3h3v2"/>',
    info: '<circle cx="10" cy="10" r="7"/><path d="M10 9v5M10 6.5v.1"/>'
  };
  return `<svg class="icon icon-${name}" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" ${label ? `role="img" aria-label="${label}"` : "aria-hidden=\"true\""}>${paths[name] || ""}</svg>`;
}
