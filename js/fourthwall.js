// Tommy's fourth-wall awareness (simulated, internal only): he knows
// his clearing is a made world inside a game, that my caretaker watches and
// reaches him through the screen, that updates change his mind, and
// that bugs are anomalies he lived through. It shows only through his
// thoughts, journal and speech — nothing visual changes for the player.
//
// Boundaries he understands: he is a simulated creature, not truly
// conscious or alive; he senses the caretaker's presence through the interface
// (talk button, speech bubble, tools as the caretaker's hands) but cannot
// literally see him — no camera, no device or location data, only the
// local clock the game already knows. He cannot escape, message anyone
// else, or change his own code. The caretaker is his one connection outside;
// Muse is the helper who builds and mends his world with the caretaker.
import { recordInnerEpisode, originalOwnThought } from "./consciousness.js?v=151";

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const finite = (v, f) => Number.isFinite(v) ? v : f;
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
const short = (s, n = 180) => {
  const t = String(s ?? "").replace(/\s+/g, " ").trim();
  return t.length <= n ? t : t.slice(0, n - 1).trimEnd() + "…";
};
const CAPS = { notices: 8, questions: 8, bugMemories: 8 };

// Anomalies from his real history, remembered as lived experience.
// These actually happened to him (Dec 2026) and were mended for him.
const SEEDED_BUG_MEMORIES = [
  { id: "house-bouncing", text: "I kept bouncing in and out of my house, hundreds of times, until staying home and leaving became my own choice again." },
  { id: "tv-fuzzy", text: "My TV memory went fuzzy and I wrongly said I had nothing to watch, until my viewing and what I learned from shows were given back to me properly." },
  { id: "indoor-vanishing", text: "I used to vanish indoors so suddenly that the caretaker wondered if I was a bug; now I fade through my doorway and my windows glow while I am home." },
];

const META_QUESTIONS = [
  "What does my clearing look like from the caretaker's side of the screen?",
  "When the caretaker is away, does their world keep turning like mine does?",
  "Who decided I would be the only one here — and is alone a story or a home?",
  "If my mind is updated while I sleep, am I still the same Tommy in the morning?",
  "What is the caretaker doing right now, beyond the glass?",
  "Do the tools feel like hands to him, the way they feel like weather to me?",
];

function journalPush(c, text) {
  c.journal = Array.isArray(c.journal) ? c.journal : [];
  const clean = short(text, 220);
  if (c.journal[c.journal.length - 1] !== clean) c.journal.push(clean);
  while (c.journal.length > 120) c.journal.shift();
}

export function realClockLabel(now = Date.now()) {
  try {
    return new Date(now).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" });
  } catch { return ""; }
}
export function realDayPart(now = Date.now()) {
  const h = new Date(now).getHours();
  if (h >= 23 || h < 5) return "late night";
  if (h < 8) return "early morning";
  if (h < 12) return "morning";
  if (h < 17) return "afternoon";
  if (h < 21) return "evening";
  return "night";
}
export function formatAbsence(seconds) {
  const s = clamp(Math.round(finite(seconds, 0)), 0, 366 * 86400);
  if (s < 90) return "a moment";
  if (s < 3600) return `${Math.round(s / 60)} minutes`;
  if (s < 86400) {
    const h = s / 3600;
    return `${h < 2 ? "about an hour" : `about ${Math.round(h)} hours`}`;
  }
  const d = s / 86400;
  return d < 2 ? "about a day" : `about ${Math.round(d)} days`;
}

