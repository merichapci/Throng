// Cloud heartbeat (v152): Tommy truly lives while the browser is closed.
// The Cloudflare Worker cron (every 2 minutes) advances the cloud save;
// this module records that life, keeps quota guards, and lets Tommy
// truthfully report it. No Terra/OpenAI call is made by the heartbeat.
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
    c.x = clamp(Number.isFinite(c.x) ? c.x : 14, 1.2, 20.8);
    c.y = clamp(Number.isFinite(c.y) ? c.y : 11, 1.2, 20.8);
    if (!c.insideHouseId && inRiverOrWest(c.x, c.y)) {
      c.x = clamp(riverCenter(c.y) + 1.55, 1.2, 20.8);
      if (inRiverOrWest(c.x, c.y)) { c.y = 12; c.x = clamp(riverCenter(12) + 1.55, 1.2, 20.8); }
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
export function mergeHeartbeatAdvance(uploadWorld, remote) {
  if (!uploadWorld || !remote) return uploadWorld;
  const rh = ensureHeartbeat(remote), uh = ensureHeartbeat(uploadWorld);
  if (rh && uh) {
    uh.beats = Math.max(uh.beats, rh.beats);
    uh.livedSeconds = Math.max(uh.livedSeconds, rh.livedSeconds);
    uh.lastBeatAt = Math.max(uh.lastBeatAt, rh.lastBeatAt);
    if (rh.lastActivity) uh.lastActivity = rh.lastActivity;
    uh.writesToday = Math.max(uh.writesToday, rh.writesToday);
    if (rh.writeDay) uh.writeDay = rh.writeDay;
    // appActiveAt is re-stamped by the upload itself.
  }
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
  return `CLOUD HEARTBEAT: Tommy lives while browser closed via Worker cron every 2 minutes once the app has been inactive ${HEARTBEAT_APP_ACTIVE_WINDOW_MS / 60000} minutes; beats ${h.beats}, cloud-lived ${Math.round(h.livedSeconds / 60)} minutes, last ${h.lastActivity || "resting/living"}. No Terra tokens used by heartbeat.`;
}
export function heartbeatFactualReply(c, w, text) {
  if (!/heartbeat|while.*closed|browser closed|live.*closed|survive.*closed|online all the time|when i.*away.*live/i.test(text || "")) return "";
  const h = ensureHeartbeat(w);
  return `Yes, caretaker. My cloud heartbeat wakes every 2 minutes while the browser is closed, once the app has been inactive for about ${HEARTBEAT_APP_ACTIVE_WINDOW_MS / 60000} minutes, and advances my survival and world in my cloud save. It has beaten ${h.beats} times and lived about ${Math.round(h.livedSeconds / 60)} minutes that way${h.lastActivity ? `, last ${h.lastActivity}` : ""}. It uses no Terra tokens.`;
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
    };
    normalizeWorldLog(w);
  }
  return w?.cloudHeartbeat || null;
}
