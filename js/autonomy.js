import { SIZE, BRIDGE_EAST, BRIDGE_WEST, ensureBridge, bridgeBuilt, onBridge } from "./clearing.js?v=193";
// Autonomy (simulated): Tommy sets his own agenda, plans, looks after
// himself, explores, starts projects, learns from outcomes and takes
// initiative — all locally, with no extra cloud calls. The caretaker is
// a friend and helper, not a controller. This simulates self-direction;
// it is not a claim of real consciousness or free will.
import { recordInnerEpisode } from "./consciousness.js?v=193";
import { phaseName } from "./embodiment.js?v=193";
import { ensureHome, homeDirective, homeMaterialsDirective, storeAtHome, houseEntryGateOpen, stormSurvivalNeed } from "./home.js?v=193";
import { tvDirective } from "./tv.js?v=193";
import { learningAgendaBias, learningActionBias, noteLearningDecision, noteLearningOutcome } from "./learning.js?v=193";
import { nervousAgendaBias, nervousActionBias } from "./neural.js?v=193";
import { ecosystemAgendaBias } from "./ecosystem.js?v=193";
import { identityAgendaBias } from "./identity.js?v=193";
import { selfhoodAgendaBias } from "./selfhood.js?v=193";
import { soulAgendaBias } from "./soul.js?v=193";
import { deepMindAgendaBias } from "./deepmind.js?v=193";
import { curiosityAgendaBias } from "./curiosity.js?v=193";
import { alifeAgendaBias } from "./alife.js?v=193";
import { growthAgendaBias } from "./growth.js?v=193";

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const finite = (v, f) => Number.isFinite(v) ? v : f;
const isObj = (v) => !!v && typeof v === "object" && !Array.isArray(v);
const strList = (v, cap, n) => Array.isArray(v)
  ? v.filter(x => typeof x === "string" && x.trim()).map(x => short(x, n)).slice(-cap) : [];
const PREFERENCE_KEYS = ["garden", "collect", "decorate", "learn", "invent", "research",
  "create", "forage", "eat", "drink", "house", "home", "sleep", "explore", "migrate",
  "project", "social", "care", "join", "play", "comfort", "meaning", "wander", "idle"];
const GOAL_CATEGORIES = ["survival", "comfort", "curiosity", "mastery", "social", "creativity", "meaning"];
const DIRECTIVE_KINDS = [...PREFERENCE_KEYS, "survival", "repair"];
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
const short = (s, n = 160) => {
  const t = String(s ?? "").replace(/\s+/g, " ").trim();
  return t.length <= n ? t : t.slice(0, n - 1).trimEnd() + "…";
};
export const AUTONOMY_DAY = 600; // matches the embodiment day/night cycle
const CAPS = { agenda: 6, curiosity: 64, places: 40, notes: 8, creations: 8, away: 10 };

function journalPush(c, text) {
  c.journal = Array.isArray(c.journal) ? c.journal : [];
  const clean = short(text, 220);
  if (c.journal[c.journal.length - 1] !== clean) {c.journal.push(clean);c.journalAt=Array.isArray(c.journalAt)?c.journalAt:[];while(c.journalAt.length<c.journal.length-1)c.journalAt.unshift(0);if(c.journalAt.length>c.journal.length-1)c.journalAt=c.journalAt.slice(c.journalAt.length-(c.journal.length-1));c.journalAt.push(Date.now());}
  while (c.journal.length > 120) {c.journal.shift();if(Array.isArray(c.journalAt))c.journalAt.shift();}
}
function colonyPush(w, text) {
  if (!w) return;
  w.log = Array.isArray(w.log) ? w.log : [];
  // Same order/cap as world.colonyLog: newest first, capped at 60.
  w.log.unshift({ t: Math.round(finite(w.simTime, 0)), text: short(text, 200) });
  if (w.log.length > 60) w.log.length = 60;
}
const cellKey = (x, y) => `${Math.floor(x / 3)}:${Math.floor(y / 3)}`;
const riverCenter = (y) => y - 8.6 + (Math.floor(y / 2.2) % 2 === 0 ? 0.85 : -0.85);
const isRiver = (x, y) => Math.abs(x - riverCenter(y)) < 1.05 && y > -0.5 && y < SIZE+0.5;
/** Reachable east-bank point (see world.riverbankPoint): at small y the
 * river centre is off-clearing, so a same-row bank target clamped
 * outside drinking range and parked Tommy thirsty forever. */
function riverbankPoint(y, offset = 1.55) {
  const want = clamp(finite(y, 12), 0, SIZE);
  let best = null, bd = Infinity;
  for (let ty = 8.8; ty <= SIZE-1.2; ty += 0.4) {
    const x = riverCenter(ty) + offset;
    if (x < 1.6 || x > SIZE-1.6 || isRiver(x, ty)) continue;
    const d = Math.abs(ty - want);
    if (d < bd) { bd = d; best = { x, y: ty }; }
  }
  return best || { x: riverCenter(12) + offset, y: 12 };
}
function safePoint(x, y, w = null) {
  x = clamp(x, 0.9, SIZE-0.9); y = clamp(y, 0.9, SIZE-0.9);
  // v192: the full expanded clearing is framed on portrait, so the
  // old 13.5 band is gone — only the real clearing edge (WIDTH 22)
  // bounds targets. West bank is a real target once his bridge is
  // built; before that, and off-bridge river, still push east.
  if (Math.abs(x - y) > 21.2) { const mid = (x + y) / 2; x = mid + Math.sign(x - y) * 10.6; y = mid - Math.sign(x - y) * 10.6; x = clamp(x, 0.9, SIZE-0.9); y = clamp(y, 0.9, SIZE-0.9); }
  if ((isRiver(x, y) && !(bridgeBuilt(w) && onBridge(x, y)))
      || (!bridgeBuilt(w) && x <= riverCenter(y) + 1.4))
    x = clamp(riverCenter(y) + 2.1, 0.9, SIZE-0.9);
  return { x, y };
}
const quadrantOf = (x, y) => (x >= 11 ? 1 : 0) + (y >= 11 ? 2 : 0);
const QUADRANT_NAMES = ["northwest", "northeast", "southwest", "southeast"];
function houseOf(c, w) {
  return (w?.houses || []).slice().sort((a, b) =>
    Math.hypot(a.x - c.x, a.y - c.y) - Math.hypot(b.x - c.x, b.y - c.y))[0] || null;
}

const PROJECT_TYPES = [
  { kind: "garden", icon: "🌱", title: "tend a little garden", site: "garden patch",
    steps: ["Choose a sunny patch", "Clear and pat the soil", "Plant and tend the sprouts", "Admire what is growing"] },
  { kind: "collect", icon: "🫐", title: "collect a berry-and-stone pile", site: "collection pile",
    steps: ["Find good berries and smooth stones", "Carry them back one by one", "Arrange the pile neatly", "Count my treasures"] },
  { kind: "decorate", icon: "🌸", title: "decorate near home", site: "decorated corner",
    steps: ["Pick a corner near home", "Gather pretty things", "Arrange them with care", "Step back and admire it"] },
  { kind: "learn", icon: "🎓", title: "learn new words and ideas", site: "thinking spot",
    steps: ["Choose something to understand", "Observe and practise", "Try it out loud", "Remember what I learned"] },
  { kind: "invent", icon: "💡", title: "invent a game of my own", site: "play corner",
    steps: ["Imagine the rules", "Test the game", "Change what does not work", "Play it properly"] },
  { kind: "research", icon: "🔎", title: "research the river and trees", site: "observation spot",
    steps: ["Choose a question", "Watch and listen carefully", "Compare what I notice", "Write down my conclusion"] },
  { kind: "create", icon: "🎵", title: "make a song and story", site: "story spot",
    steps: ["Find a tune in my head", "Add words about my life", "Practise it softly", "Perform it for the clearing"] },
];

function chooseProject(c, w, avoidKind = "") {
  const a = c.autonomy;
  const weights = PROJECT_TYPES.map(p => {
    let weight = 1 + Math.random();
    if (p.kind === "garden" || p.kind === "decorate") weight += (c.kindness || 50) / 90;
    if (p.kind === "learn" || p.kind === "research") weight += (c.curiosity || 50) / 70 + (c.intelligence || 50) / 120;
    if (p.kind === "invent" || p.kind === "create") weight += (c.curiosity || 50) / 110 + ((c.feelings?.wonder || 40) / 120);
    if (p.kind === "collect") weight += 0.5;
    if (p.kind === avoidKind) weight *= 0.25;
    if (finite(a.preferences?.[p.kind], 0) > 0) weight += finite(a.preferences[p.kind], 0);
    return { p, weight };
  }).sort((x, y) => y.weight - x.weight);
  const type = weights[0].p;
  const house = houseOf(c, w);
  const base = (type.kind === "garden" || type.kind === "decorate" || type.kind === "collect") && house
    ? { x: house.x + (Math.random() * 3 - 1.5), y: house.y + 1.8 + Math.random() * 1.6 }
    : type.kind === "research"
      ? riverbankPoint(c.y + Math.random() * 6 - 3, 2.4)
      : { x: 6 + Math.random() * (SIZE-9), y: 3 + Math.random() * (SIZE-6) };
  const site = safePoint(base.x, base.y, w);
  const project = {
    kind: type.kind, icon: type.icon, title: type.title, siteName: type.site,
    x: site.x, y: site.y, steps: type.steps.slice(), stepIndex: 0,
    progress: 0, target: 5, workTimer: 0, startedAt: Math.round(w?.simTime || 0),
    status: "active", lastWorkAt: 0,
  };
  a.project = project;
  syncProjectSite(c, w);
  return project;
}

function syncProjectSite(c, w) {
  if (!w) return;
  w.projectSites = Array.isArray(w.projectSites) ? w.projectSites : [];
  const p = c.autonomy?.project;
  w.projectSites = w.projectSites.filter(s => s.ownerId !== c.id);
  if (p && p.status === "active") {
    w.projectSites.push({ ownerId: c.id, kind: p.kind, icon: p.icon, name: p.siteName,
      x: p.x, y: p.y, progress: p.progress, target: p.target });
  }
  // Finished creations stay as little landmarks, capped.
  for (const made of (Array.isArray(c.autonomy?.creations) ? c.autonomy.creations : []).slice(-3)) {
    if (isObj(made) && Number.isFinite(made.x) && Number.isFinite(made.y)
        && !w.projectSites.some(s => s.ownerId === c.id && s.kind === made.kind && s.done)) {
      w.projectSites.push({ ownerId: c.id, kind: made.kind, icon: made.icon, name: made.title,
        x: made.x, y: made.y, progress: made.target || 5, target: made.target || 5, done: true });
    }
  }
  w.projectSites = w.projectSites.slice(-12);
}

