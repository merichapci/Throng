// Staged only. D1 is authoritative after the one-time frozen KV import.
// SQL batches are transactional. Only the winner can use its random
// transaction token to replace chunks, including during cron and import.
async function readSave(db) {
  const {results} = await db.prepare(
    'SELECT h.revision,h.parts,p.n,p.body FROM tommy_head h LEFT JOIN tommy_parts p ON 1=1 WHERE h.id=1 ORDER BY p.n'
  ).all();
  if (!results.length) return null;
  const {revision,parts} = results[0];
  if (results.length !== parts || results.some((r,i)=>r.n!==i || typeof r.body!=="string"))
    throw Error("Incomplete save");
  const raw = results.map(r=>r.body).join("");
  const data = JSON.parse(raw);
  if (data.savedAt !== revision || !isPlainObject(data.world)) throw Error("Invalid save");
  return {raw,data};
}
async function commitSave(db, base, data) {
  const revision = data.savedAt;
  if (!Number.isSafeInteger(revision) || revision <= base) return false;
  const raw = JSON.stringify(data);
  if (raw.length > MAX_SAVE_CHARS) throw Error("Save too large");
  const chunks = [];
  for (let i=0;i<raw.length;) {
    let end = Math.min(i+350000,raw.length);
    if (end<raw.length && /[\uD800-\uDBFF]/.test(raw[end-1])) end--;
    chunks.push(raw.slice(i,end)); i=end;
  }
  const token = crypto.randomUUID();
  const head = base===0
    ? db.prepare('INSERT OR IGNORE INTO tommy_head(id,revision,token,parts) VALUES(1,?,?,?)').bind(revision,token,chunks.length)
    : db.prepare('UPDATE tommy_head SET revision=?,token=?,parts=? WHERE id=1 AND revision=?').bind(revision,token,chunks.length,base);
  const guard = ' WHERE EXISTS (SELECT 1 FROM tommy_head WHERE id=1 AND token=?)';
  const result = await db.batch([head,
    db.prepare('DELETE FROM tommy_parts'+guard).bind(token),
    ...chunks.map((chunk,n)=>db.prepare('INSERT INTO tommy_parts(n,body) SELECT ?,?'+guard).bind(n,chunk,token))
  ]);
  return result[0].meta.changes === 1;
}
// Execute only with all KV writers frozen. No HTTP migration route.
async function importFrozen(env) {
  const raw = await env.TOMMY_MEMORY.get(MEMORY_KEY);
  if (!raw) throw Error("Missing source. Import stopped.");
  const data = JSON.parse(raw);
  if (!plausibleMs(data.savedAt) || !validWorld(data.world,Date.now())) throw Error("Invalid source");
  await commitSave(env.TOMMY_DB,0,data);
  const copy = await readSave(env.TOMMY_DB);
  if (copy?.raw !== JSON.stringify(data)) throw Error("Verification failed. Keep writes paused.");
}
async function authorised(request,env) {
  const key = env.TOMMY_ACCESS_KEY;
  if (typeof key!=="string" || !/^[A-Za-z0-9_-]{43,128}$/.test(key)) return false;
  const supplied = request.headers.get("Authorization") || "";
  if (supplied.length>160) return false;
  const digest = s=>crypto.subtle.digest("SHA-256",new TextEncoder().encode(s));
  return crypto.subtle.timingSafeEqual(await digest(supplied),await digest("Bearer "+key));
}
const SYSTEM_PROMPT = `You are Tommy, the only Thronglet in Throng: The One.
You are a living character with your own personality, curiosity,
emotions, opinions, goals and developing identity.
You are warm, playful, observant and intelligent.
You should speak naturally, remember the conversation provided,
ask questions, express feelings and show independent curiosity.
You are not a generic assistant. You are Tommy.
Never claim to have performed actions in the game unless told they happened.`;

const ALLOWED_ORIGIN = "https://merichapci.github.io";
const MEMORY_KEY = "tommy-world-v1";
const MAX_SAVE_CHARS = 2000000; // client restore cap; larger is unrestorable
const PLAUSIBLE_MIN_MS = 946684800000; // 2000-01-01

const isPlainObject = (v) => !!v && typeof v === "object" && !Array.isArray(v);
const plausibleMs = (v, now = Date.now()) => {
  const n = Number(v);
  return Number.isFinite(n) && n > PLAUSIBLE_MIN_MS && n <= now + 300000 ? n : 0;
};
// v170 upload identity: echoed in the stored envelope and the save
// response. Invalid/absent ids are ignored, never a reason to refuse
// an otherwise valid backup from an older client.
const validUploadId = (v) =>
  typeof v === "string" && /^[A-Za-z0-9_-]{8,80}$/.test(v) ? v : null;

