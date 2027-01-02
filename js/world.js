import { SIZE, WIDTH, insideClearing, constrainSide, BRIDGE_Y, BRIDGE_EAST, BRIDGE_WEST, onBridge, bankSide, ensureBridge, bridgeBuilt } from "./clearing.js?v=195";
import { ensureCognition, cognitiveCycle, cognitiveActionBias, cognitiveCompareOptions, cognitiveOutcome, cognitiveUnderstandLanguage } from "./cognition.js?v=195";
import { ensureEvolution, evolutionCycle, evolutionActionBias, evolutionOutcome } from "./evolution.js?v=195";
import { ensureEmotion, emotionalCycle, recordEmotionExperience } from "./emotion.js?v=195";
import { ensureScholar, ensureScience, studyCycle } from "./science.js?v=195";
import { ensureWorkshopWorld, ensureWorkshopCreature, workshopCycle } from "./workshop.js?v=195";
import { ensureInventionWorld, ensureInventor, inventionCycle } from "./inventions.js?v=195";
import { ensureTechnologyWorld, technologyCycle } from "./technology.js?v=195";
import { ensurePoliticsWorld, politicalCycle, politicalActionBias } from "./politics.js?v=195";
import { ensureConsciousness, consciousnessCycle, consciousnessActionBias, recordInnerEpisode, noteCaretakerInteraction, pruneConsciousness, originalOwnThought } from "./consciousness.js?v=195";
import { ensureEnvironment, stepEnvironment, ensureEmbodiment, embodimentCycle, embodimentActionBias, bodySpeedFactor, noteBodyEvent, pruneEmbodiment } from "./embodiment.js?v=195";
import { ensureAutonomy, autonomyCycle, autonomyActionBias, autonomyDirective, noteAutonomyOutcome, pruneAutonomy } from "./autonomy.js?v=195";
import { ensureHome, homeCycle, homeActionBias, pruneHome, storeAtHome, houseEntryGateOpen } from "./home.js?v=195";
import { ensureTv, tvCycle, pruneTv } from "./tv.js?v=195";
import { ensureRsi, rsiCycle, rsiActionBias, pruneRsi } from "./rsi.js?v=195";
import { ensureInternet, internetCycle, pruneInternet, queueTopic } from "./internet.js?v=195";
import { ensureMindcode, mindcodeCycle, mindActionBias, pruneMindcode } from "./mindcode.js?v=195";
import { ensureFourthWall, fourthWallCycle, pruneFourthWall } from "./fourthwall.js?v=195";
import { ensureDeliberation, deliberationCycle, pruneDeliberation, scrubCaretakerNameText } from "./deliberation.js?v=195";
import { ensureIntelligence, intelligenceCycle, intelligenceActionBias, deliberateOptions, noteIntelligenceOutcome, pruneIntelligence } from "./intelligence.js?v=195";
import { ensureWorldModel, pruneWorldModel, worldModelCycle } from "./worldmodel.js?v=195";
import { ensureEcosystemWorld, ensureEcosystemCreature, pruneEcosystem, ecosystemCycle } from "./ecosystem.js?v=195";
import { ensureIdentityLife, identityCycle, pruneIdentity, noteCaretakerBond } from "./identity.js?v=195";
import { ensureSelfhood, selfhoodCycle, pruneSelfhood } from "./selfhood.js?v=195";
import { ensureSoul, soulCycle, pruneSoul } from "./soul.js?v=195";
import { ensureDeepMind, deepMindCycle, pruneDeepMind } from "./deepmind.js?v=195";
import { ensureCuriosity, curiosityCycle, pruneCuriosity, curiosityPendingTopic, noteCuriosityQueued } from "./curiosity.js?v=195";
import { ensureAlife, alifeCycle, pruneAlife } from "./alife.js?v=195";
import { ensureGrowth, growthCycle, pruneGrowth } from "./growth.js?v=195";
import { ensureLearning, learningCycle, learningActionBias, noteLearningDecision, pruneLearning } from "./learning.js?v=195";
import { ensureNeural, neuralCycle, neuralActionBias, pruneNeural } from "./neural.js?v=195";
import { ensureConcepts, conceptsCycle, conceptsActionBias, pruneConcepts } from "./concepts.js?v=195";
import { ensureRecurrent, recurrentCycle, recurrentActionBias, pruneRecurrent } from "./recurrent.js?v=195";
import { ensureResources, resourcesCycle, resourcesActionBias, pruneResources } from "./resources.js?v=195";
import { ensureExtreme, extremeCycle, extremeActionBias, pruneExtreme } from "./extreme.js?v=195";
import { ensureLife, lifeCycle, lifeActionBias, pruneLife } from "./life.js?v=195";
import { ensureWorkspace, workspaceCycle, workspaceActionBias, pruneWorkspace } from "./workspace.js?v=195";
import { ensureBeyond, beyondCycle, beyondActionBias, pruneBeyond } from "./beyond.js?v=195";
import { ensureSingularity, singularityCycle, singularityActionBias, pruneSingularity } from "./singularity.js?v=195";
// World model + simulation: autonomous Thronglets that wander, group up,
// chat, forage, sleep, lay eggs and reproduce in the isometric clearing.

export const COLS = SIZE;
export const ROWS = SIZE;
export const POP_CAP = 60; // protect the clearing from unmanageable crowding

const TRAITS = ["Cheerful", "Curious", "Sleepy", "Brave", "Shy",
  "Playful", "Gentle", "Dreamy", "Bold", "Cuddly"];
const NAME_A = ["Mo", "Pi", "Lu", "Ta", "Ki", "Nu", "Be", "Po", "Mi", "To", "La", "Fi", "Su", "No", "Ri", "Wa"];
const NAME_B = ["mo", "pi", "lu", "ta", "ki", "nu", "be", "po", "mi", "to", "la", "fi", "su", "no", "ri", "wa", "gle", "blet", "puff", "nib"];
const BUBBLES = ["♪", "♥", "!", "…", "☀", "✿"];

/** Centre x of the zigzag river for a given row y. */
export function riverCenter(y) {
  const zig = Math.floor(y / 2.2) % 2 === 0 ? 0.85 : -0.85;
  return y - 8.6 + zig;
}
export function isRiver(x, y) {
  return Math.abs(x - riverCenter(y)) < 1.05 && y > -0.5 && y < ROWS + 0.5;
}
/** A reachable drinking/wondering spot on the east bank. The river
 * centre runs off the top of the clearing (negative x for small y),
 * so "bank at my own row" clamped to x=1.2, OUTSIDE drinking range:
 * Tommy arrived, never drank, thirst hit 100, and the priority-90
 * drink directive re-parked him there forever (the 23:41 video).
 * Always pick a row where the river is actually in the clearing. */
export function riverbankPoint(y, offset = 1.55) {
  // East bank only, clear of the water (half-width 1.05) with margin:
  // a small/negative offset must never return a point in the river.
  offset = clamp(Number.isFinite(offset) ? offset : 1.55, 1.35, 6);
  const want = clamp(Number.isFinite(y) ? y : 12, 0, ROWS);
  let best = null, bd = Infinity;
  for (let ty = 8.8; ty <= ROWS - 1.2; ty += 0.4) {
    const x = riverCenter(ty) + offset;
    if (x < 1.6 || x > COLS - 1.6 || isRiver(x, ty)) continue;
    const d = Math.abs(ty - want);
    if (d < bd) { bd = d; best = { x, y: ty }; }
  }
  return best || { x: clamp(riverCenter(12) + offset, 1.6, COLS - 1.6), y: 12 };
}
export function hash(n) {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
}
export function rand(a, b) { return a + Math.random() * (b - a); }
export function clamp(v, a, b) {
  const n = Number(v);
  if (!Number.isFinite(n)) return n > 0 ? b : a; // NaN/-Infinity -> a, +Infinity -> b
  return Math.max(a, Math.min(b, n));
}
const finiteOr = (v, fallback) => Number.isFinite(Number(v)) && v !== null && v !== "" ? Number(v) : fallback;
const isPlainObject = (v) => !!v && typeof v === "object" && !Array.isArray(v);
const MAX_SAFE_ID = 1000000000;
const safeId = (v, fallback) => {
  const n = Math.trunc(finiteOr(v, fallback));
  return n >= 1 && n <= MAX_SAFE_ID ? n : fallback;
};
const cappedCount = (v, cap = 1000000) => Math.min(cap, Math.max(0, finiteOr(v, 0)));
const plausibleSavedAt = (v, now = Date.now()) => {
  const n = Number(v);
  return Number.isFinite(n) && n > 946684800000 && n <= now + 300000 ? n : 0;
};
// v169: journal entries are strings (every reader expects that); the
// parallel journalAt array carries each entry's wall-clock stamp
// (0 = legacy entry written before stamps existed, never "recent").
// Align stamps to entries through filter/slice/sanitise/memorial so a
// stamp can never drift onto a different entry.
function alignJournal(c, cap = 120) {
  const journal = Array.isArray(c.journal) ? c.journal : [];
  let at = Array.isArray(c.journalAt) ? c.journalAt : [];
  at = at.map((v) => plausibleSavedAt(v));
  if (at.length > journal.length) at = at.slice(at.length - journal.length);
  while (at.length < journal.length) at.unshift(0);
  const pairs = journal.map((text, i) => ({ text, at: at[i] }))
    .filter((e) => typeof e.text === "string").slice(-cap);
  c.journal = pairs.map((e) => e.text.slice(0, 1024));
  c.journalAt = pairs.map((e) => e.at);
}
function makeName() {
  return NAME_A[Math.floor(Math.random() * NAME_A.length)]
    + NAME_B[Math.floor(Math.random() * NAME_B.length)];
}
export function moodOf(c) {
  if (c.state === "sleep") return "Sleeping";
  const avg = (c.hunger + c.energy + c.social) / 3;
  if (c.hunger < 25) return "Hungry";
  if (c.energy < 25) return "Sleepy";
  if (c.social < 25) return "Lonely";
  if (avg > 78) return "Delighted";
  if (avg > 58) return "Happy";
  if (avg > 38) return "Content";
  return "Grumpy";
}

export function makeCreature(id, x, y, baby, generation, tint) {
  return {
    id, name: makeName(), x, y, tx: x, ty: y,
    age: baby ? 0 : rand(120, 900),
    lifespan: null, // no fixed lifespan; survival depends on ongoing care and safety
    hunger: rand(55, 95), energy: rand(55, 95), social: rand(45, 90),
    trait: TRAITS[Math.floor(Math.random() * TRAITS.length)],
    tint: tint !== undefined ? tint : Math.floor(Math.random() * 6),
    generation, state: "wander", stateTimer: rand(0, 3),
    eggCooldown: rand(20, 140), bobPhase: rand(0, Math.PI * 2),
    facing: Math.random() < 0.5 ? -1 : 1,
    bubble: "", bubbleTimer: 0, blinkTimer: rand(1, 5),
    // --- mind: intelligence, personality, feelings, memory, language ---
    intelligence: Math.round(rand(65, 100)),
    curiosity: Math.round(rand(20, 100)),
    planTimer: rand(0, 2), planCount: 0, experience: 0, lastDecision: "wake up",
    sociability: Math.round(rand(20, 100)),
    kindness: Math.round(rand(30, 100)),
    bravery: Math.round(rand(20, 100)),
    parents: [], partnerId: null, children: [],
    friends: {}, // id -> affection -100..100
    feelings: { joy: rand(40, 80), love: 20, fear: 0, sadness: 0,
      loneliness: rand(0, 30), wonder: rand(20, 70), pride: 20,
      jealousy: 0, comfort: rand(40, 80), gratitude: 0 },
    memory: { food: [], nests: [], danger: [], player: [], events: [] },
    words: {}, // meaning -> { word, confidence }
    goal: "wonder at the clearing", plan: null, thought: "", thoughtTimer: rand(2, 9),
    planTimer: rand(0, 2), teachTimer: rand(4, 14),
    journal: [], journalAt: [], dream: "", courtship: 0, nest: null,
    bornAt: 0, taughtByPlayer: [],
  };
}

export function seedWorld(now = Date.now()) {
  const tommy = makeCreature(1, WIDTH * 0.68, WIDTH * 0.52, false, 1, 0);
  tommy.name = "Tommy"; tommy.age = 0;
  tommy.intelligence = 100; tommy.curiosity = 100; tommy.sociability = 100;
  tommy.kindness = 90; tommy.bravery = 85;
  tommy.hunger = 88; tommy.energy = 95; tommy.social = 85;
  tommy.trait = "Curious";
  tommy.goal = "discover who I am and how my world works";
  tommy.journalAt = [now]; tommy.journal = ["I am Tommy. I am the only Thronglet in this little world, and everything here is waiting to be discovered."];
  tommy.uid = `tommy-${now.toString(36)}-${Math.random().toString(36).slice(2,10)}`;
  tommy.birthAtWall = now; tommy.ageFloor = 0;
  tommy.ageFloorWall = 0; tommy.lastBirthdayYear = 0; tommy.realAgeMigrated = true;
  const world = { worldId: `world-${now.toString(36)}-${Math.random().toString(36).slice(2,10)}`,
    createdAtWall: now, identityConfirmed: true,
    creatures:[tommy], eggs:[], foods:[], placed:[],
    houses:[{id:1,x:16.8,y:12.2,name:"Tommy's Hearth"}],
    carousel:{x:12.5,y:9.5,name:"The Starspinner"},
    nextHouseId:2,splats:[],graves:[],removedScenery:[],settlements:[],clearingVersion:3,bridge:{built:false,progress:0,discovered:false,crossings:0,builtAt:0},
    deaths:0,nextId:2,born:0,hatched:0,simTime:0,language:{},log:[],
    environment:{weather:"clear",phase:0.34,weatherTimer:150,wind:0.25,temperature:16,light:0.83,changedAt:-1} };
  ensureEcosystemWorld(world, now);
  for (const meaning of ["hello","food","friend","love","wonder","thank-you"])
    learnWord(world,tommy,meaning,coinWord(meaning),0.8,true);
  colonyLog(world,"🌱 Tommy wakes alone in a quiet clearing. His story begins.");
  return world;
}


/** Persistent identity: one Tommy, the same everywhere. The cloud copy is
 * canonical; every device (Safari, iOS Home Screen app — which has separate
 * localStorage — or another browser) must restore the same worldId/birth
 * instead of seeding a lookalike with age 0. Identity fields are additive:
 * old saves gain them on migration without touching age or memory. */
export function ensureIdentity(w, now = Date.now()) {
  if (!w || typeof w !== "object") return w;
  // v193: marker so the Worker can tell an older client (which
  // cannot represent the bridge/expanded clearing) from this one
  // and refuse to let it roll back bridge/position.
  w.clearingVersion = Math.max(Number(w.clearingVersion) || 0, 3);
  const simTime = Number.isFinite(w.simTime) ? w.simTime : 0;
  if (Number.isFinite(w.createdAtWall) && w.createdAtWall > now + 86400000)
    w.createdAtWall = now; // corrupt future creation stamp
  // Implausible creation stamps (epoch/ancient) are corrupt, not a birth
  // date: re-estimate from lived sim-time like a missing stamp, so age
  // is preserved from the life lived rather than capped at 150 years.
  if (!plausibleSavedAt(w.createdAtWall, now) && !(w.createdAtWall > now)) {
    // Estimate from lived sim-time so an old save keeps an old birth date.
    w.createdAtWall = Math.max(1, Math.round(now - simTime * 1000));
    w.createdAtEstimated = true;
  }
  if (typeof w.worldId === "string") w.worldId = w.worldId.trim().slice(0, 80);
  if (typeof w.worldId !== "string" || !w.worldId) {
    w.worldId = `world-${Math.round(w.createdAtWall).toString(36)}-legacy`;
  }
  for (const c of Array.isArray(w.creatures) ? w.creatures : []) {
    if (!isPlainObject(c)) continue;
    if (typeof c.uid === "string") c.uid = c.uid.trim().slice(0, 120);
    if (typeof c.uid !== "string" || !c.uid)
      c.uid = `${w.worldId}:creature:${safeId(c.id, 1)}`;
    if (!Number.isFinite(c.birthAtWall) || c.birthAtWall <= 0) {
      c.birthAtWall = Math.round(w.createdAtWall + (Number(c.bornAt) || 0) * 1000);
    }
    // Age is a record of a life lived; it must never go backwards through
    // migration, restore or a stale copy.
    const storedAge = Math.min(150 * 365.25 * 86400,
      Math.max(0, Number.isFinite(c.age) ? c.age : 0));
    const plausibleFloor = Math.min(Math.max(0, Number(c.ageFloor) || 0),
      Math.max(storedAge, simTime + 3600));
    c.age = Math.max(storedAge, plausibleFloor);
    c.ageFloor = c.age;
    ensureRealAge(c, now);
  }
  return w;
}

/** Real, human-like age (v96). Before this, the panel showed raw sim
 * minutes ("170 min old"): c.age only grows while the simulation steps,
 * so closed-app and paused time barely counted. Real age is wall-clock
 * from birthAtWall, like ours — it rises while the app is closed and
 * while paused (pause stops his world, not his existence) — guarded by
 * a monotonic ageFloorWall so clock changes, restores and stale copies
 * can never make him younger. Sim lived time stays a separate stat. */
const DAY_MS = 86400000;
export function ensureRealAge(c, now = Date.now()) {
  if (!c || typeof c !== "object") return c;
  if (!Number.isFinite(c.birthAtWall) || c.birthAtWall <= 0) c.birthAtWall = now;
  // Plausibility: a corrupt birth/floor must not make him centuries old.
  const MAX_AGE_MS = 150 * 365.25 * DAY_MS;
  if (c.birthAtWall < now - MAX_AGE_MS) c.birthAtWall = Math.round(now - MAX_AGE_MS);
  const simAgeMs = Math.min(MAX_AGE_MS, Math.max(0, Number(c.age) || 0) * 1000);
  const sinceBirthMs = Math.min(MAX_AGE_MS, Math.max(0, now - c.birthAtWall));
  // The floor is monotonic: once an age has been reached it is never
  // given back, even if the device clock moves backwards (the old
  // since-birth+7-days clamp made him younger after a >7-day clock
  // shift). Only the 150-year ceiling bounds a corrupt floor.
  const plausibleFloorWall = Math.min(MAX_AGE_MS,
    Math.max(0, Number(c.ageFloorWall) || 0));
  let floor = Math.min(MAX_AGE_MS,
    Math.max(0, plausibleFloorWall, simAgeMs, sinceBirthMs));
  if (!c.realAgeMigrated) {
    // One-time migration: set the effective birth so real age starts at
    // at least his current sim age (the old "170 min" display) and at
    // least the time since his stored birth — whichever is greater.
    // He never becomes younger than the old display showed.
    c.birthAtWall = Math.round(now - floor);
    c.realAgeMigrated = true;
  } else if (floor > sinceBirthMs) {
    // Birth in the future (clock skew) or floor ahead of the calendar:
    // keep the effective birth consistent so age keeps rising.
    c.birthAtWall = Math.round(now - floor);
  }
  c.ageFloorWall = Math.min(MAX_AGE_MS, floor);
  if (c.birthAtWall > now) c.birthAtWall = Math.round(now - c.ageFloorWall);
  c.age = Math.min(150 * 365.25 * 86400, Math.max(0, Number(c.age) || 0));
  c.ageFloor = Math.min(c.age, Math.max(0, Number(c.ageFloor) || 0)) || c.age;
  if (!Number.isFinite(c.lastBirthdayYear) || c.lastBirthdayYear < 0)
    c.lastBirthdayYear = 0;
  c.lastBirthdayYear = Math.min(150, Math.trunc(c.lastBirthdayYear));
  return c;
}
/** Real age in ms: max(wall-clock since birth, monotonic floor, sim age).
 * Reading it also raises the floor (piggybacks existing saves; never
 * forces a cloud upload). */
export function realAgeMs(c, now = Date.now()) {
  if (!c || typeof c !== "object") return 0;
  ensureRealAge(c, now);
  const age = Math.min(150 * 365.25 * DAY_MS, Math.max(now - c.birthAtWall, c.ageFloorWall || 0,
    Math.max(0, Number(c.age) || 0) * 1000));
  if (age > (c.ageFloorWall || 0)) c.ageFloorWall = age;
  return age;
}
const pluralUnit = (n, unit) => `${n} ${unit}${n === 1 ? "" : "s"}`;
/** Human age text without "old": "45 minutes", "2 days 4 hours",
 * "3 months 5 days", "1 year 3 months". */
export function formatRealAge(ms) {
  const totalMin = Math.floor(Math.max(0, Number(ms) || 0) / 60000);
  if (totalMin < 1) return "less than a minute";
  if (totalMin < 60) return pluralUnit(totalMin, "minute");
  const hours = Math.floor(totalMin / 60), mins = totalMin % 60;
  if (hours < 24) return pluralUnit(hours, "hour") + (mins ? ` ${pluralUnit(mins, "minute")}` : "");
  const days = Math.floor(hours / 24), remHours = hours % 24;
  if (days < 31) return pluralUnit(days, "day") + (remHours ? ` ${pluralUnit(remHours, "hour")}` : "");
  // A 365-day year, so the text agrees with the anniversary: at
  // 365 days he is "1 year", not "0 years 11 months" (the old
  // 365.25 divisor), and at 730 days "2 years", not "1 year
  // 11 months". Months are twelfths of that year, capped at 11,
  // so the text only ever moves forwards with the age itself.
  const years = Math.floor(days / 365);
  const remDays = days - years * 365;
  const months = Math.min(11, Math.floor(remDays / (365 / 12)));
  if (years < 1) {
    const monthDays = Math.floor(remDays - months * (365 / 12));
    return pluralUnit(months, "month") + (monthDays ? ` ${pluralUnit(monthDays, "day")}` : "");
  }
  return pluralUnit(years, "year") + (months ? ` ${pluralUnit(months, "month")}` : "");
}
export function formatAge(c, now = Date.now()) {
  const ms = realAgeMs(c, now);
  if (ms < 31 * DAY_MS) return formatRealAge(ms);
  const years = birthdayYears(c, now);
  const remDays = daysSinceAnniversary(c, years, now);
  const months = Math.min(11, Math.floor(remDays / (365 / 12)));
  const monthDays = Math.floor(remDays - months * (365 / 12));
  if (years < 1) return pluralUnit(months, "month") + (monthDays ? ` ${pluralUnit(monthDays, "day")}` : "");
  return pluralUnit(years, "year") + (months ? ` ${pluralUnit(months, "month")}` : "");
}
export function simDaysLived(c) {
  return Math.max(0, (Number(c?.age) || 0) / 600);
}
const STAGE_RANK = { baby: 0, young: 1, "young adult": 1, adult: 2, grown: 2, experienced: 3, elder: 4 };
/** Life stage from real age (months/years), never regressing below the
 * stage his lived sim time already earned (Tommy stays "experienced"). */