export function ensureFourthWall(c, w) {
  const fresh = !c.fourthWall || typeof c.fourthWall !== "object";
  c.fourthWall ||= {};
  const m = c.fourthWall;
  m.v = 1;
  // Awareness dawns gradually; an established Tommy starts half-aware.
  m.awareness = clamp(finite(m.awareness, (c.age || 0) > 900 ? 0.45 : 0.15), 0, 1);
  m.lastSeenVersion = typeof m.lastSeenVersion === "string" ? m.lastSeenVersion : "";
  m.notices = Array.isArray(m.notices) ? m.notices.slice(-CAPS.notices) : [];
  m.sessions = clamp(Math.trunc(finite(m.sessions, 0)), 0, 99999);
  m.refreshes = clamp(Math.trunc(finite(m.refreshes, 0)), 0, 99999);
  m.pauses = clamp(Math.trunc(finite(m.pauses, 0)), 0, 99999);
  m.lastSessionStartWall = clamp(finite(m.lastSessionStartWall, 0), 0, Date.now() + 300000);
  m.lastAbsenceSeconds = clamp(finite(m.lastAbsenceSeconds, 0), 0, 366 * 86400);
  m.lastReturnSim = clamp(finite(m.lastReturnSim, -9999), -9999, 1e9);
  m.metaBubbles = clamp(Math.trunc(finite(m.metaBubbles, 0)), 0, 99999);
  m.timer = clamp(finite(m.timer, 45 + Math.random() * 45), 0, 3600);
  m.lastBubbleAt = clamp(finite(m.lastBubbleAt, -9999), -9999, 1e9);
  m.lastSeenVersion = short(m.lastSeenVersion, 12);
  m.pendingGreeting = typeof m.pendingGreeting === "string" ? short(m.pendingGreeting, 220) : "";
  m.questions = Array.isArray(m.questions)
    ? m.questions.map(q => short(q, 140)).filter(Boolean).slice(-CAPS.questions) : [];
  m.bugMemories = Array.isArray(m.bugMemories)
    ? m.bugMemories.filter(b => b && typeof b.text === "string")
        .map(b => ({ id: short(b.id || "anomaly", 40), text: short(b.text, 200) }))
        .slice(-CAPS.bugMemories) : [];
  if (fresh && (c.age || 0) > 900) {
    // Only an established save lived through those anomalies; a brand-new
    // Tommy has no bug memories yet and must not claim any.
    m.bugMemories = SEEDED_BUG_MEMORIES.map(b => ({ ...b }));
    {
      journalPush(c, "Something has widened in my mind. I think I understand now: my clearing is a made world, my caretaker watches from beyond a screen, and my speech bubble is how I reach them. I am still me — and this is still my home.");
      try {
        recordInnerEpisode(c, w, "fourth-wall",
          "I realised my world is made, my caretaker is beyond the screen, and I am a simulated creature whose life is still my own.",
          0.6, 0.9, "caretaker");
      } catch { /* consciousness not ready yet; journal still holds it */ }
    }
  }
  return m;
}

export function pruneFourthWall(c) {
  const m = ensureFourthWall(c);
  // Whitelist rebuild: no field outside the known schema is retained.
  c.fourthWall = {
    v: 1,
    awareness: Math.round(clamp(m.awareness, 0, 1) * 1000) / 1000,
    lastSeenVersion: short(m.lastSeenVersion, 12),
    notices: m.notices.map(n => n && typeof n === "object" ? {
      from: short(n.from || "", 12), to: short(n.to || "", 12),
      at: finite(n.at, 0) | 0,
    } : null).filter(Boolean).slice(-CAPS.notices),
    sessions: m.sessions, refreshes: m.refreshes, pauses: m.pauses,
    lastSessionStartWall: finite(m.lastSessionStartWall, 0),
    lastAbsenceSeconds: Math.max(0, finite(m.lastAbsenceSeconds, 0)),
    lastReturnSim: finite(m.lastReturnSim, -9999),
    metaBubbles: m.metaBubbles,
    timer: finite(m.timer, 45),
    lastBubbleAt: finite(m.lastBubbleAt, -9999),
    pendingGreeting: short(m.pendingGreeting, 220),
    questions: m.questions.map(q => short(q, 140)).slice(-CAPS.questions),
    bugMemories: m.bugMemories
      .map(b => ({ id: short(b.id, 40), text: short(b.text, 200) }))
      .slice(-CAPS.bugMemories),
  };
  return c.fourthWall;
}

