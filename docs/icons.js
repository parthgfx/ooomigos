// Ooomigos original line drawings. 48×48 viewBox, stroke only.
window.OOO_ICONS = {
  moon: '<circle cx="24" cy="24" r="13"/><circle cx="20" cy="20" r="2.5"/><circle cx="28" cy="27" r="3.5"/><circle cx="19" cy="30" r="1.5"/><path d="M40 8l1 2.5 2.5 1-2.5 1-1 2.5-1-2.5-2.5-1 2.5-1z"/><path d="M8 38l.7 1.6 1.6.7-1.6.7-.7 1.6-.7-1.6-1.6-.7 1.6-.7z"/>',
  boat: '<path d="M5 27c3 6 7 8 13 8h14c4 0 7-3 9-8z"/><path d="M5 27c-1-3 0-6 3-7"/><path d="M13 27v-7h15v7"/><path d="M13 20c4-3 11-3 15 0"/><path d="M38 27l7-5"/><path d="M3 41c4-2 6 2 10 0s6 2 10 0 6 2 10 0 6 2 10 0"/>',
  train: '<path d="M15 7h18a5 5 0 0 1 5 5v19a5 5 0 0 1-5 5H15a5 5 0 0 1-5-5V12a5 5 0 0 1 5-5z"/><path d="M14 13h20v9H14z"/><circle cx="17" cy="29" r="2"/><circle cx="31" cy="29" r="2"/><path d="M15 36l-5 7M33 36l5 7M12 40h24"/><path d="M21 4h6"/>',
  stamp: '<circle cx="24" cy="24" r="17"/><circle cx="24" cy="24" r="12" stroke-dasharray="2 3"/><path d="M17 22h14M18 27h12"/><path d="M24 13l1 2 2 .4-1.5 1.4.4 2-1.9-1-1.9 1 .4-2L21 15.4l2-.4z"/>',
  flower: '<g><path d="M24 24c-4-5-4-13 1-16 4 3 3 11-1 16z"/></g><g transform="rotate(72 24 24)"><path d="M24 24c-4-5-4-13 1-16 4 3 3 11-1 16z"/></g><g transform="rotate(144 24 24)"><path d="M24 24c-4-5-4-13 1-16 4 3 3 11-1 16z"/></g><g transform="rotate(216 24 24)"><path d="M24 24c-4-5-4-13 1-16 4 3 3 11-1 16z"/></g><g transform="rotate(288 24 24)"><path d="M24 24c-4-5-4-13 1-16 4 3 3 11-1 16z"/></g><circle cx="24" cy="24" r="2.5"/>',
  lantern: '<path d="M15 9h18l-3 23H18z"/><path d="M17 16h14M16.5 23h15"/><path d="M18 32h12"/><path d="M24 36c-2.5 2.5-2.5 5 0 6.5 2.5-1.5 2.5-4 0-6.5z"/><path d="M8 12l2 1M40 12l-2 1M7 22h2M41 22h-2"/>',
  pack: '<path d="M13 18a11 11 0 0 1 22 0v22a3 3 0 0 1-3 3H16a3 3 0 0 1-3-3z"/><path d="M18 29h12v9H18z"/><path d="M19 12c0-6 10-6 10 0"/><path d="M13 24h22"/>',
  palm: '<path d="M25 44c-1-9 1-17-2-26"/><path d="M23 18c-6-4-13-3-16 2"/><path d="M23 18c-4-6-2-12 3-14"/><path d="M23 18c6-4 13-2 16 3"/><path d="M23 18c2-6 9-8 13-5"/><path d="M23 18c-2 6-9 8-13 7"/><path d="M15 44h20"/>',
  ticket: '<path d="M6 15h36v6a3 3 0 0 0 0 6v6H6v-6a3 3 0 0 0 0-6z"/><path d="M31 15v18" stroke-dasharray="2 2.5"/><path d="M11 21h14M11 27h9"/>',
  compass: '<circle cx="24" cy="24" r="17"/><path d="M24 11l4 13-4 13-4-13z"/><circle cx="24" cy="24" r="1.5"/><path d="M24 4v3M24 41v3M4 24h3M41 24h3"/>',
  smile: '<circle cx="24" cy="24" r="17"/><path d="M17 20v2M31 20v2"/><path d="M16 28c4 5 12 5 16 0"/>',
  plane: '<path d="M6 26l36-14-9 26-8-9-6 6v-9z"/><path d="M25 29l17-17"/>',
};

window.oooIcon = (name, cls = "") =>
  `<svg class="ic ${cls}" viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${window.OOO_ICONS[name]}</svg>`;
