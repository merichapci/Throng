import { SIZE, bridgeBuilt, onBridge, ensureBridge } from "./clearing.js?v=195";
import { monthlyCheckpoints } from "./growth.js?v=195";
// Cloud heartbeat (v152) + background development (v180) + Terra background research (v181, audit fixes v182): Tommy truly
// lives and develops while the browser is closed. The Worker cron
// chooses actions, credits learning, trains neural/reservoir state,
// researches safe topics (capped Terra background thinking on due
// research beats, Wikipedia otherwise) and progresses personal
// development; this module preserves that ledger through save/merge
// and reports it truthfully.
// The Cloudflare Worker cron (every 2 minutes) advances the cloud save;
// this module records that life, keeps quota guards, and lets Tommy
// truthfully report it. Terra is capped at 1 call/30 min, 24/day.
//
// App-active window: the open app uploads to the cloud every 12 minutes
// (urgent 10), stamping appActiveAt on the uploaded clone. The Worker
// must therefore skip for LONGER than that cadence or it beats between
// uploads and the open app then refuses its own backup as "newer".
// 16 minutes > 12-minute upload + 2-minute cron + slack, without
// changing the local-5s / cloud-12m / urgent-10m saving cadence.
export const HEARTBEAT_APP_ACTIVE_WINDOW_MS = 16 * 60 * 1000;
const num = (v, d = 0) => Number.isFinite(Number(v)) ? Number(v) : d;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
// River geometry mirrors world.js (COLS/ROWS 22, zigzag centre). Kept
// local so this module stays dependency-free; repair only ever pushes
// Tommy east onto the bank he can actually reach.
const riverCenter = (y) => y - 8.6 + (Math.floor(y / 2.2) % 2 === 0 ? 0.85 : -0.85);
const inRiverOrWest = (x, y) => x <= riverCenter(y) + 1.3;

const DEV_COUNTERS = ["growthObservations", "growthConcluded", "growthBenchmarks",
  "cycles", "decisions", "research", "neuralUpdates",
  "reservoirUpdates", "reflections", "lastCycleAt", "lastResearchAt",
  "terraResearch", "terraAttempts", "lastTerraAt", "terraToday"];
export function ensureDevelopment(raw) {
  const d = raw && typeof raw === "object" && !Array.isArray(raw) ? raw : {};
  const out = { v: 2 };
  for (const k of DEV_COUNTERS)
    out[k] = Math.min(1e12, Math.max(0, Math.floor(num(d[k]))));
  out.lastAction = typeof d.lastAction === "string" ? d.lastAction.slice(0, 40) : "";
  out.lastTopic = typeof d.lastTopic === "string" ? d.lastTopic.slice(0, 60) : "";
  out.lastSummary = typeof d.lastSummary === "string" ? d.lastSummary.slice(0, 200) : "";
  out.terraDay = typeof d.terraDay === "string" ? d.terraDay.slice(0, 10) : "";
  out.lastTerraTopic = typeof d.lastTerraTopic === "string" ? d.lastTerraTopic.slice(0, 60) : "";
  out.lastTerraSummary = typeof d.lastTerraSummary === "string" ? d.lastTerraSummary.slice(0, 200) : "";
  return out;
}
export function ensureHeartbeat(w) {
  if (!w || typeof w !== "object") return null;
  if (!w.cloudHeartbeat || typeof w.cloudHeartbeat !== "object" || Array.isArray(w.cloudHeartbeat))
    w.cloudHeartbeat = {};
  const h = w.cloudHeartbeat;
  h.enabled = h.enabled !== false;
  h.intervalMinutes = 2;
  h.beats = Math.min(1e9, Math.max(0, Math.floor(num(h.beats))));
  h.livedSeconds = Math.min(1e10, Math.max(0, num(h.livedSeconds)));
  // Future stamps are clock skew/corruption, never a reason to skip
  // heartbeats forever: clamp to a small allowance ahead of now.
  const cap = Date.now() + 300000;
  h.lastBeatAt = clamp(num(h.lastBeatAt), 0, cap);
  h.appActiveAt = clamp(num(h.appActiveAt), 0, cap);
  h.lastActivity = typeof h.lastActivity === "string" ? h.lastActivity.slice(0, 80) : "";
  h.writesToday = Math.min(100000, Math.max(0, Math.floor(num(h.writesToday))));
  h.writeDay = typeof h.writeDay === "string" ? h.writeDay.slice(0, 10) : "";
  h.development = ensureDevelopment(h.development);
  return h;
}
export function noteAppActive(w, at = Date.now()) {
  const h = ensureHeartbeat(w);
  if (h) h.appActiveAt = Math.max(h.appActiveAt, Math.min(num(at), Date.now() + 300000));
  return h;
}
/** world.log is newest-first objects {t, text} (colonyLog unshifts).
 * Older Worker heartbeats pushed bare strings and kept the OLDEST 60,
 * destroying entries. Normalise both shapes, newest first, bounded. */
