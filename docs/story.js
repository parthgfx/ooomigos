// Ooomigos · "Someday" scroll story
if ("scrollRestoration" in history) history.scrollRestoration = "manual";
const $ = (id) => document.getElementById(id);
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;

const START_AGE = 24, RETIRE_AGE = 60;
const REWIND_AT = 0.72; // scroll can't pass this point until you rewind
const CHAPTERS = [0, 0.12, 0.30, 0.48, 0.66, 1];

let xp = 0, rewound = false, rewindH = 0, entered = false;
const awarded = new Set();

// ---------- toast + xp ----------
let tT;
function toast(msg) {
  const t = $("toast"); t.textContent = msg; t.classList.add("show");
  clearTimeout(tT); tT = setTimeout(() => t.classList.remove("show"), 2400);
}
function gain(n, msg, key) {
  if (key) { if (awarded.has(key)) return; awarded.add(key); }
  xp += n; $("xpN").textContent = xp;
  const el = $("xp"); el.classList.remove("bump"); void el.offsetWidth; el.classList.add("bump");
  toast(`+${n} XP · ${msg}`);
}

// ---------- press-and-hold control ----------
function holdable(btn, ms, onProgress, onDone) {
  const arc = btn.querySelector(".arc"), LEN = 339.3;
  let raf = null, t0 = 0, h = 0, done = false;
  const paint = () => { arc.style.strokeDashoffset = LEN * (1 - h); onProgress && onProgress(h); };
  const tick = (now) => {
    h = clamp((now - t0) / ms);
    paint();
    if (h >= 1) { done = true; btn.classList.remove("pressing"); onDone(); return; }
    raf = requestAnimationFrame(tick);
  };
  const start = (e) => {
    if (done) return;
    e && e.preventDefault();
    btn.classList.add("pressing");
    t0 = performance.now() - h * ms;
    cancelAnimationFrame(raf); raf = requestAnimationFrame(tick);
  };
  const stop = () => {
    if (done) return;
    btn.classList.remove("pressing");
    cancelAnimationFrame(raf);
    const from = h, s = performance.now();
    const back = (now) => { h = from * (1 - clamp((now - s) / 300)); paint(); if (h > 0) raf = requestAnimationFrame(back); };
    raf = requestAnimationFrame(back);
  };
  btn.addEventListener("pointerdown", start);
  ["pointerup", "pointerleave", "pointercancel"].forEach((ev) => btn.addEventListener(ev, stop));
  btn.addEventListener("contextmenu", (e) => e.preventDefault());
  btn.addEventListener("keydown", (e) => { if ((e.key === " " || e.key === "Enter") && !e.repeat) start(e); });
  btn.addEventListener("keyup", (e) => { if (e.key === " " || e.key === "Enter") stop(); });
  return { start, stop, isDone: () => done };
}

// Gate
function enter(how) {
  if (entered) return;
  entered = true;
  $("gate").classList.add("gone");
  document.body.classList.remove("locked");
  gain(10, how, "gate");
}
const gateHold = holdable($("clockOut"), 1400, null, () => enter("Clocked out"));
$("clockOut").focus({ preventScroll: true });
addEventListener("keydown", (e) => { if (!entered && e.key === " " && document.activeElement !== $("clockOut")) { $("clockOut").focus(); gateHold.start(e); } });
addEventListener("keyup", (e) => { if (!entered && e.key === " ") gateHold.stop(); });

// Rewind
holdable($("rewind"), 2200, (h) => { rewindH = h; render(); }, () => {
  rewound = true; rewindH = 1;
  $("rewindHint").textContent = "39 years back. Welcome to now.";
  gain(50, "Rewound to now", "rewind");
  const y = scrollYFor(0.83);
  scrollTo({ top: y, behavior: reduced ? "auto" : "smooth" });
});

