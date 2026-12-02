// Ooomigos · Thailand by Moonlight prototype
const TRIP_START = new Date(2027, 2, 18); // 18 Mar 2027
const PARTY = new Date(2027, 2, 22, 22);  // Full Moon Party night
const LOBBY_CLOSES = new Date(2027, 1, 15);
const NIGHTS = 11;

const LEVELS = [
  { at: 0, name: "Tourist" },
  { at: 50, name: "Traveller" },
  { at: 120, name: "Wanderer" },
  { at: 180, name: "Ooomigo" },
];

// lock: which quest reveals it
const DAYS = [
  { place: "Bangkok", text: "Land, check in, and an evening street-food walk through Yaowarat. Meet the crew." },
  { teaser: "Bangkok, off the map", secret: "Talat Noi and a canal-side morning", lock: "deposit",
    clue: "An old riverside quarter where engine-part shops and 200-year-old shophouses share the same lane." },
  { place: "Koh Phangan", text: "Fly to Samui, speedboat across. Check in near Haad Rin." },
  { teaser: "North coast", secret: "Bottle Beach, by longtail only", lock: "quiz",
    clue: "No road reaches it. Thirty minutes by longtail boat from the north coast." },
  { place: "Haad Rin · Full Moon Party", party: true, text: "Buddy pairs, glow paint, and fixed check-ins at 01:30 and 04:00 at the same spot." },
  { place: "Recovery day", text: "Nothing is scheduled, on purpose. Hammocks, coconuts, sleep." },
  { teaser: "The Gulf", secret: "Ang Thong Marine Park by sea kayak", lock: "seat",
    clue: "A day out to an archipelago of limestone islands, with a lagoon you climb up to see." },
  { teaser: "Across to the Andaman side", secret: "Koh Mook and the Emerald Cave", lock: "seat",
    clue: "Swim through a pitch-dark sea cave at low tide. A hidden beach waits on the other side." },
  { teaser: "Andaman, very quiet", secret: "Koh Kradan", lock: "deposit",
    clue: "Some of the clearest water on this coast, and almost no roads." },
  { teaser: "Andaman, seagrass", secret: "Koh Libong, dugong country", lock: "deposit",
    clue: "Home to Thailand's largest dugong population, feeding in the seagrass off the island." },
  { place: "Home", text: "Fly out of Trang via Bangkok. Passport stamped." },
];

const LOCK_LABEL = { quiz: "quest 1", seat: "quest 2", deposit: "quest 3" };

// Sample lobby: 18 seats, null = free
const CREW = [
  ["AK", "Aditi", "Bengaluru", "product designer", ["sunrise person", "will swim anywhere"]],
  ["RM", "Rohan", "Mumbai", "analyst", ["night owl", "foodie"]],
  null,
  ["SN", "Sana", "Delhi", "architect", ["photo nerd"]],
  ["KV", "Karthik", "Chennai", "engineer", ["will swim anywhere"]],
  ["MI", "Meher", "Pune", "marketing", ["night owl"]],
  null,
  ["DJ", "Dev", "Hyderabad", "founder", ["foodie", "quiet one"]],
  ["TP", "Tanvi", "Ahmedabad", "doctor", ["sunrise person"]],
  null,
  ["AS", "Arjun", "Gurugram", "consultant", ["night owl", "photo nerd"]],
  ["NB", "Nikita", "Kolkata", "lawyer", ["foodie"]],
  null, null,
  ["VR", "Varun", "Mumbai", "copywriter", ["quiet one"]],
  null, null, null,
];