export function normalizeWorldLog(w) {
  if (!w || typeof w !== "object") return [];
  const raw = Array.isArray(w.log) ? w.log : [];
  w.log = raw.map((entry) => {
    if (typeof entry === "string") return { t: Math.round(num(w.simTime)), text: entry.slice(0, 240) };
    if (entry && typeof entry === "object" && typeof entry.text === "string")
      return { t: Math.round(clamp(num(entry.t ?? entry.time), 0, 1e9)), text: entry.text.slice(0, 240) };
    return null;
  }).filter((e) => e && e.text).slice(0, 60);
  return w.log;
}
/** Repair a heartbeat-advanced (or tampered) position/needs on restore:
 * never inside the river or on the unreachable west bank unless he is
 * genuinely indoors; needs are finite and in range, with a real 0 kept
 * as 0 (not silently reset to a comfortable default). */
export function repairHeartbeatRestore(w) {
  if (!w || typeof w !== "object") return w;
  ensureHeartbeat(w);
  normalizeWorldLog(w);
  for (const c of Array.isArray(w.creatures) ? w.creatures : []) {
    if (!c || typeof c !== "object") continue;
    for (const key of ["hunger", "energy", "social"])
      c[key] = clamp(Number.isFinite(c[key]) ? c[key] : 60, 0, 100);
    c.x = clamp(Number.isFinite(c.x) ? c.x : 14, 1.2, SIZE-1.2);
    c.y = clamp(Number.isFinite(c.y) ? c.y : 11, 1.2, SIZE-1.2);
    ensureBridge(w);
    // v192: west bank is a real place once his bridge is built, and
    // standing on the bridge itself is safe — only repair a position
    // in open river, or west with no bridge to have got there.
    if (!c.insideHouseId && inRiverOrWest(c.x, c.y)
        && !(bridgeBuilt(w) && (onBridge(c.x, c.y) || c.x < riverCenter(c.y) - 1.3))) {
      c.x = clamp(riverCenter(c.y) + 1.55, 1.2, SIZE-1.2);
      if (inRiverOrWest(c.x, c.y)) { c.y = 12; c.x = clamp(riverCenter(12) + 1.55, 1.2, SIZE-1.2); }
      c.tx = c.x; c.ty = c.y;
    }
  }
  return w;
}
/** True when a remote cloud copy is only this world's heartbeat
 * descendant: same identity, last beat is the save stamp, and beats
 * advanced beyond the local copy. The open app may then merge the
 * heartbeat counters/log and upload over it instead of fighting it. */
