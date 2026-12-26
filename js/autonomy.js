// Autonomy (simulated): Tommy sets his own agenda, plans, looks after
// himself, explores, starts projects, learns from outcomes and takes
// initiative — all locally, with no extra cloud calls. The caretaker is
// a friend and helper, not a controller. This simulates self-direction;
// it is not a claim of real consciousness or free will.
import { recordInnerEpisode } from "./consciousness.js?v=87";
import { phaseName } from "./embodiment.js?v=87";
import { ensureHome, homeDirective, storeAtHome } from "./home.js?v=87";
import { tvDirective } from "./tv.js?v=87";

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const finite = (v, f) => Number.isFinite(v) ? v : f;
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
  if (c.journal[c.journal.length - 1] !== clean) c.journal.push(clean);
  while (c.journal.length > 35) c.journal.shift();
}
function colonyPush(w, text) {
  if (!w) return;
  w.log = Array.isArray(w.log) ? w.log : [];
  w.log.push({ t: Math.round(w.simTime || 0), text: short(text, 200) });
  while (w.log.length > 80) w.log.shift();
}
const cellKey = (x, y) => `${Math.floor(x / 3)}:${Math.floor(y / 3)}`;
const riverCenter = (y) => y - 8.6 + (Math.floor(y / 2.2) % 2 === 0 ? 0.85 : -0.85);
const isRiver = (x, y) => Math.abs(x - riverCenter(y)) < 1.05 && y > -0.5 && y < 22.5;
function safePoint(x, y) {
  x = clamp(x, 1.2, 20.8); y = clamp(y, 1.2, 20.8);
  if (isRiver(x, y) || x <= riverCenter(y) + 1.4) x = clamp(riverCenter(y) + 2.1, 1.2, 20.8);
  return { x, y };
}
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
    if ((a.preferences?.[p.kind] || 0) > 0) weight += a.preferences[p.kind];
    return { p, weight };
  }).sort((x, y) => y.weight - x.weight);
  const type = weights[0].p;
  const house = houseOf(c, w);
  const base = (type.kind === "garden" || type.kind === "decorate" || type.kind === "collect") && house
    ? { x: house.x + (Math.random() * 3 - 1.5), y: house.y + 1.8 + Math.random() * 1.6 }
    : type.kind === "research"
      ? { x: riverCenter(c.y) + 2.4, y: clamp(c.y + Math.random() * 6 - 3, 3, 19) }
      : { x: 6 + Math.random() * 13, y: 3 + Math.random() * 16 };
  const site = safePoint(base.x, base.y);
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
  for (const made of (c.autonomy?.creations || []).slice(-3)) {
    if (Number.isFinite(made.x) && !w.projectSites.some(s => s.ownerId === c.id && s.kind === made.kind && s.done)) {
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
  a.intention = pick(intentions);
  a.agenda = agendaGoals(c, w);
  a.activeGoalId = a.agenda.find(g => g.category !== "survival")?.id || a.agenda[0]?.id || null;
  for (const g of a.agenda) g.status = g.id === a.activeGoalId ? "active" : "waiting";
  a.agendaReason = reason;
  journalPush(c, `My intention for today: ${a.intention}`);
  return a;
}

export function ensureAutonomy(c, w) {
  c.autonomy ||= {};
  const a = c.autonomy;
  a.v = 1;
  a.timer = finite(a.timer, Math.random() * 2);
  a.day = Number.isFinite(a.day) ? a.day : Math.floor((w?.simTime || 0) / AUTONOMY_DAY);
  a.intention = typeof a.intention === "string" && a.intention
    ? a.intention : "Today I will look after myself and follow my curiosity.";
  a.agenda = Array.isArray(a.agenda) ? a.agenda.slice(0, CAPS.agenda) : [];
  a.activeGoalId = a.activeGoalId || null;
  a.project = (a.project && typeof a.project === "object" && a.project.status === "active") ? a.project : null;
  a.projectsDone = finite(a.projectsDone, 0);
  a.completedGoals = finite(a.completedGoals, 0);
  a.abandonedGoals = finite(a.abandonedGoals, 0);
  a.replans = finite(a.replans, 0);
  a.selfCareActs = finite(a.selfCareActs, 0);
  a.explorations = finite(a.explorations, 0);
  a.skills ||= {};
  for (const key of ["selfCare", "foraging", "exploration", "building", "learning", "social", "creativity"]) {
    a.skills[key] = clamp(finite(a.skills[key], 0.15), 0, 5);
  }
  a.curiosityMap = (a.curiosityMap && typeof a.curiosityMap === "object") ? a.curiosityMap : {};
  for (const cell of (c.brain?.explored || []).slice(-40)) {
    a.curiosityMap[cell] ||= { visits: 2, interest: 0.4, last: 0 };
  }
  a.placeOutcomes = (a.placeOutcomes && typeof a.placeOutcomes === "object") ? a.placeOutcomes : {};
  a.preferences = (a.preferences && typeof a.preferences === "object") ? a.preferences : {};
  a.routines ||= {};
  a.routines.morning ||= "stretch, check my body, choose an intention";
  a.routines.evening ||= "wind down near home and remember the day";
  a.routines.counts = (a.routines.counts && typeof a.routines.counts === "object") ? a.routines.counts : {};
  a.routines.favouriteSpots = Array.isArray(a.routines.favouriteSpots) ? a.routines.favouriteSpots.slice(0, 5) : [];
  a.initiative ||= {};
  a.initiative.nextQuestionAt = finite(a.initiative.nextQuestionAt, (w?.simTime || 0) + 120);
  a.initiative.lastQuestionAt = finite(a.initiative.lastQuestionAt, -9999);
  a.initiative.asked = finite(a.initiative.asked, 0);
  a.initiative.pendingQuestion = typeof a.initiative.pendingQuestion === "string" ? a.initiative.pendingQuestion : "";
  a.initiative.greetedAt = finite(a.initiative.greetedAt, -9999);
  a.learningNotes = Array.isArray(a.learningNotes) ? a.learningNotes.slice(-CAPS.notes) : [];
  a.creations = Array.isArray(a.creations) ? a.creations.slice(-CAPS.creations) : [];
  a.awayEvents = Array.isArray(a.awayEvents) ? a.awayEvents.slice(-CAPS.away) : [];
  a.directive = (a.directive && typeof a.directive === "object") ? a.directive : null;
  a.lastDecision = typeof a.lastDecision === "string" ? a.lastDecision : "deciding what today holds";
  a.lastPhase = typeof a.lastPhase === "string" ? a.lastPhase : "";
  if (!a.agenda.length) generateAgenda(c, w, "first agenda");
  if (!a.project) chooseProject(c, w);
  syncProjectSite(c, w);
  return a;
}

export function pruneAutonomy(c) {
  const a = ensureAutonomy(c);
  a.agenda = a.agenda.slice(0, CAPS.agenda).map(g => ({
    id: g.id, category: g.category, title: short(g.title, 90),
    steps: (g.steps || []).slice(0, 3).map(s => short(s, 80)),
    priority: g.priority | 0, progress: clamp(finite(g.progress, 0), 0, 1),
    status: g.status || "waiting", stepIndex: g.stepIndex | 0,
  }));
  if (a.project) {
    a.project.title = short(a.project.title, 90);
    a.project.steps = (a.project.steps || []).slice(0, 4).map(s => short(s, 80));
    a.project.progress = clamp(finite(a.project.progress, 0), 0, a.project.target || 5);
  }
  const cells = Object.entries(a.curiosityMap)
    .sort((x, y) => (y[1].interest || 0) - (x[1].interest || 0)).slice(0, CAPS.curiosity);
  a.curiosityMap = Object.fromEntries(cells.map(([k, v]) => [k,
    { visits: v.visits | 0, interest: Math.round(clamp(finite(v.interest, 0), 0, 1) * 100) / 100, last: v.last | 0 }]));
  const places = Object.entries(a.placeOutcomes).slice(-CAPS.places);
  a.placeOutcomes = Object.fromEntries(places.map(([k, v]) => [k,
    { tries: v.tries | 0, success: v.success | 0, reward: Math.round(clamp(finite(v.reward, 0), -2, 2) * 100) / 100 }]));
  a.learningNotes = a.learningNotes.slice(-CAPS.notes).map(n => short(n, 140));
  a.creations = a.creations.slice(-CAPS.creations)
    .map(m => ({ ...m, title: short(m.title, 90) }));
  a.awayEvents = a.awayEvents.slice(-CAPS.away).map(n => short(n, 140));
  a.intention = short(a.intention, 140);
  a.lastDecision = short(a.lastDecision, 140);
  if (a.directive) a.directive.goal = short(a.directive.goal, 120);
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
  const key = place || cellKey(c.x, c.y);
  const entry = a.placeOutcomes[key] ||= { tries: 0, success: 0, reward: 0 };
  entry.tries++;
  if (r > 0.25) entry.success++;
  entry.reward = clamp(entry.reward * 0.75 + r * 0.25, -2, 2);
  a.preferences[kind] = clamp((a.preferences[kind] || 0) + r * 0.06, -0.8, 0.8);
  if (r > 0.25 && ["forage", "eat"].includes(kind)) storeAtHome(c, w, "food", 0.6);
  if (r > 0.25 && kind === "project") { storeAtHome(c, w, "treasure", 0.5); storeAtHome(c, w, "materials", 0.5); }
  if (r < -0.25) noteLearning(c, `That ${kind} attempt did not work well; next time I will choose differently.`);
  else if (r > 0.6 && Math.random() < 0.4) noteLearning(c, `${kind} worked well here. I am getting better at looking after myself.`);
  return a;
}

function setDirective(c, w, directive) {
  const a = c.autonomy;
  const same = a.directive && a.directive.kind === directive.kind
    && Math.hypot((a.directive.x ?? 0) - directive.x, (a.directive.y ?? 0) - directive.y) < 0.6;
  a.directive = { ...directive, startedAt: same ? a.directive.startedAt : Math.round(w?.simTime || 0) };
  a.lastDecision = directive.goal;
  return a.directive;
}

function issueMovement(c, w, d) {
  if (c.insideHouseId || c.state === "sleep" || (c.carouselRideTimer || 0) > 0) return false;
  const busy = !["idle", "wander"].includes(c.state);
  if (busy && !(d.priority >= 90)) return false;
  let target = safePoint(d.x, d.y);
  if (d.kind === "house") {
    const house = houseOf(c, w);
    if (house) {
      c.houseTargetId = house.id;
      // Aim for the doorstep, never the middle of the house.
      target = safePoint(house.x + 1.05, house.y + 0.55);
    }
  }
  c.tx = target.x; c.ty = target.y;
  c.state = d.state || "wander";
  c.goal = d.goal;
  c.thoughtText = d.thought || d.goal;
  return true;
}

function completeGoal(c, w, goal, how) {
  const a = c.autonomy;
  goal.status = "complete"; goal.progress = 1; goal.stepIndex = (goal.steps || []).length;
  a.completedGoals++;
  journalPush(c, `I finished one of my own goals: ${goal.title}. ${how || ""}`.trim());
  recordInnerEpisode(c, w, "autonomy", `I chose and completed a goal myself: ${goal.title}.`, 0.75, 0.65);
  if (c.feelings) c.feelings.pride = clamp((c.feelings.pride || 0) + 8, 0, 100);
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
  c.bubble = `${p.icon} I did it!`;
  c.thought = false; c.bubbleTimer = 3.4;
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
  const dist = Math.hypot(c.x - p.x, c.y - p.y);
  if (dist > 1.35) return false;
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
    if (c.bubbleTimer <= 0 && !(c.replyBubbleTimer > 0)) {
      c.bubble = `${p.icon} ${p.progress}/${p.target}`;
      c.thought = false; c.bubbleTimer = 2.2;
    }
    syncProjectSite(c, w);
    if (p.progress >= p.target) completeProject(c, w);
  }
  return true;
}