// ---------- build year grid + chapter bars ----------
const LEAVE = [12, 13, 54, 55, 56, 97, 98, 131, 160, 161, 162, 163, 205, 240, 288, 300, 301, 355];
const CANCELLED = new Set([54, 55, 56, 160, 161, 162, 163, 240, 288, 300, 301, 355]);
const year = $("year");
for (let d = 0; d < 365; d++) {
  const i = document.createElement("i");
  if (LEAVE.includes(d)) i.dataset.leave = "1";
  year.appendChild(i);
}
const yearCells = [...year.children];
CHAPTERS.slice(0, -1).forEach(() => { const s = document.createElement("div"); s.className = "seg"; s.innerHTML = "<i></i>"; $("segs").appendChild(s); });
const segFills = [...document.querySelectorAll(".seg i")];

// ---------- chips ----------
const WORK = ["Q3 targets", "Appraisal cycle", "EMI · due on the 5th", "Slack (47)", "Leave: rejected", "Quick call?", "Promotion: next year", "OOO — cancelled", "Deadline moved up", "Town hall, 4 pm", "Can you cover for me?", "Year-end freeze"];
const PLACES = ["Koh Phangan", "Bangkok · Talat Noi", "Koh Mook", "Emerald Cave", "Koh Libong", "Full moon · 22 Mar", "Koh Kradan", "Bottle Beach"];
const chips = [];
function makeChips(list, kind) {
  list.forEach((txt, i) => {
    const el = document.createElement("span");
    el.className = "chip" + (kind === "place" ? " place" : "");
    el.textContent = txt;
    $("chips").appendChild(el);
    chips.push({ el, kind, i, n: list.length, a: (i / list.length) * Math.PI * 2 + (kind === "place" ? 0.3 : 0), r: 0.86 + (i % 2) * 0.12, sp: 0.045 });
  });
}
makeChips(WORK, "work"); makeChips(PLACES, "place");

// ---------- colour story ----------
const hex = (h) => [1, 3, 5].map((k) => parseInt(h.slice(k, k + 2), 16));
const mix = (a, b, t) => { const A = hex(a), B = hex(b); return `rgb(${A.map((v, k) => Math.round(lerp(v, B[k], t))).join(",")})`; };
//          p     bg         ink        soft       accent
const STOPS = [
  [0.00, "#edf0f3", "#1a2230", "#5c6676", "#e8613c"],
  [0.30, "#e3e6eb", "#1a2230", "#5c6676", "#e8613c"],
  [0.46, "#d9dce1", "#1a2230", "#5c6676", "#c9573a"],
  [0.56, "#e7dcc5", "#3b2f22", "#7a6a55", "#a8643f"],
  [0.72, "#d3c7b0", "#3b2f22", "#7a6a55", "#a8643f"],
];
const NIGHT = ["#131536", "#eceaf6", "#a3a5cc", "#f4e6b8"];
function palette(p) {
  let i = STOPS.findIndex((s) => s[0] > p);
  let c;
  if (i === -1) c = STOPS[STOPS.length - 1].slice(1).map((x) => x);
  else if (i === 0) c = STOPS[0].slice(1);
  else {
    const a = STOPS[i - 1], b = STOPS[i], t = (p - a[0]) / (b[0] - a[0]);
    c = [1, 2, 3, 4].map((k) => mix(a[k], b[k], t));
  }
  // After (or during) the rewind, everything past the rewind scene floods to night.
  const n = p >= 0.66 ? (rewound ? 1 : rewindH) : 0;
  if (n > 0) c = c.map((v, k) => mix(toHex(v), NIGHT[k], n));
  return c;
}
function toHex(v) {
  if (v[0] === "#") return v;
  const m = v.match(/\d+/g).map(Number);
  return "#" + m.map((x) => x.toString(16).padStart(2, "0")).join("");
}

// ---------- scroll ----------
const scenes = [...document.querySelectorAll(".scene")].map((el) => ({ el, from: +el.dataset.from, to: +el.dataset.to }));
const maxScroll = () => document.documentElement.scrollHeight - innerHeight;
const scrollYFor = (p) => p * maxScroll();
let P = 0, T = 0;

addEventListener("scroll", () => {
  if (!rewound && scrollY > scrollYFor(REWIND_AT)) {
    scrollTo(0, scrollYFor(REWIND_AT));
    const h = $("rewindHint"); h.classList.remove("nudge"); void h.offsetWidth; h.classList.add("nudge");
  }
  T = clamp(scrollY / maxScroll());
}, { passive: true });
addEventListener("resize", render);