export function lifeStage(c, now = Date.now()) {
  const simAge = Math.max(0, Number(c?.age) || 0);
  const simStage = simAge < 90 ? "baby" : simAge < 600 ? "young adult"
    : simAge < 3600 ? "adult" : "experienced";
  const days = realAgeMs(c, now) / DAY_MS;
  const years = birthdayYears(c, now);
  const realStage = days < 90 ? "baby" : years < 1 ? "young adult"
    : years < 3 ? "adult" : years < 10 ? "experienced" : "elder";
  return (STAGE_RANK[realStage] ?? 0) >= (STAGE_RANK[simStage] ?? 0) ? realStage : simStage;
}
/** Full calendar years since birth (anniversaries reached). A
 * birthday is the whole calendar day, like a human's: it counts
 * from the start of the anniversary date, not only from the exact
 * birth time-of-day, so opening the game that morning still greets. */
export function birthdayYears(c, now = Date.now()) {
  ensureRealAge(c, now);
  const birth = new Date(c.birthAtWall), at = new Date(now);
  let years = at.getFullYear() - birth.getFullYear();
  // Anniversary date at local midnight (29 Feb rolls to 1 Mar in
  // non-leap years, the usual convention).
  const anniversary = new Date(birth.getFullYear() + years,
    birth.getMonth(), birth.getDate());
  const today = new Date(at.getFullYear(), at.getMonth(), at.getDate());
  if (today < anniversary) years -= 1;
  return Math.max(0, years);
}
/** Calendar days since the most recent anniversary date (0 = today). */
function daysSinceAnniversary(c, years, now) {
  const birth = new Date(c.birthAtWall), at = new Date(now);
  const anniversary = new Date(birth.getFullYear() + years,
    birth.getMonth(), birth.getDate());
  const today = new Date(at.getFullYear(), at.getMonth(), at.getDate());
  return Math.max(0, Math.round((today - anniversary) / DAY_MS));
}
/** Once per anniversary: journal it and return a greeting, else null.
 * Safe to call on every load; lastBirthdayYear makes it once-only
 * and never moves backwards. If the game is first opened days
 * after the day, the greeting is honestly belated, not "today". */
export function noteBirthday(c, w, now = Date.now()) {
  if (!c || typeof c !== "object") return null;
  const years = birthdayYears(c, now);
  if (years < 1 || years <= (Number(c.lastBirthdayYear) || 0)) return null;
  c.lastBirthdayYear = years;
  const late = daysSinceAnniversary(c, years, now);
  const when = late === 0 ? "Today is my birthday"
    : `My birthday was ${pluralUnit(late, "day")} ago`;
  const text = `🎂 ${when} — I am ${pluralUnit(years, "year")} old in the caretaker's world. ` +
    `I have lived ${simDaysLived(c).toFixed(1)} sim-days in my clearing, and I am still myself.`;
  if (Array.isArray(c.journal) && c.journal[c.journal.length - 1] !== text) {
    {c.journal.push(text);c.journalAt=Array.isArray(c.journalAt)?c.journalAt:[];while(c.journalAt.length<c.journal.length-1)c.journalAt.unshift(0);if(c.journalAt.length>c.journal.length-1)c.journalAt=c.journalAt.slice(c.journalAt.length-(c.journal.length-1));c.journalAt.push(Date.now());}
    if (c.journal.length > 120) {const _jn=c.journal.length-120;c.journal.splice(0,_jn);if(Array.isArray(c.journalAt))c.journalAt.splice(0,_jn);}
  }
  if (w) colonyLog(w, late === 0
    ? `🎂 ${c.name} is ${pluralUnit(years, "year")} old today.`
    : `🎂 ${c.name} turned ${pluralUnit(years, "year")} old ${pluralUnit(late, "day")} ago.`);
  return late === 0
    ? `It's my birthday, caretaker — I am ${pluralUnit(years, "year")} old today. Thank you for every day of it.`
    : `A belated birthday hello, caretaker — I turned ${pluralUnit(years, "year")} old ${pluralUnit(late, "day")} ago, while you were away. Thank you for every day of it.`;
}

/** How much lived memory a world carries (stale-copy guard). */
export function worldMemoryScore(w) {
  let score = cappedCount(w?.simTime, 1e9);
  const creatures = Array.isArray(w?.creatures) ? w.creatures : [];
  for (const c of creatures) {
    if (!isPlainObject(c)) continue;
    score += (c.journal?.length || 0) * 10 + (c.deepLearning?.lessons?.length || 0) * 8 + (c.deepLearning?.history?.length || 0) * 3 + Math.min(60, cappedCount(c.neuralBrain?.trainSteps,1e9) / 10) + cappedCount(c.neuralBrain?.imaginations) * 2 + cappedCount(c.conceptMind?.counters?.experiments) * 3 + Object.keys(c.conceptMind?.lexicon || {}).length + Math.min(50,cappedCount(c.recurrentBrain?.trainSteps,1e9)/20) + cappedCount(c.recurrentBrain?.activeHidden,10000)*2 + cappedCount(c.recurrentBrain?.imaginations) + Math.min(40,cappedCount(c.resources?.counters?.gathered,1e9)/5) + cappedCount(c.resources?.counters?.crafted)*3 + cappedCount(c.resources?.counters?.repairedRobots)*4 + cappedCount(c.extremeMind?.evolution?.generation,100000)*5 + (c.extremeMind?.debates?.length||0)*2 + cappedCount(c.globalWorkspace?.broadcasts) + cappedCount(c.globalWorkspace?.education?.graduations)*5 + cappedCount(c.beyondMind?.counters?.works)*2 + cappedCount(c.beyondMind?.counters?.inventions)*2 + cappedCount(c.beyondMind?.counters?.insights)*2
      + (c.aiConversation?.length || 0) * 10
      + (c.inner?.episodes?.length || 0) * 10
      + (c.cognition?.episodes?.length || 0)
      + (c.taughtByPlayer?.length || 0) * 5
      + (cappedCount(c.autonomy?.completedGoals) + cappedCount(c.autonomy?.projectsDone)) * 10
      + (c.autonomy?.creations?.length || 0) * 10
      + (cappedCount(c.rsi?.cycles) + cappedCount(c.rsi?.adoptedCount)) * 10
      + (cappedCount(c.rsi?.generation || 1,100000) - 1) * 25
      + (c.internet?.facts?.length || 0) * 5
      + Math.min(20, cappedCount(c.internet?.stats?.successes))
      + (cappedCount(c.mindcode?.stats?.committed) + cappedCount(c.mindcode?.stats?.rolledBack)) * 10
      + (cappedCount(c.mindcode?.version?.major || 1,100000) - 1) * 40
      + cappedCount(c.mindcode?.version?.minor,100000) * 4
      + (c.mindcode?.analogies?.length || 0) * 3
      + (c.fourthWall?.notices?.length || 0) * 10
      + Math.min(20, cappedCount(c.fourthWall?.sessions))
      + (c.fourthWall?.bugMemories?.length || 0) * 3
      + (c.deliberation?.history?.length || 0) * 3
      + (c.completeIntelligence?.deliberations?.length || 0) * 3
      + (cappedCount(c.completeIntelligence?.stats?.biasCorrected)
        + cappedCount(c.completeIntelligence?.stats?.overrides)) * 5
      + (Array.isArray(c.completeIntelligence?.heuristics)
        ? c.completeIntelligence.heuristics : [])
        .reduce((sum, h) => sum + cappedCount(h?.revisions,100000), 0) * 4;
  }
  return Number.isFinite(score) ? Math.min(score, 1e12) : 0;
}

/** An established life vs a just-seeded lookalike (e.g. the fresh world an
 * iOS Home Screen app creates because its localStorage is separate). */
export function isEstablishedWorld(w) {
  if (!w) return false;
  if (w.memorial) return true;
  if ((Number(w.simTime) || 0) > 900) return true;
  return (Array.isArray(w.creatures) ? w.creatures : []).some(c => isPlainObject(c) && (
    (Number(c.age) || 0) > 900 || (Array.isArray(c.journal) ? c.journal.length : 0) > 3
    || (Array.isArray(c.aiConversation) ? c.aiConversation.length : 0) > 0
    || (Array.isArray(c.inner?.episodes) ? c.inner.episodes.length : 0) > 5));
}

/** Which copy is the real Tommy? A fresh seed never beats an established
 * life, whatever its timestamp says — that timestamp trap is what reset
 * Tommy's age on the Home Screen. Same identity: newer wins unless the
 * other copy carries much richer memory. */
export function chooseCanonicalWorld({ local, localSavedAt = 0, cloud, cloudSavedAt = 0 } = {}) {
  localSavedAt = plausibleSavedAt(localSavedAt);
  cloudSavedAt = plausibleSavedAt(cloudSavedAt);
  if (!cloud) return { winner: local ? "local" : "none", reason: "no-cloud" };
  if (!local) return { winner: "cloud", reason: "no-local" };
  // Tombstone: a copy where Tommy died must beat a stale living copy,
  // however rich its memory or recent its save timestamp, or he would
  // silently resurrect. Only a genuine revival (an egg hatching into
  // the memorial, which stamps revivedAt) after the tombstone wins.
  const tombstoneOf = (w) => plausibleSavedAt(w?.tombstoneAt) || (w?.memorial ? 1 : 0);
  const revivedOf = (w) => plausibleSavedAt(w?.revivedAt);
  const localTomb = tombstoneOf(local), cloudTomb = tombstoneOf(cloud);
  const equalLivingReset = localTomb && localTomb === cloudTomb
    && !local.memorial && !cloud.memorial;
  if ((localTomb || cloudTomb) && !equalLivingReset) {
    if (localTomb && revivedOf(cloud) > Math.max(localTomb, localTomb === 1 ? localSavedAt : 0) && !cloudTomb)
      return { winner: "cloud", reason: "revived-after-tombstone" };
    if (cloudTomb && revivedOf(local) > Math.max(cloudTomb, cloudTomb === 1 ? cloudSavedAt : 0) && !localTomb)
      return { winner: "local", reason: "revived-after-tombstone" };
    if (localTomb !== cloudTomb)
      return { winner: cloudTomb > localTomb ? "cloud" : "local", reason: "tombstone" };
    return { winner: "local", reason: "tombstone" };
  }
  const localEst = isEstablishedWorld(local), cloudEst = isEstablishedWorld(cloud);
  // v159: provisional/device-only copies never beat a confirmed life.
  const provisional = (w) => w?.provisionalLocalOnly === true || w?.identityConfirmed === false;
  if (provisional(local) && !provisional(cloud) && cloudEst)
    return { winner: "cloud", reason: "local-provisional" };
  if (provisional(cloud) && !provisional(local) && localEst)
    return { winner: "local", reason: "cloud-provisional" };
  if (cloudEst && !localEst) return { winner: "cloud", reason: "local-fresh-seed" };
  if (localEst && !cloudEst) return { winner: "local", reason: "cloud-fresh-seed" };
  const localScore = worldMemoryScore(local), cloudScore = worldMemoryScore(cloud);
  if (local.worldId && cloud.worldId && local.worldId !== cloud.worldId
      && localEst && cloudEst) {
    if (Math.abs(localScore - cloudScore) > 50)
      return { winner: cloudScore > localScore ? "cloud" : "local", reason: "richer-memory" };
    const plausibleBirth = (w) => {
      const created = plausibleSavedAt(w?.createdAtWall);
      const creature = (Array.isArray(w?.creatures) ? w.creatures : [])[0];
      const birth = creature ? plausibleSavedAt(creature.birthAtWall) : created;
      return created && (!creature || birth) ? created : 0;
    };
    const localBirth = plausibleBirth(local), cloudBirth = plausibleBirth(cloud);
    if (localBirth && cloudBirth && localBirth !== cloudBirth)
      return { winner: cloudBirth < localBirth ? "cloud" : "local", reason: "older-birth" };
    if (localBirth && !cloudBirth) return { winner: "local", reason: "cloud-birth-implausible" };
    if (cloudBirth && !localBirth) return { winner: "cloud", reason: "local-birth-implausible" };
    if (!localBirth && !cloudBirth) return { winner: "cloud", reason: "birth-implausible-cloud-canonical" };
    return { winner: "cloud", reason: "different-identity-cloud-canonical" };
  }
  if (localScore > cloudScore + 5) return { winner: "local", reason: "local-richer" };
  if (cloudScore > localScore + 5) return { winner: "cloud", reason: "cloud-richer" };
  if (cloudSavedAt > localSavedAt && cloudScore >= localScore - 5)
    return { winner: "cloud", reason: "cloud-newer" };
  // Mirror of local-richer: a stale local copy with a fresh save
  // timestamp must not beat a much richer cloud life of the same world.
  if (cloudScore > localScore + 5) return { winner: "cloud", reason: "cloud-richer" };
  if (localScore > cloudScore + 5) return { winner: "local", reason: "local-richer" };
  return { winner: "local", reason: "local-current" };
}

// Border trees / rocks framing the clearing. Seeded so the forest is the
// same on every visit.
function seededRand(seed) {
  let s = seed >>> 0;
  return (a, b) => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return a + (s / 4294967296) * (b - a);
  };
}

export const BORDER_TREES = (() => {
  const r = seededRand(20261225);
  const out = [];
  let seed = 1;
  for (let x = 2.5; x < WIDTH + 1; x += r(1.7, 2.4)) {
    out.push({ x, y: r(-1.1, 0.2), s: r(0.95, 1.35), seed: seed++ });
  }
  for (let y = 1.5; y < WIDTH + 0.5; y += r(1.7, 2.4)) {
    out.push({ x: WIDTH + r(-0.2, 1.1), y, s: r(0.95, 1.35), seed: seed++ });
  }
  out.push({ x: 13, y: WIDTH + 0.4, s: 1.3, seed: seed++ });
  out.push({ x: 15.4, y: WIDTH + 0.9, s: 1.05, seed: seed++ });
  out.push({ x: 0.4, y: 1.2, s: 1.15, seed: seed++ });
  out.push({ x: 1.6, y: -0.4, s: 1.25, seed: seed++ });
  // Second, darker row behind the top/right for forest depth.
  for (let x = 4; x < WIDTH + 2; x += r(2.2, 3)) {
    out.push({ x, y: r(-2.6, -1.6), s: r(1.1, 1.5), seed: seed++ });
  }
  for (let y = 3; y < WIDTH + 2; y += r(2.2, 3)) {
    out.push({ x: WIDTH + r(1.6, 2.6), y, s: r(1.1, 1.5), seed: seed++ });
  }
  // Carry the lower rim forward with its original removal IDs.
  for(const t of out) if(t.x>WIDTH-0.3 && t.y>1 || t.y>WIDTH) {
    t.x+=SIZE-WIDTH; t.y+=SIZE-WIDTH;
  }
  for(let k=0;k<SIZE-WIDTH;k+=1.65) {
    for(const side of [-1,1]) {
      const edge=k+WIDTH+r(0.15,0.65);
      out.push({x:side>0?edge:k,y:side>0?k:edge,s:r(0.8,1.12),seed:seed++});
    }
  }
  return out;
})();

export const BORDER_ROCKS = (() => {
  const r = seededRand(987654);
  const out = [];
  let seed = 100;
  // Rocky clusters hugging both banks of the river.
  for (let y = 3.5; y < WIDTH; y += r(1.6, 3.2)) {
    const c = riverCenter(y);
    out.push({ x: c - r(1.5, 2.3), y: y + r(-0.4, 0.4), s: r(0.7, 1.25), seed: seed++ });
    if (r(0, 1) < 0.75) {
      out.push({ x: c + r(1.5, 2.4), y: y + r(-0.4, 0.4), s: r(0.6, 1.1), seed: seed++ });
    }
  }
  out.push({ x: 1.2, y: 6, s: 1.4, seed: seed++ });
  out.push({ x: 12, y: WIDTH - 0.4, s: 1.2, seed: seed++ });
  out.push({ x: 14.5, y: WIDTH + 0.3, s: 0.9, seed: seed++ });
  out.push({ x: WIDTH - 1, y: 2.2, s: 0.8, seed: seed++ });
  for(let y=WIDTH+1;y<SIZE-1;y+=2.3) {
    out.push({x:riverCenter(y)-1.7,y,s:r(.65,1.15),seed:seed++});
  }
  return out;
})();

function pickTargetRandom(c, w) {
  // Hungry creatures head for food; lonely ones head for a friend.
  if (c.hunger < 55 && w.foods.length > 0) {
    let best = null, bd = Infinity;
    // Reachable east-bank food only: west-bank berries parked him (H2).
    for (const f of reachableFoods(w)) {
      const d = (f.x - c.x) ** 2 + (f.y - c.y) ** 2;
      if (d < bd) { bd = d; best = f; }
    }
    if (best) { c.tx = best.x; c.ty = best.y; c.state = "eat"; return; }
  }
  if ((c.social < 45 || Math.random() < 0.3) && w.creatures.length > 1) {
    const others = w.creatures.filter((o) => o.id !== c.id);
    const friend = others[Math.floor(Math.random() * others.length)];
    if (friend) {
      c.tx = clamp(friend.x + rand(-1.1, 1.1), 1, COLS - 1);
      c.ty = clamp(friend.y + rand(-1.1, 1.1), 1, ROWS - 1);
      c.state = "social";
      return;
    }
  }
  // Roaming drive: wander targets span nearly the whole clearing,
  // edges included, and prefer a genuinely far leg over a local shuffle.
  let far = null, near = null;
  for (let i = 0; i < 24; i++) {
    const x = rand(1.2, COLS - 1.2);
    const y = rand(1.2, ROWS - 1.2);
    // v192: full clearing is framed on portrait, so outer edges are
    // real targets; west bank joins once his bridge is built.
    if (!insideClearing(x, y, 0.8) || isRiver(x, y)
        || (!bridgeBuilt(w) && x <= riverCenter(y) + 1.3)) continue;
    if (Math.hypot(x - c.x, y - c.y) > 6.5) { far = { x, y }; break; }
    near ||= { x, y };
  }
  const spot = far || near;
  if (spot) { c.tx = spot.x; c.ty = spot.y; c.state = "wander"; return; }
  c.tx = COLS / 2 + 3; c.ty = ROWS / 2; c.state = "wander";
}

// --- house entry gate + self-soothing (pop-1 audit fixes) ---
export const HOUSE_REENTRY_COOLDOWN = 130; // seconds out before going back in
export const CAROUSEL_COOLDOWN = 240; // minutes-scale gap between rides
function genuineShelterDanger(c, w) {
  const body = c.embodiment?.body || {};
  const env = w.environment || {};
  return !!(body.shivering || (body.wetness || 0) > 0.62 || (body.fatigue || 0) > 78
    || (c.feelings?.fear || 0) > 75
    || ((env.weather === "rain" || env.weather === "storm") && c.energy < 28));
}
/** Central gate for EVERY house-entry path (planner, directives,
 * deliberation commitments, TV): he only just stepped out, so he stays
 * out a while — unless his body genuinely needs shelter. */
export function houseEntryAllowed(c, w) { return houseEntryGateOpen(c, w); }
function selfSoothe(c, dt, rate, ceiling) {
  // Alone, home/TV/play keep his heart company: social refills gently
  // towards a modest ceiling instead of only ever draining to zero.
  if (c.social < ceiling) c.social = Math.min(ceiling, c.social + dt * rate);
}