const QUIZ = [
  { q: "6 am in a new city. You are…", a: [["tide", "Already in the sea"], ["night", "Just getting back to the hostel"], ["slow", "At a bakery, people-watching"]] },
  { q: "The group splits up for an afternoon. You…", a: [["slow", "Wander a market with no plan"], ["tide", "Rent a kayak"], ["night", "Nap, because tonight matters"]] },
  { q: "Pick the photo you'd actually post.", a: [["night", "Blurry, neon, laughing"], ["slow", "An old shopfront in good light"], ["tide", "Underwater, slightly crooked"]] },
];
const CLASSES = {
  tide: { name: "Tide Chaser", line: "You'll be first into the Emerald Cave and last out of the water. The Andaman half of this trip was built for you." },
  night: { name: "Night Shift", line: "Full Moon night is your main event. We'll keep the next day empty so you can enjoy it properly." },
  slow: { name: "Slow Walker", line: "You find the lanes nobody else does. Talat Noi in Bangkok is going to be your favourite morning." },
};

// ---------- state ----------
const KEY = "ooomigos-th0327";
const fresh = () => ({ xp: 0, quiz: null, seat: null, me: null, deposit: false, answers: [] });
let S = fresh();
try { const saved = JSON.parse(localStorage.getItem(KEY)); if (saved) S = { ...fresh(), ...saved }; } catch (e) {}
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };

const $ = (id) => document.getElementById(id);
const unlocked = (lock) => lock === "quiz" ? !!S.quiz : lock === "seat" ? S.seat !== null : lock === "deposit" ? S.deposit : true;
const level = () => [...LEVELS].reverse().find((l) => S.xp >= l.at);

// ---------- moon ----------
const NEW_MOON_REF = Date.UTC(2000, 0, 6, 18, 14);
const SYNODIC = 29.530588853;
const phaseOf = (d) => ((((d - NEW_MOON_REF) / 864e5) % SYNODIC) + SYNODIC) % SYNODIC / SYNODIC;

function moonSVG(p, r = 90, c = 100) {
  const lit = (1 - Math.cos(2 * Math.PI * p)) / 2;
  const rx = Math.abs(Math.cos(2 * Math.PI * p)) * r;
  const waxing = p < 0.5;
  const top = `${c},${c - r}`, bot = `${c},${c + r}`;
  const limb = waxing ? `M${top} A${r},${r} 0 0 1 ${bot}` : `M${top} A${r},${r} 0 0 0 ${bot}`;
  const sweep = waxing ? (lit < 0.5 ? 0 : 1) : (lit < 0.5 ? 1 : 0);
  const term = `A${rx},${r} 0 0 ${sweep} ${top}`;
  return { lit, svg: `<circle cx="${c}" cy="${c}" r="${r}" fill="var(--moon-dark)"/><path d="${limb} ${term} Z" fill="var(--moon)"/>` };
}

function renderMoon() {
  const now = new Date();
  const m = moonSVG(phaseOf(now));
  $("bigMoon").innerHTML = m.svg;
  $("litNow").textContent = Math.round(m.lit * 100) + "%";
  $("nightsLeft").textContent = Math.max(0, Math.ceil((PARTY - now) / 864e5)).toLocaleString("en-IN");

  const strip = $("strip");
  strip.innerHTML = "";
  for (let i = 0; i < NIGHTS; i++) {
    const d = new Date(TRIP_START); d.setDate(d.getDate() + i); d.setHours(22);
    const isParty = d.getDate() === PARTY.getDate();
    const n = document.createElement("div");
    n.className = "night" + (isParty ? " party" : "");
    n.innerHTML = `<svg viewBox="0 0 200 200" aria-hidden="true">${moonSVG(phaseOf(d)).svg}</svg><span>${d.getDate()} Mar</span>${isParty ? "<span>party</span>" : ""}`;
    strip.appendChild(n);
  }
}