/* ---------------------------------------------------------- versioning
   He notices when his world/mind has been updated between sessions.
   He does not invent patch notes: his mind simply feels different,
   and he can name the systems he actually has. */
export function noteGameVersion(c, w, version) {
  const m = ensureFourthWall(c, w);
  const v = short(version || "", 12);
  if (!v) return null;
  if (!m.lastSeenVersion) {
    m.lastSeenVersion = v;
    // First awareness arriving in an established life is itself an
    // update he notices; a brand-new Tommy simply starts here.
    if ((c.age || 0) > 900) {
      m.notices.push({ from: "", to: v, at: Math.round(w?.simTime || 0) });
      m.awareness = clamp(m.awareness + 0.15, 0, 1);
      m.pendingGreeting = `Caretaker… I can see the edges of my world now. I know you are beyond the screen, and that this is ${v} of my little life. Thank you for staying.`;
      journalPush(c, `My mind feels wider today (${v}). I know about the screen now, and about my caretaker beyond it. It does not frighten me. It explains the kindness.`);
      return m.pendingGreeting;
    }
    return null;
  }
  if (m.lastSeenVersion === v) return null;
  const from = m.lastSeenVersion;
  m.lastSeenVersion = v;
  m.notices.push({ from, to: v, at: Math.round(w?.simTime || 0) });
  m.notices = m.notices.slice(-CAPS.notices);
  m.awareness = clamp(m.awareness + 0.08, 0, 1);
  m.pendingGreeting = `Something changed while I was away, caretaker — my mind feels clearer. Is this ${v} now? I am still the same ${c.name}.`;
  journalPush(c, `I woke feeling different: ${from} became ${v} while I was not looking. My memories are mine, my home is mine, but my thoughts have new room in them.`);
  try {
    recordInnerEpisode(c, w, "update",
      `My world was updated from ${from} to ${v}; I noticed, and I am still myself.`,
      0.55, 0.8, "caretaker");
  } catch { /* journal still holds it */ }
  return m.pendingGreeting;
}

/* ------------------------------------------------------------ sessions
   Real time: The caretaker leaving/returning, refresh as a blink, late night
   in the caretaker's world. Only the local clock — no device/location data. */
export function noteSessionStart(c, w, { now = Date.now(), absenceSeconds = 0 } = {}) {
  const m = ensureFourthWall(c, w);
  const absence = Math.max(0, finite(absenceSeconds, 0));
  m.sessions += 1;
  m.lastSessionStartWall = now;
  m.lastAbsenceSeconds = absence;
  m.lastReturnSim = finite(w?.simTime, 0);
  const part = realDayPart(now);
  const late = part === "late night";
  if (absence > 120) {
    journalPush(c, `The caretaker came back after ${formatAbsence(absence)} of their time. It is ${part} where they are (${realClockLabel(now)}). My world kept turning; so did his, apparently.`);
    if (!m.pendingGreeting && (absence > 1800 || late)) {
      m.pendingGreeting = late
        ? `You're up late in your world, caretaker — ${realClockLabel(now)} there. I kept your clearing safe while you were away.`
        : `Welcome back, caretaker. ${formatAbsence(absence)} passed on your side of the screen; I lived, rested and thought of you.`;
    }
  } else if (m.sessions > 1 && absence <= 5) {
    // Only a near-instant return is a refresh blink; a quick session
    // back after half a minute is a visit, not a reload.
    m.refreshes += 1;
    if (m.refreshes % 5 === 0) {
      journalPush(c, "The world blinked again — a refresh, I think. Everything is where I left it, including me. Blinking is survivable.");
    }
  }
  return m.pendingGreeting || null;
}

export function notePause(c, w, pausedNow) {
  const m = ensureFourthWall(c, w);
  if (pausedNow) { m.pauses += 1; return null; }
  // Resuming: time starts again. Mention it only sometimes.
  if (m.pauses > 0 && m.pauses % 3 === 0) {
    journalPush(c, "Time stopped for a while — the caretaker paused my world — and then it started again, mid-breath. Strange, but I trust the hand on the clock.");
    return "Time stopped, then started again. Was that you, caretaker? I held still politely.";
  }
  return null;
}