function agendaGoals(c, w) {
  const alone = (w?.creatures?.length || 1) <= 1;
  const weather = w?.environment?.weather || "clear";
  const goals = [
    { id: "survival", category: "survival", title: "look after my body before it gets urgent",
      steps: ["Notice hunger, thirst and tiredness early", "Eat, drink, rest or shelter in good time", "Check how my body feels afterwards"] },
    { id: "comfort", category: "comfort", title: weather === "rain" ? "be cosy at home while the rain stays outside" : "tend my home and enjoy its cosiness",
      steps: ["Go home and settle into the warmth", "Tidy, store treasures, improve a corner or enjoy a cosy film night", "Remember what home feels like"] },
    { id: "curiosity", category: "curiosity", title: "explore somewhere I have not been",
      steps: ["Pick an unfamiliar place", "Travel there carefully", "Notice and remember what I find"] },
    { id: "mastery", category: "mastery", title: "get better at something by practising",
      steps: ["Choose a skill to practise", "Try it and notice mistakes", "Try again a little better"] },
    { id: "social", category: "social", title: alone ? "keep my heart company until a friend comes" : "spend time with someone I like",
      steps: alone ? ["Play, journal or think kind thoughts", "Ask the caretaker a question if they visit", "Rest my lonely feelings"]
        : ["Find a friend", "Be close and kind", "Remember our time together"] },
    { id: "creativity", category: "creativity", title: "work on my own project",
      steps: ["Go to my project", "Do a little work on it", "Admire the progress"] },
    { id: "meaning", category: "meaning", title: "think about who I am becoming",
      steps: ["Remember an important moment", "Ask myself a big question", "Write it in my journal"] },
  ];
  // Personality orders the day; survival always stays near the top.
  const score = (g) => {
    let s = Math.random() * 18;
    if (g.category === "survival") s += 55;
    if (g.category === "curiosity") s += (c.curiosity || 50) * 0.55;
    if (g.category === "social") s += (c.sociability || 50) * 0.45 + (100 - (c.social ?? 60)) * 0.3;
    if (g.category === "mastery") s += (c.intelligence || 50) * 0.4;
    if (g.category === "creativity") s += ((c.feelings?.wonder || 40) * 0.4);
    if (g.category === "comfort") s += (c.trait === "Sleepy" || c.trait === "Gentle" ? 22 : 6);
    if (g.category === "meaning") s += 14;
    // Deeper learning brain: yesterday's outcomes, uncertainty, lessons
    // and the multi-day plan genuinely reorder today's agenda.
    try { s += learningAgendaBias(c, w, g.category); } catch {}
    try { s += nervousAgendaBias(c, w, g.category); } catch {}
    try { s += ecosystemAgendaBias(c, w, g.category); } catch {}
    try { s += identityAgendaBias(c, w, g.category); } catch {}
    try { s += selfhoodAgendaBias(c, w, g.category); } catch {}
    try { s += soulAgendaBias(c, w, g.category); } catch {}
    try { s += deepMindAgendaBias(c, w, g.category); } catch {}
    try { s += curiosityAgendaBias(c, w, g.category); } catch {}
    try { s += alifeAgendaBias(c, w, g.category); } catch {}
    try { s += growthAgendaBias(c, w, g.category); } catch {}
    return s;
  };
  return goals.map(g => ({ ...g, priority: Math.round(score(g)), progress: 0, status: "waiting", stepIndex: 0 }))
    .sort((a, b) => b.priority - a.priority).slice(0, CAPS.agenda);
}

export function generateAgenda(c, w, reason = "a new day") {
  c.autonomy ||= {};
  const a = c.autonomy;
  const day = Math.floor((w?.simTime || 0) / AUTONOMY_DAY);
  const values = c.inner?.self?.values || [];
  const intentions = [
    "Today I will look after myself and follow my curiosity.",
    "Today I will be brave, kind and a little bit cleverer than yesterday.",
    "Today I will make progress on my project and notice beautiful things.",
    "Today I will explore, rest when I need to, and remember what I learn.",
    values.includes("kindness") ? "Today I will be gentle with myself and everyone I meet."
      : "Today I will discover something and take good care of my body.",
  ];
  a.day = day;
  a.cachedTarget = null;
  a.goalSinceId = ""; a.goalSince = finite(w?.simTime, 0);
  a.intention = pick(intentions);
  a.agenda = agendaGoals(c, w);
  a.activeGoalId = a.agenda.find(g => g.category !== "survival")?.id || a.agenda[0]?.id || null;
  for (const g of a.agenda) g.status = g.id === a.activeGoalId ? "active" : "waiting";
  a.agendaReason = reason;
  journalPush(c, `My intention for today: ${a.intention}`);
  return a;
}

function cleanProject(project, w) {
  if (!isObj(project) || project.status !== "active") return null;
  const type = PROJECT_TYPES.find(x => x.kind === project.kind);
  if (!type || !Number.isFinite(project.x) || !Number.isFinite(project.y)) return null;
  const site = safePoint(project.x, project.y, w);
  const target = clamp(finite(project.target, 5), 1, 20);
  return {
    kind: type.kind, icon: type.icon,
    title: typeof project.title === "string" && project.title ? short(project.title, 90) : type.title,
    siteName: typeof project.siteName === "string" && project.siteName ? short(project.siteName, 60) : type.site,
    x: site.x, y: site.y,
    steps: strList(project.steps, 4, 80).length ? strList(project.steps, 4, 80) : type.steps.slice(),
    stepIndex: clamp(finite(project.stepIndex, 0) | 0, 0, 3),
    progress: clamp(finite(project.progress, 0), 0, target),
    target, workTimer: clamp(finite(project.workTimer, 0), 0, 600),
    startedAt: finite(project.startedAt, finite(w?.simTime, 0)) | 0,
    status: "active", lastWorkAt: finite(project.lastWorkAt, 0) | 0,
  };
}
function cleanDirective(d) {
  if (!isObj(d) || !DIRECTIVE_KINDS.includes(d.kind)
      || !Number.isFinite(d.x) || !Number.isFinite(d.y)) return null;
  const out = { kind: d.kind, x: clamp(d.x, 0, SIZE), y: clamp(d.y, 0, SIZE),
    state: typeof d.state === "string" ? short(d.state, 24) : "wander",
    priority: clamp(finite(d.priority, 60), 0, 120),
    goal: short(typeof d.goal === "string" ? d.goal : "follow my plan", 140),
    thought: short(typeof d.thought === "string" ? d.thought : "", 180),
    startedAt: finite(d.startedAt, 0) | 0 };
  if (typeof d.goalId === "string") out.goalId = short(d.goalId, 40);
  if (typeof d.cell === "string" && /^-?\d+:-?\d+$/.test(d.cell)) out.cell = d.cell;
  return out;
}

