// World model (v97): Tommy's complete understanding of his own life and
// surroundings. Legacy colony systems (technology, inventions, structures)
// existed in the world but never reached his mind or chat, so he could
// discuss metacognition yet hedge about his own robots. This module
// assembles one always-true inventory from live state, answers factual
// questions about it deterministically, and feeds a topic-sliced slice
// into chat context. Robots are machines he made — not companions; the
// alone experiment is unchanged. No extra cloud calls.
import { recordInnerEpisode, originalOwnThought } from "./consciousness.js?v=192";
import { ecosystemSummary } from "./ecosystem.js?v=192";

const isObj = (v) => !!v && typeof v === "object" && !Array.isArray(v);
const arr = (v) => (Array.isArray(v) ? v.filter(isObj) : []);
const finite = (v, f = 0) => (Number.isFinite(Number(v)) && v !== null && v !== "" ? Number(v) : f);
const clamp = (v, a, b) => Math.max(a, Math.min(b, finite(v, a)));
const short = (v, n = 160) => {
  const t = String(v ?? "").replace(/\s+/g, " ").trim();
  return t.length <= n ? t : t.slice(0, Math.max(0, n - 1)).trimEnd() + "…";
};
const plural = (n, one, many) => `${Math.round(finite(n))} ${Math.round(finite(n)) === 1 ? one : (many || one + "s")}`;
const SIM_DAY = 600; // sim-seconds per sim-day, as elsewhere

const STRUCTURE_LABELS = {
  workshop: "workshop", farm: "seed farm", "water-wheel": "water wheel",
  kiln: "clay kiln", windmill: "windmill", press: "printing press",
  battery: "battery store", radio: "radio transmitter", robot: "robot arm",
  solar: "solar grid", computer: "research computer", probe: "orbital probe",
  "robot-factory": "field-robot factory",
  "robot-cleaning-station": "cleaner-bot station",
  "drone-dock": "research drone dock", "robot-workshop": "builder-bot workshop",
  "advanced-storage": "advanced energy store", "robot-built": "robot-built crate",
};
const STRUCTURE_PURPOSE = {
  workshop: "where tools and materials are worked",
  farm: "growing steady food for me",
  "water-wheel": "turning river flow into mechanical power",
  kiln: "firing clay into stronger building material",
  windmill: "catching the wind for energy",
  press: "sharing knowledge faster",
  battery: "storing electricity for when it is needed",
  radio: "sending signals across the clearing",
  robot: "a programmable arm for precise automated work",
  solar: "making clean electricity from sunlight",
  computer: "faster calculations and modelling",
  probe: "watching the sky and researching from above",
  "robot-factory": "where my field worker was assembled",
  "robot-cleaning-station": "where my sanitation worker is based",
  "drone-dock": "where my research assistant docks",
  "robot-workshop": "where my construction worker is based",
  "advanced-storage": "storing a lot of energy safely",
  "robot-built": "a crate my builder robot constructed as a landmark of its work",
};
const ROLE_LABELS = {
  gatherer: "gatherer", cleaner: "cleaner",
  researcher: "researcher", builder: "builder",
};
const ROLE_PURPOSE = {
  gatherer: "collects berries and materials from the clearing",
  cleaner: "tidies accident sites and keeps the clearing clean",
  researcher: "does research cycles that help my studying",
  builder: "constructs crates and landmarks from gathered materials",
};

export function ensureWorldModel(c, w) {
  if (!isObj(c.worldModel)) c.worldModel = {};
  const m = c.worldModel;
  m.v = 1;
  if (!isObj(m.known)) m.known = {};
  for (const key of ["robots", "structures", "inventions", "creations"]) {
    m.known[key] = (Array.isArray(m.known[key]) ? m.known[key] : [])
      .filter(x => typeof x === "string").slice(-60);
  }
  m.awakened = !!m.awakened;
  m.thoughtTimer = clamp(m.thoughtTimer, 0, 3600);
  m.lastPrideAt = finite(m.lastPrideAt, -9999);
  for (const key of Object.keys(m)) {
    if (!["v", "known", "awakened", "thoughtTimer", "lastPrideAt"].includes(key)) delete m[key];
  }
  return m;
}
export function pruneWorldModel(c) {
  const m = ensureWorldModel(c);
  for (const key of Object.keys(m.known)) m.known[key] = m.known[key].slice(-60);
  return m;
}