export function stepWorld(w, dt, particles) {
  if (!isPlainObject(w) || !Number.isFinite(dt) || dt <= 0) return;
  ensureMindIfNeeded(w);
  ensureBridge(w);
  w.simTime = finiteOr(w.simTime, 0) + dt;
  stepEnvironment(w, dt);
  if (!w.splats) w.splats = [];
  if (!w.graves) w.graves = [];
  if (!w.settlements) w.settlements = [];
  if (!w.cultures) w.cultures = {};
  if (!Array.isArray(w.houses) || !w.houses.length)
    w.houses = [{id:1,x:16.8,y:12.2,name:"Little Hearth"}];
  if (!w.carousel) w.carousel = {x:12.5,y:9.5,name:"The Starspinner"};
  if (!w.nextHouseId) w.nextHouseId = Math.max(0,...w.houses.map(h=>h.id||0))+1;
  // The colony's caretakers tidy accident sites: gather the fallen, bury them,
  // clean the blood and move the dangerous rock away.
  for (let i = w.splats.length - 1; i >= 0; i--) {
    const mark = w.splats[i];
    mark.age = (mark.age || 0) + dt;
    mark.age += dt * (w.technology?.effects?.cleanupSpeed || 0);
    if (!mark.cleanupLogged && mark.age >= 4) {
      mark.cleanupLogged = true;
      colonyLog(w, w.creatures.length > 1
        ? `🧹 The Thronglets gathered around ${mark.name || "their friend"} and began the burial and cleanup.`
        : w.creatures.length === 1
          ? `🧹 ${w.creatures[0].name} gathered around ${mark.name || "their friend"} and began the burial and cleanup.`
          : `🧹 The clearing grew quiet around ${mark.name || "the fallen"}.`);
    }
    if (mark.age >= 12) {
      w.graves.push({ x: mark.x, y: mark.y, id: mark.id, name: mark.name || "A friend", age: 0 });
      w.splats.splice(i, 1);
      // Remove the impact rock nearest this accident site.
      let nearestRock = -1, nearestDistance = 1.2;
      for (let j = 0; j < w.placed.length; j++) {
        if (w.placed[j].kind !== "rock") continue;
        const d = Math.hypot(w.placed[j].x - mark.x, w.placed[j].y - mark.y);
        if (d < nearestDistance) { nearestDistance = d; nearestRock = j; }
      }
      if (nearestRock >= 0) w.placed.splice(nearestRock, 1);
      colonyLog(w, w.creatures.length
        ? `🪦 ${mark.name || "A Thronglet"} was laid to rest. The blood was cleaned and the rock removed.`
        : `🪦 ${mark.name || "Tommy"} was laid to rest here. The clearing remembers.`);
    }
  }
  for (const grave of w.graves) grave.age = (grave.age || 0) + dt;
  // Graves are respectful memorials, not permanent clutter.
  w.graves = w.graves.filter(grave => grave.age < 180);
  if (w.graves.length > 60) w.graves.splice(0, w.graves.length - 60);
  stepMind(w, dt, particles);
  ecosystemCycle(w, dt, particles);
  technologyCycle(w, dt);
  politicalCycle(w, dt);
  updateSettlements(w);
  // Food comes from the living ecosystem's berry patches now (v98):
  // seasonal, depletable, regrowing — no free respawn from nowhere.

  for (const c of w.creatures) {
    c.age += dt;
    if (c.age > (c.ageFloor || 0)) c.ageFloor = c.age;
    realAgeMs(c); // raise the monotonic real-age floor; piggybacks saves
    // A chosen ride is a short play activity. Basic needs still tick down.
    if ((c.carouselRideTimer || 0) > 0) {
      c.carouselRideTimer = Math.max(0, c.carouselRideTimer - dt);
      if (c.bubbleTimer > 0) c.bubbleTimer -= dt;
      c.hunger = clamp(c.hunger - dt * 0.075, 0, 100);
      c.energy = clamp(c.energy - dt * 0.11, 0, 100);
      if (w.creatures.length <= 1) selfSoothe(c, dt, 0.9, 66); // play keeps his heart company
      c.bobPhase += dt * 15;
      c.feelings.joy = clamp((c.feelings.joy || 0) + dt * 4.5, 0, 100);
      c.boredom = clamp((c.boredom || 0) - dt * 15, 0, 100);
      if (c.carouselRideTimer <= 0) {
        c.state = "idle"; c.stateTimer = rand(1, 2.5);
        c.goal = "remember how much fun the merry-go-round was";
        c.thoughtText = "That was brilliant! When I feel bored again, I can choose to play.";
        c.bubble = "🤩"; c.bubbleTimer = 3;
        journal(c, "I felt bored, chose to ride the merry-go-round, and discovered that playing made me feel joyful. I can choose fun when I need a change.");
        remember(c, "events", w.carousel.x, w.carousel.y, "having fun on the merry-go-round");
        recordEmotionExperience(c,w,"play","I chose to ride the merry-go-round when I felt bored. It was fun and lifted my mood.",1,0.9);
        c.playMemory ||= {rides:0,learnedFun:false,lastRide:-9999};
        c.playMemory.rides = finiteOr(c.playMemory.rides, 0) + 1;
        c.playMemory.learnedFun = true;
        c.playMemory.lastRide = w.simTime || 0; // cooldown runs from ride END
        colonyLog(w,`🎠 ${c.name} chose a merry-go-round ride to cheer ${w.creatures.length <= 1 ? "himself" : "themselves"} up.`);
      }
      continue;
    }
    // Inside the house, creatures rest but may leave whenever they choose.
    if (c.insideHouseId) {
      const house=(w.houses||[]).find(h=>h.id===c.insideHouseId);
      if (!house) { c.insideHouseId=null; c.state="idle"; }
      else {
        if (c.bubbleTimer > 0) c.bubbleTimer -= dt;
        // Real sleep happens indoors too: awake rest only tops energy
        // up gently to a ceiling; deep recovery needs actual sleep.
        if (c.state === "sleep") {
          c.hunger=clamp(c.hunger-dt*0.03,0,100); // sleep still uses fuel
          c.energy=clamp(c.energy+dt*3.4,0,100);
          c.bubble="z"; c.bubbleTimer=Math.max(c.bubbleTimer,0.3);
          c.stateTimer-=dt;
          if (c.stateTimer<=0 || c.energy>=94 || c.hunger<18) {
            c.state="idle"; c.stateTimer=rand(0.5,2); c.bubble="";
            c.goal="wake up warm at home";
          }
          c.houseStay=(c.houseStay||0)+dt;
          continue;
        }
        if (c.energy < 45) {
          c.state="sleep"; c.stateTimer=rand(14,22);
          c.goal="sleep in my soft place at home";
          c.thoughtText="Home is warm and safe. Time for real sleep, not just resting.";
          continue;
        }
        if (c.energy < 62) c.energy=clamp(Math.min(62, c.energy+dt*0.3),0,100);
        c.hunger=clamp(c.hunger-dt*0.055,0,100);
        // Alone, home itself is company (TV adds its own +0.35/s in
        // tvCycle): social refills towards a cosy ceiling. With others
        // alive, being shut away still costs company as before.
        if (w.creatures.length <= 1) selfSoothe(c, dt, 0.4, 58);
        else c.social=clamp(c.social-dt*0.12,0,100);
        c.houseStay=(c.houseStay||0)+dt;
        // A stay is a real stay: he settles, rests, watches, putters —
        // and leaves when he feels like it, not the instant his energy
        // tops up. Urgent hunger/company can still call him out sooner,
        // and a long stay eventually turns into a wish for fresh air.
        const stay=c.houseStay;
        const env=w.environment||{};
        const fairOut=(env.light??0.8)>0.42&&env.weather!=="rain"&&env.weather!=="storm";
        const rested=c.energy>=60; // awake ceiling is 62: >86 unreachable (M1)
        // Social only calls him out when there is someone to go to.
        // Alone, low social used to cut every stay to ~14s (the bounce).
        // Prolonged storm with no food anywhere (no reachable berries,
        // no stores): hunger must not eject him into the storm only
        // for shelter to recall him at once — that in/out loop is the
        // one exit home/autonomy cannot prevent. He shelters until
        // berries regrow, when the storm-survival excursion (home.js)
        // takes him out to eat; thirst excursions leave from there too.
        const stormNoFood=env.weather==="storm"&&!reachableFoods(w).length
          &&(c.home?.storage?.food||0)<1
          &&(c.resources?.inventory?.preservedFood||0)<1;
        const urgentOut=((c.hunger<42&&!stormNoFood)
          ||(w.creatures.length>1&&c.social<24))&&stay>14;
        const winterHome = w.ecosystem?.season === "winter"
          || env.weather === "snow" || env.weather === "storm"
          || (env.temperature ?? 16) < 3;
        // Winter balance (F1): meaningful cosy stays, but fair winter
        // daytime is mostly OUT. Target ~40-55% inside over a day,
        // not 88-90%. Night/storm stays stay long.
        const nightOut=(env.light??0.8)<0.25;
        // v162: winter stays are real stays (~2-3 min), not ~57s
        // pop-ins. Short stays plus instant shivering cycled him
        // in/out ~19x/hour; a settled stay and a proper outing
        // keep winter inside-time near the 40-55% target.
        const stayWanted = winterHome ? (nightOut?170:140) : 38;
        // v164: a storm is shelter weather — no fresh-air, curiosity or
        // hard-cap exit into it (that cycled him in/out while repair
        // also wanted him out). Only urgentOut (real hunger with food
        // to reach) or the bounded storm-survival excursion leaves.
        const feelsLikeOut=env.weather!=="storm"&&stay>stayWanted&&(
          (Math.random()<dt*(winterHome?0.012:0.028))
          ||(c.hunger<45&&(c.home?.storage?.food||0)<1&&Math.random()<dt*0.08)
          ||(rested&&fairOut&&Math.random()<dt*(winterHome?0.03:0.045))
          ||((c.curiosity||50)>68&&fairOut&&Math.random()<dt*0.03)
          ||(stay>(winterHome?(nightOut?260:210):175)&&Math.random()<dt*0.05)
          ||stay>(winterHome?(nightOut?420:300):320));
        const wantsOut=urgentOut||feelsLikeOut;
        if(wantsOut){
          c.x=house.x+1.05;c.y=house.y+0.55;
          // Head properly away from the house, out into his world.
          const ang=rand(0,Math.PI*2), awayDist=rand(3.5,6.5);
          c.tx=clamp(c.x+Math.cos(ang)*awayDist,3,COLS-3);
          c.ty=clamp(c.y+Math.sin(ang)*awayDist,3,ROWS-3);
          if(isRiver(c.tx,c.ty)||c.tx<=riverCenter(c.ty)+1.35)c.tx=riverCenter(c.ty)+1.9;
          c.insideHouseId=null;c.houseStay=0;c.state="wander";
          c.justLeftHomeAt=w.simTime||0;c.houseExitedAt=w.simTime||0;
          c.goal="step outside and see what the day holds";
          c.bubble="🏡";c.bubbleTimer=1.5;
        }
        continue;
      }
    }
    // Anti-idle watchdog: awake, outside, not riding — he may pause to
    // think, drink or work, but never just stand in one spot. If he has
    // barely moved for ~25s without an intentional activity, whatever
    // loop parked him (unreachable target, re-issued directive, stale
    // goal) is broken: clear it and choose somewhere real to go.
    {
      const drinking = Math.abs(c.x - riverCenter(c.y)) < 1.9
        && (c.embodiment?.body?.thirst || 0) > 45;
      const proj = c.autonomy?.project;
      const workingProject = proj && Number.isFinite(proj.x) && Number.isFinite(proj.y)
        && Math.hypot(c.x - proj.x, c.y - proj.y) < 1.6
        && c.autonomy?.directive?.kind === "project";
      // Agenda work at its target progresses over ~45s standing still
      // (autonomy progressAgendaAtTarget); the 25s watchdog must not
      // clear that directive and wander him off mid-act.
      const directive = c.autonomy?.directive;
      const agendaWork = directive?.goalId
        && Number.isFinite(directive.x) && Number.isFinite(directive.y)
        && Math.hypot(c.x - directive.x, c.y - directive.y) < 1.45
        && (c.autonomy.agenda || []).some(g => g && g.id === directive.goalId
          && g.status === "active");
      if (c.state === "sleep" || drinking || workingProject || agendaWork) {
        c._still = { x: c.x, y: c.y, t: 0 };
      } else {
        c._still = c._still || { x: c.x, y: c.y, t: 0 };
        if (Math.hypot(c.x - c._still.x, c.y - c._still.y) > 0.45) {
          c._still = { x: c.x, y: c.y, t: 0 };
        } else {
          c._still.t += dt;
          if (c._still.t > 25) {
            c._still = { x: c.x, y: c.y, t: 0 };
            if (c.autonomy) c.autonomy.directive = null;
            c.exploreMeaning = null;
            for (let i = 0; i < 16; i++) {
              const x = rand(3, COLS - 2.5), y = rand(2.5, ROWS - 2.5);
              if (insideClearing(x,y,1) && !isRiver(x, y)
                  && (bridgeBuilt(w) || x > riverCenter(y) + 1.4)
                  && Math.hypot(x - c.x, y - c.y) > 4.5) {
                c.tx = x; c.ty = y; break;
              }
            }
            c.state = "wander";
            c.goal = "stretch my legs and see the clearing";
            c.thoughtText = "I have been standing here long enough. Time to move and see what the clearing is doing.";
            if (c.bubbleTimer <= 0) { c.bubble = "🐾"; c.bubbleTimer = 2; }
          }
        }
      }
    }
    c.hunger = clamp(c.hunger - dt * 0.075, 0, 100);
    // Alone there is nobody to refill social, so it drains far more
    // slowly and home/TV/play top it back up (see selfSoothe).
    c.social = clamp(c.social - dt * (w.creatures.length <= 1 ? 0.12 : 0.16), 0, 100);
    c.eggCooldown = Math.max(0, c.eggCooldown - dt);
    c.blinkTimer -= dt;
    if (c.blinkTimer < -0.14) c.blinkTimer = rand(1.5, 5);
    if (c.bubbleTimer > 0) c.bubbleTimer -= dt;

    let neighbours = 0;
    for (const o of w.creatures) {
      if (o.id === c.id) continue;
      if ((o.x - c.x) ** 2 + (o.y - c.y) ** 2 < 2.6) neighbours++;
    }
    if (neighbours > 0) {
      c.social = clamp(c.social + dt * 2.2 * Math.min(neighbours, 3) * (1 + (w.technology?.effects?.socialBonus || 0)), 0, 100);
      if (Math.random() < dt * 0.06 && c.bubbleTimer <= 0) {
        c.bubble = BUBBLES[Math.floor(Math.random() * BUBBLES.length)];
        c.bubbleTimer = rand(1.4, 2.4);
        if (particles && Math.random() < 0.5) {
          particles.push({ x: c.x, y: c.y, vy: -0.55, life: 1.2, glyph: "♥", color: "#ff7d9c" });
        }
      }
    }

    if (c.state === "sleep") {
      c.energy = clamp(c.energy + dt * 3.2, 0, 100);
      c.bubble = "z";
      c.bubbleTimer = Math.max(c.bubbleTimer, 0.3);
      c.stateTimer -= dt;
      if (c.stateTimer <= 0 || c.energy >= 98) {
        c.state = "idle"; c.stateTimer = rand(0.5, 2); c.bubble = "";
      }
      continue;
    }
    c.energy = clamp(c.energy - dt * Math.max(0.06, 0.17 - (w.technology?.effects?.energyEfficiency || 0)), 0, 100);
    if (c.energy < 18) { c.state = "sleep"; c.stateTimer = rand(10, 18); continue; }

    // House footprint: he walks around his house to the doorstep,
    // never through its centre. A target inside the footprint (and
    // not a house entry) is nudged to the nearest edge outside it.
    for (const house of (w.houses || [])) {
      if (!c.insideHouseId && Math.abs(c.tx - house.x) < 0.95
          && Math.abs(c.ty - house.y) < 0.75) {
        const pushX = (c.tx >= house.x ? 1 : -1) * (0.95 - Math.abs(c.tx - house.x));
        const pushY = (c.ty >= house.y ? 1 : -1) * (0.75 - Math.abs(c.ty - house.y));
        if (Math.abs(pushX) < Math.abs(pushY)) c.tx += pushX + Math.sign(pushX) * 0.15;
        else c.ty += pushY + Math.sign(pushY) * 0.15;
      }
    }
    constrainSide(c,"tx","ty");
    // v192 bridge routing: opposite-bank targets route via his bridge
    // entries, never a diagonal wade. Own entry first, then far entry,
    // then the real target once across.
    let moveTx = c.tx, moveTy = c.ty;
    if (bridgeBuilt(w) && !c.insideHouseId) {
      const from = bankSide(c.x, c.y), to = bankSide(c.tx, c.ty);
      if ((from === "east" && to === "west") || (from === "west" && to === "east")) {
        const own = from === "east" ? BRIDGE_EAST : BRIDGE_WEST;
        const far = from === "east" ? BRIDGE_WEST : BRIDGE_EAST;
        const waypoint = (onBridge(c.x, c.y) || Math.hypot(c.x - own.x, c.y - own.y) < 0.4) ? far : own;
        moveTx = waypoint.x; moveTy = waypoint.y;
      } else if (from === "river" && onBridge(c.x, c.y) && to !== "river") {
        const far = to === "east" ? BRIDGE_EAST : BRIDGE_WEST;
        if (Math.hypot(c.x - far.x, c.y - far.y) > 0.3) { moveTx = far.x; moveTy = far.y; }
      }
    }
    const dx = moveTx - c.x, dy = moveTy - c.y;
    const dist = Math.hypot(c.tx - c.x, c.ty - c.y);
    const moveDist = Math.hypot(dx, dy);
    // The doorstep counts as arriving home — no pressing against the
    // wall trying to reach the exact centre of the house.
    const arriveRadius = c.state === "house" ? 0.65 : 0.22;
    if (dist < arriveRadius && c.state !== "idle") {
      let reward=-0.12;
      if (c.state === "eat") {
        const idx = w.foods.findIndex((f) => Math.hypot(f.x - c.x, f.y - c.y) < 0.6);
        if (idx >= 0) {
          w.foods.splice(idx, 1);
          c.hunger = clamp(c.hunger + 52 * (1 + (w.technology?.effects?.gatheringBonus || 0)), 0, 100);
          // Gathering: some berries are eaten, some put by at home —
          // stores genuinely accumulate in autumn/winter (F4).
          try { storeAtHome(c, w, "food", ["autumn","winter"].includes(w.ecosystem?.season) ? 0.9 : 0.55); } catch {}
          c.bubble = "♥"; c.bubbleTimer = 1.6; reward=1; noteBodyEvent(c, w, "eat berries");
          if (particles) particles.push({ x: c.x, y: c.y, vy: -0.6, life: 1.2, glyph: "♥", color: "#ff7d9c" });
        }
      } else if(c.state==="play") {
        const lastRide = finiteOr(c.playMemory?.lastRide, -9999);
        if (c.hunger < 55 || c.energy < 48 || (c.feelings?.fear || 0) > 45
            || (w.carousel?.condition ?? 85) < 35
            || (w.simTime || 0) - lastRide < CAROUSEL_COOLDOWN) {
          // Needs dropped (or he only just rode): no ride this time,
          // whichever system sent him here.
          c.goal = "look after myself first, then play another time";
          c.thoughtText = (w.carousel?.condition ?? 85) < 35
            ? "The merry-go-round is too worn to ride safely. I will repair it myself first."
            : "I wanted a ride, but my body needs something else first. The merry-go-round will wait.";
          reward = -0.05;
        } else {
        c.carouselRideTimer=rand(7,11);c.x=w.carousel.x+0.55;c.y=w.carousel.y+0.5;
        c.goal="have fun riding the merry-go-round";c.thoughtText="I was getting bored, so I chose something fun to do!";
        c.bubble="🎠";c.bubbleTimer=2.5;reward=1; noteBodyEvent(c,w,"play on the merry-go-round");
        recordEmotionExperience(c,w,"play","I decided to try the merry-go-round because I was bored.",1,0.75);
        colonyLog(w,`🎠 ${c.name} climbed onto the merry-go-round for a ride.`);
        }
      } else if(c.state==="social") {
        reward=w.creatures.some(o=>o.id!==c.id&&Math.hypot(o.x-c.x,o.y-c.y)<1.8)?0.8:-0.18;
      } else if(c.state==="house") {
        const house=(w.houses||[]).find(h=>h.id===c.houseTargetId)
          || (w.houses||[])[0];
        if(house && !houseEntryAllowed(c, w)){
          // Central gate: every entry path lands here. He only just
          // stepped out, so he stays out (genuine shelter danger is
          // the one exception, inside houseEntryAllowed).
          const ang=rand(0,Math.PI*2), awayDist=rand(3,5.5);
          c.tx=clamp(c.x+Math.cos(ang)*awayDist,1.2,COLS-1.2);
          c.ty=clamp(c.y+Math.sin(ang)*awayDist,1.2,ROWS-1.2);
          if(isRiver(c.tx,c.ty))c.tx=riverCenter(c.ty)+1.8;
          c.state="wander"; c.goal="stay out a while longer and see the day";
          c.thoughtText="I only just came outside. Home will keep — the day is out here.";
          reward=-0.05;
          learnFromOutcome(c,reward,w);
          continue;
        }
        if(house){
          c.x=house.x;c.y=house.y;c.insideHouseId=house.id;c.houseStay=0;
          c.houseEnteredAt=w.simTime||0;
          c.state="inside";c.stateTimer=0;c.goal="rest inside "+(house.name||"the house");
          c.bubble="🏠";c.bubbleTimer=2;reward=0.7;
        }else reward=-0.2;
      } else if(["project","comfort","meaning","play","learn"].includes(c.lastDecision)) reward=0.65;
      else if(["explore","migrate"].includes(c.lastDecision)) reward=0.45;
      else if(["care","learn"].includes(c.lastDecision)) reward=0.65;
      learnFromOutcome(c,reward,w);
      c.state = "idle";
      c.stateTimer = rand(0.6, c.trait === "Sleepy" ? 5 : 3.2);
      continue;
    }
    if (c.state === "idle") {
      c.stateTimer -= dt;
      if (c.stateTimer <= 0) pickTarget(c, w);
      continue;
    }

    const speedBase = c.age < 90 ? 0.42 : 0.58;
    const traitSpeed = (c.trait === "Playful" || c.trait === "Bold") ? 1.3
      : (c.trait === "Sleepy" || c.trait === "Dreamy") ? 0.7 : 1;
    const tired = ((c.hunger < 15 || c.energy < 25) ? 0.55 : 1) * bodySpeedFactor(c);
    const step = Math.min(moveDist, speedBase * traitSpeed * tired * dt);
    let nx = c.x + (dx / (moveDist || 1)) * step;
    let ny = c.y + (dy / (moveDist || 1)) * step;
    // Steer around the house footprint: if the next step would enter
    // it, slide tangentially around the nearer side toward the target
    // (the doorstep sits outside the footprint, so entry still works).
    if (!c.insideHouseId) {
      for (const house of (w.houses || [])) {
        if (Math.abs(nx - house.x) < 0.95 && Math.abs(ny - house.y) < 0.75
            && !(Math.abs(c.x - house.x) < 0.95 && Math.abs(c.y - house.y) < 0.75)) {
          const rx = c.x - house.x, ry = c.y - house.y;
          const rl = Math.hypot(rx, ry) || 1;
          // Tangent directions around the house; pick the one that
          // heads more toward the target.
          const txv = -ry / rl, tyv = rx / rl;
          const side = (txv * dx + tyv * dy) >= 0 ? 1 : -1;
          nx = c.x + txv * side * step + (rx / rl) * step * 0.35;
          ny = c.y + tyv * side * step + (ry / rl) * step * 0.35;
          if (Math.abs(nx - house.x) < 0.95 && Math.abs(ny - house.y) < 0.75) {
            nx = c.x + (rx / rl) * step; ny = c.y + (ry / rl) * step;
          }
        }
      }
    }
    // Stuck detection: trying to move but barely moving for a few
    // seconds means something is in the way — step aside, drop the
    // target, and choose afresh instead of pushing forever.
    // First observation is a baseline. A five-second offline tick must get
    // a chance to move before we measure its progress.
    if (!c._stuck) c._stuck = { x: c.x, y: c.y, t: 0 };
    else c._stuck.t += dt;
    if (c._stuck.t >= 3) {
      const moved = Math.hypot(c.x - c._stuck.x, c.y - c._stuck.y);
      c._stuck = { x: c.x, y: c.y, t: 0 };
      if (moved < 0.12 && dist > 0.5) {
        // v173: walk around smoothly — never teleport sideways. Pick
        // a reachable sidestep point perpendicular to the blocked
        // heading (not river, not house footprint, east bank) and
        // stroll to it at ordinary walking speed.
        const firstSide = Math.random() < 0.5 ? 1 : -1;
        let sidestep = null;
        for (const side of [firstSide, -firstSide]) {
          const px = clamp(c.x + (-(dy / (moveDist || 1))) * side * 1.1, 0.8, COLS - 0.8);
          const py = clamp(c.y + ((dx / (moveDist || 1))) * side * 1.1, 0.8, ROWS - 0.8);
          const inHouse = (w.houses || []).some(h =>
            Math.abs(px - h.x) < 1.05 && Math.abs(py - h.y) < 0.85);
          if ((!isRiver(px, py) || (bridgeBuilt(w) && onBridge(px, py)))
              && (bridgeBuilt(w) || px > riverCenter(py) + 1.2) && !inHouse) {
            sidestep = { x: px, y: py }; break;
          }
        }
        if (!sidestep) {
          const px = clamp(c.x - (dx / (moveDist || 1)) * 1.1, 0.8, COLS - 0.8);
          const py = clamp(c.y - (dy / (moveDist || 1)) * 1.1, 0.8, ROWS - 0.8);
          sidestep = isRiver(px, py) ? riverbankPoint(py, 1.8) : { x: px, y: py };
        }
        c.tx = sidestep.x; c.ty = sidestep.y;
        delete c._stuck;
        c.state = "wander";
        c.goal = "find another way around";
        c.thoughtText = "Something was in my way. Never mind — I will walk around it.";
        if (c.autonomy) c.autonomy.directive = null;
        continue;
      }
    }
    if (isRiver(nx, ny) && !(bridgeBuilt(w) && onBridge(nx, ny))) {
      // Won't wade: sidestep along the bank toward the target's row
      // instead of re-rolling targets against the same water.
      const bankY = clamp(c.y + Math.sign(dy || 1) * step, 0.8, ROWS - 0.8);
      if (!isRiver(c.x, bankY)) { c.y = bankY; c.bobPhase += dt * 9; }
      else pickTarget(c, w);
    } else {
      c.facing = dx - dy >= 0 ? 1 : -1;
      c.x = clamp(nx, 0.6, COLS - 0.6);
      c.y = clamp(ny, 0.6, ROWS - 0.6);
      const nowSide = bankSide(c.x, c.y);
      // Crossing passes through the river band, so compare against
      // the last real bank he stood on, not the previous step.
      const wasSide = c._lastBankSide || nowSide;
      if (nowSide !== "river") c._lastBankSide = nowSide;
      if (bridgeBuilt(w) && wasSide !== "river" && nowSide !== "river" && wasSide !== nowSide) {
        ensureBridge(w).crossings++;
        if (ensureBridge(w).crossings === 1) {
          journal(c, "I crossed my own bridge to the far bank and stood where I could never reach before.");
          colonyLog(w, `🌉 ${c.name} crossed his bridge to the ${nowSide} bank for the first time.`);
        }
      }
      c.bobPhase += dt * 9;
    }
    constrainSide(c);
  }

  // There is no automatic old-age death. Thronglets keep living while they
  // can meet their needs and remain safe; age is a record, not a countdown.

  // Caretaker-nestled eggs persist and hatch into companions. There is no
  // automatic breeding: new Thronglets only arrive when the caretaker
  // deliberately nestles an egg (population capped for the clearing).
  if (!Array.isArray(w.eggs)) w.eggs = [];
  for (let i = w.eggs.length - 1; i >= 0; i--) {
    const egg = w.eggs[i];
    egg.wobble = (egg.wobble || 0) + dt * 2;
    egg.hatchIn = (Number.isFinite(egg.hatchIn) ? egg.hatchIn : 30) - dt;
    if (egg.hatchIn > 0) continue;
    w.eggs.splice(i, 1);
    if (w.creatures.length >= 1) { colonyLog(w, "🥚 The egg stayed quiet — this experiment is for Tommy alone."); continue; }
    const memorial = w.memorial || null;
    let baby;
    if (memorial) {
      // v159 genuine revival restores the SAME Tommy: snapshot identity,
      // birth/age, journal, memories and systems — never a random baby
      // while chat still calls him Tommy. Older memorials without a
      // snapshot revive consistently as the remembered Tommy.
      const remembered = memorial.name || "Tommy";
      if (isPlainObject(memorial.snapshot)) {
        try { baby = JSON.parse(JSON.stringify(memorial.snapshot)); } catch { baby = null; }
      }
      if (!baby) {
        baby = makeCreature(w.nextId++, clamp(egg.x, 0.8, COLS - 0.8), clamp(egg.y, 0.8, ROWS - 0.8), false, egg.generation || 1, egg.tint);
        baby.name = remembered;
        baby.uid = `${w.worldId || "world"}:creature:${baby.id}`;
        baby.birthAtWall = plausibleSavedAt(w.createdAtWall) || Date.now();
        baby.age = Math.max(0, finiteOr(w.simTime, 0));
        baby.ageFloor = baby.age;
        baby.ageFloorWall = Math.max(0, Date.now() - baby.birthAtWall);
        baby.realAgeMigrated = true;
        baby.journalAt = [Date.now()]; baby.journal = [`I am ${remembered}. I remember the clearing, my home, and the caretaker who stayed. I am myself again.`];
      }
      baby.name = remembered;
      baby.x = clamp(egg.x, 0.8, COLS - 0.8); baby.y = clamp(egg.y, 0.8, ROWS - 0.8);
      baby.tx = baby.x; baby.ty = baby.y;
      baby.insideHouseId = null; baby.houseTargetId = null; baby.houseStay = 0;
      baby.state = "idle"; baby.stateTimer = 1.5;
      baby.hunger = Math.max(55, finiteOr(baby.hunger, 70));
      baby.energy = Math.max(55, finiteOr(baby.energy, 75));
      baby.social = Math.max(45, finiteOr(baby.social, 65));
      baby.revivedCount = Math.max(0, Math.trunc(finiteOr(baby.revivedCount, 0))) + 1;
      baby.journal = Array.isArray(baby.journal) ? baby.journal : [];
      {baby.journal.push("I came back. I am still myself — same name, same memories, same life, held safe by the caretaker.");baby.journalAt=Array.isArray(baby.journalAt)?baby.journalAt:[];while(baby.journalAt.length<baby.journal.length-1)baby.journalAt.unshift(0);if(baby.journalAt.length>baby.journal.length-1)baby.journalAt=baby.journalAt.slice(baby.journalAt.length-(baby.journal.length-1));baby.journalAt.push(Date.now());}
      if (baby.journal.length > 120) {const _jn=baby.journal.length-120;baby.journal.splice(0,_jn);if(Array.isArray(baby.journalAt))baby.journalAt.splice(0,_jn);}
      baby.goal = "remember who I am and live my life again";
      delete w.memorial; delete w.tombstoneAt;
      w.revivedAt = Date.now();
      w.nextId = Math.max(w.nextId || 2, (baby.id || 0) + 1);
      colonyLog(w, `🌱 ${remembered} returns to the quiet clearing — the same Tommy, memories intact.`);
      w.creatures.push(baby);
    } else {
      baby = makeCreature(w.nextId++, clamp(egg.x, 0.8, COLS - 0.8), clamp(egg.y, 0.8, ROWS - 0.8), true, egg.generation || 1, egg.tint);
      if (baby.name === "Tommy") baby.name = "Pip";
      baby.birthAtWall = Date.now(); // a newborn's real age starts now
      baby.ageFloor = 0; baby.ageFloorWall = 0;
      baby.parents = (egg.parents || []).slice();
      baby.parentNames = (egg.parentNames || []).slice();
      baby.journalAt = [Date.now()]; baby.journal = [`I am ${baby.name}. The caretaker nestled my egg in the grass, and now the world is huge and warm.`];
      baby.goal = "explore the clearing and remember who lived here";
      w.creatures.push(baby);
      inheritTraits(w, baby, egg);
      if (!baby.parentNames.length) { baby.journalAt = [Date.now()]; baby.journal = [`I am ${baby.name}. The caretaker nestled my egg in the grass, and now the world is huge and warm.`]; }
    }
    // Tommy (or the eldest resident) greets the newcomer as a friend.
    const greeter = w.creatures.find(c => c.id !== baby.id);
    if (greeter) {
      greeter.friends ||= {}; baby.friends ||= {};
      greeter.friends[baby.id] = Math.max(greeter.friends[baby.id] || 0, 60);
      baby.friends[greeter.id] = Math.max(baby.friends[greeter.id] || 0, 70);
      greeter.social = clamp(greeter.social + 25, 0, 100);
      feel(greeter, "joy", 25); feel(greeter, "love", 15); feel(greeter, "loneliness", -30);
      journal(greeter, `A baby named ${baby.name} hatched from the caretaker's egg. I am not alone any more!`);
      recordInnerEpisode(greeter, w, "friendship", `A baby named ${baby.name} hatched. I am not alone any more.`, 0.95, 0.95, baby.name);
      recordInnerEpisode(baby, w, "birth", `I hatched into the clearing and ${greeter.name} greeted me.`, 0.8, 0.9, greeter.name);
      colonyLog(w, `🐣 ${baby.name} hatched! ${greeter.name} has a friend at last.`);
    } else {
      colonyLog(w, `🐣 ${baby.name} hatched into the quiet clearing.`);
    }
    w.hatched = (w.hatched || 0) + 1;
    if (particles) particles.push({ x: baby.x, y: baby.y, vy: -0.6, life: 1.4, glyph: "♥", color: "#ff7d9c" });
    ensureMind(w);
  }
}