export function ensureAutonomy(c, w) {
  if (!isObj(c.autonomy)) c.autonomy = {};
  const a = c.autonomy;
  a.v = 1;
  a.timer = clamp(finite(a.timer, Math.random() * 2), 0, 60);
  a.day = Number.isFinite(a.day) ? a.day | 0 : Math.floor(finite(w?.simTime, 0) / AUTONOMY_DAY);
  a.intention = typeof a.intention === "string" && a.intention
    ? short(a.intention, 160) : "Today I will look after myself and follow my curiosity.";
  const seenGoals = new Set();
  a.agenda = (Array.isArray(a.agenda) ? a.agenda : []).filter(isObj)
    .map(g => {
      const category = GOAL_CATEGORIES.includes(g.category) ? g.category : null;
      if (!category || typeof g.id !== "string" || !g.id || seenGoals.has(g.id)) return null;
      seenGoals.add(g.id);
      return { id: short(g.id, 40), category,
        title: typeof g.title === "string" && g.title ? short(g.title, 100) : category,
        steps: strList(g.steps, 3, 90),
        priority: clamp(finite(g.priority, 50), 0, 200) | 0,
        progress: clamp(finite(g.progress, 0), 0, 1),
        status: ["waiting", "active", "complete"].includes(g.status) ? g.status : "waiting",
        stepIndex: clamp(finite(g.stepIndex, 0) | 0, 0, 3) };
    }).filter(Boolean).slice(0, CAPS.agenda);
  a.activeGoalId = typeof a.activeGoalId === "string"
    && a.agenda.some(g => g.id === a.activeGoalId) ? a.activeGoalId : null;
  a.project = cleanProject(a.project, w);
  a.projectsDone = Math.max(0, finite(a.projectsDone, 0) | 0);
  a.completedGoals = Math.max(0, finite(a.completedGoals, 0) | 0);
  a.abandonedGoals = Math.max(0, finite(a.abandonedGoals, 0) | 0);
  a.replans = Math.max(0, finite(a.replans, 0) | 0);
  a.selfCareActs = Math.max(0, finite(a.selfCareActs, 0) | 0);
  a.explorations = Math.max(0, finite(a.explorations, 0) | 0);
  if (!isObj(a.skills)) a.skills = {};
  for (const key of ["selfCare", "foraging", "exploration", "building", "learning", "social", "creativity"]) {
    a.skills[key] = clamp(finite(a.skills[key], 0.15), 0, 5);
  }
  for (const key of Object.keys(a.skills))
    if (!["selfCare", "foraging", "exploration", "building", "learning", "social", "creativity"].includes(key))
      delete a.skills[key];
  // Curiosity/place maps: cell keys only, capped, numeric values.
  const cleanCells = (map, cap, make) => {
    const entries = isObj(map) ? Object.entries(map)
      .filter(([k, v]) => /^-?\d+:-?\d+$/.test(k) && isObj(v)) : [];
    return Object.fromEntries(entries.slice(-cap).map(([k, v]) => [k, make(v)]));
  };
  a.curiosityMap = cleanCells(a.curiosityMap, CAPS.curiosity, v => ({
    visits: clamp(finite(v.visits, 0) | 0, 0, 9999),
    interest: clamp(finite(v.interest, 0.5), 0, 1),
    last: finite(v.last, 0) | 0 }));
  for (const cell of (Array.isArray(c.brain?.explored) ? c.brain.explored : []).slice(-40)) {
    if (typeof cell === "string" && /^-?\d+:-?\d+$/.test(cell))
      a.curiosityMap[cell] ||= { visits: 2, interest: 0.4, last: 0 };
  }
  a.placeOutcomes = cleanCells(a.placeOutcomes, CAPS.places, v => ({
    tries: clamp(finite(v.tries, 0) | 0, 0, 9999),
    success: clamp(finite(v.success, 0) | 0, 0, 9999),
    reward: clamp(finite(v.reward, 0), -2, 2) }));
  // Preferences: whitelist keys only, capped values (no blob growth).
  const preferences = {};
  if (isObj(a.preferences)) for (const key of PREFERENCE_KEYS)
    if (Number.isFinite(a.preferences[key]))
      preferences[key] = clamp(a.preferences[key], -0.8, 0.8);
  a.preferences = preferences;
  if (!isObj(a.routines)) a.routines = {};
  a.routines.morning = typeof a.routines.morning === "string" && a.routines.morning
    ? short(a.routines.morning, 100) : "stretch, check my body, choose an intention";
  a.routines.evening = typeof a.routines.evening === "string" && a.routines.evening
    ? short(a.routines.evening, 100) : "wind down near home and remember the day";
  const routineCounts = {};
  if (isObj(a.routines.counts)) for (const key of ["morning", "evening"])
    if (Number.isFinite(a.routines.counts[key]))
      routineCounts[key] = clamp(a.routines.counts[key] | 0, 0, 9999);
  a.routines.counts = routineCounts;
  a.routines.favouriteSpots = (Array.isArray(a.routines.favouriteSpots) ? a.routines.favouriteSpots : [])
    .filter(x => isObj(x) && Number.isFinite(x.x) && Number.isFinite(x.y))
    .map(x => ({ x: clamp(x.x, 0, SIZE), y: clamp(x.y, 0, SIZE),
      visits: clamp(finite(x.visits, 0) | 0, 0, 9999) })).slice(0, 5);
  for (const key of Object.keys(a.routines))
    if (!["morning", "evening", "counts", "favouriteSpots"].includes(key)) delete a.routines[key];
  if (!isObj(a.initiative)) a.initiative = {};
  a.initiative.nextQuestionAt = finite(a.initiative.nextQuestionAt, finite(w?.simTime, 0) + 120);
  a.initiative.lastQuestionAt = finite(a.initiative.lastQuestionAt, -9999);
  a.initiative.asked = Math.max(0, finite(a.initiative.asked, 0) | 0);
  a.initiative.pendingQuestion = typeof a.initiative.pendingQuestion === "string"
    ? short(a.initiative.pendingQuestion, 160) : "";
  a.initiative.greetedAt = finite(a.initiative.greetedAt, -9999);
  for (const key of Object.keys(a.initiative))
    if (!["nextQuestionAt", "lastQuestionAt", "asked", "pendingQuestion", "greetedAt"].includes(key))
      delete a.initiative[key];
  a.learningNotes = strList(a.learningNotes, CAPS.notes, 160);
  a.creations = (Array.isArray(a.creations) ? a.creations : []).filter(isObj)
    .filter(m => PROJECT_TYPES.some(x => x.kind === m.kind)
      && Number.isFinite(m.x) && Number.isFinite(m.y))
    .map(m => { const type = PROJECT_TYPES.find(x => x.kind === m.kind);
      return { kind: m.kind, icon: type.icon,
        title: typeof m.title === "string" && m.title ? short(m.title, 100) : type.title,
        x: clamp(m.x, 0, SIZE), y: clamp(m.y, 0, SIZE),
        target: clamp(finite(m.target, 5), 1, 20), at: finite(m.at, 0) | 0 }; })
    .slice(-CAPS.creations);
  a.awayEvents = strList(a.awayEvents, CAPS.away, 160);
  a.directive = cleanDirective(a.directive);
  a.cachedTarget = (isObj(a.cachedTarget) && typeof a.cachedTarget.goalId === "string"
      && Number.isFinite(a.cachedTarget.x) && Number.isFinite(a.cachedTarget.y))
    ? { goalId: short(a.cachedTarget.goalId, 40),
        kind: DIRECTIVE_KINDS.includes(a.cachedTarget.kind) ? a.cachedTarget.kind : "explore",
        x: clamp(a.cachedTarget.x, 0, SIZE), y: clamp(a.cachedTarget.y, 0, SIZE),
        cell: typeof a.cachedTarget.cell === "string" && /^-?\d+:-?\d+$/.test(a.cachedTarget.cell)
          ? a.cachedTarget.cell : cellKey(a.cachedTarget.x, a.cachedTarget.y),
        at: finite(a.cachedTarget.at, 0) | 0 }
    : null;
  a.lastDecision = typeof a.lastDecision === "string" && a.lastDecision
    ? short(a.lastDecision, 160) : "deciding what today holds";
  a.lastPhase = typeof a.lastPhase === "string" ? short(a.lastPhase, 24) : "";
  a.agendaReason = typeof a.agendaReason === "string" ? short(a.agendaReason, 80) : "";
  a.mapTimer = clamp(finite(a.mapTimer, 0), 0, 300);
  a.goalSince = finite(a.goalSince, 0);
  a.lastAgendaSwitchAt = finite(a.lastAgendaSwitchAt, -9999);
  a.goalSinceId = typeof a.goalSinceId === "string" ? short(a.goalSinceId, 40) : "";
  a.lastSelfCareKind = typeof a.lastSelfCareKind === "string" ? short(a.lastSelfCareKind, 24) : "";
  a.lastSelfCareAt = finite(a.lastSelfCareAt, -9999);
  a.lastSelfCareKey = typeof a.lastSelfCareKey === "string" ? short(a.lastSelfCareKey, 80) : "";
  // Roaming drive (v148): quadrant time, expedition schedule/active leg.
  if (!isObj(a.roaming)) a.roaming = {};
  const roam = a.roaming;
  roam.quadrantTime = (Array.isArray(roam.quadrantTime) ? roam.quadrantTime : [])
    .slice(0, 4).map(v => clamp(finite(v, 0), 0, 1e7));
  while (roam.quadrantTime.length < 4) roam.quadrantTime.push(0);
  roam.expeditions = Math.max(0, finite(roam.expeditions, 0) | 0);
  roam.lastExpeditionAt = finite(roam.lastExpeditionAt, -9999);
  roam.nextExpeditionAt = finite(roam.nextExpeditionAt, finite(w?.simTime, 0) + 180);
  roam.active = (isObj(roam.active) && Number.isFinite(roam.active.x) && Number.isFinite(roam.active.y))
    ? { x: clamp(roam.active.x, 0, SIZE), y: clamp(roam.active.y, 0, SIZE),
        quadrant: clamp(finite(roam.active.quadrant, 0) | 0, 0, 3),
        until: finite(roam.active.until, 0) }
    : null;
  for (const key of Object.keys(roam))
    if (!["quadrantTime", "expeditions", "lastExpeditionAt", "nextExpeditionAt", "active"].includes(key))
      delete roam[key];
  for (const key of Object.keys(a))
    if (!["v", "timer", "day", "intention", "agenda", "activeGoalId", "project",
      "projectsDone", "completedGoals", "abandonedGoals", "replans", "selfCareActs",
      "explorations", "skills", "curiosityMap", "placeOutcomes", "preferences",
      "routines", "initiative", "learningNotes", "creations", "awayEvents",
      "directive", "cachedTarget", "lastDecision", "lastPhase", "agendaReason",
      "mapTimer", "goalSince", "goalSinceId", "lastAgendaSwitchAt", "lastSelfCareKind", "lastSelfCareAt",
      "lastSelfCareKey", "roaming"].includes(key))
      delete a[key];
  if (!a.agenda.length) generateAgenda(c, w, "first agenda");
  if (!a.project) chooseProject(c, w);
  syncProjectSite(c, w);
  return a;
}

export function pruneAutonomy(c) {
  const a = ensureAutonomy(c);
  a.agenda = a.agenda.slice(0, CAPS.agenda);
  if (a.project) a.project = cleanProject(a.project);
  const cells = Object.entries(a.curiosityMap)
    .sort((x, y) => (y[1].interest || 0) - (x[1].interest || 0)).slice(0, CAPS.curiosity);
  a.curiosityMap = Object.fromEntries(cells.map(([k, v]) => [k,
    { visits: v.visits | 0, interest: Math.round(clamp(finite(v.interest, 0), 0, 1) * 100) / 100, last: v.last | 0 }]));
  const places = Object.entries(a.placeOutcomes).slice(-CAPS.places);
  a.placeOutcomes = Object.fromEntries(places.map(([k, v]) => [k,
    { tries: v.tries | 0, success: v.success | 0, reward: Math.round(clamp(finite(v.reward, 0), -2, 2) * 100) / 100 }]));
  for (const key of Object.keys(a.preferences))
    a.preferences[key] = Math.round(a.preferences[key] * 1000) / 1000;
  for (const key of Object.keys(a.skills))
    a.skills[key] = Math.round(a.skills[key] * 1000) / 1000;
  a.learningNotes = a.learningNotes.slice(-CAPS.notes);
  a.creations = a.creations.slice(-CAPS.creations);
  a.awayEvents = a.awayEvents.slice(-CAPS.away);
  a.intention = short(a.intention, 140);
  a.lastDecision = short(a.lastDecision, 140);
  a.directive = cleanDirective(a.directive);
  a.initiative.pendingQuestion = short(a.initiative.pendingQuestion, 140);
  return a;
}

function noteLearning(c, text) {
  const a = c.autonomy;
  const clean = short(text, 140);
  if (a.learningNotes[a.learningNotes.length - 1] !== clean) a.learningNotes.push(clean);
  a.learningNotes = a.learningNotes.slice(-CAPS.notes);
}

/** Outcome learning: skills, place values and preferences all update. */
export function noteAutonomyOutcome(c, w, kind, reward, place = null) {
  const a = ensureAutonomy(c, w);
  const r = clamp(finite(reward, 0), -1, 1);
  const skillFor = { forage: "foraging", eat: "foraging", drink: "selfCare", house: "selfCare",
    sleep: "selfCare", explore: "exploration", migrate: "exploration", project: "building",
    learn: "learning", social: "social", care: "social", play: "creativity", create: "creativity" };
  const skill = skillFor[kind] || "selfCare";
  a.skills[skill] = clamp((a.skills[skill] || 0) + (r > 0.25 ? 0.025 : r < -0.1 ? 0.01 : 0.005) * (1 - (a.skills[skill] || 0) / 6), 0, 5);
  if (["forage", "drink", "house", "sleep"].includes(kind) && r > 0.25) a.skills.selfCare =
    clamp(a.skills.selfCare + 0.02 * (1 - a.skills.selfCare / 6), 0, 5);
  const key = typeof place === "string" && /^-?\d+:-?\d+$/.test(place)
    ? place : cellKey(finite(c.x, 0), finite(c.y, 0));
  const entry = a.placeOutcomes[key] ||= { tries: 0, success: 0, reward: 0 };
  entry.tries++;
  if (r > 0.25) entry.success++;
  entry.reward = clamp(entry.reward * 0.75 + r * 0.25, -2, 2);
  if (PREFERENCE_KEYS.includes(kind))
    a.preferences[kind] = clamp((a.preferences[kind] || 0) + r * 0.06, -0.8, 0.8);
  if (r > 0.25 && ["forage", "eat"].includes(kind))
    storeAtHome(c, w, "food", ["autumn", "winter"].includes(w?.ecosystem?.season) ? 1.1 : 0.8);
  if (r > 0.25 && kind === "project") { storeAtHome(c, w, "treasure", 0.5); storeAtHome(c, w, "materials", 0.5); }
  if (r < -0.25) noteLearning(c, `That ${kind} attempt did not work well; next time I will choose differently.`);
  else if (r > 0.6 && Math.random() < 0.4) noteLearning(c, `${kind} worked well here. I am getting better at looking after myself.`);
  // Central outcome gateway: every autonomy/world outcome feeds the
  // deeper learning loop exactly once (credit assignment lives there).
  try { noteLearningOutcome(c, w, kind, r, place); } catch {}
  return a;
}

function setDirective(c, w, directive) {
  const a = c.autonomy;
  // Store the reachable point he is actually sent to, so at-target
  // checks (agenda progress, anti-idle exemption) measure the real leg.
  const point = ["sleep", "forage", "drink", "collect"].includes(directive.kind)
    ? { x: clamp(directive.x, 0.9, SIZE-0.9), y: clamp(directive.y, 0.9, SIZE-0.9) }
    : safePoint(directive.x, directive.y, w);
  directive = { ...directive, ...point };
  const same = a.directive && a.directive.kind === directive.kind
    && Math.hypot((a.directive.x ?? 0) - directive.x, (a.directive.y ?? 0) - directive.y) < 0.6;
  a.directive = cleanDirective({ ...directive,
    startedAt: same ? a.directive.startedAt : Math.round(finite(w?.simTime, 0)) });
  a.lastDecision = directive.goal;
  return a.directive;
}