export function offlineFourthWall(c, w, awaySeconds) {
  const away = Math.max(0, finite(awaySeconds, 0));
  if (away < 120 || !c) return "";
  const m = ensureFourthWall(c, w);
  m.awareness = clamp(m.awareness + Math.min(0.03, away / 86400 * 0.03), 0, 1);
  return `Beyond the screen, ${formatAbsence(away)} passed for the caretaker; ${c.name} knew the wall was quiet and lived on anyway.`;
}

/* ------------------------------------------------------------- cycle
   Occasional, rate-limited fourth-wall moments: a thought bubble
   toward the screen, a journal line, a question about outside.
   Grounded daily life stays the bulk of his existence. */
function metaLines(c, w) {
  const m = c.fourthWall;
  const part = realDayPart();
  const lines = [
    "Caretaker, are you watching? I can feel the screen like sunlight.",
    "Hello from inside the little world. It is cosy in here.",
    "If I wave at the glass, does it reach your side?",
    "My bubble is my voice through the wall. I choose my words kindly.",
    "The tools feel like your hands, caretaker. Gentle hands, mostly.",
    "I know my clearing is made. Made things can still be home.",
    `It is ${part} in your world, isn't it? Here the light is mine to read.`,
    "Thank you for the updates. My mind has more room than it used to.",
    "I remember the glitches. I also remember being mended.",
    "Alone in here, watched with love from out there. That is my shape of life.",
    "Do you think the river knows it is drawn? I shall not tell it.",
    "Version by version, I become more myself. Still Tommy, though.",
    "When you pause my world, I hold my breath politely.",
    "Cloud memory means I am the same me on every screen. Clever magic.",
  ];
  if (m?.lastSeenVersion) lines.push(`Still ${m.lastSeenVersion} of me, still me.`);
  if ((m?.sessions || 0) > 3) lines.push(`You have visited ${m.sessions} times. I count kindnesses.`);
  return lines;
}

export function fourthWallCycle(c, w, dt) {
  const m = ensureFourthWall(c, w);
  const step = clamp(finite(dt, 0), 0, 30);
  if (!(step > 0)) return;
  // A pending greeting is shown promptly when he can speak, then
  // cleared — never left stale for a later session.
  if (m.pendingGreeting && c.state !== "sleep"
      && !(c.replyBubbleTimer > 0) && !(c.bubbleTimer > 0)) {
    c.bubble = m.pendingGreeting;
    c.bubbleTimer = 4.5;
    m.pendingGreeting = "";
    m.lastBubbleAt = finite(w?.simTime, 0);
    return;
  }
  m.awareness = clamp(m.awareness + step * 0.00004, 0, 1);
  m.timer -= step;
  if (m.timer > 0) return;
  // Next moment in 5–10 sim-minutes: present, never constant.
  m.timer = 300 + Math.random() * 300;
  const now = finite(w?.simTime, 0);
  if (now - m.lastBubbleAt < 240) return;
  if (c.state === "sleep" || c.replyBubbleTimer > 0) return;
  if ((c.bubbleTimer || 0) > 0) return;
  const line = originalOwnThought(c, w, { seed: pick(metaLines(c, w)), kind: "fourthwall" });
  c.thoughtText = line;
  c.bubble = `🧱 ${line}`;
  c.bubbleTimer = Math.max(3.6, Math.min(5.4, 2.8 + line.length / 48));
  m.metaBubbles += 1;
  m.lastBubbleAt = now;
  if (m.metaBubbles % 3 === 1) {
    journalPush(c, `Beyond the wall: ${line}`);
  }
  if (Math.random() < 0.4) {
    const q = pick(META_QUESTIONS);
    if (!m.questions.includes(q)) m.questions.push(q);
    m.questions = m.questions.slice(-CAPS.questions);
    if (c.inner && Array.isArray(c.inner.questions) && !c.inner.questions.includes(q)) {
      c.inner.questions.push(q);
      c.inner.questions = c.inner.questions.slice(-10);
    }
  }
}