function ageAt(p) {
  if (p >= 0.66 && (rewound || rewindH > 0)) {
    if (rewound) return "NOW";
    return "AGE " + Math.round(lerp(RETIRE_AGE, START_AGE, rewindH));
  }
  if (p < 0.12) return "AGE " + START_AGE;
  if (p < 0.30) return "AGE " + Math.round(lerp(24, 29, (p - 0.12) / 0.18));
  if (p < 0.48) return "AGE " + Math.round(lerp(29, 41, (p - 0.30) / 0.18));
  if (p < 0.60) return "AGE " + Math.round(lerp(41, RETIRE_AGE, (p - 0.48) / 0.12));
  return "AGE " + RETIRE_AGE;
}

function render() {
  const p = P;
  const [bg, ink, soft, accent] = palette(p);
  const r = document.documentElement.style;
  r.setProperty("--bg", bg); r.setProperty("--ink", ink); r.setProperty("--soft", soft); r.setProperty("--accent", accent);
  const night = p >= 0.66 && (rewound || rewindH > 0.5);
  r.setProperty("--chip", night ? "rgba(255,255,255,.04)" : "rgba(255,255,255,.7)");
  document.body.style.backgroundColor = bg;

  $("age").textContent = ageAt(p);

  // chapter bars
  segFills.forEach((f, i) => { f.style.width = clamp((p - CHAPTERS[i]) / (CHAPTERS[i + 1] - CHAPTERS[i])) * 100 + "%"; });

  // scenes: fade in over first 15%, out over last 15% (first scene starts visible, last stays)
  scenes.forEach((s, idx) => {
    const t = (p - s.from) / (s.to - s.from);
    let o = 0;
    if (t >= -0.05 && t <= 1.05) {
      const inT = idx === 0 ? 1 : clamp(t / 0.15);
      const outT = idx === scenes.length - 1 ? 1 : clamp((1 - t) / 0.15);
      o = Math.min(inT, outT);
    }
    s.el.style.opacity = o;
    s.el.style.transform = `translateY(${(1 - o) * (t < 0.5 ? 24 : -24)}px)`;
    s.el.classList.toggle("on", o > 0.01);
    s.el.classList.toggle("live", o > 0.6);
    s.t = clamp(t);
  });

  // later cycle
  const cyc = [...$("cycle").children];
  const ci = Math.min(cyc.length - 1, Math.floor(scenes[1].t * cyc.length * 1.05));
  cyc.forEach((li, i) => li.classList.toggle("on", i === ci));

  // year grid: leave days light up, then lapse one by one
  const yt = scenes[2].t;
  let cancelled = 0;
  const cancelCount = Math.round(clamp((yt - 0.35) / 0.5) * CANCELLED.size);
  let k = 0;
  yearCells.forEach((c, d) => {
    if (!c.dataset.leave) return;
    const isCancel = CANCELLED.has(d) && k++ < cancelCount;
    if (isCancel) cancelled++;
    c.className = yt > 0.1 ? (isCancel ? "gone" : "leave") : "";
  });
  $("lvA").textContent = LEAVE.length;
  $("lvT").textContent = LEAVE.length - cancelled;
  $("lvL").textContent = cancelled;

  // someday list
  const st = scenes[3].t;
  [...$("someday").children].forEach((li, i) => {
    li.classList.toggle("seen", st > 0.12 + i * 0.12);
    li.classList.toggle("struck", st > 0.2 + i * 0.13);
  });

  // xp for chapters
  if (!entered) return;
  if (p > 0.13) gain(10, "Chapter: Later", "c1");
  if (p > 0.31) gain(10, "Chapter: The job", "c2");
  if (p > 0.49) gain(10, "Chapter: Someday", "c3");
  if (p > 0.93) gain(20, "You made it to now", "c5");
}

