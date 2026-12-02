// Ooomigos homepage: tile strip, notebook rings, draggable notes.
const icon = window.oooIcon;
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;

// Endless strip: one set of tiles, duplicated so the loop is seamless.
const ORDER = ["moon", "boat", "train", "flower", "lantern", "stamp", "palm", "ticket", "compass", "pack", "plane", "smile"];
const strip = document.getElementById("strip");
const set = ORDER.map((n, i) => `<div class="tile${i % 4 === 3 ? " diamond" : ""}">${icon(n)}</div>`).join("");
strip.innerHTML = set + set;

// Icons inside cards
document.querySelectorAll("[data-icon]").forEach((el) => { el.innerHTML = icon(el.dataset.icon); });
document.getElementById("navSmile").innerHTML = icon("smile");

// Notebook rings
document.querySelectorAll(".rings").forEach((r) => { r.innerHTML = '<span class="ring"></span>'.repeat(9); });

// Drag any note around the desk. Taps on links and form fields still work.
document.querySelectorAll(".drag").forEach((el) => {
  let sx = 0, sy = 0, ox = 0, oy = 0, moved = false, id = null;
  const base = getComputedStyle(el).transform === "none" ? "" : getComputedStyle(el).transform;
  el.addEventListener("pointerdown", (e) => {
    if (e.button !== 0 || e.target.closest("input, button, textarea, select")) return;
    if (e.pointerType === "touch") return; // on phones, let the page scroll
    id = e.pointerId; sx = e.clientX - ox; sy = e.clientY - oy; moved = false;
    el.setPointerCapture(id); el.classList.add("dragging");
  });
  el.addEventListener("pointermove", (e) => {
    if (e.pointerId !== id) return;
    ox = e.clientX - sx; oy = e.clientY - sy;
    if (Math.abs(ox) + Math.abs(oy) > 4) moved = true;
    el.style.transform = `translate(${ox}px, ${oy}px) ${base}`;
  });
  const end = (e) => { if (e.pointerId !== id) return; id = null; el.classList.remove("dragging"); };
  el.addEventListener("pointerup", end); el.addEventListener("pointercancel", end);
  // a drag shouldn't count as a click on a linked note
  el.addEventListener("click", (e) => { if (moved) { e.preventDefault(); moved = false; } }, true);
});

// Slow the strip down while the reader hovers it
const track = strip;
strip.parentElement.addEventListener("pointerenter", () => { track.style.animationPlayState = "paused"; });
strip.parentElement.addEventListener("pointerleave", () => { track.style.animationPlayState = "running"; });

// Waitlist (demo only)
document.getElementById("wl").addEventListener("submit", (e) => {
  e.preventDefault();
  document.getElementById("wlOk").hidden = false;
});