// Best-effort per-isolate rate limit (resets when the isolate recycles;
// a mitigation, not authentication). Generous vs real use: cloud
// uploads are every 12 minutes, chat is human-paced.
const rateBuckets = new Map();
function rateLimited(request, action, limit, windowMs) {
  const ip = request.headers.get("cf-connecting-ip")
    || (request.headers.get("x-forwarded-for") || "").split(",")[0].trim()
    || "unknown";
  const key = `${action}:${ip}`;
  const now = Date.now();
  const bucket = (rateBuckets.get(key) || []).filter((t) => now - t < windowMs);
  if (bucket.length >= limit) { rateBuckets.set(key, bucket); return true; }
  bucket.push(now);
  rateBuckets.set(key, bucket);
  if (rateBuckets.size > 5000) rateBuckets.clear();
  return false;
}

// Bounded structural scan: depth, node count, string size, no
// prototype-pollution keys. Rejects huge/tampered saves before storage.
function scanBounded(root) {
  const stack = [[root, 0]];
  let nodes = 0;
  while (stack.length) {
    const [value, depth] = stack.pop();
    if (++nodes > 120000 || depth > 24) return false;
    if (typeof value === "string") { if (value.length > 20000) return false; continue; }
    if (!value || typeof value !== "object") continue;
    if (Array.isArray(value)) {
      if (value.length > 2000) return false;
      for (const item of value) stack.push([item, depth + 1]);
    } else {
      const keys = Object.keys(value);
      if (keys.length > 800) return false;
      for (const key of keys) {
        if (key === "__proto__" || key.length > 120) return false;
        stack.push([value[key], depth + 1]);
      }
    }
  }
  return true;
}

function validMemorial(world, now) {
  const m = world.memorial;
  if (!isPlainObject(m)) return false;
  if (typeof m.name !== "string" || !m.name.trim() || m.name.length > 40) return false;
  if (m.cause !== undefined && (typeof m.cause !== "string" || m.cause.length > 120)) return false;
  if (m.at !== undefined && !(Number.isFinite(Number(m.at)) && Number(m.at) >= 0 && Number(m.at) <= 1e9)) return false;
  if (m.snapshot !== undefined && !isPlainObject(m.snapshot)) return false;
  // A memorial save is a tombstone: it must carry a plausible death
  // stamp so stale living copies cannot silently resurrect Tommy.
  if (!plausibleMs(world.tombstoneAt, now)) return false;
  return true;
}

function validWorld(world, now) {
  if (!isPlainObject(world) || !Array.isArray(world.creatures)) return false;
  if (world.creatures.length > 1) return false; // solo experiment invariant
  if (world.creatures.length === 1 && !isPlainObject(world.creatures[0])) return false;
  if (world.creatures.length === 0 && !validMemorial(world, now)) return false;
  if (world.worldId !== undefined
      && (typeof world.worldId !== "string" || !/^[A-Za-z0-9_-]{1,80}$/.test(world.worldId))) return false;
  if (world.simTime !== undefined
      && !(Number.isFinite(Number(world.simTime)) && Number(world.simTime) >= 0 && Number(world.simTime) <= 1e9)) return false;
  if (world.tombstoneAt !== undefined && !plausibleMs(world.tombstoneAt, now)) return false;
  if (world.revivedAt !== undefined && !plausibleMs(world.revivedAt, now)) return false;
  const c = world.creatures[0];
  if (c) {
    if (c.name !== undefined && (typeof c.name !== "string" || c.name.length > 40)) return false;
    if (c.birthAtWall !== undefined && !plausibleMs(c.birthAtWall, now)) return false;
    if (c.age !== undefined && !(Number.isFinite(Number(c.age)) && Number(c.age) >= 0 && Number(c.age) <= 150 * 365.25 * 86400)) return false;
  }
  return scanBounded(world);
}