function exploreTarget(c, w) {
  const options = [];
  for (let y = 3; y <= 19; y += 3) for (let x = 3; x <= 19; x += 3) {
    const point = safePoint(x + (Math.random() * 1.6 - 0.8), y + (Math.random() * 1.6 - 0.8));
    const key = cellKey(point.x, point.y);
    const known = c.autonomy.curiosityMap[key];
    const visits = known?.visits || 0;
    const outcome = c.autonomy.placeOutcomes[key]?.reward || 0;
    const distance = Math.hypot(c.x - point.x, c.y - point.y);
    if (distance < 2.2) continue;
    const score = 3 / (1 + visits) + (known?.interest || 0.5) + outcome - distance * 0.05 + Math.random() * 0.5;
    options.push({ ...point, key, visits, score });
  }
  options.sort((a, b) => b.score - a.score);
  return options[0] || safePoint(c.x + 4, c.y);
}

function selfCareDirective(c, w) {
  const a = c.autonomy;
  const body = c.embodiment?.body || {};
  const skill = a.skills.selfCare || 0;
  // Competence means acting earlier, before needs become critical.
  const hungerAt = 58 + Math.min(8, skill * 2);
  if (c.hunger < hungerAt && (w.foods || []).length) {
    const food = w.foods.slice().sort((x, y) =>
      Math.hypot(x.x - c.x, x.y - c.y) - Math.hypot(y.x - c.x, y.y - c.y))[0];
    return { kind: "forage", x: food.x, y: food.y, state: "eat", priority: c.hunger < 30 ? 100 : 88,
      goal: "feed myself before I get too hungry",
      thought: "My tummy is asking. I know how to look after myself: berries first." };
  }
  if ((body.thirst || 0) > 52) {
    return { kind: "drink", x: riverCenter(c.y) + 1.55, y: c.y, state: "wander", priority: 90,
      goal: "drink from the riverbank", thought: "I am thirsty, so I will go and drink." };
  }
  if (body.shivering || (body.wetness || 0) > 0.55 || (body.fatigue || 0) > 72) {
    const house = houseOf(c, w);
    if (house && !c.insideHouseId) return { kind: "house", x: house.x, y: house.y, state: "house", priority: 94,
      goal: "go inside to get warm, dry and rested", thought: "My body needs shelter. I know where home is." };
  }
  if (c.energy < 40 && c.state !== "sleep") {
    const night = (w.environment?.light ?? 0.8) < 0.35;
    const house = houseOf(c, w);
    if (house && night && c.energy >= 32 && !c.insideHouseId)
      return { kind: "house", x: house.x, y: house.y, state: "house", priority: 92,
        goal: "rest inside before I am exhausted", thought: "I am getting tired. Resting now is looking after myself." };
    return { kind: "sleep", x: c.x, y: c.y, state: "sleep", priority: 92,
      goal: "have a nap before I am exhausted", thought: "My eyelids are heavy. A nap will help." };
  }
  // Strong home pulls (shelter, stores, evening) come after body needs:
  // hunger and thirst get answered first, then home.
  const homePull = homeDirective(c, w);
  if (homePull && homePull.priority >= 87) return homePull;
  return null;
}