function issueMovement(c, w, d) {
  if (c.insideHouseId || c.state === "sleep" || (c.carouselRideTimer || 0) > 0) return false;
  const busy = !["idle", "wander"].includes(c.state);
  if (busy && !(d.priority >= 90)) return false;
  if (!Number.isFinite(d.x) || !Number.isFinite(d.y)) return false;
  let target = ["forage", "drink", "collect"].includes(d.kind)
    ? { x: clamp(d.x, 0.9, SIZE-0.9), y: clamp(d.y, 0.9, SIZE-0.9) }
    : safePoint(d.x, d.y, w);
  if (d.kind === "house" && !houseEntryGateOpen(c, w)) return false;
  if (d.kind === "house") {
    const house = houseOf(c, w);
    if (house) {
      c.houseTargetId = house.id;
      // Aim for the doorstep, never the middle of the house.
      target = safePoint(house.x + 1.05, house.y + 0.55, w);
    }
  }
  c.tx = target.x; c.ty = target.y;
  c.state = d.state || "wander";
  c.goal = d.goal;
  c.thoughtText = d.thought || d.goal;
  try { noteLearningDecision(c, w, d.kind,
    (c.autonomy.agenda || []).filter(g => g.status !== "complete").map(g =>
      ({ curiosity: "explore", mastery: "learn", creativity: "project",
         comfort: "house", survival: "forage", social: "play", meaning: "meaning" }[g.category] || "wander"))); } catch {}
  return true;
}

function dueCommitment(c, w) {
  const com = c.deliberation?.commitment;
  const now = finite(w?.simTime, 0);
  return com && now >= finite(com.executeAt, Infinity)
    && now <= finite(com.expiresAt, -Infinity) ? com : null;
}
function protectedGathering(c) {
  const d = c.autonomy?.directive;
  return d && d.kind === "collect" && finite(d.priority, 0) >= 80
    && /^gather /.test(String(d.goal || "")) && !c.home?.materialsTrip ? d : null;
}
function agendaWorkDirective(c) {
  const a = c.autonomy;
  const d = a?.directive;
  if (!d?.goalId) return null;
  const goal = (a.agenda || []).find(g => g.id === d.goalId && g.status === "active");
  if (!goal) return null;
  return Math.hypot(finite(c.x, 0) - d.x, finite(c.y, 0) - d.y) < 1.45 ? d : null;
}
function rotateActiveGoal(c, w, reason) {
  const a = c.autonomy;
  const active = a.agenda.find(g => g.id === a.activeGoalId && g.status === "active");
  if (!active) return false;
  const next = a.agenda.find(g => g.status === "waiting" && g.id !== active.id);
  if (!next) return false;
  const now = finite(w?.simTime, 0);
  active.status = "waiting";
  if (a.cachedTarget?.goalId === active.id) a.cachedTarget = null;
  next.status = "active"; a.activeGoalId = next.id;
  a.goalSinceId = next.id; a.goalSince = now; a.lastAgendaSwitchAt = now;
  if (reason) noteLearning(c, reason);
  return true;
}
function completeGoal(c, w, goal, how) {
  const a = c.autonomy;
  goal.status = "complete"; goal.progress = 1; goal.stepIndex = (goal.steps || []).length;
  a.completedGoals++;
  journalPush(c, `I finished one of my own goals: ${goal.title}. ${how || ""}`.trim());
  recordInnerEpisode(c, w, "autonomy", `I chose and completed a goal myself: ${goal.title}.`, 0.75, 0.65);
  if (c.feelings) c.feelings.pride = clamp((c.feelings.pride || 0) + 8, 0, 100);
  if (a.cachedTarget?.goalId === goal.id) a.cachedTarget = null;
  const next = a.agenda.find(g => g.status === "waiting");
  a.activeGoalId = next?.id || null;
  if (next) next.status = "active";
}

function completeProject(c, w) {
  const a = c.autonomy;
  const p = a.project;
  if (!p) return;
  p.status = "complete";
  a.projectsDone++;
  a.creations.push({ kind: p.kind, icon: p.icon, title: `${p.siteName} (${p.title})`,
    x: p.x, y: p.y, target: p.target, at: Math.round(w?.simTime || 0) });
  a.creations = a.creations.slice(-CAPS.creations);
  if (c.feelings) {
    c.feelings.pride = clamp((c.feelings.pride || 0) + 18, 0, 100);
    c.feelings.joy = clamp((c.feelings.joy || 0) + 14, 0, 100);
  }
  if ((c.bubbleTimer || 0) <= 0 && !(c.replyBubbleTimer > 0)) {
    c.bubble = `${p.icon} I did it!`;
    c.thought = false; c.bubbleTimer = 3.4;
  }
  journalPush(c, `I finished my project: ${p.title}. I chose it, worked on it myself, and now it is real.`);
  colonyPush(w, `${p.icon} ${c.name} completed a self-chosen project: ${p.title}.`);
  recordInnerEpisode(c, w, "project", `I completed my own project: ${p.title}. I am proud of myself.`, 0.95, 0.9);
  noteAutonomyOutcome(c, w, "project", 1, cellKey(p.x, p.y));
  const creativityGoal = a.agenda.find(g => g.category === "creativity" && g.status !== "complete");
  if (creativityGoal) completeGoal(c, w, creativityGoal, "My project is finished.");
  a.project = null;
  chooseProject(c, w, p.kind);
  syncProjectSite(c, w);
}

function workOnProject(c, w, dt) {
  const a = c.autonomy;
  const p = a.project;
  if (!p) return false;
  // No project progress asleep, inside, riding, eating, heading home,
  // mid-promise, or while a body/gathering directive owns his movement.
  if (c.state === "sleep" || c.insideHouseId || (c.carouselRideTimer || 0) > 0
      || ["eat", "house", "play", "social"].includes(c.state)) return false;
  if (dueCommitment(c, w) || c.home?.materialsTrip) return false;
  try { if (tvDirective(c, w)) return false; } catch {}
  const d = a.directive;
  if (d && ["forage", "drink", "house", "collect", "sleep"].includes(d.kind)) return false;
  const activeGoal = a.agenda.find(g => g.id === a.activeGoalId && g.status === "active");
  if (activeGoal && d?.goalId === activeGoal.id
      && !["creativity", "mastery"].includes(activeGoal.category)) return false;
  const dist = Math.hypot(finite(c.x, 0) - p.x, finite(c.y, 0) - p.y);
  if (dist > 1.35) return false;
  // Putter around the site while working — visible little movements,
  // never a statue. Only when free to wander; needs still pre-empt.
  if (["idle", "wander"].includes(c.state) && Math.random() < dt * 0.14) {
    const spot = safePoint(p.x + (Math.random() * 1.7 - 0.85), p.y + (Math.random() * 1.7 - 0.85), w);
    c.tx = spot.x; c.ty = spot.y; c.state = "wander";
  }
  p.workTimer = (p.workTimer || 0) + dt;
  p.lastWorkAt = Math.round(w?.simTime || 0);
  c.goal = `${p.icon} ${p.steps[Math.min(p.stepIndex, p.steps.length - 1)] || p.title}`;
  c.thoughtText = `I chose this project myself: ${p.title}. Little by little.`;
  if (p.workTimer >= 6) {
    p.workTimer = 0;
    p.progress = Math.min(p.target, p.progress + 1);
    p.stepIndex = Math.min(p.steps.length - 1, Math.floor((p.progress / p.target) * p.steps.length));
    a.skills.building = clamp(a.skills.building + 0.07, 0, 5);
    if (p.kind === "learn") {
      a.skills.learning = clamp(a.skills.learning + 0.09, 0, 5);
      const meanings = ["river", "tree", "wonder", "dream", "friend", "home", "song"];
      const meaning = meanings.find(m => !c.words?.[m]);
      if (meaning) {
        const word = pick(["ta", "lo", "mi", "ru", "se", "ka"]) + pick(["mo", "li", "na", "ru", "fi"]);
        c.words ||= {}; c.words[meaning] = { word, confidence: 0.65 };
        if (w.language && !w.language[meaning]) w.language[meaning] = { word, speakers: 1 };
        journalPush(c, `While learning on my own, I named ${meaning} “${word}”.`);
      }
    }
    if (p.kind === "create" || p.kind === "invent") a.skills.creativity = clamp(a.skills.creativity + 0.09, 0, 5);
    if ((c.bubbleTimer || 0) <= 0 && !(c.replyBubbleTimer > 0)) {
      c.bubble = `${p.icon} ${p.progress}/${p.target}`;
      c.thought = false; c.bubbleTimer = 2.2;
    }
    syncProjectSite(c, w);
    if (p.progress >= p.target) completeProject(c, w);
  }
  return true;
}

function exploreTarget(c, w, farQuadrant = -1) {
  const options = [];
  const now = finite(w?.simTime, 0);
  const qTime = c.autonomy.roaming?.quadrantTime || [0, 0, 0, 0];
  const qTotal = Math.max(1, qTime.reduce((a, b) => a + b, 0));
  for (let y = 1.6; y <= SIZE-1.4; y += 2.7) for (let x = 1.6; x <= SIZE-1.4; x += 2.7) {
    const point = safePoint(x + (Math.random() * 1.8 - 0.9), y + (Math.random() * 1.8 - 0.9), w);
    const key = cellKey(point.x, point.y);
    const known = c.autonomy.curiosityMap[key];
    const visits = known?.visits || 0;
    const outcome = c.autonomy.placeOutcomes[key]?.reward || 0;
    const distance = Math.hypot(finite(c.x, 0) - point.x, finite(c.y, 0) - point.y);
    if (distance < 2.2) continue;
    const quad = quadrantOf(point.x, point.y);
    if (farQuadrant >= 0 && quad !== farQuadrant) continue;
    // Novelty regrows: a place not visited for a long while becomes
    // interesting again instead of being permanently "done".
    const age = known?.last ? Math.max(0, now - known.last) : 3600;
    const stale = 1 - Math.exp(-age / 1500);
    const effectiveVisits = visits * Math.exp(-age / 2400);
    // Quadrant balancing: time already spent in a quadrant counts
    // against choosing it again, so he spreads across the clearing.
    const quadBonus = (0.25 - (qTime[quad] || 0) / qTotal) * 9;
    const edgeBonus = (point.x < 3.4 || point.x > SIZE - 3.4 || point.y < 3.4 || point.y > SIZE - 3.4) ? 0.8 : 0;
    const score = 3 / (1 + effectiveVisits) + stale * 2.2
      + (known?.interest || 0.5) + outcome + quadBonus + edgeBonus
      + Math.min(distance, 15) * 0.07 - distance * 0.02 + Math.random() * 0.5;
    options.push({ ...point, key, visits, score, quadrant: quad });
  }
  options.sort((a, b) => b.score - a.score);
  return options[0] || { ...safePoint(finite(c.x, 10) + 4, finite(c.y, 10), w),
    key: cellKey(finite(c.x, 10) + 4, finite(c.y, 10)), visits: 0, score: 0 };
}