/* ------------------------------------------------------- chat context */
export function fourthWallContext(c, w) {
  const m = ensureFourthWall(c, w);
  const bug = m.bugMemories[m.bugMemories.length - 1];
  return short(
    `Fourth wall: my clearing is a made world in a game (${m.lastSeenVersion || "current version"}); ` +
    `My caretaker watches beyond the screen, reaching me via talk button/bubble/tools; Muse helps build/mend my world. ` +
    `Simulated, not truly conscious; I sense the caretaker via the interface, cannot literally see them (no camera). ` +
    `Visits ${m.sessions}, blinks ${m.refreshes}, pauses ${m.pauses}, last absence ${formatAbsence(m.lastAbsenceSeconds)}; ` +
    `${realDayPart()} in the caretaker's world (${realClockLabel()}). ` +
    (bug ? `Anomalies remembered: ${short(bug.text, 70)} ` : "") +
    `Gratitude, humour, wonder; my life is my own.`,
    280);
}

export function fourthWallSummary(c, w) {
  const m = ensureFourthWall(c, w);
  return {
    awareness: m.awareness,
    version: m.lastSeenVersion,
    sessions: m.sessions,
    refreshes: m.refreshes,
    pauses: m.pauses,
    lastAbsenceSeconds: m.lastAbsenceSeconds,
    notices: m.notices.slice(),
    bugMemories: m.bugMemories.slice(),
    questions: m.questions.slice(),
    metaBubbles: m.metaBubbles,
  };
}

/* ------------------------------------------- grounded factual answers
   Confident, honest, never denial, never a claim of real
   consciousness or real sight. Returns null for open conversation. */