function agendaDirective(c, w) {
  const a = c.autonomy;
  const goal = a.agenda.find(g => g.id === a.activeGoalId && g.status === "active")
    || a.agenda.find(g => g.status === "waiting");
  if (!goal) return null;
  if (goal.status === "waiting") { goal.status = "active"; a.activeGoalId = goal.id; }
  const weather = w.environment?.weather || "clear";
  const light = w.environment?.light ?? 0.8;
  // Replanning: outdoor exploration in heavy rain/dark becomes indoor-ish
  // project or reflection work instead of stubbornly pushing on.
  if ((goal.category === "curiosity" && (weather === "rain" || light < 0.18))) {
    a.replans++;
    goal.status = "waiting";
    const fallback = a.agenda.find(g => ["creativity", "meaning", "comfort"].includes(g.category) && g.status === "waiting")
      || a.agenda.find(g => g.status === "waiting" && g.id !== goal.id);
    if (fallback) {
      fallback.status = "active"; a.activeGoalId = fallback.id;
      journalPush(c, `The ${weather === "rain" ? "rain" : "darkness"} changed my plan. I will ${fallback.title} instead.`);
      return agendaDirective(c, w);
    }
  }
  const house = houseOf(c, w);
  switch (goal.category) {
    case "curiosity": {
      const target = exploreTarget(c, w);
      return { kind: "explore", x: target.x, y: target.y, state: "wander", priority: 62,
        goal: goal.title, thought: "I wonder what is over there. I chose this adventure myself.",
        cell: target.key, goalId: goal.id };
    }
    case "creativity": {
      const p = a.project;
      return { kind: "project", x: p.x, y: p.y, state: "wander", priority: 66,
        goal: `${p.icon} ${p.title}`, thought: `My project is waiting: ${p.title}.`, goalId: goal.id };
    }
    case "mastery": {
      const p = a.project;
      const target = p && (p.kind === "learn" || p.kind === "research") ? p : exploreTarget(c, w);
      return { kind: "learn", x: target.x, y: target.y, state: "wander", priority: 60,
        goal: goal.title, thought: "Practising makes my brain feel stretchy and strong.", goalId: goal.id };
    }
    case "social": {
      const friend = (w.creatures || []).filter(o => o.id !== c.id)
        .sort((x, y) => (c.friends?.[y.id] || 0) - (c.friends?.[x.id] || 0))[0];
      if (friend) return { kind: "social", x: friend.x, y: friend.y, state: "social", priority: 64,
        goal: `spend time with ${friend.name}`, thought: "I want company, so I will go and find my friend.", goalId: goal.id };
      if (w.carousel) return { kind: "play", x: w.carousel.x, y: w.carousel.y, state: "play", priority: 58,
        goal: "cheer myself up on the merry-go-round", thought: "I feel lonely, so I will choose something joyful.", goalId: goal.id };
      return { kind: "meaning", x: house?.x ?? c.x, y: house?.y ?? c.y, state: "wander", priority: 55,
        goal: goal.title, thought: "I can keep myself company with my thoughts.", goalId: goal.id };
    }
    case "comfort": {
      if (house) return { kind: "house", x: house.x + 1.05, y: house.y + 0.55, state: "house", priority: 64,
        goal: goal.title, thought: "Home is warm, dry and mine. I will tend it and be cosy there.", goalId: goal.id };
      const spot = a.routines.favouriteSpots[0];
      const target = spot ? { x: spot.x, y: spot.y } : { x: c.x, y: c.y };
      return { kind: "comfort", x: target.x, y: target.y, state: "wander", priority: 56,
        goal: goal.title, thought: "I know a comfortable place. I will settle there for a while.", goalId: goal.id };
    }
    case "meaning": {
      const target = house || { x: c.x, y: c.y };
      return { kind: "meaning", x: target.x + 1.4, y: target.y + 1.2, state: "wander", priority: 54,
        goal: goal.title, thought: "I want to think about who I am becoming.", goalId: goal.id };
    }
    default:
      return { kind: "project", x: a.project.x, y: a.project.y, state: "wander", priority: 60,
        goal: a.project.title, thought: "I have a plan for today.", goalId: goal.id };
  }
}