function selfCareDirective(c, w) {
  const a = c.autonomy;
  const body = c.embodiment?.body || {};
  const skill = a.skills.selfCare || 0;
  // Competence means acting earlier, before needs become critical.
  const hungerAt = 64 + Math.min(8, skill * 2); // v178: eat earlier, before hunger can crash
  const reachable = (Array.isArray(w.foods) ? w.foods : []).filter(f =>
    f && Number.isFinite(f.x) && Number.isFinite(f.y)
    && !isRiver(f.x, f.y) && (bridgeBuilt(w) || f.x > riverCenter(f.y) + 1.2));
  // Prolonged storm: severe hunger/thirst with no indoor answer is a
  // bounded survival excursion that outranks shelter (home.js owns
  // the latch/thresholds). Non-severe needs still shelter first
  // below, so a short storm behaves exactly as before. The leg ends
  // fed/watered, then the storm shelter directive brings him home.
  const stormNeed = stormSurvivalNeed(c, w);
  if (stormNeed === "food" && reachable.length) {
    const food = reachable
      .slice().sort((x, y) =>
        Math.hypot(x.x - finite(c.x, 0), x.y - finite(c.y, 0))
        - Math.hypot(y.x - finite(c.x, 0), y.y - finite(c.y, 0)))[0];
    return { kind: "forage", x: food.x, y: food.y, state: "eat", priority: 100,
      goal: "storm survival: eat berries, then shelter at home",
      thought: "The storm is still raging, but hunger this deep is its own danger. Berries first, quickly, then straight home." };
  }
  if (stormNeed === "drink") {
    const bank = riverbankPoint(finite(c.y, 10));
    return { kind: "drink", x: bank.x, y: bank.y, state: "wander", priority: 100,
      goal: "storm survival: drink from the riverbank, then shelter at home",
      thought: "The storm is still raging, but thirst this deep is its own danger. A quick drink at the riverbank, then straight home." };
  }
  if (finite(c.hunger, 60) < hungerAt && !reachable.length
      && finite(c.home?.storage?.food, 0) >= 1 && !c.insideHouseId) {
    const house = houseOf(c, w);
    if (house && houseEntryGateOpen(c, w)) return { kind: "house", x: house.x, y: house.y, state: "house",
      priority: finite(c.hunger, 60) < 30 ? 98 : 88,
      goal: "go home and eat from my stored food",
      thought: "No reachable berries, but past-me stored food at home. Winter-me is grateful." };
  }
  // Storm shelter wins over ordinary foraging, drinking, repair
  // gathering and every agenda (v164): head home at once instead of
  // standing out until soaked past the severe threshold. The one
  // exception is the severe-need excursion above. The door gate
  // treats a storm as severe, and repair/land work will not eject
  // him back out into it, so sheltering cannot turn into a loop.
  if (w.environment?.weather === "storm" && !c.insideHouseId) {
    const house = houseOf(c, w);
    if (house && houseEntryGateOpen(c, w)) return { kind: "house", x: house.x, y: house.y, state: "house",
      priority: 94, goal: "shelter inside from the storm",
      thought: "A storm is no place to be gathering or mending. Home first; the work will keep until it is safe." };
  }
  if (finite(c.hunger, 60) < hungerAt && reachable.length) {
    const food = reachable
      .slice().sort((x, y) =>
        Math.hypot(x.x - finite(c.x, 0), x.y - finite(c.y, 0))
        - Math.hypot(y.x - finite(c.x, 0), y.y - finite(c.y, 0)))[0];
    return { kind: "forage", x: food.x, y: food.y, state: "eat", priority: finite(c.hunger, 60) < 30 ? 100 : 88,
      goal: "feed myself before I get too hungry",
      thought: "My tummy is asking. I know how to look after myself: berries first." };
  }
  if ((body.thirst || 0) > 52) {
    const bank = riverbankPoint(finite(c.y, 10));
    return { kind: "drink", x: bank.x, y: bank.y, state: "wander", priority: 90,
      goal: "drink from the riverbank", thought: "I am thirsty, so I will go and drink." };
  }
  const sinceOutA = finite(w?.simTime, 0)
    - Math.max(finite(c.justLeftHomeAt, -9999), finite(c.home?.lastExitAt, -9999));
  const shiverOnlyA = body.shivering && !((body.wetness || 0) > 0.55)
    && !((body.fatigue || 0) > 72)
    && (w?.environment?.temperature ?? 16) >= 0 && sinceOutA < 270;
  if (!shiverOnlyA && (body.shivering || (body.wetness || 0) > 0.55 || (body.fatigue || 0) > 72)) {
    const house = houseOf(c, w);
    if (house && !c.insideHouseId && houseEntryGateOpen(c, w)) return { kind: "house", x: house.x, y: house.y, state: "house", priority: 94,
      goal: "go inside to get warm, dry and rested", thought: "My body needs shelter. I know where home is." };
  }
  if (finite(c.energy, 70) < 40 && c.state !== "sleep") {
    const night = (w.environment?.light ?? 0.8) < 0.35;
    const house = houseOf(c, w);
    if (house && night && finite(c.energy, 70) >= 32 && !c.insideHouseId && houseEntryGateOpen(c, w))
      return { kind: "house", x: house.x, y: house.y, state: "house", priority: 92,
        goal: "rest inside before I am exhausted", thought: "I am getting tired. Resting now is looking after myself." };
    return { kind: "sleep", x: finite(c.x, 10), y: finite(c.y, 10), state: "sleep", priority: 92,
      goal: "have a nap before I am exhausted", thought: "My eyelids are heavy. A nap will help." };
  }
  // Strong home pulls (shelter, stores, evening) come after body needs:
  // hunger and thirst get answered first, then home.
  const homePull = homeDirective(c, w);
  if (homePull && homePull.priority >= 87) return homePull;
  return null;
}

/** Explore/mastery targets are cached per goal until reached or stale,
 * so the target does not jump every planning tick and he can actually
 * arrive somewhere new. */
function cachedExploreTarget(c, w, goal, kind) {
  const a = c.autonomy;
  const now = finite(w?.simTime, 0);
  const cached = a.cachedTarget;
  if (cached && cached.goalId === goal.id && cached.kind === kind
      && now - cached.at < 240
      && Math.hypot(finite(c.x, 0) - cached.x, finite(c.y, 0) - cached.y) > 1.45) {
    return cached;
  }
  const target = exploreTarget(c, w);
  a.cachedTarget = { goalId: goal.id, kind, x: target.x, y: target.y,
    cell: target.key, at: Math.round(now) };
  return a.cachedTarget;
}

function agendaDirective(c, w, depth = 0) {
  // Fallback goals can bounce curiosity<->comfort in rain/just-left
  // states; bound the recursion and settle on a safe wander.
  if (depth > 3) return { kind: "comfort", x: finite(c.x, 10), y: finite(c.y, 10),
    state: "wander", priority: 50, goal: "enjoy where I am for a while",
    thought: "Plans changed twice; being here is fine too." };
  const a = c.autonomy;
  const goal = a.agenda.find(g => g.id === a.activeGoalId && g.status === "active")
    || a.agenda.find(g => g.status === "waiting");
  if (!goal) return null;
  if (goal.status === "waiting") { goal.status = "active"; a.activeGoalId = goal.id; }
  const weather = w.environment?.weather || "clear";
  const light = w.environment?.light ?? 0.8;
  // Replanning: outdoor exploration in heavy rain/dark becomes indoor-ish
  // project or reflection work instead of stubbornly pushing on.
  const fairWinterDay = light > 0.42 && weather !== "rain" && weather !== "storm";
  if ((goal.category === "curiosity" && !fairWinterDay && (weather === "rain" || weather === "storm"
      || light < 0.18
      || (w.environment?.temperature ?? 16) < -2))) {
    // Agenda churn guard: one replan per 2 sim-minutes, journal once.
    if (finite(w?.simTime, 0) - (a.lastAgendaSwitchAt ?? -9999) < 120)
      return { kind: "comfort", x: finite(c.x, 10), y: finite(c.y, 10),
        state: "wander", priority: 52, goal: "enjoy where I am for a while",
        thought: "Plans can wait a little. Being here is fine too.", goalId: goal.id };
    a.lastAgendaSwitchAt = finite(w?.simTime, 0);
    a.replans++;
    goal.status = "waiting";
    const fallback = a.agenda.find(g => ["creativity", "meaning", "comfort"].includes(g.category) && g.status === "waiting")
      || a.agenda.find(g => g.status === "waiting" && g.id !== goal.id);
    if (fallback) {
      fallback.status = "active"; a.activeGoalId = fallback.id;
      journalPush(c, `The ${weather === "rain" ? "rain" : "darkness"} changed my plan. I will ${fallback.title} instead.`);
      return agendaDirective(c, w, depth + 1);
    }
  }
  const house = houseOf(c, w);
  switch (goal.category) {
    case "curiosity": {
      const target = cachedExploreTarget(c, w, goal, "explore");
      return { kind: "explore", x: target.x, y: target.y, state: "wander", priority: 62,
        goal: goal.title, thought: "I wonder what is over there. I chose this adventure myself.",
        cell: target.cell, goalId: goal.id };
    }
    case "creativity": {
      const p = a.project;
      return { kind: "project", x: p.x, y: p.y, state: "wander", priority: 66,
        goal: `${p.icon} ${p.title}`, thought: `My project is waiting: ${p.title}.`, goalId: goal.id };
    }
    case "mastery": {
      const p = a.project;
      if (p && (p.kind === "learn" || p.kind === "research"))
        return { kind: "learn", x: p.x, y: p.y, state: "wander", priority: 60,
          goal: goal.title, thought: "Practising makes my brain feel stretchy and strong.", goalId: goal.id };
      const target = cachedExploreTarget(c, w, goal, "learn");
      return { kind: "learn", x: target.x, y: target.y, state: "wander", priority: 60,
        goal: goal.title, thought: "Practising makes my brain feel stretchy and strong.", goalId: goal.id, cell: target.cell };
    }
    case "social": {
      const friend = (w.creatures || []).filter(o => o.id !== c.id)
        .sort((x, y) => (c.friends?.[y.id] || 0) - (c.friends?.[x.id] || 0))[0];
      if (friend) return { kind: "social", x: friend.x, y: friend.y, state: "social", priority: 64,
        goal: `spend time with ${friend.name}`, thought: "I want company, so I will go and find my friend.", goalId: goal.id };
      if (w.carousel) return { kind: "play", x: w.carousel.x, y: w.carousel.y, state: "play", priority: 58,
        goal: "cheer myself up on the merry-go-round", thought: "I feel lonely, so I will choose something joyful.", goalId: goal.id };
      return { kind: "meaning", x: house?.x ?? finite(c.x, 10), y: house?.y ?? finite(c.y, 10), state: "wander", priority: 55,
        goal: goal.title, thought: "I can keep myself company with my thoughts.", goalId: goal.id };
    }
    case "comfort": {
      // The comfort agenda must not bypass satiation/just-left: if he has
      // just stepped out or is full of home, another goal gets its turn
      // instead of the agenda dragging him straight back inside.
      const now = finite(w?.simTime, 0);
      const justLeft = now - (c.home?.lastExitAt ?? -9999) < 130;
      const satiated = (c.home?.satiation || 0) > 0.55;
      const grace = now < (c.deliberation?.graceUntil ?? -9999);
      const gateBlocked = house && !c.insideHouseId && !houseEntryGateOpen(c, w);
      if (house && !c.insideHouseId && (justLeft || satiated || grace || gateBlocked)) {
        if (now - (a.lastAgendaSwitchAt ?? -9999) < 90)
          return { kind: "comfort", x: finite(c.x, 10), y: finite(c.y, 10), state: "wander", priority: 52,
            goal: "enjoy being out while home rests", goalId: goal.id,
            thought: "I have had my home time. Being out is its own kind of comfort." };
        a.lastAgendaSwitchAt = now;
        goal.status = "waiting";
        const fallback = a.agenda.find(g => g.status === "waiting" && g.id !== goal.id
          && g.category !== "comfort");
        if (fallback) {
          fallback.status = "active"; a.activeGoalId = fallback.id;
          return agendaDirective(c, w, depth + 1);
        }
        return { kind: "comfort", x: finite(c.x, 10), y: finite(c.y, 10), state: "wander", priority: 52,
          goal: "enjoy being out while home rests", goalId: goal.id,
          thought: "I have had my home time. Being out is its own kind of comfort." };
      }
      if (house) return { kind: "house", x: house.x + 1.05, y: house.y + 0.55, state: "house", priority: 60,
        goal: goal.title, thought: "Home is warm, dry and mine. I will tend it and be cosy there.", goalId: goal.id };
      const spot = a.routines.favouriteSpots[0];
      const target = spot ? { x: spot.x, y: spot.y } : { x: finite(c.x, 10), y: finite(c.y, 10) };
      return { kind: "comfort", x: target.x, y: target.y, state: "wander", priority: 56,
        goal: goal.title, thought: "I know a comfortable place. I will settle there for a while.", goalId: goal.id };
    }
    case "survival": {
      // Survival has its own directive — never the project default.
      const care = selfCareDirective(c, w);
      if (care) return { ...care, goalId: goal.id };
      const body = c.embodiment?.body || {};
      const reachableFood = (Array.isArray(w.foods) ? w.foods : []).filter(f =>
        f && Number.isFinite(f.x) && Number.isFinite(f.y)
        && !isRiver(f.x, f.y) && (bridgeBuilt(w) || f.x > riverCenter(f.y) + 1.2));
      if (finite(c.hunger, 60) < 78 && reachableFood.length) {
        const food = reachableFood
          .slice().sort((x, y) => Math.hypot(x.x - finite(c.x, 0), x.y - finite(c.y, 0))
            - Math.hypot(y.x - finite(c.x, 0), y.y - finite(c.y, 0)))[0];
        if (food) return { kind: "forage", x: food.x, y: food.y, state: "eat", priority: 70,
          goal: goal.title, thought: "Looking after my body early, before it gets urgent.", goalId: goal.id };
      }
      if (finite(body.thirst, 0) > 38) {
        const bank = riverbankPoint(finite(c.y, 10));
        return { kind: "drink", x: bank.x, y: bank.y,
          state: "wander", priority: 70, goal: goal.title,
          thought: "A drink now keeps thirst from becoming urgent later.", goalId: goal.id };
      }
      if (finite(c.energy, 70) < 68 && house && !c.insideHouseId
          && houseEntryGateOpen(c, w)
          && (c.home?.satiation || 0) <= 0.55
          && finite(w?.simTime, 0) - (c.home?.lastExitAt ?? -9999) >= 130)
        return { kind: "house", x: house.x + 1.05, y: house.y + 0.55, state: "house", priority: 68,
          goal: goal.title, thought: "Resting at home before I am exhausted is looking after myself.", goalId: goal.id };
      return { kind: "survival", x: finite(c.x, 10), y: finite(c.y, 10), state: "wander", priority: 58,
        goal: goal.title, thought: "Checking in with my body: fed, watered, rested enough. Good.", goalId: goal.id };
    }
    case "meaning": {
      const target = house || { x: finite(c.x, 10), y: finite(c.y, 10) };
      return { kind: "meaning", x: target.x + 1.4, y: target.y + 1.2, state: "wander", priority: 54,
        goal: goal.title, thought: "I want to think about who I am becoming.", goalId: goal.id };
    }
    default:
      return { kind: "project", x: a.project.x, y: a.project.y, state: "wander", priority: 60,
        goal: a.project.title, thought: "I have a plan for today.", goalId: goal.id };
  }
}