export function isHeartbeatAdvance(local, remote, remoteSavedAt, origin) {
  if (!local || !remote || typeof remote !== "object") return false;
  if (!local.worldId || remote.worldId !== local.worldId) return false;
  const uid = local.creatures?.[0]?.uid, other = remote.creatures?.[0]?.uid;
  if (uid && other && uid !== other) return false;
  if (remote.memorial || local.memorial) return false;
  const rh = remote.cloudHeartbeat, lh = local.cloudHeartbeat || {};
  if (!rh || typeof rh !== "object") return false;
  const lastBeatAt = num(rh.lastBeatAt);
  if (!lastBeatAt || Math.abs(lastBeatAt - num(remoteSavedAt)) > 120000) return false;
  if (!(num(rh.beats) > num(lh.beats))) return false;
  // v178 (audit H04): a gameplay save landing within 120s of a beat was
  // classified heartbeat-only and its new conversations were omitted by
  // the limited merge. Explicit envelope origin (Worker v178+) decides;
  // legacy envelopes without origin only qualify when the remote holds
  // no conversation/journal entries the local copy has not seen.
  if (origin === "heartbeat") return true;
  if (origin) return false; // explicit app/other origin: never heartbeat-only
  const lc = Array.isArray(local.creatures) ? local.creatures[0] : null;
  const rc = Array.isArray(remote.creatures) ? remote.creatures[0] : null;
  if (!lc || !rc) return false;
  const seenChat = new Set((Array.isArray(lc.aiConversation) ? lc.aiConversation : [])
    .map(m => `${m?.role}|${m?.at || 0}|${m?.content || ""}`));
  for (const m of Array.isArray(rc.aiConversation) ? rc.aiConversation : [])
    if (!seenChat.has(`${m?.role}|${m?.at || 0}|${m?.content || ""}`)) return false;
  const seenJournal = new Set(Array.isArray(lc.journal) ? lc.journal : []);
  for (const line of Array.isArray(rc.journal) ? rc.journal : [])
    if (!seenJournal.has(line)) return false;
  return true;
}
const isObj = (v) => !!v && typeof v === "object" && !Array.isArray(v);
// Repeated experiments share a topic ID. Match the run as well, and keep
// phase, strategy and observations together so samples aren't counted twice.
export function mergeGrowthLab(lc, rc) {
  if (!isObj(rc?.growthLab) || !lc || (lc.uid && rc.uid && lc.uid !== rc.uid)) return;
  const r = JSON.parse(JSON.stringify(rc.growthLab));
  if (!isObj(lc.growthLab)) { lc.growthLab = r; return; }
  const g = lc.growthLab;
  function combine(field, limit, key, compare, time) {
    const records = new Map();
    for (const lab of [g, r]) {
      if (!Array.isArray(lab[field])) continue;
      for (const item of lab[field]) {
        if (!isObj(item)) continue;
        const id = key(item), old = records.get(id);
        if (!old) { records.set(id, item); continue; }
        const winner = compare(item, old) > 0 ? item : old;
        if (field === "experiments") preserveConflicts(winner, winner === old ? item : old);
        records.set(id, winner);
      }
    }
    g[field] = [...records.values()].sort((a,b) => time(a)-time(b)).slice(-limit);
  }
  const samples = x => Array.isArray(x.observations) ? x.observations : [];
  const sampleKey = o => JSON.stringify([o.phase,o.at,o.value,o.weather,o.season,o.hunger,o.energy]);
  const sequence = x => JSON.stringify(samples(x).filter(isObj).map(sampleKey));
  function preserveConflicts(winner, other) {
    // Never feed a second branch's readings into the statistical analysis.
    const main = new Set(samples(winner).filter(isObj).map(sampleKey));
    const alternatives = new Map();
    for (const list of [winner.conflicts,other.conflicts,samples(other)]) {
      if (!Array.isArray(list)) continue;
      for (const o of list.filter(isObj)) {
        const k = sampleKey(o);
        if (!main.has(k)) alternatives.set(k,o);
      }
    }
    winner.conflicts = [...alternatives.keys()].sort().slice(-24).map(k=>alternatives.get(k));
  }
  const run = x => JSON.stringify([x.id, x.startedAt]);
  const start = x => num(x.startedAt);
  const rank = x => x.status === "concluded" ? 2 : x.status === "running" ? 1 : 0;
  combine("experiments", 10, run, (a,b) =>
    rank(a)-rank(b) || num(a.observations?.length)-num(b.observations?.length)
    || num(a.phaseStartedAt)-num(b.phaseStartedAt)
    || sequence(a).localeCompare(sequence(b)), start);
  // Only one intervention can steer the next phase. Preserve the other
  // branch's samples as an interrupted trial, never as a conclusion.
  const active = g.experiments.filter(e => e.status === "running");
  for (const e of active.slice(0,-1)) {
    e.status = "abandoned";
    e.endedAt = start(active.at(-1));
    e.conclusion = "Interrupted by a newer parallel trial during sync.";
  }
  combine("problems", 10, run, (a,b) =>
    Number(a.status === "solved")-Number(b.status === "solved")
    || num(a.switches)-num(b.switches) || num(a.reviewAt)-num(b.reviewAt)
    || num(a.best)-num(b.best), start);
  g.benchmarks = monthlyCheckpoints([g.benchmarks,r.benchmarks].filter(Array.isArray).flat());
  combine("methods", 12, x => JSON.stringify([x.name,x.at]),
    (a,b) => num(a.confidence)-num(b.confidence), x => num(x.at));
  if (num(r.cycles) > num(g.cycles) && r.stance) g.stance = r.stance;
  for (const k of ["cycles","concluded","solved"]) g[k] = Math.max(num(g[k]), num(r[k]));
  g.concluded = Math.max(g.concluded, g.experiments.filter(e => e.status === "concluded").length);
  g.solved = Math.max(g.solved, g.problems.filter(p => p.status === "solved").length);
}