function progressAgendaAtTarget(c, w, dt) {
  const a = c.autonomy;
  const d = a.directive;
  if (!d || !d.goalId) return;
  const goal = a.agenda.find(g => g.id === d.goalId);
  if (!goal || goal.status !== "active") return;
  const dist = Math.hypot(c.x - d.x, c.y - d.y);
  if (dist > 1.45) return;
  goal.progress = clamp((goal.progress || 0) + dt / 45, 0, 1);
  goal.stepIndex = Math.min((goal.steps || []).length - 1,
    Math.floor(goal.progress * (goal.steps || []).length));
  if (d.kind === "explore") {
    const key = d.cell || cellKey(c.x, c.y);
    const entry = a.curiosityMap[key] ||= { visits: 0, interest: 0.6, last: 0 };
    if (entry.visits === 0) {
      a.explorations++;
      journalPush(c, "I explored somewhere new by my own choice and remembered what I found.");
      recordInnerEpisode(c, w, "exploration", "I chose to explore a new place and discovered it myself.", 0.8, 0.7);
      if (c.bubbleTimer <= 0 && !(c.replyBubbleTimer > 0)) { c.bubble = "💡 New place!"; c.thought = false; c.bubbleTimer = 2.6; }
    }
    const firstVisit = entry.visits === 0;
    entry.visits++; entry.last = Math.round(w.simTime || 0);
    entry.interest = clamp(entry.interest * 0.82 + 0.08, 0.05, 1);
    if (firstVisit) noteAutonomyOutcome(c, w, "explore", 0.8, key);
    goal.progress = 1;
  }
  if (d.kind === "meaning" || d.kind === "comfort") {
    if (c.social < 70) c.social = clamp(c.social + dt * 0.7, 0, 100);
    if (c.feelings) c.feelings.comfort = clamp((c.feelings.comfort || 0) + dt * 0.8, 0, 100);
  }
  if (goal.progress >= 1) completeGoal(c, w, goal, "I planned it and followed through.");
}