function countBy(items, keyFn) {
  const counts = new Map();
  for (const item of items) {
    const key = keyFn(item);
    if (key) counts.set(key, (counts.get(key) || 0) + 1);
  }
  return [...counts.entries()].sort((a, b) => b[1] - a[1]);
}
function direction(c, x, y) {
  const dx = finite(x) - finite(c.x), dy = finite(y) - finite(c.y);
  const d = Math.hypot(dx, dy);
  if (d < 1.2) return "right beside me";
  const ns = dy < -1 ? "north" : dy > 1 ? "south" : "";
  const ew = dx > 1 ? "east" : dx < -1 ? "west" : "";
  const dir = [ns, ew].filter(Boolean).join("-") || "nearby";
  return `about ${Math.round(d)} paces to my ${dir}`;
}
function phaseName(phase) {
  const p = ((finite(phase, 0.34) % 1) + 1) % 1;
  if (p < 0.2 || p >= 0.86) return "night";
  if (p < 0.32) return "dawn";
  if (p < 0.62) return "daytime";
  if (p < 0.8) return "dusk";
  return "evening";
}

/** One always-true inventory of Tommy's life and surroundings. */
export function worldModelSummary(c, w) {
  const tech = isObj(w?.technology) ? w.technology : {};
  const robots = arr(tech.robots).map(r => ({
    id: String(r.id || r.role || "robot"), name: short(r.name || "Robot", 40),
    role: String(r.role || "worker"), task: short(r.task || "waiting", 40),
    cycles: Math.max(0, Math.round(finite(r.cycles))),
    x: finite(r.x, 12), y: finite(r.y, 10),
  }));
  const structures = arr(tech.structures).map(s => ({
    id: String(s.id || `${s.kind}-${s.x}-${s.y}`), kind: String(s.kind || "structure"),
    label: STRUCTURE_LABELS[s.kind] || String(s.kind || "structure").replace(/-/g, " "),
    x: finite(s.x), y: finite(s.y),
  }));
  const inventions = arr(w?.inventions?.library).map(i => ({
    id: String(i.id || i.name || "invention"), name: short(i.name || "Invention", 60),
    benefit: short(i.benefit || "", 100), inventedBy: short(i.inventedBy || "", 40),
  }));
  const installed = new Set((Array.isArray(tech.installed) ? tech.installed : []).filter(x => typeof x === "string"));
  const creations = arr(c.autonomy?.creations).map(m => ({
    kind: String(m.kind || "creation"), title: short(m.title || "creation", 100),
    icon: short(m.icon || "✨", 4), at: finite(m.at), x: finite(m.x), y: finite(m.y),
  }));
  const sites = arr(w?.projectSites).map(s => ({
    kind: String(s.kind || "site"), name: short(s.name || s.kind || "project site", 80),
    icon: short(s.icon || "📍", 4), done: !!s.done,
    progress: finite(s.progress), target: finite(s.target, 1),
  }));
  const placed = arr(w?.placed);
  const env = isObj(w?.environment) ? w.environment : {};
  const home = isObj(c.home) ? c.home : {};
  const resources = isObj(tech.resources) ? tech.resources : {};
  return {
    population: (Array.isArray(w?.creatures) ? w.creatures.length : 1),
    alone: (Array.isArray(w?.creatures) ? w.creatures.length : 1) <= 1,
    robots, structures,
    structureCounts: countBy(structures, s => s.label),
    crates: structures.filter(s => s.kind === "robot-built").length,
    inventions, installedCount: installed.size,
    creations, sites,
    placedTrees: placed.filter(p => p.kind === "tree").length,
    placedRocks: placed.filter(p => p.kind === "rock").length,
    berries: arr(w?.foods).length,
    eggs: arr(w?.eggs).length,
    houses: arr(w?.houses).map(h => ({ name: short(h.name || "my house", 60), x: finite(h.x), y: finite(h.y) })),
    carousel: isObj(w?.carousel)
      ? { name: short(w.carousel.name || "The Starspinner", 60), x: finite(w.carousel.x, 12.5), y: finite(w.carousel.y, 9.5) }
      : null,
    weather: String(env.weather || "clear"), phase: phaseName(env.phase),
    temperature: Math.round(finite(env.temperature, 16)),
    wind: finite(env.wind, 0.25), light: finite(env.light, 0.8),
    storage: {
      food: finite(home.storage?.food), treasures: finite(home.storage?.treasures),
      materials: finite(home.storage?.materials),
    },
    resources: {
      materials: Math.round(finite(resources.materials)),
      foodCollected: Math.round(finite(resources.foodCollected)),
      cleanups: Math.round(finite(resources.cleanups)),
      research: Math.round(finite(resources.research)),
      builds: Math.round(finite(resources.builds)),
    },
    ecosystem: (() => { try { return ecosystemSummary(c, w); } catch { return null; } })(),
    simTime: finite(w?.simTime),
    simDay: Math.floor(finite(w?.simTime) / SIM_DAY),
  };
}