// chips animate on their own clock, positioned by scroll
function chipLoop(now) {
  const W = innerWidth, H = innerHeight, p = P;
  const narrow = W < 640;
  chips.forEach((c) => {
    let o = 0, fall = 0;
    if (c.kind === "work") {
      const appear = 0.12 + (c.i / c.n) * 0.34;
      o = clamp((p - appear) / 0.03);
      const drop = clamp((p - 0.50 - c.i * 0.006) / 0.08);
      fall = drop * H * 0.9;
      o *= 1 - drop;
    } else {
      const shown = rewound ? clamp((p - 0.78 - c.i * 0.01) / 0.04) : 0;
      o = shown * (1 - clamp((p - 0.9) / 0.04));
    }
    if (narrow) o *= 0.6;
    if (o <= 0.001) { if (c.el.style.opacity !== "0") c.el.style.opacity = 0; return; }
    const a = c.a + (reduced ? 0 : (now / 1000) * c.sp * (c.kind === "work" ? 1 : -1));
    const rx = W * 0.40 * c.r, ry = H * 0.36 * c.r;
    const x = W / 2 + Math.cos(a) * rx - c.el.offsetWidth / 2;
    const y = H / 2 + Math.sin(a) * ry - c.el.offsetHeight / 2 + fall;
    c.el.style.opacity = o;
    const spin = reduced ? 0 : Math.sin(now / 1000 * 0.9 + c.i * 1.7) * 55;
    const tilt = reduced ? 0 : Math.cos(now / 1000 * 0.6 + c.i) * 14;
    c.el.style.transform = `translate(${x}px, ${y}px) rotateY(${spin}deg) rotateX(${tilt}deg) rotate(${fall ? fall / 30 : 0}deg)`;
  });
  requestAnimationFrame(chipLoop);
}
requestAnimationFrame(chipLoop);

// waitlist (demo only)
$("wl").addEventListener("submit", (e) => {
  e.preventDefault();
  $("wlOk").hidden = false;
  gain(20, "On the list", "wl");
});

// seats from the trip page, if this browser has claimed one
try {
  const s = JSON.parse(localStorage.getItem("ooomigos-th0327"));
  if (s && s.seat !== null && s.seat !== undefined) $("dockSeats").textContent = "11/18";
} catch (e) {}

// smooth the scroll so scenes glide instead of jump
function frame() {
  const d = T - P;
  if (Math.abs(d) > 0.00005) { P += reduced ? d : d * 0.09; render(); }
  requestAnimationFrame(frame);
}
scrollTo(0, 0);
render();
requestAnimationFrame(frame);

// ---------- night moon glow ----------
const glowSync = () => { $("moonglow").classList.toggle("on", P >= 0.7 && P < 0.9 && rewound); requestAnimationFrame(glowSync); };
requestAnimationFrame(glowSync);