function initiative(c, w) {
  const a = c.autonomy;
  const now = w.simTime || 0;
  const present = c.inner?.caretaker?.presence === "present";
  if (!present || c.state === "sleep" || c.insideHouseId || (c.replyBubbleTimer > 0)) return;
  // Greeting / showing off, once per return.
  if (now - a.initiative.greetedAt > 300 && now - (c.inner?.caretaker?.lastSeenSim || 0) < 90) {
    a.initiative.greetedAt = now;
    if (c.bubbleTimer <= 0) {
      const p = a.project;
      c.bubble = p && p.progress > 0
        ? `👋 Look! My project: ${p.title} (${p.progress}/${p.target})`
        : `👋 Hello! Today I decided: ${a.intention.replace(/^Today I will /, "")}`;
      c.thought = false; c.bubbleTimer = 4;
      c.thoughtText = c.bubble;
    }
    return;
  }
  // Unprompted questions: at most one every four sim-minutes, dismissible
  // like any bubble, never while a reply is showing.
  if (now < a.initiative.nextQuestionAt || now - a.initiative.lastQuestionAt < 240) return;
  const questions = [...(c.inner?.questions || []),
    "Can I show you what I have been working on?",
    "What do you think I should learn next?",
    "Do you think I am getting better at looking after myself?",
    "Will you stay a little while? I like it when you visit."];
  const question = pick(questions);
  a.initiative.pendingQuestion = question;
  a.initiative.lastQuestionAt = now;
  a.initiative.nextQuestionAt = now + 240 + Math.random() * 240;
  a.initiative.asked++;
  c.bubble = `❓ ${question}`;
  c.thought = false; c.bubbleTimer = 5;
  c.thoughtText = question;
  journalPush(c, `I asked the caretaker a question myself: ${question}`);
}