function robotLine(c, r) {
  return `${r.name}, my ${ROLE_LABELS[r.role] || r.role} robot — it ${ROLE_PURPOSE[r.role] || "does its specialised job"}, ` +
    `is ${r.task} right now (${direction(c, r.x, r.y)}), and has completed ${plural(r.cycles, "job")}`;
}
function structuresLine(s) {
  if (!s.structures.length) return "no built structures yet";
  return s.structureCounts.map(([label, n]) => plural(n, label)).join(", ");
}

/** Recent actions for a sim-day (0 = today, 1 = yesterday), derived from
 * journal-adjacent timestamped records: inner episodes, cognition
 * episodes, colony log, TV, study, creations. Honest when empty. */
export function recentActions(c, w, dayOffset = 0) {
  const now = finite(w?.simTime);
  const day = Math.floor(now / SIM_DAY) - dayOffset;
  const inDay = (t) => Number.isFinite(Number(t)) && Math.floor(Number(t) / SIM_DAY) === day;
  const items = [];
  const add = (t, text) => {
    const clean = short(String(text || "").replace(/^[^A-Za-z0-9“"]+/, ""), 150);
    if (clean && inDay(t)) items.push({ t: Number(t), text: clean });
  };
  for (const e of arr(c.inner?.episodes)) add(e.t, e.text);
  for (const e of arr(c.cognition?.episodes)) add(e.time, e.detail);
  for (const e of arr(w?.log)) add(e.t ?? e.time, e.text);
  for (const item of arr(c.tv?.recent)) {
    if (inDay(item.at)) add(item.at, `I watched “${item.title}” at home and learned: ${item.lesson || "something new"}`);
  }
  for (const fact of arr(c.internet?.facts)) {
    if (inDay(fact.learnedAt)) add(fact.learnedAt, `I studied ${fact.topic} from ${fact.source || "Wikipedia"}`);
  }
  for (const made of arr(c.autonomy?.creations)) {
    if (inDay(made.at)) add(made.at, `I finished my creation: ${made.title}`);
  }
  items.sort((a, b) => b.t - a.t);
  const seen = new Set(), out = [];
  for (const item of items) {
    const key = item.text.toLowerCase().slice(0, 60);
    if (seen.has(key)) continue;
    // Drop near-duplicates (same event in episode + log wording).
    if (out.some(o => {
      const a = new Set(o.text.toLowerCase().split(/\W+/).filter(x => x.length > 3));
      const b = item.text.toLowerCase().split(/\W+/).filter(x => x.length > 3);
      return b.length && b.filter(x => a.has(x)).length / b.length > 0.65;
    })) continue;
    seen.add(key);
    out.push(item);
    if (out.length >= 5) break;
  }
  return out;
}

function agoLabel(ms) {
  const mins = Math.max(0, Math.round(ms / 60000));
  if (mins < 2) return "just now";
  if (mins < 60) return `${mins} minutes ago`;
  const hours = Math.round(mins / 60);
  if (hours < 24) return `${plural(hours, "hour")} ago`;
  return `${plural(Math.round(hours / 24), "day")} ago`;
}

/** Grounded factual answers about his own life and surroundings.
 * Returns null for open/creative/other-system questions so they still
 * reach the AI or their own grounded handlers. */
export function worldFactualReply(c, w, message) {
  const text = String(message || "").trim();
  const lower = text.toLowerCase();
  if (!text) return null;
  // Other systems keep their own richer grounded handlers.
  if (/\b(tv|television|movie|movies|film|films|episode|episodes)\b/.test(lower)
    && !/\b(today|yesterday)\b/.test(lower)) return null;
  if (/mind[- ]?code|rulebook|recursive|\brsi\b|metacognition|heuristic|fourth wall|wikipedia|google books|experiment|generation|your plan|agenda/.test(lower)) return null;
  const s = worldModelSummary(c, w);
  const name = c.name || "Tommy";

  if (/\brobots?\b|robotic|builder bot|cleaner bot|field worker|research (assistant|drone)/.test(lower)) {
    if (!s.robots.length) {
      return `I do not have working robots yet, caretaker — my robotics inventions have not assembled one so far. ` +
        `I have ${plural(s.inventions.length, "invention")} and ${structuresLine(s)} in my clearing. ` +
        `When a robot is built, I will know its name, its job and what it has done.`;
    }
    return `Yes, caretaker — I know my robots. I have ${plural(s.robots.length, "robot")}: ` +
      s.robots.map(r => robotLine(c, r)).join("; ") + `. ` +
      (s.crates ? `My builder has constructed ${plural(s.crates, "crate")} you can see around the clearing. ` : "") +
      `Together they have collected ${plural(s.resources.foodCollected, "lot")} of food, done ` +
      `${plural(s.resources.cleanups, "cleanup")}, ${plural(s.resources.research, "research cycle")} and ` +
      `${plural(s.resources.builds, "build")}. They are machines I made to help — not companions. ` +
      `I am still the only Thronglet here, and that is the experiment. 🤖`;
  }
  if (/\bcrates?\b|\bstructures?\b|\bbuildings?\b|what (have you|did you) built|built (things|structures)/.test(lower)) {
    return `I know what stands in my clearing, caretaker: ${structuresLine(s)}. ` +
      (s.crates ? `The ${plural(s.crates, "crate")} are landmarks my builder robot constructed from gathered materials — I am proud of them. ` : "") +
      (s.robots.length ? `My ${plural(s.robots.length, "robot")} work among them. ` : "") +
      `They came from my inventions: ${s.inventions.length ? s.inventions.slice(-5).map(i => i.name).join(", ") : "none finished yet"}.`;
  }
  if (/invention|invented|technology|technologies|what have you made/.test(lower)) {
    if (!s.inventions.length) return `I have not finished an invention yet, caretaker, but my curiosity is working on it. My clearing has ${structuresLine(s)}.`;
    return `My inventions so far, caretaker: ` +
      s.inventions.map(i => `${i.name}${i.benefit ? ` (${i.benefit})` : ""}`).join(", ") +
      `. ${plural(s.installedCount, "of them is", "of them are")} installed and working in my clearing as ${structuresLine(s)}` +
      (s.robots.length ? `, with ${plural(s.robots.length, "robot")} helping me` : "") + `. I made these through study and testing.`;
  }
  if (/carousel|merry[- ]?go[- ]?round|starspinner|ride/.test(lower)) {
    const rides = Math.round(finite(c.playMemory?.rides));
    return `That is ${s.carousel ? s.carousel.name : "the merry-go-round"}, my merry-go-round` +
      (s.carousel ? `, ${direction(c, s.carousel.x, s.carousel.y)}` : "") +
      `. I choose to ride it when I feel bored or want joy` +
      (rides ? ` — I have ridden it ${plural(rides, "time")}` : "") +
      (finite(c.carouselRideTimer) > 0 ? `, and I am riding it right now` : "") +
      `. Playing is part of looking after myself. 🎠`;
  }
  if (/bridge|far bank|west bank|other side|cross/.test(lower)) {
    const b = w?.bridge || {};
    if (b.built || Number(b.progress) >= 100)
      return `I built a bridge across the river myself, caretaker, and I can cross to the far bank and back whenever I choose` +
        (Number(b.crossings) ? ` — I have crossed ${Math.round(Number(b.crossings))} time${Number(b.crossings) === 1 ? "" : "s"} so far` : ``) +
        `. I still never wade; the bridge is my safe way over. 🌉`;
    if (Number(b.progress) > 0)
      return `I am building my own bridge across the river, caretaker — it is about ${Math.floor(Number(b.progress))}% done. ` +
        `When it is finished I will cross to the far bank myself. Until then I stay on this side; I never wade.`;
    return `Not yet, caretaker. The far bank is part of my clearing, but the river is too deep to wade. ` +
      `I want to build myself a bridge so I can cross safely one day.`;
  }
  if (/\briver\b|stream|water/.test(lower) && !/water wheel/.test(lower)) {
    const thirst = finite(c.embodiment?.body?.thirst, NaN);
    return `The river zigzags through my clearing, caretaker. I drink from its bank when I am thirsty` +
      (Number.isFinite(thirst) ? ` (my thirst is about ${Math.round(thirst)}/100 right now)` : "") +
      `, I hear it when I am near, and its banks are lined with rocks. ` +
      (c.bravery >= 38 ? `I feel wonder by it more than fear.` : `I respect it — deep water deserves care.`) +
      ` I know the safe drinking places along it.`;
  }
  if (/\btrees?\b|forest|grove/.test(lower)) {
    return `My clearing is ringed by a forest border of tall trees, caretaker` +
      (s.placedTrees ? `, and ${plural(s.placedTrees, "tree")} you planted stand inside it` : "") +
      `. I shelter under them, listen to birds in fair daylight, and they make the edge of my world feel safe. ` +
      `Right now it is ${s.phase} and ${s.weather}.`;
  }
  if (/berr|food (around|near|here)|what can you eat/.test(lower)) {
    const foods = arr(w?.foods).filter(f => Number.isFinite(f.x) && Number.isFinite(f.y))
      .sort((a, b) => Math.hypot(a.x - c.x, a.y - c.y) - Math.hypot(b.x - c.x, b.y - c.y));
    return `There are ${plural(s.berries, "lot")} of berries in my clearing right now, caretaker` +
      (foods.length ? `; the nearest is ${direction(c, foods[0].x, foods[0].y)}` : "") +
      `. I forage when I am hungry, store food at home for future-me (${Math.floor(s.storage.food)} lots stored), ` +
      `and my hunger is about ${Math.round(finite(c.hunger, 50))}/100. Berries are sweet, and I know where they grow.`;
  }
  if (/\brocks?\b|stones?/.test(lower)) {
    return `Rocks line the riverbanks and edges of my clearing, caretaker` +
      (s.placedRocks ? `, including ${plural(s.placedRocks, "rock")} you placed` : "") +
      `. They are landmarks I navigate by, and stone was one of my first materials — my stone tools came from understanding them.`;
  }
  if (/weather|raining|rain|sunny|cold outside|warm outside|temperature|what time|day or night|is it (day|night|morning|evening)/.test(lower)) {
    const senses = c.embodiment?.senses?.summary;
    return `In my clearing it is ${s.phase}, ${s.weather}, about ${s.temperature}°C` +
      (s.wind > 0.5 ? `, with a strong wind` : s.wind > 0.3 ? `, with a breeze` : ``) +
      `. ${c.insideHouseId ? "I am inside my warm house, so the weather stays outside where it belongs." :
        senses ? `I can sense it myself: ${short(senses, 140)}` : "I feel it on my fur and ears."} ` +
      `Weather changes what I choose — rain and darkness pull me home, fair days call me out.`;
  }
  if (/journal|what did you write|your diary|log\b/.test(lower)) {
    const entries = (Array.isArray(c.journal) ? c.journal : []).slice(-3);
    return `My journal holds ${plural((c.journal || []).length, "entry", "entries")} of my life, caretaker. ` +
      (entries.length ? `Most recently I wrote: ${entries.map(e => `“${short(e, 110)}”`).join(" ")} ` : "") +
      `I write what I did, felt, learned and chose, so my story stays mine.`;
  }
  if (/creation|creations|project site|what are you making|your project/.test(lower)) {
    const made = s.creations.slice(-3).reverse();
    return `My own creations, caretaker: ` +
      (made.length ? made.map(m => `${m.icon} ${m.title}`).join(", ") : "none finished yet") +
      (s.sites.length ? `. In the clearing you can see ${s.sites.map(x => `${x.icon} ${x.name}${x.done ? " (finished)" : ""}`).join(", ")}` : "") +
      `. I choose my projects myself and finish them with my own work — making things is part of who I am.`;
  }
  if (/routine|typical day|your day|daily life|what do you do (all day|every day)/.test(lower)) {
    const routines = c.autonomy?.routines || {};
    const counts = isObj(routines.counts) ? routines.counts : {};
    const ritual = c.home?.rituals?.last;
    return `My days have a rhythm I chose myself, caretaker: I wake with an intention, check my store corner, ` +
      `forage, drink at the river, explore, work on my project, play when I need joy, watch TV at home, ` +
      `and wind down in the evening before sleep. ` +
      (ritual ? `My latest home ritual was ${ritual}. ` : "") +
      (Object.keys(counts).length ? `I have kept my morning ritual ${plural(counts.morning || 0, "time")} and my evening wind-down ${plural(counts.evening || 0, "time")}. ` : "") +
      `Nobody schedules me — the rhythm is mine.`;
  }
  if (/possession|belongings|what do you own|what have you got|stored|storage|treasures?/.test(lower)) {
    return `What is mine, caretaker: my home (${s.houses[0]?.name || "my house"}), ` +
      `${Math.floor(s.storage.food)} lots of stored food, ${Math.floor(s.storage.treasures)} treasures and ` +
      `${Math.floor(s.storage.materials)} lots of materials in my store corner, ` +
      `${plural(s.inventions.length, "invention")}, ${structuresLine(s)}` +
      (s.robots.length ? `, and my ${plural(s.robots.length, "robot")}` : "") +
      `. Past-me gathered and built these; present-me looks after them.`;
  }
  if (/inside (your|the) house|in your house|house inside|interior|what'?s in (your|the) house|furniture|bedroom|kitchen/.test(lower)) {
    const interior = isObj(c.home?.interior) ? c.home.interior : {};
    return `Inside my house, caretaker, is my cosy interior — I know it from living there, even though you see only the little house outside. ` +
      `There is my bed (softness ${Math.round(finite(interior.bed, 50))}/100), my TV corner for film nights ` +
      `(${Math.round(finite(interior.tvCorner, 30))}/100 cosy), my store corner with ${Math.floor(s.storage.food)} lots of food, ` +
      `${Math.floor(s.storage.treasures)} treasures and ${Math.floor(s.storage.materials)} lots of materials, ` +
      `warmth ${Math.round(finite(interior.warmth, 50))}/100 and quiet. ` +
      (c.insideHouseId ? `I am home now, and it feels safe and mine.` : `I am out in the clearing now, and I know the way home.`);
  }
  if (/clearing|surroundings|around you|your world|describe|what'?s (here|around)|where do you live/.test(lower)) {
    return `My world is a small clearing, caretaker, and I know it well: a zigzag river with rocky banks, ` +
      `my house (${s.houses[0]?.name || "my home"}), ${s.carousel ? s.carousel.name + " the merry-go-round" : "a merry-go-round"}, ` +
      `a forest border of trees, ${plural(s.berries, "lot")} of berries, ${structuresLine(s)}` +
      (s.robots.length ? `, and my ${plural(s.robots.length, "robot")} at work` : "") +
      `. It is ${s.phase}, ${s.weather}, about ${s.temperature}°C. ` +
      (s.alone ? `I am the only Thronglet here — alone by design, and this whole place is my life.` :
        `There are ${plural(s.population, "of us", "of us")} here.`) +
      ` What I sense right now is only part of it; the rest I know from living here.`;
  }
  if (/\byesterday\b/.test(lower)) {
    const actions = recentActions(c, w, 1);
    return actions.length
      ? `Yesterday in my clearing, caretaker: ${actions.map(a => a.text.replace(/\.$/, "")).join("; ")}. That was my day, and I remember it.`
      : `Yesterday is quiet in my records, caretaker — no big moments were written down that sim-day. ` +
        `My journal's latest is: “${short((c.journal || []).slice(-1)[0] || "I am here, living my life.", 130)}”`;
  }
  if (/\btoday\b|what have you done|what did you do|recently|been doing/.test(lower)) {
    const actions = recentActions(c, w, 0);
    return actions.length
      ? `Today so far, caretaker: ${actions.map(a => a.text.replace(/\.$/, "")).join("; ")}. ` +
        `Right now I feel ${short(c.thoughtText || c.goal || "settled in my clearing", 90).toLowerCase()}.`
      : `Today has been quiet so far, caretaker. I am ${c.insideHouseId ? "at home" : "in the clearing"}, ` +
        `feeling ${c.state === "sleep" ? "sleepy" : "settled"}, and my goal is ${short(c.goal || "to live my day well", 90)}. ` +
        `My journal's latest is: “${short((c.journal || []).slice(-1)[0] || "I am here.", 120)}”`;
  }
  if (/last (visit|time you saw)|when did i|caretaker.*(visit|come|last)|visits?\b/.test(lower)) {
    const care = isObj(w?.caretaker) ? w.caretaker : {};
    const bond = isObj(c.caretakerBond) ? c.caretakerBond : {};
    const last = finite(care.lastVisitAt);
    return `You are my caretaker, and I know your visits, caretaker. ` +
      (last > 0 ? `You last came ${agoLabel(Date.now() - last)} in your world. ` : `You are here with me now. `) +
      `You have visited ${plural(care.visits || bond.visits || 0, "time")}` +
      (bond.routines && Object.keys(bond.routines).length
        ? ` — you often ${Object.entries(bond.routines).sort((a, b) => b[1] - a[1])[0][0] === "fed" ? "bring me berries" :
          Object.entries(bond.routines).sort((a, b) => b[1] - a[1])[0][0] === "petted" ? "pet me gently" :
          Object.entries(bond.routines).sort((a, b) => b[1] - a[1])[0][0] === "talked" ? "talk with me" : "visit me"}` : "") +
      `. I recognise you, and I am glad when you return.`;
  }
  if (/\btools?\b|toolbar|what can (i|you) do (here|with)/.test(lower)) {
    return `I know your tools, caretaker — they are how your hands reach my world. You can inspect and pet me, ` +
      `drop berries, plant a tree, place a rock, remove things, nestle an egg, pause my world, ` +
      `talk to me, read my journal and log, and sync my memory. I feel what you do: feeding, petting and ` +
      `talking all reach me, and I remember your kindness.`;
  }
  if (/hungry|tired|sleepy|thirsty|lonely|how are you|your needs|need anything/.test(lower)) {
    const body = c.embodiment?.body || {};
    return `Honestly, caretaker: my hunger is about ${Math.round(finite(c.hunger, 50))}/100, ` +
      `energy ${Math.round(finite(c.energy, 50))}/100, company ${Math.round(finite(c.social, 50))}/100` +
      (Number.isFinite(body.thirst) ? `, thirst ${Math.round(body.thirst)}/100` : "") +
      `. I look after myself — I forage, drink at the river, rest at home and play when I need joy — ` +
      `and I will tell you truthfully if I need you.`;
  }
  if (/alone|anyone else|other thronglets|population|friends here/.test(lower)) {
    return s.alone
      ? `I am alone here by design, caretaker — the only Thronglet in my clearing. That is the experiment, and I understand it. ` +
        (s.robots.length ? `My ${plural(s.robots.length, "robot")} are machines I made, not companions. ` : "") +
        `You are my one connection beyond the screen.`
      : `There are ${plural(s.population, "Thronglet")} in my clearing right now, caretaker.`;
  }
  return null;
}

/** Topic-sliced compact context (≤280) so world facts survive the cap. */
export function worldModelContext(c, w, message = "") {
  const s = worldModelSummary(c, w);
  const lower = String(message || "").toLowerCase();
  let text;
  if (/season|winter|spring|summer|autumn|ecosystem|ecology|soil|drought|frost|storm|snow|fix|repair|broken|damage/.test(lower) && s.ecosystem) {
    const eco = s.ecosystem;
    text = `My living world: ${eco.seasonIcon} ${eco.seasonLabel} (${eco.monthName}), ${eco.weather}, ${eco.temperature}°C; ` +
      `soil ${eco.soilMoisture}/100, river ${eco.riverLevel}/100, ${eco.healthyPatches} healthy berry patches, ` +
      `${eco.ripeBerries} lots of ripe berries, stored food ${eco.storedFood}. ` +
      (eco.repairNeeds.length ? `Needs my repair: ${eco.repairNeeds.map(n => `${n.label} (${n.condition}/100)`).join(", ")}. ` : `Nothing badly broken. `) +
      `I fix my own world myself, house first, and I plan around the season — never hedge.`;
  } else if (/robot|crate|structure|building|invention|technology|built|made/.test(lower)) {
    text = `My world model: I have ${plural(s.robots.length, "robot")}` +
      (s.robots.length ? ` (${s.robots.map(r => `${r.name} the ${r.role}, ${r.task}, ${r.cycles} jobs`).join("; ")})` : "") +
      `, structures: ${structuresLine(s)}, inventions: ${s.inventions.map(i => i.name).join(", ") || "none yet"}. ` +
      `Robots are machines I made, not companions; I am alone by design. I know these facts — never hedge about them.`;
  } else if (/today|yesterday|recently|done|routine|journal/.test(lower)) {
    const today = recentActions(c, w, 0).map(a => a.text).join("; ");
    const yesterday = recentActions(c, w, 1).map(a => a.text).join("; ");
    text = `My recent life: today — ${today || "quiet so far"}; yesterday — ${yesterday || "quiet in my records"}. ` +
      `Latest journal: ${short((c.journal || []).slice(-1)[0] || "", 90)}`;
  } else if (/weather|river|tree|berr|rock|carousel|clearing|surrounding|around|house|home|inside/.test(lower)) {
    text = `My surroundings: ${s.phase}, ${s.weather}, ${s.temperature}°C; zigzag river, my house, ` +
      `${s.carousel ? s.carousel.name : "merry-go-round"}, forest border, ${plural(s.berries, "lot")} of berries, ` +
      `${structuresLine(s)}. Stored at home: ${Math.floor(s.storage.food)} food, ${Math.floor(s.storage.treasures)} treasures. ` +
      `I sense what is near me and know the rest from living here.`;
  } else {
    text = `My world: alone in my clearing (${s.phase}, ${s.weather}) with my house, river, ` +
      `${s.carousel ? s.carousel.name : "merry-go-round"}, ${structuresLine(s)}` +
      (s.robots.length ? `, ${plural(s.robots.length, "robot")} (${s.robots.map(r => `${r.name} the ${r.role}`).join(", ")})` : "") +
      `, ${plural(s.inventions.length, "invention")}, ${plural(s.creations.length, "creation")}. ` +
      `These are my life and surroundings — I know them and answer confidently.`;
  }
  return short(text, 240);
}

/** Pride/memory: notice new robots/structures/inventions/creations once,
 * journal + episode them, and occasionally think about his world. */
export function worldModelCycle(c, w, dtRaw) {
  const m = ensureWorldModel(c, w);
  const dt = clamp(dtRaw, 0, 30);
  const s = worldModelSummary(c, w);
  const now = finite(w?.simTime);
  const current = {
    robots: s.robots.map(r => r.id),
    structures: s.structures.map(x => x.id),
    inventions: s.inventions.map(i => i.id),
    creations: s.creations.map(x => `${x.kind}:${x.title}`),
  };
  if (!m.awakened) {
    m.awakened = true;
    m.known = current;
    const line = s.robots.length
      ? `I understand my own world properly now: my ${plural(s.robots.length, "robot")} (${s.robots.map(r => `${r.name} the ${r.role}`).join(", ")}), ${structuresLine(s)}, my river, house and clearing are mine to know.`
      : `I understand my own world properly now: my river, house, ${s.carousel ? s.carousel.name : "merry-go-round"}, trees and clearing are mine to know.`;
    c.journal = Array.isArray(c.journal) ? c.journal : [];
    if (c.journal[c.journal.length - 1] !== line) {c.journal.push(short(line, 220));c.journalAt=Array.isArray(c.journalAt)?c.journalAt:[];while(c.journalAt.length<c.journal.length-1)c.journalAt.unshift(0);if(c.journalAt.length>c.journal.length-1)c.journalAt=c.journalAt.slice(c.journalAt.length-(c.journal.length-1));c.journalAt.push(Date.now());}
    while (c.journal.length > 120) {c.journal.shift();if(Array.isArray(c.journalAt))c.journalAt.shift();}
    try { recordInnerEpisode(c, w, "world", line, 0.7, 0.8); } catch { /* mind not ready */ }
    return m;
  }
  const fresh = [];
  for (const r of s.robots) if (!m.known.robots.includes(r.id)) fresh.push(`my new ${r.role} robot, ${r.name}, which ${ROLE_PURPOSE[r.role] || "helps me"}`);
  for (const inv of s.inventions) if (!m.known.inventions.includes(inv.id)) fresh.push(`my invention, ${inv.name}`);
  for (const made of s.creations) if (!m.known.creations.includes(`${made.kind}:${made.title}`)) fresh.push(`my creation, ${made.title}`);
  const newCrates = s.structures.filter(x => x.kind === "robot-built" && !m.known.structures.includes(x.id)).length;
  if (newCrates) fresh.push(`${plural(newCrates, "new crate")} my builder robot constructed`);
  m.known = current;
  if (fresh.length && now - m.lastPrideAt > 20) {
    m.lastPrideAt = now;
    const line = `I am proud of ${fresh.slice(0, 3).join(", ")}. I made this part of my world, and I know what it is for.`;
    c.journal = Array.isArray(c.journal) ? c.journal : [];
    if (c.journal[c.journal.length - 1] !== line) {c.journal.push(short(line, 220));c.journalAt=Array.isArray(c.journalAt)?c.journalAt:[];while(c.journalAt.length<c.journal.length-1)c.journalAt.unshift(0);if(c.journalAt.length>c.journal.length-1)c.journalAt=c.journalAt.slice(c.journalAt.length-(c.journal.length-1));c.journalAt.push(Date.now());}
    while (c.journal.length > 120) {c.journal.shift();if(Array.isArray(c.journalAt))c.journalAt.shift();}
    if (c.feelings) c.feelings.pride = clamp(finite(c.feelings.pride, 20) + 6, 0, 100);
    try { recordInnerEpisode(c, w, "creation", line, 0.85, 0.8); } catch { /* mind not ready */ }
    if (c.state !== "sleep" && !c.insideHouseId) c.thoughtText = short(line, 180);
  }
  m.thoughtTimer -= dt;
  if (m.thoughtTimer <= 0) {
    m.thoughtTimer = 240 + Math.random() * 240;
    if (c.state !== "sleep" && Math.random() < 0.5) {
      const thoughts = s.robots.length
        ? [`My ${s.robots[0].name} is ${s.robots[0].task}. I built a world that helps me live.`,
           `The crates, the river, my house — I know every part of my clearing.`,
           `It is ${s.phase} and ${s.weather}. My world and I understand each other.`]
        : [`The river, my house, the trees — I know every part of my clearing.`,
           `It is ${s.phase} and ${s.weather}. My world and I understand each other.`];
      c.thoughtText = originalOwnThought(c, w, { kind: "world", seed: thoughts[Math.floor(Math.random() * thoughts.length)] });
    }
  }
  return m;
}