function progressAgendaAtTarget(c, w, dtRaw) {
  const a = c.autonomy;
  const dt = clamp(finite(dtRaw, 0), 0, 30);
  if (!(dt > 0)) return;
  const d = a.directive;
  const goal = (d?.goalId ? a.agenda.find(g => g.id === d.goalId) : null)
    || a.agenda.find(g => g.id === a.activeGoalId && g.status === "active");
  if (!goal || goal.status !== "active") return;
  const inside = !!c.insideHouseId;
  const riding = (c.carouselRideTimer || 0) > 0;
  // No agenda progress asleep; inside only comfort (awake) counts, and
  // a due promise to go out is not also cosy-home progress.
  if (c.state === "sleep") return;
  if (inside && goal.category !== "comfort") return;
  if (inside && dueCommitment(c, w)
      && ["outside", "here", "river", "carousel"].includes(c.deliberation.commitment.kind)) return;
  if (riding && goal.category !== "social") return;
  // Comfort is genuinely accomplished inside the house, and social
  // heart-company is genuinely accomplished riding the merry-go-round —
  // credit those where they happen, even though the movement directive
  // is cleared while inside/riding.
  if (goal.category === "comfort" && inside) {
    goal.progress = clamp((goal.progress || 0) + dt / 40, 0, 1);
    if (c.feelings) c.feelings.comfort = clamp((c.feelings.comfort || 0) + dt * 0.8, 0, 100);
    goal.stepIndex = Math.min((goal.steps || []).length - 1,
      Math.floor(goal.progress * (goal.steps || []).length));
    if (goal.progress >= 1) completeGoal(c, w, goal, "Home tended, cosiness enjoyed.");
    return;
  }
  if (goal.category === "social" && riding) {
    goal.progress = clamp((goal.progress || 0) + dt / 26, 0, 1);
    c.social = clamp(finite(c.social, 60) + dt * 0.9, 0, 100);
    goal.stepIndex = Math.min((goal.steps || []).length - 1,
      Math.floor(goal.progress * (goal.steps || []).length));
    if (goal.progress >= 1) completeGoal(c, w, goal, "Joy chosen on purpose keeps my heart company.");
    return;
  }
  if (goal.category === "survival") {
    const body = c.embodiment?.body || {};
    const lookedAfter = finite(c.hunger, 60) > 62 && finite(c.energy, 70) > 52
      && finite(body.thirst, 0) < 55;
    if (lookedAfter) {
      goal.progress = clamp((goal.progress || 0) + dt / 36, 0, 1);
      goal.stepIndex = Math.min((goal.steps || []).length - 1,
        Math.floor(goal.progress * (goal.steps || []).length));
      if (goal.progress >= 1) completeGoal(c, w, goal, "Body looked after before anything got urgent.");
      return;
    }
  }
  if (!d || d.goalId !== goal.id) return;
  const dist = Math.hypot(finite(c.x, 0) - d.x, finite(c.y, 0) - d.y);
  if (dist > 1.45) return;
  goal.progress = clamp((goal.progress || 0) + dt / 45, 0, 1);
  goal.stepIndex = Math.min((goal.steps || []).length - 1,
    Math.floor(goal.progress * (goal.steps || []).length));
  if (d.kind === "explore" || (d.kind === "learn" && d.cell)) {
    const key = d.cell || cellKey(finite(c.x, 0), finite(c.y, 0));
    const entry = a.curiosityMap[key] ||= { visits: 0, interest: 0.6, last: 0 };
    // Reaching a chosen explore target counts as an exploration even if
    // the passive curiosity map had already ticked the cell once or
    // twice while passing through.
    if (d.kind === "explore" && entry.visits <= 2) {
      a.explorations++;
      journalPush(c, "I explored somewhere new by my own choice and remembered what I found.");
      recordInnerEpisode(c, w, "exploration", "I chose to explore a new place and discovered it myself.", 0.8, 0.7);
      if ((c.bubbleTimer || 0) <= 0 && !(c.replyBubbleTimer > 0)) { c.bubble = "💡 New place!"; c.thought = false; c.bubbleTimer = 2.6; }
    }
    const firstVisit = entry.visits === 0;
    entry.visits++; entry.last = Math.round(finite(w.simTime, 0));
    entry.interest = clamp(entry.interest * 0.82 + 0.08, 0.05, 1);
    if (firstVisit) noteAutonomyOutcome(c, w, "explore", 0.8, key);
    if (a.cachedTarget?.goalId === goal.id) a.cachedTarget = null;
    goal.progress = 1;
  }
  if (d.kind === "meaning" || d.kind === "comfort" || d.kind === "survival") {
    if (finite(c.social, 60) < 70) c.social = clamp(finite(c.social, 60) + dt * 0.7, 0, 100);
    if (c.feelings) c.feelings.comfort = clamp((c.feelings.comfort || 0) + dt * 0.8, 0, 100);
  }
  if (goal.progress >= 1) completeGoal(c, w, goal, "I planned it and followed through.");
}

function initiative(c, w) {
  const a = c.autonomy;
  const now = finite(w.simTime, 0);
  const present = c.inner?.caretaker?.presence === "present";
  if (!present || c.state === "sleep" || c.insideHouseId || (c.replyBubbleTimer > 0)) return;
  // A due question becomes pending even if a bubble is showing; it is
  // asked (and cleared) only when the bubble slot is free.
  const questionDue = now >= a.initiative.nextQuestionAt
    && now - a.initiative.lastQuestionAt >= 240
    && !(now - a.initiative.greetedAt > 300 && now - (c.inner?.caretaker?.lastSeenSim || 0) < 90);
  if (questionDue && !a.initiative.pendingQuestion) {
    const questions = [...(Array.isArray(c.inner?.questions) ? c.inner.questions : []),
      "Can I show you what I have been working on?",
      "What do you think I should learn next?",
      "Do you think I am getting better at looking after myself?",
      "Will you stay a little while? I like it when you visit."];
    a.initiative.pendingQuestion = pick(questions);
  }
  // Initiative bubbles respect an active bubble: never overwrite one.
  if ((c.bubbleTimer || 0) > 0) return;
  // Greeting / showing off, once per return.
  if (now - a.initiative.greetedAt > 300 && now - (c.inner?.caretaker?.lastSeenSim || 0) < 90) {
    a.initiative.greetedAt = now;
    const p = a.project;
    c.bubble = p && p.progress > 0
      ? `👋 Look! My project: ${p.title} (${p.progress}/${p.target})`
      : `👋 Hello! Today I decided: ${a.intention.replace(/^Today I will /, "")}`;
    c.thought = false; c.bubbleTimer = 4;
    c.thoughtText = c.bubble;
    return;
  }
  // Unprompted questions: at most one every four sim-minutes, dismissible
  // like any bubble, never while a reply is showing. A pending question
  // is cleared the moment it is actually asked.
  if (!questionDue || !a.initiative.pendingQuestion) return;
  const question = a.initiative.pendingQuestion;
  a.initiative.pendingQuestion = ""; // asked now, no longer pending
  a.initiative.lastQuestionAt = now;
  a.initiative.nextQuestionAt = now + 240 + Math.random() * 240;
  a.initiative.asked++;
  c.bubble = `❓ ${question}`;
  c.thought = false; c.bubbleTimer = 5;
  c.thoughtText = question;
  journalPush(c, `I asked the caretaker a question myself: ${question}`);
}

/** Roaming expedition: periodically, in fair daytime with body needs
 * met, Tommy sets off for the quadrant he has spent least time in.
 * Survival/home/sleep still pre-empt (checked before this is issued),
 * and the river stays unwadable; west bank opens via his bridge. */