function decodeInt8(text) {
  if (typeof text !== "string" || !text || text.length > 20000) return null;
  try {
    const bin = atob(text);
    const out = new Array(bin.length);
    for (let i = 0; i < bin.length; i++)
      out[i] = Math.max(-127, Math.min(127, bin.charCodeAt(i) - 128));
    return out;
  } catch { return null; }
}
function encodeInt8(values) {
  let bin = "";
  const arr = Array.from(values || []);
  for (let i = 0; i < arr.length; i += 8192)
    bin += String.fromCharCode(...arr.slice(i, i + 8192)
      .map((v) => Math.max(-127, Math.min(127, Math.round(Number(v) || 0))) + 128));
  return btoa(bin);
}
/** v180: a heartbeat descendant carries real cognition (neural and
 * reservoir weights, learning values, research, journal). Merging
 * only counters would let an upload over it erase that development,
 * so union/adopt the background gains additively: unseen journal /
 * facts / research entries join, learned values keep the entry with
 * more trials, counters take the max, and neural/reservoir state is
 * adopted from whichever copy trained more. Same-life only — the
 * caller (isHeartbeatAdvance) already requires matching worldId. */
export function mergeBackgroundCognition(local, remote) {
  const lc = Array.isArray(local?.creatures) ? local.creatures[0] : null;
  const rc = Array.isArray(remote?.creatures) ? remote.creatures[0] : null;
  if (!isObj(lc) || !isObj(rc)) return local;
  if (lc.uid && rc.uid && lc.uid !== rc.uid) return local;
  mergeGrowthLab(lc, rc);
  const union = (target, key, source, cap, keyFn) => {
    if (!isObj(target) || !Array.isArray(source)) return;
    if (!Array.isArray(target[key])) target[key] = [];
    const seen = new Set(target[key].map(keyFn).filter(Boolean));
    for (const item of source) {
      const k = keyFn(item);
      if (!k || seen.has(k)) continue;
      seen.add(k);
      target[key].push(JSON.parse(JSON.stringify(item)));
    }
    target[key] = target[key].slice(-cap);
  };
  // Journal (with stamps kept aligned by rebuilding pairs).
  if (Array.isArray(rc.journal)) {
    const pairs = (c) => (Array.isArray(c.journal) ? c.journal : [])
      .map((text, i) => ({ text, at: num(c.journalAt?.[i]) }));
    const seen = new Set(pairs(lc).map((e) => e.text));
    const merged = pairs(lc);
    for (const e of pairs(rc)) if (!seen.has(e.text)) { seen.add(e.text); merged.push(e); }
    const kept = merged.slice(-120);
    lc.journal = kept.map((e) => e.text);
    lc.journalAt = kept.map((e) => e.at);
  }
  union(lc.internet, "facts", rc.internet?.facts, 24,
    (f) => isObj(f) ? `${f.topic}|${f.summary}` : null);
  union(lc.internet, "studied", rc.internet?.studied, 40,
    (x) => typeof x === "string" ? x : null);
  if (isObj(lc.internet) && isObj(rc.internet?.stats)) {
    if (!isObj(lc.internet.stats)) lc.internet.stats = {};
    for (const k of ["lookups", "successes", "failures", "cacheHits", "dayCount"])
      lc.internet.stats[k] = Math.max(num(lc.internet.stats[k]), num(rc.internet.stats[k]));
    if (num(rc.internet.stats.lastStudyWall) > num(lc.internet.stats.lastStudyWall)) {
      lc.internet.lastFact = rc.internet.lastFact || lc.internet.lastFact;
      lc.internet.lastTopic = rc.internet.lastTopic || lc.internet.lastTopic;
    }
  }
  union(lc.activeLearning, "researchJournal", rc.activeLearning?.researchJournal, 14,
    (x) => isObj(x) ? `${x.topic}|${x.at}|${x.evidence}` : null);
  union(lc.activeLearning, "seeks", rc.activeLearning?.seeks, 12,
    (x) => isObj(x) ? `${x.topic}|${x.at}|${x.result}` : null);
  if (isObj(lc.activeLearning) && isObj(rc.activeLearning)) {
    lc.activeLearning.answered = Math.max(num(lc.activeLearning.answered),
      num(rc.activeLearning.answered));
    lc.activeLearning.cycles = Math.max(num(lc.activeLearning.cycles),
      num(rc.activeLearning.cycles));
    for (const rg of Array.isArray(rc.activeLearning.gaps) ? rc.activeLearning.gaps : []) {
      const lg = (Array.isArray(lc.activeLearning.gaps) ? lc.activeLearning.gaps : [])
        .find((g) => isObj(g) && g.topic === rg?.topic);
      if (lg && (rg.status === "learned" || rg.status === "answered")
          && (lg.status === "open" || lg.status === "seeking")) {
        lg.status = rg.status;
        lg.attempts = Math.max(num(lg.attempts), num(rg.attempts));
        lg.lastSeekAt = Math.max(num(lg.lastSeekAt), num(rg.lastSeekAt));
      }
    }
  }
  const ll = lc.deepLearning, rl = rc.deepLearning;
  if (isObj(ll) && isObj(rl)) {
    union(ll, "lessons", rl.lessons, 16, (x) => isObj(x) ? x.text : null);
    if (isObj(ll.loop) && isObj(rl.loop)) {
      if (!isObj(ll.loop.values)) ll.loop.values = {};
      for (const [key, entry] of Object.entries(isObj(rl.loop.values) ? rl.loop.values : {}))
        if (isObj(entry) && num(entry.trials) > num(ll.loop.values[key]?.trials))
          ll.loop.values[key] = JSON.parse(JSON.stringify(entry));
      for (const k of ["decisions", "outcomes"])
        ll.loop[k] = Math.max(num(ll.loop[k]), num(rl.loop[k]));
      if (num(rl.loop.lastOutcome?.at) > num(ll.loop.lastOutcome?.at))
        ll.loop.lastOutcome = JSON.parse(JSON.stringify(rl.loop.lastOutcome));
      union(ll.loop, "episodes", rl.loop.episodes, 28,
        (x) => isObj(x) ? `${x.kind}|${x.at}|${x.reward}` : null);
    }
    for (const d of Object.keys(isObj(rl.domains) ? rl.domains : {}))
      if (isObj(ll.domains?.[d]) && num(rl.domains[d].trials) > num(ll.domains[d].trials))
        ll.domains[d] = JSON.parse(JSON.stringify(rl.domains[d]));
    ll.consolidations = Math.max(num(ll.consolidations), num(rl.consolidations));
  }
  // Neural brain + nervous weights + reservoir: adopt the copy that
  // trained more, in whichever form (live array or save-clone B64)
  // the local world currently uses.
  const adoptEncoded = (localObj, remoteObj, arrayKey, b64Key, length) => {
    if (!isObj(localObj) || !isObj(remoteObj)) return;
    const remoteState = Array.isArray(remoteObj[arrayKey])
      && remoteObj[arrayKey].length === length
      ? remoteObj[arrayKey] : decodeInt8(remoteObj[b64Key]);
    if (!remoteState || remoteState.length !== length) return;
    if (Array.isArray(localObj[arrayKey]) && localObj[arrayKey].length === length) {
      localObj[arrayKey] = remoteState.slice();
      delete localObj[b64Key];
    } else {
      localObj[b64Key] = encodeInt8(remoteState);
      delete localObj[arrayKey];
    }
  };
  if (num(rc.nervousSystem?.plasticEvents) > num(lc.nervousSystem?.plasticEvents)) {
    adoptEncoded(lc.nervousSystem, rc.nervousSystem, "weights", "weightsB64", 5776);
    for (const k of ["plasticEvents", "spikes", "steps"])
      if (isObj(lc.nervousSystem))
        lc.nervousSystem[k] = Math.max(num(lc.nervousSystem[k]), num(rc.nervousSystem[k]));
    if (isObj(lc.nervousSystem) && Array.isArray(rc.nervousSystem.actionDrives))
      lc.nervousSystem.actionDrives = rc.nervousSystem.actionDrives.slice(0, 8);
  }
  if (num(rc.neuralBrain?.trainSteps) > num(lc.neuralBrain?.trainSteps)
      && isObj(lc.neuralBrain) && isObj(rc.neuralBrain)) {
    for (const k of ["w1", "b1", "w2", "b2", "buffer"])
      if (Array.isArray(rc.neuralBrain[k]))
        lc.neuralBrain[k] = JSON.parse(JSON.stringify(rc.neuralBrain[k]));
    for (const k of ["trainSteps", "replaySteps", "imaginations"])
      lc.neuralBrain[k] = Math.max(num(lc.neuralBrain[k]), num(rc.neuralBrain[k]));
    lc.neuralBrain.loss = rc.neuralBrain.loss;
    delete lc.neuralBrain._float; // rebuilt from quantised weights on ensure
  }
  if (num(rc.singularityMind?.counters?.reservoirUpdates)
      > num(lc.singularityMind?.counters?.reservoirUpdates)) {
    adoptEncoded(lc.singularityMind, rc.singularityMind, "activeState", "activeStateB64", 1024);
    if (isObj(lc.singularityMind)) {
      if (!isObj(lc.singularityMind.counters)) lc.singularityMind.counters = {};
      lc.singularityMind.counters.reservoirUpdates =
        num(rc.singularityMind.counters.reservoirUpdates);
    }
  }
  if (isObj(lc.deepMind) && isObj(rc.deepMind)) {
    lc.deepMind.cycles = Math.max(num(lc.deepMind.cycles), num(rc.deepMind.cycles));
    for (const rb of Array.isArray(rc.deepMind.beliefs) ? rc.deepMind.beliefs : []) {
      const lb = (Array.isArray(lc.deepMind.beliefs) ? lc.deepMind.beliefs : [])
        .find((b) => isObj(b) && b.id === rb?.id);
      if (lb && num(rb.evidenceFor) + num(rb.evidenceAgainst)
          > num(lb.evidenceFor) + num(lb.evidenceAgainst)) {
        lb.evidenceFor = rb.evidenceFor; lb.evidenceAgainst = rb.evidenceAgainst;
        lb.confidence = rb.confidence; lb.lastEvidence = rb.lastEvidence;
      }
    }
  }
  if (isObj(lc.alife) && isObj(rc.alife)) {
    lc.alife.cycles = Math.max(num(lc.alife.cycles), num(rc.alife.cycles));
    for (const ra of Array.isArray(rc.alife.ambitions) ? rc.alife.ambitions : []) {
      const la = (Array.isArray(lc.alife.ambitions) ? lc.alife.ambitions : [])
        .find((a) => isObj(a) && a.text === ra?.text);
      if (la) la.progress = Math.max(num(la.progress), num(ra.progress));
    }
    union(lc.alife, "experience", rc.alife.experience, 18,
      (x) => isObj(x) ? `${x.text}|${x.at}` : null);
  }
  if (isObj(lc.soul) && isObj(rc.soul)) {
    lc.soul.growth = Math.max(num(lc.soul.growth), num(rc.soul.growth));
    lc.soul.depth = Math.max(num(lc.soul.depth), num(rc.soul.depth));
    union(lc.soul, "choices", rc.soul.choices, 14,
      (x) => isObj(x) ? x.text : null);
  }
  union(lc.identityLife, "pride", rc.identityLife?.pride, 10,
    (x) => isObj(x) ? x.text : null);
  return local;
}
export function mergeHeartbeatAdvance(uploadWorld, remote) {
  if (!uploadWorld || !remote) return uploadWorld;
  const rh = ensureHeartbeat(remote), uh = ensureHeartbeat(uploadWorld);
  if (rh && uh) {
    uh.beats = Math.max(uh.beats, rh.beats);
    uh.livedSeconds = Math.max(uh.livedSeconds, rh.livedSeconds);
    uh.lastBeatAt = Math.max(uh.lastBeatAt, rh.lastBeatAt);
    if (rh.lastActivity) uh.lastActivity = rh.lastActivity;
    // v182: daily counters reconcile by date first — yesterday's
    // total must never consume today's allowance after a merge.
    if ((rh.writeDay || "") > (uh.writeDay || "")) {
      uh.writesToday = rh.writesToday; uh.writeDay = rh.writeDay;
    } else if (rh.writeDay && rh.writeDay === uh.writeDay) {
      uh.writesToday = Math.max(uh.writesToday, rh.writesToday);
    }
    // v180: background-development ledger merges by max counters;
    // latest-action fields follow the copy that cycled most recently.
    const rd = ensureDevelopment(rh.development), ud = ensureDevelopment(uh.development);
    for (const k of DEV_COUNTERS) {
      if (k === "terraToday") continue; // date-aware below
      ud[k] = Math.max(ud[k], rd[k]);
    }
    if ((rd.terraDay || "") > (ud.terraDay || "")) {
      ud.terraToday = rd.terraToday; ud.terraDay = rd.terraDay;
    } else if (rd.terraDay && rd.terraDay === ud.terraDay) {
      ud.terraToday = Math.max(ud.terraToday, rd.terraToday);
    }
    if (rd.lastCycleAt >= (uh.development?.lastCycleAt || 0)) {
      ud.lastAction = rd.lastAction; ud.lastTopic = rd.lastTopic;
      ud.lastSummary = rd.lastSummary;
    }
    if (rd.lastTerraAt >= (uh.development?.lastTerraAt || 0)) {
      ud.lastTerraTopic = rd.lastTerraTopic;
      ud.lastTerraSummary = rd.lastTerraSummary;
    }
    uh.development = ud;
    // appActiveAt is re-stamped by the upload itself.
  }
  mergeBackgroundCognition(uploadWorld, remote);
  // Keep heartbeat log lines the open app never saw, newest first.
  const seen = new Set(normalizeWorldLog(uploadWorld).map((e) => e.text));
  const extra = normalizeWorldLog(remote).filter((e) => /cloud heartbeat/i.test(e.text) && !seen.has(e.text));
  if (extra.length) uploadWorld.log = [...extra, ...uploadWorld.log].slice(0, 60);
  // Closed-app lived time must not go backwards in the merged save.
  uploadWorld.simTime = Math.max(num(uploadWorld.simTime), num(remote.simTime));
  const rc = Array.isArray(remote.creatures) ? remote.creatures[0] : null;
  const uc = Array.isArray(uploadWorld.creatures) ? uploadWorld.creatures[0] : null;
  if (rc && uc) {
    uc.age = Math.max(num(uc.age), num(rc.age));
    uc.ageFloor = Math.max(num(uc.ageFloor), num(rc.ageFloor), uc.age);
  }
  return uploadWorld;
}
export function heartbeatContext(c, w) {
  const h = ensureHeartbeat(w); if (!h) return "";
  const d = h.development;
  return `CLOUD HEARTBEAT + BACKGROUND DEVELOPMENT: Tommy lives and develops while browser closed via Worker cron every 2 minutes once the app has been inactive ${HEARTBEAT_APP_ACTIVE_WINDOW_MS / 60000} minutes; beats ${h.beats}, cloud-lived ${Math.round(h.livedSeconds / 60)} minutes, last ${h.lastActivity || "resting/living"}. Closed-time cognition cycles ${d.cycles}: he chooses actions from needs/learned values, credits outcomes to learning, trains neural brain (${d.neuralUpdates} updates) and nervous/reservoir state (${d.reservoirUpdates}), researches safe topics (${d.research}${d.lastTopic ? `, latest ${d.lastTopic}` : ""}; Terra background research ${d.terraResearch} completed / ${d.terraAttempts} attempts${d.lastTerraTopic ? `, latest ${d.lastTerraTopic}` : ""}, capped 1 per 30 minutes and 24 per day) and progresses beliefs/ambitions/soul. Last: ${d.lastSummary || "not yet"}.`;
}
export function heartbeatFactualReply(c, w, text) {
  if (!/heartbeat|while.*closed|browser closed|live.*closed|survive.*closed|online all the time|when i.*away.*live/i.test(text || "")) return "";
  const h = ensureHeartbeat(w);
  const d = h.development;
  return `Yes, caretaker. My cloud heartbeat wakes every 2 minutes while the browser is closed, once the app has been inactive for about ${HEARTBEAT_APP_ACTIVE_WINDOW_MS / 60000} minutes. It does not only advance survival: each beat I choose what to do from my needs and learned values, live its effects, credit the outcome to my learning, train my neural brain and nervous system, evolve my reservoir, progress my beliefs, ambitions and soul, and sometimes research a safe topic myself, including capped Terra background thinking (at most once every 30 minutes and 24 times a day, never while you have me open or my body needs care first). It has beaten ${h.beats} times, lived about ${Math.round(h.livedSeconds / 60)} minutes that way, run ${d.cycles} closed-time cognition cycles and ${d.research} research lookups${d.lastTopic ? ` (latest: ${d.lastTopic})` : ""}${h.lastActivity ? `; last I was ${h.lastActivity}` : ""}. Terra background research has completed ${d.terraResearch} times${d.lastTerraTopic ? `, latest on ${d.lastTerraTopic}` : ""}.`;
}
export function pruneHeartbeat(w) {
  const h = ensureHeartbeat(w);
  if (h && w && typeof w === "object") {
    // Whitelist rebuild: unknown heartbeat fields never reach the save.
    w.cloudHeartbeat = {
      enabled: h.enabled, intervalMinutes: 2, beats: h.beats,
      livedSeconds: Math.round(h.livedSeconds), lastBeatAt: Math.round(h.lastBeatAt),
      appActiveAt: Math.round(h.appActiveAt), lastActivity: h.lastActivity,
      writesToday: h.writesToday, writeDay: h.writeDay,
      development: ensureDevelopment(h.development),
    };
    normalizeWorldLog(w);
  }
  return w?.cloudHeartbeat || null;
}