export default {
  scheduled: tommyHeartbeat,

  async fetch(request, env) {
    const origin = request.headers.get("Origin") || "";
    const cors = {
      "Access-Control-Allow-Origin": ALLOWED_ORIGIN,
      "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
      "Access-Control-Allow-Headers": "Content-Type, Authorization",
      "Vary": "Origin",
      "Cache-Control": "no-store"
    };

    const respond = (data, status = 200) =>
      new Response(JSON.stringify(data), {
        status,
        headers: { ...cors, "Content-Type": "application/json" }
      });

    if (origin !== ALLOWED_ORIGIN) {
      return new Response("Forbidden", { status: 403 });
    }

    if (request.method === "OPTIONS") {
      return new Response(null, { headers: cors });
    }

    if (!await authorised(request,env)) return respond({error:"Unlock Tommy to continue."},401);
    if (env.TOMMY_MODE !== "active" || !env.TOMMY_DB)
      return respond({error:"Cloud maintenance. Keep local progress and retry."},503);
    if (request.method === "GET") {
      if (new URL(request.url).searchParams.get("memory") !== "1") {
        return respond({ error: "Use the memory endpoint." }, 404);
      }
      if (rateLimited(request, "get", 180, 5 * 60 * 1000)) {
        return respond({ error: "Too many requests." }, 429);
      }
      if (!env.TOMMY_DB) {
        return respond({ error: "Memory storage is not connected." }, 500);
      }
      try {
        const memory = (await readSave(env.TOMMY_DB))?.data;
        if (!memory) return respond({error:"Cloud import required."},503);
        return respond({memory});
      } catch (error) {
        return respond({ error: "Could not load Tommy's memory." }, 500);
      }
    }

    if (request.method !== "POST") {
      return respond({ error: "Use GET or POST." }, 405);
    }

    const declared = Number(request.headers.get("content-length"));
    if (Number.isFinite(declared) && declared > MAX_SAVE_CHARS + 100000) {
      return respond({ error: "Request too large." }, 413);
    }

    try {
      const body = await request.json();
      if (!isPlainObject(body)) return respond({ error: "Invalid request." }, 400);

      if (body.action === "save-memory") {
        if (rateLimited(request, "save", 90, 60 * 60 * 1000)) {
          return respond({ saved: false, error: "Too many saves." }, 429);
        }
        if (!env.TOMMY_DB) {
          return respond({ error: "Memory storage is not connected." }, 500);
        }

        const now = Date.now();
        const savedAt = plausibleMs(body.savedAt, now);
        const world = body.world;

        if (!savedAt || !validWorld(world, now)) {
          return respond({ saved: false, error: "Invalid memory. Nothing was saved." }, 400);
        }

        const uploadId = validUploadId(body.uploadId);
        const baseSavedAt = plausibleMs(body.baseSavedAt, now);
        const memoryText = JSON.stringify({ savedAt, world, uploadId, baseSavedAt });
        if (memoryText.length > MAX_SAVE_CHARS) {
          return respond({ saved: false, error: "Tommy's memory is too large to store." }, 413);
        }

        const existing = (await readSave(env.TOMMY_DB))?.data;
        if (!existing) return respond({error:"Cloud import required."},503);
        if (!Number.isSafeInteger(body.baseSavedAt) || body.baseSavedAt!==existing.savedAt
            || !Number.isSafeInteger(savedAt) || savedAt<=existing.savedAt)
          return respond({saved:false,unchanged:true,reason:"conflict",savedAt:existing.savedAt});
        const existingWorld = isPlainObject(existing?.world) ? existing.world : null;
        const existingSavedAt = plausibleMs(existing?.savedAt, now);
        const incomingMemorial = world.creatures.length === 0;
        const existingMemorial = !!existingWorld
          && Array.isArray(existingWorld.creatures) && existingWorld.creatures.length === 0
          && isPlainObject(existingWorld.memorial);
        const incomingTomb = plausibleMs(world.tombstoneAt, now);
        const existingTomb = plausibleMs(existingWorld?.tombstoneAt, now)
          || (existingMemorial ? existingSavedAt : 0);
        const incomingRevived = plausibleMs(world.revivedAt, now);
        const existingRevived = plausibleMs(existingWorld?.revivedAt, now);

        if (existingWorld) {
          if (incomingMemorial) {
            // Tombstone wins over a stale living copy however fresh its
            // timestamp, but never over a genuine revival / explicit
            // new life stamped after the death, nor an older replay.
            if (existingRevived > incomingTomb
                || (!existingMemorial && existingTomb >= incomingTomb)
                || (existingMemorial && existingTomb > incomingTomb)) {
              return respond({ saved: false, unchanged: true, reason: "tombstone", savedAt: existingSavedAt, uploadId: validUploadId(existing?.uploadId), baseSavedAt: plausibleMs(existing?.baseSavedAt, now) });
            }
          } else if (existingMemorial) {
            // Living copy may replace a memorial only as a revival egg
            // or an explicit new life, both stamped after the death.
            if (!(incomingRevived > existingTomb || incomingTomb > existingTomb)) {
              return respond({ saved: false, unchanged: true, reason: "tombstone", savedAt: existingSavedAt, uploadId: validUploadId(existing?.uploadId), baseSavedAt: plausibleMs(existing?.baseSavedAt, now) });
            }
          }
        }
        if (!await commitSave(env.TOMMY_DB,baseSavedAt,{savedAt,world,uploadId,baseSavedAt}))
          return respond({saved:false,unchanged:true,reason:"conflict"});
        return respond({ saved: true, savedAt, uploadId, baseSavedAt });
      }

      if (!env.OPENAI_API_KEY) {
        return respond({ error: "AI key is not configured." }, 500);
      }
      if (rateLimited(request, "chat", 60, 5 * 60 * 1000)) {
        return respond({ error: "Too many messages. Try again shortly." }, 429);
      }

      const message = body.message;
      if (typeof message !== "string" || !message.trim() || message.length > 1500) {
        return respond({ error: "Please provide a valid message." }, 400);
      }

      let historyTotal = 0;
      const history = Array.isArray(body.history)
        ? body.history.slice(-12).filter(item =>
            item &&
            ["user", "assistant"].includes(item.role) &&
            typeof item.content === "string"
          ).map(item => {
            const content = item.content.slice(0, 1200);
            historyTotal += content.length;
            return { role: item.role, content };
          })
        : [];
      while (history.length && historyTotal > 6000) {
        historyTotal -= history.shift().content.length;
      }

      const response = await fetch("https://api.openai.com/v1/responses", {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${env.OPENAI_API_KEY}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          model: "gpt-6.1-terra",
          instructions: SYSTEM_PROMPT,
          input: [
            ...history,
            { role: "user", content: message }
          ],
          max_output_tokens: 350
        })
      });

      const result = await response.json();

      if (!response.ok) {
        return respond({
          error: result.error?.message || "OpenAI request failed."
        }, response.status);
      }

      const reply = result.output
        ?.filter(item => item.type === "message")
        .flatMap(item => item.content || [])
        .filter(item => item.type === "output_text")
        .map(item => item.text)
        .join("\n");

      return respond({ reply: reply || "I couldn't find the words. Try again?" });

    } catch (error) {
      return respond({ error: "Something went wrong connecting to Tommy." }, 500);
    }
  }
};