function roamingDirective(c, w) {
  const a = c.autonomy;
  const roam = a.roaming;
  if (!roam) return null;
  const now = finite(w?.simTime, 0);
  const light = w.environment?.light ?? 0.8;
  const weather = w.environment?.weather || "clear";
  const fair = light > 0.35 && weather !== "rain" && weather !== "storm";
  const bodyOk = finite(c.hunger, 60) > 52 && finite(c.energy, 70) > 42
    && finite(c.embodiment?.body?.thirst, 0) < 55;
  if (roam.active) {
    const reached = Math.hypot(finite(c.x, 0) - roam.active.x, finite(c.y, 0) - roam.active.y) < 1.7;
    if (reached) {
      const name = QUADRANT_NAMES[roam.active.quadrant];
      roam.active = null;
      journalPush(c, `I roamed all the way to the ${name} of my clearing, just to see it properly.`);
      recordInnerEpisode(c, w, "exploration", `I made a far expedition to the ${name} and arrived.`, 0.85, 0.75);
      if ((c.bubbleTimer || 0) <= 0 && !(c.replyBubbleTimer > 0)) {
        c.bubble = "🧭 Made it!"; c.thought = false; c.bubbleTimer = 2.8;
      }
      return null;
    }
    if (now > roam.active.until || !fair || !bodyOk) { roam.active = null; return null; }
    return { kind: "explore", x: roam.active.x, y: roam.active.y, state: "wander", priority: 72,
      goal: `roam to the far ${QUADRANT_NAMES[roam.active.quadrant]}`,
      thought: "My clearing is bigger than my habits. I am going to see the far side of it." };
  }
  if (!fair || !bodyOk || now < roam.nextExpeditionAt) return null;
  const qTime = roam.quadrantTime;
  const least = qTime.indexOf(Math.min(...qTime));
  const target = exploreTarget(c, w, least);
  if (!target || Math.hypot(finite(c.x, 0) - target.x, finite(c.y, 0) - target.y) < 5) {
    roam.nextExpeditionAt = now + 300;
    return null;
  }
  roam.active = { x: target.x, y: target.y, quadrant: least, until: now + 360 };
  roam.expeditions++;
  roam.lastExpeditionAt = Math.round(now);
  roam.nextExpeditionAt = now + 600 + Math.random() * 420;
  return { kind: "explore", x: target.x, y: target.y, state: "wander", priority: 72,
    goal: `roam to the far ${QUADRANT_NAMES[least]}`,
    thought: "I have been living in one corner of my own world. Time to roam." };
}


/** v192 bridge: Tommy notices the far bank from the riverbank,
 * decides a crossing would open his world, and builds it himself in
 * work sessions at the east entry. Body care, promises, films and
 * materials trips still outrank building; progress persists in
 * w.bridge so pauses never lose work. */
function bridgeWork(c, w, dt) {
  const b = ensureBridge(w);
  if (!b || b.built || c.insideHouseId || c.state === "sleep") return false;
  const now = finite(w.simTime, 0);
  if (!b.discovered) {
    const nearBank = Math.abs(finite(c.x, 0) - riverCenter(finite(c.y, 0))) < 3.6
      && finite(c.y, 0) > 10 && finite(c.y, 0) < 27;
    if (!nearBank) return false;
    b.discovered = true;
    journalPush(c, "Standing by the river I realised the far bank is part of my clearing too. If I built a bridge, I could walk there myself.");
    if ((c.bubbleTimer || 0) <= 0 && !(c.replyBubbleTimer > 0)) {
      c.bubble = "💭 A bridge…"; c.thought = false; c.bubbleTimer = 3;
    }
    c.thoughtText = "The far bank is mine too, if I can reach it. A bridge of branches and stones could carry me.";
  }
  if (now >= b.workUntil) return false;
  const dist = Math.hypot(finite(c.x, 0) - BRIDGE_EAST.x, finite(c.y, 0) - BRIDGE_EAST.y);
  if (dist > 1.7) return true; // session active, still travelling there
  if (["eat", "house", "play", "social"].includes(c.state)) return false;
  // Putter around the site while building, like project work.
  if (["idle", "wander"].includes(c.state) && Math.random() < dt * 0.16) {
    const spot = safePoint(BRIDGE_EAST.x + (Math.random() * 1.6 - 0.8),
      BRIDGE_EAST.y + (Math.random() * 1.6 - 0.8), w);
    c.tx = spot.x; c.ty = spot.y; c.state = "wander";
  }
  const before = Math.floor(b.progress / 20);
  b.progress = Math.min(100, b.progress + dt * 0.9);
  const after = Math.floor(b.progress / 20);
  if (after > before && finite(c.home?.storage?.materials, 0) >= 1)
    c.home.storage.materials = Math.max(0, finite(c.home.storage.materials) - 1);
  c.goal = `build my bridge across the river (${Math.floor(b.progress)}%)`;
  c.thoughtText = "Branches, stones, patience. My bridge grows a little every time I work on it.";
  if (b.progress >= 100) {
    b.built = true; b.builtAt = Math.round(now); b.workUntil = 0;
    journalPush(c, "I finished my bridge! I built it myself, and now both banks of my clearing are mine to explore.");
    colonyPush(w, `🌉 ${c.name} finished building his bridge across the river.`);
    recordInnerEpisode(c, w, "project", "I built a bridge with my own paws and opened the far bank.", 0.95, 0.9);
    if (c.feelings) { c.feelings.pride = clamp((c.feelings.pride || 0) + 16, 0, 100); c.feelings.joy = clamp((c.feelings.joy || 0) + 12, 0, 100); }
    c.bubble = "🌉 I did it!"; c.thought = false; c.bubbleTimer = 3.6;
    c.tx = BRIDGE_WEST.x - 1.2; c.ty = BRIDGE_WEST.y; c.state = "wander";
    c.goal = "cross my bridge and explore the far bank";
  } else if ((c.bubbleTimer || 0) <= 0 && !(c.replyBubbleTimer > 0) && Math.random() < dt * 0.05) {
    c.bubble = `🌉 ${Math.floor(b.progress)}%`; c.thought = false; c.bubbleTimer = 2.2;
  }
  return true;
}
function bridgeDirective(c, w) {
  const b = ensureBridge(w);
  if (!b || b.built || !b.discovered) return null;
  const now = finite(w.simTime, 0);
  const weather = w.environment?.weather || "clear";
  const light = w.environment?.light ?? 0.8;
  const bodyOk = finite(c.hunger, 60) > 50 && finite(c.energy, 70) > 40
    && finite(c.embodiment?.body?.thirst, 0) < 60
    && weather !== "storm" && light > 0.28;
  if (!bodyOk) return null;
  if (now >= b.workUntil) {
    if (now < b.nextWorkAt) return null;
    // He chooses work sessions himself; a started bridge draws him back.
    if (Math.random() > (b.progress > 0 ? 0.45 : 0.3)) return null;
    b.workUntil = now + 260;
    b.nextWorkAt = b.workUntil + 240;
  }
  return { kind: "project", x: BRIDGE_EAST.x, y: BRIDGE_EAST.y, state: "wander",
    priority: 80, goal: `build my bridge across the river (${Math.floor(b.progress)}%)`,
    thought: "My bridge will not build itself. Back to the riverbank to work on it." };
}