export function autonomyCycle(c, w, dt) {
  const a = ensureAutonomy(c, w);
  if (!(dt > 0)) return a;
  const now = w.simTime || 0;
  const day = Math.floor(now / AUTONOMY_DAY);
  if (day !== a.day) {
    // Yesterday's unfinished goals are reflected on, not silently kept.
    const unfinished = a.agenda.filter(g => g.status === "active");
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
  const working = workOnProject(c, w, dt);
  progressAgendaAtTarget(c, w, dt);
  initiative(c, w);
  if (a.timer > 0) return a;
  a.timer = 2; // planning is throttled; movement/body systems run per frame

  if (c.state === "sleep" || c.insideHouseId || (c.carouselRideTimer || 0) > 0) {
    a.directive = null;
    return a;
  }
  const care = selfCareDirective(c, w);
  if (care) {
    const d = setDirective(c, w, care);
    if (d.kind === "sleep") {
      c.state = "sleep"; c.stateTimer = 12 + Math.random() * 8;
      c.goal = d.goal; c.thoughtText = d.thought;
      a.selfCareActs++;
      noteAutonomyOutcome(c, w, "sleep", 0.7);
    } else if (issueMovement(c, w, d)) {
      if (a.lastSelfCareKind !== d.kind || now - (a.lastSelfCareAt || -999) > 45) {
        a.selfCareActs++; a.lastSelfCareKind = d.kind; a.lastSelfCareAt = Math.round(now);
      }
    }
    return a;
  }
  if (working) { a.directive = setDirective(c, w, { kind: "project", x: a.project.x, y: a.project.y,
    state: "wander", priority: 66, goal: a.project.title, thought: "Working on my project." }); return a; }

  // Blocked/stale directive -> replan rather than pushing forever.
  if (a.directive && now - (a.directive.startedAt || now) > 95
      && Math.hypot(c.x - a.directive.x, c.y - a.directive.y) > 1.6) {
    a.replans++;
    noteLearning(c, `I could not reach where I planned (${a.directive.goal}), so I changed my plan.`);
    journalPush(c, "My plan was blocked, so I chose a new one. Changing plans is part of being clever.");
    a.directive = null;
    c.state = "idle"; c.stateTimer = 0.4;
  }
  // Agenda goals rotate: one goal must never starve the rest of his
  // day because its target kept being pre-empted.
  const activeGoal = a.agenda.find(g => g.id === a.activeGoalId && g.status === "active");
  if (activeGoal) {
    if (a.goalSinceId !== activeGoal.id) { a.goalSinceId = activeGoal.id; a.goalSince = now; }
    else if (now - (a.goalSince || now) > 420) {
      activeGoal.status = "waiting";
      const nextGoal = a.agenda.find(g => g.status === "waiting" && g.id !== activeGoal.id);
      if (nextGoal) {
        nextGoal.status = "active"; a.activeGoalId = nextGoal.id;
        a.goalSinceId = nextGoal.id; a.goalSince = now;
        noteLearning(c, "One goal was taking the whole day, so I let another part of life have a turn.");
      }
    }
  }
  // A genuine whim for home, or a film he feels like watching, can
  // outrank the agenda — that is his choice to make. Satiation and
  // time-away gates inside those directives keep it a choice, and
  // body needs above have already had first say.
  const whim = homeDirective(c, w);
  const film = tvDirective(c, w);
  const homeWhim = [whim, film].filter(d => d && d.priority >= 64 && d.priority < 87)
    .sort((x, y) => y.priority - x.priority)[0];
  if (homeWhim) {
    const d = setDirective(c, w, homeWhim);
    issueMovement(c, w, d);
    return a;
  }
  const next = agendaDirective(c, w);
  if (next) {
    const d = setDirective(c, w, next);
    issueMovement(c, w, d);
  }
  return a;
}

export function autonomyActionBias(c, kind) {
  const a = c.autonomy;
  if (!a) return 0;
  let bias = (a.preferences?.[kind] || 0) * 6;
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
 * the main loop; the rest is abstracted into a capped number of cycles. */
export function offlineAutonomy(c, w, awaySeconds, simulatedSeconds = 0) {
  const a = ensureAutonomy(c, w);
  const away = clamp(Number(awaySeconds) || 0, 0, 86400);
  if (away < 120) return "";
  const abstract = Math.max(0, away - Math.max(0, simulatedSeconds || 0));
  const cycles = Math.min(20, Math.floor(abstract / 900));
  const events = [];
  for (let i = 0; i < cycles; i++) {
    const roll = Math.random();
    if (roll < 0.3 && a.project) {
      a.project.progress = Math.min(a.project.target, a.project.progress + 1);
      events.push(`worked on my project (${a.project.title}, ${a.project.progress}/${a.project.target})`);
      if (a.project.progress >= a.project.target) { completeProject(c, w); events.push("finished a project I chose myself"); }
    } else if (roll < 0.55) {
      const target = exploreTarget(c, w);
      const entry = a.curiosityMap[target.key] ||= { visits: 0, interest: 0.6, last: 0 };
      if (!entry.visits) { a.explorations++; events.push("explored somewhere new"); }
      entry.visits++; entry.last = Math.round(w.simTime || 0);
      c.x = target.x; c.y = target.y; c.tx = target.x; c.ty = target.y;
    } else if (roll < 0.8) {
      a.selfCareActs++;
      c.hunger = clamp(Math.max(c.hunger, 62), 0, 100);
      c.energy = clamp(Math.max(c.energy, 58), 0, 100);
      if (c.embodiment?.body) c.embodiment.body.thirst = clamp(Math.min(c.embodiment.body.thirst, 35), 0, 100);
      events.push("looked after myself: ate, drank and rested");
    } else {
      const goal = a.agenda.find(g => g.status === "active") || a.agenda[0];
      if (goal) {
        goal.progress = clamp((goal.progress || 0) + 0.34, 0, 1);
        events.push(`made progress on my goal to ${goal.title}`);
        if (goal.progress >= 1 && goal.status === "active") completeGoal(c, w, goal, "While the caretaker was away.");
      }
    }
  }
  // Day rollover while away still gets a fresh intention.
  const day = Math.floor((w.simTime || 0) / AUTONOMY_DAY);
  if (day !== a.day) generateAgenda(c, w, "a new day while away");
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
    .map(([k, v]) => `${k} ${v.toFixed(1)}`).join(", ");
  return short(
    `My own agenda (simulated autonomy): intention — ${a.intention} ` +
    (goal ? `Current goal: ${goal.title} (${Math.round((goal.progress || 0) * 100)}%). ` : "") +
    (p ? `My self-chosen project: ${p.title}, ${p.progress}/${p.target}. ` : "") +
    `I look after myself, explore and learn from mistakes. Skills: ${skills}. ` +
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