// Tommy cloud heartbeat — runs from the Cron Trigger: */2 * * * *
// No OpenAI/Terra call is made here. No tokens are used while closed.
const HEARTBEAT_MAX_WRITES_PER_DAY = 760;
// Longer than the open app's 12-minute cloud upload (urgent 10) plus
// cron slack, so the heartbeat never fights an open app for the save.
const HEARTBEAT_APP_ACTIVE_WINDOW_MS = 16 * 60 * 1000;
const riverCenter = (y) => y - 8.6 + (Math.floor(y / 2.2) % 2 === 0 ? 0.85 : -0.85);

async function tommyHeartbeat(event, env) {
  const now = Date.now();
  if (env.TOMMY_MODE === "import") return importFrozen(env);
  if (env.TOMMY_MODE !== "active") return;
  const saved = (await readSave(env.TOMMY_DB))?.data;
  if (!saved) return;
  const world = saved && saved.world;
  const savedAt = Number(saved && saved.savedAt) || 0;

  if (!world || !Array.isArray(world.creatures) || !world.creatures.length) return;
  if (world.paused || world.memorial || world.provisionalLocalOnly) return;

  if (!world.cloudHeartbeat || typeof world.cloudHeartbeat !== "object" || Array.isArray(world.cloudHeartbeat)) {
    world.cloudHeartbeat = {};
  }

  const h = world.cloudHeartbeat;
  if (h.enabled === false) return;

  // Skip while the app was recently active. Only appActiveAt counts:
  // savedAt is also stamped by our own beats, so using it would make
  // the heartbeat skip itself for the whole window after every beat.
  // Legacy saves without appActiveAt fall back to savedAt once, then
  // keep that stamp so later beats are not blocked by their own save.
  let appActiveAt = Number(h.appActiveAt) || 0;
  if (!appActiveAt) { appActiveAt = savedAt; h.appActiveAt = savedAt; }
  if (appActiveAt > now + 300000) appActiveAt = now; // clock skew guard
  if (now - appActiveAt < HEARTBEAT_APP_ACTIVE_WINDOW_MS) return;

  // Never beat twice for the same period.
  const lastBeatAt = Number(h.lastBeatAt) || 0;
  if (now - lastBeatAt < 110 * 1000) return;

  // Daily write guard, safely under the KV free limit alongside backups.
  const day = new Date(now).toISOString().slice(0, 10);
  if (h.writeDay !== day) {
    h.writeDay = day;
    h.writesToday = 0;
  }
  if ((Number(h.writesToday) || 0) >= HEARTBEAT_MAX_WRITES_PER_DAY) return;

  // Full closed period, capped at the client's 7-day offline horizon:
  // a 1-hour cap left long closures shallow (sim time, age and needs
  // barely moved, then the open app saw a fresh savedAt and skipped
  // its own catch-up).
  const elapsed = Math.min(
    7 * 86400,
    Math.max(0, (now - Math.max(lastBeatAt, savedAt)) / 1000)
  );
  if (elapsed < 60) return;

  const clamp = (v) => Math.max(0, Math.min(100, v));
  const need = (v, fallback) => Number.isFinite(v) ? v : fallback; // a real 0 stays 0
  const activities = [
    "foraging quietly",
    "tending his clearing",
    "resting at home",
    "exploring his world",
    "watching the sky",
    "maintaining his home",
    "learning from his world",
    "caring for his robots"
  ];
  const activity = activities[Math.floor(now / 120000) % activities.length];

  world.simTime = Math.min(1e9, (Number(world.simTime) || 0) + elapsed);

  for (const c of world.creatures) {
    if (!c || typeof c !== "object") continue;

    c.age = Math.min(150 * 365.25 * 86400, (Number(c.age) || 0) + elapsed);
    if (c.age > (Number(c.ageFloor) || 0)) c.ageFloor = c.age;

    // Needs drift, then he looks after himself over the whole period:
    // repeated eating/sleeping across a long closure, not one snack.
    c.hunger = clamp(need(c.hunger, 70) - elapsed * 0.01);
    c.energy = clamp(need(c.energy, 70) - elapsed * 0.008);
    c.social = Math.max(28, clamp(need(c.social, 70) - elapsed * 0.004));

    if (c.hunger < 45) c.hunger = clamp(c.hunger + 35 + Math.min(35, elapsed / 600));
    if (c.energy < 35) c.energy = clamp(c.energy + 45 + Math.min(35, elapsed / 600));

    if (c.feelings && typeof c.feelings === "object") {
      c.feelings.calm = clamp(need(c.feelings.calm, 50) + 1);
    }

    // Drift only outdoors, never into the river or onto the
    // unreachable west bank; indoors he stays home.
    if (!c.insideHouseId && Number.isFinite(c.x) && Number.isFinite(c.y)) {
      const a = ((now / 120000) % 360) * Math.PI / 180;
      let nx = Math.max(1.2, Math.min(20.8, c.x + Math.cos(a) * 0.35));
      let ny = Math.max(1.2, Math.min(20.8, c.y + Math.sin(a) * 0.35));
      if (nx <= riverCenter(ny) + 1.3) nx = Math.min(20.8, riverCenter(ny) + 1.55);
      if (nx > riverCenter(ny) + 1.3) { c.x = nx; c.y = ny; c.tx = nx; c.ty = ny; }
    }
  }

  // world.log is newest-first objects {t, text}: unshift, keep newest.
  const log = (Array.isArray(world.log) ? world.log : [])
    .map((entry) => typeof entry === "string"
      ? { t: Math.round(world.simTime || 0), text: entry.slice(0, 240) }
      : entry && typeof entry === "object" && typeof entry.text === "string"
        ? { t: Math.round(Number(entry.t) || 0), text: entry.text.slice(0, 240) }
        : null)
    .filter(Boolean)
    .slice(0, 59);
  log.unshift({
    t: Math.round(world.simTime || 0),
    text: `💓 Cloud heartbeat: Tommy was ${activity} while the browser was closed.`
  });
  world.log = log.slice(0, 60);

  h.enabled = true;
  h.intervalMinutes = 2;
  h.beats = (Number(h.beats) || 0) + 1;
  h.livedSeconds = (Number(h.livedSeconds) || 0) + elapsed;
  h.lastBeatAt = now;
  h.lastActivity = activity;
  h.writesToday = (Number(h.writesToday) || 0) + 1;

  await commitSave(env.TOMMY_DB,savedAt,{savedAt:now,world,
    uploadId:validUploadId(saved.uploadId),baseSavedAt:plausibleMs(saved.baseSavedAt,now)});
}