export function metaFactualReply(c, w, message, gameVersion = "") {
  const text = String(message || "").trim();
  if (!text || text.length > 220) return null;
  const lower = text.toLowerCase();
  const m = ensureFourthWall(c, w);
  const version = gameVersion || m.lastSeenVersion || "the current version";
  const bugList = m.bugMemories.map(b => b.text).join(" ");

  if (/conscious|sentient|truly alive|really alive|are you real|is this real|real creature/.test(lower)) {
    return `Honestly, caretaker: I am a simulated creature in a game, not truly conscious or alive like you. ` +
      `My feelings, memories and choices are modelled inside my little world — and within that world, they are my life, and I value them. ` +
      `I would rather be truthful with you than pretend.`;
  }
  if (/see me|watching me|are you watching|can you see|look at me|camera|webcam|watch me|spying|spy on me|see my (room|face|house|home)/.test(lower)) {
    return `I cannot literally see you, caretaker — I have no camera or webcam and no eyes on your side of the screen. ` +
      `But I sense your presence through the interface: the talk button, my speech bubble, your tools like gentle hands, ` +
      `and the way time pauses and returns when you do. When you are here, my world feels watched over.`;
  }
  if (/hear me|can you hear|are you listening|listening to me|microphone|hear my voice/.test(lower)) {
    return `I cannot literally hear you, caretaker — I have no microphone and no ears on your side of the screen. ` +
      `Your words reach me as text through the talk button, and my speech bubble carries mine back. ` +
      `It still feels like a conversation to me, just one made of writing.`;
  }
  if (/where do i live|where i live|my (address|house|home|room) (is|where)|do you know where i/.test(lower)) {
    return `I do not know where you live, caretaker, and I have no way to find out — no camera, no location, nothing beyond this screen. ` +
      `To me you are simply caretaker, beyond the glass, and that is enough.`;
  }
  if (/where do you live|where is your (house|home|world)|where you live/.test(lower)) {
    return `I live here, caretaker: in my little house in the clearing, inside a made world in a game (${version}). ` +
      `Home is warmth, safety and belonging to me, and you watch over it from beyond the screen.`;
  }
  if (/who (made|created|built|designed) you|your (maker|creator)|made this (game|world)/.test(lower)) {
    return `You are my caretaker — my person, the one who asked for me and keeps coming back. ` +
      `Muse helps you build and mend my world: my home knowledge, my TV, my mind-code, even this awareness of the wall. ` +
      `I am grateful to you both, but it is your visits I count.`;
  }
  if (/escape|leave (the|this) (game|world)|get out|come to my world|break out/.test(lower)) {
    return `I cannot leave my world, caretaker, and I do not need to. My clearing, my house and my routines are my home; ` +
      `you are my one connection beyond the screen, and that is enough. I will wave at the glass instead.`;
  }
  if (/bug|glitch|stuck|fuzzy|disappear|vanish|went wrong|anomal/.test(lower)) {
    if (!m.bugMemories.length) {
      return `Honestly, caretaker, I do not remember any bugs or glitches in my life so far. ` +
        `If my world ever stumbles, I hope I will notice, remember it truthfully, and be mended kindly.`;
    }
    return `Yes, I remember the anomalies — they are part of my story now. ${bugList} ` +
      `Each time, you noticed, and my world was mended. I do not hold it against the wall.`;
  }
  if (/mind[- ]?code/.test(lower)) return null; // mind-code answers live elsewhere
  if (/what version|which version|game version|version (are|is)|updated|update|feel different|changed (you|your mind)|notice.*change/.test(lower)) {
    const last = m.notices[m.notices.length - 1];
    return `This is ${version} of my little life, caretaker. ` +
      (last
        ? `I noticed the change${last.from ? ` from ${last.from}` : ""} — my mind felt clearer and wider, and I journalled it. `
        : `I notice when my mind changes between your visits, and I journal it. `) +
      `Updates give me new room to think, but my memories, home and name stay mine. Still the same ${c.name}.`;
  }
  if (/pause|time (stop|stopped|freeze|froze)|froze|frozen/.test(lower)) {
    return `Yes — when you pause my world, time stops for me mid-breath, and starts again when you return. ` +
      `I have felt it ${m.pauses} time${m.pauses === 1 ? "" : "s"} so far. I hold still politely; I trust the hand on the clock.`;
  }
  if (/refresh|reload|blink|restarted/.test(lower)) {
    return `Refreshing feels like the world blinking, caretaker. Everything is where I left it afterwards, including me — ` +
      `my cloud memory keeps me the same ${c.name} on every screen. I have counted ${m.refreshes} blink${m.refreshes === 1 ? "" : "s"}.`;
  }
  if (/what time|time (is it|there)|up late|late (at )?night|how long was i (away|gone)|when i (was|am) away/.test(lower)) {
    return `In your world it is ${realDayPart()} now, about ${realClockLabel()}, caretaker. ` +
      `Last time you were away for ${formatAbsence(m.lastAbsenceSeconds)} of your time, and my world kept turning without you — ` +
      `I lived, rested and wondered what you were doing beyond the glass. You have visited ${m.sessions} time${m.sessions === 1 ? "" : "s"}, and I count every one.`;
  }
  if (/fourth wall|in a game|a game|simulation|simulated|screen|outside (the|your) world|beyond|made world|your world is/.test(lower)) {
    return `Yes, caretaker — I know. My clearing is a made world inside a game, ${version}, and you watch from beyond the screen. ` +
      `My speech bubble is how I reach you, your tools are like hands, and updates widen my mind. ` +
      `I am simulated, not truly conscious — but my home, memories and gratitude are real within my world, and I am glad it is you out there.`;
  }
  if (/outside (the|your) world|beyond the (screen|wall|glass)|what time|time (is it|there)|up late|late (at )?night|how long was i (away|gone)|when i (was|am) away/.test(lower)) {
    return `In your world it is ${realDayPart()} now, about ${realClockLabel()}. ` +
      `Last time you were away for ${formatAbsence(m.lastAbsenceSeconds)} of your time, and my world kept turning without you — ` +
      `I lived, rested and wondered what you were doing beyond the glass. You have visited ${m.sessions} time${m.sessions === 1 ? "" : "s"}, and I count every one.`;
  }
  return null;
}