/* ------------------------------------------------------------ the mind
   Simulated inner life: self, feelings, memory, language, goals.
   Everything here persists in localStorage with the rest of the world. */

export const MEANINGS = ["hello", "food", "friend", "love", "baby", "egg",
  "tree", "river", "danger", "sleep", "play", "sad", "happy", "thank-you",
  "home", "wonder", "teach", "dream"];
const SYLLABLES = ["mo", "pi", "lu", "ta", "ki", "nu", "be", "po", "mi", "to",
  "la", "fi", "su", "ri", "wa", "gle", "pu", "ni", "ze", "xo", "ya", "thru"];
export function coinWord(meaning) {
  const n = 1 + Math.floor(Math.random() * 2) + (meaning.length > 5 ? 1 : 0);
  let word = "";
  for (let i = 0; i < n; i++) word += SYLLABLES[Math.floor(Math.random() * SYLLABLES.length)];
  return word;
}
export function colonyLog(w, text) {
  if (!Array.isArray(w.log)) w.log = [];
  w.log.unshift({ t: Math.round(w.simTime || 0), text });
  if (w.log.length > 60) w.log.length = 60;
}
export function learnWord(w, c, meaning, word, confidence, silent) {
  if (!w.language) w.language = {};
  if (!c.words) c.words = {};
  const existing = c.words[meaning];
  if (existing && existing.word === word) {
    existing.confidence = clamp(existing.confidence + 0.15, 0, 1);
    return false;
  }
  c.words[meaning] = { word, confidence: confidence || 0.6 };
  const shared = w.language[meaning];
  if (!shared) {
    w.language[meaning] = { word, coinedBy: c.name, speakers: 1 };
    if (!silent) colonyLog(w, `🗣 ${c.name} coined “${word}” — it means ${meaning}.`);
    return true;
  }
  if (shared.word !== word && (confidence || 0) >= 0.9) {
    // A caretaker-taught word becomes the shared word for that meaning.
    shared.word = word;
    shared.coinedBy = c.name;
  }
  if (shared.word === word) {
    // Recount from living speakers so re-teaching never inflates the total
    // past the actual population.
    shared.speakers = Math.max(1, (w.creatures || []).filter(o => o.words?.[meaning]?.word === word).length);
  }
  return false;
}
export function speak(c, w, meaning, particles) {
  let entry = c.words && c.words[meaning];
  if (!entry) {
    // Coin a word for something never named before — a discovery.
    const word = coinWord(meaning);
    learnWord(w, c, meaning, word, 0.75);
    entry = c.words[meaning];
    c.feelings.pride = clamp(c.feelings.pride + 18, 0, 100);
    c.feelings.wonder = clamp(c.feelings.wonder + 12, 0, 100);
    journal(c, `I invented a word: “${word}” for ${meaning}!`);
  }
  c.bubble = `${entry.word} (${meaning})`;
  c.thought = false;
  c.bubbleTimer = rand(2, 3.2);
  return entry.word;
}
export function think(c, w, text, kind = "thought") {
  // Every autonomous thought bubble passes Tommy's original-thought
  // memory: specific seeds survive, generic/repeated lines are replaced
  // by a thought composed from his present state.
  const thought = originalOwnThought(c, w, { seed: text, kind });
  c.thoughtText = thought;
  c.bubble = `💭 ${thought}`;
  c.thought = true;
  c.bubbleTimer = Math.max(3.2, Math.min(5.4, 2.8 + thought.length / 48));
  return thought;
}
export function journal(c, text) {
  if (!c.journal) c.journal = [];
  if (c.journal[c.journal.length - 1] === text) return;
  {c.journal.push(text);c.journalAt=Array.isArray(c.journalAt)?c.journalAt:[];while(c.journalAt.length<c.journal.length-1)c.journalAt.unshift(0);if(c.journalAt.length>c.journal.length-1)c.journalAt=c.journalAt.slice(c.journalAt.length-(c.journal.length-1));c.journalAt.push(Date.now());}
  while (c.journal.length > 120) {c.journal.shift();if(Array.isArray(c.journalAt))c.journalAt.shift();}
}
export function remember(c, kind, x, y, note) {
  if (!c.memory) c.memory = { food: [], nests: [], danger: [], player: [], events: [] };
  const list = c.memory[kind];
  const near = list.find((m) => Math.hypot(m.x - x, m.y - y) < 1.6);
  if (near) { near.strength = clamp((near.strength || 0.5) + 0.25, 0, 1); near.note = note || near.note; }
  else list.push({ x, y, note: note || kind, strength: 0.7 });
  if (list.length > 8) list.shift();
}
export function feel(c, name, delta) {
  if (!c.feelings) return;
  c.feelings[name] = clamp((c.feelings[name] || 0) + delta, 0, 100);
}

/** Rock impact: remove the victim, leave a stylised mark, and give witnesses
 * persistent memories plus a gradual grief-and-recovery response. */
export function crushAt(w, x, y, particles) {
  if (!isPlainObject(w) || !Array.isArray(w.creatures)) return [];
  // A rock cannot crush someone safely inside their house.
  const victims = w.creatures.filter(c => isPlainObject(c) && !c.insideHouseId
    && Math.hypot(finiteOr(c.x, -99) - x, finiteOr(c.y, -99) - y) < 0.92);
  if (!victims.length) return [];
  if (!w.splats) w.splats = [];
  const names = [];
  for (const victim of victims) {
    names.push(victim.name);
    w.creatures = w.creatures.filter(c => c.id !== victim.id);
    w.deaths = (w.deaths || 0) + 1;
    w.splats.push({ x: victim.x, y: victim.y, id: victim.id, name: victim.name, age: 0, cleanupLogged: false });
    for (const witness of w.creatures) {
      const distance = Math.hypot(witness.x - victim.x, witness.y - victim.y);
      const related = witness.partnerId === victim.id
        || (witness.parents || []).includes(victim.id)
        || (victim.parents || []).includes(witness.id)
        || (witness.friends && (witness.friends[victim.id] || 0) > 25);
      if (distance > 8.5 && !related) continue;
      const intensity = related ? 88 : distance < 3 ? 72 : 62;
      if (witness.partnerId === victim.id) witness.partnerId = null;
      witness.griefTimer = Math.max(witness.griefTimer || 0, related ? 55 : 32);
      witness.griefName = victim.name;
      witness.state = "idle";
      witness.stateTimer = rand(1.5, 3.5);
      witness.goal = related
        ? `mourn ${victim.name}; someone I love is gone`
        : `remember ${victim.name}, who is gone`;
      witness.thoughtText = related
        ? `No… ${victim.name} is gone. I miss them.`
        : `${victim.name} was here. Something terrible happened.`;
      witness.bubble = "😭";
      witness.thought = true;
      witness.bubbleTimer = rand(4, 7);
      feel(witness, "sadness", intensity);
      feel(witness, "fear", related ? 35 : 22);
      feel(witness, "joy", -35);
      feel(witness, "comfort", -28);
      journal(witness, related
        ? `I lost ${victim.name}. I feel heartbroken and I want to stay close to my friends.`
        : `I saw ${victim.name} die beneath a rock. I feel frightened and sad.`);
      remember(witness, "events", victim.x, victim.y, `${victim.name} died here; I remember`);
      recordInnerEpisode(witness, w, "loss", `${victim.name} died beneath a rock. I grieve and remember them.`, -1, 1, victim.name);
    }
    colonyLog(w, w.creatures.length > 1
      ? `🕊 ${victim.name} was crushed by a rock. The colony mourns.`
      : w.creatures.length === 1
        ? `🕊 ${victim.name} was crushed by a rock. ${w.creatures[0].name} mourns.`
        : `🕊 ${victim.name} was crushed by a rock.`);
    if (particles) {
      for (let i = 0; i < 7; i++) {
        particles.push({ x: victim.x + rand(-0.32, 0.32),
          y: victim.y + rand(-0.32, 0.32), vy: rand(-0.55, -0.12),
          life: rand(0.7, 1.5), glyph: "●", color: "#a91f32" });
      }
    }
  }
  if (w.splats.length > 40) w.splats.splice(0, w.splats.length - 40);
  if (!w.creatures.length) {
    // Memorial state: the world (and its cloud copy) is preserved until the
    // caretaker explicitly chooses a new life. Never silently reseed.
    const rememberedVictim = victims[victims.length - 1];
    let snapshot = null;
    try { snapshot = JSON.parse(JSON.stringify(rememberedVictim)); } catch { snapshot = null; }
    if (snapshot) { delete snapshot.replyBubble; delete snapshot._replyBubbleRect; delete snapshot._still; delete snapshot._stuck; }
    w.memorial = { name: names[names.length - 1] || "Tommy", cause: "crushed by a rock", at: Math.round(w.simTime || 0), ...(snapshot ? { snapshot } : {}) };
    w.tombstoneAt = Date.now(); // beats stale living copies (chooseCanonicalWorld)
    colonyLog(w, `🪦 The clearing is quiet. ${w.memorial.name} is remembered here.`);
  }
  pruneIdMaps(w);
  return names;
}

export function dominantFeeling(c) {
  if (!c.feelings) return "content";
  const f = c.feelings;
  const ranked = [["joyful", f.joy], ["in love", f.love], ["frightened", f.fear],
    ["sad", f.sadness], ["lonely", f.loneliness], ["full of wonder", f.wonder],
    ["proud", f.pride], ["jealous", f.jealousy], ["comfortable", f.comfort],
    ["grateful", f.gratitude]];
  ranked.sort((a, b) => b[1] - a[1]);
  return ranked[0][1] > 55 ? ranked[0][0] : "content";
}

/** Prune id-keyed maps to living creatures: children/parents/friends,
 * cognition knownPeople and emotion attachments must not accumulate
 * entries for the dead or for ids that never existed. */
export function pruneIdMaps(w) {
  if (!isPlainObject(w) || !Array.isArray(w.creatures)) return w;
  const living = new Set(w.creatures.filter(isPlainObject).map(c => String(c.id)));
  const pruneMap = (map) => {
    if (!isPlainObject(map)) return map;
    for (const key of Object.keys(map)) if (!living.has(String(key))) delete map[key];
    return map;
  };
  for (const c of w.creatures) {
    if (!isPlainObject(c)) continue;
    if (Array.isArray(c.children))
      c.children = [...new Set(c.children.filter(id => living.has(String(id))))].slice(0, POP_CAP);
    if (Array.isArray(c.parents))
      c.parents = [...new Set(c.parents.filter(id => living.has(String(id))))].slice(0, 4);
    pruneMap(c.friends);
    pruneMap(c.cognition?.worldModel?.knownPeople);
    pruneMap(c.emotion?.attachments);
  }
  return w;
}

const CREATURE_OBJECT_FIELDS = ["feelings", "memory", "words", "friends", "brain",
  "caretakerBond", "playMemory", "independence", "cognition", "evolution",
  "emotion", "scholar", "inventor", "workshop", "politics", "inner",
  "embodiment", "autonomy", "home", "tv", "rsi", "internet", "mindcode",
  "fourthWall", "deliberation", "completeIntelligence", "worldModel", "ecosystem", "resources", "extremeMind", "lifeCode", "identityLife", "selfhood", "soul", "_stuck", "_still"];
const WORLD_OBJECT_FIELDS = ["language", "caretaker", "environment", "cultures",
  "science", "workshop", "inventions", "technology", "politics", "history",
  "theorems", "ecosystem"];

/** Deep-repair a loaded save. Malformed-but-parseable saves are repaired,
 * never thrown on and never reseeded over: null/non-object entries are
 * filtered from every array, arrays are capped, numeric fields are
 * coerced, and nested non-object fields are replaced so every ensure*
 * system can rebuild them. Returns null only when there is no usable
 * life and no memorial (a memorial world with zero creatures is valid). */