// ---------- water caustics (WebGL, original shader) ----------
(function water() {
  const cv = $("water");
  const gl = cv.getContext("webgl", { antialias: false, premultipliedAlpha: false });
  if (!gl) return;
  const vs = `attribute vec2 a; void main(){ gl_Position = vec4(a,0.,1.); }`;
  const fs = `precision mediump float;
  uniform vec2 r; uniform float t; uniform vec3 bg; uniform vec3 hi; uniform vec3 tint; uniform float k;
  void main(){
    vec2 uv = gl_FragCoord.xy / r.y;
    vec2 p = uv * 7.0;
    for (int i = 1; i <= 5; i++) {
      float fi = float(i);
      p += 0.55 / fi * vec2(sin(fi * p.y + t * 0.55 + 0.4 * fi), cos(fi * p.x - t * 0.45 + 0.8 * fi));
    }
    float l = abs(sin(p.x) * sin(p.y));
    float web = pow(1.0 - smoothstep(0.0, 0.16, l), 3.0);
    float l2 = abs(sin(p.x * 1.9 + 1.3) * sin(p.y * 1.7 - 0.6));
    web = max(web, 0.55 * pow(1.0 - smoothstep(0.0, 0.1, l2), 3.0));
    float shade = 0.5 + 0.5 * sin(p.x * 0.5 + p.y * 0.3);
    vec2 q = gl_FragCoord.xy / r - 0.5;
    float vig = 1.0 - dot(q, q) * 0.45;
    vec3 wbg = mix(bg, tint, k);
    vec3 base = mix(wbg * 0.96, wbg * 1.03, shade);
    vec3 col = mix(base, hi, web * (0.08 + 0.3 * k)) * vig;
    gl_FragColor = vec4(col, 1.0);
  }`;
  const sh = (type, src) => { const o = gl.createShader(type); gl.shaderSource(o, src); gl.compileShader(o); return o; };
  const pr = gl.createProgram();
  gl.attachShader(pr, sh(gl.VERTEX_SHADER, vs)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, fs));
  gl.linkProgram(pr);
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return;
  gl.useProgram(pr);
  const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(pr, "a"); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const U = (n) => gl.getUniformLocation(pr, n);
  const uR = U("r"), uT = U("t"), uBg = U("bg"), uHi = U("hi"), uK = U("k"), uTint = U("tint");
  const SCALE = 0.5; // render at half resolution: it's a soft background
  const size = () => { cv.width = Math.round(innerWidth * SCALE); cv.height = Math.round(innerHeight * SCALE); gl.viewport(0, 0, cv.width, cv.height); };
  size(); addEventListener("resize", size);
  const rgb = (css) => (css.match(/\d+/g) || [0, 0, 0]).slice(0, 3).map((v) => v / 255);
  const hexRgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
  let k = 1, t = 0, last = performance.now();
  function draw(now) {
    t += reduced ? 0 : (now - last) / 1000; last = now;
    const bg = rgb(getComputedStyle(document.documentElement).getPropertyValue("--bg"));
    const night = P >= 0.66 && (rewound || rewindH > 0.5);
    // how strongly the caustics show in each chapter
    let target = !entered ? 0.7 : P < 0.12 ? 0.35 : P < 0.48 ? 0.1 : P < 0.66 ? 0.1 : night ? (P > 0.9 ? 0.15 : 0.3) : 0.06;
    k += (target - k) * 0.04;
    gl.uniform2f(uR, cv.width, cv.height); gl.uniform1f(uT, t);
    gl.uniform3f(uBg, bg[0], bg[1], bg[2]);
    const hi = night ? hexRgb("#c9d4ff") : [1, 1, 1];
    gl.uniform3f(uHi, hi[0], hi[1], hi[2]); gl.uniform1f(uK, k);
    const tint = night ? hexRgb("#2a3180") : P >= 0.5 ? hexRgb("#b9a27a") : hexRgb("#6fa3a0");
    gl.uniform3f(uTint, tint[0], tint[1], tint[2]);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
    requestAnimationFrame(draw);
  }
  requestAnimationFrame(draw);
})();

// ---------- falling petals (frangipani) ----------
(function petals() {
  const cv = $("petals"), ctx = cv.getContext("2d");
  let W, H, dpr;
  const size = () => { dpr = Math.min(2, devicePixelRatio || 1); W = innerWidth; H = innerHeight; cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); };
  size(); addEventListener("resize", size);
  const N = innerWidth < 640 ? 22 : 40;
  const ps = Array.from({ length: N }, () => spawn(true));
  function spawn(anywhere) {
    return { x: Math.random() * innerWidth, y: anywhere ? Math.random() * innerHeight : -20, s: 6 + Math.random() * 9, vy: 18 + Math.random() * 30, vx: -10 + Math.random() * 20, a: Math.random() * 6.28, va: -1 + Math.random() * 2, f: Math.random() * 6.28 };
  }
  let amt = 0, last = performance.now();
  function draw(now) {
    const dt = Math.min(0.05, (now - last) / 1000); last = now;
    // petals fall while time passes (age 41→60), and on the night of the rewind
    const night = P >= 0.66 && rewound;
    const target = reduced ? 0 : (P > 0.5 && P < 0.66) ? 0.7 : night ? (P > 0.9 ? 0.3 : 1) : 0;
    amt += (target - amt) * 0.03;
    ctx.clearRect(0, 0, W, H);
    if (amt > 0.01) {
      ps.forEach((p, i) => {
        if (i / ps.length > amt) return;
        p.f += dt * 2; p.a += p.va * dt;
        p.y += p.vy * dt; p.x += (p.vx + Math.sin(p.f) * 18) * dt;
        if (p.y > H + 20 || p.x < -30 || p.x > W + 30) Object.assign(p, spawn(false));
        ctx.save();
        ctx.translate(p.x, p.y); ctx.rotate(p.a); ctx.scale(Math.cos(p.f) * 0.6 + 0.4, 1);
        ctx.globalAlpha = 0.85 * amt;
        const g = ctx.createRadialGradient(0, p.s * 0.6, 0, 0, 0, p.s);
        g.addColorStop(0, night ? "#ffe7a3" : "#f3c9a8");
        g.addColorStop(1, night ? "#fff8ec" : "#f7e8de");
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.ellipse(0, 0, p.s * 0.55, p.s, 0, 0, Math.PI * 2); ctx.fill();
        ctx.restore();
      });
    }
    requestAnimationFrame(draw);
  }
  requestAnimationFrame(draw);
})();