// ---------- route log ----------
const justRevealed = new Set();
function renderLog() {
  const log = $("log");
  log.innerHTML = "";
  let known = 0, total = 0;
  DAYS.forEach((d, i) => {
    const date = new Date(TRIP_START); date.setDate(date.getDate() + i);
    const li = document.createElement("li");
    li.className = "day" + (d.party ? " party" : "");
    const head = `<div class="day-n">Day ${i + 1}<b>${date.toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short" })}</b></div>`;
    let body;
    if (d.secret) {
      total++;
      const open = unlocked(d.lock);
      if (open) known++;
      const name = open
        ? `<span class="${justRevealed.has(i) ? "revealed" : ""}">${d.secret}</span>${justRevealed.has(i) ? '<span class="new-tag">NEW</span>' : ""}`
        : `<span class="redact" data-lock="unlocks at ${LOCK_LABEL[d.lock]}" role="img" aria-label="Hidden stop, unlocks at ${LOCK_LABEL[d.lock]}" style="--w:${Math.max(18, d.secret.length)}ch"></span>`;
      body = `<div class="day-body"><p class="mono dim" style="margin-bottom:.2rem">${d.teaser}</p><h3 class="place">${name}</h3><p class="clue">${d.clue}</p></div>`;
    } else {
      body = `<div class="day-body"><h3 class="place">${d.place}</h3><p>${d.text}</p></div>`;
    }
    li.innerHTML = head + body;
    log.appendChild(li);
  });
  $("secretsKnown").textContent = known;
  $("secretsTotal").textContent = total;
  justRevealed.clear();
}

function markReveals(lock) {
  DAYS.forEach((d, i) => { if (d.lock === lock) justRevealed.add(i); });
}

// ---------- quiz ----------
function renderQuiz() {
  const card = $("quizCard");
  if (S.quiz) {
    const c = CLASSES[S.quiz];
    $("quizStep").textContent = "done";
    card.innerHTML = `<div class="result"><p class="mono dim">You're a</p><p class="result-class">${c.name}</p><p>${c.line}</p><p class="mono" style="color:var(--sea)">Bottle Beach is now unlocked in the route log.</p></div>`;
    return;
  }
  const step = S.answers.length;
  const item = QUIZ[step];
  $("quizStep").textContent = `${step + 1} / ${QUIZ.length}`;
  card.innerHTML = `<p class="qq">${item.q}</p><div class="opts">${item.a.map((a, j) =>
    `<button class="opt" type="button" data-v="${a[0]}"><span class="k">${"ABC"[j]}</span>${a[1]}</button>`).join("")}</div>`;
  card.querySelectorAll(".opt").forEach((b) => b.addEventListener("click", () => {
    S.answers.push(b.dataset.v);
    if (S.answers.length === QUIZ.length) {
      const count = {};
      S.answers.forEach((v) => (count[v] = (count[v] || 0) + 1));
      S.quiz = Object.keys(count).sort((a, b) => count[b] - count[a])[0];
      gain(30, "Secret unlocked: Day 4");
      markReveals("quiz");
    }
    save(); renderAll();
  }));
}

// ---------- lobby ----------
let selected = null;
function seatData(i) {
  if (S.seat === i && S.me) return [initials(S.me.name), S.me.name, S.me.city, "that's you", [S.me.vibe]];
  return CREW[i];
}
const initials = (n) => n.trim().split(/\s+/).map((w) => w[0]).join("").slice(0, 2).toUpperCase();