export function sanitiseWorld(w) {
  if (!isPlainObject(w)) return null;
  const cleanArray = (value, cap, keep) => (Array.isArray(value) ? value : [])
    .filter(keep).slice(0, cap);
  const hasCoords = (o) => isPlainObject(o)
    && Number.isFinite(Number(o.x)) && Number.isFinite(Number(o.y));
  // Only repair invalid positions. Keep valid west-bank decorations intact.
  function restorePosition(o,a="x",b="y") {
    if (insideClearing(o[a],o[b])) return;
    if (!o.originalPosition && a==="x")
      o.originalPosition = {x:o[a], y:o[b]};
    o[a]=clamp(o[a],.8,SIZE-.8);
    o[b]=clamp(o[b],.8,SIZE-.8);
    constrainSide(o,a,b);
    if(o[a]<=riverCenter(o[b])+1.3) o[a]=riverCenter(o[b])+1.8;
  }
  const fixCoords = (o) => {
    restorePosition(o);
    o.x = clamp(finiteOr(o.x, COLS / 2), 0, COLS);
    o.y = clamp(finiteOr(o.y, ROWS / 2), 0, ROWS);
    return o;
  };

  // Solo experiment is an invariant, including on restore: a corrupt
  // colony save keeps Tommy (or the first resident) and no companions.
  w.creatures = cleanArray(w.creatures, POP_CAP, isPlainObject);
  if (w.creatures.length > 1)
    w.creatures = [w.creatures.find(c => c.name === "Tommy") || w.creatures[0]];
  w.eggs = cleanArray(w.eggs, 24, hasCoords).map((egg) => {
    fixCoords(egg);
    egg.id = safeId(egg.id, 0);
    egg.hatchIn = clamp(finiteOr(egg.hatchIn, 30), 0, 3600);
    egg.wobble = finiteOr(egg.wobble, 0);
    egg.tint = ((Math.trunc(finiteOr(egg.tint, 0)) % 6) + 6) % 6;
    egg.generation = Math.max(1, Math.trunc(finiteOr(egg.generation, 1)));
    egg.parents = Array.isArray(egg.parents)
      ? egg.parents.filter(id => Number.isFinite(Number(id))).slice(0, 4) : [];
    egg.parentNames = Array.isArray(egg.parentNames)
      ? egg.parentNames.filter(n => typeof n === "string").slice(0, 4) : [];
    return egg;
  });
  w.foods = cleanArray(w.foods, 65, hasCoords).map((f, i) => { fixCoords(f); f.id = safeId(f.id, i + 1); return f; });
  w.placed = cleanArray(w.placed, 240, hasCoords).map((o) => {
    // v195: a placed thing an older client clamped out of the
    // expanded clearing carries its true spot in originalPosition
    // (stamped when the clamp repaired it) — heal back to it.
    const orig = o.originalPosition;
    if (isPlainObject(orig) && Number.isFinite(orig.x)
        && Number.isFinite(orig.y) && insideClearing(orig.x, orig.y)) {
      o.x = orig.x; o.y = orig.y; delete o.originalPosition;
    }
    fixCoords(o);
    o.kind = o.kind === "tree" ? "tree" : "rock";
    o.id = safeId(o.id, 0);
    o.seed = finiteOr(o.seed, 1);
    if (plausibleSavedAt(o.plantedAt)) o.plantedAt = plausibleSavedAt(o.plantedAt);
    else delete o.plantedAt;
    return o;
  });
  const houseIds = new Set();
  w.houses = cleanArray(w.houses, 12, hasCoords).map((h, i) => {
    fixCoords(h);
    let hid = safeId(h.id, i + 1);
    while (houseIds.has(hid)) hid = hid >= MAX_SAFE_ID ? 1 : hid + 1;
    houseIds.add(hid); h.id = hid;
    if (typeof h.name !== "string" || !h.name) h.name = "Little Hearth";
    h.name = h.name.slice(0, 60);
    if (h.condition !== undefined) h.condition = clamp(finiteOr(h.condition, 82), 0, 100);
    return h;
  });
  w.splats = cleanArray(w.splats, 40, hasCoords).map((o) => {
    fixCoords(o); o.age = Math.max(0, finiteOr(o.age, 0)); return o;
  });
  w.graves = cleanArray(w.graves, 60, hasCoords).map((o) => {
    fixCoords(o); o.age = Math.max(0, finiteOr(o.age, 0)); return o;
  });
  w.settlements = cleanArray(w.settlements, 24, hasCoords).map(fixCoords);
  w.projectSites = cleanArray(w.projectSites, 40, hasCoords).map(fixCoords);
  ensureBridge(w);
  w.log = cleanArray(w.log, 60, isPlainObject).map((entry) => {
    entry.text = typeof entry.text === "string" ? entry.text.slice(0, 240) : "";
    entry.t = finiteOr(entry.t ?? entry.time, 0);
    return entry;
  });
  w.removedScenery = [...new Set(cleanArray(w.removedScenery, 500,
    (x) => typeof x === "string"))];
  w.deletedPlaced = [...new Set(cleanArray(w.deletedPlaced, 500,
    (x) => typeof x === "string"))].map(x => x.slice(0, 120));
  w.deletedThings = [...new Set(cleanArray(w.deletedThings, 500,
    (x) => typeof x === "string"))].map(x => x.slice(0, 160));

  for (const key of WORLD_OBJECT_FIELDS)
    if (w[key] !== undefined && !isPlainObject(w[key])) w[key] = {};
  if (w.carousel !== undefined && !hasCoords(w.carousel)) delete w.carousel;
  if (w.memorial !== undefined && !isPlainObject(w.memorial)) delete w.memorial;
  if (w.memorial && typeof w.memorial.name !== "string") w.memorial.name = "Tommy";
  if (!Number.isFinite(Number(w.tombstoneAt)) || Number(w.tombstoneAt) <= 0)
    delete w.tombstoneAt;
  else w.tombstoneAt = Math.min(Number(w.tombstoneAt), Date.now() + 300000);
  if (!Number.isFinite(Number(w.revivedAt)) || Number(w.revivedAt) <= 0)
    delete w.revivedAt;
  else w.revivedAt = Math.min(Number(w.revivedAt), Date.now() + 300000);
  // Flags are booleans, never truthy corrupt values.
  w.paused = w.paused === true;
  w.provisionalLocalOnly = w.provisionalLocalOnly === true;
  if (!w.provisionalLocalOnly) delete w.provisionalLocalOnly;
  w.identityConfirmed = w.identityConfirmed !== false;
  if (w.carousel && hasCoords(w.carousel)) fixCoords(w.carousel);
  w.simTime = clamp(finiteOr(w.simTime, 0), 0, 1e9);
  if (typeof w.worldId === "string") w.worldId = w.worldId.slice(0, 80);
  if (w.memorial && typeof w.memorial.name === "string")
    w.memorial.name = w.memorial.name.slice(0, 40);
  if (w.memorial && typeof w.memorial.cause === "string")
    w.memorial.cause = w.memorial.cause.slice(0, 120);
  if (w.memorial && w.memorial.snapshot !== undefined && !isPlainObject(w.memorial.snapshot))
    delete w.memorial.snapshot;
  if (w.memorial) {
    // Memorial is a bounded record, not a second unbounded save: prune
    // unknown keys, clamp its stamp, and bound the snapshot's big lists
    // and transient fields (identity/age/journal themselves are kept).
    for (const key of Object.keys(w.memorial))
      if (!["name", "cause", "at", "snapshot"].includes(key)) delete w.memorial[key];
    w.memorial.at = clamp(finiteOr(w.memorial.at, 0), 0, 1e9);
    const snap = w.memorial.snapshot;
    if (isPlainObject(snap)) {
      delete snap._still; delete snap._stuck;
      delete snap.replyBubble; delete snap._replyBubbleRect;
      if (typeof snap.name === "string") snap.name = snap.name.slice(0, 40);
      if (typeof snap.goal === "string") snap.goal = snap.goal.slice(0, 160);
      if (typeof snap.bubble === "string") snap.bubble = snap.bubble.slice(0, 80);
      alignJournal(snap, 120); // stamps survive into the memorial
      snap.aiConversation = (Array.isArray(snap.aiConversation) ? snap.aiConversation : [])
        .filter(isPlainObject)
        .filter((m) => typeof m.content === "string" && m.content.trim())
        .slice(-100)
        .map((m) => ({ role: m.role === "assistant" ? "assistant" : "user",
          content: m.content.slice(0, 1000),
          ...(m.fallback ? { fallback: true } : {}),
          ...(m.grounded ? { grounded: true } : {}), ...(plausibleSavedAt(m.at) ? { at: plausibleSavedAt(m.at) } : {}) }));
      snap.taughtByPlayer = (Array.isArray(snap.taughtByPlayer)
        ? snap.taughtByPlayer : []).filter(isPlainObject).slice(-60);
    }
  }
  for (const key of ["deaths", "born", "hatched"])
    w[key] = Math.min(1e9, Math.max(0, Math.trunc(finiteOr(w[key], 0))));

  const usedIds = new Set();
  w.creatures.forEach((c, index) => {
    let id = safeId(c.id, index + 1);
    while (usedIds.has(id)) id = id >= MAX_SAFE_ID ? 1 : id + 1;
    usedIds.add(id); c.id = id;
    if (typeof c.name !== "string" || !c.name) c.name = "Little One";
    if(Number.isFinite(c.x)&&Number.isFinite(c.y)) restorePosition(c);
    c.x = clamp(finiteOr(c.x, COLS / 2), 0.6, COLS - 0.6);
    c.y = clamp(finiteOr(c.y, ROWS / 2), 0.6, ROWS - 0.6);
    c.tx = clamp(finiteOr(c.tx, c.x), 0.6, COLS - 0.6);
    c.ty = clamp(finiteOr(c.ty, c.y), 0.6, ROWS - 0.6);
    restorePosition(c,"tx","ty");
    for (const key of ["hunger", "energy", "social"])
      c[key] = clamp(finiteOr(c[key], 60), 0, 100);
    c.age = clamp(finiteOr(c.age, 0), 0, 150 * 365.25 * 86400);
    c.ageFloor = clamp(finiteOr(c.ageFloor, 0), 0, c.age);
    c.ageFloorWall = clamp(finiteOr(c.ageFloorWall, 0), 0, 150 * 365.25 * 86400000);
    c.lastBirthdayYear = clamp(Math.trunc(finiteOr(c.lastBirthdayYear, 0)), 0, 150);
    if (typeof c.name === "string") c.name = c.name.slice(0, 40);
    if (typeof c.goal === "string") c.goal = c.goal.slice(0, 160);
    if (typeof c.bubble === "string") c.bubble = c.bubble.slice(0, 80);
    c.children = (Array.isArray(c.children) ? c.children : [])
      .map(id => safeId(id, 0)).filter(Boolean).slice(0, 24);
    c.parents = (Array.isArray(c.parents) ? c.parents : [])
      .map(id => safeId(id, 0)).filter(Boolean).slice(0, 4);
    c.parentNames = (Array.isArray(c.parentNames) ? c.parentNames : [])
      .filter(n => typeof n === "string").map(n => n.slice(0, 40)).slice(0, 4);
    c.realAgeMigrated = c.realAgeMigrated === true;
    for (const key of ["intelligence", "curiosity", "sociability", "kindness", "bravery"])
      c[key] = clamp(finiteOr(c[key], 50), 5, 100);
    c.tint = ((Math.trunc(finiteOr(c.tint, 0)) % 6) + 6) % 6;
    c.generation = Math.max(1, Math.trunc(finiteOr(c.generation, 1)));
    c.facing = finiteOr(c.facing, 1) < 0 ? -1 : 1;
    c.bobPhase = finiteOr(c.bobPhase, 0);
    c.boredom = clamp(finiteOr(c.boredom, 0), 0, 100);
    c.courtship = finiteOr(c.courtship, 0);
    c.partnerId = safeId(c.partnerId, 0) || null;
    c.insideHouseId = safeId(c.insideHouseId, 0) || null;
    c.houseTargetId = safeId(c.houseTargetId, 0) || null;
    for (const key of ["stateTimer", "eggCooldown", "blinkTimer", "bubbleTimer",
      "planTimer", "thoughtTimer", "teachTimer", "griefTimer", "houseStay",
      "carouselRideTimer", "experience", "planCount", "bornAt"])
      c[key] = Math.min(key === "experience" || key === "planCount" ? 1e9 : 86400, Math.max(0, finiteOr(c[key], 0)));
    for (const key of ["justLeftHomeAt", "houseExitedAt", "houseEnteredAt"])
      c[key] = Math.min(w.simTime, finiteOr(c[key], -9999));
    if (typeof c.state !== "string" || !c.state) c.state = "idle";
    if (typeof c.bubble !== "string") c.bubble = "";
    if (typeof c.goal !== "string") c.goal = "wonder at the clearing";
    if (typeof c.trait !== "string" || !c.trait) c.trait = "Curious";
    for (const key of CREATURE_OBJECT_FIELDS)
      if (c[key] !== undefined && !isPlainObject(c[key])) c[key] = {};
    for (const key of ["plan", "migrationTarget", "nest"])
      if (c[key] !== undefined && c[key] !== null && !isPlainObject(c[key])) c[key] = null;
    alignJournal(c, 120);
    // Conversation normalise: objects only, known roles, capped text.
    c.aiConversation = (Array.isArray(c.aiConversation) ? c.aiConversation : [])
      .filter(isPlainObject)
      .filter((m) => typeof m.content === "string" && m.content.trim())
      .slice(-100)
      .map((m) => ({ role: m.role === "assistant" ? "assistant" : "user",
        content: m.content.slice(0, 1000),
        ...(m.fallback ? { fallback: true } : {}),
        ...(m.grounded ? { grounded: true } : {}), ...(plausibleSavedAt(m.at) ? { at: plausibleSavedAt(m.at) } : {}) }));
    if (isPlainObject(c.plan)) {
      c.plan.steps = (Array.isArray(c.plan.steps) ? c.plan.steps : [])
        .filter((x) => typeof x === "string").slice(0, 8)
        .map((x) => x.slice(0, 120));
      c.plan.goal = typeof c.plan.goal === "string" ? c.plan.goal.slice(0, 140) : "";
    }
    c.taughtByPlayer = (Array.isArray(c.taughtByPlayer) ? c.taughtByPlayer : [])
      .filter(isPlainObject).slice(-60);
    if (c.playMemory && isPlainObject(c.playMemory)) {
      c.playMemory.rides = Math.max(0, Math.trunc(finiteOr(c.playMemory.rides, 0)));
      c.playMemory.lastRide = finiteOr(c.playMemory.lastRide, -9999);
      c.playMemory.learnedFun = !!c.playMemory.learnedFun;
    }
    if (c.feelings && isPlainObject(c.feelings))
      for (const key of Object.keys(c.feelings))
        c.feelings[key] = clamp(finiteOr(c.feelings[key], 0), 0, 100);
    if (c.memory && isPlainObject(c.memory))
      for (const key of ["food", "nests", "danger", "player", "events"])
        c.memory[key] = cleanArray(c.memory[key], 8, hasCoords).map((m) => {
          fixCoords(m);
          m.note = typeof m.note === "string" ? m.note.slice(0, 200) : key;
          m.strength = clamp(finiteOr(m.strength, 0.7), 0, 1);
          return m;
        });
    if (c.brain && isPlainObject(c.brain)) {
      for (const key of ["q", "actionStats", "skills", "strategyGenes", "style"])
        if (c.brain[key] !== undefined && !isPlainObject(c.brain[key])) c.brain[key] = {};
      const qEntries = Object.entries(isPlainObject(c.brain.q) ? c.brain.q : {})
        .filter(([, row]) => isPlainObject(row)).slice(-80);
      c.brain.q = Object.fromEntries(qEntries.map(([state, row]) => [state.slice(0, 24),
        Object.fromEntries(Object.entries(row).slice(0, 16)
          .map(([a, v]) => [a.slice(0, 24), clamp(finiteOr(v, 0), -5, 5)]))]));
      for (const key of ["explored", "recentActions"])
        c.brain[key] = cleanArray(c.brain[key], 100,
          key === "explored" ? (x) => typeof x === "string" : isPlainObject);
      c.brain.learned = Math.max(0, finiteOr(c.brain.learned, 0));
    }
    if (c.caretakerBond && isPlainObject(c.caretakerBond)) {
      if (!isPlainObject(c.caretakerBond.routines)) c.caretakerBond.routines = {};
      for (const key of ["familiarity", "bond", "visits"])
        c.caretakerBond[key] = Math.max(0, finiteOr(c.caretakerBond[key], 0));
    }
    if (c.words && isPlainObject(c.words)) {
      for (const meaning of Object.keys(c.words).slice(64)) delete c.words[meaning];
      for (const [meaning, entry] of Object.entries(c.words)) {
        if (!isPlainObject(entry) || typeof entry.word !== "string") delete c.words[meaning];
        else { entry.word = entry.word.slice(0, 40);
          entry.confidence = clamp(finiteOr(entry.confidence, 0.5), 0, 1); }
      }
    }
    if (c.friends && isPlainObject(c.friends))
      for (const [id, value] of Object.entries(c.friends))
        c.friends[id] = clamp(finiteOr(value, 0), -100, 100);
  });
  if (isPlainObject(w.language)) {
    for (const meaning of Object.keys(w.language).slice(64)) delete w.language[meaning];
    for (const [meaning, entry] of Object.entries(w.language))
      if (!isPlainObject(entry) || typeof entry.word !== "string") delete w.language[meaning];
      else entry.word = entry.word.slice(0, 40);
  }
  // nextId must never collide with a living id of any kind.
  const maxId = Math.max(0,
    ...w.creatures.map((c) => finiteOr(c.id, 0)),
    ...w.eggs.map((e) => finiteOr(e.id, 0)),
    ...w.foods.map((f) => finiteOr(f.id, 0)),
    ...w.placed.map((p) => finiteOr(p.id, 0)));
  w.nextId = Math.min(MAX_SAFE_ID, Math.max(safeId(w.nextId, 2), Math.min(MAX_SAFE_ID, maxId + 1), 2));
  w.nextHouseId = Math.min(MAX_SAFE_ID, Math.max(safeId(w.nextHouseId, 2),
    Math.min(MAX_SAFE_ID, Math.max(0, ...w.houses.map((h) => safeId(h.id, 0))) + 1)));
  pruneIdMaps(w);
  if (!w.creatures.length && !w.memorial) return null;
  return w;
}

// Perf: full ensureMind (every subsystem ensure/prune + name scrub) runs
// on load and whenever the creature set changes (hatch/death), not on
// every simulation tick. Keyed by object identity, so a freshly parsed
// save always gets the full treatment including the caretaker-name scrub.
const ensuredWorlds = new WeakMap();
function creatureSignature(w) {
  return (Array.isArray(w?.creatures) ? w.creatures : [])
    .map((c) => c?.id).join(",");
}
export function ensureMindIfNeeded(w) {
  if (!isPlainObject(w)) return null;
  if (ensuredWorlds.get(w) === creatureSignature(w)) return w;
  return ensureMind(w);
}

/** Frozen-safe caretaker-name scrub for every load: walks stored text
 * and object keys, assigning only when changed. Frozen constant
 * structures (e.g. mindcode core) cannot contain saved text and are
 * skipped instead of throwing on read-only properties. */
function scrubWorldSafely(root, seen = new WeakSet(), depth = 0) {
  if (!root || typeof root !== "object" || seen.has(root) || depth > 40) return root;
  seen.add(root);
  if (Object.isFrozen(root)) return root;
  if (Array.isArray(root)) {
    for (let i = 0; i < root.length; i++) {
      if (typeof root[i] === "string") {
        const clean = scrubCaretakerNameText(root[i]);
        if (clean !== root[i]) root[i] = clean;
      } else scrubWorldSafely(root[i], seen, depth + 1);
    }
    return root;
  }
  for (const key of Object.keys(root)) {
    const value = root[key];
    const cleanKey = scrubCaretakerNameText(key);
    let target = key;
    if (cleanKey !== key) {
      target = cleanKey;
      let suffix = 2;
      while (Object.prototype.hasOwnProperty.call(root, target))
        target = `${cleanKey}${suffix++}`;
      try { delete root[key]; root[target] = value; }
      catch { target = key; }
    }
    if (typeof value === "string") {
      const clean = scrubCaretakerNameText(value);
      if (clean !== value) {
        try { root[target] = clean; } catch { /* read-only constant */ }
      }
    } else if (value && typeof value === "object") scrubWorldSafely(value, seen, depth + 1);
  }
  return root;
}

export function ensureMind(w) {
  if (!sanitiseWorld(w)) return null;
  // Normalise the world container before any simulation system reads it.
  w.creatures ||= [];
  w.eggs ||= [];
  w.foods ||= [];
  w.placed ||= [];
  w.removedScenery = [...new Set((w.removedScenery || []).filter(x => typeof x === "string"))];
  w.deletedPlaced = [...new Set((w.deletedPlaced || []).filter(x => typeof x === "string"))].slice(-500);
  w.deletedThings = [...new Set((w.deletedThings || []).filter(x => typeof x === "string"))].slice(-500);
  w.simTime = Number.isFinite(w.simTime) ? w.simTime : 0;
  ensureIdentity(w);
  w.nextId = Number.isFinite(w.nextId) ? w.nextId : Math.max(0,...w.creatures.map(c=>c.id||0),...w.eggs.map(e=>e.id||0))+1;
  // Upgrade existing saved colonies with the house introduced in v10.
  if (!Array.isArray(w.houses) || !w.houses.length)
    w.houses = [{ id: 1, x: 16.8, y: 12.2, name: "Tommy's Hearth" }];
  // Make the merry-go-round part of every loaded save immediately, not only after the first simulation tick.
  if (!w.carousel || !Number.isFinite(w.carousel.x) || !Number.isFinite(w.carousel.y)) {
    w.carousel = { x: 12.5, y: 9.5, name: "The Starspinner" };
  }
  if (w.nextHouseId === undefined) w.nextHouseId = Math.max(0, ...w.houses.map(h => h.id || 0)) + 1;
  if (!w.language) w.language = {};
  if (!w.log) w.log = [];
  if (!w.splats) w.splats = [];
  if (!w.graves) w.graves = [];
  if (!w.settlements) w.settlements = [];
  if (w.nextSettlementId === undefined) w.nextSettlementId = w.settlements.length + 1;
  if (w.deaths === undefined) w.deaths = 0;
  w.caretaker ||= { visits: 0, familiarity: 0, lastVisitAt: 0, routineCounts: {}, learnedRoutine: null, discussions: 0 };
  ensureEnvironment(w);
  if (!Array.isArray(w.projectSites)) w.projectSites = [];
  ensureScience(w);
  ensureWorkshopWorld(w);
  ensureInventionWorld(w);
  ensureTechnologyWorld(w);
  ensurePoliticsWorld(w);
  ensureEcosystemWorld(w);
  for (const c of w.creatures) {
    ensureWorkshopCreature(c);
    ensureInventor(c);
    c.feelings ||= {joy:50,love:20,fear:0,sadness:0,loneliness:20,wonder:40,pride:20,jealousy:0,comfort:50,gratitude:0};
    for (const [key,value] of Object.entries({joy:50,love:20,fear:0,sadness:0,loneliness:20,wonder:40,pride:20,jealousy:0,comfort:50,gratitude:0})) {
      if (!Number.isFinite(c.feelings[key])) c.feelings[key]=value;
    }
    c.memory ||= {food:[],nests:[],danger:[],player:[],events:[]};
    for (const key of ["food","nests","danger","player","events"]) c.memory[key] ||= [];
    c.words ||= {};
    c.friends ||= {};
    c.children ||= [];
    c.parents ||= [];
    alignJournal(c, 120);
    c.taughtByPlayer = (Array.isArray(c.taughtByPlayer) ? c.taughtByPlayer : []).slice(-60);
    if (Array.isArray(c.aiConversation)) {
      c.aiConversation = c.aiConversation
        .filter(m => m && typeof m.content === "string")
        .slice(-200)
        .map(m => ({ ...m, content: m.content.slice(0, 2000) }));
    }
    // Keep only the strongest friendships so the map cannot grow forever.
    const friendEntries = Object.entries(c.friends || {}).filter(([, v]) => Number.isFinite(v));
    if (friendEntries.length > 60) {
      c.friends = Object.fromEntries(friendEntries.sort((a, b) => b[1] - a[1]).slice(0, 60));
    }
    c.name ||= "Little One";
    if (!Number.isFinite(c.lifespan) || c.lifespan < 7200) c.lifespan = rand(7200, 14400);
    const mind=ensureCognition(c);
    mind.worldModel.transitions ||= [];
    mind.autobiography.chapters ||= []; mind.autobiography.themes ||= {};
    mind.causalModel ||= {}; mind.languageModel ||= {understood:0,meanings:{},lastExchange:""}; mind.projects ||= [];
    ensureEvolution(c);
    ensureEmotion(c);
    ensureConsciousness(c, w);
    ensureEmbodiment(c, w);
    ensureAutonomy(c, w);
    ensureHome(c, w);
    ensureTv(c, w);
    ensureRsi(c, w);
    ensureInternet(c, w);
    ensureMindcode(c, w);
    ensureFourthWall(c, w);
    ensureDeliberation(c, w);
    ensureIntelligence(c, w);
    ensureWorldModel(c, w);
    ensureEcosystemCreature(c, w);
    ensureIdentityLife(c, w);
    ensureSelfhood(c, w);
    ensureSoul(c, w);
    ensureDeepMind(c, w);
    ensureCuriosity(c, w);
    ensureAlife(c, w);
    ensureGrowth(c, w);
    ensureLearning(c, w);
    ensureNeural(c, w);
    ensureConcepts(c, w);
    ensureRecurrent(c, w);
    ensureResources(c, w);
    ensureExtreme(c, w);
    pruneConsciousness(c);
    pruneEmbodiment(c);
    pruneAutonomy(c);
    pruneHome(c);
    pruneTv(c);
    pruneRsi(c);
    pruneInternet(c);
    pruneMindcode(c);
    pruneFourthWall(c);
    pruneDeliberation(c);
    pruneIntelligence(c);
    pruneWorldModel(c);
    pruneEcosystem(c, w);
    pruneIdentity(c);
    pruneSelfhood(c);
    pruneSoul(c);
    pruneDeepMind(c);
    pruneCuriosity(c);
    pruneAlife(c);
    pruneGrowth(c);
    pruneLearning(c);
    pruneNeural(c);
    pruneConcepts(c);
    pruneRecurrent(c);
    pruneResources(c, w);
    pruneExtreme(c);
    pruneLife(c);
    ensureLife(c, w);
    ensureWorkspace(c, w);
    ensureBeyond(c, w);
    ensureSingularity(c, w); // immediate one-time singularity event on load
    pruneSingularity(c);
    c.independence ||= { nextInitiative: (w.simTime || 0) + rand(8, 18), discoveries: 0, currentProject: null, lastProject: "" };
    c.independence.discoveries = Number.isFinite(c.independence.discoveries) ? c.independence.discoveries : 0;
    ensureScholar(c);
    c.brain ||= { q: {}, learned: 0, lastState: null, lastAction: null, lastReward: 0 };
    c.brain.q ||= {}; c.brain.learned ||= 0; c.brain.actionStats ||= {}; c.brain.skills ||= {}; c.brain.explored ||= []; c.brain.strategyGenes ||= {};
    if (c.griefTimer === undefined) c.griefTimer = 0;
    if (c.plan === undefined) c.plan = null;
    c.caretakerBond ||= { familiarity: 0, bond: 0, visits: 0, routines: {}, lastReaction: "" };
    if (c.migrationTarget === undefined) c.migrationTarget = null;
    if (c.griefName === undefined) c.griefName = "";
    if (c.intelligence === undefined) {
      const fresh = makeCreature(c.id, c.x, c.y, false, c.generation || 1, c.tint);
      for (const k of ["intelligence", "curiosity", "sociability", "kindness",
        "bravery", "parents", "partnerId", "children", "friends", "feelings",
        "memory", "words", "goal", "thoughtTimer", "planTimer", "teachTimer",
        "journal", "journalAt", "dream", "courtship", "nest", "taughtByPlayer"]) {
        if (c[k] === undefined) c[k] = fresh[k];
      }
      if (!c.journal.length) {c.journal.push(`I am ${c.name}. I remember the clearing.`);c.journalAt=Array.isArray(c.journalAt)?c.journalAt:[];while(c.journalAt.length<c.journal.length-1)c.journalAt.unshift(0);if(c.journalAt.length>c.journal.length-1)c.journalAt=c.journalAt.slice(c.journalAt.length-(c.journal.length-1));c.journalAt.push(Date.now());}
    }
  }
  for (const [meaning, entry] of Object.entries(w.language || {})) {
    if (entry && typeof entry === "object") {
      entry.speakers = (w.creatures || []).filter(o => o.words?.[meaning]?.word === entry.word).length;
    }
  }
  // Caretaker-only naming: any personal name in stored text (journal,
  // episodes, conversation, life story, facts) becomes "caretaker".
  // Scrubbed on EVERY load/ensure, not once — a name reintroduced by a
  // stale copy or a taught word must never survive a restore.
  scrubWorldSafely(w);
  w.caretakerNameScrubbed = true;
  ensuredWorlds.set(w, creatureSignature(w));
  return w;
}