// ---------- gesture gate: draw a full moon ----------
(function drawGate() {
  const cv = $("trace"), ctx = cv.getContext("2d"), arc = $("gArc"), LEN = 628.3;
  let W, H, dpr, pts = [], drawing = false, sweep = 0, lastAng = null, radSum = 0, n = 0;
  const size = () => { dpr = Math.min(2, devicePixelRatio || 1); W = innerWidth; H = innerHeight; cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); };
  size(); addEventListener("resize", size);
  const center = () => { const r = document.querySelector(".guide").getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; };
  const setArc = (f) => { arc.style.strokeDashoffset = LEN * (1 - clamp(f)); };
  cv.addEventListener("pointerdown", (e) => {
    drawing = true; pts = []; sweep = 0; lastAng = null; radSum = 0; n = 0;
    cv.setPointerCapture(e.pointerId); add(e);
  });
  cv.addEventListener("pointermove", (e) => { if (drawing) add(e); });
  const end = () => {
    if (!drawing) return; drawing = false;
    if (!entered) { const from = Math.abs(sweep) / (Math.PI * 2); const s = performance.now();
      const back = (now) => { const f = from * (1 - clamp((now - s) / 400)); setArc(f); if (f > 0) requestAnimationFrame(back); };
      requestAnimationFrame(back); }
  };
  cv.addEventListener("pointerup", end); cv.addEventListener("pointercancel", end);
  function add(e) {
    pts.push({ x: e.clientX, y: e.clientY, t: performance.now() });
    const [cx, cy] = center();
    const dx = e.clientX - cx, dy = e.clientY - cy, rad = Math.hypot(dx, dy);
    if (rad < 30) return;
    const ang = Math.atan2(dy, dx);
    if (lastAng !== null) { let d = ang - lastAng; if (d > Math.PI) d -= 2 * Math.PI; if (d < -Math.PI) d += 2 * Math.PI; sweep += d; }
    lastAng = ang; radSum += rad; n++;
    const f = Math.abs(sweep) / (Math.PI * 2);
    setArc(f);
    if (f >= 0.92 && radSum / n > 50) { setArc(1); setTimeout(() => enter("Full moon drawn"), 250); }
  }
  function draw() {
    ctx.clearRect(0, 0, W, H);
    const now = performance.now();
    pts = pts.filter((p) => now - p.t < 900);
    if (pts.length > 1) {
      ctx.lineCap = "round"; ctx.lineJoin = "round";
      for (let i = 1; i < pts.length; i++) {
        const a = 1 - (now - pts[i].t) / 900;
        ctx.strokeStyle = `rgba(255,255,255,${a})`;
        ctx.shadowColor = "rgba(255,255,255,.9)"; ctx.shadowBlur = 14;
        ctx.lineWidth = 3 + a * 5;
        ctx.beginPath(); ctx.moveTo(pts[i - 1].x, pts[i - 1].y); ctx.lineTo(pts[i].x, pts[i].y); ctx.stroke();
      }
    }
    if (!entered || pts.length) requestAnimationFrame(draw);
  }
  requestAnimationFrame(draw);
})();