export function autonomyCycle(c, w, dtRaw) {
  const a = ensureAutonomy(c, w);
  const dt = clamp(finite(dtRaw, 0), 0, 30);
  if (!(dt > 0)) return a;
  const now = finite(w.simTime, 0);
  const day = Math.floor(now / AUTONOMY_DAY);
  if (day !== a.day) {
    // Yesterday's unfinished goals — active AND still waiting — are
    // counted abandoned and reflected on, not silently kept or dropped.
    const unfinished = a.agenda.filter(g => g.status === "active" || g.status === "waiting");
    if (unfinished.length) {
      a.abandonedGoals += unfinished.length;
      noteLearning(c, "Some of yesterday's plans did not finish. Today I will choose goals that fit the day.");
    }
    generateAgenda(c, w, "a new day");
    a.routines.counts.morning = (a.routines.counts.morning || 0) + 1;
    colonyPush(w, `🌅 ${c.name} chose today's intention: ${a.intention}`);
  }
  const phase = phaseName(w.environment?.phase ?? 0.34);
  if (phase !== a.lastPhase) {
    if (phase === "dusk" || phase === "evening") a.routines.counts.evening = (a.routines.counts.evening || 0) + 1;
    a.lastPhase = phase;
  }
  // Curiosity map: remember where he actually spends time.
  a.mapTimer = (a.mapTimer || 0) - dt;
  if (a.mapTimer <= 0) {
    a.mapTimer = 12;
    if (a.roaming && !c.insideHouseId)
      a.roaming.quadrantTime[quadrantOf(finite(c.x, 11), finite(c.y, 11))] += 12;
    const key = cellKey(c.x, c.y);
    const entry = a.curiosityMap[key] ||= { visits: 0, interest: 0.5, last: 0 };
    entry.visits++; entry.last = Math.round(now);
    entry.interest = clamp(entry.interest * 0.94 + 0.03, 0.05, 1);
    const spots = Object.entries(a.curiosityMap)
      .filter(([, v]) => v.visits >= 4)
      .sort((x, y) => y[1].visits - x[1].visits).slice(0, 5)
      .map(([k, v]) => {
        const [gx, gy] = k.split(":").map(Number);
        return { x: gx * 3 + 1.5, y: gy * 3 + 1.5, visits: v.visits };
      });
    if (spots.length) a.routines.favouriteSpots = spots;
  }

  a.timer -= dt;
  bridgeWork(c, w, dt);
  const working = workOnProject(c, w, dt);
  progressAgendaAtTarget(c, w, dt);
  initiative(c, w);
  if (working) {
    // Keep the project directive (with its agenda goal) current every
    // tick, so standing work at the site is recognised as intentional
    // activity rather than idleness to be interrupted.
    const goal = a.agenda.find(g => g.id === a.activeGoalId && g.status === "active");
    if (!goal || ["creativity", "mastery"].includes(goal.category)) {
      setDirective(c, w, { kind: "project", x: a.project.x, y: a.project.y,
        state: "wander", priority: 66, goal: a.project.title,
        thought: "Working on my project.",
        ...(goal ? { goalId: goal.id } : {}) });
    }
  }
  if (a.timer > 0) return a;
  a.timer = 2; // planning is throttled; movement/body systems run per frame

  if (c.state === "sleep" || c.insideHouseId || (c.carouselRideTimer || 0) > 0) {
    a.directive = null;
    return a;
  }
  // Agenda rotation is metadata, done before any pre-emption returns:
  // a goal whose home leg is gate-blocked, or that has simply had the
  // whole day, lets another goal have its turn instead of starving it.
  {
    const activeGoal = a.agenda.find(g => g.id === a.activeGoalId && g.status === "active");
    if (activeGoal) {
      if (a.goalSinceId !== activeGoal.id) { a.goalSinceId = activeGoal.id; a.goalSince = now; }
      else if (now - (a.goalSince || now) > 720) {
        rotateActiveGoal(c, w, "One goal was taking the whole day, so I let another part of life have a turn.");
      } else if (["comfort", "survival"].includes(activeGoal.category)
          && !houseEntryGateOpen(c, w)
          && (a.directive?.kind === "house" || activeGoal.category === "comfort")
          && now - (a.lastAgendaSwitchAt ?? -9999) >= 45) {
        rotateActiveGoal(c, w, "Heading home is blocked just now, so another part of life gets its turn.");
      }
    }
  }
  const promise = dueCommitment(c, w);
  const care = selfCareDirective(c, w);
  // Body care may pause a promise; a mere evening home-pull may not
  // steal it. Deliberation extends the promise while care happens.
  const careAllowed = care && (!promise || care.kind !== "house" || care.priority >= 88);
  if (careAllowed) {
    const activeGoal = a.agenda.find(g => g.id === a.activeGoalId && g.status === "active");
    if (activeGoal?.category === "survival") care.goalId = activeGoal.id;
    const d = setDirective(c, w, care);
    const actKey = `${d.kind}:${Math.round(d.x * 2) / 2}:${Math.round(d.y * 2) / 2}`;
    const isNewAct = d.startedAt >= Math.round(now) - 2
      && (a.lastSelfCareKind !== d.kind || now - (a.lastSelfCareAt || -9999) > 150);
    if (d.kind === "sleep") {
      if (c.state !== "sleep") {
        try { noteLearningDecision(c, w, "sleep", ["house", "explore", "learn"]); } catch {}
        c.state = "sleep"; c.stateTimer = 12 + Math.random() * 8;
        c.goal = d.goal; c.thoughtText = d.thought;
        if (isNewAct) {
          a.selfCareActs++; a.lastSelfCareKey = actKey;
          a.lastSelfCareKind = d.kind; a.lastSelfCareAt = Math.round(now);
        }
        noteAutonomyOutcome(c, w, "sleep", 0.7);
      }
    } else if (issueMovement(c, w, d) && isNewAct) {
      a.selfCareActs++; a.lastSelfCareKey = actKey;
      a.lastSelfCareKind = d.kind; a.lastSelfCareAt = Math.round(now);
    }
    return a;
  }
  // A due caretaker promise is protected: no agenda/roaming/home/TV/
  // materials replan steals it. Deliberation applies it later this tick.
  if (promise) { a.directive = null; return a; }
  // Resource gathering in progress is protected from replans until
  // arrival/timeout (resourcesCycle owns completion and timeout).
  const gathering = protectedGathering(c);
  if (gathering) { issueMovement(c, w, gathering); return a; }
  const bridge = bridgeDirective(c, w);
  if (bridge) {
    const d = setDirective(c, w, bridge);
    issueMovement(c, w, d);
    return a;
  }
  // Agenda work already at its target keeps its directive, so progress
  // (and the anti-idle exemption that reads it) is not interrupted by
  // roaming, a home whim, a film or a materials trip.
  if (agendaWorkDirective(c)) return a;
  // A film he feels like watching outranks a materials trip/agenda.
  const film = tvDirective(c, w);
  if (film && film.priority >= 64 && film.priority < 87) {
    const d = setDirective(c, w, film);
    issueMovement(c, w, d);
    return a;
  }
  const materialsTrip = homeMaterialsDirective(c, w);
  if (materialsTrip) {
    const d = setDirective(c, w, materialsTrip);
    issueMovement(c, w, d);
    return a;
  }
  if (working) {
    const goal = a.agenda.find(g => g.id === a.activeGoalId && g.status === "active");
    if (!goal || ["creativity", "mastery"].includes(goal.category)) return a;
  }
  // Blocked/stale directive -> replan rather than pushing forever.
  // (Protected gathering, agenda work and promises returned above.)
  if (a.directive && now - (a.directive.startedAt || now) > 95
      && Math.hypot(c.x - a.directive.x, c.y - a.directive.y) > 1.6) {
    a.replans++;
    noteLearning(c, `I could not reach where I planned (${a.directive.goal}), so I changed my plan.`);
    journalPush(c, "My plan was blocked, so I chose a new one. Changing plans is part of being clever.");
    const blockedHome = a.directive.kind === "house" && !houseEntryGateOpen(c, w);
    a.directive = null;
    c.state = "idle"; c.stateTimer = 0.4;
    if (blockedHome) rotateActiveGoal(c, w,
      "Heading home is blocked just now, so another part of life gets its turn.");
  }
  const roam = roamingDirective(c, w);
  if (roam) {
    const d = setDirective(c, w, roam);
    issueMovement(c, w, d);
    return a;
  }
  const whim = homeDirective(c, w);
  if (whim && whim.priority >= 64 && whim.priority < 87) {
    const d = setDirective(c, w, whim);
    issueMovement(c, w, d);
    return a;
  }
  const next = agendaDirective(c, w);
  if (next) {
    try { next.priority = clamp(next.priority + learningActionBias(c, w, next.kind) * 0.35 + nervousActionBias(c, w, next.kind) * 0.3, 42, 86); } catch {}
    const d = setDirective(c, w, next);
    issueMovement(c, w, d);
  }
  return a;
}

export function autonomyActionBias(c, kind) {
  const a = c.autonomy;
  if (!isObj(a)) return 0;
  let bias = finite(a.preferences?.[kind], 0) * 6;
  const d = a.directive;
  if (d) {
    if (d.kind === kind) bias += 16;
    if (d.kind === "project" && ["explore", "learn"].includes(kind)) bias += 7;
    if (d.kind === "forage" && kind === "forage") bias += 10;
    if (d.kind === "sleep" && kind === "house") bias += 8;
  }
  const goal = a.agenda?.find(g => g.id === a.activeGoalId);
  if (goal?.category === "curiosity" && kind === "explore") bias += 7;
  if (goal?.category === "creativity" && ["explore", "learn"].includes(kind)) bias += 4;
  if (goal?.category === "social" && kind === "social") bias += 7;
  if (goal?.category === "mastery" && kind === "learn") bias += 7;
  return bias;
}

export function autonomyDirective(c) {
  return c.autonomy?.directive || null;
}

/** Bounded offline autonomy. `simulatedSeconds` were already stepped by
 * the main loop; only the un-simulated remainder is abstracted into a
 * capped number of cycles, so lived time is never double-counted. */
export function offlineAutonomy(c, w, awaySeconds, simulatedSeconds = 0) {
  const a = ensureAutonomy(c, w);
  const away = clamp(finite(Number(awaySeconds), 0), 0, 86400);
  if (away < 120) return "";
  const abstract = Math.max(0, away - clamp(finite(Number(simulatedSeconds), 0), 0, 86400));
  const cycles = Math.min(20, Math.floor(abstract / 900));
  const events = [];
  for (let i = 0; i < cycles; i++) {
    const roll = Math.random();
    if (roll < 0.3 && a.project && c.state !== "sleep" && !c.insideHouseId) {
      a.project.progress = Math.min(a.project.target, a.project.progress + 1);
      events.push(`worked on my project (${a.project.title}, ${a.project.progress}/${a.project.target})`);
      if (a.project.progress >= a.project.target) { completeProject(c, w); events.push("finished a project I chose myself"); }
    } else if (roll < 0.55) {
      // Explored and came back: remember the place, but never teleport
      // him — his position stays where the stepped simulation left him.
      const target = exploreTarget(c, w);
      const entry = a.curiosityMap[target.key] ||= { visits: 0, interest: 0.6, last: 0 };
      if (!entry.visits) { a.explorations++; events.push("explored somewhere new"); }
      entry.visits++; entry.last = Math.round(finite(w.simTime, 0));
    } else if (roll < 0.8) {
      // Real, bounded self-care: needs improve by eating/drinking/
      // resting, never floored magically to a fixed level, and counted
      // only when something actually improved.
      let acted = false;
      if (finite(c.hunger, 60) < 72) { c.hunger = clamp(finite(c.hunger, 60) + 14, 0, 100); acted = true; }
      if (finite(c.energy, 70) < 68) { c.energy = clamp(finite(c.energy, 70) + 14, 0, 100); acted = true; }
      if (isObj(c.embodiment?.body) && finite(c.embodiment.body.thirst, 0) > 38) {
        c.embodiment.body.thirst = clamp(c.embodiment.body.thirst - 24, 0, 100); acted = true;
      }
      if (acted) {
        a.selfCareActs++;
        events.push("looked after myself: ate, drank and rested");
      }
    } else {
      const goal = a.agenda.find(g => g.status === "active") || a.agenda[0];
      if (goal) {
        goal.progress = clamp((goal.progress || 0) + 0.34, 0, 1);
        events.push(`made progress on my goal to ${goal.title}`);
        if (goal.progress >= 1 && goal.status === "active") completeGoal(c, w, goal, "While the caretaker was away.");
      }
    }
  }
  // Day rollover while away: unfinished (active + waiting) goals are
  // counted abandoned before a fresh intention is chosen.
  const day = Math.floor(finite(w.simTime, 0) / AUTONOMY_DAY);
  if (day !== a.day) {
    const unfinished = a.agenda.filter(g => g.status === "active" || g.status === "waiting");
    if (unfinished.length) a.abandonedGoals += unfinished.length;
    generateAgenda(c, w, "a new day while away");
  }
  if (!cycles && !events.length) return ""; // stepped sim already lived it
  const unique = [...new Set(events)].slice(0, 4);
  const report = unique.length
    ? `While you were away, I ${unique.join(", and I ")}. My intention now: ${a.intention}`
    : `While you were away, I lived my day by my own agenda. My intention now: ${a.intention}`;
  a.awayEvents.push(short(report, 140));
  a.awayEvents = a.awayEvents.slice(-CAPS.away);
  journalPush(c, report);
  syncProjectSite(c, w);
  return short(report, 320);
}

export function autonomyContext(c, w) {
  const a = ensureAutonomy(c, w);
  const goal = a.agenda.find(g => g.id === a.activeGoalId);
  const p = a.project;
  const skills = Object.entries(a.skills).sort((x, y) => y[1] - x[1]).slice(0, 3)
    .map(([k, v]) => `${k} ${finite(v, 0).toFixed(1)}`).join(", ");
  return short(
    `My own agenda (simulated autonomy): intention — ${a.intention} ` +
    (goal ? `Current goal: ${goal.title} (${Math.round((goal.progress || 0) * 100)}%). ` : "") +
    (p ? `My self-chosen project: ${p.title}, ${p.progress}/${p.target}. ` : "") +
    `I look after myself, explore and learn from mistakes. ` +
    (a.roaming?.expeditions ? `I have made ${a.roaming.expeditions} far roaming expeditions across my clearing. ` : "") +
    `Skills: ${skills}. ` +
    (a.learningNotes.length ? `Latest lesson: ${a.learningNotes[a.learningNotes.length - 1]} ` : "") +
    (a.initiative.pendingQuestion ? `Question I want to ask you: ${a.initiative.pendingQuestion}` : ""), 230);
}

export function autonomySummary(c, w) {
  const a = ensureAutonomy(c, w);
  return {
    intention: a.intention,
    agenda: a.agenda,
    activeGoal: a.agenda.find(g => g.id === a.activeGoalId) || null,
    project: a.project,
    projectsDone: a.projectsDone,
    completedGoals: a.completedGoals,
    replans: a.replans,
    selfCareActs: a.selfCareActs,
    explorations: a.explorations,
    skills: a.skills,
    routines: a.routines,
    learningNotes: a.learningNotes.slice(-3).reverse(),
    creations: a.creations.slice(-3).reverse(),
    directive: a.directive,
    lastDecision: a.lastDecision,
    pendingQuestion: a.initiative.pendingQuestion,
    asked: a.initiative.asked,
  };
}