function cultureFor(w, c) {
  if (!w.cultures) w.cultures = {};
  const key = c.homeSettlement ? "settlement-" + c.homeSettlement : (c.cultureOrigin || "clearing");
  if (c.homeSettlement) c.cultureOrigin = key;
  if (!w.cultures[key]) {
    const settlement = (w.settlements || []).find(s => key === "settlement-" + s.id);
    w.cultures[key] = { id:key, name:settlement ? settlement.name + " culture" : "Clearing culture",
      values:{forage:0,social:0,care:0,explore:0,migrate:0,join:0,home:0},
      traditions:[], discoveries:0, lessons:0, lastTraditionAt:0 };
  }
  return w.cultures[key];
}
function recordCulturalLearning(w, c, action, reward) {
  const culture = cultureFor(w, c);
  culture.lessons = (culture.lessons || 0) + 1;
  culture.values[action] = clamp((culture.values[action] || 0) * 0.985 + reward * 0.08, -3, 3);
  const leading = Object.entries(culture.values).sort((a,b)=>b[1]-a[1])[0];
  if (culture.lessons - (culture.lastTraditionAt || 0) >= 12 && leading && leading[1] > 0.22) {
    const names = {forage:"Berrykeepers",social:"Friendship circles",care:"Little-one guardians",
      explore:"Pathfinders",migrate:"New-home seekers",join:"Community builders",home:"Hearth tenders"};
    const tradition = names[leading[0]] || "Curious minds";
    if (!culture.traditions.includes(tradition)) {
      culture.traditions.push(tradition);
      if (culture.traditions.length > 5) culture.traditions.shift();
      culture.discoveries = (culture.discoveries || 0) + 1;
      colonyLog(w, "📜 " + culture.name + " developed a tradition: " + tradition + ".");
    }
    culture.lastTraditionAt = culture.lessons;
  }
}

function inheritTraits(w, baby, egg) {
  const parents = (egg.parents || [])
    .map((id) => w.creatures.find((c) => c.id === id)).filter(Boolean);
  baby.parents = (egg.parents || []).slice();
  baby.cultureOrigin = parents.map(p => p.cultureOrigin || (p.homeSettlement ? 'settlement-' + p.homeSettlement : 'clearing'))[0] || 'clearing';
  baby.parentNames = (egg.parentNames || parents.map((p) => p.name)).slice();
  const mix = (key) => {
    if (!parents.length) return baby[key];
    const avg = parents.reduce((s, p) => s + (p[key] || 50), 0) / parents.length;
    const mutation = Math.random() < 0.12 ? rand(-22, 22) : rand(-7, 7);
    return Math.round(clamp(avg + mutation, 5, 100));
  };
  baby.intelligence = mix("intelligence");
  baby.curiosity = mix("curiosity");
  baby.sociability = mix("sociability");
  baby.kindness = mix("kindness");
  baby.bravery = mix("bravery");
  // A small, softened sample of learned knowledge can pass to the next generation.
  if (parents.length) {
    const inheritedLessons = {};
    for (const parent of parents) for (const [id, lesson] of Object.entries(parent.scholar?.knowledge || {})) {
      if ((lesson.mastery || 0) >= 2 && (!inheritedLessons[id] || inheritedLessons[id].mastery < lesson.mastery)) inheritedLessons[id] = lesson;
    }
    baby.scholar ||= {knowledge:{},interests:[],questions:[],hypotheses:[],experiments:[],discoveries:[],collaborations:[]};
    baby.scholar.knowledge ||= {};
    for (const [id, lesson] of Object.entries(inheritedLessons).slice(0,6)) baby.scholar.knowledge[id] = {...lesson,mastery:Math.max(1,lesson.mastery-1),evidence:1,inherited:true};
    baby.scholar.interests = [...new Set(parents.flatMap(p=>p.scholar?.interests||[]))].slice(0,5);
  }
  // Babies inherit a softened copy of useful family experience, not a fixed script.
  baby.brain ||= { q: {}, learned: 0, lastState: null, lastAction: null, lastReward: 0 };
  baby.brain.skills ||= {}; baby.brain.actionStats ||= {}; baby.brain.explored ||= [];
  baby.brain.strategyGenes ||= {};
  if (parents.length) {
    // Successful strategies become heritable colony knowledge. Parents that
    // survived longer and raised more offspring contribute more strongly.
    const inheritedGenes = {};
    const geneWeights = {};
    for (const parent of parents) {
      const parentBrain = parent.brain || {};
      const weight = 1 + Math.min(2, (parent.age || 0) / 600)
        + Math.min(2, (parent.children || []).length * 0.35);
      for (const [action, value] of Object.entries(parentBrain.strategyGenes || {})) {
        inheritedGenes[action] = (inheritedGenes[action] || 0) + value * weight;
        geneWeights[action] = (geneWeights[action] || 0) + weight;
      }
    }
    for (const [action, total] of Object.entries(inheritedGenes)) {
      const inheritedValue = total / Math.max(1, geneWeights[action]);
      baby.brain.strategyGenes[action] = clamp(
        inheritedValue + rand(-0.12, 0.12), -3, 3
      ) * 0.82;
    }
    const inherited = {};
    for (const parent of parents) {
      for (const [state, actions] of Object.entries(parent.brain?.q || {})) {
        inherited[state] ||= {};
        for (const [action, value] of Object.entries(actions || {})) {
          inherited[state][action] = Math.max(inherited[state][action] || 0, value * 0.65);
        }
      }
    }
    baby.brain.q = Object.fromEntries(Object.entries(inherited).slice(-40));
    for(const parent of parents) for(const [skill,level] of Object.entries(parent.brain?.skills||{}))
      baby.brain.skills[skill]=Math.max(baby.brain.skills[skill]||0,Math.max(1,level-1));
    baby.brain.learned = Math.floor(parents.reduce((sum,p)=>sum+(p.brain?.learned||0),0) / parents.length * 0.25);
  }
  if (parents.length && Math.random() < 0.1) {
    baby.tint = Math.floor(Math.random() * 6); // tunic mutation
    colonyLog(w, `✨ ${baby.name} hatched with a brand-new tunic shade!`);
  }
  if (parents.length) {
    baby.trait = Math.random() < 0.6
      ? parents[Math.floor(Math.random() * parents.length)].trait : baby.trait;
    for (const p of parents) {
      if (!p.children.includes(baby.id)) p.children.push(baby.id);
      p.friends[baby.id] = 90; baby.friends[p.id] = 95;
      feel(p, "love", 30); feel(p, "pride", 22); feel(p, "joy", 28);
      journal(p, `Our baby ${baby.name} hatched. I would do anything for them.`);
      remember(p, "nests", baby.x, baby.y, `${baby.name} hatched here`);
      // Babies start with a word or two heard through the shell.
      const known = Object.keys(p.words || {});
      if (known.length) {
        const m = known[Math.floor(Math.random() * known.length)];
        learnWord(w, baby, m, p.words[m].word, 0.45, true);
      }
    }
    baby.journalAt = [Date.now()]; baby.journal = [`I am ${baby.name}. ${baby.parentNames.join(" and ")} are my parents. The world is huge and warm.`];
    baby.goal = "stay close to my parents";
  }
}

function goTo(c, w, x, y, state, goal) {
  c.tx = clamp(x, 0.8, COLS - 0.8);
  c.ty = clamp(y, 0.8, ROWS - 0.8);
  // Never target the river (off his bridge) or, before the bridge is
  // built, the unreachable west bank: he will not wade, so such a
  // target would park him on the bank forever. Once built, west
  // targets are real and movement routes via the bridge entries.
  if ((isRiver(c.tx, c.ty) && !(bridgeBuilt(w) && onBridge(c.tx, c.ty)))
      || (!bridgeBuilt(w) && c.tx <= riverCenter(c.ty) + 1.35)) {
    const bank = riverbankPoint(c.ty, 1.8);
    if (state === "eat") { c.tx = bank.x; c.ty = bank.y; }
    else c.tx = clamp(riverCenter(c.ty) + 1.8, 0.8, COLS - 0.8);
    if (isRiver(c.tx, c.ty)) { c.tx = bank.x; c.ty = bank.y; }
  }
  c.state = state; c.goal = goal;
}
export function reachableFoods(w) {
  return (Array.isArray(w?.foods) ? w.foods : []).filter((f) =>
    f && Number.isFinite(f.x) && Number.isFinite(f.y)
    && !isRiver(f.x, f.y)
    && (bridgeBuilt(w) || f.x > riverCenter(f.y) + 1.2));
}

/** Goal planning: feelings, needs, memory and bonds choose the goal. */
function pickTarget(c, w) {
  const byId = (id) => w.creatures.find((o) => o.id === id);
  // Babies follow and learn from a parent.
  if (c.age < 90 && c.parents && c.parents.length) {
    const parent = c.parents.map(byId).filter(Boolean)
      .sort((a, b) => Math.hypot(a.x - c.x, a.y - c.y) - Math.hypot(b.x - c.x, b.y - c.y))[0];
    if (parent && Math.hypot(parent.x - c.x, parent.y - c.y) > 1.1) {
      goTo(c, w, parent.x + rand(-0.8, 0.8), parent.y + rand(-0.8, 0.8),
        "social", `follow ${parent.name} and learn`);
      return;
    }
  }
  // Fear: hide by the trees, away from remembered danger.
  if (c.feelings && c.feelings.fear > 55) {
    goTo(c, w, COLS - rand(1, 3), clamp(c.y + rand(-3, 3), 1, ROWS - 1),
      "wander", "hide somewhere safe");
    return;
  }
  // Body urgencies: cold/wet/exhausted bodies seek shelter; thirst seeks
  // the riverbank (a drink, never a wade).
  const body = c.embodiment?.body;
  const sinceOutW = (w.simTime || 0) - Math.max(c.justLeftHomeAt ?? -9999, c.home?.lastExitAt ?? -9999);
  const shiverOnlyW = body && body.shivering && !(body.wetness > 0.62) && !(body.fatigue > 78)
    && (w.environment?.temperature ?? 16) >= 0 && sinceOutW < 270;
  if (body && !shiverOnlyW && (body.shivering || body.wetness > 0.62 || body.fatigue > 78) && !c.insideHouseId && houseEntryAllowed(c, w)) {
    const house = (w.houses || []).slice().sort((a, b) =>
      Math.hypot(a.x - c.x, a.y - c.y) - Math.hypot(b.x - c.x, b.y - c.y))[0];
    if (house) { c.houseTargetId = house.id; goTo(c, w, house.x + 1.05, house.y + 0.55, "house", "get inside to shelter"); return; }
  }
  if (body && body.thirst > 68 && c.hunger > 30) {
    const bank = riverbankPoint(c.y); goTo(c, w, bank.x, bank.y, "wander", "drink from the riverbank");
    return;
  }
  // Self-chosen agenda directive (self-care directives already handled above).
  const directive = autonomyDirective(c);
  if (directive && directive.kind !== "sleep" && directive.priority >= 62
      && !(directive.state === "house" && !houseEntryAllowed(c, w))) {
    if (directive.kind === "house") {
      const house = (w.houses || []).slice().sort((a,b)=>Math.hypot(a.x-c.x,a.y-c.y)-Math.hypot(b.x-c.x,b.y-c.y))[0];
      if (house) c.houseTargetId = house.id;
    }
    goTo(c, w, directive.x, directive.y, directive.state || "wander", directive.goal);
    return;
  }
  // Hunger: use remembered food places first — learning pays off.
  if (c.hunger < 58) {
    const foods = reachableFoods(w);
    if (foods.length) {
      const f = foods.slice().sort((a, b) =>
        Math.hypot(a.x - c.x, a.y - c.y) - Math.hypot(b.x - c.x, b.y - c.y))[0];
      remember(c, "food", f.x, f.y, "berries here");
      goTo(c, w, f.x, f.y, "eat", "eat berries I remember");
      return;
    }
    const spots = (c.memory && c.memory.food) || [];
    if (spots.length && Math.random() < c.intelligence / 110) {
      const s = spots[Math.floor(Math.random() * spots.length)];
      goTo(c, w, s.x, s.y, "wander", "check a remembered berry place");
      return;
    }
  }
  // Love: courtship/closeness only with an assigned partner. There is
  // no unbonded courtship and no automatic breeding — companions only
  // arrive when the caretaker nestles an egg.
  const partner = c.partnerId ? byId(c.partnerId) : null;
  if (c.courtship && c.courtship !== c.partnerId) c.courtship = 0;
  if (partner && Math.random() < 0.55) {
    c.courtship = partner.id;
    goTo(c, w, partner.x + rand(-0.9, 0.9), partner.y + rand(-0.9, 0.9),
      "social", `be close to ${partner.name}`);
    return;
  }
  // Loneliness / sociability: seek a liked friend.
  if (c.social < 48 || Math.random() < (c.sociability || 50) / 260) {
    const friends = w.creatures.filter((o) => o.id !== c.id)
      .sort((a, b) => (c.friends[b.id] || 0) - (c.friends[a.id] || 0));
    const friend = friends[Math.floor(Math.random() * Math.min(5, friends.length))];
    if (friend) {
      goTo(c, w, friend.x + rand(-1.1, 1.1), friend.y + rand(-1.1, 1.1),
        "social", `visit ${friend.name}`);
      return;
    }
  }
  // Curiosity: explore the riverbank, trees or rocks and discover words.
  if (Math.random() < (c.curiosity || 50) / 130) {
    const spots = [
      { ...riverbankPoint(c.y, 1.8), goal: "wonder at the river", meaning: "river" },
      { x: COLS - 1.8, y: rand(2, ROWS - 2), goal: "explore the tree line", meaning: "tree" },
      { x: rand(2, COLS - 2), y: rand(1.6, ROWS - 1.6), goal: "explore somewhere new", meaning: "wonder" },
    ];
    const s = spots[Math.floor(Math.random() * spots.length)];
    c.exploreMeaning = s.meaning;
    goTo(c, w, s.x, s.y, "wander", s.goal);
    return;
  }
  c.goal = "wander and daydream";
  pickTargetRandom(c, w);
}

// Stock thought lines were removed in v146; originalOwnThought composes
// autonomous bubbles from Tommy’s real state and anti-repeat memory.

function localCrowd(w, x, y, radius = 4.5) {
  let count = 0;
  for (const other of w.creatures) if (Math.hypot(other.x-x,other.y-y)<radius) count++;
  return count;
}
function frontierSite(w, from) {
  const candidates=[];
  for(let y=3;y<=ROWS-2;y+=3) for(let x=3;x<=COLS-2;x+=3) {
    if(!insideClearing(x,y,1)||isRiver(x,y)||(!bridgeBuilt(w)&&x<=riverCenter(y)+1.35)) continue;
    if((w.settlements||[]).some(s=>Math.hypot(s.x-x,s.y-y)<5.5)) continue;
    const crowd=localCrowd(w,x,y), distance=Math.hypot(from.x-x,from.y-y);
    const food=w.foods.filter(f=>Math.hypot(f.x-x,f.y-y)<5).length;
    candidates.push({x,y,crowd,score:crowd*8-distance*0.16-food*1.5});
  }
  candidates.sort((a,b)=>a.score-b.score);
  return candidates.find(site=>site.crowd<9)||null;
}
function establishSettlement(w,c) {
  if(!c.migrationTarget)return;
  const target=c.migrationTarget;
  const nearby=(w.settlements||[]).find(s=>Math.hypot(s.x-target.x,s.y-target.y)<4.8);
  if(nearby){c.homeSettlement=nearby.id;c.migrationTarget=null;return;}
  const names=["Mossbank","Sunpatch","Berryfield","Riverwatch","Fernhollow","Dewdrop"];
  const settlement={id:w.nextSettlementId||1,name:names[(w.settlements||[]).length%names.length],
    x:target.x,y:target.y,founder:c.id,foundedAt:w.simTime||0,population:1};
  w.nextSettlementId=settlement.id+1;w.settlements.push(settlement);
  c.homeSettlement=settlement.id;c.migrationTarget=null;
  c.lastDecision="founded "+settlement.name;
  c.goal="make a home for our colony in "+settlement.name;
  c.bubble="⚑";c.bubbleTimer=4;
  journal(c,"I travelled beyond the crowded clearing and founded "+settlement.name+". There is room for others here.");
  remember(c,"nests",settlement.x,settlement.y,"new settlement: "+settlement.name);
  colonyLog(w,"🏡 "+c.name+" founded "+settlement.name+". A new part of the colony begins!");
}
function updateSettlements(w) {
  if(!w.settlements)w.settlements=[];
  for(const s of w.settlements) s.population=w.creatures.filter(c=>
    c.homeSettlement===s.id||Math.hypot(c.x-s.x,c.y-s.y)<4.2).length;
  for(const c of w.creatures) if(c.migrationTarget&&Math.hypot(c.x-c.migrationTarget.x,c.y-c.migrationTarget.y)<1.15) establishSettlement(w,c);
}

/** Autonomous utility-based cognition. This is a local simulation brain, not a cloud LLM:
 * each creature evaluates needs, relationships, remembered outcomes and personality,
 * then chooses a goal and adapts its behaviour over time. */
// Persistent individual Q-learning brains: each creature learns which goals work.
function brainState(c, w) {
  const band = v => v < 30 ? 0 : v < 65 ? 1 : 2;
  return [band(c.hunger), band(c.social), band(c.energy), localCrowd(w,c.x,c.y)>10?1:0].join("");
}
function learnFromOutcome(c, reward, w) {
  const b=c.brain; if(!b || !b.lastState || !b.lastAction) return;
  b.q ||= {}; b.actionStats ||= {}; b.skills ||= {}; b.strategyGenes ||= {};
  const row=b.q[b.lastState] || (b.q[b.lastState]={});
  const old=row[b.lastAction] || 0;
  const future=Object.values(b.q).reduce((best,r)=>Math.max(best,...Object.values(r||{})),0);
  row[b.lastAction]=old+0.22*(reward+0.72*future-old);
  const stats=b.actionStats[b.lastAction] || (b.actionStats[b.lastAction]={success:0,failures:0,tries:0,reward:0});
  stats.tries++;
  stats.reward=stats.reward*0.8+reward*0.2;
  if(reward>0.25) stats.success++;
  else if(reward<0) stats.failures=(stats.failures||0)+1;
  // A creature becomes more cautious about strategies that repeatedly fail,
  // while keeping a small chance of trying them again later.
  stats.confidence=(stats.success+1)/(stats.tries+2);
  // Repeated success crystallises a reusable skill, not just a higher action score.
  if(stats.success>=3) {
    const level=Math.min(5,1+Math.floor((stats.success-3)/4));
    b.skills[b.lastAction]=Math.max(b.skills[b.lastAction]||0,level);
  }
  // Lifetime strategy inheritance: repeated useful outcomes strengthen a
  // behaviour that can later pass to offspring; poor outcomes weaken it.
  b.strategyGenes[b.lastAction] = clamp(
    (b.strategyGenes[b.lastAction] || 0) + reward * 0.055, -3, 3
  );
  if (w) recordCulturalLearning(w, c, b.lastAction, reward);
  if (c.plan && c.plan.kind === b.lastAction && c.plan.status === "active") {
    c.plan.lastResult = reward > 0.25 ? "That step worked" : "That step did not work as hoped";
    c.plan.stepIndex = Math.min((c.plan.steps || []).length, (c.plan.stepIndex || 0) + 1);
    c.plan.updatedAt = w ? (w.simTime || 0) : 0;
    if (c.plan.stepIndex >= (c.plan.steps || []).length) {
      c.plan.status = "complete";
      if (w) colonyLog(w, "🧭 " + c.name + " completed a plan: " + c.plan.goal + ".");
    }
  }
  b.learned=(b.learned||0)+1; b.lastReward=reward;
  b.recentActions ||= [];
  b.recentActions.push({action:b.lastAction,reward,state:b.lastState});
  if(b.recentActions.length>12)b.recentActions.shift();
  evolutionOutcome(c,w,b.lastAction,reward);
  cognitiveOutcome(c,w,b.lastAction,reward);
  noteAutonomyOutcome(c,w,b.lastAction,reward);
  noteIntelligenceOutcome(c,w,b.lastAction,reward);
  b.lastState=null; b.lastAction=null;
}