function renderLobby() {
  const seats = $("seats");
  seats.innerHTML = "";
  let taken = 0;
  for (let i = 0; i < 18; i++) {
    const d = seatData(i);
    if (d) taken++;
    const b = document.createElement("button");
    b.type = "button";
    b.className = "seat " + (S.seat === i ? "you" : d ? "taken" : "free") + (selected === i ? " sel" : "");
    b.textContent = d ? d[0] : String(i + 1).padStart(2, "0");
    b.setAttribute("aria-label", d ? `Seat ${i + 1}: ${d[1]}` : `Seat ${i + 1}: free`);
    b.addEventListener("click", () => {
      selected = i; renderLobby();
      if (matchMedia("(max-width: 760px)").matches) $("seatPanel").scrollIntoView({ behavior: "smooth", block: "start" });
    });
    seats.appendChild(b);
  }
  $("seatsTaken").textContent = taken;
  $("lobbyClose").textContent = Math.max(0, Math.ceil((LOBBY_CLOSES - new Date()) / 864e5));

  const panel = $("seatPanel"), form = $("claimForm"), dep = $("depositBox");
  form.hidden = true;
  dep.hidden = !(S.seat !== null && !S.deposit);
  if (selected === null) {
    panel.innerHTML = S.deposit
      ? `<p class="who">You're booked.</p><p class="mono dim">Seat ${S.seat + 1}. See you in Bangkok on 18 March.</p>`
      : `<p class="mono dim">Tap a seat to see who's in it. Dashed seats are free.</p>`;
    return;
  }
  const d = seatData(selected);
  if (d) {
    panel.innerHTML = `<p class="mono dim">Seat ${selected + 1}</p><p class="who">${d[1]}</p><p class="mono dim">${d[2]} · ${d[3]}</p><div class="tags">${d[4].map((t) => `<span class="tag">${t}</span>`).join("")}</div>`;
  } else if (S.seat === null) {
    panel.innerHTML = `<p class="mono dim">Seat ${selected + 1} · empty</p><p class="who">Could be you.</p>`;
    $("claimNo").textContent = selected + 1;
    form.hidden = false;
  } else {
    panel.innerHTML = `<p class="mono dim">Seat ${selected + 1} · empty</p><p class="who">Save it for a friend.</p><p class="mono dim">Bring someone along and you both get 20 XP.</p>`;
  }
}

$("claimForm").addEventListener("submit", (e) => {
  e.preventDefault();
  S.seat = selected;
  S.me = { name: $("nm").value.trim(), city: $("ct").value.trim(), vibe: $("vb").value };
  markReveals("seat");
  gain(50, "Seat claimed · 2 stops unlocked");
  save(); renderAll();
});

$("payBtn").addEventListener("click", () => {
  S.deposit = true;
  selected = null;
  markReveals("deposit");
  gain(100, "Booked · every stop revealed");
  save(); renderAll();
  document.getElementById("route").scrollIntoView({ behavior: "smooth" });
});

// ---------- xp / passport ----------
let toastT;
function gain(xp, msg) {
  S.xp += xp;
  const t = $("toast");
  t.textContent = `+${xp} XP · ${msg}`;
  t.classList.add("show");
  clearTimeout(toastT);
  toastT = setTimeout(() => t.classList.remove("show"), 2800);
}

function renderPlayer() {
  const l = level();
  const next = LEVELS.find((x) => x.at > S.xp);
  $("lvlName").textContent = l.name;
  $("xpNum").textContent = `${S.xp} XP`;
  const pct = next ? ((S.xp - l.at) / (next.at - l.at)) * 100 : 100;
  $("xpFill").style.width = pct + "%";
  $("player").title = next ? `${next.at - S.xp} XP to ${next.name}` : "Max level";

  ["quiz", "seat", "deposit"].forEach((k) => $("q-" + k).classList.toggle("done", unlocked(k)));

  const pass = $("pass");
  const stamps = [];
  if (S.quiz) stamps.push(`<div class="stamp sea" style="--r:3deg">class<b>${CLASSES[S.quiz].name}</b></div>`);
  if (S.seat !== null) stamps.push(`<div class="stamp" style="--r:-5deg">lobby · seat ${S.seat + 1}<b>Aboard</b></div>`);
  if (S.deposit) stamps.push(`<div class="stamp moon" style="--r:-8deg">TH-0327<b>Full Moon</b>22·03·27</div>`);
  pass.innerHTML = stamps.length ? stamps.join("") + `<p class="mono dim" style="margin:0 0 0 auto">Level: ${l.name}</p>`
    : `<p class="empty">No stamps yet. Finish a quest to get your first one.</p>`;
}

$("resetBtn").addEventListener("click", () => {
  S = fresh(); selected = null; save(); renderAll();
  window.scrollTo({ top: 0, behavior: "smooth" });
});

function renderAll() { renderLog(); renderQuiz(); renderLobby(); renderPlayer(); }

renderMoon();
renderAll();