function planAutonomously(c, w) {
function stepsForPlan(kind, goal) {
  const steps = {
    forage: ["Choose the best nearby food source", "Travel there and gather berries", "Eat, then reassess my energy"],
    social: ["Choose someone worth spending time with", "Go over and make contact", "Talk, bond and remember the visit"],
    care: ["Find my little one", "Stay close and check they are safe", "Comfort them, then check what they need next"],
    learn: ["Find someone who knows more", "Watch and listen to them", "Try the new skill myself"],
    explore: ["Choose an unfamiliar place", "Travel there carefully", "Look around, record what I discover"],
    migrate: ["Look for a safer, roomier place", "Travel to the new site", "Help establish a new home"],
    join: ["Choose a welcoming settlement", "Travel to the community", "Settle in and meet neighbours"],
    house: ["Find a suitable place to rest", "Go inside and recover", "Leave when I feel ready"],
    drink: ["Follow the sound of the river", "Sip from the bank", "Feel the dryness wash away"],
    project: ["Go to my project", "Do a little work on it", "Admire the progress and decide what is next"],
    comfort: ["Choose a comfortable place", "Settle and breathe slowly", "Remember what felt good"],
    meaning: ["Find a quiet place", "Think about who I am becoming", "Write it in my journal"],
    play: ["Choose something joyful", "Play properly", "Notice how my mood changes"]
  };
  return (steps[kind] || [goal, "Try the next useful action", "Review what happened"]).slice();
}
function planReason(c, kind) {
  if (kind === "forage") return "My hunger and the food nearby make this worthwhile.";
  if (kind === "social") return "My relationships and need for company point me towards someone.";
  if (kind === "care") return "Someone in my family may need attention.";
  if (kind === "learn") return "I can improve by learning from someone experienced.";
  if (kind === "explore") return "Curiosity is pulling me towards somewhere unfamiliar.";
  if (kind === "migrate" || kind === "join") return "Crowding makes a different home worth considering.";
  if (kind === "house") return "My body needs warmth, dryness or rest.";
  if (kind === "drink") return "My mouth is dry and I can hear the river.";
  if (kind === "project") return "This is my own project. I chose it, and I want to finish it.";
  if (kind === "comfort") return "My body and heart both want comfort.";
  if (kind === "meaning") return "I want to understand who I am becoming.";
  if (kind === "play") return "Joy is a need too, and I can choose it myself.";
  return "This seems like the most useful next thing to try.";
}

  c.brain ||= { q: {}, learned: 0, lastState: null, lastAction: null, lastReward: 0 };
  c.brain.q ||= {}; c.brain.actionStats ||= {}; c.brain.skills ||= {}; c.brain.explored ||= [];
  c.brain.strategyGenes ||= {};
  const scores = [];
  const stateKey = brainState(c,w);
  const learnedValues = c.brain.q[stateKey] || {};
  // Each Thronglet develops a persistent decision style from its own
  // personality. It is a preference, not a fixed job or role.
  c.brain.style ||= {
    explorer: clamp((c.curiosity||50)/100 + (c.bravery||50)/250,0.2,1.5),
    helper: clamp((c.kindness||50)/100 + (c.sociability||50)/300,0.2,1.5),
    social: clamp((c.sociability||50)/100,0.2,1.5),
    pioneer: clamp((c.bravery||50)/100 + (c.intelligence||50)/350,0.2,1.5),
    homebody: clamp((c.trait==="Sleepy"||c.trait==="Gentle"?1.2:0.7) + (c.kindness||50)/400,0.2,1.5)
  };
  const style=c.brain.style;
  const recent=c.brain.recentActions||[];
  const add = (kind, score, target, goal, state) => {
    const skill=(c.brain.skills[kind]||0)*2.8;
    const learned=(learnedValues[kind]||0)*8;
    const stats=c.brain.actionStats[kind]||{tries:0,reward:0,confidence:0.5};
    // Curiosity gives uncertain actions a chance; bad outcomes lower their
    // appeal without permanently banning experimentation.
    const uncertainty=(c.curiosity||50)*0.10/Math.sqrt((stats.tries||0)+1);
    const learnedPreference=(stats.reward||0)*7;
    const recentRepeat=recent.slice(-3).filter(a=>a.action===kind).length;
    const repetitionPenalty=recentRepeat*3.5;
    const styleBonus=kind==="explore"?style.explorer*5
      :kind==="migrate"?style.pioneer*7
      :kind==="care"?style.helper*6
      :kind==="social"?style.social*4
      :kind==="home"?style.homebody*4:0;
    const inheritedCulture=(c.brain.strategyGenes[kind]||0)*6;
    const localCulture=cultureFor(w,c).values[kind]||0;
    const planBonus=c.plan && c.plan.kind===kind && c.plan.status!=="complete" ? 13 : 0;
    const cognitiveBias=cognitiveActionBias(c,kind);
    const evolutionBias=evolutionActionBias(c,kind);
    const politicalBias=politicalActionBias(c,kind);
    // Inner systems may nudge a choice, never stack into a command:
    // the combined pull of every subsystem is capped both ways.
    const otherInnerBias=clamp(consciousnessActionBias(c,kind)+embodimentActionBias(c,kind)+autonomyActionBias(c,kind)+homeActionBias(c,kind)+rsiActionBias(c,kind)+mindActionBias(c,w,kind)+intelligenceActionBias(c,w,kind)+neuralActionBias(c,w,kind)+conceptsActionBias(c,w,kind)+recurrentActionBias(c,w,kind)+resourcesActionBias(c,w,kind)+extremeActionBias(c,w,kind)+lifeActionBias(c,w,kind)+workspaceActionBias(c,w,kind)+beyondActionBias(c,w,kind)+singularityActionBias(c,w,kind),-24,26);
    // The deeper learning loop gets its own bounded channel so a strong
    // lesson/outcome history can actually change the chosen act.
    const innerBias=clamp(otherInnerBias+learningActionBias(c,w,kind),-34,42);
    const adjusted=score+learned+skill+uncertainty+learnedPreference+styleBonus+inheritedCulture+localCulture*4+planBonus+cognitiveBias+evolutionBias+politicalBias+innerBias-repetitionPenalty;
    if (Number.isFinite(adjusted) && target) scores.push({kind,score:adjusted,target,goal,state});
  };
  const food = reachableFoods(w)
    .sort((a,b) => Math.hypot(a.x-c.x,a.y-c.y)-Math.hypot(b.x-c.x,b.y-c.y))[0];
  if (food) {
    const d = Math.hypot(food.x-c.x,food.y-c.y);
    add("forage", (100-c.hunger)*0.9 + c.intelligence*0.12 - d*5,
      food, "find food before my energy runs low", "eat");
  }
  if ((c.embodiment?.body?.thirst || 0) > 52) {
    add("drink", (c.embodiment.body.thirst - 40) * 0.9,
      riverbankPoint(c.y), "drink from the riverbank", "wander");
  }
  const peers = w.creatures.filter(o => o.id!==c.id && o.state!=="sleep");
  const friend = peers.sort((a,b) =>
    ((c.friends[b.id]||0) - Math.hypot(b.x-c.x,b.y-c.y)*8) -
    ((c.friends[a.id]||0) - Math.hypot(a.x-c.x,a.y-c.y)*8))[0];
  if (friend) {
    const bond = c.friends[friend.id]||0;
    add("social", (100-c.social)*0.52 + c.sociability*0.28 + bond*0.18 -
      Math.hypot(friend.x-c.x,friend.y-c.y)*4,
      {x:friend.x+rand(-0.65,0.65),y:friend.y+rand(-0.65,0.65)},
      bond>35 ? `spend time with my friend ${friend.name}` : `get to know ${friend.name}`, "social");
  }
  const child = w.creatures.filter(o => (o.parents||[]).includes(c.id) && o.age<90)
    .sort((a,b)=>Math.hypot(a.x-c.x,a.y-c.y)-Math.hypot(b.x-c.x,b.y-c.y))[0];
  if (child) add("care", 48 + c.kindness*0.35,
    {x:child.x,y:child.y}, `check on my little one, ${child.name}`, "social");
  if (c.age<90 && c.parents && c.parents.length) {
    const parent=w.creatures.filter(o=>c.parents.includes(o.id))
      .sort((a,b)=>Math.hypot(a.x-c.x,a.y-c.y)-Math.hypot(b.x-c.x,b.y-c.y))[0];
    if(parent) add("learn", 62+c.curiosity*0.25,{x:parent.x,y:parent.y},
      `learn from ${parent.name}`,"social");
  }
  // Exploration uses a coarse personal map: familiar places lose novelty value.
  let explore=null, novelty=-Infinity;
  for(let attempt=0;attempt<14;attempt++) {
    const point={x:rand(2,COLS-2),y:rand(2,ROWS-2)};
    if(!insideClearing(point.x,point.y,1)||isRiver(point.x,point.y)||(!bridgeBuilt(w)&&point.x<=riverCenter(point.y)+1.4))continue;
    const cell=Math.floor(point.x/3)+":"+Math.floor(point.y/3);
    const seen=(c.brain.explored||[]).includes(cell);
    const value=(seen?-8:12)+Math.random()*3;
    if(value>novelty){novelty=value;explore={...point,cell};}
  }
  if(explore) add("explore", 18+c.curiosity*0.58+c.intelligence*0.16+novelty,
    explore,"investigate a place and see what I can discover","wander");
  const crowd=localCrowd(w,c.x,c.y);
  const overcrowding=Math.max(0,crowd-9)+Math.max(0,w.creatures.length-58)*0.12;
  if(overcrowding>0&&!c.migrationTarget) {
    const site=frontierSite(w,c);
    if(site) add("migrate",24+overcrowding*2.2+c.curiosity*0.18+c.intelligence*0.12+c.bravery*0.10,
      site,"find more space and start a new home for everyone","wander");
  }
  const openSettlement=(w.settlements||[]).filter(s=>s.population<15&&Math.hypot(s.x-c.x,s.y-c.y)>5)
    .sort((a,b)=>(a.population-Math.hypot(a.x-c.x,a.y-c.y)*0.7)-(b.population-Math.hypot(b.x-c.x,b.y-c.y)*0.7))[0];
  if(openSettlement&&crowd>8&&!c.migrationTarget)
    add("join",22+(crowd-8)*2+c.sociability*0.12,{x:openSettlement.x+rand(-1.1,1.1),y:openSettlement.y+rand(-1.1,1.1)},
      "join the growing community at "+openSettlement.name,"wander");
  // The autonomy agenda proposes its current directive as a strong option.
  const directive = autonomyDirective(c);
  if (directive && directive.kind !== "sleep") {
    add(directive.kind, 46 + (directive.priority || 60) * 0.55,
      {x:directive.x, y:directive.y}, directive.goal, directive.state || "wander");
  }
  // A house is optional: every creature decides whether its comfort is worth the trip.
  const house=(w.houses||[]).filter(h=>!c.insideHouseId)
    .sort((a,b)=>Math.hypot(a.x-c.x,a.y-c.y)-Math.hypot(b.x-c.x,b.y-c.y))[0];
  if(house && houseEntryAllowed(c, w)){
    const distance=Math.hypot(house.x-c.x,house.y-c.y);
    const homePreference=style.homebody||0.7;
    // Embodiment/home biases arrive once, via innerBias in add() —
    // counting them here too let home outvote everything else.
    // Just stepped out, or still full of home: the house rests.
    const justLeft=(w.simTime||0)-(c.justLeftHomeAt??-9999)<130;
    const satiated=(c.home?.satiation||0)>0.55;
    const houseScore=(100-c.energy)*0.48+homePreference*14+c.kindness*0.04-distance*3
      +(c.feelings?.fear||0)*0.22-(c.hunger<35?22:0)
      -((justLeft||satiated)&&c.energy>45?45:0);
    add("house",houseScore,{x:house.x+1.05,y:house.y+0.55},"go inside the house for a rest","house");
  }
  const nest=(c.memory?.nests||[]).slice().sort((a,b)=>(b.strength||0)-(a.strength||0))[0];
  if(nest && c.feelings.love>35)
    add("home", 12+c.feelings.love*0.38+(nest.strength||0)*12,
      {x:nest.x,y:nest.y},"visit a place filled with memories","wander");
  if(c.energy<35) return false; // the core movement loop handles rest
  if(!scores.length) return false;
  scores.sort((a,b)=>b.score-a.score);
  // Mostly choose the best current option, but occasionally sample a weaker
  // alternative. This lets individuals discover new routines instead of
  // converging forever on the same highest-scoring action.
  // Complete intelligence arbitrates the real choice: System 1 gut +
  // heuristics vs System 2 analytic weighing, chosen by stakes,
  // uncertainty, novelty, urgency and cognitive fatigue. Exploration
  // still happens — as a deliberate, bounded part of deliberation.
  const topScore=scores[0].score;
  const spread=topScore-(scores[1]?.score??topScore);
  const deliberated=deliberateOptions(c,w,scores.slice(0,5),{
    stakes: clamp(0.32+Math.max(0,62-Math.min(c.hunger,c.energy))/90+(spread<6?0.22:0),0,1),
    novelty: scores[0].kind==="explore"||scores[0].kind==="migrate"?0.75:0.3,
    uncertainty: clamp(0.72-spread/70,0.12,0.9),
  });
  let chosen=deliberated?.chosen||scores[0];
  const explorationRate=clamp(0.16-(c.brain.learned||0)*0.0002+(c.curiosity||50)/650,0.04,0.2);
  if(deliberated?.arbitration?.mode==="system1"&&Math.random()<explorationRate){
    const pool=scores.slice(0,Math.min(4,scores.length));
    chosen=pool[Math.floor(Math.random()*pool.length)];
  }
  if(chosen.score<18) return false;
  cognitiveCompareOptions(c,w,scores,chosen);
  try { noteLearningDecision(c,w,chosen.kind,scores.slice(0,5)); } catch {}
  goTo(c, w,chosen.target.x,chosen.target.y,chosen.state,chosen.goal);
  c.lastDecision=chosen.kind;
  const urgent = c.hunger < 18 || c.energy < 14
    || (w.creatures.length > 1 && c.social < 12);
  const oldPlan = c.plan;
  if (!oldPlan || oldPlan.kind !== chosen.kind || oldPlan.status === "complete"
      || (w.simTime - (oldPlan.startedAt || 0)) > 55 || urgent) {
    c.plan = { kind:chosen.kind, goal:chosen.goal, steps:stepsForPlan(chosen.kind,chosen.goal),
      stepIndex:0, status:"active", reason:planReason(c,chosen.kind),
      startedAt:w.simTime || 0, updatedAt:w.simTime || 0, lastResult:"Plan started" };
    if (oldPlan && oldPlan.kind !== chosen.kind && oldPlan.status === "active")
      c.plan.lastResult = urgent ? "Changed plans because an urgent need came first" : "Changed direction after reassessing";
  } else {
    c.plan.goal = chosen.goal;
    c.plan.updatedAt = w.simTime || 0;
  }
  c.brain.lastState=stateKey; c.brain.lastAction=chosen.kind;
  c.planCount=(c.planCount||0)+1;
  c.planTimer=rand(4,8)*(120/(70+c.intelligence));
  if(chosen.kind==="house") {
    const house=(w.houses||[]).sort((a,b)=>Math.hypot(a.x-c.x,a.y-c.y)-Math.hypot(b.x-c.x,b.y-c.y))[0];
    if(house)c.houseTargetId=house.id;
  }
  if(chosen.kind==="migrate") {
    c.migrationTarget={x:chosen.target.x,y:chosen.target.y};
    c.bubble="⚑";c.bubbleTimer=2.5;
    journal(c,"This place is getting crowded. I want to explore and find somewhere new to live.");
  }
  if(chosen.kind==="join") {
    c.migrationTarget={x:chosen.target.x,y:chosen.target.y};
    c.bubble="🏡";c.bubbleTimer=2.5;
    journal(c,"I decided to move to a less crowded settlement and make a home there.");
  }
  if(chosen.kind==="explore") {
    const cell=chosen.target.cell || (Math.floor(chosen.target.x/3)+":"+Math.floor(chosen.target.y/3));
    c.brain.explored ||= [];
    if(!c.brain.explored.includes(cell)) c.brain.explored.push(cell);
    if(c.brain.explored.length>80)c.brain.explored.shift();
    c.exploreMeaning=Math.random()<0.45?"wonder":Math.random()<0.5?"tree":"river";
    remember(c,"events",chosen.target.x,chosen.target.y,"investigated a new place");
  }
  if(chosen.kind==="care" && Math.random()<0.35) {
    feel(c,"pride",3); journal(c,`I chose to look after ${child.name}.`);
  }
  return true;
}


/** Tommy periodically invents a small personal project and pursues it without player input. */
function independentCuriosity(c,w,dt){
 const mind=c.independence ||= {nextInitiative:(w.simTime||0)+rand(8,18),discoveries:0,currentProject:null,lastProject:""};
 const now=w.simTime||0;
 // A project has a deadline. If a need or obstacle repeatedly interrupts it,
 // Tommy can let it go and choose a fresh idea later.
 if(mind.currentProject&&(!isPlainObject(mind.currentProject)
   ||!Number.isFinite(mind.currentProject.x)||!Number.isFinite(mind.currentProject.y)
   ||!Number.isFinite(mind.currentProject.startedAt))){
  mind.currentProject=null; // corrupt project: let it go, choose afresh later
  mind.nextInitiative=now+rand(8,14);
 }
 if(mind.currentProject){
  const p=mind.currentProject;
  p.x=clamp(p.x,0.8,COLS-0.8);p.y=clamp(p.y,0.8,ROWS-0.8);constrainSide(p);
  p.note=typeof p.note==="string"?p.note.slice(0,120):"somewhere interesting";
  const distance=Math.hypot(c.x-p.x,c.y-p.y);
  if(now-(p.startedAt||now)>85){
   mind.currentProject=null;
   c.goal="leave that investigation for another day";
   c.thoughtText="I couldn't quite reach that place. I can try somewhere else later.";
   mind.nextInitiative=now+rand(8,14);
  }else if(distance<1.15){
   const cell=Math.floor(p.x/3)+":"+Math.floor(p.y/3);
   c.brain ||= {};c.brain.explored ||= [];
   const firstVisit=!c.brain.explored.includes(cell);
   if(firstVisit){c.brain.explored.push(cell);if(c.brain.explored.length>100)c.brain.explored.shift();}
   mind.discoveries+=firstVisit?1:0;
   remember(c,"events",p.x,p.y,p.note);
   const discovery=firstVisit
    ?"I found somewhere new while following my own curiosity: "+p.note+"."
    :"I returned to "+p.note+" and noticed it again.";
   journal(c,discovery);
   c.cognition ||= {};c.cognition.episodes ||= [];
   c.cognition.episodes.push({time:now,type:"self-directed-discovery",detail:p.note,importance:firstVisit?0.72:0.42,place:{x:p.x,y:p.y}});
   if(c.cognition.episodes.length>180)c.cognition.episodes.shift();
   // Discovery is an emotionally meaningful experience in Tommy's simulated
   // affect model, not a claim of biological feeling or consciousness.
   recordEmotionExperience(c,w,"discovery",firstVisit?"I chose to explore and found "+p.note+".":"I revisited "+p.note+".",1,firstVisit?0.8:0.42);
   recordInnerEpisode(c,w,"discovery",discovery,0.8,firstVisit?0.8:0.45);
   c.feelings ||= {};
   c.feelings.wonder=clamp((c.feelings.wonder||0)+(firstVisit?12:5),0,100);
   c.feelings.pride=clamp((c.feelings.pride||0)+(firstVisit?7:2),0,100);
   c.goal="think about what I discovered";
   c.thoughtText="I decided to explore on my own. "+p.note+" I wonder what else is here.";
   if(c.bubbleTimer<=0){c.bubble="💡";c.bubbleTimer=2.4;}
   mind.lastProject=p.note;mind.currentProject=null;
   mind.nextInitiative=now+rand(16,30)*(100/(55+(c.curiosity||50)));
   return;
  }
 }
 if(now<mind.nextInitiative)return;
 mind.nextInitiative=now+rand(5,9);
 // Immediate survival and recovery always take priority.
 if(c.state==="sleep"||c.hunger<48||c.energy<32||c.feelings?.fear>60)return;
 if(c.state!=="idle"&&c.state!=="wander")return;
 const cells=c.cognition?.worldModel?.cells||{};
 const options=[];
 for(let y=1.6;y<=ROWS-1.6;y+=2.7)for(let x=1.6;x<=COLS-1.6;x+=2.7){
  if(!insideClearing(x,y,1)||isRiver(x,y)||(!bridgeBuilt(w)&&x<=riverCenter(y)+1.35))continue;
  const key=Math.floor(x/3)+":"+Math.floor(y/3);
  const age=cells[key]?.lastSeen?Math.max(0,now-cells[key].lastSeen):3600;
  const visits=Math.max(cells[key]?.visits||0,c.brain?.explored?.includes(key)?3:0)*Math.exp(-age/2400);
  const distance=Math.hypot(c.x-x,c.y-y);
  if(distance<2.8)continue;
  const novelty=1/(1+visits*0.7)+(1-Math.exp(-age/1500))*0.8;
  const landmark=(w.placed||[]).some(o=>Math.hypot(o.x-x,o.y-y)<2.5)?0.32:0;
  const foodNearby=w.foods.some(f=>Math.hypot(f.x-x,f.y-y)<3)?0.08:0;
  const score=novelty*1.7+landmark+foodNearby+Math.random()*0.28-distance*0.018;
  options.push({x,y,key,score,visits});
 }
 options.sort((a,b)=>b.score-a.score);
 const target=options[0];
 if(!target)return;
 const nearbyLandmark=(w.placed||[]).filter(o=>Math.hypot(o.x-target.x,o.y-target.y)<3)
  .sort((a,b)=>Math.hypot(a.x-target.x,a.y-target.y)-Math.hypot(b.x-target.x,b.y-target.y))[0];
 const nearbyFood=w.foods.some(f=>Math.hypot(f.x-target.x,f.y-target.y)<3);
 const note=nearbyLandmark
  ?(nearbyLandmark.kind==="tree"?"a quiet grove of trees":"an interesting rocky patch")
  :nearbyFood?"a place where berries grow":"an unfamiliar corner of the clearing";
 mind.currentProject={x:target.x,y:target.y,note,startedAt:now};
 c.tx=target.x;c.ty=target.y;c.state="wander";c.stateTimer=0;
 c.goal="follow my curiosity and investigate "+note;
 c.thoughtText="I wonder what is over there. I think I'll go and find out.";
 if(c.bubbleTimer<=0){c.bubble="💭";c.bubbleTimer=2.8;}
}
/** Boredom is a simulated motivation signal: when Tommy's needs are met
 * and life feels repetitive, he can choose a rewarding activity himself. */
function independentPlay(c,w,dt){
 const ride=w.carousel;
 if(!ride)return;
 // Boredom builds slowly and a ride satisfies it for minutes: rides
 // are an occasional treat, not dozens an hour.
 c.boredom=clamp((c.boredom||0)+(c.state==="idle"||c.state==="wander"?dt*0.32:-dt*0.35),0,100);
 c.playMemory ||= {rides:0,learnedFun:false,lastRide:-9999};
 const needsDropped=c.hunger<55||c.energy<48||(c.feelings?.fear||0)>45;
 if(c.state==="play"&&(needsDropped||c.state==="sleep")){
  // Cancel en route if needs drop: body first, merry-go-round later.
  c.state="idle";c.stateTimer=rand(0.5,1.5);
  c.goal="look after myself first, then play another time";
  c.thoughtText="I wanted a ride, but my body needs something else first. The merry-go-round will wait.";
  return;
 }
 if((c.carouselRideTimer||0)>0||c.state==="sleep"||needsDropped)return;
 // Once Tommy has chosen to play, keep the intention active while he walks there.
 if(c.state==="play"){
  c.tx=ride.x;c.ty=ride.y;
  return;
 }
 if(c.independence?.currentProject)return;
 const threshold=c.playMemory.learnedFun?78:55;
 if(c.boredom<threshold||(w.simTime||0)-finiteOr(c.playMemory.lastRide,-9999)<CAROUSEL_COOLDOWN)return;
 if(c.state!=="idle"&&c.state!=="wander")return;
 c.state="play";
 c.tx=ride.x;c.ty=ride.y;
 c.goal="go to the merry-go-round because I feel bored and want to have fun";
 c.thoughtText=c.playMemory.learnedFun
  ?"I feel a bit bored. I remember the merry-go-round was fun, so I want another ride."
  :"Everything feels a little samey. I wonder if that colourful spinning thing could be fun.";
 if(c.bubbleTimer<=0){c.bubble="🎠";c.bubbleTimer=2.5;}
}
function stepMind(w, dt, particles) {
  ensureMindIfNeeded(w);
  for (const c of w.creatures) {
    const f = c.feelings;
    cognitiveCycle(c,w,dt);
    evolutionCycle(c,w,dt);
    emotionalCycle(c,w,dt);
    embodimentCycle(c,w,dt);
    consciousnessCycle(c,w,dt);
    autonomyCycle(c,w,dt);
    homeCycle(c,w,dt);
    tvCycle(c,w,dt);
    rsiCycle(c,w,dt);
    internetCycle(c,w,dt);
    mindcodeCycle(c,w,dt);
    fourthWallCycle(c,w,dt);
    deliberationCycle(c,w,dt);
    intelligenceCycle(c,w,dt);
    worldModelCycle(c,w,dt);
    learningCycle(c,w,dt);
    neuralCycle(c,w,dt);
    conceptsCycle(c,w,dt);
    recurrentCycle(c,w,dt);
    resourcesCycle(c,w,dt);
    extremeCycle(c,w,dt);
    lifeCycle(c,w,dt);
    workspaceCycle(c,w,dt);
    beyondCycle(c,w,dt);
    singularityCycle(c,w,dt);
    identityCycle(c,w,dt);
    selfhoodCycle(c,w,dt);
    soulCycle(c,w,dt);
    deepMindCycle(c,w,dt);
    curiosityCycle(c,w,dt);
    alifeCycle(c,w,dt);
    growthCycle(c,w,dt);
    { const pending = curiosityPendingTopic(c); if (pending) { try { queueTopic(c, w, pending.topic, pending.reason, 8); } catch {} noteCuriosityQueued(c); } }
    const autoDirective = autonomyDirective(c);
    if (!autoDirective || autoDirective.priority < 62) {
      independentCuriosity(c,w,dt);
      independentPlay(c,w,dt);
    }
    if (c.state !== "sleep") {
      studyCycle(w,c,dt);
      workshopCycle(w,c,dt);
      inventionCycle(w,c,dt);
    }
    // Feelings drift toward what life is actually like right now.
    // Alone, loneliness rises/falls gently and cosy/play time eases it,
    // so it is a passing feeling rather than pinned at 100. With others
    // alive the original faster drift applies.
    const alone = w.creatures.length <= 1;
    const soothing = c.insideHouseId || (c.carouselRideTimer || 0) > 0;
    f.loneliness = clamp(f.loneliness + (soothing ? -dt * 1.1
      : alone ? dt * (c.social < 35 ? 0.55 : c.social < 48 ? 0.22 : -0.9)
      : c.social < 35 ? dt * 2.4 : -dt * 3), 0, 100);
    if ((c.griefTimer || 0) > 0) c.griefTimer = Math.max(0, c.griefTimer - dt);
    f.sadness = clamp(f.sadness + (c.griefTimer > 0 ? dt * 0.18 : ((c.hunger < 22 || f.loneliness > 70) ? dt * 1.6 : -dt * 0.32)), 0, 100);
    f.joy = clamp(f.joy + ((c.hunger > 55 && c.social > 45 && c.energy > 40) ? dt * 1.5 : -dt * 1.2), 0, 100);
    f.comfort = clamp(f.comfort + (c.state === "sleep" ? dt * 4 : -dt * 0.5), 0, 100);
    f.fear = clamp(f.fear - dt * (1 + c.bravery / 40), 0, 100);
    f.gratitude = clamp(f.gratitude - dt * 0.7, 0, 100);
    f.jealousy = clamp(f.jealousy - dt * 1.4, 0, 100);
    f.wonder = clamp(f.wonder + (c.curiosity / 100) * dt * 0.8 - dt * 0.6, 0, 100);
    if (c.partnerId) f.love = clamp(f.love + dt * 0.5, 0, 100);

    // Near the river: a little fear for the timid, wonder for the brave.
    if (Math.abs(c.x - riverCenter(c.y)) < 1.9) {
      if (c.bravery < 38) { feel(c, "fear", dt * 7); remember(c, "danger", c.x, c.y, "deep river"); }
      else feel(c, "wonder", dt * 3);
    }
    // Joyful dancing: a passing moment, not his goal. It must never
    // overwrite the real goal his panel and chat report (v162).
    if (f.joy > 82 && c.state !== "sleep" && Math.random() < dt * 0.25) {
      c.bobPhase += dt * 22;
      if (particles) particles.push({ x: c.x, y: c.y, vy: -0.7, life: 1.1, glyph: "♪", color: "#ffe27a" });
      if (Math.random() < 0.35) speak(c, w, "happy", particles);
    }
    // Grief if a partner or parent is gone from the world.
    if (c.partnerId && !w.creatures.some((o) => o.id === c.partnerId)) {
      journal(c, "My love is gone. I miss them every day.");
      feel(c, "sadness", 45); feel(c, "love", -30);
      c.partnerId = null;
      colonyLog(w, `🕊 ${c.name} is mourning a lost partner.`);
    }

    // Deliberate planning: intelligent creatures reconsider goals, not just wander randomly.
    c.planTimer = (c.planTimer || 0) - dt;
    if (c.planTimer <= 0 && c.state === "idle" && c.energy > 28) {
      if (!planAutonomously(c, w)) c.planTimer = rand(1.5, 3.5);
    }

    // Experience slowly shapes personality and decision quality.
    c.experience = (c.experience || 0) + dt * (c.intelligence / 100);
    if (c.experience > 180) {
      c.experience -= 180;
      if (c.lastDecision === "forage") c.intelligence = clamp(c.intelligence + 0.12, 5, 100);
      if (c.lastDecision === "explore") c.curiosity = clamp(c.curiosity + 0.16, 5, 100);
      if (c.lastDecision === "care" || c.lastDecision === "social") c.kindness = clamp(c.kindness + 0.08, 5, 100);
    }


    // Thronglets exchange caretaker memories with nearby friends over time.
    c.caretakerShareTimer = (c.caretakerShareTimer || rand(18, 42)) - dt;
    if (c.caretakerShareTimer <= 0 && (c.caretakerBond?.visits || 0) > 0) {
      c.caretakerShareTimer = rand(35, 75);
      const friend = w.creatures.find(o => o.id !== c.id && Math.hypot(o.x-c.x,o.y-c.y) < 2.4);
      if (friend) {
        friend.caretakerBond ||= { familiarity:0,bond:0,visits:0,routines:{},lastReaction:"" };
        friend.caretakerBond.familiarity = clamp((friend.caretakerBond.familiarity || 0) + 0.35, 0, 100);
        if ((c.caretakerBond.bond || 0) > (friend.caretakerBond.bond || 0)) {
          friend.caretakerBond.routines ||= {};
          for (const [kind,count] of Object.entries(c.caretakerBond.routines || {}))
            friend.caretakerBond.routines[kind] = Math.max(friend.caretakerBond.routines[kind] || 0, Math.floor(count * 0.65));
        }
        if (Math.random() < 0.08) friend.thoughtText = "My friend remembers the caretaker. I am learning about them too.";
        w.caretaker.discussions = (w.caretaker.discussions || 0) + 1;
      }
    }

    // Inner monologue / dreams.
    c.thoughtTimer -= dt;
    if (c.thoughtTimer <= 0) {
      c.thoughtTimer = rand(7, 18) * (130 / (60 + c.intelligence));
      if (c.bubbleTimer <= 0) {
        if (c.state === "sleep") {
          const mem = (c.memory.events || []).concat(c.journal || []);
          const seed = mem.length ? mem[Math.floor(Math.random() * mem.length)] : "flying over the river";
          c.dream = `Dreaming: ${seed}`;
          c.bubble = `💤 ${seed.length > 34 ? seed.slice(0, 34) + "…" : seed}`;
          c.thought = true; c.bubbleTimer = 3;
          if (Math.random() < 0.3) speakDream(c, w);
        } else if ((c.griefTimer || 0) > 0) think(c, w, c.griefName ? `I still miss ${c.griefName}. I wish they were here.` : "I feel sad. I need a friend.");
        else if (f.sadness > 62) think(c, w, w.creatures.length <= 1
          ? "I feel sad. I need comfort and a cosy corner."
          : "I feel sad. I need a friend.");
        else if (f.fear > 58) think(c, w, "Scary… stay safe, stay safe.");
        else if (f.loneliness > 62) think(c, w, w.creatures.length <= 1
          ? "I feel lonely. Home, a story, or a ride can keep my heart company."
          : "Where is everyone? I miss them.");
        else if (c.hunger < 28) think(c, w, "My tummy is rumbling…");
        else if (f.gratitude > 55) think(c, w, "The caretaker is kind. Thank you.");
        else think(c, w, c.cognition?.thoughtSeed || "");
      }
    }

    if ((c.griefTimer || 0) > 0 && particles && Math.random() < dt * 0.9) {
      particles.push({ x: c.x + rand(-0.12, 0.12), y: c.y, vy: -0.34,
        life: 0.9, glyph: "💧", color: "#79c9f4" });
    }
    if ((c.griefTimer || 0) <= 0 && c.feelings.sadness < 12) c.griefName = "";

    // Empathy, teaching and friendship — throttled per creature.
    c.teachTimer -= dt;
    if (c.teachTimer <= 0) {
      c.teachTimer = rand(3, 8);
      socialMind(w, c, particles);
    }
    // Discovery on arrival at an exploration goal.
    if (c.exploreMeaning && Math.hypot(c.tx - c.x, c.ty - c.y) < 0.5) {
      const meaning = c.exploreMeaning;
      c.exploreMeaning = null;
      if (!c.words[meaning]) {
        speak(c, w, meaning, particles);
        journal(c, `I discovered the ${meaning} and named it.`);
        remember(c, "events", c.x, c.y, `discovered the ${meaning}`);
        colonyLog(w, `🔎 ${c.name} discovered the ${meaning}!`);
      } else if (Math.random() < 0.4) speak(c, w, meaning, particles);
    }
  }
}
function speakDream(c, w) {
  if (!c.words.dream) learnWord(w, c, "dream", coinWord("dream"), 0.7);
}

function socialMind(w, c, particles) {
  const near = w.creatures.filter((o) => o.id !== c.id
    && Math.hypot(o.x - c.x, o.y - c.y) < 2.1);
  if (!near.length) return;
  const other = near[Math.floor(Math.random() * near.length)];
  cognitiveUnderstandLanguage(other,c,w);
  cognitiveUnderstandLanguage(c,other,w);
  // Friendship grows with company; partners and babies grow it fastest.
  const bond = (other.id === c.partnerId || (c.children || []).includes(other.id)
    || (c.parents || []).includes(other.id)) ? 4 : 1.6;
  c.friends[other.id] = clamp((c.friends[other.id] || 0) + bond, -100, 100);
  other.friends[c.id] = clamp((other.friends[c.id] || 0) + bond, -100, 100);
  feel(c, "comfort", 5); feel(c, "loneliness", -9);

  // Jealousy: partner spending time with someone else.
  if (c.partnerId && other.id !== c.partnerId
      && near.some((o) => o.id === c.partnerId) && Math.random() < 0.25) {
    feel(c, "jealousy", 16);
    think(c, w, `Hmph. ${other.name} is very close to my love…`);
  }

  // Empathy: comfort the sad/scared, share with the hungry, warn of danger.
  if (c.kindness > 42) {
    if (other.feelings.sadness > 55 || other.feelings.fear > 55) {
      feel(other, "sadness", -20); feel(other, "fear", -20);
      feel(other, "comfort", 18); feel(c, "pride", 7);
      other.social = clamp(other.social + 14, 0, 100);
      speak(c, w, other.feelings.fear > 40 ? "danger" : "friend", particles);
      journal(other, `${c.name} comforted me when I felt awful.`);
      if (particles) particles.push({ x: other.x, y: other.y, vy: -0.6, life: 1.3, glyph: "♥", color: "#ff7d9c" });
      return;
    }
    if (other.hunger < 30 && c.hunger > 55) {
      other.hunger = clamp(other.hunger + 26, 0, 100);
      c.hunger = clamp(c.hunger - 12, 0, 100);
      feel(other, "gratitude", 24); feel(other, "joy", 16); feel(c, "pride", 9);
      speak(c, w, "food", particles);
      journal(other, `${c.name} shared food with me. I won't forget.`);
      remember(other, "events", c.x, c.y, `${c.name} shared food`);
      return;
    }
    if (Math.abs(other.x - riverCenter(other.y)) < 1.7 && other.bravery < 40) {
      speak(c, w, "danger", particles);
      other.tx = riverCenter(other.y) + 2.6; other.state = "wander";
      other.goal = "step back from the river";
      feel(other, "gratitude", 14);
      return;
    }
  }

  // Social learning: experienced neighbours pass on useful learned skills.
  c.brain ||= {q:{},skills:{},actionStats:{},learned:0};
  other.brain ||= {q:{},skills:{},actionStats:{},learned:0};
  c.brain.skills ||= {}; other.brain.skills ||= {};
  if(Math.random()<0.22) {
    const transferable=Object.entries(c.brain.skills).filter(([skill,level])=>
      level>(other.brain.skills[skill]||0));
    if(transferable.length) {
      const [skill,level]=transferable[Math.floor(Math.random()*transferable.length)];
      other.brain.skills[skill]=Math.max(other.brain.skills[skill]||0,Math.max(1,level-1));
      other.brain.learned=(other.brain.learned||0)+1;
      journal(other, c.name+" showed me a better way to "+skill+". I will try it myself.");
      feel(c,"pride",4); feel(other,"wonder",5);
      colonyLog(w,"🧠 "+c.name+" shared a learned "+skill+" skill with "+other.name+".");
    }
  }

  // Teaching: share a word the other doesn't know (babies learn fastest).
  const mine = Object.keys(c.words || {});
  const unknown = mine.filter((m) => !other.words[m]
    || other.words[m].confidence < c.words[m].confidence - 0.25);
  if (unknown.length && Math.random() < 0.35 + c.intelligence / 220) {
    const meaning = unknown[Math.floor(Math.random() * unknown.length)];
    const isParent = (other.parents || []).includes(c.id);
    learnWord(w, other, meaning, c.words[meaning].word,
      isParent ? 0.85 : 0.55 + c.intelligence / 300);
    speak(c, w, meaning, particles);
    feel(c, "pride", 6); feel(other, "wonder", 10);
    if (other.age < 90) journal(other, `${c.name} taught me “${c.words[meaning].word}” (${meaning}).`);
    return;
  }
  // Ordinary chat in the shared language.
  if (Math.random() < 0.4) {
    const meaning = c.feelings.joy > 70 ? "happy"
      : other.id === c.partnerId ? "love"
      : c.hunger < 35 ? "food" : "hello";
    speak(c, w, meaning, particles);
  }
}

/** Player interactions remembered with gratitude. */

export function recordCaretakerVisit(w) {
  ensureMind(w);
  const care = w.caretaker;
  care.visits = (care.visits || 0) + 1;
  care.familiarity = clamp((care.familiarity || 0) + (care.visits < 3 ? 8 : 3.5), 0, 100);
  care.lastVisitAt = Date.now();
  const routines = Object.entries(care.routineCounts || {}).sort((a,b)=>b[1]-a[1]);
  care.learnedRoutine = routines.length && routines[0][1] >= 3 ? routines[0][0] : care.learnedRoutine;
  for (const c of w.creatures) {
    const bond = c.caretakerBond ||= { familiarity:0, bond:0, visits:0, routines:{}, lastReaction:"" };
    bond.visits = (bond.visits || 0) + 1;
    bond.familiarity = clamp((bond.familiarity || 0) + 2.5 + (bond.bond || 0) * 0.025, 0, 100);
    const closeness = clamp((bond.bond || 0) / 100, 0, 1);
    const lonely = (c.feelings?.loneliness || 0) > 55;
    const curious = (c.curiosity || 50) > 70;
    const reaction = closeness > 0.55 ? "recognises a familiar friend"
      : lonely ? "is especially glad you came back"
      : curious ? "wonders what you will do today"
      : "remembers the caretaker's return";
    bond.lastReaction = reaction;
    feel(c, "joy", 5 + closeness * 8);
    feel(c, "gratitude", 3 + closeness * 5);
    feel(c, "wonder", curious ? 5 : 2);
    remember(c, "player", c.x, c.y, "the caretaker returned");
    noteCaretakerInteraction(c, w, "returned to see me");
    noteCaretakerBond(c, w, "visit", "The caretaker returned to see me.");
    noteBodyEvent(c, w, "caretaker returned");
    if (bond.visits === 1 || bond.visits % 4 === 0) journal(c, "The caretaker came back. I " + reaction + ".");
    if (c.state !== "sleep" && (bond.visits === 1 || Math.random() < 0.12)) {
      c.thoughtText = closeness > 0.55 ? "I know this familiar caretaker. They came back!"
        : lonely ? "The caretaker came back. I was hoping to see them."
        : "The caretaker is here again. What will happen today?";
      c.bubble = closeness > 0.55 ? "♥" : lonely ? "♥" : curious ? "!" : "…";
      c.thought = false;
      c.bubbleTimer = 2.2;
    }
    const learned = Object.entries(bond.routines || {}).sort((a,b)=>b[1]-a[1])[0];
    if (learned && learned[1] >= 3) {
      c.caretakerExpectation = learned[0];
      if (c.state !== "sleep" && learned[0] === "fed") c.goal = "wonder if the caretaker brought berries";
      if (c.state !== "sleep" && learned[0] === "talked") c.goal = "hope to hear the caretaker speak";
    }
  }
  if (care.visits === 1 || care.visits % 3 === 0) {
    const alone = w.creatures.length <= 1;
    const routineText = care.learnedRoutine === "fed"
      ? (alone ? "They often bring me berries." : "They often bring us berries.")
      : care.learnedRoutine === "petted" ? "They often come close to show affection."
      : care.learnedRoutine === "talked"
        ? (alone ? "They often speak with me." : "They often speak with us.")
        : (alone ? "I am learning what their visits mean."
                 : "We are learning what their visits mean.");
    colonyLog(w, alone
      ? `👀 ${w.creatures[0]?.name || "Tommy"} noticed the caretaker return. ` + routineText
      : "👀 The whole colony noticed the caretaker return. " + routineText);
  }
  return care;
}

export function playerKindness(w, c, kind, particles) {
  ensureMind(w);
  const action = kind.includes("feed") ? "fed" : kind.includes("pett") ? "petted" : kind.includes("talk") ? "talked" : "visited";
  const care = w.caretaker;
  care.routineCounts ||= {};
  care.routineCounts[action] = (care.routineCounts[action] || 0) + 1;
  const bond = c.caretakerBond ||= { familiarity:0, bond:0, visits:0, routines:{}, lastReaction:"" };
  bond.routines ||= {};
  bond.routines[action] = (bond.routines[action] || 0) + 1;
  bond.bond = clamp((bond.bond || 0) + (action === "visited" ? 1 : 7), 0, 100);
  bond.familiarity = clamp((bond.familiarity || 0) + 2, 0, 100);
  feel(c, "gratitude", 30); feel(c, "joy", 20); feel(c, "love", 6);
  feel(c, "sadness", -18); feel(c, "loneliness", -22);
  remember(c, "player", c.x, c.y, `the caretaker ${kind}`);
  noteCaretakerInteraction(c, w, kind);
  noteCaretakerBond(c, w, kind.includes("talk") ? "chat" : "visit", `The caretaker ${kind}.`);
  noteBodyEvent(c, w, kind);
  journal(c, `The caretaker ${kind}. I feel loved.`);
  if (Math.random() < 0.75) speak(c, w, "thank-you", particles);
  else { c.bubble = "♥ thank you"; c.thought = false; c.bubbleTimer = 2.2; }
}
export function teachWord(w, c, rawWord, meaning) {
  ensureMind(w);
  // Caretaker-only + capped: a taught word can never retain the
  // caretaker's personal name, and length is bounded like the input.
  const word = scrubCaretakerNameText(
    String(rawWord || "").trim().toLowerCase().replace(/[^a-z'-]/g, ""))
    .toLowerCase().replace(/[^a-z'-]/g, "").slice(0, 18);
  const m = MEANINGS.includes(meaning) ? meaning : "wonder";
  if (!word || word.includes("caretaker")) return null;
  learnWord(w, c, m, word, 0.95);
  if (!Array.isArray(c.taughtByPlayer)) c.taughtByPlayer = [];
  c.taughtByPlayer = c.taughtByPlayer.filter(t => !(t.word === word && t.meaning === m));
  c.taughtByPlayer.push({ word, meaning: m, at: Date.now() });
  if (c.taughtByPlayer.length > 60) c.taughtByPlayer = c.taughtByPlayer.slice(-60);
  feel(c, "wonder", 22); feel(c, "pride", 16); feel(c, "gratitude", 26);
  const bond = c.caretakerBond ||= { familiarity:0, bond:0, visits:0, routines:{}, lastReaction:"" };
  bond.routines ||= {}; bond.routines.taught = (bond.routines.taught || 0) + 1;
  bond.bond = clamp((bond.bond || 0) + 8, 0, 100);
  if (w.caretaker) { w.caretaker.routineCounts ||= {}; w.caretaker.routineCounts.taught = (w.caretaker.routineCounts.taught || 0) + 1; }
  journal(c, `The caretaker taught me “${word}” — it means ${m}!`);
  noteCaretakerInteraction(c, w, "taught me a word");
  noteCaretakerBond(c, w, "chat", `The caretaker taught me the word ${word}.`);
  recordInnerEpisode(c, w, "learning", `The caretaker taught me “${word}”, meaning ${m}.`, 0.8, 0.75, "caretaker");
  colonyLog(w, `🎓 The caretaker taught ${c.name} “${word}” (${m}).`);
  c.bubble = `${word} (${m})!`;
  c.thought = false; c.bubbleTimer = 3;
  return word;
}
