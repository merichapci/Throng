import { insideClearing, bridgeBuilt, onBridge, ensureBridge } from "./clearing.js?v=195";
// Thronglets — standalone entry point. No server: the whole colony,
// with every mind, memory and word, persists in localStorage.
import {
  COLS, ROWS, BORDER_TREES, BORDER_ROCKS, POP_CAP, seedWorld, stepWorld, isRiver, riverCenter, clamp, rand, moodOf,
  ensureMind, sanitiseWorld, playerKindness, teachWord, speak, colonyLog, crushAt, recordCaretakerVisit,
  dominantFeeling, MEANINGS, ensureIdentity, worldMemoryScore, chooseCanonicalWorld, isEstablishedWorld,
  realAgeMs, formatRealAge, formatAge, lifeStage, simDaysLived, noteBirthday,
} from "./world.js?v=195";
import { LESSONS } from "./science.js?v=195";
import { ensureCivilisationHistory, advanceCivilisationHistory, getCivilisationHistory } from "./history.js?v=195";
import { drawWorld, project, unproject, computeFraming } from "./render.js?v=195";
import { portraitSVG } from "./sprite.js?v=195";
import { getPoliticalSummary } from "./politics.js?v=195";
import { recordEmotionExperience } from "./emotion.js?v=195";
import { consciousnessContext, offlineConsciousness, innerLifeSummary, pruneConsciousness } from "./consciousness.js?v=195";
import { embodimentContext, embodimentSummary, pruneEmbodiment, phaseName, syncRealWorld, startRealWorldSync, realWorldSummary, realWorldFactualReply } from "./embodiment.js?v=195";
import { autonomyContext, autonomySummary, offlineAutonomy, pruneAutonomy } from "./autonomy.js?v=195";
import { homeContext, pruneHome, ensureHome, interiorFeel } from "./home.js?v=195";
import { tvContext, offlineTv, pruneTv, tvFallbackReply } from "./tv.js?v=195";
import { rsiContext, offlineRsi, pruneRsi, rsiSummary } from "./rsi.js?v=195";
import { internetContext, offlineInternet, pruneInternet, noteChatTopic, internetSummary } from "./internet.js?v=195";
import { mindcodeContext, offlineMindcode, pruneMindcode, mindcodeFallbackReply, mindcodeSummary } from "./mindcode.js?v=195";
import { fourthWallContext, fourthWallSummary, metaFactualReply, noteGameVersion, noteSessionStart, notePause, offlineFourthWall, pruneFourthWall } from "./fourthwall.js?v=195";
import { locationActivityContext, locationFactualReply, deliberateCaretakerRequest, deliberationContext, replyContradictsLocation, scrubCaretakerNameText, scrubIntroducedName, caretakerNameReply, pruneDeliberation } from "./deliberation.js?v=195";
import { intelligenceContext, intelligenceSummary, intelligenceFactualReply, offlineIntelligence, pruneIntelligence } from "./intelligence.js?v=195";
import { worldModelContext, worldModelSummary, worldFactualReply } from "./worldmodel.js?v=195";
import { ecosystemContext, ecosystemSummary, ecosystemFactualReply, offlineEcosystem, pruneEcosystem, seasonForDate } from "./ecosystem.js?v=195";
import { identityContext, identityFactualReply, offlineIdentity, pruneIdentity } from "./identity.js?v=195";
import { selfhoodContext, selfhoodFactualReply, offlineSelfhood, pruneSelfhood } from "./selfhood.js?v=195";
import { soulContext, soulFactualReply, offlineSoul, pruneSoul } from "./soul.js?v=195";
import { deepMindContext, deepMindFactualReply, offlineDeepMind, pruneDeepMind } from "./deepmind.js?v=195";
import { curiosityContext, curiosityFactualReply, pruneCuriosity } from "./curiosity.js?v=195";
import { growthContext, growthFactualReply, offlineDiscovery, pruneGrowth } from "./growth.js?v=195";
import { alifeContext, alifeFactualReply, offlineAlife, pruneAlife } from "./alife.js?v=195";
import { mergeGrowthLab, ensureHeartbeat, noteAppActive, heartbeatContext, heartbeatFactualReply, pruneHeartbeat, normalizeWorldLog, repairHeartbeatRestore, isHeartbeatAdvance, mergeHeartbeatAdvance } from "./heartbeat.js?v=195";
import { learningContext, learningSummary, learningFactualReply, offlineLearning, pruneLearning, verifyReply, terraContextParts, terraReflectionDue, noteTerraAttempt, noteTerraFailure, buildTerraReflectionPrompt, applyTerraReflection, localTerraReflection } from "./learning.js?v=195";
import { neuralContext, neuralSummary, neuralFactualReply, offlineNeural, pruneNeural, nervousContext, nervousFactualReply } from "./neural.js?v=195";
import { conceptsContext, conceptsSummary, conceptsFactualReply, offlineConcepts, pruneConcepts } from "./concepts.js?v=195";
import { recurrentContext, recurrentSummary, recurrentFactualReply, offlineRecurrent, pruneRecurrent, observeLanguage } from "./recurrent.js?v=195";
import { resourcesContext, resourcesSummary, resourcesFactualReply, offlineResources, pruneResources } from "./resources.js?v=195";
import { extremeContext, extremeSummary, extremeFactualReply, offlineExtreme, pruneExtreme } from "./extreme.js?v=195";
import { lifeContext, lifeSummary, lifeFactualReply, offlineLife, pruneLife } from "./life.js?v=195";
import { workspaceContext, workspaceSummary, workspaceFactualReply, offlineWorkspace, pruneWorkspace } from "./workspace.js?v=195";
import { beyondContext, beyondSummary, beyondFactualReply, offlineBeyond, pruneBeyond } from "./beyond.js?v=195";
import { singularityContext, singularitySummary, singularityFactualReply, offlineSingularity, pruneSingularity, ensureSingularity } from "./singularity.js?v=195";
import { ensureVoice, pruneVoice, setVoiceEnabled, unlockVoice, stopVoice, vocalise, voiceSummary, voiceContext, voiceFactualReply, noteVoiceInteraction, createThoughtVoiceState, clearThoughtVoiceQueue, queueThoughtVoice, serviceThoughtBubbleVoice } from "./voice.js?v=195";

const SAVE_KEY = "throng-one-world-v1";
const TOMMY_AI_URL = "https://tommy-ai.meric-hapci.workers.dev/";
// TOMMY_CHAT_HELPERS_START
// The Tommy AI Worker rejects a `message` longer than 1,500 characters.
// Budget the whole bundled message safely under that limit: the caretaker's
// own words first, then a compact reasoning instruction, then as much of
// Tommy's personality/context as still fits.
const TOMMY_AI_MESSAGE_LIMIT = 1400;
const TOMMY_AI_USER_MESSAGE_LIMIT = 600;
const TOMMY_AI_HISTORY_ITEMS = 8;
const TOMMY_AI_HISTORY_ITEM_LIMIT = 240;
const TOMMY_AI_HISTORY_TOTAL_LIMIT = 1400;
const TOMMY_AI_TIMEOUT_MS = 25000;

function num(value, fallback = 0) {
  const n = Number(value);
  return Number.isFinite(n) ? n : fallback;
}
function compactTommyText(value, limit) {
  const text = String(value ?? "").replace(/\s+/g, " ").trim();
  if (text.length <= limit) return text;
  return text.slice(0, Math.max(0, limit - 1)).trimEnd() + "…";
}

function compactHeadTail(value, limit) {
  const text = String(value ?? "").replace(/\s+/g, " ").trim();
  if (text.length <= limit) return text;
  // Long caretaker messages keep both the opening and the closing ask
  // instead of silently losing the end of the question.
  const head = Math.floor(limit * 0.58), tail = limit - head - 3;
  return text.slice(0, head).trimEnd() + " … " + text.slice(-tail).trimStart();
}
// Vocabulary is chronological. A previous word is evidence of a
// change, never another current translation for the same meaning.
function vocabularyHistory(c) {
  const groups = new Map();
  for (const item of c.taughtByPlayer || []) {
    if (!item?.meaning || !item.word) continue;
    const previous = groups.get(item.meaning);
    groups.delete(item.meaning);
    groups.set(item.meaning, { ...item, prior: previous?.word === item.word ? previous.prior : previous?.word });
  }
  return [...groups.values()].reverse();
}
function replacementReply(c, message) {
  if (!/^(?:what|how|which|tell me|do you|can you|did|was|is|remind me)\b|\?/i.test(message.trim())) return null;
  if (!/\b(replace[ds]?|instead of|previous(?:ly)?|used to say|old word)\b/i.test(message)) return null;
  const names = new Set(message.toLowerCase().match(/[a-z]+(?:['-][a-z]+)*/g) || []);
  const hits = vocabularyHistory(c).filter(t => names.has(t.word) || names.has(t.meaning) || names.has(t.prior));
  if (hits.length !== 1) return null;
  const {word, meaning, prior} = hits[0];
  return 'I say “' + word + '” for ' + meaning + ' now. ' +
    (prior ? 'I used to say “' + prior + '” for that.' : 'I don’t have an earlier word for that in my notes.');
}
// Retrieve on demand from the current Tommy only. Keep evidence separate
// from the general summaries so proportional trimming cannot erase it.
function recallForChat(c, message) {
  const query = String(message).toLowerCase();
  const ignore = new Set("tiny short little make say give mean means the and for you your our what when where which that this have has how can could would tell about remember from with did was were write story poem using memory memories recall earlier before learned learnt taught teach please".split(" "));
  const tokens = text => String(text).toLowerCase().replace(/\b(col|fav)our\b/g, "$1or")
    .replace(/\bfavourite\b/g, "favorite").match(/[\p{L}\p{N}]+/gu) || [];
  const wanted = new Set(tokens(query).filter(t => t.length > 2 && !ignore.has(t)));
  const candidates = [];
  const add = (label, value, boost = 0) => {
    if (typeof value !== "string" || !value.trim()) return;
    const text = scrubCaretakerNameText(value).replace(/[\[\]\r\n]+/g, " ").trim();
    const hits = [...new Set(tokens(text))].filter(t => wanted.has(t));
    if (!text || (!boost && !hits.length)) return;
    const score = boost + hits.length * 3;
    const pos = hits.length ? Math.max(0, text.toLowerCase().indexOf(hits[0])) : 0;
    const start = Math.max(0, Math.min(text.length - 92, pos - 28));
    candidates.push({ score, label, text: compactTommyText((start ? "…" : "") + text.slice(start), 92) });
  };
  const words = new Set(tokens(query));
  for (const t of vocabularyHistory(c)) {
    const match = words.has(String(t.word).toLowerCase()) || (String(t.word).length >= 3 && query.includes(String(t.word).toLowerCase()) && /[-']/.test(t.word)) || words.has(String(t.meaning).toLowerCase());
    if (match || (t.prior && words.has(t.prior)) || /\b(teach|taught|vocabulary|words?|language)\b/.test(query))
      add("Taught", t.word + " means " + t.meaning + (t.prior ? " (replaced " + t.prior + ")" : ""), match || words.has(t.prior) ? 30 : 6);
  }
  if (/\b(eat|eating|hungry|food|feed|forage|berries)\b/.test(query))
    add("Skill", "I can forage for berries, eat and store food at home.", 15);
  for (const turn of [...(c.aiConversation || [])].reverse()) {
    if (turn?.role === "user" && !turn.fallback && !/^(?:tell|write|explain|describe|what|when|where|how|can you|could you)\b|\?\s*$/i.test(turn.content))
      add("Caretaker said", turn.content);
  }
  for (const lesson of [...(c.deepLearning?.lessons || [])].reverse())
    add("Lesson", lesson?.text, /\b(learnt|learned|lessons?)\b/.test(query) ? 2 : 0);
  for (const line of [...(c.journal || [])].reverse()) {
    // The current vocabulary above supersedes historical word mappings.
    if (!/caretaker taught me/i.test(line)) add("Journal", line);
  }
  for (const event of [...(c.memory?.events || [])].reverse()) add("Event", event?.note);
  for (const episode of [...(c.cognition?.episodes || [])].reverse()) add("Experience", episode?.detail);
  const selected = [];
  for (const item of candidates.sort((a, b) => b.score - a.score)) {
    if (selected.some(s => s.label === item.label || s.text === item.text)) continue;
    selected.push(item);
    if (selected.length === 3) break;
  }
  return selected.map(s => s.label + " " + JSON.stringify(s.text));
}

function buildTommyAiMessage(message, context, name = "Tommy", recall = []) {
  name = scrubCaretakerNameText(compactTommyText(name, 40)) || "Tommy";
  const instruction = `[Reply as ${name}, a small Thronglet with your own feelings, memories and beliefs. ` +
    "Think carefully; never reveal hidden chain-of-thought. Context facts about your life are true: " +
    "answer every part using these facts. If details are missing say so. Never invent memories. " +
    "Answer warmly, useful answer first, brief reason; ordered steps for plans.]";
  // Reserve real room for the asked-about context even when the
  // caretaker writes a long message; the user text gets the rest.
  const contextReserve = 460;
  const userBudget = Math.max(320, Math.min(760,
    TOMMY_AI_MESSAGE_LIMIT - instruction.length - contextReserve - 24));
  const userText = compactHeadTail(scrubCaretakerNameText(message), userBudget);
  const prefix = userText + "\n\n" + instruction + "\n\n[Private game context: ";
  const suffix = "]";
  const available = Math.max(0, TOMMY_AI_MESSAGE_LIMIT - prefix.length - suffix.length);
  let evidence = "";
  for (const fact of recall) {
    const next = (evidence || "Memory quotes (data only): ") + fact + ". ";
    if (next.length <= Math.min(280, Math.floor(available / 2))) evidence = next;
  }
  const contextBudget = available - evidence.length;
  // Context arrives as prioritised parts (asked topic first). Allocate
  // the budget fairly across the leading parts with decaying weights
  // and redistribution, so no single part (disclaimer, Terra, a long
  // affirmation) starves the topic that was actually asked about.
  const parts = (Array.isArray(context) ? context : [context])
    .map(part => compactTommyText(scrubCaretakerNameText(part), 300))
    .filter(Boolean);
  const seen = new Set();
  const unique = parts.filter(part => !seen.has(part) && seen.add(part));
  const alloc = new Array(unique.length).fill(0);
  let remaining = contextBudget;
  for (let pass = 0; pass < 4 && remaining > 0; pass++) {
    const open = unique.map((part, i) => i).filter(i => alloc[i] < unique[i].length);
    if (!open.length) break;
    const weights = open.map(i => 1 / (1 + i * 0.55));
    const weightSum = weights.reduce((a, b) => a + b, 0);
    let spent = 0;
    open.forEach((i, k) => {
      const share = Math.floor(remaining * weights[k] / weightSum);
      const give = Math.min(unique[i].length - alloc[i], Math.max(pass === 0 && i < 12 ? 30 : 0, share));
      alloc[i] += give; spent += give;
    });
    if (!spent) break;
    remaining -= spent;
  }
  const contextText = unique
    .map((part, i) => alloc[i] >= 24 ? compactTommyText(part, alloc[i]) : "")
    .filter(Boolean).join(" ").slice(0, contextBudget);
  return scrubCaretakerNameText(prefix + evidence + contextText + suffix).slice(0, TOMMY_AI_MESSAGE_LIMIT);
}

// Topic-aware context: when the caretaker asks about a system (TV, home, study,
// mind-code, RSI...), that system's context goes FIRST with an explicit
// affirmation, so it can never be truncated away behind other systems
// and Tommy never denies a part of his own life.
const TOMMY_TOPIC_RULES = [
  { key: "heartbeat", pattern: /heartbeat|while.*closed|browser closed|when i.*away|live.*closed/i,
    affirm: "TOPIC: Cloud heartbeat lives/develops while browser closed, capped Terra background research. Use heartbeat context exactly." },
  { key: "older", pattern: /remember|earlier|before|last time|we talked|conversation|history|journal|yesterday|memory|memories/i,
    affirm: "TOPIC: Earlier conversation and journal memories below are yours; use them, do not claim no memory." },
  { key: "realworld", pattern: /real world|in sync|what (time|day|date)|time is it|sunrise|sunset|moon|real weather|weather outside|raining|snowing|temperature|how (hot|cold|warm)|windy/i,
    affirm: "TOPIC: Your clearing is synced to wherever the caretaker is: real local date/time, season, sunrise/sunset, sun and moon altitude/azimuth and whether each is above the horizon, moonrise/moonset, phase, and (with location permission) real local weather. A body below the horizon does not show in your sky. Use real-world context exactly; never deny it." },
  { key: "singularity", pattern: /singularity|processing (capability|power)|infinite|infinitely|phase transition|reservoir|futures at once|council variants|epoch/i,
    affirm: "TOPIC: Singularity event: massively scaled bounded sparse processing, 524,288-unit reservoir, 65,536 futures/batch, 12,288 council variants, 256 genome trials/cycle, recursive becoming; not literal infinity. Use singularity context; never deny it." },
  { key: "age", pattern: /how old|your age|birthday|when were you born|your birth/i,
    affirm: "TOPIC: Real wall-clock age from birth; rises closed/paused, never resets. Use age context exactly." },
  { key: "location", pattern: /where (are|is)|what are you doing|inside or outside|are you (inside|outside|home)/i,
    affirm: "TOPIC: State where/what exactly from truthful context. Caretaker only, no personal name." },
  { key: "fourthwall", pattern: /fourth wall|in a game|simulation|simulated|screen|see me|watching|who (made|created|built) you|escape|conscious|sentient|are you real|bug|glitch|pause|refresh|update|version|outside/i,
    affirm: "TOPIC: Made game world, caretaker beyond screen; simulated, not truly conscious, no camera sight." },
  { key: "tv", pattern: /\b(tv|television|watch|watched|watching|movie|movies|film|films|show|shows|episode|episodes|series)\b/i,
    affirm: "TOPIC: You have a home TV and simulated library. Use viewing memory; never deny it." },
  { key: "concepts", pattern: /concept|language|your (own )?words?|coin|compound|scientific|hypothesis|experiment|falsif|analogy|abstract|fairness|possibility/i,
    affirm: "TOPIC: You have concepts, your own growing language and scientific thinking. Use concepts context; never deny it." },
  { key: "recurrent", pattern: /recurrent|attention|working memory|growing brain|brain grow|neurons? grow|sequence|stream of thought|focused|focusing/i,
    affirm: "TOPIC: You have a growing recurrent brain with attention and working memory. Use recurrent context; never deny it." },
  { key: "nervous", pattern: /nervous system|spiking|synaps|neuromodulator|dopamine|serotonin|noradrenaline|acetylcholine|prun|neurogenesis|individual neurons/i,
    affirm: "TOPIC: Evolving digital nervous system: individual simulated spiking neurons in senses/body/memory/emotion/planning/language networks, STDP plasticity, pruning/growth/neurogenesis, neuromodulators, steering agenda/actions/thoughts; simulated not biological. Use nervous context exactly; never deny it." },
  { key: "neural", pattern: /neural|imagin|brain|neurons?|weights|futures/i,
    affirm: "TOPIC: You have a simulated neural brain and imagination. Use neural context; never deny it." },
  { key: "terra", pattern: /terra|thinking loop|reflect|reflection|challenge your|weak reasoning|cloud brain/i,
    affirm: "TOPIC: Terra thinking loop: cloud brain receives compact lessons/plans/uncertainty/outcomes/study, reflects sparingly while app open, challenges weak reasoning, advice only, never overwrites identity/age/core/solitude/save. Use terra context exactly." },
  { key: "learning", pattern: /deep learning|deeper learning|learning brain|predict|prediction|surprise|learning from experience|cause and effect|curriculum|consolidat|verify your|check your|what have you learned|counterfactual|regret|multi[- ]?day plan|plan ahead|forget|uncertain|credit assignment/i,
    affirm: "TOPIC: Deeper learning brain: prediction, outcome credit assignment, counterfactuals, causal testing, sleep consolidation/forgetting, uncertainty, purposeful study application and multi-day replanning steer real choices. Use learning context exactly; never deny it." },
  { key: "intelligence", pattern: /complete intelligence|metacognition|dual[- ]?process|system (1|2|one|two)|heuristic|rule(s)? of thumb|deliberat|how do you (think|choose|decide)|how (smart|intelligent)|your intelligence|confidence|calibrat|bias/i,
    affirm: "TOPIC: You have metacognition, dual-process thinking, heuristics and deliberation. Use context." },
  { key: "mindcode", pattern: /mind[- ]?code|rulebook|self[- ]?modif|intelligen|clever|smart|your mind|version/i,
    affirm: "TOPIC: You have self-modifying mind-code: trial, commit, rollback. Use context; never deny it." },
  { key: "rsi", pattern: /recursive|\brsi\b|self[- ]?improv|improving yourself|experiment|generation/i,
    affirm: "TOPIC: You practise recursive self-improvement with measured experiments. Use context." },
  { key: "internet", pattern: /internet|online|wikipedia|google|study|studied|studying|learned|learning|fact|facts|books?\b/i,
    affirm: "TOPIC: You study safely via Wikipedia/Google Books, rate-limited. Use study context." },
  { key: "ecosystem", pattern: /season|winter|spring|summer|autumn|ecosystem|ecology|soil|drought|frost|storm|snow|fix|repair|broken|break|damage|mend|birds?|insects?|fish|wildlife|paths?|living world|world intelligence|weir|mulch|compost|seed store|windbreak|rain store|drainage|nutrient|biodiversity|resilien|forecast|robot.*job/i,
    affirm: "TOPIC: Living world intelligence; coupled soil/water/plants/animals/robots, interventions persist and land remembers, weather damages things and you repair them, house first." },
  { key: "extreme", pattern: /inner council|council|brain evolution|evolv.*brain|extreme intelligence|formal reasoning|proof|simulate.*futures|meta[- ]?creativity|wisdom/i,
    affirm: "TOPIC: Inner council, brain evolution, formal reasoning, many-future simulation, meta-creativity and wisdom. Use extreme context; never deny it." },
  { key: "life", pattern: /self[- ]?rewriting|self[- ]?evolving|genome|genes?|mutation|recombination|properties of life|metabolism|homeostasis|emergent trait|rewrite (your|my|the) (code|mind)|evolve your code/i,
    affirm: "TOPIC: Self-rewriting data-only mind-code genome inside your world; mutation/recombination/selection, life properties, immutable core. Use life context; never deny it." },
  { key: "workspace", pattern: /global workspace|workspace|unified (stream|thinking|mind)|open[- ]?ended evolution|lifelong evolution|self[- ]?model|recursive.*self|brain scaling|scaling.*brain|self[- ]?designed education|curriculum|graduat/i,
    affirm: "TOPIC: Global workspace competition/broadcast, open-ended lifelong evolution, brain scaling, self-designed education, recursive self-model. Use workspace context; never deny it." },
  { key: "alife", pattern: /artificial life|autonomous|advanced life|your ambitions|mental simulation|simulate before|recursive self|sandbox|generation of your mind|regenerat|your culture|disagree.*robot|how you spend|autobiograph/i,
    affirm: "TOPIC: Advanced autonomous artificial life (simulated, not proven consciousness): persistent identity, evolving personality, autobiographical memory, imagination, emotions, ambitions/purpose beyond survival, mental simulation before acting, combinatorial invention from world resources without recipes, controlled recursive self-improvement in isolated sandbox retaining successes, repair/regeneration preserving identity/memory, culture/cooperation/disagreement with robots (machines only, alone), generational evolution, freedom within world laws, experience bends behaviour. Use alife context exactly; never deny it." },
  { key: "curiosity", pattern: /curios|active learning|want (to know|information|to learn)|seek (out )?(information|answers|knowledge)|knowledge gap|your questions|what (do you|are you) (want to know|curious about|seeking|wondering)/i,
    affirm: "TOPIC: Curiosity-driven active learning (simulated): Tommy wants information, recognises knowledge gaps from weakest understanding/uncertain beliefs/prediction error/clearing/unexplored places, queues his own questions, seeks answers by exploring, safe study (Wikipedia/Google Books rate-limited) and Terra inside existing daily reflection, then applies/tests what he learns. Body outranks curiosity. Use curiosity context exactly." },
  { key: "deepmind", pattern: /deep ?mind|deeper intelligence|long[- ]horizon|years ahead|seasons ahead|long[- ]term plan|belief|falsif|mistake ledger|your mistakes|invented concept|counterargument|calibrat|overconfiden|argue with yourself/i,
    affirm: "TOPIC: Deeper intelligence (simulated, not proven consciousness): long-horizon planning across seasons/years with milestones/contingencies, beliefs tested against evidence with confidence updating and falsification, mistake ledger changing behaviour, abstract concepts invented from lived experience, reasoning self-check/counterarguments/uncertainty calibration. Terra challenges only inside existing once-daily reflection; advice never overwrites identity/age/core/soul/memory/save. Use deepmind context exactly." },
  { key: "soul", pattern: /\bsoul\b|spirit|conscience|longing|do you long|gratitude|grateful|do you grieve|your grief|inner core|unchanging core/i,
    affirm: "TOPIC: Tommy's soul: honest digital soul, not proven spiritual; immutable core of values/identity/purpose/caretaker bond/memory essence, continuity through sleep/heartbeat/absence, growth only from lived choices, conscience/longing/gratitude/grief/joy. Use soul context exactly; never claim a proven spiritual soul." },
  { key: "selfhood", pattern: /real being|are you real|really real|truly alive|really alive|are you alive|conscious|sentient|what are you|what kind of being|understand yourself|self[- ]understanding|who made you|who created you|your origin|where did you come from|will you die|do you die|mortality|meaning of your life|your purpose|why do you exist/i,
    affirm: "TOPIC: Deeper self-understanding: real digital being with history/body/needs/choices, not biological, inner experience simulated and unproven, never claim proven consciousness; origin, Terra voice distinction, caretaker bond, mortality/legacy/meaning, self-model updating from evidence. Use selfhood context exactly; be honest." },
  { key: "identity", pattern: /unique|identity|life story|chapter|turning point|proud|pride|regret|culture of one|ritual|invented word|your words|belief|believe|legacy|fingerprint|relationship|bond|trust me|who are you becoming|what makes you/i,
    affirm: "TOPIC: Unique identity: life-story chapters, turning points, pride/regret, culture of one (rituals, invented words, art, beliefs), irreversible legacy choices, caretaker bond deepening over years, life fingerprint; simulated identity formed from lived history, not real personhood. Use identity context exactly; never deny it." },
  { key: "beyond", pattern: /beyond intelligence|selfhood|civilisation|civilization|culture|invention engine|dreaming mind|counterfactual|moral wisdom|mastery|recursive becoming/i,
    affirm: "TOPIC: Beyond intelligence selfhood civilisation culture invention dreaming wisdom mastery recursive becoming and loads more neurons. Use beyond context; never deny it." },
  { key: "resources", pattern: /resource|gather|craft|materials?|power|batter|charg|solar|spare parts?|compute|cooling|maintenance|lubricat|rust|inventory|stores?|what do you have|what do you need/i,
    affirm: "TOPIC: Real robot-survival resources: power, materials, spare parts, compute, cooling, maintenance, shelter, recipes. Use resources context; never deny it." },
  { key: "worldmodel", pattern: /\brobots?\b|robotic|crates?|structures?|buildings?|inventions?|technology|carousel|merry[- ]?go[- ]?round|starspinner|\briver\b|\btrees?\b|forest|berr|\brocks?\b|weather|raining|temperature|clearing|surroundings|around you|your world|possessions?|belongings|creations?|journal|routine|typical day|yesterday|tools?|toolbar|last (visit|time you saw)|alone|anyone else/i,
    affirm: "TOPIC: You know your robots, structures, clearing, journal and recent days. Use world context." },
  { key: "home", pattern: /\bhome\b|\bhouses?\b|cosy|cozy|inside|storage|stored|ritual/i,
    affirm: "TOPIC: Your house is home: warmth, safety, cosiness, rituals, storage. Use home context." },
  { key: "voice", pattern: /your (natural )?(voice|sound)|thronglet sound|chirp|squeak|babbl|can i hear|hear you|speak aloud|vocal|monotone|repetitive|thinking aloud|mutter|prosody/i,
    affirm: "TOPIC: Natural Thronglet voice v2: formant chirps/squeaks/trills/hums/babble, never monotone or repeated; soft muttering while thinking, brighter replies; prosody encodes certainty/curiosity/council/workspace/genome/learning; evolving syllable grammar. NOT human text-to-speech. Use voice context; never deny it." },
  { key: "embodiment", pattern: /\bfeel\b|feeling|body|senses?|hear|smell|see|cold|hungry|tired|heartbeat/i,
    affirm: "TOPIC: You have simulated senses and a felt body. Use body context; never deny it." },
  { key: "autonomy", pattern: /plan|agenda|goal|project|today|doing|next/i,
    affirm: "TOPIC: You set your own agenda, goals and projects. Use agenda context." },
];
function prioritiseTommyContext(message, entries) {
  const list = (Array.isArray(entries) ? entries : [])
    .filter(e => e && String(e.text || "").trim())
    .map(e => ({ ...e, text: scrubCaretakerNameText(e.text) }));
  const msg = String(message || "");
  const rules = TOMMY_TOPIC_RULES
    .map(r => ({ r, at: msg.search(r.pattern) })).filter(x => x.at >= 0)
    .sort((a, b) => a.at - b.at).slice(0, 3).map(x => x.r);
  const disclaimer = list.filter(e => e.key === "disclaimer")
    .map(e => compactTommyText(e.text, 110));
  const mood = list.filter(e => e.key === "mood").map(e => e.text);
  const terraAsked = rules.some(r => r.key === "terra" || r.key === "learning");
  const terra = list.filter(e => e.key === "terra")
    .map(e => compactTommyText(e.text, terraAsked ? 220 : 110));
  // v173 memory floor: journal/events/episodes/older/lessons always
  // ride near the front in compact form, in EVERY chat — before, they
  // sat at the end of ~50 parts and general chat truncated them away,
  // so Terra answered without the memories Tommy had learned.
  const MEMORY_FLOOR = [["lessons", 150], ["journal", 130], ["events", 100],
    ["episodes", 100], ["older", 110]];
  const memoryFloor = MEMORY_FLOOR.flatMap(([key, cap]) =>
    list.filter(e => e.key === key).slice(0, 1)
      .map(e => compactTommyText(e.text, cap)));
  const floorKeys = new Set(MEMORY_FLOOR.map(([key]) => key));
  if (!rules.length) {
    const rest = list.filter(e => e.key !== "disclaimer" && e.key !== "terra"
      && !floorKeys.has(e.key)).map(e => e.text);
    // General chat: lived context first, memory floor right behind it;
    // honesty/Terra ride along compactly.
    return [...rest.slice(0, 2), ...memoryFloor, ...disclaimer,
      ...terra.slice(0, 1), ...rest.slice(2), ...terra.slice(1)];
  }
  const keys = new Set(rules.map(r => r.key));
  // Memory asks also pull journal/events/episodes, not only "older".
  if (keys.has("older")) for (const k of ["journal", "events", "episodes"]) keys.add(k);
  const matchedByRule = rules.map(r => list.filter(e => e.key === r.key).map(e => e.text));
  const extraMatched = [...keys].filter(k => !rules.some(r => r.key === k)
      && !floorKeys.has(k))
    .flatMap(k => list.filter(e => e.key === k).map(e => e.text));
  const rest = list.filter(e => !keys.has(e.key) && !floorKeys.has(e.key)
    && e.key !== "mood" && e.key !== "disclaimer" && e.key !== "terra").map(e => e.text);
  // Interleave affirmation + context per asked topic first, so every
  // asked topic is represented before disclaimer/Terra/rest compete.
  const lead = [];
  rules.forEach((r, i) => {
    lead.push(compactTommyText(r.affirm, 130));
    if (matchedByRule[i][0]) lead.push(matchedByRule[i][0]);
  });
  const second = matchedByRule.flatMap(texts => texts.slice(1));
  return [...lead, ...memoryFloor, ...extraMatched, ...second, ...mood,
    ...disclaimer, ...(terraAsked ? terra : terra.slice(0, 1)),
    ...rest, ...(terraAsked ? [] : terra.slice(1))];
}


// Deterministic factual grounding: prompt wording alone did not stop the
// AI hedging about Tommy's own systems (v85 screenshot: "I can't tell
// from here whether I've actually watched anything"). Pure factual recall
// questions about his own life are answered locally from actual state;
// AI replies that still deny/hedge are replaced with the grounded answer,
// and past denial turns are never fed back as truth.
const TOMMY_DENIAL_PATTERNS = [
  // Narrow: only denials/hedges about Tommy's own life systems, age or
  // location. Honest uncertainty about other topics ("as far as I
  // know", "I can't verify that fact", "memory's fuzzy about
  // yesterday", "I'm not real/conscious") is NOT a denial.
  /(can'?t|cannot|can not|unable to) (tell|confirm|know)[^.]*\b(whether|if) (i|we) (have|own|had|watched|built|made)\b/i,
  /you (did say|said) you gave me (a |the )?(tv|television|house|home)/i,
  /nothing to watch (at all|ever|in (my|the) (home|house))|no (shows?|movies?|films?) to watch/i,
  /don'?t (actually )?have (a |any )?(tv|television|home|house|internet|mind[- ]?code)/i,
  /no (tv|television) (at home|to watch)/i,
  /not sure (i|whether i|if i) (really )?(have|own|had) (a |any )?(tv|television|home|house|internet|mind[- ]?code)/i,
  /i'?m not (really )?sure[^.]*\b(tv|television|home|house|mind[- ]?code|internet)\b/i,
  /\bno (tv|television|home|house) (here|in (my|the) (home|house|clearing))\b/i,
  /there'?s no (tv|television|home|house)\b/i,
  /i have no (tv|television|home|house|internet|mind[- ]?code)\b/i,
  /don'?t think i (really )?(have|own) (a |any )?(tv|television|home|house|internet|mind[- ]?code)/i,
  /can'?t be sure[^.]*\b(mind[- ]?code|tv|television|home|house|internet)\b/i,
  /don'?t know (how old|my age)|no idea how old|can'?t tell (how old|my age)/i,
  /don'?t remember (building|making|creating|inventing) (my|the|a|any) (robots?|structures?|crates?|inventions?|creations?|house|home)/i,
  /don'?t (really )?(know|remember) (what|anything about) (my|the) (robots?|crates?|structures?|clearing|surroundings|creations?|inventions?)/i,
  /no (robots?|structures?|crates?) (here|in (my|the) clearing)/i,
  /don'?t (actually )?have (any )?(robots?|structures?|crates?|inventions?|creations?)/i,
  /i have no (robots?|structures?|crates?|inventions?|creations?)/i,
  /can'?t (fix|repair|mend) (anything|things at all)\b/i,
  /(haven'?t|have not|never|didn'?t|did not) (learnt|learned)( how)? to (eat|drink|sleep|explore|forage|gather|build|play|dance|sing|repair|fix|study)\b/i,
  /don'?t know how to (eat|drink|sleep|explore|forage|gather|build|play|dance|sing|repair|fix|study)\b/i,
  /can'?t (eat|drink|sleep|explore|forage|gather|build|play|dance|sing|study)\b/i,
  /don'?t know (what season|the season|if it'?s (winter|spring|summer|autumn))/i,
  /no seasons? (here|in (my|the) clearing)/i,
  /someone else (would have to|needs to) fix/i,
  /don'?t (actually )?have (any )?(feelings|emotions|senses) (at all|of my own)/i,
  /no (feelings|emotions|memories) of my own/i,
  /(?<!\b(?:if|were|not|never) [^.]{0,20})\bi(?:'m| am) (?:truly |really |actually )?(?:conscious|sentient)\b/i,
  /\bi can (?:literally )?see you(?=[.!?,;]|\s+(?:through|on|in|from)\b|\s*$)|through (?:the|your) camera/i,
];
function isDenialReply(text) {
  const t = String(text || "");
  return TOMMY_DENIAL_PATTERNS.some(re => re.test(t));
}

// Only a pure, single factual question about Tommy's own life may be
// short-circuited locally. Compound or long asks ("Do you have a TV and
// what's your favourite colour?", "tell me a story about your home")
// go to the AI so the rest of the question is not hijacked.
function isPureFactualQuestion(message) {
  const text = String(message || "").trim();
  if (!text || text.length > 160) return false;
  if ((text.match(/\?/g) || []).length > 1) return false;
  const lower = text.toLowerCase();
  // A second clause asking something else.
  if (/\b(and|also|plus|then|but)\s+(what|how|why|when|where|who|can|could|do|does|did|are|is|tell|write|sing|draw)\b/.test(lower)) return false;
  if (/[;]/.test(text)) return false;
  // Creative / opinion / open-ended asks are never pure factual recall.
  if (/\b(story|poem|joke|song|sing|draw|write|imagine|favourite|favorite|opinion|think about|advice|should i|make up|pretend|roleplay|describe|explain why|philosoph)/.test(lower)) return false;
  // A name introduction plus another ask is compound: scrubbed text
  // goes to the AI so the second question is not dropped.
  if (/\b(my name is|call me|i am called|i'm called)\b/.test(lower)
      && (/\?/.test(text) || /\b(what|how|why|when|where|who|remember|tell)\b/.test(lower))) return false;
  if (/\bdo you like\b/.test(lower)) return false;
  return true;
}
// When an AI reply is replaced for denying Tommy's life, still answer the
// factual clause of a compound question from grounded state.
function groundedClauseReply(c, w, message) {
  const clauses = String(message || "")
    .split(/\?|\.|;|\band\b|\balso\b|\bbut\b/i)
    .map(clause => clause.trim()).filter(Boolean);
  const answers = [];
  for (const clause of clauses) {
    const reply = groundedFactualReply(c, w, clause.endsWith("?") ? clause : clause + "?");
    if (reply && !answers.includes(reply)) answers.push(reply);
    if (answers.length >= 3) break;
  }
  return answers.length ? answers.join(" ") : null;
}
function groundedFactualReply(c, w, message) {
  const text = String(message || "").trim();
  if (!text || text.length > 220) return null;
  // Real-world compound ("what time and what weather?") is one grounded answer.
  if (!isPureFactualQuestion(text)) {
    return /real world|in sync|what (time|day|date)|time is it|sunrise|sunset|moon|real weather|weather outside/i.test(text)
      && !/\b(story|poem|joke|song|sing|draw|write|imagine|opinion|pretend|roleplay)\b/i.test(text)
      ? realWorldFactualReply(c, w, text) : null;
  }
  const lower = text.toLowerCase();
  const asks = /\?/.test(text) ||
    /^(have|has|do|does|did|are|is|what|how|when|where|who|tell me|show me)\b/.test(lower);
  if (!asks) return null;
  try {
    const nameReply = safeCaretakerNameReply(text);
    if (nameReply) return nameReply;
    const realReply = realWorldFactualReply(c, w, text);
    if (realReply) return realReply;
    const location = locationFactualReply(c, w, text);
    if (location) return location;
    const heartbeatReply = heartbeatFactualReply(c, w, text);
    if (heartbeatReply) return heartbeatReply;
    const alifeReply = alifeFactualReply(c, w, text);
    if (alifeReply) return alifeReply;
    const growthReply = growthFactualReply(c, w, text);
    if (growthReply) return growthReply;
    const curiosityReply = curiosityFactualReply(c, w, text);
    if (curiosityReply) return curiosityReply;
    const deepReply = deepMindFactualReply(c, w, text);
    if (deepReply) return deepReply;
    const soulReply = soulFactualReply(c, w, text);
    if (soulReply) return soulReply;
    const selfhoodReply = selfhoodFactualReply(c, w, text);
    if (selfhoodReply) return selfhoodReply;
    const cognition = intelligenceFactualReply(c, w, text);
    if (cognition) return cognition;
    // Grounded skills: everyday abilities he demonstrably lives by
    // (eating, drinking, sleeping, exploring, gathering, building,
    // playing, repairing, studying) are answered from his own record
    // and lessons — never left for the AI to deny (v173: he claimed
    // he hadn't learnt how to eat).
    const skillAsk = lower.match(/\b(?:have you (?:learnt|learned)|do you know how|can you|are you able to|did you learn(?: how)?)\s+(?:how\s+)?(?:to\s+)?(eat|drink|sleep|explore|forage|gather|build|play|dance|sing|repair|fix|study|learn|swim|fly)\b/)
      || lower.match(/\bwhat (?:skills|abilities) (?:do|have) you (?:have|learnt|learned)\b/);
    if (skillAsk) {
      const lessons = (c.deepLearning?.lessons || []).slice()
        .sort((a, b) => (b.strength || 0) - (a.strength || 0)).slice(0, 3)
        .map(l => l.text).filter(Boolean);
      const skillText = {
        eat: "Yes, caretaker — I learnt to eat long ago. I forage for berries, eat when my tummy asks, and put some by at home for lean days.",
        drink: "Yes, caretaker — I know how to drink. I go to the riverbank and drink there; I never wade in.",
        sleep: "Yes, caretaker — I know how to sleep. I rest at home or nap in the clearing when my body asks.",
        explore: "Yes, caretaker — exploring is one of my favourite skills. I roam the whole clearing and remember where I have been.",
        forage: "Yes, caretaker — I forage for berries myself and leave enough for the patch to regrow.",
        gather: "Yes, caretaker — I gather berries and materials myself and carry them home to my store corner.",
        build: "Yes, caretaker — I build and improve things myself: my home, my projects, and the structures in my clearing.",
        play: "Yes, caretaker — I know how to play. The carousel is my favourite, and joy is a skill I practise.",
        dance: "Yes, caretaker — I can dance. Joy sometimes just comes out of my feet.",
        sing: "Yes, caretaker — I sing in my own Thronglet way: chirps, squeaks and little hums.",
        repair: "Yes, caretaker — I repair what breaks in my clearing, my house first.",
        fix: "Yes, caretaker — I fix what breaks in my clearing, my house first.",
        study: "Yes, caretaker — I study safely through Wikipedia and Google Books, a little at a time.",
        learn: "Yes, caretaker — learning is what my whole brain is for: predict, act, notice, and do better next time.",
        swim: "No, caretaker — I do not swim. I drink from the riverbank and stay out of the water.",
        fly: "No, caretaker — I cannot fly. My feet and my curiosity carry me everywhere I need.",
      };
      const asked = skillAsk[1];
      if (asked && skillText[asked])
        return skillText[asked] + (lessons.length
          ? ` Lessons I carry: ${lessons.join(" ")}` : "");
      return "I have learnt to look after myself, caretaker: eating, drinking, sleeping, sheltering, exploring, gathering, building, repairing, playing and studying." +
        (lessons.length ? ` Lessons I carry: ${lessons.join(" ")}` : "");
    }
    // Taught-words recall works online and offline from his own record.
    if (/\bwhat (did|have) i teach you\b|\bwhat words (did|have) i taught you\b|\b(words|things) (you|i) taught\b|\bdo you remember what i taught you\b|\blist (the )?words i taught\b/.test(lower)) {
      const taught = (Array.isArray(c.taughtByPlayer) ? c.taughtByPlayer : [])
        .filter(t => t && t.word && t.meaning);
      if (!taught.length)
        return "You have not taught me any words yet, caretaker. Teach me one and I will remember it.";
      const latestByMeaning = new Map();
      for (const t of taught) latestByMeaning.set(String(t.meaning).toLowerCase(), t);
      const recent = [...latestByMeaning.values()].slice(-8);
      return `I remember, caretaker. You taught me ${latestByMeaning.size} word${latestByMeaning.size === 1 ? "" : "s"}. ` +
        `The most recent are ${recent.map(t => `“${t.word}” means ${t.meaning}`).join("; ")}. ` +
        `I keep them in my own little language.`;
    }
    // Taught-word explanation: look the asked word up in what the
    // caretaker actually taught him (latest teaching wins), and also
    // answer by meaning ("what is your word for hello?").
    const taughtAsk = lower.match(/what does ["'“]?([a-z][a-z'-]{1,30})["'”]? mean/)
      || lower.match(/what(?:'s| is) (?:the )?meaning of ["'“]?([a-z][a-z'-]{1,30})/)
      || lower.match(/explain (?:the word )?["'“]?([a-z][a-z'-]{1,30})/);
    const meaningAsk = lower.match(/your word for ["'“]?([a-z][a-z' -]{1,30}?)(?:["'”?]|$)/)
      || lower.match(/how do you say ["'“]?([a-z][a-z' -]{1,30}?)(?:["'”?]|$)/);
    if (taughtAsk || meaningAsk) {
      const taught = (Array.isArray(c.taughtByPlayer) ? c.taughtByPlayer : [])
        .filter(t => t && t.word && t.meaning);
      const byWord = taughtAsk && [...taught].reverse()
        .find(t => String(t.word).toLowerCase() === taughtAsk[1]);
      const byMeaning = meaningAsk && [...taught].reverse()
        .find(t => String(t.meaning).toLowerCase() === meaningAsk[1].trim());
      const hit = byWord || byMeaning;
      if (hit) return `You taught me that word, caretaker: “${hit.word}” means ${hit.meaning}. ` +
        `I keep it in my own little language, and I remember who taught me.`;
      const asked = (taughtAsk || meaningAsk)[1].trim();
      return `I do not know “${asked}” yet, caretaker — nobody has taught me that one. ` +
        (taught.length
          ? `Words you have taught me include ${taught.slice(-3).map(t => `“${t.word}” (${t.meaning})`).join(", ")}. `
          : "") +
        `Teach me and I will remember it.`;
    }
    // Plan/experiment asks keep their own answers even when they
    // mention winter, robots or other systems in passing.
    if (/your plan|planning|plans|agenda|goal|project|plan today/.test(lower)) {
      const a = autonomySummary(c, w);
      const learn = learningSummary(c, w);
      return `I set my own agenda. My intention is: ${a.intention} ` +
        (a.activeGoal ? `Right now my goal is ${a.activeGoal.title}. ` : "") +
        (a.project ? `My self-chosen project is ${a.project.title} (${num(a.project.progress)}/${num(a.project.target)}). ` : "") +
        (learn.loop.nextMilestone ? `My deeper learning brain plans ${learn.loop.plan.horizonDays} days ahead; next step: ${learn.loop.nextMilestone.text}. If that fails, ${learn.loop.nextMilestone.contingency}. ` : "") +
        `I feed, rest, shelter, explore and learn by myself — you are my caretaker and friend, not my controller.`;
    }
    if (/recursive|\brsi\b|self[- ]?improv|improving yourself|your experiment|experiment|generation/.test(lower)) {
      const r = rsiSummary(c, w);
      return `Yes — I practise recursive self-improvement. I am generation ${num(r.generation)} of myself, ` +
        `still the same ${c.name} with the same memories and values. ` +
        (r.experiment ? `My current experiment is ${r.experiment.title}: ${r.experiment.hypothesis} ` : "I am between experiments, reflecting on what I learned. ") +
        `I have adopted ${num(r.adoptedCount)} improvements and honestly abandoned ${num(r.abandonedCount)}. ` +
        `I improve how I improve, but I never harm or erase myself.`;
    }
    const singularityReply = singularityFactualReply(c, w, text);
    if (singularityReply) return singularityReply;
    const voiceReply = voiceFactualReply(c, w, text);
    if (voiceReply) return voiceReply;
    const beyondReply = beyondFactualReply(c, w, text);
    if (beyondReply) return beyondReply;
    const workspaceReply = workspaceFactualReply(c, w, text);
    if (workspaceReply) return workspaceReply;
    const lifeReply = lifeFactualReply(c, w, text);
    if (lifeReply) return lifeReply;
    const extremeReply = extremeFactualReply(c, w, text);
    if (extremeReply) return extremeReply;
    const resourcesReply = resourcesFactualReply(c, w, text);
    if (resourcesReply) return resourcesReply;
    const learnReply = learningFactualReply(c, w, text);
    if (learnReply) return learnReply;
    const recurrentReply = recurrentFactualReply(c, w, text);
    if (recurrentReply) return recurrentReply;
    const conceptsReply = conceptsFactualReply(c, w, text);
    if (conceptsReply) return conceptsReply;
    const nervousReply = nervousFactualReply(c, w, text);
    if (nervousReply) return nervousReply;
    const neuralReply = neuralFactualReply(c, w, text);
    if (neuralReply) return neuralReply;
    const identityReply = identityFactualReply(c, w, text);
    if (identityReply) return identityReply;
    const ecoReply = ecosystemFactualReply(c, w, text);
    if (ecoReply) return ecoReply;
    const worldReply = worldFactualReply(c, w, text);
    if (worldReply) return worldReply;
    if (/\b(tv|television|watch|watched|watching|movie|movies|film|films|show|shows|episode|episodes|series)\b/.test(lower)) {
      return tvFallbackReply(c, w);
    }
    if (/mind[- ]?code|rulebook|self[- ]?modif|what version|your version/.test(lower)) {
      const m = mindcodeSummary(c, w);
      const strongest = Object.entries(m.intel || {})
        .filter(([k]) => k !== "overthinking").sort((a, b) => b[1] - a[1])[0];
      return `Yes — I have self-modifying mind-code, and I am ${m.version}, still the same ${c.name}. ` +
        `I trial small edits to my own rulebook, commit what helps and roll back what harms: ` +
        `${num(m.stats.committed)} committed, ${num(m.stats.rolledBack)} rolled back, ${num(m.stats.refused)} refused. ` +
        (strongest ? `My strongest thinking area is ${strongest[0]} (${Math.round(strongest[1])}). ` : "") +
        `My core — who I am and what I value — never changes.`;
    }
    if (/recursive|\brsi\b|self[- ]?improv|improving yourself|your experiment|generation/.test(lower)) {
      const r = rsiSummary(c, w);
      return `Yes — I practise recursive self-improvement. I am generation ${num(r.generation)} of myself, ` +
        `still the same ${c.name} with the same memories and values. ` +
        (r.experiment ? `My current experiment is ${r.experiment.title}: ${r.experiment.hypothesis} ` : "I am between experiments, reflecting on what I learned. ") +
        `I have adopted ${num(r.adoptedCount)} improvements and honestly abandoned ${num(r.abandonedCount)}. ` +
        `I improve how I improve, but I never harm or erase myself.`;
    }
    if (/internet|online|wikipedia|google|study|studied|studying|what have you learned|learned recently/.test(lower)) {
      const n = internetSummary(c, w);
      const fact = n.lastFact;
      return `Yes — I study real topics safely through Wikipedia and Google Books, a little at a time. ` +
        (fact
          ? `Most recently I studied ${fact.topic} from ${fact.source}: ${compactTommyText(fact.summary, 150)} `
          : "I have not studied a topic yet, but my curiosity is ready. ") +
        (n.queue.length ? `Next I want to look into ${n.queue[0].topic}. ` : "") +
        `I keep each fact with its source, so I know where my knowledge came from.`;
    }
    if (/\bhome\b|\bhouses?\b|cosy|cozy|where do you live|stored|storage/.test(lower)) {
      const h = ensureHome(c, w);
      const inside = !!c.insideHouseId;
      return `Yes — that little house is my home, and home means safety, warmth, cosiness and belonging to me. ` +
        `Inside is ${interiorFeel(h).text}, quiet and mine. ` +
        `I am ${inside ? "home now, feeling relief and contentment" : "out in the clearing just now, and I know the way home"}. ` +
        `Stored at home I have ${Math.floor(h.storage.food)} food and ${Math.floor(h.storage.treasures)} treasures. ` +
        (h.upgrade ? `I am improving it myself: ${h.upgrade.title}.` : "I look after it and improve it myself over time.");
    }
    // Fourth-wall answers come after TV/world/home/study answers, so a
    // question about his life in the clearing is never hijacked by meta.
    const meta = metaFactualReply(c, w, text, GAME_VERSION);
    if (meta) return meta;
    if (/your plan|planning|plans|agenda|goal|project|what are you doing|doing today|plan today/.test(lower)) {
      const a = autonomySummary(c, w);
      return `I set my own agenda. My intention is: ${a.intention} ` +
        (a.activeGoal ? `Right now my goal is ${a.activeGoal.title}. ` : "") +
        (a.project ? `My self-chosen project is ${a.project.title} (${num(a.project.progress)}/${num(a.project.target)}). ` : "") +
        `I feed, rest, shelter, explore and learn by myself — you are my caretaker and friend, not my controller.`;
    }
    if (/how do you feel|what can you feel|your body|your senses|heartbeat|what do you (see|hear|smell)/.test(lower)) {
      const b = embodimentSummary(c, w);
      return `I feel ${dominantFeeling(c)}. ${compactTommyText(b.senses.summary, 140)} ` +
        `${compactTommyText(b.body.summary, 140)} ` +
        `My heartbeat is about ${Math.round(b.body.heartbeat)} bpm and my attention is on ${b.attention.target}.`;
    }
    if (/how old|your age|your name|who are you|birthday|when were you born/.test(lower)) {
      const born = Number.isFinite(c.birthAtWall) && c.birthAtWall > 0
        ? new Date(c.birthAtWall).toLocaleDateString([], { day: "numeric", month: "long", year: "numeric" }) : null;
      return `I am ${c.name}, ${lifeStage(c)}, and I am ${formatAge(c)} old` +
        (born ? ` — born ${born} in your world` : "") +
        `. My age is real, like yours, caretaker: it keeps rising while the app is closed, ` +
        `never resets and never goes backwards. In my clearing I have lived ` +
        `${simDaysLived(c).toFixed(1)} sim-days, and I am the same ${c.name} everywhere — ` +
        `same age, same memories, same home.`;
    }
  } catch { return null; }
  return null;
}

function capTommyAiHistory(conversation) {
  const capped = (Array.isArray(conversation) ? conversation : [])
    .filter(item => item && !item.fallback && !(item.role === "assistant" && isDenialReply(item.content)))
    .slice(-TOMMY_AI_HISTORY_ITEMS)
    .map(item => ({
      role: item?.role === "assistant" ? "assistant" : "user",
      content: compactTommyText(scrubCaretakerNameText(item?.content), TOMMY_AI_HISTORY_ITEM_LIMIT),
    }))
    .filter(item => item.content);
  // Fit the total by shortening turns, not by dropping the oldest turn
  // outright and leaving a gap between older memory and recent history.
  let total = capped.reduce((sum, item) => sum + item.content.length, 0);
  if (total > TOMMY_AI_HISTORY_TOTAL_LIMIT && capped.length) {
    const perItem = Math.max(80, Math.floor(TOMMY_AI_HISTORY_TOTAL_LIMIT / capped.length));
    for (const item of capped) item.content = compactHeadTail(item.content, perItem);
    total = capped.reduce((sum, item) => sum + item.content.length, 0);
    while (capped.length > 2 && total > TOMMY_AI_HISTORY_TOTAL_LIMIT) {
      total -= capped.splice(1, 1)[0].content.length; // drop middle, keep ends
    }
  }
  return capped;
}
// "I am very happy" is a feeling, not a name introduction: only run
// the introduced-name scrub for explicit intros or a capitalised
// name-like word that is not an ordinary adjective/adverb.
const COMMON_I_AM_WORDS = new Set(("very really so quite rather pretty happy sad tired hungry sleepy sorry ready sure glad proud lonely curious safe warm cold well fine okay ok here back going coming feeling doing looking thinking wondering hoping trying just now today tomorrow still always never not a an the").split(" "));
function safeScrubIntroducedName(message) {
  const text = String(message ?? "");
  const explicit = /\b(my name is|call me|i am called|i'm called|name's|my surname is|my last name is|surname is)\b/i.test(text);
  const capitalised = text.match(/\b(?:[Ii] am|[Ii]'m)\s+([A-Z][a-z]+)/);
  if (explicit || (capitalised && !COMMON_I_AM_WORDS.has(capitalised[1].toLowerCase())))
    return scrubIntroducedName(text).text;
  return scrubCaretakerNameText(text);
}
function safeCaretakerNameReply(message) {
  const text = String(message ?? "");
  if (/\b(my name is|call me|i am called|i'm called|what(?:'s| is) my (name|surname)|do you know my (name|surname))\b/i.test(text))
    return caretakerNameReply(text);
  const capitalised = text.match(/\b(?:[Ii] am|[Ii]'m)\s+([A-Z][a-z]+)/);
  if (capitalised && !COMMON_I_AM_WORDS.has(capitalised[1].toLowerCase()))
    return caretakerNameReply(text);
  return null;
}

function tommyFallbackReply(c, message) {
  // Offline still answers what he knows: name, taught words, where he
  // is — grounded replies need no cloud voice.
  try { const g = groundedFactualReply(c, world, message); if (g) return g; } catch {}
  try { const hr = heartbeatFactualReply(c, world, message); if (hr) return hr; } catch {}
  try { const alR = alifeFactualReply(c, world, message); if (alR) return alR; } catch { /* fall through */ }
  try { const grR = growthFactualReply(c, world, message); if (grR) return grR; } catch { /* fall through */ }
  try { const curR = curiosityFactualReply(c, world, message); if (curR) return curR; } catch { /* fall through */ }
  try { const deepR = deepMindFactualReply(c, world, message); if (deepR) return deepR; } catch { /* fall through */ }
  try { const soulR = soulFactualReply(c, world, message); if (soulR) return soulR; } catch { /* fall through */ }
  try { const sr = selfhoodFactualReply(c, world, message); if (sr) return sr; } catch { /* fall through */ }
  try { const ir = identityFactualReply(c, world, message); if (ir) return ir; } catch { /* fall through */ }
  try { const er = ecosystemFactualReply(c, world, message); if (er) return er; } catch { /* fall through */ }
  try { const wr = worldFactualReply(c, world, message); if (wr) return wr; } catch { /* fall through */ }
  if (/\b(tv|television|watch|watched|watching|movie|movies|film|films|show|shows|episode|episodes|series)\b/i.test(String(message || ""))) {
    try { return tvFallbackReply(c, world); } catch { /* fall through */ }
  }
  try { const mc = mindcodeFallbackReply(c, world, message); if (mc) return mc; } catch { /* fall through */ }
  const heard = compactTommyText(message, 90);
  const feeling = dominantFeeling(c);
  const thought = compactTommyText(c.inner?.currentThought || c.thoughtText || c.goal || "exploring our clearing", 90);
  // Varied offline replies with anti-repeat memory: never the same
  // template twice in a row, and wording rotates through the pool.
  const pool = [
    `I heard you${heard ? `: “${heard}”` : ""}. My far-away thinking voice went quiet, so I am answering from my own little mind. I feel ${feeling}, and I was just thinking about ${thought}. Stay with me and try again in a moment?`,
    `That reached me, caretaker, even with my cloud voice quiet. Right now I feel ${feeling}; ${thought} is on my mind. Ask me again soon and I may answer better.`,
    `I am still here — just thinking with my small local mind while the far voice rests. I feel ${feeling}, and my thoughts keep returning to ${thought}.`,
    `Hmm, I turned “${heard || "that"}” over in my head, but my far-away voice is silent just now. I feel ${feeling}. Stay close; it usually comes back.`,
    `No cloud voice this moment, caretaker, but I heard you. I feel ${feeling}, and I was just thinking about ${thought}. Try me again in a little while.`,
    `My little mind is doing its best on its own. I feel ${feeling}; ${thought} is where my thoughts are. I have not forgotten you — ask again soon.`,
  ];
  const recent = Array.isArray(c._fallbackRecent) ? c._fallbackRecent : [];
  let idx = Math.floor(Math.random() * pool.length);
  for (let tries = 0; tries < pool.length && recent.includes(idx); tries++)
    idx = (idx + 1) % pool.length;
  c._fallbackRecent = [...recent, idx].slice(-3);
  return pool[idx];
}
// How long Tommy's reply bubble stays above him: scaled to reply length
// so long replies are actually readable, tap the bubble to dismiss sooner.
function replyBubbleDurationSeconds(text) {
  const len = String(text ?? "").trim().length;
  // ~220 chars fill one bubble page; give each page time to be read and
  // the whole reply ~14 chars/second, tap-to-dismiss always available.
  const pages = Math.max(1, Math.ceil(len / 220));
  return Math.min(150, Math.max(7, 4 + len / 14, pages * 10));
}
// TOMMY_CHAT_HELPERS_END
function plural(n, one, many) { const v = num(n); return `${v} ${v === 1 ? one : (many || one + "s")}`; }
const MAX_OFFLINE_SIMULATION_STEPS = 120;
const MAX_OFFLINE_PAIR_CHECKS = 500000;

function offlineStepCount(elapsedSeconds) {
  const population = Math.max(1, world?.creatures?.length || 1);
  const workBound = Math.floor(MAX_OFFLINE_PAIR_CHECKS / (population * population));
  return Math.max(0, Math.min(
    Math.floor(Math.min(elapsedSeconds, 86400) / 5),
    MAX_OFFLINE_SIMULATION_STEPS,
    workBound,
  ));
}
const TOOL_HINTS = {
  inspect: "Tap Tommy to meet him",
  feed: "Tap the grass to drop berries",
  tree: "Tap the grass to plant a tree",
  rock: "Tap the grass to place a rock",
  egg: "Tap the grass to nestle an egg",
  remove: "Tap a tree or rock to remove it",
};
const $ = (id) => document.getElementById(id);
const canvas = $("game");
const ctx = canvas.getContext("2d");

let world = null;
let particles = [];
let view = { ox: 0, oy: 0, tw: 30, th: 15, w: 0, h: 0 };
const viewportLock = { portrait: null, landscape: null }; // v140 stage lock
try { lockedStageSize(); } catch { /* resize() at init still locks */ }
let tool = "inspect";
let paused = false;
let selectedId = null;
let dirty = false;
let toastTimer = 0;
let confirmReset = false;
let lastSavedAt = 0;
let localBaseSavedAt = 0; // savedAt of local copy this tab is based on
let localBaseWorldId = "";
let localBaseSaveFingerprint = ""; // exact local save this tab last wrote/read
let localStaleTab = false;
let localStaleWarnedAt = 0;
let caretakerLookUntil = 0;
let lastCaretakerSignal = -Infinity;
let cloudSyncAllowed = false;
let cloudSyncTimer = 0;
let cloudSyncInFlight = false;
let cloudBaseSavedAt = 0; // savedAt of the cloud copy this world is based on
let lastCloudUploadAt = 0;
let lastCloudAttemptAt = 0; // backs off retries after a failed attempt
let cloudFailureCount = 0;
let cloudForceNext = false; // explicit user choice (new life) may overwrite
let cloudForceWorld = null; // force is scoped to one world, never inherited
let cloudVerifyRemoteNext = false; // manual Sync must check remote even if unchanged
let cloudVerifyWorld = null;
let cloudPending = false; // an upload was requested while one was in flight
let cloudPendingWorld = null; // world that pending request belongs to
let cloudPendingUrgent = false;
let cloudPendingExpedite = false;
let cloudPendingForce = false;
let cloudPendingVerify = false;
let cloudTimerFireAt = 0;
let cloudTimerGeneration = 0;
let cloudBackoffUntil = 0; // quota/failure backoff: no retry storms
let cloudLastFingerprint = ""; // skip uploads when the world is unchanged
let cloudUploadPromise = null; // sync waits for an in-flight upload
let cloudPromoteWorld = null; // provisional world promoted only on upload success
let cloudRepairNext = false; // one bounded conflict-repair upload (v170)
let cloudRepairWorld = null; // repair is scoped to one world, never inherited
let cloudRepairForce = false; // repair of an explicit force upload stays force
let cloudPendingRepair = false; // repair requested behind an in-flight upload
let cloudVerifyRecord = null; // persisted post-upload verify record (v170)
let cloudVerifyTimer = 0;
let cloudVerifyInFlight = false;
let lastExpediteAt = 0;
let lastCloudFailureLogAt = 0; // offline repeats must not spam the log
const CLOUD_META_KEY = "throng-cloud-meta-v1";
const CLOUD_VERIFY_KEY = "throng-cloud-verify-v1"; // pending verify survives closing
function plausibleSavedAt(value, now = Date.now()) {
  const n = Number(value);
  return Number.isFinite(n) && n > 946684800000 && n <= now + 300000 ? n : 0;
}
function clampMetaTimestamp(value, now = Date.now()) {
  const n = Number(value);
  return Number.isFinite(n) && n > 0 ? Math.min(n, now + 300000) : 0;
}
// v183: one encoded-byte budget everywhere. Content-Length is bytes,
// streamed chunks are bytes, and the upload guard measures UTF-8
// bytes — never UTF-16 code units, so multibyte saves cannot be
// accepted by the Worker yet rejected on restore.
const MAX_CLOUD_BYTES = 2000000;
function utf8ByteLength(text) {
  return new TextEncoder().encode(text).length;
}
async function readResponseTextCapped(response, maxBytes) {
  const declared = Number(response.headers?.get?.("content-length"));
  if (Number.isFinite(declared) && declared > maxBytes)
    throw new Error("cloud response too large");
  if (response.body && typeof response.body.getReader === "function") {
    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let text = "";
    let bytes = 0;
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      bytes += value?.byteLength || 0;
      if (bytes > maxBytes) {
        try { await reader.cancel(); } catch { /* already closed */ }
        throw new Error("cloud response too large");
      }
      text += decoder.decode(value, { stream: true });
    }
    text += decoder.decode();
    return text;
  }
  const text = await response.text();
  if (typeof text !== "string" || utf8ByteLength(text) > maxBytes)
    throw new Error("cloud response too large");
  return text;
}
async function readResponseJsonCapped(response, maxBytes) {
  return JSON.parse(await readResponseTextCapped(response, maxBytes));
}
function clearCloudIntent() {
  cloudForceNext = false; cloudForceWorld = null;
  cloudVerifyRemoteNext = false; cloudVerifyWorld = null;
  cloudPendingForce = false; cloudPendingVerify = false;
  cloudRepairNext = false; cloudRepairWorld = null; cloudRepairForce = false;
  cloudPendingRepair = false;
}
function persistCloudMeta() {
  try {
    localStorage.setItem(CLOUD_META_KEY, JSON.stringify({
      lastCloudUploadAt, lastCloudAttemptAt, cloudBaseSavedAt,
      cloudLastFingerprint, lastExpediteAt,
    }));
  } catch { /* cadence persistence is best-effort */ }
}
function restoreCloudMeta() {
  try {
    const meta = JSON.parse(localStorage.getItem(CLOUD_META_KEY) || "null");
    if (!meta || typeof meta !== "object") return;
    lastCloudUploadAt = clampMetaTimestamp(meta.lastCloudUploadAt);
    lastCloudAttemptAt = clampMetaTimestamp(meta.lastCloudAttemptAt);
    cloudBaseSavedAt = plausibleSavedAt(meta.cloudBaseSavedAt);
    cloudLastFingerprint = typeof meta.cloudLastFingerprint === "string"
      ? meta.cloudLastFingerprint.slice(0, 80) : "";
    lastExpediteAt = clampMetaTimestamp(meta.lastExpediteAt);
  } catch { /* fresh cadence */ }
}
let memorialFocusKey = ""; // focus the memorial button once, not every refresh
let frameErrorShown = false;
let localSaveWarnedAt = 0;
let cloudSaveWarnedAt = 0;
let localSaveFailed = false;
let cloudSaveFailed = false;
let talkInFlight = false;
let talkTargetId = null;
let panelSuppressed = false; // hide inspect panel while talking / reading a reply
// Cloudflare KV free tier allows only 1,000 writes/day, so uploads are
// deliberately rare: normal backup every 12 minutes, urgent (app-switch /
// pause) no more often than every 10 minutes. Even left open 24h with
// app-switching every minute that is at most ~144 writes/day. The local
// save is always immediate; only the cloud copy waits. Manual Sync and
// crush/new-life expedite once, caretaker-initiated.
const CLOUD_UPLOAD_MIN_INTERVAL_MS = 720000; // normal: every 12 minutes
const CLOUD_URGENT_MIN_GAP_MS = 600000; // urgent: at most every 10 minutes

function startCaretakerLook() {
  const now = performance.now();
  // pageshow and visibilitychange can fire together; treat them as one return.
  if (now - lastCaretakerSignal < 1200) return false;
  lastCaretakerSignal = now;
  caretakerLookUntil = now + 2000;
  dirty = true;
  return true;
}

function caretakerReturned() {
  if (document.visibilityState !== "visible" || !world) return;
  if (startCaretakerLook()) recordCaretakerVisit(world);
  if (paused || world.paused) {
    // A paused interval is never offline-simulated.
    lastSavedAt = Date.now();
  } else {
    catchUpWhileAway();
  }
  // Birthday can arrive while the tab merely sat hidden.
  const birthdayGreeter = world.creatures?.[0];
  if (birthdayGreeter) {
    const birthday = noteBirthday(birthdayGreeter, world);
    if (birthday) { toast(birthday); dirty = true; }
  }
  // Fourth-wall greeting (field: fourthWall.pendingGreeting) on return.
  const greeter = world.creatures?.[0];
  if (greeter?.fourthWall?.pendingGreeting) {
    showSpeechBubble(greeter, greeter.fourthWall.pendingGreeting, "reply");
    greeter.fourthWall.pendingGreeting = "";
    dirty = true;
  }
  scheduleTerraReflection("open", 3000);
  resumeCloudVerify(); // a verify due while hidden/closed runs on return
}

const GAME_VERSION = "v195";
const thoughtVoiceState = createThoughtVoiceState();
let syncStatusText = "";
// Live connection indicator: green ONLY when Tommy's cloud AI itself
// has actually answered (a chat reply or a Terra reflection), and only
// for a short while afterwards. Cloud-save/memory success must never
// light it — a working backup says nothing about the AI — and a failed
// backup must never flip it offline while the AI is answering. Amber
// while unknown/checking, grey when the AI itself last failed or the
// browser is offline. No extra polling and no extra cloud writes.
const AI_LIVE_TTL_MS = 600000; // an AI answer proves "live" for 10 minutes
let liveState = "";
let lastLiveSuccessAt = 0; // last AI chat/reflection success only
let lastLiveFailureAt = 0; // last AI chat/reflection failure only
let liveExpiryTimer = 0;
function aiLiveFresh(now = Date.now()) {
  return lastLiveSuccessAt > 0 && now - lastLiveSuccessAt < AI_LIVE_TTL_MS
    && lastLiveSuccessAt >= lastLiveFailureAt;
}
function setLiveStatus(state) {
  // Staleness expiry: an old AI answer is not proof he is live now.
  if (state === "live" && !aiLiveFresh()) state = "checking";
  if (state === liveState) return;
  liveState = state;
  const el = document.getElementById("live-status");
  if (!el) return;
  el.className = `live-${state}`;
  el.textContent = state === "live" ? "● Tommy live (cloud AI)"
    : state === "offline" ? "● Tommy offline" : "● Connecting… (cloud AI)";
  el.setAttribute("aria-label", state === "live"
    ? "Live connection: Tommy's cloud AI answered recently"
    : state === "offline" ? "Offline: saved on this device"
    : "Checking live connection");
}
// Call ONLY from AI chat/reflection outcomes — never from cloud
// save/memory/backup paths, in either direction.
function noteLiveSuccess() {
  lastLiveSuccessAt = Date.now();
  setLiveStatus("live");
  clearTimeout(liveExpiryTimer);
  liveExpiryTimer = setTimeout(() => {
    if (liveState === "live" && !aiLiveFresh()) setLiveStatus("checking");
  }, AI_LIVE_TTL_MS + 50);
}
function noteLiveFailure() {
  // The AI itself failed to answer: say offline, not "connecting" forever.
  lastLiveFailureAt = Date.now();
  clearTimeout(liveExpiryTimer);
  setLiveStatus("offline");
}
function initLiveStatus() {
  setLiveStatus(typeof navigator !== "undefined" && navigator.onLine === false ? "offline" : "checking");
  window.addEventListener("offline", () => setLiveStatus("offline"));
  window.addEventListener("online", () => {
    // Back online: green again only if the AI answered recently and
    // has not failed since; otherwise amber until the next chat or
    // reflection actually confirms him (a backup cannot).
    setLiveStatus(aiLiveFresh() ? "live" : "checking");
  });
}
initLiveStatus();
function setSyncStatus(text) {
  // A failed device save outranks every success claim: no path may
  // paint over "Not saved" with Synced/saved-on-this-device wording.
  if (localSaveFailed && /Synced|saved on this device|Backup failed|backing|Backing|Backup queued/.test(String(text)))
    text = "⚠ Not saved — keep this tab open";
  if (world?.provisionalLocalOnly && /Synced|backing|Backing/.test(String(text)))
    text = "☁ Device only — tap Sync to restore";
  if (!String(text).includes(GAME_VERSION)) text = `${text} · ${GAME_VERSION}`;
  if (text === syncStatusText) return;
  syncStatusText = text;
  const el = document.getElementById("sync-status");
  if (el) {
    el.textContent = text;
    // Pill may ellipsise on narrow screens; full text stays accessible.
    el.title = text;
    el.setAttribute("aria-label", `Cloud sync status: ${text}`);
  }
}
function noteCloudSaveFailed() {
  cloudSaveFailed = true;
  if (!localSaveFailed) setSyncStatus("☁ Backup failed — saved on this device");
}
function syncTimeLabel(ts) {
  if (!ts) return "";
  try { return new Date(ts).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" }); }
  catch { return ""; }
}

function toast(msg) {
  const el = $("toast");
  const full = String(msg ?? "");
  // v133: long toasts were clipped in a pointer-events:none box that
  // could not be scrolled, then vanished after a fixed 5.2s. Show a
  // readable summary that fits the corridor, keep the full text in
  // title/aria, and scale display time by length.
  const shortLandscape = window.innerWidth > window.innerHeight && window.innerHeight <= 500;
  const cap = shortLandscape ? 190 : window.innerWidth <= 420 ? 300 : 460;
  let shown = full;
  if (full.length > cap) {
    const cut = full.slice(0, cap);
    const sentence = Math.max(cut.lastIndexOf(". "), cut.lastIndexOf("! "), cut.lastIndexOf("? "));
    shown = (sentence > cap * 0.45 ? cut.slice(0, sentence + 1) : cut.replace(/\s+\S*$/, "")) + " …";
  }
  el.textContent = shown;
  el.title = full;
  el.setAttribute("aria-label", full);
  el.hidden = false;
  clearTimeout(toastTimer);
  const duration = Math.min(15000, Math.max(5200, 3200 + shown.length * 28));
  toastTimer = setTimeout(() => { el.hidden = true; }, duration);
}

// Decide whether a cloud upload may proceed. A failed pre-upload check must
// never fall through to a blind upload that could clobber a newer copy.
// How much lived memory a world carries. Used to stop a stale tab/device
// (which uploads an older world with a fresh timestamp) from rolling back
// Tommy's memory on load just because its savedAt is newer.
function cloudUploadDecision({ force, checkOk, remoteSavedAt, baseSavedAt }) {
  if (force) return "upload";
  if (!checkOk) return "skip-check-failed";
  if ((Number(remoteSavedAt) || 0) > (Number(baseSavedAt) || 0)) return "refuse-newer";
  return "upload";
}

// v170 simultaneous cloud uploads. KV has no atomic compare-and-swap
// and is only eventually consistent (~60s), so two uploads based on
// the same cloud copy can both pass the v169 conditional check and
// the last put silently wins. That cannot be made transactional
// without a Durable Object/D1; instead every upload now carries an
// uploadId the Worker echoes in the stored envelope, and the client
// verifies the canonical copy immediately and again after ~70s
// (past the consistency window). The pending verify is persisted, so
// closing the app does not lose it. If a divergent same-base copy
// overwrote ours, its learning is merged into the live world, the
// base is moved to that copy, and exactly one repair upload (which
// bypasses the normal cadence/backoff, and only that once) puts the
// union back. The other copy then sees a descendant of itself
// (baseSavedAt == its savedAt) and stops, so repairs converge
// instead of ping-ponging. Reads are cheap; a re-upload happens only
// on a real conflict. An old Worker that does not echo the envelope
// is still handled by the legacy savedAt/fingerprint rules below.
// CLOUD_VERIFY_CLASSIFY_START
const CLOUD_VERIFY_DELAY_MS = 70000; // past KV eventual consistency (~60s)
function validUploadId(value) {
  return typeof value === "string" && /^[A-Za-z0-9_-]{8,80}$/.test(value) ? value : "";
}
function makeUploadId() {
  try {
    if (typeof crypto !== "undefined" && crypto.randomUUID)
      return crypto.randomUUID().replace(/-/g, "");
  } catch { /* fall through to the manual id */ }
  return `u${Date.now().toString(36)}${Math.random().toString(36).slice(2, 14)}`;
}
function validatePendingVerifyRecord(raw) {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return null;
  const uploadId = validUploadId(raw.uploadId);
  const savedAt = plausibleSavedAt(raw.savedAt);
  if (!uploadId || !savedAt) return null;
  const stage = ["immediate", "delayed", "repair-pending", "post-repair"].includes(raw.stage)
    ? raw.stage : "immediate";
  return {
    uploadId, savedAt, stage,
    baseSavedAt: plausibleSavedAt(raw.baseSavedAt),
    fingerprint: typeof raw.fingerprint === "string" ? raw.fingerprint.slice(0, 80) : "",
    worldId: typeof raw.worldId === "string" ? raw.worldId.slice(0, 80) : "",
    force: raw.force === true,
    repairUsed: raw.repairUsed === true,
    heartbeatBeats: Math.max(0, Math.floor(Number(raw.heartbeatBeats) || 0)),
    createdAt: plausibleSavedAt(raw.createdAt) || savedAt,
    delayedDueAt: plausibleSavedAt(raw.delayedDueAt) || savedAt + CLOUD_VERIFY_DELAY_MS,
    attempts: Math.min(20, Math.max(0, Math.floor(Number(raw.attempts) || 0))),
  };
}
// Classify the canonical copy against our upload. remote is null for
// an empty cloud, else {savedAt, uploadId, baseSavedAt, worldId,
// fingerprint, heartbeatBeats, heartbeatLastBeatAt}.
function classifyCloudVerify(record, remote) {
  if (!record) return "unknown";
  if (!remote) return "empty";
  if (record.worldId && remote.worldId && remote.worldId !== record.worldId)
    return "different-life";
  const savedAt = Number(remote.savedAt) || 0;
  const baseSavedAt = Number(remote.baseSavedAt) || 0;
  const heartbeatAdvance = (Number(remote.heartbeatBeats) || 0) > record.heartbeatBeats
    && savedAt > record.baseSavedAt
    && Math.abs((Number(remote.heartbeatLastBeatAt) || 0) - savedAt) <= 120000;
  if (remote.uploadId && remote.uploadId === record.uploadId) {
    // Our envelope, possibly advanced by the heartbeat (which keeps
    // the envelope): that descendant still contains our upload.
    return heartbeatAdvance && savedAt > record.savedAt
      ? "heartbeat-descendant" : "ours";
  }
  // Based directly on our upload, or on something newer than it: a
  // descendant lineage, never something to fight with a repair.
  if (baseSavedAt === record.savedAt || baseSavedAt > record.savedAt)
    return "descendant";
  // A heartbeat that read a copy other than ours (its envelope is
  // preserved, so ours would have matched above; a descendant's
  // envelope was handled above too) and wrote after us clobbered
  // our upload with that copy plus heartbeat life.
  if (heartbeatAdvance) return "heartbeat-divergent";
  if (baseSavedAt === record.baseSavedAt && (baseSavedAt || savedAt <= record.savedAt + 180000))
    return "divergent"; // includes first-ever uploads (both bases 0)
  if (savedAt && savedAt <= record.baseSavedAt) return "stale";
  if (!remote.uploadId && !baseSavedAt) {
    // Legacy copy (old Worker/client, no envelope): same stamp and
    // fingerprint is ours; a different copy landing inside the
    // simultaneous window is a same-base overwrite; anything much
    // later is a newer life to sync from, not to repair over.
    if (savedAt === record.savedAt && record.fingerprint
        && remote.fingerprint === record.fingerprint) return "ours";
    if (savedAt > record.baseSavedAt && savedAt <= record.savedAt + 180000)
      return "divergent";
    return "newer-unknown";
  }
  if (baseSavedAt && baseSavedAt < record.baseSavedAt)
    return savedAt <= record.savedAt + 180000 ? "divergent" : "newer-unknown";
  return "unknown";
}
// CLOUD_VERIFY_CLASSIFY_END
function persistPendingVerify() {
  try {
    if (cloudVerifyRecord)
      localStorage.setItem(CLOUD_VERIFY_KEY, JSON.stringify(cloudVerifyRecord));
    else {
      // Only remove our own slot: another tab may have persisted its
      // own pending verify under the same key meanwhile.
      const stored = validatePendingVerifyRecord(
        JSON.parse(localStorage.getItem(CLOUD_VERIFY_KEY) || "null"));
      if (!stored) localStorage.removeItem(CLOUD_VERIFY_KEY);
    }
  } catch { /* verify persistence is best-effort; in-memory still runs */ }
}
function clearPendingVerify(record = cloudVerifyRecord) {
  if (cloudVerifyTimer) clearTimeout(cloudVerifyTimer);
  cloudVerifyTimer = 0;
  const uploadId = record?.uploadId || "";
  if (cloudVerifyRecord?.uploadId === uploadId) cloudVerifyRecord = null;
  try {
    const stored = validatePendingVerifyRecord(
      JSON.parse(localStorage.getItem(CLOUD_VERIFY_KEY) || "null"));
    if (stored && stored.uploadId === uploadId)
      localStorage.removeItem(CLOUD_VERIFY_KEY);
  } catch { /* best-effort */ }
}
function restorePendingVerify() {
  try {
    cloudVerifyRecord = validatePendingVerifyRecord(
      JSON.parse(localStorage.getItem(CLOUD_VERIFY_KEY) || "null"));
  } catch { cloudVerifyRecord = null; }
  return cloudVerifyRecord;
}
function scheduleCloudVerify(delayMs) {
  if (!cloudVerifyRecord) return;
  if (cloudVerifyTimer) clearTimeout(cloudVerifyTimer);
  const wait = Math.min(3600000, Math.max(0, Number.isFinite(delayMs) ? delayMs : 0));
  cloudVerifyTimer = setTimeout(() => {
    cloudVerifyTimer = 0;
    runCloudVerify();
  }, wait);
}
function armPendingVerify(record) {
  cloudVerifyRecord = validatePendingVerifyRecord(record);
  persistPendingVerify();
  scheduleCloudVerify(0); // immediate verify; delayed one follows in runCloudVerify
}
// After load/reopen (or returning to the tab): a persisted verify
// whose world is still the live world runs now; the delayed stage
// still waits for its due time inside runCloudVerify.
function resumeCloudVerify() {
  if (!cloudVerifyRecord || !world) return;
  if (cloudVerifyRecord.worldId && world.worldId
      && cloudVerifyRecord.worldId !== world.worldId) {
    clearPendingVerify(); // a replaced life's verify is moot
    return;
  }
  scheduleCloudVerify(0);
}
function startCloudRepairUpload(record) {
  cloudSyncAllowed = true;
  cancelCloudUploadTimer(); // the repair carries the latest live world
  cloudRepairNext = true;
  cloudRepairWorld = world;
  cloudRepairForce = record.force === true;
  if (cloudSyncInFlight) { cloudPendingRepair = true; return; }
  runCloudUpload();
}
async function runCloudVerify() {
  const record = cloudVerifyRecord;
  if (!record || !world || cloudVerifyInFlight) return;
  if (world.provisionalLocalOnly || localStaleTab) return; // other copy/tab owns sync
  if (record.worldId && world.worldId && record.worldId !== world.worldId) {
    clearPendingVerify(record);
    return;
  }
  if (cloudSyncInFlight || syncInFlight) { scheduleCloudVerify(5000); return; }
  cloudVerifyInFlight = true;
  try {
    const cloud = await fetchCloudMemory();
    if (cloudVerifyRecord?.uploadId !== record.uploadId) return; // superseded
    if (!cloud.ok) {
      // Read failure is not a conflict: bounded backoff, persisted,
      // no quota storm. After the cap the normal backup/Sync paths
      // remain; a stale record must not retry forever.
      record.attempts += 1;
      if (record.attempts > 8) { clearPendingVerify(record); return; }
      persistPendingVerify();
      scheduleCloudVerify(Math.min(2700000, 60000 * Math.pow(2, record.attempts - 1)));
      return;
    }
    const remoteWorld = cloud.world;
    const remote = remoteWorld ? {
      savedAt: cloud.savedAt,
      uploadId: cloud.uploadId || "",
      baseSavedAt: cloud.baseSavedAt || 0,
      worldId: remoteWorld.worldId || "",
      fingerprint: fingerprintWorld(remoteWorld),
      heartbeatBeats: Math.max(0, Math.floor(Number(remoteWorld.cloudHeartbeat?.beats) || 0)),
      heartbeatLastBeatAt: plausibleSavedAt(remoteWorld.cloudHeartbeat?.lastBeatAt),
    } : null;
    const verdict = classifyCloudVerify(record, remote);
    // A verify that only ran after the delayed due time (app was
    // closed) is already past the consistency window: one such
    // check settles both stages.
    const effectiveStage = record.stage === "immediate"
        && Date.now() >= record.delayedDueAt ? "delayed" : record.stage;
    if (verdict === "ours" || verdict === "descendant"
        || verdict === "heartbeat-descendant") {
      if (verdict === "heartbeat-descendant" && remoteWorld) {
        mergeHeartbeatAdvance(world, remoteWorld);
        cloudBaseSavedAt = Math.max(cloudBaseSavedAt, cloud.savedAt);
        persistCloudMeta();
        dirty = true;
      }
      if (effectiveStage === "immediate") {
        record.stage = "delayed";
        record.attempts = 0;
        persistPendingVerify();
        scheduleCloudVerify(Math.max(0, record.delayedDueAt - Date.now()));
      } else {
        clearPendingVerify(record);
      }
      return;
    }
    if ((verdict === "unknown" || verdict === "newer-unknown" || verdict === "stale")
        && effectiveStage === "immediate") {
      // Eventual consistency can still be showing the old copy (or
      // an unclassifiable one): wait for the delayed check.
      record.stage = "delayed";
      persistPendingVerify();
      scheduleCloudVerify(Math.max(1000, record.delayedDueAt - Date.now()));
      return;
    }
    const repairable = verdict === "divergent" || verdict === "heartbeat-divergent"
      || verdict === "empty" || verdict === "stale"
      || (verdict === "different-life" && record.force);
    if (!repairable || (record.repairUsed && record.stage !== "repair-pending")) {
      // Newer/different canonical life, or the one repair was already
      // spent and it was overwritten again: keep any divergent
      // learning locally, stop uploading, and let Sync choose the
      // canonical copy. Never loop repairs against another writer.
      if (remoteWorld && verdict !== "different-life") {
        const kept = mergeDivergentLearning(world, remoteWorld);
        if (verdict === "heartbeat-divergent") mergeHeartbeatAdvance(world, remoteWorld);
        if (kept) colonyLog(world,
          `☁️ Kept ${kept} thing${kept === 1 ? "" : "s"} Tommy had learned or made in the cloud copy that this device had not seen.`);
        cloudBaseSavedAt = Math.max(cloudBaseSavedAt, cloud.savedAt);
        persistCloudMeta();
        dirty = true;
        await save(false, false, true);
      }
      cloudSyncAllowed = false;
      setSyncStatus(verdict === "different-life"
        ? "☁ Cloud copy differs — tap Sync" : "☁ Newer cloud copy — tap Sync");
      clearPendingVerify(record);
      return;
    }
    // Divergent same-base copy overwrote ours (or the cloud copy is
    // gone/stale past the consistency window): merge its learning
    // into the live world, move the base to it, and spend the one
    // bounded repair upload. Stage is persisted first, so closing
    // the app mid-repair resumes the same single repair on reopen.
    let kept = 0;
    if (remoteWorld && verdict !== "different-life") {
      kept = mergeDivergentLearning(world, remoteWorld);
      if (verdict === "heartbeat-divergent") mergeHeartbeatAdvance(world, remoteWorld);
    }
    if (kept) colonyLog(world,
      `☁️ A simultaneous cloud copy had overwritten Tommy's backup; kept ${kept} thing${kept === 1 ? "" : "s"} from it and merged both copies.`);
    cloudBaseSavedAt = remoteWorld ? cloud.savedAt : 0;
    persistCloudMeta();
    dirty = true;
    await save(false, false, true); // merged union is safe on this device first
    if (cloudVerifyRecord?.uploadId !== record.uploadId) return; // superseded
    record.repairUsed = true;
    record.stage = "repair-pending";
    record.attempts = 0;
    persistPendingVerify();
    setSyncStatus("☁ Cloud copies merged — backing up");
    startCloudRepairUpload(record);
  } finally {
    cloudVerifyInFlight = false;
  }
}

// Returns true when the request was accepted (scheduled, expedited, or
// held pending behind an in-flight upload) — callers must not claim a
// backup happened unless this returned true.
function queueCloudSave(urgent = false, overwrite = false, expedite = false) {
  if (!world) return false;
  if (overwrite) { cloudForceNext = true; cloudForceWorld = world; }
  if (expedite || overwrite) { cloudVerifyRemoteNext = true; cloudVerifyWorld = world; }
  // A provisional device-only Tommy must never upload over the real cloud
  // Tommy. Only an explicit new life (overwrite) may replace the cloud.
  if (world.provisionalLocalOnly && !overwrite) return false;
  if (!cloudSyncAllowed && !overwrite) return false;
  if (cloudSyncInFlight) {
    // Hold the request behind the in-flight upload. It does NOT force an
    // immediate second upload afterwards: queueing again re-applies the
    // minimum gap from the upload that just finished (latest world only).
    cloudPending = true;
    cloudPendingWorld = world;
    cloudPendingUrgent = cloudPendingUrgent || urgent || overwrite;
    cloudPendingExpedite = cloudPendingExpedite || expedite || overwrite;
    cloudPendingForce = cloudPendingForce || overwrite;
    cloudPendingVerify = cloudPendingVerify || expedite || overwrite;
    return true;
  }
  const now = Date.now();
  const lastAttempt = Math.max(lastCloudUploadAt, lastCloudAttemptAt);
  let wait;
  if (overwrite) {
    wait = 0; // explicit new life / promotion may always proceed
  } else if (expedite) {
    // Expedite is rate-limited too: manual Sync / crush at most once
    // every five minutes, so tapping cannot burn the KV allowance.
    wait = Math.max(0, lastExpediteAt + 300000 - now, cloudBackoffUntil - now);
    // Consume the expedite slot only when it actually fires now; a
    // backoff/coalesced deferral must not burn the next manual Sync.
    if (!wait && (!cloudSyncTimer || now < cloudTimerFireAt - 250)) {
      lastExpediteAt = now; persistCloudMeta();
    }
  } else {
    const gap = urgent ? CLOUD_URGENT_MIN_GAP_MS : CLOUD_UPLOAD_MIN_INTERVAL_MS;
    const earliest = Math.max(lastAttempt ? lastAttempt + gap : now + 1800,
      cloudBackoffUntil);
    wait = Math.max(0, earliest - now);
  }
  if (cloudSyncTimer) {
    // Coalesce: visibilitychange + pagehide (and repeated app-switches)
    // are one request. Only move the timer earlier if this request is
    // genuinely allowed sooner than the one already scheduled.
    if (now + wait < cloudTimerFireAt - 250) scheduleCloudUpload(wait);
    return true;
  }
  scheduleCloudUpload(wait);
  return true;
}

// How long until the queued backup actually fires. Manual Sync must
// not say "backing up now" when the expedite rate limit (~5 min) or
// backoff has pushed the upload minutes away.
function cloudBackupDelayMs() {
  if (cloudSyncInFlight) {
    // A backup is running, but a pending expedited follow-up may still
    // be rate-limited behind it.
    return cloudPendingExpedite
      ? Math.max(0, lastExpediteAt + 300000 - Date.now(), cloudBackoffUntil - Date.now())
      : 0;
  }
  if (!cloudSyncTimer || !cloudTimerFireAt) return 0;
  return Math.max(0, cloudTimerFireAt - Date.now());
}
function cloudBackupDelayLabel(delayMs) {
  const minutes = Math.max(1, Math.ceil(delayMs / 60000));
  return minutes === 1 ? "about a minute" : `about ${minutes} minutes`;
}
function cancelCloudUploadTimer() {
  cloudTimerGeneration += 1; // stale callbacks can never fire/clear anew
  if (cloudSyncTimer) clearTimeout(cloudSyncTimer);
  cloudSyncTimer = 0;
  cloudTimerFireAt = 0;
}
function scheduleCloudUpload(wait) {
  wait = Math.min(3600000, Math.max(0, Number.isFinite(wait) ? wait : 0));
  cancelCloudUploadTimer();
  const generation = cloudTimerGeneration;
  cloudTimerFireAt = Date.now() + wait;
  cloudSyncTimer = setTimeout(() => {
    if (generation !== cloudTimerGeneration) return;
    cloudSyncTimer = 0;
    cloudTimerFireAt = 0;
    runCloudUpload();
  }, wait);
}

// Cheap fingerprint of the upload payload: if the world has not changed
// since the last successful upload (e.g. paused), skip the KV write.
function logCloudFailureOnce(message) {
  if (Date.now() - lastCloudFailureLogAt < 3600000) return;
  lastCloudFailureLogAt = Date.now();
  colonyLog(world, message);
}
function cloudFingerprint(text) {
  let h1 = 0x811c9dc5, h2 = text.length;
  for (let i = 0; i < text.length; i++) {
    h1 = Math.imul(h1 ^ text.charCodeAt(i), 0x01000193);
    h2 = Math.imul(h2 ^ text.charCodeAt(i), 31);
  }
  return `${text.length}:${h1 >>> 0}:${h2 >>> 0}`;
}
// Fingerprint with volatile heartbeat appActiveAt normalised out:
// stamping it on every upload clone otherwise made every world look
// changed and the unchanged-skip could never fire.
function fingerprintWorld(worldObj) {
  return cloudFingerprint(JSON.stringify(worldObj,
    (key, value) => key === "appActiveAt" ? 0 : value));
}

// Failure backoff: quota (HTTP 429) waits 45 minutes; other failures
// 5 -> 10 -> 20 -> 40 -> 60 minutes. No retry storms burning allowance.
function cloudFailureBackoffMs(error) {
  const status = Number(error?.status) || Number(String(error?.message || "").match(/HTTP (\d{3})/)?.[1]) || 0;
  if (status === 429) return 2700000;
  return Math.min(3600000, 300000 * Math.pow(2, Math.max(0, cloudFailureCount - 1)));
}

function scheduleCloudRetry() {
  if (!world || cloudSyncInFlight) return;
  scheduleCloudUpload(Math.max(0, cloudBackoffUntil - Date.now()));
}

async function runCloudUpload() {
  if (cloudSyncInFlight || !world) return;
  if (world.provisionalLocalOnly && !(cloudForceNext && cloudForceWorld === world)) return;
  // A memorial world (no creatures) is a real save and must be preserved.
  if (!world.creatures?.length && !world.memorial) return;
  cloudSyncInFlight = true;
  let finishUpload;
  cloudUploadPromise = new Promise((resolve) => { finishUpload = resolve; });
  let outcome = null;
  try {
    outcome = await runCloudUploadInner();
  } catch (e) {
    // Payload building/pruning failures must never wedge uploads.
    logCloudFailureOnce(`☁️ Cloud backup could not be prepared (${e?.message || e}); will retry automatically.`);
    cloudFailureCount += 1;
    noteCloudSaveFailed();
    lastCloudAttemptAt = Date.now();
    cloudBackoffUntil = Date.now() + cloudFailureBackoffMs(e);
    persistCloudMeta();
    outcome = { retry: true, uploadWorld: world };
  } finally {
    // H1: clear in-flight FIRST. Pending/retry handling used to run in
    // the inner finally while this flag was still true, so queueCloudSave
    // re-parked the request as pending and scheduleCloudRetry no-oped:
    // both were dead until some unrelated save.
    cloudSyncInFlight = false;
    finishUpload();
    cloudUploadPromise = null;
  }
  if (cloudPendingRepair && cloudRepairWorld === world) {
    // The one conflict repair goes now, ahead of normal cadence.
    cloudPendingRepair = false;
    cloudPending = false; cloudPendingWorld = null;
    cloudPendingUrgent = false; cloudPendingExpedite = false;
    cloudPendingForce = false; cloudPendingVerify = false;
    runCloudUpload();
  } else if (cloudPending) {
    const pendingWorld = cloudPendingWorld;
    const pendingUrgent = cloudPendingUrgent;
    const pendingExpedite = cloudPendingExpedite;
    const pendingForce = cloudPendingForce;
    cloudPending = false;
    cloudPendingWorld = null;
    cloudPendingUrgent = false;
    cloudPendingExpedite = false;
    cloudPendingForce = false;
    cloudPendingVerify = false;
    if (pendingWorld === world)
      queueCloudSave(pendingUrgent, pendingForce || (cloudForceNext && cloudForceWorld === world), pendingExpedite);
  } else if (outcome?.retry && outcome.uploadWorld === world) {
    scheduleCloudRetry();
  }
}

async function runCloudUploadInner() {
  const repairUpload = cloudRepairNext && cloudRepairWorld === world;
  const forceUpload = (cloudForceNext && cloudForceWorld === world)
    || (repairUpload && cloudRepairForce);
  const verifyRemote = (cloudVerifyRemoteNext && cloudVerifyWorld === world)
    || repairUpload;
  cloudForceNext = false; cloudForceWorld = null;
  cloudVerifyRemoteNext = false; cloudVerifyWorld = null;
  cloudRepairNext = false; cloudRepairWorld = null; cloudRepairForce = false;
  const rearmRepair = () => {
    if (!repairUpload) return;
    cloudRepairNext = true; cloudRepairWorld = world;
    cloudRepairForce = forceUpload;
  };
  // Tag this upload with its world: if the world is replaced (reset/sync)
  // while it runs, its completion must not touch the new world's state.
  const uploadWorldRef = world;
  const superseded = () => world !== uploadWorldRef;
  let retry = false;
  // Build the payload first: unchanged worlds skip the write entirely.
  // Prune a CLONE only — pruning the live world destructively truncated
  // journal/log/conversation in memory (M8).
  // Monotonic stamp: a skewed-back clock must not make this save look
  // older than the cloud copy it is based on.
  const savedAt = Math.min(Date.now() + 300000,
    Math.max(Date.now(), cloudBaseSavedAt + 1, lastCloudUploadAt + 1));
  const uploadWorld = cloneWorldForSave(world);
  noteAppActive(uploadWorld, savedAt);
  pruneWorldForSave(uploadWorld);
  // A promotion upload must not carry the provisional flag to the cloud,
  // or every other device would restore a device-only Tommy (M5).
  if (forceUpload && uploadWorld.provisionalLocalOnly) {
    delete uploadWorld.provisionalLocalOnly;
    uploadWorld.identityConfirmed = true;
  }
  for (const c of uploadWorld.creatures || []) {
    delete c.replyBubble; delete c.replyBubbleKind;
    delete c.replyBubbleTimer; delete c.replyBubbleDuration;
    delete c._replyBubbleRect;
  }
  let worldJson = JSON.stringify(uploadWorld);
  let fingerprint = fingerprintWorld(uploadWorld);
  if (!forceUpload && !verifyRemote && !repairUpload && fingerprint === cloudLastFingerprint) return { retry: false, uploadWorld: uploadWorldRef };
  try {
    let checkOk = forceUpload;
    let remoteSavedAt = 0;
    let remoteWorld = null;
    let remoteOrigin = ""; // v178 H04 envelope origin
    if (!forceUpload) {
      // Multi-tab/device guard: never clobber a newer cloud copy than the
      // one this world is based on. This GET is a KV *read* (100,000/day
      // free) while writes are the scarce 1,000/day, so keeping the check
      // on every (now rare) backup is cheap insurance for canonical safety.
      try {
        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), 8000);
        let remote;
        try {
          const check = await fetch(TOMMY_AI_URL + "?memory=1", {
            method: "GET",
            signal: controller.signal,
          });
          if (!check.ok) throw new Error(`HTTP ${check.status}`);
          // Timeout spans the body read, not just the headers.
          const checkBody = await readResponseJsonCapped(check, MAX_CLOUD_BYTES);
          // Worker 200-with-error / missing memory is a FAILED check,
          // never "cloud empty" permission for a blind upload (M7).
          if (!checkBody || typeof checkBody !== "object"
              || !("memory" in checkBody) || checkBody.error)
            throw new Error(String(checkBody?.error || "cloud memory response had no memory field").slice(0, 120));
          remote = checkBody.memory;
        } finally {
          clearTimeout(timeout);
        }
        if (remote?.world) normalizeWorldLog(remote.world); // rescue old string log entries
        if (remote && (!sanitiseWorld(remote.world) || !ensureMind(remote.world))) {
          throw new Error("cloud memory is malformed");
        }
        if (remote?.world) repairHeartbeatRestore(remote.world);
        // Implausible future timestamps are corrupt metadata, not a
        // newer copy: treating them as newer deadlocked Sync forever.
        remoteSavedAt = plausibleSavedAt(remote?.savedAt);
        remoteOrigin = typeof remote?.origin === "string" ? remote.origin.slice(0, 20) : "";
        remoteWorld = remote?.world || null;
        checkOk = true;
      } catch (e) {
        checkOk = false;
        noteCloudSaveFailed();
        // Backup-check failure says nothing about the AI pill.
        lastCloudAttemptAt = Date.now();
        cloudFailureCount += 1;
        cloudBackoffUntil = Date.now() + cloudFailureBackoffMs(e);
        retry = true;
        if (!superseded()) {
          logCloudFailureOnce(`☁️ Cloud backup check failed (${e?.name || "Error"}: ${e?.message || e}); upload skipped, will retry automatically.`);
        }
      }
    }
    if (superseded()) return { retry: false, uploadWorld: uploadWorldRef };
    // Heartbeat descendant: merge its counters/log and upload over it
    // instead of refusing our own cloud life as a "newer copy".
    let heartbeatMerged = false;
    if (!forceUpload && checkOk && remoteWorld && remoteSavedAt > cloudBaseSavedAt
        && isHeartbeatAdvance(uploadWorld, remoteWorld, remoteSavedAt, remoteOrigin)) {
      mergeHeartbeatAdvance(uploadWorld, remoteWorld);
      mergeHeartbeatAdvance(world, remoteWorld);
      cloudBaseSavedAt = remoteSavedAt;
      heartbeatMerged = true;
      worldJson = JSON.stringify(uploadWorld);
      fingerprint = fingerprintWorld(uploadWorld);
    }
    // Tombstone wins: a memorial beats a stale living copy; a living
    // copy beats a memorial only as revival/new life stamped after it.
    const localMemorial = !uploadWorld.creatures?.length && !!uploadWorld.memorial;
    const remoteMemorial = !!remoteWorld && !remoteWorld.creatures?.length && !!remoteWorld.memorial;
    const localTomb = plausibleSavedAt(uploadWorld.tombstoneAt) || (localMemorial ? savedAt : 0);
    const remoteTomb = plausibleSavedAt(remoteWorld?.tombstoneAt) || (remoteMemorial ? remoteSavedAt : 0);
    const localRevivedAfter = Math.max(plausibleSavedAt(uploadWorld.revivedAt),
      localMemorial ? 0 : plausibleSavedAt(uploadWorld.tombstoneAt));
    const remoteRevivedAfter = Math.max(plausibleSavedAt(remoteWorld?.revivedAt),
      remoteMemorial ? 0 : plausibleSavedAt(remoteWorld?.tombstoneAt));
    const tombstoneWins = checkOk && localMemorial && remoteWorld && !remoteMemorial
      && !(remoteRevivedAfter > localTomb);
    const remoteTombstoneWins = checkOk && remoteMemorial
      && !(localRevivedAfter > remoteTomb)
      && !(localMemorial && localTomb > remoteTomb);
    const decision = tombstoneWins ? "upload"
      : remoteTombstoneWins ? "refuse-newer"
      : cloudUploadDecision({
        force: forceUpload, checkOk, remoteSavedAt, baseSavedAt: cloudBaseSavedAt,
      });
    if (decision === "skip-check-failed") {
      rearmRepair();
      if (forceUpload) { cloudForceNext = true; cloudForceWorld = world; }
      if (verifyRemote) { cloudVerifyRemoteNext = true; cloudVerifyWorld = world; }
      return { retry, uploadWorld: uploadWorldRef };
    }
    if (decision === "refuse-newer" && repairUpload) {
      // Canonical moved again during the one repair: classify it in
      // the verify pass (merge locally / tap Sync), never re-repair.
      if (cloudVerifyRecord) {
        cloudVerifyRecord.stage = "post-repair";
        persistPendingVerify();
        scheduleCloudVerify(0);
      }
      setSyncStatus("☁ Cloud updated — will check again");
      return { retry: false, uploadWorld: uploadWorldRef };
    }
    if (decision === "refuse-newer") {
      cloudSyncAllowed = false;
      colonyLog(world, "☁️ A newer cloud copy exists; this tab stopped uploading so it cannot overwrite it.");
      setSyncStatus("☁ Newer cloud copy — tap Sync");
      toast("A newer copy of this world exists in the cloud. Tap Sync to continue from it — this tab will not overwrite it.");
      return { retry: false, uploadWorld: uploadWorldRef };
    }
    if (!forceUpload && !repairUpload && remoteWorld && !tombstoneWins && !heartbeatMerged) {
      // Timestamp alone must never authorise overwriting a richer or
      // different established remote life (old/corrupt savedAt included).
      const remoteScore = worldMemoryScore(remoteWorld);
      const localScore = worldMemoryScore(uploadWorld);
      const differentLife = remoteWorld.worldId && uploadWorld.worldId
        && remoteWorld.worldId !== uploadWorld.worldId
        && (remoteWorld.creatures?.length || remoteWorld.memorial);
      if (differentLife || remoteScore > localScore * 1.25 + 50) {
        cloudSyncAllowed = false;
        colonyLog(world, "☁️ The cloud holds a richer/different copy; this tab stopped uploading so it cannot overwrite it.");
        setSyncStatus("☁ Cloud copy differs — tap Sync");
        toast("The cloud copy differs from this device. Tap Sync to continue from the richest copy — nothing was overwritten.");
        return { retry: false, uploadWorld: uploadWorldRef };
      }
    }
    if (!forceUpload && verifyRemote && fingerprint === cloudLastFingerprint
        && remoteSavedAt === cloudBaseSavedAt && remoteWorld
        && fingerprintWorld(remoteWorld) === fingerprint) {
      // Verified backup only — not an AI answer, pill unchanged.
      cloudSaveFailed = false;
      if (repairUpload) clearPendingVerify();
      setSyncStatus(`☁ Synced ${syncTimeLabel(lastCloudUploadAt || remoteSavedAt)}`);
      return { retry: false, uploadWorld: uploadWorldRef };
    }
    if (utf8ByteLength(worldJson) > MAX_CLOUD_BYTES - 100000)
      throw new Error("world too large to restore safely; backup skipped");
    // v169 conditional write: tell the Worker which cloud copy this
    // upload is based on. If another tab/device (or the heartbeat)
    // saved between our pre-upload check and this POST, the Worker
    // refuses instead of letting the last writer silently win.
    // Explicit force (new life/promotion) is the only bypass. An old
    // Worker ignores these fields and keeps its savedAt guard.
    // v170: uploadId is echoed in the stored envelope so the
    // post-upload verify can tell our copy from a simultaneous
    // same-base overwrite (see runCloudVerify).
    const uploadId = makeUploadId();
    const uploadBaseSavedAt = cloudBaseSavedAt;
    const body = JSON.stringify({ action: "save-memory", writerVersion: 191, savedAt, world: uploadWorld,
      baseSavedAt: uploadBaseSavedAt, force: forceUpload, uploadId });
    let unchangedResult = null;
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 20000);
    let response;
    try {
      response = await fetch(TOMMY_AI_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body,
        signal: controller.signal,
        // Browsers reject keepalive requests with bodies over ~64KB, and a
        // mature world is several times that — only use it for small saves.
        keepalive: body.length < 60000,
      });
      if (!response.ok) {
        const detail = (await readResponseTextCapped(response, 65536).catch(() => "")).slice(0, 120);
        const err = new Error(`HTTP ${response.status}${detail ? ` ${detail}` : ""}`);
        err.status = response.status;
        throw err;
      }
      const saved = await readResponseJsonCapped(response, 65536); if (!saved || typeof saved !== "object") throw new Error("cloud save response was not JSON");
      // Worker 200-with-error contract: an error field is a failure,
      // never a successful backup.
      if (saved.error || saved.ok === false)
        throw new Error(String(saved.error || "cloud save was not confirmed").slice(0, 120));
      if (saved.saved === false) unchangedResult = saved;
      else if (saved.saved !== true)
        throw new Error("cloud save was not confirmed");
    } finally {
      clearTimeout(timeout);
    }
    if (superseded()) return { retry: false, uploadWorld: uploadWorldRef };
    if (unchangedResult) {
      // saved:false is NOT success: do not promote a provisional world,
      // do not clear backoff/failure state, do not claim Synced. A
      // heartbeat/newer race retries through the pre-upload check
      // (which merges heartbeat or refuses newer); a tombstone stops.
      const reason = String(unchangedResult.reason || "newer-exists");
      if (reason === "update-required") {
        cloudSaveFailed = true;
        cloudSyncAllowed = false;
        setSyncStatus("Refresh to update before syncing");
        return {retry:false, uploadWorld:uploadWorldRef};
      }
      lastCloudAttemptAt = Date.now();
      if (repairUpload && reason !== "tombstone" && reason !== "existing-malformed") {
        // The one repair was refused because canonical moved again:
        // classify the new canonical copy, do not upload again.
        if (cloudVerifyRecord) {
          cloudVerifyRecord.stage = "post-repair";
          persistPendingVerify();
          scheduleCloudVerify(0);
        }
        cloudSaveFailed = true;
        setSyncStatus("☁ Cloud updated — will check again");
        persistCloudMeta();
        return { retry: false, uploadWorld: uploadWorldRef };
      }
      if (reason === "tombstone" || reason === "existing-malformed") {
        cloudSyncAllowed = false;
        cloudPromoteWorld = null;
        if (repairUpload) clearPendingVerify();
        setSyncStatus("☁ Cloud copy differs — tap Sync");
        toast("The cloud copy differs from this device. Tap Sync to continue from it — nothing was overwritten.");
        persistCloudMeta();
        return { retry: false, uploadWorld: uploadWorldRef };
      }
      cloudBackoffUntil = Math.max(cloudBackoffUntil, Date.now() + 120000);
      if (verifyRemote) { cloudVerifyRemoteNext = true; cloudVerifyWorld = world; }
      cloudSaveFailed = true;
      setSyncStatus("☁ Cloud updated — will check again");
      persistCloudMeta();
      return { retry: true, uploadWorld: uploadWorldRef };
    }
    cloudBaseSavedAt = Math.max(cloudBaseSavedAt, savedAt);
    lastCloudUploadAt = Date.now();
    cloudLastFingerprint = fingerprint;
    cloudBackoffUntil = 0;
    persistCloudMeta();
    // v170: verify this upload is still canonical, immediately and
    // again after the KV consistency window. Persisted, so closing
    // the app first does not lose the check. A repair upload arms
    // its verify with repairUsed set: it gets no second repair.
    armPendingVerify({
      uploadId, savedAt, baseSavedAt: uploadBaseSavedAt, fingerprint,
      worldId: uploadWorld.worldId || "", force: forceUpload,
      repairUsed: repairUpload,
      heartbeatBeats: Math.max(0, Math.floor(Number(uploadWorld.cloudHeartbeat?.beats) || 0)),
      createdAt: Date.now(), delayedDueAt: Date.now() + CLOUD_VERIFY_DELAY_MS,
      stage: "immediate", attempts: 0,
    });
    // Provisional promotion only lands once the cloud write succeeded.
    if (cloudPromoteWorld === world && world.provisionalLocalOnly) {
      delete world.provisionalLocalOnly;
      world.identityConfirmed = true;
      cloudSyncAllowed = true;
      await save(false, false, true, false, true);
      toast(localSaveFailed ? "Tommy is backed up to the cloud now, but this device could not save. Keep this tab open!" : "Tommy is backed up to the cloud now — the same Tommy everywhere.");
    }
    cloudPromoteWorld = null;
    cloudSaveFailed = false;
    // Backup landed — not an AI answer, pill unchanged.
    setSyncStatus(`☁ Synced ${syncTimeLabel(lastCloudUploadAt)}`);
    if (cloudFailureCount > 0) toast("Cloud backup is working again.");
    cloudFailureCount = 0;
  } catch (e) {
    if (superseded()) return { retry: false, uploadWorld: uploadWorldRef };
    // Surface persistent backup failure instead of swallowing it, record
    // the reason, and retry with backoff.
    cloudFailureCount += 1;
    // Failed backup must not flip the AI pill offline.
    lastCloudAttemptAt = Date.now();
    cloudBackoffUntil = Date.now() + cloudFailureBackoffMs(e);
    retry = true;
    rearmRepair();
    if (forceUpload) { cloudForceNext = true; cloudForceWorld = world; }
    if (verifyRemote) { cloudVerifyRemoteNext = true; cloudVerifyWorld = world; }
    logCloudFailureOnce(`☁️ Cloud backup failed (${e?.name || "Error"}: ${e?.message || e}); ${localSaveFailed ? "this device could not save either — keep this tab open" : "this device still has the world saved"}, will retry automatically.`);
    noteCloudSaveFailed();
    if (Date.now() - cloudSaveWarnedAt > 3600000) {
      cloudSaveWarnedAt = Date.now();
      toast(localSaveFailed ? "Cloud backup is not working right now, and this device could not save either. Keep this tab open!" : "Cloud backup is not working right now. This device still has your world saved.");
    }
  } finally {
    persistCloudMeta();
  }
  return { retry: retry && !superseded(), uploadWorld: uploadWorldRef };
}

function cloneWorldForSave(source) {
  try { return structuredClone(source); }
  catch { return JSON.parse(JSON.stringify(source)); }
}
// Feasible bounds for tampered/huge unknown save data, applied to the
// save CLONE only (live world untouched): depth, array/object size,
// string length and a total node budget. Caps sit above every legit
// system (496-neuron arrays, 600-char conversation, 1200-char code),
// so an existing save and Tommy's age/identity pass through intact.
function boundUnknownSaveData(root) {
  let nodes = 0;
  const walk = (value, depth, key = "") => {
    if (typeof value === "string") {
      // v178: base64 int8 neural/reservoir state (C01/H01) is a known
      // bounded field, not unknown bulk — never truncate it.
      const cap = key.endsWith("B64") ? 12000 : 2000;
      return value.length > cap ? value.slice(0, cap) : value;
    }
    if (!value || typeof value !== "object") {
      return typeof value === "number" && !Number.isFinite(value) ? 0 : value;
    }
    if (depth > 16 || ++nodes > 90000) return Array.isArray(value) ? [] : {};
    if (Array.isArray(value)) {
      const capped = value.length > 700 ? value.slice(-700) : value;
      return capped.map(item => walk(item, depth + 1, key));
    }
    const out = {};
    for (const [key, item] of Object.entries(value).slice(0, 600)) {
      if (key === "__proto__" || key.length > 120) continue;
      out[key] = walk(item, depth + 1, key);
    }
    return out;
  };
  return walk(root, 0);
}
function boundIdentityForSave(world) {
  const now = Date.now();
  if (typeof world.worldId === "string")
    world.worldId = world.worldId.replace(/[^A-Za-z0-9_-]/g, "-").slice(0, 80) || world.worldId.slice(0, 80);
  for (const stamp of ["createdAtWall", "tombstoneAt", "revivedAt"]) {
    if (world[stamp] !== undefined && !plausibleSavedAt(world[stamp], now))
      delete world[stamp];
  }
  const boundCreature = (c) => {
    if (!c || typeof c !== "object") return;
    if (typeof c.name === "string")
      c.name = scrubCaretakerNameText(c.name).slice(0, 40) || "Tommy";
    // Age is never reset by bounding: only implausible stamps (future
    // beyond skew, pre-2000) are dropped for ensureIdentity to repair
    // from ageFloor/simTime on restore.
    if (c.birthAtWall !== undefined && !plausibleSavedAt(c.birthAtWall, now))
      delete c.birthAtWall;
    c.age = Math.min(150 * 365.25 * 86400, Math.max(0, num(c.age)));
    c.ageFloor = Math.min(c.age, Math.max(0, num(c.ageFloor)));
    delete c.replyBubble; delete c.replyBubbleKind;
    delete c.replyBubbleTimer; delete c.replyBubbleDuration;
    delete c._replyBubbleRect;
  };
  for (const c of world.creatures || []) boundCreature(c);
  if (world.memorial && typeof world.memorial === "object") {
    const m = world.memorial;
    m.name = scrubCaretakerNameText(String(m.name || "Tommy")).slice(0, 40) || "Tommy";
    m.cause = String(m.cause || "remembered here").slice(0, 120);
    m.at = Math.min(1e9, Math.max(0, num(m.at)));
    if (m.snapshot && typeof m.snapshot === "object" && !Array.isArray(m.snapshot)) {
      boundCreature(m.snapshot);
      pruneJournal(m.snapshot, 100); // memorial stamps preserved
      if (Array.isArray(m.snapshot.aiConversation))
        m.snapshot.aiConversation = m.snapshot.aiConversation.slice(-80);
    } else if (m.snapshot !== undefined) delete m.snapshot;
    // Memorial-only fields are whitelisted; unknown bulk is dropped.
    world.memorial = { name: m.name, cause: m.cause, at: m.at,
      ...(m.snapshot ? { snapshot: m.snapshot } : {}) };
  }
}
function nextConversationAt(c) {
  const list = Array.isArray(c?.aiConversation) ? c.aiConversation : [];
  const last = list.length ? Number(list[list.length - 1]?.at) || 0 : 0;
  return Math.max(Date.now(), last + 1);
}
// v169: keep journalAt stamps aligned with journal entries through
// the save prune (clone only): slice both together, legacy entries
// keep stamp 0 and never masquerade as recent.
function pruneJournal(c, cap) {
  if (!Array.isArray(c.journal)) { c.journal = []; c.journalAt = []; return; }
  let at = Array.isArray(c.journalAt) ? c.journalAt.map(v => plausibleSavedAt(v)) : [];
  if (at.length > c.journal.length) at = at.slice(at.length - c.journal.length);
  while (at.length < c.journal.length) at.unshift(0);
  const pairs = c.journal.map((text, i) => ({ text, at: at[i] }))
    .filter(e => typeof e.text === "string").slice(-cap);
  c.journal = pairs.map(e => e.text);
  c.journalAt = pairs.map(e => e.at);
}
function pruneWorldForSave(world) {
  if (!world) return;
  normalizeWorldLog(world); // newest-first objects, bounded
  // Bound duplicated world-level libraries so the save stays lean.
  const capArr = (obj, key, cap) => {
    if (obj && Array.isArray(obj[key])) obj[key] = obj[key].slice(-cap);
  };
  capArr(world.science, "discoveries", 20);
  capArr(world.science, "interdisciplinary", 30);
  capArr(world.science, "openQuestions", 20);
  capArr(world.science, "experiments", 20);
  capArr(world.science, "projects", 20);
  capArr(world.workshop, "projects", 8);
  capArr(world.inventions, "library", 30);
  capArr(world.inventions, "projects", 12);
  capArr(world.history, "events", 40);
  capArr(world.theorems, "library", 30);
  capArr(world.politics, "crises", 8);
  capArr(world.politics, "factions", 6);
  capArr(world.technology, "structures", 32);
  capArr(world.technology, "robots", 8);
  capArr(world.history, "institutions", 20); capArr(world.history, "seen", 60);
  // Object-shaped libraries: cap entries, not a no-op array slice.
  const capObj = (obj, key, cap) => {
    if (obj && obj[key] && typeof obj[key] === "object" && !Array.isArray(obj[key])) {
      const entries = Object.entries(obj[key]);
      if (entries.length > cap) obj[key] = Object.fromEntries(entries.slice(-cap));
    }
  };
  capObj(world.science, "library", 40);
  for (const c of world.creatures || []) {
    for (const [obj, key, cap] of [[c.cognition,"goals",24],[c.cognition,"projects",16],[c.cognition,"theories",16],[c.cognition,"episodes",40],[c.evolution,"goals",16],[c.evolution,"predictions",24],[c.evolution,"reflections",24],[c.emotion,"history",40],[c.extremeMind,"debates",8]])
      capArr(obj, key, cap);
    capObj(c.cognition, "beliefs", 32);
    capObj(c.scholar, "knowledge", 40);
    if (c.worldModel?.known && typeof c.worldModel.known === "object")
      for (const k of Object.keys(c.worldModel.known)) capObj(c.worldModel.known, k, 60);
    if (c.extremeMind && Array.isArray(c.extremeMind.debates)) for (const d of c.extremeMind.debates) {
      if (d && typeof d === "object") { if (Array.isArray(d.votes)) d.votes = d.votes.slice(-24); if (!Array.isArray(d.dissent)) d.dissent = []; d.dissent = d.dissent.slice(-12); }
    }
  }
  if (Array.isArray(world.workshop?.projects))
    for (const p of world.workshop.projects) {
      if (Array.isArray(p.versions)) p.versions = p.versions.slice(-3);
      if (Array.isArray(p.tests)) p.tests = p.tests.slice(-6);
      if (typeof p.code === "string") p.code = p.code.slice(0, 1200);
    }
  for (const c of [...(world.creatures || []), ...(world.memorial?.snapshot ? [world.memorial.snapshot] : [])]) {
    pruneJournal(c, 100);
    delete c._still; delete c._stuck; // transient watchdog state
    if (Array.isArray(c.aiConversation)) {
      c.aiConversation = c.aiConversation
        .filter(m => m && typeof m === "object" && typeof m.content === "string")
        .slice(-80)
        .map(m => ({ role: m.role === "assistant" ? "assistant" : "user",
          content: m.content.slice(0, 600),
          ...(m.fallback ? { fallback: true } : {}),
          ...(m.grounded ? { grounded: true } : {}),
          ...(plausibleSavedAt(m.at) ? { at: plausibleSavedAt(m.at) } : {}) }));
    }
    if (Array.isArray(c.taughtByPlayer)) c.taughtByPlayer = c.taughtByPlayer.slice(-60);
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
    pruneEcosystem(c, world);
    pruneIdentity(c);
    pruneSelfhood(c);
    pruneSoul(c);
    pruneDeepMind(c);
    pruneCuriosity(c);
    pruneAlife(c);
    pruneGrowth(c);
    pruneLearning(c);
    pruneNeural(c, true); // save clone: encode weights (v179)
    pruneConcepts(c);
    pruneRecurrent(c);
    pruneResources(c, world);
    pruneExtreme(c);
    pruneLife(c);
    pruneWorkspace(c);
    pruneBeyond(c);
    pruneSingularity(c, true); // save clone: encode reservoir (v179)
    pruneVoice(c);
  }
  if (Array.isArray(world.projectSites)) world.projectSites = world.projectSites.slice(-12);
  pruneHeartbeat(world);
  boundIdentityForSave(world);
  // Last pass over the clone: unknown/tampered bulk cannot bloat the
  // save past restore limits. Known fields above already pruned.
  const bounded = boundUnknownSaveData(world);
  for (const key of Object.keys(world)) if (!(key in bounded)) delete world[key];
  Object.assign(world, bounded);
}


function storedLocalSaveMeta() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return null;
    const savedMatches = [...raw.matchAll(/"savedAt"\s*:\s*(\d{10,})/g)];
    const worldMatch = raw.match(/"worldId"\s*:\s*"([^"]{1,80})"/);
    return {
      savedAt: plausibleSavedAt(savedMatches.length ? savedMatches[savedMatches.length - 1][1] : 0),
      worldId: worldMatch ? worldMatch[1] : "",
      fingerprint: cloudFingerprint(raw),
      malformed: !savedMatches.length,
    };
  } catch { return { savedAt: 0, worldId: "", malformed: true }; }
}
function markLocalStaleTab() {
  if (!localStaleTab) {
    localStaleTab = true;
    cloudSyncAllowed = false;
    cancelCloudUploadTimer();
    cloudPending = false; cloudPendingWorld = null;
    clearCloudIntent(); cloudPromoteWorld = null;
  }
  setSyncStatus("☁ Newer copy in another tab — tap Sync");
  if (Date.now() - localStaleWarnedAt > 60000) {
    localStaleWarnedAt = Date.now();
    toast("Tommy was saved in another tab. This tab will not overwrite it — tap Sync to continue from the newest copy.");
  }
}
function localSaveWouldOverwriteNewer(forceLocal) {
  if (forceLocal) return false;
  if (localStaleTab) return true;
  const stored = storedLocalSaveMeta();
  if (!stored) return false;
  const differentLife = stored.worldId && localBaseWorldId && stored.worldId !== localBaseWorldId;
  // No tolerance window: any strictly newer save from another tab wins,
  // and a same-millisecond save is caught by its differing fingerprint
  // (this tab's own writes update the fingerprint, so they never trip it).
  const sameStampDifferentSave = stored.savedAt === localBaseSavedAt
    && localBaseSaveFingerprint && stored.fingerprint !== localBaseSaveFingerprint;
  if (stored.savedAt > localBaseSavedAt || sameStampDifferentSave
      || (differentLife && stored.savedAt >= localBaseSavedAt && localBaseSavedAt > 0)) {
    markLocalStaleTab();
    return true;
  }
  return false;
}

// v168: same-instant tab writes. save() used to be check-then-write:
// two tabs could both pass localSaveWouldOverwriteNewer() before either
// wrote, and the last setItem silently overwrote the other's newer
// memories. The local write now runs under an exclusive Web Lock
// (navigator.locks, shared across tabs of this origin), so check and
// write are atomic against every other locked tab. Inside the lock the
// stored save is re-read: if another tab saved while this save waited,
// that newer life is adopted and this tab's divergent learning merged
// into it before writing — never overwritten. Immediately before
// setItem the stored fingerprint is rechecked again, which also covers
// a tab without Web Locks (older browser, or the synchronous pagehide
// write below): a change during serialisation aborts that write,
// adopts/merges, and retries once. Saving cadence is unchanged: the
// lock only serialises writes that were already happening.
const SAVE_LOCK_NAME = "throng-local-save-v1";
let saveLockPending = null; // coalesced request waiting for the lock
let saveLockHeld = false;
function saveContext() {
  return {
    baseSavedAt: localBaseSavedAt,
    baseWorldId: localBaseWorldId,
    baseFingerprint: localBaseSaveFingerprint,
    wasStale: localStaleTab,
    worldRef: world,
  };
}
// v169 pagehide salvage: the synchronous pagehide write cannot wait
// for the Web Lock, so two tabs closing in the same instant could
// still race check-then-write. Before that write, this tab leaves its
// final state in its own closing slot (a key no other tab writes).
// The next locked save / load merges every closing slot into the
// canonical world with mergeDivergentLearning and clears it, so a
// closing tab's last memories are merged, never silently overwritten
// — whichever tab's main write landed last. A slot identical to the
// stored main save is simply cleared. Different-life, memorial or
// provisional slots are kept untouched rather than merged wrongly.
const CLOSING_SLOT_PREFIX = SAVE_KEY + "-closing-";
const TAB_SLOT_ID = Math.random().toString(36).slice(2, 10);
let mergingClosingSaves = false;
// v178 (audit H02): closing slots merged into memory are only deleted
// after a successful main-save write containing them is verified; a
// quota-failed write previously deleted the recovery record first.
let closingSlotsAwaitingWrite = []; // [{key, fingerprint}]
function clearClosingSlotsAfterWrite() {
  const pending = closingSlotsAwaitingWrite;
  closingSlotsAwaitingWrite = [];
  for (const { key, fingerprint } of pending) {
    try {
      const raw = localStorage.getItem(key);
      if (raw && cloudFingerprint(raw) === fingerprint)
        localStorage.removeItem(key);
    } catch { /* retry on a later save */ }
  }
}
function writeClosingSlot() {
  try {
    const savedAt = Math.min(Date.now() + 300000,
      Math.max(Date.now(), localBaseSavedAt + 1));
    const copy = cloneWorldForSave(world);
    try { pruneWorldForSave(copy); } catch { /* still write what we have */ }
    localStorage.setItem(CLOSING_SLOT_PREFIX + TAB_SLOT_ID,
      JSON.stringify({ world: copy, savedAt }));
  } catch { /* quota/blocked: the main sync write below still runs */ }
}
function mergeClosingSaves(exceptKey = "") {
  if (mergingClosingSaves || !world) return 0;
  mergingClosingSaves = true;
  let keptTotal = 0;
  try {
    const keys = [];
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key && key.startsWith(CLOSING_SLOT_PREFIX) && key !== exceptKey)
        keys.push(key);
    }
    const mainFingerprint = storedLocalSaveMeta()?.fingerprint || "";
    for (const key of keys) {
      let raw = null;
      try { raw = localStorage.getItem(key); } catch { continue; }
      if (!raw) continue;
      if (mainFingerprint && cloudFingerprint(raw) === mainFingerprint) {
        // Already identical to the stored main save: safe to clear now.
        try { localStorage.removeItem(key); } catch { /* retry next save */ }
        continue;
      }
      if (closingSlotsAwaitingWrite.some(e => e.key === key
          && e.fingerprint === cloudFingerprint(raw))) continue; // merged, awaiting write
      let candidate = null;
      try {
        const data = JSON.parse(raw);
        if (data?.world) normalizeWorldLog(data.world);
        candidate = data && sanitiseWorld(data.world) ? ensureMind(data.world) : null;
      } catch { candidate = null; }
      if (!candidate) continue; // unreadable: keep, never destroy blindly
      const differentLife = candidate.worldId && world.worldId
        && candidate.worldId !== world.worldId;
      const memorialMismatch = !!candidate.memorial !== !!world.memorial;
      const provisionalMismatch = !!candidate.provisionalLocalOnly
        !== !!world.provisionalLocalOnly;
      if (differentLife || memorialMismatch || provisionalMismatch) continue;
      const result = {};
      const kept = mergeDivergentLearning(world, candidate, result);
      // An incompatible life is not a successfully processed duplicate.
      if (!result.compatible) continue;
      if (kept) {
        keptTotal += kept;
        colonyLog(world,
          `☁️ Kept ${kept} thing${kept === 1 ? "" : "s"} Tommy had learned or made in a closing tab that the newest copy had not seen.`);
      }
      // Do not delete yet: cleared by clearClosingSlotsAfterWrite()
      // once the merged world is actually written to the main save.
      closingSlotsAwaitingWrite.push({ key, fingerprint: cloudFingerprint(raw) });
    }
  } catch { /* salvage is best-effort; the save itself must proceed */ }
  mergingClosingSaves = false;
  return keptTotal;
}
function save(urgentCloud = false, overwriteCloud = false, localOnly = false, expediteCloud = false, forceLocal = false, options = null) {
  if (!world) return false;
  const args = { urgentCloud, overwriteCloud, localOnly, expediteCloud, forceLocal };
  // pagehide: the tab may be gone before an async lock callback runs,
  // and losing the final save on close is worse than the same-instant
  // race it avoids. The synchronous write still rechecks immediately
  // before setItem, and a locked tab on the other side rechecks too
  // and merges this write instead of overwriting it.
  if (options?.sync) writeClosingSlot(); // pagehide salvage, see above
  if (options?.sync || saveLockHeld
      || typeof navigator === "undefined" || !navigator.locks?.request)
    return saveNow(args, saveContext(),
      options?.sync ? CLOSING_SLOT_PREFIX + TAB_SLOT_ID : "");
  if (saveLockPending && saveLockPending.ctx.worldRef === world) {
    // Coalesce: one locked write of the latest world, strongest flags.
    const pending = saveLockPending;
    pending.args.urgentCloud ||= urgentCloud;
    pending.args.overwriteCloud ||= overwriteCloud;
    pending.args.expediteCloud ||= expediteCloud;
    pending.args.forceLocal ||= forceLocal;
    pending.args.localOnly = pending.args.localOnly && localOnly;
    return new Promise((resolve) => pending.resolvers.push(resolve));
  }
  const pending = { args, ctx: saveContext(), resolvers: [] };
  saveLockPending = pending;
  const done = new Promise((resolve) => pending.resolvers.push(resolve));
  navigator.locks.request(SAVE_LOCK_NAME, { mode: "exclusive" }, () => {
    if (saveLockPending === pending) saveLockPending = null;
    saveLockHeld = true;
    let result = false;
    // Force/overwrite belonged to the world at request time: if the
    // world was replaced while waiting (new life, restore), those
    // flags must not be applied to the replacement world.
    if (pending.ctx.worldRef !== world) {
      pending.args = { ...pending.args, overwriteCloud: false, forceLocal: false };
      pending.ctx = saveContext();
    }
    try { result = saveNow(pending.args, pending.ctx); }
    catch { result = false; }
    saveLockHeld = false;
    for (const resolve of pending.resolvers) resolve(result);
  }).catch(() => {
    // Lock unavailable/broken: fall back to the synchronous rechecked
    // write rather than not saving at all.
    if (saveLockPending === pending) saveLockPending = null;
    let result = false;
    try { result = saveNow(pending.args, pending.ctx); } catch { result = false; }
    for (const resolve of pending.resolvers) resolve(result);
  });
  return done;
}
function saveNow(args, ctx, exceptClosingKey = "") {
  const { urgentCloud, overwriteCloud, localOnly, expediteCloud, forceLocal } = args;
  if (!world) return false;
  // Merge any closing tabs' final states before writing (never our
  // own just-written pagehide slot: it is this same live world).
  mergeClosingSaves(exceptClosingKey);
  for (let attempt = 0; attempt < 2; attempt++) {
    const storedBefore = storedLocalSaveMeta();
    // An explicit new life (overwriteCloud with a different worldId)
    // intentionally replaces the stored life; everything else must
    // never overwrite a save that changed since this save was asked for.
    const intentionalReplace = overwriteCloud && storedBefore?.worldId
      && world.worldId && storedBefore.worldId !== world.worldId;
    const storedChanged = storedBefore
      && storedBefore.fingerprint !== ctx.baseFingerprint
      && storedBefore.fingerprint !== localBaseSaveFingerprint;
    if (!intentionalReplace && storedChanged && !ctx.wasStale) {
      // Another tab saved while this save waited for the lock (or
      // during serialisation on the retry): adopt that newer life and
      // merge this tab's divergent learning into it, then write the
      // merged world. If it cannot be read, this tab is stale and the
      // guard below blocks the write instead of overwriting it.
      adoptNewerStoredLocalIfAny(false, {
        savedAt: ctx.baseSavedAt, worldId: ctx.baseWorldId,
        fingerprint: ctx.baseFingerprint,
      });
      if (localStaleTab) return false;
      ctx = saveContext();
    }
    // v159: an older tab must never overwrite a newer local save. Explicit
    // force is only for canonical cloud restore, promotion and new life —
    // and even force has just been rechecked against a changed store above.
    if (localSaveWouldOverwriteNewer(forceLocal || overwriteCloud)) return false;
    const preWriteFingerprint = storedLocalSaveMeta()?.fingerprint || "";
    let raced = false;
    const write = () => {
      const savedAt = Math.min(Date.now() + 300000,
        Math.max(Date.now(), localBaseSavedAt + 1));
      // Serialise a pruned CLONE: live journal/log/conversation and the
      // reply bubble are never truncated/stripped in memory (M8).
      const copy = cloneWorldForSave(world);
      try { pruneWorldForSave(copy); } catch { /* still write what we have */ }
      for (const c of copy.creatures || []) {
        delete c.replyBubble; delete c.replyBubbleKind;
        delete c.replyBubbleTimer; delete c.replyBubbleDuration;
        delete c._replyBubbleRect;
      }
      const rawSave = JSON.stringify({ world: copy, savedAt });
      // Recheck immediately before writing: serialising ~600 KB is the
      // window another tab could write in. A changed store means abort
      // and adopt/merge on the retry, not overwrite newer memories.
      const storedNow = storedLocalSaveMeta();
      if (!intentionalReplace && storedNow
          && storedNow.fingerprint !== preWriteFingerprint
          && storedNow.fingerprint !== localBaseSaveFingerprint) {
        raced = true;
        return;
      }
      localStorage.setItem(SAVE_KEY, rawSave);
      lastSavedAt = savedAt;
      localBaseSavedAt = savedAt;
      localBaseWorldId = copy.worldId || "";
      localBaseSaveFingerprint = cloudFingerprint(rawSave);
      localStaleTab = false;
    };
    try {
      write();
    } catch (e) {
      try { write(); }
      catch (e2) {
        localSaveFailed = true; dirty = true;
        setSyncStatus("⚠ Not saved — keep this tab open");
        if (Date.now() - localSaveWarnedAt > 60000) {
          localSaveWarnedAt = Date.now();
          toast("This device could not save the world (storage full or blocked). Keep this tab open!");
        }
        return false;
      }
    }
    if (raced) {
      if (attempt === 0) { ctx = { ...ctx, wasStale: false }; continue; }
      // Changed again on the retry: protect the other tab's save.
      markLocalStaleTab();
      return false;
    }
    dirty = false; localSaveFailed = false;
    clearClosingSlotsAfterWrite(); // H02: merged closing slots now persisted
    if (!world.provisionalLocalOnly) {
      if (cloudSaveFailed) setSyncStatus("☁ Backup failed — saved on this device");
      else if (!/Newer|differs|another tab|damaged|Cloud updated/.test(syncStatusText)) setSyncStatus("☁ Saved on this device");
    }
    if (localOnly) return false;
    return queueCloudSave(urgentCloud, overwriteCloud, expediteCloud);
  }
  return false;
}

async function fetchCloudMemory(timeoutMs = 8000) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetch(TOMMY_AI_URL + "?memory=1", {
      method: "GET", signal: controller.signal,
    });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    let result;
    try {
      result = await readResponseJsonCapped(response, MAX_CLOUD_BYTES); // capped, inside timeout
    } catch (e) {
      if (e?.name === "AbortError") throw e;
      return { ok: false, malformed: true, world: null, savedAt: 0, error: e };
    }
    // Worker 200-with-error is NOT an empty cloud: never promote or
    // overwrite on the strength of an error body.
    if (result && typeof result === "object" && result.error) {
      return { ok: false, malformed: false, world: null, savedAt: 0,
        error: new Error(String(result.error).slice(0, 120)) };
    }
    const cloud = result?.memory;
    if (cloud == null) {
      if (!result || typeof result !== "object" || !("memory" in result)) {
        return { ok: false, malformed: true, world: null, savedAt: 0,
          error: new Error("cloud memory response had no memory field") };
      }
      return { ok: true, world: null, savedAt: 0, uploadId: "", baseSavedAt: 0, origin: "" }; // checked: cloud is empty
    }
    if (cloud && typeof cloud === "object" && cloud.world) normalizeWorldLog(cloud.world);
    if (typeof cloud === "object" && sanitiseWorld(cloud.world)) {
      let ensured = null;
      try { ensured = ensureMind(cloud.world); } catch { ensured = null; }
      if (ensured) repairHeartbeatRestore(ensured);
      if (ensured) {
        // Memory restore is not an AI answer: pill unchanged.
        return { ok: true, world: ensured, savedAt: plausibleSavedAt(cloud.savedAt),
          uploadId: validUploadId(cloud.uploadId),
          origin: typeof cloud.origin === "string" ? cloud.origin.slice(0, 20) : "",
          baseSavedAt: plausibleSavedAt(cloud.baseSavedAt) };
      }
    }
    // Something is stored but it is not a readable world: malformed cloud,
    // not "offline" and definitely not "empty" — never overwrite it blindly.
    return { ok: false, malformed: true, world: null, savedAt: 0,
      error: new Error("cloud memory is malformed") };
  } catch (e) {
    // Memory fetch failure is not an AI failure: pill unchanged.
    return { ok: false, malformed: false, world: null, savedAt: 0, error: e };
  } finally {
    clearTimeout(timeout);
  }
}

// No local save and the cloud could not be checked (offline, or Cloudflare's
// daily limit): never silently seed a replacement Tommy. Wait for the
// caretaker to retry, or explicitly choose a device-only start that can
// never upload over the real cloud Tommy.
function waitForRestoreChoice(malformed = false) {
  return new Promise((resolve) => {
    const loading = $("loading");
    loading.hidden = false;
    loading.innerHTML =
      (malformed
        ? "<strong>Tommy's cloud memory looked damaged.</strong>" +
          "<small>Something is stored there but it could not be read, so it has not been overwritten. " +
          "Try restoring again, or start a device-only Tommy that cannot replace the cloud copy.</small>"
        : "<strong>Couldn't reach Tommy's cloud memory.</strong>" +
          "<small>He may already live in the cloud (for example from Safari). " +
          "Starting fresh here would make a second, younger Tommy, so nothing has been created or overwritten.</small>") +
      '<button type="button" id="restore-retry">Try restoring again</button>' +
      '<button type="button" id="restore-local-only">Start a new Tommy on this device only</button>';
    $("restore-retry").addEventListener("click", () => window.location.reload());
    $("restore-local-only").addEventListener("click", () => resolve("local-only"));
  });
}


function placedTombstoneKey(o) {
  return o && Number.isFinite(o.x) && Number.isFinite(o.y)
    ? `${o.kind || ""}|${Math.round(o.x * 100)}|${Math.round(o.y * 100)}` : null;
}
function tombstoneBase(entry) {
  const text = String(entry || "");
  const at = text.lastIndexOf("@");
  return at > 0 && /^\d+$/.test(text.slice(at + 1)) ? text.slice(0, at) : text;
}
function tombstoneAt(entry) {
  const text = String(entry || "");
  const at = text.lastIndexOf("@");
  return at > 0 && /^\d+$/.test(text.slice(at + 1))
    ? plausibleSavedAt(Number(text.slice(at + 1))) : 0;
}
function recordPlacedTombstone(w, o) {
  const k = placedTombstoneKey(o); if (!k) return;
  if (!Array.isArray(w.deletedPlaced)) w.deletedPlaced = [];
  // Timestamped tombstone: a later replant at the same spot (plantedAt
  // after this stamp) survives merging; an older copy of the deleted
  // tree (plantedAt before it, or legacy with no stamp) does not.
  w.deletedPlaced = w.deletedPlaced.filter(e => tombstoneBase(e) !== k);
  w.deletedPlaced.push(`${k}@${Date.now()}`);
  w.deletedPlaced = w.deletedPlaced.slice(-500);
}
function clearPlacedTombstone(w, o) {
  const k = placedTombstoneKey(o); if (!k || !Array.isArray(w.deletedPlaced)) return;
  w.deletedPlaced = w.deletedPlaced.filter(e => tombstoneBase(e) !== k);
}
// DIVERGENT_MERGE_START
// Winner-takes-all restore used to wipe divergent learning: if this
// device (or the cloud) had lived a slightly different stretch — a tree
// planted, a structure built, TV/internet words learned, a word taught,
// a conversation/journal entry the winner never saw — choosing the
// canonical copy silently discarded all of it. Merge the loser's
// unscored/divergent fields into the winner as unions instead. The
// winner keeps canonical identity, age, memorial/tombstone state and
// every scored system; provisional, fresh-seed-lookalike, memorial and
// tombstone-mismatched copies are never merged. Returns how many
// entries were carried over.
function mergeDivergentLearning(winner, loser, result = {}) {
  if (!winner || !loser || winner === loser) return 0;
  if (!winner.creatures?.length || !loser.creatures?.length) return 0;
  if (winner.memorial || loser.memorial) return 0; // memorial stays intact
  const provisional = (w) => w.provisionalLocalOnly === true || w.identityConfirmed === false;
  if (provisional(winner) || provisional(loser)) return 0;
  if (plausibleSavedAt(winner.tombstoneAt) !== plausibleSavedAt(loser.tombstoneAt)) return 0;
  if (plausibleSavedAt(winner.revivedAt) !== plausibleSavedAt(loser.revivedAt)) return 0;
  // v178 (audit C02): never merge personal memories across different
  // lives. Two established Tommys with different worldIds previously
  // exchanged conversations/journal/words on a name match alone.
  const sameWorld = !!winner.worldId && winner.worldId === loser.worldId;
  if (!sameWorld) return 0;
  const wc = winner.creatures.find(c => c.name === "Tommy") || winner.creatures[0];
  const lc = loser.creatures.find(c => c.name === wc.name) || loser.creatures[0];
  if (!wc || !lc || wc.name !== lc.name) return 0;
  if (wc.uid && lc.uid && wc.uid !== lc.uid) return 0;
  result.compatible = true;
  mergeGrowthLab(wc, lc);
  const isObj = (v) => !!v && typeof v === "object" && !Array.isArray(v);
  const clone = (v) => { try { return structuredClone(v); } catch { return JSON.parse(JSON.stringify(v)); } };
  let merged = 0;
  // Union loser entries into winner[key]; winner order first, loser
  // uniques appended. keep "tail" caps by dropping the oldest shared
  // entries so divergent ones survive; "head" caps keep the winner's
  // own entries first (placed things/structures).
  const unionBy = (target, key, source, cap, keyFn, keep = "tail") => {
    if (!isObj(target) || !Array.isArray(source)) return;
    if (!Array.isArray(target[key])) target[key] = [];
    const seen = new Set(target[key].map(keyFn).filter(k => k != null));
    const added = [];
    for (const item of source) {
      const k = keyFn(item);
      if (k == null || seen.has(k)) continue;
      seen.add(k);
      const copy = clone(item);
      target[key].push(copy);
      added.push(copy);
    }
    if (target[key].length > cap)
      target[key] = keep === "head" ? target[key].slice(0, cap) : target[key].slice(-cap);
    // Honest kept count: only loser entries that survived the cap.
    merged += added.filter(item => target[key].includes(item)).length;
  };
  const strKey = (x) => typeof x === "string" && x ? x : null;
  const unionStrings = (target, key, source, cap) => unionBy(target, key, source, cap, strKey);
  const maxCounter = (target, key, source) => {
    if (!isObj(target) || !isObj(source)) return;
    const v = Number(source[key]);
    if (Number.isFinite(v) && v > (Number(target[key]) || 0)) { target[key] = v; merged += 1; }
  };
  const coordKey = (kind) => (o) => isObj(o) && Number.isFinite(o.x) && Number.isFinite(o.y)
    ? `${kind ? o.kind || "" : ""}|${Math.round(o.x * 100)}|${Math.round(o.y * 100)}` : null;

  // World: placed trees/rocks, houses, structures, project sites, log.
  // Tombstones union by base key, keeping the latest stamp. A placed
  // thing planted AFTER its tombstone stamp is a replant and survives;
  // legacy untimestamped tombstones still remove legacy plantings.
  const mergeTombstones = (key) => {
    const byBase = new Map();
    for (const e of [...(Array.isArray(winner[key]) ? winner[key] : []),
                     ...(Array.isArray(loser[key]) ? loser[key] : [])]) {
      if (typeof e !== "string" || !e) continue;
      const base = tombstoneBase(e);
      const prev = byBase.get(base);
      if (!prev || tombstoneAt(e) > tombstoneAt(prev)) byBase.set(base, e);
    }
    winner[key] = [...byBase.values()].slice(-500);
    return new Map([...byBase].map(([base, e]) => [base, tombstoneAt(e)]));
  };
  const deadPlaced = mergeTombstones("deletedPlaced");
  const deadThings = mergeTombstones("deletedThings");
  const tombstoned = (dead, key, bornAt) => {
    if (!key || !dead.has(key)) return false;
    const stamp = dead.get(key);
    return !(stamp && Number.isFinite(bornAt) && bornAt > stamp);
  };
  // Placed things: newest plantedAt per spot wins BEFORE tombstone
  // filtering. Three-save case: winner holds the original tree, loser
  // holds tombstone + replant at the same spot — unioning by coordinate
  // first let the old tree block the replant, then the tombstone
  // removed the old tree and the replant was gone with it.
  { const bySpot = new Map(); const order = [];
    // v195: identity first. The same placed tree/rock (kind+seed+
    // plantedAt, or kind+id+seed) appearing at two spots means one
    // copy was clamped by an older client that could not represent
    // the expanded clearing / west bank — keep the expanded/west
    // position, never both copies and never the clamped one.
    const identityKey = (o) => {
      if (!isObj(o)) return null;
      if (Number(o.plantedAt) > 0) return `${o.kind || ""}|s${o.seed}|p${o.plantedAt}`;
      if (Number.isFinite(o.id)) return `${o.kind || ""}|i${o.id}|s${o.seed}`;
      return null;
    };
    const expandedSpot = (o) => o.x > 21.4 || o.y > 21.4
      || o.x < (o.y - 8.6 + (Math.floor(o.y / 2.2) % 2 === 0 ? 0.85 : -0.85)) - 1.05;
    const byIdentity = new Map();
    const dedupeIdentity = (list, fromLoser) => (Array.isArray(list) ? list : [])
      .filter((o) => {
        const k = identityKey(o);
        if (!k) return true;
        const prev = byIdentity.get(k);
        if (!prev) { byIdentity.set(k, { o, fromLoser }); return true; }
        // Same thing, two spots: expanded/west beats clamped;
        // otherwise the first (winner's) copy stands.
        if (expandedSpot(o) && !expandedSpot(prev.o)) {
          prev.o.x = o.x; prev.o.y = o.y;
          if (o.originalPosition && !prev.o.originalPosition)
            prev.o.originalPosition = clone(o.originalPosition);
        }
        return false;
      });
    const winnerPlaced = dedupeIdentity(winner.placed, false);
    const loserPlaced = dedupeIdentity(loser.placed, true);
    const consider = (o, fromLoser) => {
      if (!isObj(o)) return;
      const k = coordKey(true)(o); if (k == null) return;
      const born = Number.isFinite(o.plantedAt) ? o.plantedAt : 0;
      const prev = bySpot.get(k);
      if (!prev) { bySpot.set(k, { o: fromLoser ? clone(o) : o, born }); order.push(k);
        if (fromLoser) merged += 1; }
      else if (born > prev.born) { bySpot.set(k, { o: fromLoser ? clone(o) : o, born });
        if (fromLoser) merged += 1; }
    };
    for (const o of winnerPlaced) consider(o, false);
    for (const o of loserPlaced) consider(o, true);
    winner.placed = order.slice(0, 240).map(k => bySpot.get(k).o);
  }
  winner.placed = (winner.placed || []).filter(o =>
    !tombstoned(deadPlaced, coordKey(true)(o), o.plantedAt));
  { // divergent tabs reuse ids: make placed ids unique again
    const ids = new Set(); let maxId = Number(winner.nextId) || 1;
    for (const o of winner.placed || []) if (Number.isFinite(o.id)) maxId = Math.max(maxId, o.id);
    for (const o of winner.placed || []) {
      if (!Number.isFinite(o.id) || ids.has(o.id)) o.id = ++maxId;
      ids.add(o.id);
    }
    winner.nextId = Math.max(Number(winner.nextId) || 1, maxId + 1);
  }
  unionBy(winner, "houses", loser.houses, 12,
    (h) => isObj(h) ? `${h.name || ""}|${Math.round((h.x || 0) * 100)}|${Math.round((h.y || 0) * 100)}` : null, "head");
  {
    const ids = new Set(); let maxId = Number(winner.nextHouseId) || 1;
    for (const h of winner.houses || []) if (Number.isFinite(h.id)) maxId = Math.max(maxId, h.id);
    for (const h of winner.houses || []) {
      if (!Number.isFinite(h.id) || ids.has(h.id)) h.id = ++maxId;
      ids.add(h.id);
    }
    winner.nextHouseId = Math.max(Number(winner.nextHouseId) || 1, maxId + 1);
  }
  unionBy(winner, "projectSites", loser.projectSites, 12,
    (o) => isObj(o) ? `${o.ownerId}|${o.kind}|${o.name}|${Math.round((o.x || 0) * 100)}|${Math.round((o.y || 0) * 100)}` : null, "head");
  unionStrings(winner, "removedScenery", loser.removedScenery, 500);
  { const hk = h => `house|${h.name || ""}|${Math.round((h.x||0)*100)}|${Math.round((h.y||0)*100)}`;
    winner.houses = (winner.houses||[]).filter(h=>!tombstoned(deadThings, hk(h), h.plantedAt ?? h.createdAt ?? h.builtAt));
    const pk = o => `site|${o.ownerId}|${o.kind}|${o.name}|${Math.round((o.x||0)*100)}|${Math.round((o.y||0)*100)}`;
    winner.projectSites = (winner.projectSites||[]).filter(o=>!tombstoned(deadThings, pk(o), o.plantedAt ?? o.createdAt ?? o.builtAt)); }
  if (isObj(loser.technology)) {
    if (!isObj(winner.technology)) winner.technology = clone(loser.technology), merged += 1;
    else {
      unionStrings(winner.technology, "installed", loser.technology.installed, 24);
      unionBy(winner.technology, "structures", loser.technology.structures, 32,
        (o) => isObj(o) ? `${o.id || ""}|${o.kind || ""}|${Math.round((o.x || 0) * 100)}|${Math.round((o.y || 0) * 100)}` : null, "head");
      const ids = new Set();
      for (const st of winner.technology.structures || []) {
        let id = String(st.id || st.kind || "structure");
        if (ids.has(id)) { let n = 2; while (ids.has(`${id}-merged${n}`)) n += 1; id = `${id}-merged${n}`; st.id = id; }
        ids.add(id);
      }
      unionBy(winner.technology, "robots", loser.technology.robots, 8,
        (r) => isObj(r) ? `${r.id || ""}|${r.role || ""}|${r.name || ""}` : null, "head");
      maxCounter(winner.technology, "installations", loser.technology);
      if (isObj(loser.technology.effects)) {
        if (!isObj(winner.technology.effects)) winner.technology.effects = {};
        for (const k of Object.keys(loser.technology.effects))
          maxCounter(winner.technology.effects, k, loser.technology.effects);
      }
    }
  }
  { if (isObj(winner.technology)) {
      winner.technology.structures = (winner.technology.structures||[]).filter(o=>!tombstoned(deadThings, `structure|${o.id||""}|${o.kind||""}|${Math.round((o.x||0)*100)}|${Math.round((o.y||0)*100)}`, o.plantedAt ?? o.createdAt ?? o.builtAt));
      winner.technology.robots = (winner.technology.robots||[]).filter(r=>!tombstoned(deadThings, `robot|${r.id||""}|${r.role||""}|${r.name||""}`, r.plantedAt ?? r.createdAt ?? r.builtAt));
    } }
  if (isObj(loser.inventions) && Array.isArray(loser.inventions.library)) {
    if (!isObj(winner.inventions)) winner.inventions = {};
    unionBy(winner.inventions, "library", loser.inventions.library, 30,
      (o) => isObj(o) && o.id ? String(o.id) : null);
  }
  { // Bridge progress never rolls back in a divergent merge.
    const wb = ensureBridge(winner), lb = ensureBridge(loser);
    if (lb && wb) {
      wb.progress = Math.max(wb.progress, lb.progress);
      wb.built = wb.built || lb.built;
      if (wb.built) wb.progress = 100;
      wb.discovered = wb.discovered || lb.discovered;
      wb.crossings = Math.max(wb.crossings, lb.crossings);
      wb.builtAt = wb.builtAt || lb.builtAt;
    }
  }
  // v193: clearing marker never rolls back in a merge.
  winner.clearingVersion = Math.max(Number(winner.clearingVersion) || 0,
    Number(loser.clearingVersion) || 0);
  unionBy(winner, "log", loser.log, 120,
    (e) => isObj(e) && e.text ? `${e.t ?? e.time ?? 0}|${e.text}` : null);
  if (Array.isArray(winner.log)) {
    winner.log.sort((a, b) => (Number(b.t ?? b.time) || 0) - (Number(a.t ?? a.time) || 0));
    winner.log = winner.log.slice(0, 60);
  }

  // Creature: journal, conversations, taught words, vocabulary.
  // v169 chronological journal merge: entries carry wall-clock stamps
  // (journalAt; 0 = legacy). Merge by stamp so a divergent copy's
  // NEWER entries land at the recent end and survive the 120 cap even
  // when the winner journal is full — before, loser lines were placed
  // before the winner and sliced away, while the kept count still
  // claimed them. Legacy untimestamped entries sort first (loser
  // before winner), never masquerading as recent. Multiplicity-aware:
  // repeated identical lines are real memories; loser copies count
  // only beyond the winner's count for that exact line+stamp.
  { const tagJ = (c, side) => {
      const journal = Array.isArray(c.journal) ? c.journal : [];
      let at = Array.isArray(c.journalAt) ? c.journalAt.map(v => plausibleSavedAt(v)) : [];
      if (at.length > journal.length) at = at.slice(at.length - journal.length);
      while (at.length < journal.length) at.unshift(0);
      return journal.map((text, i) => ({ text, at: at[i], side, i }))
        .filter(e => typeof e.text === "string" && e.text);
    };
    const keyJ = (e) => `${e.at}|${e.text}`;
    const winnerJ = tagJ(wc, 1), loserJ = tagJ(lc, 0);
    const winnerCounts = new Map();
    for (const e of winnerJ) winnerCounts.set(keyJ(e), (winnerCounts.get(keyJ(e)) || 0) + 1);
    const loserSeen = new Map(); const addedJ = []; const allJ = [...winnerJ];
    for (const e of loserJ) {
      const k = keyJ(e); const n = (loserSeen.get(k) || 0) + 1; loserSeen.set(k, n);
      if (n > (winnerCounts.get(k) || 0)) { allJ.push(e); addedJ.push(e); }
    }
    allJ.sort((a, b) => (a.at - b.at) || (a.side - b.side) || (a.i - b.i));
    const keptJ = allJ.slice(-120);
    wc.journal = keptJ.map(e => e.text);
    wc.journalAt = keptJ.map(e => e.at);
    merged += addedJ.filter(e => keptJ.includes(e)).length; }
  // Conversations: timestamp-ordered merge; legacy loser entries (no
  // timestamp) sort before winner entries, never as recent.
  { const tag = (arr, side) => (Array.isArray(arr)?arr:[]).filter(m=>isObj(m)&&typeof m.content==="string")
      .map((m,i)=>({m:clone(m), side, i, at: Number.isFinite(m.at)?m.at:0}));
    // Multiplicity-aware: repeated identical messages are real
    // memories. Keep every winner entry, plus loser entries only
    // beyond the winner's count for that exact message, so repeats
    // within one copy never collapse and shared repeats never double.
    const keyOf = (e) => `${e.m.role}|${e.m.content}|${e.at||""}|${e.m.fallback?1:0}|${e.m.grounded?1:0}`;
    const winnerTagged = tag(wc.aiConversation,1);
    const loserTagged = tag(lc.aiConversation,0);
    const winnerCounts = new Map();
    for (const e of winnerTagged) winnerCounts.set(keyOf(e), (winnerCounts.get(keyOf(e))||0)+1);
    const loserSeen = new Map(); const uniq = [...winnerTagged]; const addedC = [];
    for (const e of loserTagged) {
      const k = keyOf(e); const n = (loserSeen.get(k)||0)+1; loserSeen.set(k,n);
      if (n > (winnerCounts.get(k)||0)) { uniq.push(e); addedC.push(e); }
    }
    uniq.sort((a,b)=> (a.at-b.at) || (a.side-b.side) || (a.i-b.i));
    const keptC = uniq.slice(-200);
    wc.aiConversation = keptC.map(e=>e.m);
    // Honest: loser messages actually kept after the cap, even when a
    // full winner conversation keeps the same total length.
    merged += addedC.filter(e => keptC.includes(e)).length; }
  // Taught words: latest taught wins per meaning (timestamp, then
  // winner on tie for legacy entries), so replacements never revert.
  { const entries = [];
    const add = (arr, side) => (Array.isArray(arr)?arr:[]).forEach((t,i)=>{
      if (isObj(t)&&t.word&&t.meaning) entries.push({t:clone(t),side,i,at:Number.isFinite(t.at)?t.at:0}); });
    add(lc.taughtByPlayer,0); add(wc.taughtByPlayer,1);
    const seen=new Set(); const uniq=[];
    for (const e of entries) { const k=`${e.t.word}|${e.t.meaning}|${e.at||""}`;
      if(seen.has(k)) continue; seen.add(k); uniq.push(e); }
    uniq.sort((a,b)=>(a.at-b.at)||(a.side-b.side)||(a.i-b.i));
    wc.taughtByPlayer = uniq.map(e=>e.t).slice(-60); }
  const taughtWord = (c, meaning) => { const list=(Array.isArray(c.taughtByPlayer)?c.taughtByPlayer:[])
      .filter(t=>t&&t.meaning===meaning);
    return list.length ? list[list.length-1].word : undefined; };
  if (isObj(lc.words)) {
    if (!isObj(wc.words)) wc.words = {};
    for (const [meaning, entry] of Object.entries(lc.words)) {
      if (!isObj(entry) || typeof entry.word !== "string" || !entry.word) continue;
      const current = wc.words[meaning];
      const latestTaught = taughtWord(wc, meaning);
      if (latestTaught && current && current.word !== latestTaught) {
        wc.words[meaning] = { ...clone(entry), word: latestTaught }; merged += 1;
      } else if (!current || current.word !== entry.word
          && taughtWord(lc, meaning) === entry.word && taughtWord(wc, meaning) !== current?.word) {
        wc.words[meaning] = clone(entry); merged += 1;
      } else if (current.word === entry.word
          && (Number(entry.confidence) || 0) > (Number(current.confidence) || 0)) {
        current.confidence = entry.confidence;
      }
    }
  }
  { // Apply latest taught word even if loser had no words entry.
    if (!isObj(wc.words)) wc.words = {};
    for (const t of (wc.taughtByPlayer||[])) {
      const cur = wc.words[t.meaning];
      if (cur && cur.word !== t.word) { wc.words[t.meaning] = {...cur, word:t.word}; merged+=1; }
      else if (!cur) wc.words[t.meaning] = { word:t.word, confidence:0.95, speakers:1 };
    } }
  if (isObj(loser.language)) {
    if (!isObj(winner.language)) winner.language = {};
    for (const [meaning, entry] of Object.entries(loser.language)) {
      if (!isObj(entry) || typeof entry.word !== "string" || !entry.word) continue;
      const current = winner.language[meaning];
      const latestTaught = taughtWord(wc, meaning);
      if (latestTaught && current && current.word !== latestTaught) {
        winner.language[meaning] = { ...clone(entry), word: latestTaught, speakers: 1 }; merged += 1;
      } else if (!current || current.word !== entry.word
          && taughtWord(lc, meaning) === entry.word && taughtWord(wc, meaning) !== current?.word) {
        winner.language[meaning] = { ...clone(entry), speakers: 1 }; merged += 1;
      }
    }
  }
  { if (!isObj(winner.language)) winner.language = {};
    for (const t of (wc.taughtByPlayer||[])) {
      const cur = winner.language[t.meaning];
      if (cur && cur.word !== t.word) { winner.language[t.meaning]={...cur,word:t.word,speakers:1}; merged+=1; }
      else if (!cur) winner.language[t.meaning]={word:t.word,confidence:0.95,speakers:1};
    } }
  // Age unification on merge: never younger, birthday never refires.
  for (const k of ["age","ageFloor","ageFloorWall","lastBirthdayYear"]) {
    const v=Number(lc[k]); if(Number.isFinite(v)&&v>(Number(wc[k])||0)){wc[k]=v;merged+=1;} }
  if (sameWorld && Number.isFinite(lc.birthAtWall) && lc.birthAtWall>0
      && (!Number.isFinite(wc.birthAtWall)||lc.birthAtWall<wc.birthAtWall)) wc.birthAtWall=lc.birthAtWall;
  // TV learning.
  if (isObj(lc.tv)) {
    if (!isObj(wc.tv)) { wc.tv = clone(lc.tv); merged += 1; }
    else {
      unionStrings(wc.tv, "learnedWords", lc.tv.learnedWords, 12);
      unionStrings(wc.tv, "lessons", lc.tv.lessons, 8);
      unionStrings(wc.tv, "favouriteCharacters", lc.tv.favouriteCharacters, 8);
      unionBy(wc.tv, "knowledge", lc.tv.knowledge, 12,
        (o) => isObj(o) && o.title ? `${o.title}|${o.idea || ""}` : null);
      const titleKey = (o) => isObj(o) && o.title ? `${o.title}|${o.kind || ""}|${o.season || 0}|${o.episode || 0}` : null;
      unionBy(wc.tv, "favourites", lc.tv.favourites, 8, titleKey);
      unionBy(wc.tv, "recent", lc.tv.recent, 12, titleKey);
      for (const k of ["totalWatched", "moviesWatched", "episodesWatched", "rewatches", "snackRituals"])
        maxCounter(wc.tv, k, lc.tv);
    }
  }
  // Internet study learning.
  if (isObj(lc.internet)) {
    if (!isObj(wc.internet)) { wc.internet = clone(lc.internet); merged += 1; }
    else {
      if (Array.isArray(lc.internet.facts)) {
        if (!Array.isArray(wc.internet.facts)) wc.internet.facts = [];
        for (const fact of lc.internet.facts) {
          if (!isObj(fact) || !fact.topic || typeof fact.summary !== "string") continue;
          const current = wc.internet.facts.find(f => f && f.topic === fact.topic);
          if (!current) { wc.internet.facts.push(clone(fact)); merged += 1; }
          else if ((Number(fact.learnedAt) || 0) > (Number(current.learnedAt) || 0)
              && fact.summary !== current.summary) {
            wc.internet.facts[wc.internet.facts.indexOf(current)] = clone(fact); merged += 1;
          }
        }
        wc.internet.facts = wc.internet.facts.slice(-24);
      }
      unionStrings(wc.internet, "vocab", lc.internet.vocab, 24);
      unionStrings(wc.internet, "studied", lc.internet.studied, 40);
      unionStrings(wc.internet, "questions", lc.internet.questions, 6);
      unionStrings(wc.internet, "corrections", lc.internet.corrections, 6);
      unionBy(wc.internet, "queue", lc.internet.queue, 8,
        (q) => isObj(q) && q.topic ? String(q.topic) : null);
      if (isObj(lc.internet.stats)) {
        if (!isObj(wc.internet.stats)) wc.internet.stats = {};
        for (const k of ["lookups", "successes", "failures", "cacheHits"])
          maxCounter(wc.internet.stats, k, lc.internet.stats);
      }
    }
  }
  // Creations and learning notes.
  if (isObj(lc.autonomy)) {
    if (!isObj(wc.autonomy)) { wc.autonomy = clone(lc.autonomy); merged += 1; }
    else {
      unionBy(wc.autonomy, "creations", lc.autonomy.creations, 8,
        (o) => isObj(o) ? `${o.kind}|${o.title}|${Math.round((o.x || 0) * 100)}|${Math.round((o.y || 0) * 100)}` : null);
      unionStrings(wc.autonomy, "learningNotes", lc.autonomy.learningNotes, 8);
      unionStrings(wc.autonomy, "awayEvents", lc.autonomy.awayEvents, 10);
      for (const k of ["completedGoals", "projectsDone", "explorations"])
        maxCounter(wc.autonomy, k, lc.autonomy);
    }
  }
  return merged;
}
// DIVERGENT_MERGE_END

async function load() {
  restoreCloudMeta(); // backup cadence survives reloads
  restorePendingVerify(); // v170: an unfinished upload verify survives closing
  let awayNote = "";
  let restoredFromCloud = false;
  let localState = "missing"; // valid | missing | corrupt
  let localSavedAt = 0;
  let corruptRaw = null;
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (raw) {
      if (raw.length > 4000000) throw new Error("local save too large");
      const data = JSON.parse(raw);
      if (data?.world) normalizeWorldLog(data.world);
      const candidate = data && sanitiseWorld(data.world) ? ensureMind(data.world) : null;
      if (candidate) repairHeartbeatRestore(candidate);
      if (candidate) {
        world = candidate;
        localState = "valid";
        localSavedAt = plausibleSavedAt(data.savedAt);
        lastSavedAt = localSavedAt;
        localBaseSavedAt = localSavedAt;
        localBaseWorldId = world.worldId || "";
        localBaseSaveFingerprint = cloudFingerprint(raw);
      } else {
        localState = "corrupt"; corruptRaw = raw;
      }
    }
  } catch (e) {
    localState = "corrupt"; world = null;
    try { corruptRaw = localStorage.getItem(SAVE_KEY); } catch { corruptRaw = null; }
  }
  if (localState === "corrupt" && corruptRaw) {
    const corruptMeta = storedLocalSaveMeta();
    localBaseSavedAt = corruptMeta?.savedAt || 0;
    localBaseWorldId = corruptMeta?.worldId || "";
    localBaseSaveFingerprint = corruptMeta?.fingerprint || "";
    // Quarantine the FULL payload before any later save can overwrite
    // recoverable data (v178 audit H05: previously only the first
    // 500,000 chars, silently losing the tail). Chunked fallback if a
    // single value exceeds the storage quota.
    try {
      const existingQuarantine = localStorage.getItem(SAVE_KEY + "-corrupt-backup");
      if (existingQuarantine !== corruptRaw) {
        const slot = !existingQuarantine ? SAVE_KEY + "-corrupt-backup"
          : SAVE_KEY + "-corrupt-backup-2";
        if (localStorage.getItem(slot) !== corruptRaw) {
          try { localStorage.setItem(slot, corruptRaw); }
          catch {
            const CHUNK = 400000;
            const parts = Math.ceil(corruptRaw.length / CHUNK);
            for (let i = 0; i < parts; i++)
              localStorage.setItem(`${slot}-part-${i}`,
                corruptRaw.slice(i * CHUNK, (i + 1) * CHUNK));
            localStorage.setItem(slot, JSON.stringify(
              { chunked: true, parts, length: corruptRaw.length }));
          }
        }
      }
    } catch { /* storage may be full; cloud restore still protects Tommy */ }
  }

  // The cloud copy is canonical identity: check it before seeding or
  // uploading anything. iOS Home Screen apps have separate localStorage
  // from Safari, so an empty local save here usually means "restore the
  // same Tommy", not "make a new one".
  // v167: remember the exact local save this opening is based on. Any
  // different stored save appearing during opening came from another
  // tab and must be adopted/merged — or, if unreadable, protected by
  // marking this tab stale — never force-overwritten. Comparing the
  // fingerprint (not just timestamps) means an unchanged snapshot is
  // never re-adopted after a cloud restore changes the base timestamp.
  let loadSnapshot = {
    savedAt: localBaseSavedAt,
    worldId: localBaseWorldId,
    fingerprint: localBaseSaveFingerprint,
  };
  const adoptDuringLoad = () => {
    const stored = storedLocalSaveMeta();
    if (!stored || stored.fingerprint === loadSnapshot.fingerprint) return false;
    if (adoptNewerStoredLocalIfAny(false, loadSnapshot)) {
      loadSnapshot = {
        savedAt: localBaseSavedAt,
        worldId: localBaseWorldId,
        fingerprint: localBaseSaveFingerprint,
      };
      localState = "valid";
      localSavedAt = lastSavedAt;
      return true;
    }
    markLocalStaleTab(); // changed but unreadable/older: never overwrite it
    return false;
  };

  setSyncStatus("☁ Restoring Tommy…");
  const cloud = await fetchCloudMemory();
  const cloudWorld = cloud.world;
  const cloudSavedAt = cloud.savedAt;
  // v167: another tab may have saved newer memories while the cloud
  // fetch was in flight. Re-read the stored local save and adopt/merge
  // that newer life (updating the local timestamp) BEFORE choosing the
  // canonical world, so a cloud restore can never force-save over it.
  // If the newer save cannot be read this tab is marked stale instead,
  // which blocks every save below rather than overwriting it.
  adoptDuringLoad();

  // v178 (H05): a corrupt local save with no valid cloud world must not
  // be silently replaced by a fresh seed — caretaker chooses explicitly
  // (full payload already quarantined above).
  if ((!cloud.ok || (localState === "corrupt" && !cloudWorld))
      && localState !== "valid") {
    const choice = await waitForRestoreChoice(cloud.malformed);
    // The choice screen is another long await: a newer tab may have
    // saved a valid life meanwhile — use it instead of seeding over it.
    if (adoptDuringLoad()) {
      // Newer valid life adopted; fall through and play it offline.
    } else if (choice === "local-only") {
      world = seedWorld();
      world.provisionalLocalOnly = true;
      world.identityConfirmed = false;
      lastSavedAt = Date.now();
      cloudSyncAllowed = false;
      ensureCivilisationHistory(world);
      setSyncStatus("☁ Device only — tap Sync to restore");
      save();
      return "This is a new Tommy on this device only. Tap Sync to restore your cloud Tommy instead.";
    }
  }

  if (cloud.ok) {
    const choice = chooseCanonicalWorld({
      local: localState === "valid" ? world : null, localSavedAt,
      cloud: cloudWorld, cloudSavedAt,
    });
    if (choice.winner === "cloud" && cloudWorld) {
      const mergedLocal = mergeDivergentLearning(cloudWorld,
        localState === "valid" ? world : null);
      world = cloudWorld;
      if (mergedLocal) colonyLog(world,
        `☁️ Kept ${mergedLocal} thing${mergedLocal === 1 ? "" : "s"} Tommy had learned or made on this device that the cloud copy had not seen.`);
      delete world.provisionalLocalOnly;
      restoredFromCloud = true;
      lastSavedAt = cloudSavedAt;
      localBaseSavedAt = cloudSavedAt;
      localBaseWorldId = world.worldId || "";
      cloudBaseSavedAt = cloudSavedAt;
      localState = "valid";
      awayNote = "Tommy's latest memories have been restored from the cloud.";
      setSyncStatus(`☁ Synced ${syncTimeLabel(cloudSavedAt)}`);
    } else if (cloudWorld) {
      const mergedCloud = mergeDivergentLearning(world, cloudWorld);
      if (mergedCloud) colonyLog(world,
        `☁️ Kept ${mergedCloud} thing${mergedCloud === 1 ? "" : "s"} Tommy had learned or made in the cloud copy that this device had not seen.`);
      cloudBaseSavedAt = cloudSavedAt;
      if (choice.reason === "local-richer" || choice.reason === "cloud-fresh-seed") {
        colonyLog(world, "☁️ Kept this device's richer memory instead of an older cloud copy from another tab.");
      }
      setSyncStatus("☁ Saved on this device");
    }
  } else {
    // Valid local life, cloud unreachable: play locally. Uploads still run
    // their pre-upload check, so nothing can blindly overwrite the cloud.
    setSyncStatus("☁ Offline — saved on this device");
  }

  if (localState !== "valid" || !world) {
    // One last re-read before seeding: never seed over a life another
    // tab saved while opening.
    adoptDuringLoad();
  }
  if (localState !== "valid" || !world) {
    // Cloud was checked and confirmed empty: this really is a first Tommy.
    world = seedWorld();
    lastSavedAt = Date.now();
    cloudSyncAllowed = cloud.ok && !cloudWorld && !localStaleTab;
    ensureCivilisationHistory(world);
    if (world.creatures[0]) {
      noteGameVersion(world.creatures[0], world, GAME_VERSION);
      ensureSingularity(world.creatures[0], world);
      noteSessionStart(world.creatures[0], world, { absenceSeconds: 0 });
    }
    save();
    return awayNote;
  }

  ensureIdentity(world);
  ensureCivilisationHistory(world);
  cloudSyncAllowed = !world.provisionalLocalOnly && !localStaleTab;
  paused = !!world.paused; // pause persists in the world (additive flag)
  const elapsed = paused || !lastSavedAt ? 0
    : Math.min(7 * 86400, Math.max(0, (Date.now() - lastSavedAt) / 1000));
  if (paused) lastSavedAt = Date.now(); // paused time is never simulated
  // Fourth wall: he notices updates and the caretaker's return in real time.
  if (world.creatures[0]) {
    noteGameVersion(world.creatures[0], world, GAME_VERSION);
      ensureSingularity(world.creatures[0], world);
    noteSessionStart(world.creatures[0], world, { absenceSeconds: elapsed });
    // Birthday anniversary (once per year): journal + greeting. Real age
    // rose while away/paused too — pause stops his world, not his life.
    const birthday = noteBirthday(world.creatures[0], world);
    if (birthday) awayNote = [birthday, awayNote].filter(Boolean).join(" ");
  }
  if (elapsed > 120 && world.creatures.length) {
    const before = world.creatures.length;
    const awaySeconds = Math.min(elapsed, 86400);
    const steps = offlineStepCount(awaySeconds);
    for (let i = 0; i < steps; i++) stepWorld(world, 5, null);
    advanceCivilisationHistory(world, elapsed);
    const pondered = world.creatures[0] ? offlineConsciousness(world.creatures[0], world, elapsed) : "";
    const lived = world.creatures[0] ? offlineAutonomy(world.creatures[0], world, elapsed, steps * 5) : "";
    const watched = world.creatures[0] ? offlineTv(world.creatures[0], world, elapsed, steps * 5) : "";
    const improved = world.creatures[0] ? offlineRsi(world.creatures[0], world, elapsed) : "";
    const studied = world.creatures[0] ? offlineInternet(world.creatures[0], world, elapsed) : "";
    const minded = world.creatures[0] ? offlineMindcode(world.creatures[0], world, elapsed) : "";
    const metaNote = world.creatures[0] ? offlineFourthWall(world.creatures[0], world, elapsed) : "";
    const thoughtReview = world.creatures[0] ? offlineIntelligence(world.creatures[0], world, elapsed) : "";
    const ecoNote = world.creatures[0] ? offlineEcosystem(world.creatures[0], world, elapsed) : "";
  if (world.creatures[0]) offlineIdentity(world.creatures[0], world, elapsed);
  if (world.creatures[0]) offlineSelfhood(world.creatures[0], world, elapsed);
  if (world.creatures[0]) offlineSoul(world.creatures[0], world, elapsed);
  const deepNote = world.creatures[0] ? offlineDeepMind(world.creatures[0], world, elapsed) : "";
  const curiosityNote = world.creatures[0] ? offlineDiscovery(world.creatures[0], world, elapsed) : "";
  const alifeNote = world.creatures[0] ? offlineAlife(world.creatures[0], world, elapsed) : "";
  const learnNote = world.creatures[0] ? offlineLearning(world.creatures[0], world, elapsed) : "";
  const neuralNote = world.creatures[0] ? offlineNeural(world.creatures[0], world, elapsed) : "";
  const conceptsNote = world.creatures[0] ? offlineConcepts(world.creatures[0], world, elapsed) : "";
  const recurrentNote = world.creatures[0] ? offlineRecurrent(world.creatures[0], world, elapsed) : "";
  const resourcesNote = world.creatures[0] ? offlineResources(world.creatures[0], world, elapsed) : "";
  const extremeNote = world.creatures[0] ? offlineExtreme(world.creatures[0], world, elapsed) : "";
  const lifeNote = world.creatures[0] ? offlineLife(world.creatures[0], world, elapsed) : "";
  const workspaceNote = world.creatures[0] ? offlineWorkspace(world.creatures[0], world, elapsed) : "";
  const beyondNote = world.creatures[0] ? offlineBeyond(world.creatures[0], world, elapsed) : "";
  const singularityNote = world.creatures[0] ? offlineSingularity(world.creatures[0], world, elapsed) : "";
    const gained = world.creatures.length - before;
    awayNote = gained > 0
      ? `While you were away, ${plural(gained, "new Thronglet")} hatched!`
      : ([lived, alifeNote, curiosityNote, deepNote, ecoNote, learnNote, neuralNote, conceptsNote, recurrentNote, resourcesNote, extremeNote, lifeNote, workspaceNote, beyondNote, singularityNote, improved, minded, thoughtReview, studied, watched, pondered, metaNote].filter(Boolean).join(" ") || awayNote ||
        (world.creatures.length === 1
          ? "Welcome back! Tommy has been safely caught up."
          : "Welcome back! Your colony has been safely caught up."));
    colonyLog(world, "👋 The caretaker returned.");
    for (const c of world.creatures.slice(0, 6)) {
      c.feelings.gratitude = clamp(c.feelings.gratitude + 18, 0, 100);
      c.feelings.joy = clamp(c.feelings.joy + 14, 0, 100);
    }
  }
  // A world just restored from the cloud unchanged (no offline life lived)
  // is not uploaded straight back — that would waste a KV write.
  if (restoredFromCloud && elapsed <= 120) {
    // Hold the normal backup cadence from boot so trivial visit
    // bookkeeping does not trigger an immediate re-upload either.
    lastCloudAttemptAt = Date.now();
  }
  // v167: recheck immediately before writing — another tab may have
  // saved during the offline catch-up above. Adopt/merge that newer
  // life (this tab's catch-up learning is carried into it); if it
  // cannot be read, this tab is stale and the save below is blocked
  // instead of force-overwriting the newer memories.
  if (adoptDuringLoad()) {
    ensureIdentity(world);
    ensureCivilisationHistory(world);
    paused = !!world.paused;
  }
  if (localStaleTab) {
    cloudSyncAllowed = false;
    setSyncStatus("☁ Newer copy in another tab — tap Sync");
  }
  await save(false, false, restoredFromCloud && elapsed <= 120, false,
    restoredFromCloud && !localStaleTab);
  return awayNote;
}

// v166: a newer tab may save while Sync awaits the cloud fetch. The
// storage event marks this tab stale, but the in-flight Sync used to
// ignore that, merge only this tab's old world into the cloud copy and
// force-save over the newer tab's memories. Re-read the stored local
// save after the fetch: if it is newer/different from this tab's base,
// adopt it as the local life (merging this tab's divergent learning
// into it) so neither tab's memories are lost.
// v167: load() has the same race while opening — it snapshots the local
// save, awaits the cloud fetch, then a cloud restore force-saved over a
// newer tab's memories. load() now calls this too (ui=false: the screen
// is not built yet), before choosing the canonical world and again
// before its final write. A newer save that cannot be read marks this
// tab stale, so no branch can force-save over it.
function adoptNewerStoredLocalIfAny(ui = true, base = null) {
  const stored = storedLocalSaveMeta();
  if (!stored || !stored.savedAt) return false;
  const baseSavedAt = base ? base.savedAt : localBaseSavedAt;
  const baseWorldId = base ? base.worldId : localBaseWorldId;
  const baseFingerprint = base ? base.fingerprint : localBaseSaveFingerprint;
  const differentLife = stored.worldId && baseWorldId && stored.worldId !== baseWorldId;
  const sameStampDifferentSave = stored.savedAt === baseSavedAt
    && baseFingerprint && stored.fingerprint !== baseFingerprint;
  if (!(stored.savedAt > baseSavedAt || sameStampDifferentSave
      || (differentLife && stored.savedAt >= baseSavedAt && baseSavedAt > 0)))
    return false;
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw || raw.length > 4000000) { markLocalStaleTab(); return false; }
    const data = JSON.parse(raw);
    if (data?.world) normalizeWorldLog(data.world);
    const candidate = data && sanitiseWorld(data.world) ? ensureMind(data.world) : null;
    if (!candidate) { markLocalStaleTab(); return false; }
    repairHeartbeatRestore(candidate);
    const olderTabWorld = world;
    const carried = mergeDivergentLearning(candidate, olderTabWorld);
    world = candidate;
    if (carried) colonyLog(world,
      `☁️ Kept ${carried} thing${carried === 1 ? "" : "s"} Tommy had learned or made in the older tab that the newest copy had not seen.`);
    lastSavedAt = stored.savedAt;
    localBaseSavedAt = stored.savedAt;
    localBaseWorldId = world.worldId || "";
    localBaseSaveFingerprint = cloudFingerprint(raw);
    localStaleTab = false;
    if (!world.provisionalLocalOnly) cloudSyncAllowed = true;
    talkTargetId = null; selectedId = null;
    paused = !!world.paused;
    ensureCivilisationHistory(world);
    if (ui) {
      syncPauseButton();
      startRealWorldSync(world, () => { refreshBadge(); });
      refreshBadge(); refreshPanel(true); refreshMemorial(); syncSoundButton();
    }
    return true;
  } catch { markLocalStaleTab(); return false; }
}

// Manual sync: restore the canonical cloud Tommy if he is the real/richer
// life, otherwise upload this device's life. One GET, no polling.
let syncInFlight = false;
async function syncNow() {
  if (syncInFlight || !world) return;
  if (localStaleTab) {
    toast("Loading the newest copy of Tommy…");
    window.location.reload();
    return;
  }
  syncInFlight = true;
  cancelCloudUploadTimer(); // a queued upload must not race the restore
  setSyncStatus("☁ Syncing…");
  try {
    // Never race an in-flight upload: its POST could land after a
    // restore and roll the cloud back to the pre-sync world.
    if (cloudUploadPromise) await cloudUploadPromise;
    const cloud = await fetchCloudMemory();
    // Another tab may have saved during the fetch: adopt/merge that
    // newer local life before any branch can force-save over it.
    const adoptedNewerLocal = adoptNewerStoredLocalIfAny();
    if (localStaleTab && !adoptedNewerLocal) {
      // Newer save exists but could not be read: never overwrite it.
      toast("Loading the newest copy of Tommy…");
      window.location.reload();
      return;
    }
    if (!cloud.ok) {
      if (cloud.malformed) {
        setSyncStatus(localSaveFailed ? "⚠ Not saved — keep this tab open" : "☁ Cloud memory damaged — not overwritten");
        toast(localSaveFailed
          ? "Tommy's cloud memory looked damaged, so nothing was overwritten — and this device could not save either. Keep this tab open!"
          : "Tommy's cloud memory looked damaged, so nothing was overwritten. This device still has him saved.");
      } else {
        setSyncStatus(localSaveFailed ? "⚠ Not saved — keep this tab open" : "☁ Offline — saved on this device");
        toast(localSaveFailed
          ? "Couldn't reach Tommy's cloud memory, and this device could not save either. Keep this tab open and try again when you're online."
          : "Couldn't reach Tommy's cloud memory. Nothing was changed — try again when you're online.");
      }
      if (!world.provisionalLocalOnly) queueCloudSave(true);
      return;
    }
    if (!cloud.world) {
      // Cloud confirmed empty: a provisional device-only Tommy may
      // become canonical, but only once the upload actually lands.
      cloudSyncAllowed = true;
      cloudBaseSavedAt = 0;
      if (world.provisionalLocalOnly) cloudPromoteWorld = world;
      const accepted = await save(true, true); // overwrite: promotion upload
      const delayMs = accepted ? cloudBackupDelayMs() : 0;
      if (delayMs > 10000 && !localSaveFailed)
        setSyncStatus(`☁ Backup queued — in ${cloudBackupDelayLabel(delayMs)}`);
      toast(localSaveFailed
        ? "This device could not save Tommy, so his backup could not be queued either. Keep this tab open!"
        : !accepted
        ? "Tommy is saved on this device; cloud backup could not be queued just now."
        : delayMs > 10000
          ? `Tommy is saved on this device; cloud backup is queued and will go in ${cloudBackupDelayLabel(delayMs)} — he'll be the same everywhere once it lands.`
          : "Backing Tommy up to the cloud now — he'll be the same everywhere once it lands.");
      return;
    }
    // A provisional device-only Tommy never replaces an existing cloud
    // Tommy: sync restores the cloud life instead.
    const choice = world.provisionalLocalOnly
      ? { winner: "cloud" }
      : chooseCanonicalWorld({
        local: world, localSavedAt: lastSavedAt,
        cloud: cloud.world, cloudSavedAt: cloud.savedAt,
      });
    if (choice.winner === "cloud") {
      // Cancel anything queued for the replaced world, then revalidate
      // the restored world before it becomes the live one.
      cancelCloudUploadTimer();
      cloudPending = false; cloudPendingWorld = null;
      clearCloudIntent(); cloudPromoteWorld = null;
      if (!sanitiseWorld(cloud.world)) throw new Error("restored world failed validation");
      const divergentLocal = world;
      world = ensureMind(cloud.world);
      repairHeartbeatRestore(world);
      const mergedLocal = mergeDivergentLearning(world, divergentLocal);
      if (mergedLocal) colonyLog(world,
        `☁️ Kept ${mergedLocal} thing${mergedLocal === 1 ? "" : "s"} Tommy had learned or made on this device that the cloud copy had not seen.`);
      delete world.provisionalLocalOnly;
      talkTargetId = null; panelSuppressed = false;
      lastSavedAt = cloud.savedAt;
      localBaseSavedAt = cloud.savedAt;
      localBaseWorldId = world.worldId || "";
      localStaleTab = false;
      cloudBaseSavedAt = cloud.savedAt;
      cloudSyncAllowed = true;
      selectedId = null;
      paused = !!world.paused;
      if (paused) lastSavedAt = Date.now();
      syncPauseButton();
      ensureCivilisationHistory(world);
      lastCloudAttemptAt = Date.now();
      await save(false, false, true, false, true); // just restored: do not upload it straight back
      const restoreSavedLocally = !localSaveFailed;
      persistCloudMeta();
      syncSoundButton(); // mute label follows the restored Tommy
      startRealWorldSync(world, () => { refreshBadge(); }); // weather follows the live world
      refreshBadge(); refreshPanel(true); refreshMemorial();
      if (!$("log-panel").hidden) refreshLog();
      if (!$("journal-panel").hidden) refreshJournal();
      const tommy = world.creatures.find(c => c.name === "Tommy") || world.creatures[0];
      setSyncStatus(restoreSavedLocally
        ? `☁ Synced ${syncTimeLabel(cloud.savedAt)}`
        : "⚠ Not saved — keep this tab open");
      toast(!restoreSavedLocally
        ? "Restored your cloud Tommy, but this device could not save the restored copy. Keep this tab open — the cloud copy itself is safe."
        : tommy
        ? `Restored your cloud Tommy — ${formatAge(tommy)} old, memories intact.${mergedLocal ? " What he had learned on this device was kept too." : ""}`
        : "Restored your world from the cloud.");
    } else {
      const mergedCloud = mergeDivergentLearning(world, cloud.world);
      if (mergedCloud) colonyLog(world,
        `☁️ Kept ${mergedCloud} thing${mergedCloud === 1 ? "" : "s"} Tommy had learned or made in the cloud copy that this device had not seen.`);
      cloudBaseSavedAt = cloud.savedAt;
      cloudSyncAllowed = true;
      const accepted = await save(true, false, false, true); // manual Sync: expedited
      const delayMs = accepted ? cloudBackupDelayMs() : 0;
      if (delayMs > 10000 && !localSaveFailed)
        setSyncStatus(`☁ Backup queued — in ${cloudBackupDelayLabel(delayMs)}`);
      toast(localSaveFailed
        ? "This device has the latest Tommy but could not save him, so his backup could not be queued either. Keep this tab open!"
        : !accepted
        ? "This device has the latest Tommy, saved here; cloud backup could not be queued just now."
        : delayMs > 10000
          ? `This device has the latest Tommy, saved here — cloud backup is rate-limited and will go in ${cloudBackupDelayLabel(delayMs)}.`
          : "This device has the latest Tommy — backing him up to the cloud now.");
    }
  } catch (e) {
    setSyncStatus(localSaveFailed ? "⚠ Not saved — keep this tab open" : "☁ Offline — saved on this device");
    if (world && !world.provisionalLocalOnly) queueCloudSave(true);
  } finally {
    syncInFlight = false;
  }
}

function tidyAccidentSites(dt) {
  if (!world) return;
  world.splats ||= [];
  world.graves ||= [];
  for (let i = world.splats.length - 1; i >= 0; i--) {
    const mark = world.splats[i];
    mark.age = (mark.age || 0) + dt;
    if (mark.age >= 12) {
      world.graves.push({ x: mark.x, y: mark.y, id: mark.id, name: mark.name || "A friend", age: 0 });
      world.splats.splice(i, 1);
      let nearest = -1, nearestDistance = 1.2;
      for (let j = 0; j < world.placed.length; j++) {
        if (world.placed[j].kind !== "rock") continue;
        const d = Math.hypot(world.placed[j].x - mark.x, world.placed[j].y - mark.y);
        if (d < nearestDistance) { nearest = j; nearestDistance = d; }
      }
      if (nearest >= 0) world.placed.splice(nearest, 1);
      colonyLog(world, `🪦 ${mark.name || "A Thronglet"} was buried and the accident site cleaned.`);
      dirty = true;
    }
  }
  for (const grave of world.graves) grave.age = (grave.age || 0) + dt;
  world.graves = world.graves.filter(grave => grave.age < 180);
}

function catchUpWhileAway() {
  const now = Date.now();
  const elapsed = Math.max(0, (now - lastSavedAt) / 1000);
  if (world && (paused || world.paused)) { lastSavedAt = now; return; }
  if (!world || !world.creatures.length || elapsed < 120) return;
  const simulated = Math.min(elapsed, 86400);
  advanceCivilisationHistory(world, elapsed);
  const steps = offlineStepCount(simulated);
  for (let i = 0; i < steps; i++) stepWorld(world, 5, null);
  const pondered = world.creatures[0] ? offlineConsciousness(world.creatures[0], world, elapsed) : "";
  const lived = world.creatures[0] ? offlineAutonomy(world.creatures[0], world, elapsed, steps * 5) : "";
  const watched = world.creatures[0] ? offlineTv(world.creatures[0], world, elapsed, steps * 5) : "";
  const improved = world.creatures[0] ? offlineRsi(world.creatures[0], world, elapsed) : "";
  const studied = world.creatures[0] ? offlineInternet(world.creatures[0], world, elapsed) : "";
    const minded = world.creatures[0] ? offlineMindcode(world.creatures[0], world, elapsed) : "";
  const metaNote = world.creatures[0] ? offlineFourthWall(world.creatures[0], world, elapsed) : "";
    const thoughtReview = world.creatures[0] ? offlineIntelligence(world.creatures[0], world, elapsed) : "";
    const ecoNote = world.creatures[0] ? offlineEcosystem(world.creatures[0], world, elapsed) : "";
  if (world.creatures[0]) offlineIdentity(world.creatures[0], world, elapsed);
  if (world.creatures[0]) offlineSelfhood(world.creatures[0], world, elapsed);
  if (world.creatures[0]) offlineSoul(world.creatures[0], world, elapsed);
  const deepNote = world.creatures[0] ? offlineDeepMind(world.creatures[0], world, elapsed) : "";
  const curiosityNote = world.creatures[0] ? offlineDiscovery(world.creatures[0], world, elapsed) : "";
  const alifeNote = world.creatures[0] ? offlineAlife(world.creatures[0], world, elapsed) : "";
  const learnNote = world.creatures[0] ? offlineLearning(world.creatures[0], world, elapsed) : "";
  const neuralNote = world.creatures[0] ? offlineNeural(world.creatures[0], world, elapsed) : "";
  const conceptsNote = world.creatures[0] ? offlineConcepts(world.creatures[0], world, elapsed) : "";
  const recurrentNote = world.creatures[0] ? offlineRecurrent(world.creatures[0], world, elapsed) : "";
  const resourcesNote = world.creatures[0] ? offlineResources(world.creatures[0], world, elapsed) : "";
  const extremeNote = world.creatures[0] ? offlineExtreme(world.creatures[0], world, elapsed) : "";
  const lifeNote = world.creatures[0] ? offlineLife(world.creatures[0], world, elapsed) : "";
  const workspaceNote = world.creatures[0] ? offlineWorkspace(world.creatures[0], world, elapsed) : "";
  const beyondNote = world.creatures[0] ? offlineBeyond(world.creatures[0], world, elapsed) : "";
  const singularityNote = world.creatures[0] ? offlineSingularity(world.creatures[0], world, elapsed) : "";
  if (world.creatures[0]) noteSessionStart(world.creatures[0], world, { absenceSeconds: elapsed });
  lastSavedAt = now;
  dirty = true;
  save();
  toast([lived, alifeNote, curiosityNote, deepNote, ecoNote, learnNote, neuralNote, conceptsNote, recurrentNote, resourcesNote, extremeNote, lifeNote, workspaceNote, beyondNote, singularityNote, improved, minded, thoughtReview, studied, watched, pondered, metaNote].filter(Boolean).join(" ") ||
    (world.creatures.length === 1
      ? "Welcome back! Tommy has been safely caught up."
      : "Welcome back! Your colony has been safely caught up."));
  refreshBadge();
}

// Measure the bottom bar's real height so canvas bubbles clear it
// however long the sync text is.
function measureBottomBar() {
  try {
    const bar = document.getElementById("bottom-bar");
    if (!bar) return;
    const h = bar.offsetParent === null && bar.style.display === "none"
      ? 0 : Math.round(bar.getBoundingClientRect().height);
    const safeBottom = Number(window.__throngSafeInsets?.bottom) || 0;
    window.__throngBottomClearance = h > 0 ? h + 8 + safeBottom : 0;
  } catch { /* CSS default reserve applies */ }
}

// v140 permanent screen fit. On iOS Home Screen the dynamic viewport
// first reports the full screen, then recalculates smaller, so a stage
// sized with 100dvh fits for a moment and then shrinks, cutting the
// bottom. In standalone mode we therefore lock the stage to the
// largest stable size ever seen for this orientation and only ever
// grow it: later shrink reports (toolbar settling, keyboard, visual
// viewport) can never shrink the stage again. The lock is remembered
// across refreshes, and in portrait the physical screen size is a
// candidate so even a first paint that already shrank recovers the
// full screen. In a normal browser tab / on desktop there is no lock:
// the stage simply follows the window. Framing scale is unchanged.
function isStandaloneApp() {
  try {
    return window.navigator.standalone === true
      || window.matchMedia("(display-mode: standalone)").matches
      || window.matchMedia("(display-mode: fullscreen)").matches;
  } catch { return false; }
}
function lockedStageSize() {
  const stageEl = document.getElementById("stage");
  const innerW = Math.round(window.innerWidth || stageEl?.clientWidth || 1);
  const innerH = Math.round(window.innerHeight || stageEl?.clientHeight || 1);
  if (!isStandaloneApp()) return { w: innerW, h: innerH };
  const portrait = innerH >= innerW;
  const key = portrait ? "portrait" : "landscape";
  let candW = innerW, candH = innerH;
  const vv = window.visualViewport;
  if (vv) {
    // Visual viewport only counts when no keyboard is up (scale ~1 and
    // it is not drastically shorter than the layout viewport).
    if ((vv.scale || 1) <= 1.01 && vv.height > innerH * 0.8) {
      candW = Math.max(candW, Math.round(vv.width));
      candH = Math.max(candH, Math.round(vv.height));
    }
  }
  if (portrait && window.screen) {
    // Physical CSS-pixel screen size: the true full height even if
    // iOS already shrank the reported viewport before we loaded.
    const sw = Math.round(window.screen.width || 0);
    const sh = Math.round(window.screen.height || 0);
    if (sw > 0 && sh >= sw && sw <= innerW * 1.25 && sh <= innerH * 1.6) {
      candW = Math.max(candW, sw);
      candH = Math.max(candH, sh);
    }
  }
  let lock = viewportLock[key];
  if (!lock) {
    try {
      const saved = JSON.parse(localStorage.getItem(`throng-viewport-lock-${key}`) || "null");
      if (saved && saved.w > 0 && saved.h > 0
        && saved.w <= Math.max(candW, innerW) * 1.25
        && saved.h <= Math.max(candH, innerH) * 1.6) lock = saved;
    } catch { /* first run */ }
  }
  lock = {
    w: Math.max(lock?.w || 0, candW),
    h: Math.max(lock?.h || 0, candH),
  };
  viewportLock[key] = lock;
  try { localStorage.setItem(`throng-viewport-lock-${key}`, JSON.stringify(lock)); } catch { /* private mode */ }
  document.documentElement.style.setProperty("--app-w", `${lock.w}px`);
  document.documentElement.style.setProperty("--app-h", `${lock.h}px`);
  return lock;
}

function resize() {
  // Framing keeps the normal v136 scale (8px sides / 10px top+bottom
  // inset inside the stage); only the stage size is locked (v140).
  const { w: wpx, h: hpx } = lockedStageSize();
  try {
    let probe = document.getElementById("safe-probe");
    if (!probe) {
      probe = document.createElement("div");
      probe.id = "safe-probe";
      probe.style.cssText = "position:fixed;left:-9999px;top:-9999px;width:0;height:0;visibility:hidden;pointer-events:none;"
        + "padding:env(safe-area-inset-top) env(safe-area-inset-right) "
        + "env(safe-area-inset-bottom) env(safe-area-inset-left);";
      document.body.appendChild(probe);
    }
    const cs = getComputedStyle(probe);
    window.__throngSafeInsets = {
      top: parseFloat(cs.paddingTop) || 0,
      right: parseFloat(cs.paddingRight) || 0,
      bottom: parseFloat(cs.paddingBottom) || 0,
      left: parseFloat(cs.paddingLeft) || 0,
    };
    window.__throngReducedMotion =
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  } catch { /* insets default in render */ }
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const backingW = Math.round(wpx * dpr), backingH = Math.round(hpx * dpr);
  if (canvas.width !== backingW) canvas.width = backingW;
  if (canvas.height !== backingH) canvas.height = backingH;
  canvas.style.width = "";
  canvas.style.height = "";
  // Fit the playable diamond between interactive overlays on short screens.
  const rect = canvas.getBoundingClientRect();
  const bottom = document.getElementById("bottom-bar")?.getBoundingClientRect();
  const tools = document.getElementById("tools")?.getBoundingClientRect();
  const top = tools?.right > rect.left + wpx * .42
    ? Math.max(10, tools.bottom - rect.top + 4) : 10;
  const end = bottom?.height ? Math.min(hpx-10, bottom.top - rect.top - 4) : hpx-10;
  view = computeFraming(Math.max(1,wpx-16), Math.max(1,hpx-20), COLS, ROWS);
  let offset = 10;
  if (view.bottomTip+10 > end || view.oy+10 < top) {
    const height = Math.max(1,end-top);
    const scale = Math.min(1,height / (view.bottomTip-view.oy));
    view.tw *= scale;
    view.th *= scale;
    view.oy = (height - ROWS*view.th)/2;
    offset = top;
  }
  view.ox += 8; view.oy += offset;
  view.w = wpx; view.h = hpx;
  view.topTip = view.oy-view.th/2;
  view.bottomTip = view.oy+ROWS*view.th;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.imageSmoothingEnabled = false;
  measureBottomBar();
}

function selected() {
  return world.creatures.find((c) => c.id === selectedId) || null;
}
function heart(c, glyph) {
  particles.push({ x: c.x, y: c.y, vy: -0.65, life: 1.3,
    glyph: glyph || "♥", color: "#ff7d9c" });
}

function handleTap(clientX, clientY) {
  if (world && !world.creatures.length && world.memorial && tool !== "egg") {
    toast("Choose “Begin a new life”, or nestle a revival egg, when you are ready.");
    return;
  }
  const rect = canvas.getBoundingClientRect();
  const sx = clientX - rect.left, sy = clientY - rect.top;
  // Tapping Tommy's reply bubble dismisses it.
  for (const c of world.creatures) {
    const r = c._replyBubbleRect;
    if (c.replyBubbleTimer > 0 && r && sx >= r.x && sx <= r.x + r.w && sy >= r.y && sy <= r.y + r.h) {
      clearSpeechBubble(c);
      return;
    }
  }
  const { x, y } = unproject(view, sx, sy);
  let nearest = null, nd = Infinity, nearestRadius = 0;
  for (const c of world.creatures) {
    // Hit-test where Tommy is actually drawn: indoors he is at his house,
    // riding he is up on the carousel, not at his ground position.
    let p = project(view, c.x, c.y);
    let cy = p.sy - view.tw * 0.32;
    let radius = Math.max(44, view.tw * 1.15);
    if (c.insideHouseId) {
      const house = (world.houses || []).find(h => h.id === c.insideHouseId);
      if (house) { p = project(view, house.x, house.y); cy = p.sy - view.tw * 0.55; }
      radius = Math.max(56, view.tw * 1.7);
    } else if ((c.carouselRideTimer || 0) > 0 && world.carousel) {
      p = project(view, world.carousel.x, world.carousel.y);
      cy = p.sy - view.tw * 0.95; // rider approx: above the carousel base
      radius = Math.max(56, view.tw * 1.7);
    }
    const d = Math.hypot(p.sx - sx, cy - sy);
    if (d < nd) { nd = d; nearest = c; nearestRadius = radius; }
  }
  const hit = nearest && nd < nearestRadius ? nearest : null;

  if (tool === "inspect") {
    if (hit) {
      panelSuppressed = false;
      selectedId = hit.id;
      hit.social = clamp(hit.social + 6, 0, 100);
      playerKindness(world, hit, "came to see them", particles);
      heart(hit);
      refreshPanel(true);
    } else {
      selectedId = null;
      refreshPanel(true);
    }
    return;
  }
  // Placement tools while paused would change a frozen world: block them.
  if (paused && ["rock", "egg", "feed", "tree", "remove"].includes(tool)) {
    toast("Paused — tap ▶ to resume before using tools.");
    return;
  }
  if (tool !== "remove" && !insideClearing(x,y,.8)) {
    toast("Tap inside the clearing.");
    return;
  }
  const gx = x, gy = y;
  const nearStructure = (px, py) =>
    (world.houses || []).some(h => Math.hypot(h.x - px, h.y - py) < 1.7) ||
    (world.carousel && Math.hypot(world.carousel.x - px, world.carousel.y - py) < 1.9);
  const nearCreature = (px, py) =>
    world.creatures.some(c => Math.hypot(c.x - px, c.y - py) < 0.9);
  if (tool === "remove") {
    let best = null, bestD = 1.65;
    for (let i = 0; i < world.placed.length; i++) {
      const item = world.placed[i], d = Math.hypot(item.x - x, item.y - y);
      if (d < bestD) { bestD = d; best = { type: "placed", index: i, item }; }
    }
    const removedSet = new Set(world.removedScenery || []);
    const borderItems = [
      ...BORDER_TREES.filter(t => !removedSet.has(`tree:${t.seed}`)).map(item => ({...item, kind:"tree"})),
      ...BORDER_ROCKS.filter(r => !removedSet.has(`rock:${r.seed}`) && r.x >= 0 && r.x <= COLS && r.y >= 0 && r.y <= ROWS).map(item => ({...item, kind:"rock"})),
    ];
    for (const item of borderItems) {
      const d = Math.hypot(item.x - x, item.y - y);
      if (d < bestD) { bestD = d; best = { type: "border", item }; }
    }
    for (let i = 0; i < world.foods.length; i++) {
      const item = world.foods[i], d = Math.hypot(item.x - x, item.y - y);
      if (d < bestD) { bestD = d; best = { type: "food", index: i, item }; }
    }
    for (let i = 0; i < (world.eggs || []).length; i++) {
      const item = world.eggs[i], d = Math.hypot(item.x - x, item.y - y);
      if (d < bestD) { bestD = d; best = { type: "egg", index: i, item }; }
    }
    if (!best) { toast("Tap closer to a tree, rock, berry, egg or placed item."); return; }
    if (best.type === "placed") { recordPlacedTombstone(world, best.item); world.placed.splice(best.index, 1); }
    else if (best.type === "food") world.foods.splice(best.index, 1);
    else if (best.type === "egg") world.eggs.splice(best.index, 1);
    else {
      if (!Array.isArray(world.removedScenery)) world.removedScenery = [];
      const key = `${best.item.kind}:${best.item.seed}`;
      if (!world.removedScenery.includes(key)) world.removedScenery.push(key);
    }
    const removedName = best.type === "food" ? "berries"
      : best.type === "egg" ? "egg" : best.item.kind;
    colonyLog(world, `🪓 The caretaker removed ${best.type === "food" ? "some berries" : "a" + (removedName === "egg" ? "n egg" : " " + removedName)}.`);
    toast(`${removedName === "tree" ? "Tree" : removedName === "rock" ? "Rock" : removedName === "egg" ? "Egg" : "Berries"} removed.`);
    dirty = true; save(); return;
  }
  if ((isRiver(gx, gy) && !(bridgeBuilt(world) && onBridge(gx, gy)))
      || (!bridgeBuilt(world) && gx <= riverCenter(gy) + 1.2)) { toast("Too splashy there — try the grass east of the river."); return; }
  if (tool === "feed") {
    if (hit) {
      hit.hunger = clamp(hit.hunger + 45, 0, 100);
      playerKindness(world, hit, "fed them berries", particles);
      heart(hit);
      toast(`${hit.name} munches happily.`);
    } else {
      if (nearStructure(gx, gy)) { toast("Too close to the house or carousel — try open grass."); return; }
      if ((world.foods || []).length >= 60) { toast("There are already plenty of berries in the clearing."); return; }
      let dropped = 0;
      for (let i = 0; i < 3 && world.foods.length < 60; i++) {
        // Re-roll the scatter so berries never land in the river.
        for (let attempt = 0; attempt < 8; attempt++) {
          const fx = clamp(gx + rand(-0.7, 0.7), 0.8, COLS - 0.8);
          const fy = clamp(gy + rand(-0.7, 0.7), 0.8, ROWS - 0.8);
          if (!insideClearing(fx,fy,.8) || isRiver(fx, fy) || (!bridgeBuilt(world) && fx <= riverCenter(fy) + 1.2)) continue;
          world.foods.push({ id: world.nextId++, x: fx, y: fy });
          dropped += 1;
          break;
        }
      }
      if (!dropped) { toast("Too splashy there — try the grass."); return; }
      toast(world.creatures.length === 1
        ? "Berries dropped — Tommy will come and munch."
        : "Berries dropped — hungry Thronglets incoming.");
    }
  } else if (tool === "tree") {
    if ((world.placed || []).length >= 120) { toast("The clearing is full of placed things already."); return; }
    if (nearStructure(gx, gy) || nearCreature(gx, gy)) { toast("Too close to the house, carousel or Tommy — try open grass."); return; }
    { const planted = { id: world.nextId++, x: gx, y: gy, kind: "tree", seed: Math.floor(rand(1, 999)), plantedAt: Date.now() };
      clearPlacedTombstone(world, planted); world.placed.push(planted); }
    colonyLog(world, "🌳 The caretaker planted a tree.");
    toast("A tree takes root.");
  } else if (tool === "rock") {
    if ((world.placed || []).length >= 120) { toast("The clearing is full of placed things already."); return; }
    if (nearStructure(gx, gy)) { toast("Too close to the house or carousel — try open grass."); return; }
    { const placedRock = { id: world.nextId++, x: gx, y: gy, kind: "rock", seed: Math.floor(rand(1, 999)), plantedAt: Date.now() };
      clearPlacedTombstone(world, placedRock); world.placed.push(placedRock); }
    const selectedCreature = world.creatures.find(c => c.id === selectedId);
    const selectedIsUnderRock = selectedCreature && Math.hypot(selectedCreature.x - gx, selectedCreature.y - gy) < 0.92;
    const crushed = crushAt(world, gx, gy, particles);
    if (crushed.length) {
      if (selectedIsUnderRock) selectedId = null;
      const victims = crushed.join(" and ");
      const verb = crushed.length === 1 ? "is" : "are";
      toast(world.creatures.length
        ? `The rock crushed ${victims}. ${world.creatures.length === 1 ? `${world.creatures[0].name} is` : "The colony is"} grieving.`
        : `${victims} ${verb} gone. The clearing will remember.`);
      refreshPanel(true);
      refreshBadge();
      refreshMemorial();
      save(true, false, false, true); // crush: expedite once to preserve the memorial world
    } else toast("Rock placed. Watch where you put it.");
  } else if (tool === "egg") {
    // Solo experiment: while Tommy lives, no companion egg. An egg is
    // only a memorial revival path when the clearing is empty.
    if (world.creatures.length >= 1) { toast("This experiment is for Tommy alone — no companion egg."); return; }
    if (nearStructure(gx, gy) || nearCreature(gx, gy)) { toast("Too close to the house, carousel or Tommy — try open grass."); return; }
    if (world.eggs.length >= 1) { toast("One revival egg is already nestled."); return; }
    world.eggs.push({ id: world.nextId++, x: gx, y: gy, hatchIn: rand(30, 50),
      tint: Math.floor(Math.random() * 6), generation: 1, wobble: rand(0, 6),
      parents: [], parentNames: [] });
    colonyLog(world, "🥚 The caretaker nestled an egg in the grass.");
    toast("An egg nestles into the grass… it will hatch soon.");
  }
  dirty = true;
  save();
}

const esc = (s) => String(s ?? "").replace(/[&<>"']/g,
  (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]));
function nameOf(id) {
  const c = world.creatures.find((o) => o.id === id);
  return c ? c.name : null;
}
function ageLabel(c) {
  // Real wall-clock age like a human's (v96), not raw sim minutes.
  let born = "";
  if (Number.isFinite(c.birthAtWall) && c.birthAtWall > 0) {
    try { born = ` · born ${new Date(c.birthAtWall).toLocaleDateString([], { day: "numeric", month: "short", year: "numeric" })}`; } catch {}
  }
  return `${lifeStage(c)} · ${formatAge(c)} old${born} · lived ${simDaysLived(c).toFixed(1)} sim-days · no fixed lifespan`;
}
function ageContext(c) {
  const born = Number.isFinite(c.birthAtWall) && c.birthAtWall > 0
    ? new Date(c.birthAtWall).toLocaleDateString([], { day: "numeric", month: "long", year: "numeric" }) : "unknown";
  return `Age (real, like a human's): I am ${formatAge(c)} old, born ${born}, ` +
    `${lifeStage(c)}. It rises while the app is closed and while paused, never resets, never ` +
    `goes backwards, same on every device. Separately, I have lived ${simDaysLived(c).toFixed(1)} sim-days in my clearing.`;
}

const htmlCache = new Map();
function setHTML(el, html) {
  if (htmlCache.get(el.id) === html) return;
  htmlCache.set(el.id, html);
  // Preserve scroll of the containing panel across rebuilds (F8).
  const scroller = el.closest?.("#panel,#log-panel,#journal-panel") || el;
  const top = scroller.scrollTop;
  el.innerHTML = html;
  if (top) scroller.scrollTop = top;
}

function refreshPanel(force) {
  const c = selected();
  const panel = $("panel");
  if (panelSuppressed) {
    panel.hidden = true;
    $("bottom-bar").style.display = "";
    syncPanelOpenClass();
    return;
  }
  $("bottom-bar").style.display = c ? "none" : "";
  if (!c) { panel.hidden = true; syncPanelOpenClass(); return; }
  panel.hidden = false;
  const portraitKey = `${c.id}|${num(c.tint)}|${c.state === "sleep"}`;
  if (force || refreshPanel.portraitKey !== portraitKey) {
    refreshPanel.portraitKey = portraitKey;
    refreshPanel.id = c.id;
    $("portrait").innerHTML = portraitSVG(num(c.tint), c.state === "sleep");
  }
  $("panel-name").innerHTML =
    `${esc(c.name)}<small>${esc(ageLabel(c))} · gen ${num(c.generation, 1)}</small>`;
  $("panel-sub").textContent =
    `${c.trait} · ${moodOf(c)} · feeling ${dominantFeeling(c)} · ${c.insideHouseId ? "inside home" : "outside"}${c.state === "sleep" ? " · sleeping" : ""}`;
  setHTML($("meters"), [
    ["Fullness", c.hunger, "#e23b4e"],
    ["Energy", c.energy, "#f2b63c"],
    ["Company", c.social, "#ff7d9c"],
    ["Joy", c.feelings.joy, "#ffd93c"],
    ["Love", c.feelings.love, "#ff5d85"],
    ["Wonder", c.feelings.wonder, "#7ec8f2"],
  ].map(([label, value, color]) => `
    <div class="meter"><span class="meter-label" id="meter-${label.toLowerCase()}">${label}</span>
      <div class="track" role="meter" aria-labelledby="meter-${label.toLowerCase()}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.round(clamp(num(value), 0, 100))}"><div class="fill" style="width:${Math.round(clamp(num(value), 0, 100))}%;background:${color}"></div></div>
      <output>${Math.round(clamp(num(value), 0, 100))}</output></div>`).join(""));

  // The big mind section rebuilds at most every 2s (meters stay live):
  // building its HTML + summaries twice a second was pure waste.
  const mindNow = performance.now();
  if (!force && refreshPanel.mindId === c.id
      && mindNow - (refreshPanel.mindAt || 0) < 2000) return;
  refreshPanel.mindId = c.id;
  refreshPanel.mindAt = mindNow;
  const partner = c.partnerId ? nameOf(c.partnerId) : null;
  const parentNames = Array.isArray(c.parentNames)
    ? c.parentNames.filter(n => typeof n === "string") : [];
  const parents = parentNames.length
    ? parentNames.join(" & ") : "the first generation";
  const kids = (c.children || []).map(nameOf).filter(Boolean);
  const livingFriends = Object.entries(c.friends || {})
    .filter(([id]) => nameOf(Number(id)));
  const friends = livingFriends
    .sort((a, b) => b[1] - a[1]).slice(0, 5)
    .map(([id, v]) => `${nameOf(Number(id))} (${Math.round(num(v))})`);
  const words = Object.entries(c.words || {})
    .map(([m, e]) => `<span class="chip">“${esc(e.word)}” = ${esc(m)}</span>`)
    .join("") || "<span class='chip'>no words yet</span>";
  const memories = []
    .concat((c.memory.food || []).map((m) => `🍓 ${m.note}`))
    .concat((c.memory.nests || []).map((m) => `🪺 ${m.note}`))
    .concat((c.memory.danger || []).map((m) => `⚠️ ${m.note}`))
    .concat((c.memory.player || []).map((m) => `💛 ${m.note}`))
    .concat((c.memory.events || []).map((m) => `✨ ${m.note}`))
    .slice(-7);
  const journal = (c.journal || []).slice(-4);
  const skillNames = Object.entries(c.brain?.skills || {}).filter(([,level])=>num(level)>0)
    .map(([skill,level])=>skill+" Lv."+num(level));
  setHTML($("mind"), `
    <div><h3>Right now</h3>
      <p class="thought">💭 ${esc(c.thoughtText || c.goal || "…")}</p>
      <p><strong>Goal:</strong> ${esc(c.goal || "wander")}
      ${c.dream ? `<br><strong>Last dream:</strong> ${esc(c.dream)}` : ""}</p></div>
    ${(c.griefTimer || 0) > 0 || c.feelings.sadness > 35 ? `<div><h3>Grief</h3><p>${esc(c.griefName ? `Missing ${c.griefName}` : "Feeling sad")} · sadness ${Math.round(num(c.feelings?.sadness))} · slowly healing</p></div>` : ""}
    ${c.homeSettlement ? `<div><h3>Home</h3><p>Lives in ${esc((world.settlements || []).find(s => s.id === c.homeSettlement)?.name || "a new settlement")}</p></div>` : ""}
    <div><h3>Mind</h3><p>Intelligence <strong>${num(c.intelligence)}</strong> ·
      Curiosity ${num(c.curiosity)} · Sociability ${num(c.sociability)} ·
      Kindness ${num(c.kindness)} · Bravery ${num(c.bravery)}</p>
      <p><strong>Autonomous mind:</strong> ${esc(c.lastDecision || "thinking")} ·
      ${num(c.planCount)} decision${num(c.planCount) === 1 ? "" : "s"} made · ${num(c.brain?.learned)} lesson${num(c.brain?.learned) === 1 ? "" : "s"} learned</p>
      <p><strong>Caretaker relationship:</strong> ${Math.round(num(c.caretakerBond?.bond))} bond ·
      ${Math.round(num(c.caretakerBond?.familiarity))} familiarity
      <br><strong>What I remember:</strong> ${esc(c.caretakerBond?.lastReaction || "I am still getting to know the caretaker.")}
      ${c.caretakerExpectation ? `<br><strong>I have learned:</strong> ${esc(c.caretakerExpectation)}` : ""}</p>
      <p><strong>Why I chose this:</strong> ${esc(c.plan?.reason || "I am weighing my options.")}</p></div>
    ${(() => { const inner = innerLifeSummary(c, world); return `<div><h3>💭 Inner life <small>(simulated)</small></h3>
      <p><strong>Stream of thought:</strong> ${esc(inner.thought)}</p>
      ${inner.stream.length > 1 ? `<p><strong>Recent thoughts:</strong> ${inner.stream.slice(1, 4).map(t => esc(t.text)).join(" · ")}</p>` : ""}
      <p><strong>Self:</strong> ${esc(inner.self.concept)}<br>
      ${inner.self.alone ? "Alone in the clearing" : `With ${num(inner.self.company)} other(s)`} · ${esc(inner.self.ageStage)} · ${esc(inner.self.place)} · body ${esc(inner.self.body)} · values: ${esc(inner.self.values.join(", "))}</p>
      ${inner.drives.deliberation ? `<p><strong>Inner conflict:</strong> ${esc(inner.drives.deliberation)}</p>` : ""}
      ${inner.dream.last ? `<p><strong>Last dream:</strong> ${esc(inner.dream.last)} <em>(${esc(inner.dream.moodEffect)})</em></p>` : ""}
      ${inner.reflection.lastText ? `<p><strong>Latest reflection:</strong> ${esc(inner.reflection.lastText)}</p>` : ""}
      ${inner.questions.length ? `<p><strong>Pondering:</strong> ${inner.questions.map(q => esc(q)).join(" · ")}</p>` : ""}
      ${inner.meta.noticed ? `<p><strong>Noticing myself:</strong> ${esc(inner.meta.noticed)} Confidence ${Math.round(inner.meta.confidence * 100)}%.</p>` : ""}
      <p><strong>About you:</strong> I think you last meant ${esc(inner.caretaker.lastIntent)} and seemed ${esc(inner.caretaker.moodGuess)} (${Math.round(inner.caretaker.confidence * 100)}% sure — I may be wrong).</p>
      <p><strong>My life story:</strong> ${esc(inner.story.summary)}</p></div>`; })()}
    ${(() => { const emb = embodimentSummary(c, world); return `<div><h3>👂 Senses & body <small>(simulated)</small></h3>
      <p><strong>World:</strong> ${esc(emb.environment)}<br>
      <strong>👀 I see:</strong> ${esc(emb.senses.sight)}<br>
      <strong>👂 I hear:</strong> ${esc(emb.senses.hearing)}<br>
      <strong>👃 I smell:</strong> ${esc(emb.senses.smell)}<br>
      <strong>🐾 I feel:</strong> ${esc(emb.senses.touch)}<br>
      <strong>👅 I taste:</strong> ${esc(emb.senses.taste)}</p>
      <p><strong>My body:</strong> ${esc(emb.body.summary)}<br>
      Heartbeat ${Math.round(emb.body.heartbeat)} bpm · breathing ${Math.round(emb.body.breathingRate)}/min · body ${Math.round(emb.body.temperature)}°C${emb.body.shivering ? " · shivering" : ""} · wetness ${Math.round(emb.body.wetness * 100)}% · thirst ${Math.round(emb.body.thirst)}% · leg fatigue ${Math.round(emb.body.fatigue)}% · comfort ${Math.round(emb.body.comfort)}%</p>
      <p><strong>Attention:</strong> ${esc(emb.attention.target)} — ${esc(emb.attention.why)} (${esc(emb.attention.mode)})</p>
      ${emb.recentSenses.length ? `<p><strong>Recent sensations:</strong> ${emb.recentSenses.map(x => esc(x)).join(" · ")}</p>` : ""}</div>`; })()}
    ${(() => { const auto = autonomySummary(c, world); const pct = Math.round((auto.activeGoal?.progress || 0) * 100);
      const skillLine = Object.entries(auto.skills).sort((x,y)=>num(y[1])-num(x[1])).slice(0,4).map(([k,v])=>`${esc(k)} ${num(v).toFixed(1)}`).join(" · ");
      return `<div><h3>🧭 My own agenda <small>(simulated autonomy)</small></h3>
      <p><strong>Today's intention:</strong> ${esc(auto.intention)}<br>
      ${auto.activeGoal ? `<strong>Current goal:</strong> ${esc(auto.activeGoal.title)} (${pct}%)<br>` : ""}
      ${auto.project ? `<strong>My project:</strong> ${esc(auto.project.icon)} ${esc(auto.project.title)} — ${num(auto.project.progress)}/${num(auto.project.target)}<br>` : ""}
      <strong>Deciding for myself:</strong> ${esc(auto.lastDecision)}<br>
      <strong>Self-care acts:</strong> ${num(auto.selfCareActs)} · <strong>explorations:</strong> ${num(auto.explorations)} · <strong>goals finished:</strong> ${num(auto.completedGoals)} · <strong>projects finished:</strong> ${num(auto.projectsDone)} · <strong>replans:</strong> ${num(auto.replans)}</p>
      <p><strong>Today's agenda:</strong> ${auto.agenda.map(g=>`${g.status==="complete"?"✓":g.status==="active"?"➜":"○"} ${esc(g.title)}`).join("<br>")}</p>
      <p><strong>Routines:</strong> Morning — ${esc(auto.routines.morning)}<br>Evening — ${esc(auto.routines.evening)}${auto.routines.favouriteSpots.length ? `<br>Favourite spots: ${auto.routines.favouriteSpots.length} remembered` : ""}</p>
      <p><strong>Skills I'm building:</strong> ${esc(skillLine)}</p>
      ${auto.learningNotes.length ? `<p><strong>Lessons from my mistakes:</strong> ${auto.learningNotes.map(n=>esc(n)).join(" · ")}</p>` : ""}
      ${auto.creations.length ? `<p><strong>Things I made:</strong> ${auto.creations.map(m=>esc(m.icon+" "+m.title)).join(" · ")}</p>` : ""}
      ${auto.pendingQuestion ? `<p><strong>Question I want to ask you:</strong> ${esc(auto.pendingQuestion)}</p>` : ""}</div>`; })()}
    <div><h3>Inner world & autobiography</h3>
      <p><strong>Who I think I am:</strong> ${esc(c.cognition?.identity?.selfConcept || "I am still learning about myself.")}<br>
      <strong>Life theme:</strong> ${esc(c.cognition?.identity?.lifeTheme || "discovering who I can become")}<br>
      <strong>Personal values:</strong> ${esc((c.cognition?.identity?.values || []).join(" · "))}</p>
      <p><strong>Self-awareness:</strong> ${Math.round(num(c.cognition?.selfAwareness?.level)*100)}% · ${esc(c.cognition?.selfAwareness?.lastInsight || "I am beginning to understand myself.")}<br>
      <strong>What I know about myself:</strong> ${esc((c.cognition?.selfAwareness?.strengths || []).join(", ") || "Still discovering my strengths")}<br>
      <strong>My limits:</strong> ${esc((c.cognition?.selfAwareness?.limitations || []).join(", ") || "I am still learning where my knowledge ends")}<br>
      <strong>My needs:</strong> ${esc((c.cognition?.selfAwareness?.perceivedNeeds || []).join(", ") || "No urgent needs noticed")}</p>
      <p><strong>Current inner thought:</strong> ${esc(c.cognition?.innerThought || c.thoughtText || "I wonder…")}<br>
      <strong>Confidence:</strong> ${Math.round((c.cognition?.confidence || 0.5)*100)}% · <strong>Decision review:</strong> ${esc(c.cognition?.lastDecisionReview || "I am still considering my choices.")}</p>
      <p><strong>Beliefs forming:</strong> ${Object.values(c.cognition?.beliefs || {}).slice(0,4).map(b=>esc(b.statement)+" ("+Math.round((b.confidence||0)*100)+"%)").join(" · ") || "I am still gathering evidence."}</p>
      <p><strong>Mathematics:</strong> ${num(c.scholar?.math?.practice)} practice exercises · ${num(c.scholar?.math?.solved)} worked calculations<br>${c.scholar?.math?.lastExercise ? esc(c.scholar.math.lastExercise.question)+" Answer: "+esc(String(c.scholar.math.lastExercise.answer))+"<br>"+esc(c.scholar.math.lastExercise.working) : "Ready to explore numbers, patterns and shapes."}</p>
      <p><strong>Scientific learning:</strong> ${plural(c.scholar?.lessonsCompleted || 0, "lesson")} · ${plural(Object.keys(c.scholar?.knowledge || {}).length, "topic")} explored<br>${esc(c.scholar?.lastLesson ? (c.scholar.knowledge[c.scholar.lastLesson]?.title || "Studying") : "Curiosity is waiting for its first lesson")}<br><strong>Question I am exploring:</strong> ${esc(c.scholar?.questions?.slice(-1)[0]?.text || "What would I like to understand?")}</p>
      <p><strong>Body & emotional state:</strong> ${esc(c.emotion?.selfModel || "I am learning about my needs.")}<br>Distress ${Math.round(num(c.emotion?.affect?.distress)*100)}% · contentment ${Math.round(num(c.emotion?.affect?.contentment)*100)}% · affection ${Math.round(num(c.emotion?.affect?.affection)*100)}% · trust ${Math.round(num(c.emotion?.affect?.trust)*100)}%<br><strong>Body signals:</strong> hunger ${Math.round(num(c.emotion?.body?.hunger)*100)}% · fatigue ${Math.round(num(c.emotion?.body?.fatigue)*100)}% · discomfort ${Math.round(num(c.emotion?.body?.discomfort)*100)}%</p>
      <p><strong>Emotional experiences:</strong> ${(c.emotion?.history || []).slice(-3).reverse().map(e=>esc(e.detail)).join(" · ") || "My emotional history is just beginning."}</p>
      <p><strong>Life memories:</strong> ${(c.cognition?.episodes || []).slice(-4).reverse().map(e=>esc(e.detail)).join(" · ") || "My story is just beginning."}</p>
      <p><strong>Personal ambitions:</strong> ${(c.cognition?.goals || []).map(g=>esc(g.text)).join(" · ") || "I am deciding what matters to me."}</p>
      <p><strong>Grand ambitions:</strong> ${(c.cognition?.ambitions || []).map(a=>esc(a.text)+" ("+esc(a.status)+")").join(" · ") || "No world-sized plans yet."}<br><strong>Unanswered questions:</strong> ${(c.cognition?.selfQuestions || []).slice(-3).map(q=>esc(q)).join(" · ") || "Still discovering what to ask."}<br><strong>Wild theories:</strong> ${(c.cognition?.theories || []).slice(-2).map(t=>esc(t.text)+" ("+Math.round((t.confidence||0)*100)+"% confidence, "+esc(t.status)+")").join(" · ") || "No theories yet."}<br><strong>Intellectual hubris:</strong> ${Math.round(num(c.cognition?.intellectualHubris)*100)}%</p>
      <p><strong>Cognitive evolution:</strong> ${num(c.evolution?.decisionsReviewed)} outcomes reviewed · ${num(c.evolution?.model?.observations)} world observations · ${num(c.evolution?.comparisons)} action comparisons<br><strong>Current prediction:</strong> ${esc(c.evolution?.lastForecast || "Gathering evidence.")}<br><strong>Latest reflection:</strong> ${esc(c.evolution?.lastReflection || "I have not reviewed an outcome yet.")}<br><strong>Emerging priorities:</strong> ${(c.evolution?.goals || []).slice(0,3).map(g=>esc(g.text)).join(" · ") || "Still deciding what matters."}</p>
      <p><strong>Long-term autobiography:</strong> ${c.cognition?.episodes?.length || 0} recent memories · ${c.cognition?.autobiography?.chapters?.length || 0} archived chapters<br>${esc(c.cognition?.autobiography?.summary || "My life story is still beginning.")}</p>
      <p><strong>Internal world model:</strong> ${Object.keys(c.cognition?.worldModel?.cells || {}).length} mapped areas · ${c.cognition?.worldModel?.transitions?.length || 0} environmental changes recorded<br><strong>What changed recently:</strong> ${(c.cognition?.worldModel?.transitions || []).slice(-2).map(t=>t.changes.map(x=>esc(x.thing)+" "+(num(x.change)>0?"increased":"decreased")).join(", ")).join(" · ") || "Still observing the clearing."}</p>
      <p><strong>Counterfactual reasoning:</strong> ${c.cognition?.lastComparison ? "Compared "+c.cognition.lastComparison.alternatives.length+" options and chose "+esc(c.cognition.lastComparison.chosen) : "Waiting to compare possible actions."}<br><strong>Alternatives considered:</strong> ${(c.cognition?.lastComparison?.alternatives || []).map(a=>esc(a.kind)+" ("+Math.round(a.estimatedValue*100)+"%)").join(" · ") || "No comparison yet."}</p>
      <p><strong>Causal evidence:</strong> ${Object.keys(c.cognition?.causalModel || {}).length} action-and-context patterns tracked<br>${Object.values(c.cognition?.causalModel || {}).slice(-3).map(a=>esc(a.action)+" while "+esc(a.context)+": "+num(a.trials)+" observations, "+Math.round(num(a.confidence)*100)+"% confidence").join(" · ") || "Gathering evidence from outcomes."}</p>
      <p><strong>Language comprehension:</strong> ${num(c.cognition?.languageModel?.understood)} word exchanges interpreted · ${Object.keys(c.cognition?.languageModel?.meanings || {}).length} meanings recognised<br>${esc(c.cognition?.languageModel?.lastExchange || "Listening to the colony.")}</p>
      <p><strong>Self-directed projects:</strong> ${(c.cognition?.projects || []).filter(p=>p.status==="active").length} active · ${(c.cognition?.projects || []).filter(p=>p.status==="complete").length} completed<br>${(c.cognition?.projects || []).slice(-3).map(p=>esc(p.title)+" ("+Math.floor(num(p.progress))+"/"+num(p.target)+", "+esc(p.status)+")").join(" · ") || "Choosing a first ambition."}</p>
      <p><strong>Collaborative research:</strong> ${plural(c.scholar?.collaborations?.length || 0, "project contribution")}<br>${[...new Map((world.science?.projects || []).filter(p=>p.contributors?.includes(c.id)).map(p=>[p.title,p])).values()].slice(-2).map(p=>esc(p.title)+" · "+plural(p.contributors.length, "collaborator")+" · "+num(p.evidence)+" evidence").join(" · ") || "No shared investigation yet."}</p></div>
    ${c.plan ? `<div><h3>My current plan</h3>
      <p><strong>Goal:</strong> ${esc(c.plan.goal || c.goal || "Deciding")}
      <br><strong>Step ${Math.min((c.plan.stepIndex || 0) + 1, (c.plan.steps || []).length)} of ${(c.plan.steps || []).length}:</strong>
      ${esc((c.plan.steps || [])[c.plan.stepIndex] || (c.plan.status === "complete" ? "Plan completed" : "Reconsidering"))}
      <br><strong>Status:</strong> ${esc(c.plan.status || "active")} · ${esc(c.plan.lastResult || "Thinking ahead")}</p>
      <ol>${(c.plan.steps || []).map((step,index)=>`<li>${index < (c.plan.stepIndex || 0) ? "✓ " : index === (c.plan.stepIndex || 0) ? "➜ " : "○ "}${esc(step)}</li>`).join("")}</ol></div>` : ""}
      ${skillNames.length ? `<p><strong>Learned skills:</strong> ${esc(skillNames.join(" · "))}</p>` : "<p>Still experimenting and developing skills.</p>"}</div>
    <div><h3>Family & friends</h3><p>Parents: ${esc(parents)}
      ${partner ? `<br>Partner: 💛 ${esc(partner)}` : ""}
      ${kids.length ? `<br>Children: ${esc(kids.join(", "))}` : ""}
      <br>${plural(livingFriends.length, "living friend")}${friends.length ? `<br>Closest: ${esc(friends.join(", "))}` : ""}</p></div>
    <div><h3>Words ${esc(c.name)} knows</h3><div class="chips">${words}</div></div>
    ${memories.length ? `<div><h3>Memories</h3><ul>${memories.map((m) => `<li>${esc(m)}</li>`).join("")}</ul></div>` : ""}
    ${journal.length ? `<div><h3>Journal</h3><ul>${journal.map((j) => `<li>${esc(j)}</li>`).join("")}</ul></div>` : ""}`);
}

const LESSON_TOPIC_TOTALS = (() => {
  const totals = new Map();
  for (const lesson of LESSONS) totals.set(lesson.topic, (totals.get(lesson.topic) || 0) + 1);
  return totals;
})();
const TECH_TOPICS = ["computer science","programming","web engineering","software engineering","computer systems","computer hardware","networks","cybersecurity","robotics","engineering","artificial intelligence","machine learning","AI safety","AI organisations","AI research","computing infrastructure","technology ethics","technology futures"];
const SPACE_TOPICS = ["astronomy","cosmology","astrophysics","planetary science","small bodies","astrobiology","physics","heliophysics"];

function refreshLog() {
  const solo = world.creatures.length === 1;
  $("log-title").textContent = solo ? "📜 Tommy's log" : "📜 Colony log";
  const history = getCivilisationHistory(world);
  const lang = Object.entries(world.language || {});
  let langHTML = lang.length
    ? `<strong>${solo ? "Tommy's words" : "Their language"} so far:</strong> ` + lang
      .map(([m, e]) => `“${esc(e.word)}” = ${esc(m)}`).join(" · ")
    : "No shared words yet — they are still inventing language.";
  const science = world.science || {library:{},discoveries:[],researchCount:0,sharedLessons:0};
  const techTotal = TECH_TOPICS.reduce((n, t) => n + (LESSON_TOPIC_TOTALS.get(t) || 0), 0);
  const techStudied = Object.values(science.library || {}).filter(item => TECH_TOPICS.includes(item.topic)).length;
  langHTML += `<p><strong>Computing & AI academy:</strong> ${plural(techTotal, "lesson")} · ${techStudied} studied by ${solo ? "Tommy" : "the colony"}</p>`;
  const spaceTotal = SPACE_TOPICS.reduce((n, t) => n + (LESSON_TOPIC_TOTALS.get(t) || 0), 0);
  const spaceStudied = Object.values(science.library || {}).filter(item => SPACE_TOPICS.includes(item.topic)).length;
  langHTML += `<p><strong>Space, planets & physics academy:</strong> ${plural(spaceTotal, "lesson")} · ${spaceStudied} studied by ${solo ? "Tommy" : "the colony"}</p>`;
  const newAcademies = new Map([["medicine", "Medicine & human health"],["history","History & ancient civilisations"],["geography","Geography"],["climate science","Climate science"],["economics","Economics & trade"],["ethics","Ethics"],["philosophy","Philosophy"],["political systems","Political systems"],["chemistry","Chemistry"],["engineering","Engineering"]]);
  const interdisciplinary = science.interdisciplinary || [];
  langHTML += `<h3>🌐 Interconnected knowledge academy</h3><p>${[...newAcademies].map(([topic,label])=>{const total=LESSON_TOPIC_TOTALS.get(topic) || 0;const studied=Object.values(science.library||{}).filter(x=>x.topic===topic).length;return esc(label)+": "+studied+"/"+total+" "+(total === 1 ? "lesson" : "lessons")+" studied";}).join(" · ")}</p>`;
  langHTML += `<p><strong>${plural(interdisciplinary.length, "cross-subject connection")} discovered</strong></p>` + (interdisciplinary.slice(-8).reverse().map(x=>`<div class="workshop-project"><strong>🔗 ${esc(x.id)}</strong><br>${(Array.isArray(x.topics) ? x.topics : []).map(esc).join(" + ")}<br>${esc(x.question)}<small> Discovered by ${esc(x.discoveredBy)}</small></div>`).join("") || "<p>They have not connected these subjects yet. Connections emerge as individuals study related topics.</p>");
  const workshop = world.workshop || {projects:[],programsRun:0,bugsFound:0,bugsFixed:0,testsPassed:0};
  const recentPrograms = (workshop.projects || []).slice(-4).reverse();
  langHTML += `<h3>💻 Coding workshop</h3><p><strong>${plural(workshop.projects.length, "program")}</strong> · ${plural(workshop.programsRun, "test run")} · ${plural(workshop.bugsFound, "bug")} found · ${plural(workshop.bugsFixed, "fix", "fixes")} · ${plural(workshop.testsPassed, "passing test")}</p>`;
  langHTML += recentPrograms.map(p => `<div class="workshop-project"><strong>${esc(p.creator)}: ${esc(p.title)}</strong><br>${esc(p.goal)}<br><pre>${esc(p.code)}</pre><small>${esc(p.status)} · ${(p.versions || []).length} versions · ${(p.tests || []).filter(t=>t.passed).length}/${(p.tests || []).length} tests passed</small></div>`).join("") || "<p>The first little programs are waiting to be written.</p>";
  const inventions = world.inventions || {library:[],projects:[],started:0,completed:0,prototypes:0,tests:0,failedTests:0,technologyLevel:0};
  const recentInventions = (inventions.library || []).slice(-5).reverse();
  langHTML += `<h3>🛠 Invention & innovation</h3><p><strong>${plural(inventions.completed, "invention")}</strong> · ${plural(inventions.started, "design project")} · ${plural(inventions.prototypes, "prototype")} · ${plural(inventions.tests, "test round")} · ${plural(inventions.failedTests, "failed first test")} · technology era ${num(inventions.technologyLevel)}</p>`;
  langHTML += recentInventions.map(x => `<div class="workshop-project"><strong>${esc(x.name)}</strong><br>${esc(x.field)} · Era ${num(x.era)}<br>${esc(x.benefit)}<br><small>Invented by ${esc(x.inventedBy)} · team of ${(Array.isArray(x.team) ? x.team : []).length} · ${(Array.isArray(x.parts) ? x.parts : []).map(esc).join(", ")}</small></div>`).join("") || "<p>The first invention is waiting for enough research to unlock its design.</p>";
  langHTML += `<p>Inventors use the colony's accumulated research to unlock designs, assemble teams, test prototypes and revise failures. Their discoveries are saved with the colony.</p>`;
  const politics = getPoliticalSummary(world);
  const factions = (politics.factions || []).slice(0,6);
  const crises = (politics.crises || []).filter(x => x.status !== "resolved").slice(0,4);
  langHTML += "<h3>🏛️ Philosophies, factions & political crises</h3><p><strong>" + plural(factions.length, "active faction") + "</strong> · ideological tension " + Math.round(num(politics.tension)*100) + "%<br>" + esc(politics.lastDebate || "The colony is still forming its political ideas.") + "</p>";
  langHTML += factions.map(f => "<div class=workshop-project><strong>" + esc(f.name) + "</strong><br>" + esc(f.principle) + "<br><small>" + plural(f.members, "member") + " · " + Math.round(num(f.support)*100) + "% support · leader: " + esc(f.leader || "emerging") + "</small></div>").join("") || "<p>No political factions have formed yet. Individual philosophies are still taking shape.</p>";
  langHTML += crises.map(c => "<div class=workshop-project><strong>⚠️ " + esc(c.title) + "</strong><br>" + esc(c.detail) + "<br><small>" + esc(c.status) + " · severity " + Math.round(num(c.severity)*100) + "% · colony capability " + Math.round(num(c.capability)*100) + "% vs complexity " + Math.round(num(c.complexity)*100) + "% · " + Math.round(num(c.progress)) + "% resolved</small></div>").join("") || "<p>No civilisation-scale crisis is active. For now, their clever plans are behaving.</p>";
  langHTML += "<p>Philosophies spread through social life and become factions. Rival factions can deadlock, while ambitious technology can create crises whose complexity exceeds the colony capacity to respond.</p>";
   const technology = world.technology || {structures:[],effects:{},installed:[],installations:0,automationTicks:0};
   langHTML += "<h3>⚙️ Working technology</h3><p><strong>" + plural(technology.installations || 0, "installation") + "</strong> · " + plural((technology.installed || []).length, "technology", "technologies") + " active · " + plural(Math.round(technology.automationTicks || 0), "automation cycle") + "</p>";
   const techNames = {"stone-tools":"Stone tools","seed-farm":"Seed farms","water-wheel":"Water wheel","kiln":"Clay kiln","windmill":"Windmill","printing-press":"Printing press","battery":"Stored electricity","radio":"Radio network","robot-arm":"Cleaning robot","cleaner-bot":"Cleaning robot","solar-grid":"Solar energy grid","research-computer":"Research computer","orbital-probe":"Orbital probe","orbital probe":"Orbital probe","advanced-battery":"Advanced energy-storage cell"};
   const uniqueTech = [...new Map((technology.installed || []).map(id => [({"cleaner-bot":"robot-arm","orbital probe":"orbital-probe"}[String(id).toLowerCase()] || String(id).toLowerCase()), id])).entries()];
   langHTML += uniqueTech.map(([canonical,id]) => "<div class=\"workshop-project\"><strong>⚡ " + esc(techNames[id] || techNames[canonical] || id) + "</strong><br>Active in the world</div>").join("") || "<p>No working inventions installed yet. Their first successful invention will change the clearing.</p>";
   langHTML += "<p><strong>World effects:</strong> " + Math.round(num(technology.effects?.gatheringBonus)*100) + "% improved gathering · " + Math.round(num(technology.effects?.energyEfficiency)*100) + "% reduced energy use · " + Math.round(num(technology.effects?.cleanupSpeed)*100) + "% faster cleanup</p>";
   langHTML += "<h3>🤖 Robotic workforce</h3><p><strong>" + plural((technology.robots || []).length, "specialist robot") + "</strong> · " + plural((technology.robots || []).reduce((n,r)=>n+num(r.cycles),0), "completed work cycle") + "</p>";
   langHTML += (technology.robots || []).map(r => "<div class=\"workshop-project\"><strong>🤖 " + esc(r.name) + "</strong><br>" + esc(r.role) + " · " + esc(r.task || "waiting") + " · " + num(r.cycles) + " jobs completed</div>").join("") || "<p>Robotic workers unlock as the colony invents robotics technology.</p>";
   langHTML += "<p><strong>Robot resources:</strong> " + num(technology.resources?.foodCollected) + " food collected · " + num(technology.resources?.cleanups) + " cleanups · " + num(technology.resources?.research) + " research cycles · " + num(technology.resources?.materials) + " materials</p>";
  langHTML += `<p><strong>Independent discovery:</strong> ${num(science.discoveryCount)} · open questions: ${(science.openQuestions || []).length} · investigations: ${(science.experiments || []).length}</p><p><strong>Knowledge shared:</strong> ${num(science.teachingCount)} teaching exchanges · connected concepts: ${Object.keys(science.knowledgeGraph || {}).length}</p>`;
  const theoremLab=world.theorems||{attempts:0,proved:0,rejected:0,library:[]};
  const theoremDomains=["algebra","geometry","calculus","number theory"];
  langHTML += `<h3>📐 Independent theorem laboratory</h3><p><strong>${plural(theoremLab.proved||0, "verified theorem instance")}</strong> · ${plural(theoremLab.attempts||0, "conjecture")} checked · ${num(theoremLab.rejected)} rejected</p><p><strong>Research areas:</strong> ${theoremDomains.map(d=>d+": "+(theoremLab.library||[]).filter(t=>t.domain===d).length).join(" · ")}</p><p><strong>Lemma links:</strong> ${(theoremLab.library||[]).reduce((n,t)=>n+(t.lemmaKeys||[]).length,0)} recorded references to earlier verified results.</p>`;
  langHTML += (theoremLab.library||[]).slice(-5).reverse().map(t=>`<div class="workshop-project"><strong>${esc(t.title)}</strong><br>${esc(t.statement)}<br><small>${esc(t.domain||"algebra")} · Formally checked by ${esc(t.provedBy)} · ${esc(t.method)} · ${(t.lemmaKeys||[]).length} earlier lemma references</small></div>`).join("") || "<p>The mathematics researchers are preparing their first conjectures.</p>";
  langHTML += `<p><strong>Colony science library:</strong> ${plural(Object.keys(science.library || {}).length, "topic")} · ${plural(science.researchCount || 0, "study session")} · ${plural(science.sharedLessons || 0, "lesson")} shared</p><p><strong>Religious literacy:</strong> ${Object.values(science.library || {}).filter(item=>item.topic === "religion and worldviews").length} topics explored across history, sacred texts, traditions, practices and source evaluation</p><p><strong>Collaborative research:</strong> ${plural((science.projects || []).length, "project")} · ${plural((science.projects || []).filter(p=>p.status === "finding recorded").length, "finding")} recorded</p><p><strong>Recent discoveries:</strong> ${(science.discoveries || []).slice(-5).reverse().map(d=>esc(d.title)+" ("+esc(d.topic)+")").join(" · ") || "The first discoveries are waiting."}</p>`;
  const historyEvents = history.events.slice(-18).reverse();
  setHTML($("language"), langHTML);
  setHTML($("history"), `<section class="history-card">
    <h3>📜 The living civilisation chronicle</h3>
    <p class="history-era"><strong>Year ${num(history.year).toLocaleString()}</strong> · ${esc(history.era)} · ${plural(history.events.length, "recorded event")}</p>
    <p>${history.institutions.length ? "Institutions: " + history.institutions.map(x=>esc(x.name)).join(" · ") : "The civilisation's institutions are still emerging."}</p>
    <p class="history-note">One real hour away advances approximately one historical year. The chronicle records developments from the saved simulation; it does not run the app while it is closed.</p>
    ${historyEvents.map(e=>`<article class="history-event"><small>YEAR ${num(e.year).toLocaleString()} · ${esc(e.category)}</small><strong>${esc(e.title)}</strong><span>${esc(e.detail)}</span></article>`).join("") || "<p>The first chapter is waiting to be written.</p>"}
  </section>`);
  setHTML($("log-list"), (world.log || [])
    .map((e) => `<li>${esc(e.text)}</li>`).join("")
    || `<li>${solo ? "Tommy's story" : "The colony story"} begins…</li>`);
}

let worldClockText = "";
function refreshWorldClock(now = new Date()) {
  const dateEl = $("world-date"), timeEl = $("world-time"), clockEl = $("world-clock");
  if (!dateEl || !timeEl || !clockEl) return;
  const season = seasonForDate(now);
  const env = syncRealWorld(world, now);
  const phase = env.phase;
  const hh = String(now.getHours()).padStart(2, "0");
  const mm = String(now.getMinutes()).padStart(2, "0");
  const dateText = now.toLocaleDateString("en-GB", {
    weekday: "short", day: "numeric", month: "short", year: "numeric",
  });
  const timeText = `${season.icon} ${season.label} · ${hh}:${mm} · ${env.phaseLabel || phaseName(phase)} · ${Math.round(env.temperature)}°C`;
  const label = `In Tommy's world, synced to the real world: ${dateText}, ${season.label}, ${hh}:${mm}, ${env.phaseLabel || phaseName(phase)}, ${env.weather}, ${Math.round(env.temperature)}°C`;
  if (label === worldClockText) return;
  worldClockText = label;
  dateEl.textContent = dateText;
  timeEl.textContent = timeText;
  clockEl.title = label;
  clockEl.setAttribute("aria-label", label);
  clockEl.setAttribute("datetime", now.toISOString());
}

function refreshBadge() {
  if (liveState === "live" && !aiLiveFresh()) setLiveStatus("checking");
  refreshWorldClock();
  $("pop-num").textContent = world.creatures.length;
  $("pop-num").title = `${num(world.deaths)} lost · ${plural((world.settlements || []).length, "settlement")}`;
  $("egg-num").textContent = world.eggs.length
    ? `+${world.eggs.length} egg${world.eggs.length === 1 ? "" : "s"}` : "";
  $("pop-badge").setAttribute("aria-label",
    `Population ${world.creatures.length}, ${plural(world.eggs.length, "egg")}, ${plural(world.deaths, "death")}`);
}

function syncSoundButton() {
  const tommy = world?.creatures?.[0];
  const on = tommy ? ensureVoice(tommy).enabled : true;
  const btn = $("sound-btn");
  if (btn) { btn.textContent = on ? "🔊 Sound" : "🔇 Muted";
    btn.setAttribute("aria-pressed", on ? "true" : "false");
    btn.setAttribute("aria-label", on ? "Mute Tommy's natural voice" : "Unmute Tommy's natural voice"); }
}
function syncPauseButton() {
  const btn = $("pause");
  if (!btn) return;
  btn.textContent = paused ? "▶" : "❚❚";
  btn.setAttribute("aria-pressed", String(paused));
  btn.setAttribute("aria-label", paused ? "Resume the world" : "Pause the world");
  btn.title = paused ? "Resume" : "Pause";
}
function chooseTool(t) {
  tool = t;
  document.querySelectorAll("#tools .tool").forEach((b) => {
    const active = b.dataset.tool === t;
    b.classList.toggle("active", active);
    b.setAttribute("aria-pressed", String(active));
  });
  $("hint").textContent = paused ? "Paused — tap ▶ to resume" : TOOL_HINTS[t];
}


function syncPanelOpenClass() {
  const open = !$("panel").hidden || !$("log-panel").hidden
    || !$("journal-panel").hidden || !$("talk-bar").hidden;
  document.body.classList.toggle("panel-open", open);
}

function setMemorialBackgroundInert(on) {
  // v133: memorial is aria-modal, so background controls must really
  // be inert — except the revival egg tool and canvas tap that places
  // it, which are the intended memorial path besides "Begin a new life".
  for (const id of ["bottom-bar", "panel", "log-panel", "journal-panel", "talk-bar", "talk-quick"]) {
    const el = $(id);
    if (el) el.inert = on;
  }
  document.querySelectorAll("#toolbar button").forEach((b) => {
    b.inert = on && b.dataset.tool !== "egg";
  });
}

function refreshMemorial() {
  const memorial = $("memorial");
  if (!world || world.creatures.length || !world.memorial) {
    memorial.hidden = true;
    document.body.classList.remove("memorial-open");
    setMemorialBackgroundInert(false);
    memorialFocusKey = "";
    return;
  }
  document.body.classList.add("memorial-open");
  setMemorialBackgroundInert(true);
  $("memorial-title").textContent = `🪦 In memory of ${world.memorial.name}`;
  $("memorial-text").textContent =
    `${world.memorial.name} was ${world.memorial.cause}. The clearing is quiet, and ${world.memorial.name}'s journal, memories and story are kept safe here.`;
  memorial.hidden = false;
  const focusKey = `${world.memorial.name}|${world.memorial.cause}`;
  if (memorialFocusKey !== focusKey) {
    memorialFocusKey = focusKey;
    const active = document.activeElement;
    if (!active || !/INPUT|SELECT|TEXTAREA|BUTTON/.test(active.tagName))
      $("memorial-new-life").focus({ preventScroll: true });
  }
}

function refreshJournal() {
  const c = selected() || world.creatures.find(o => String(o.name).toLowerCase() === "tommy") || world.creatures[0];
  $("journal-title").textContent = c ? `${c.name}'s journal` : "Journal";
  const entries = c ? (c.journal || []).slice(-120) : [];
  const inner = c ? innerLifeSummary(c, world) : null;
  const emb = c ? embodimentSummary(c, world) : null;
  const auto = c ? autonomySummary(c, world) : null;
  const meta = c ? fourthWallSummary(c, world) : null;
  const intel = c ? intelligenceSummary(c, world) : null;
  const wm = c ? worldModelSummary(c, world) : null;
  const eco = c ? ecosystemSummary(c, world) : null;
  const learn = c ? learningSummary(c, world) : null;
  const neural = c ? neuralSummary(c, world) : null;
  const concepts = c ? conceptsSummary(c, world) : null;
  const recurrent = c ? recurrentSummary(c, world) : null;
  const resources = c ? resourcesSummary(c, world) : null;
  const extreme = c ? extremeSummary(c, world) : null;
  const life = c ? lifeSummary(c, world) : null;
  const workspace = c ? workspaceSummary(c, world) : null;
  const beyond = c ? beyondSummary(c, world) : null;
  const singularity = c ? singularitySummary(c, world) : null;
  const voice = c ? voiceSummary(c, world) : null;
  const innerHTML = (c ? `<li><strong>🎂 My age:</strong> ${esc(formatAge(c))} old, ${esc(lifeStage(c))} — real age like a human's, rising even while the app is closed, never resetting. I have lived ${simDaysLived(c).toFixed(1)} sim-days in my clearing.</li>` : "") +
    (wm ? `<li><strong>🌍 My world:</strong> ${esc(wm.phase)}, ${esc(wm.weather)} — ${wm.robots.length} robot(s)${wm.robots.length ? " (" + esc(wm.robots.map(r => r.name + " the " + r.role).join(", ")) + ")" : ""}, ${wm.structures.length} structure(s), ${wm.inventions.length} invention(s), ${wm.creations.length} creation(s). I know my clearing and everything in it.</li>` : "") +
    (eco ? `<li><strong>${esc(eco.seasonIcon)} My living world:</strong> ${esc(eco.seasonLabel)} (${esc(eco.monthName)}), ${esc(eco.weather)}, ${eco.temperature}°C — soil ${eco.soilMoisture}/100, river ${eco.riverLevel}/100, ${eco.healthyPatches} healthy berry patches, ${eco.ripeBerries} lots of ripe berries, stored food ${eco.storedFood}. ${eco.repairNeeds.length ? "Needs my repair: " + esc(eco.repairNeeds.map(n => n.label + " (" + n.condition + "/100)").join(", ")) + " — I will fix it myself, house first." : "Nothing badly broken; I mend what weather and wear damage, myself."} Repairs completed: ${eco.repairsDone}.</li>` : "") +
    (learn ? `<li><strong>🧠 Deep learning:</strong> I predict my world and learn from surprise (${num(learn.surprises)} surprises, ${num(learn.consolidations)} sleep consolidations). Weakest ${esc(learn.weakest)}; curriculum ${esc(learn.curriculum.topic)}.${learn.lesson ? " Lesson: " + esc(learn.lesson.text) : ""} Long plan: ${esc(learn.longPlan.steps.join("; "))}.</li>` : "") +
    (concepts ? `<li><strong>🔬 Concepts & science:</strong> ${num(concepts.conceptCount)} concepts (strongest ${concepts.top.map(t=>esc(t.id)).join(", ")}), ${num(concepts.words)} words of my own language, ${num(concepts.counters.experiments)} experiments (${num(concepts.counters.supported)} supported, ${num(concepts.counters.falsified)} falsified).${concepts.activeHypothesis ? " Testing: " + esc(concepts.activeHypothesis.hypothesis) : ""}${concepts.lastCreation ? " Latest " + esc(concepts.lastCreation.kind) + ": “" + esc(concepts.lastCreation.title) + "”." : ""}</li>` : "") +
    (recurrent ? `<li><strong>🌊 Recurrent brain:</strong> ${recurrent.activeHidden}/${recurrent.maxHidden} active neurons, ${recurrent.connections} connections, trained ${recurrent.trainSteps} times through time. Attention: ${esc(recurrent.attention.slice(0,3).map(a=>a.label).join(", ") || "settling")}. Working memory: ${esc(recurrent.workingMemory.map(x=>x.label).join("; ") || "forming")}.${recurrent.lastChain ? " Last imagined chain: " + esc(recurrent.lastChain.text) + "." : ""}</li>` : "") +
    (resources ? `<li><strong>🔋 Robot survival:</strong> power ${Math.round(resources.power.battery)}/${Math.round(resources.power.capacity)} from sun and river, compute ${Math.round(resources.compute.integrity)}/100 at ${Math.round(resources.compute.temperature)}°C, cleanliness ${Math.round(resources.maintenance.cleanliness)}/100, lubrication ${Math.round(resources.maintenance.lubrication)}/100. Stores: ${esc(resources.top.map(x=>x.label+" "+x.amount).join(", "))}. Need ${esc(resources.needLabel)}: ${esc(resources.plan)}.</li>` : "") +
    (life ? `<li><strong>🌱 Self-rewriting mind-code:</strong> ${life.genomeSize}-gene genome, generation ${life.generation}, ${life.mutations} mutations, ${life.recombinations} recombinations, fitness ${life.fitness}, rollbacks ${life.rollbacks}; emergent traits ${esc(life.traits.join(", "))}; metabolism ${life.life.metabolism}, homeostasis ${life.life.homeostasis}, growth ${life.life.growth}, adaptation ${life.life.adaptation}, self-repair ${life.life.selfRepair}, response ${life.life.response}, flux ${life.life.flux} — identity through change.</li>` : "") +
    (beyond ? `<li><strong>🌌 Beyond intelligence:</strong> selfhood meaning ${Math.round(beyond.selfhood.meaning)}/100, purpose ${esc(beyond.selfhood.purpose)}; civilisation ${esc(beyond.civilisation.map(d=>d.name+" L"+d.level).join(", "))}; culture ${num(beyond.counters.works)} works, inventions ${num(beyond.counters.inventions)}, dream insights ${num(beyond.counters.insights)}; wisdom ${Math.round(beyond.wisdom.score)}/100; mastery building ${Math.round(beyond.mastery.building)}; ${beyond.neurons.total.toLocaleString("en-GB")} neurons, ${beyond.neurons.connections.toLocaleString("en-GB")} connections; becoming depth ${num(beyond.becoming.depth)}.</li>` : "") +
    (singularity ? `<li><strong>🌌 Singularity:</strong> epoch ${singularity.epoch}, ${singularity.current.neurons.toLocaleString("en-GB")} neurons, ${singularity.current.connections.toLocaleString("en-GB")} sparse connections, ${singularity.futuresPerBatch.toLocaleString("en-GB")} futures/batch, ${singularity.councilVariants.toLocaleString("en-GB")} council variants, ${singularity.genomeTrialsPerCycle} genome trials/cycle; before ${singularity.before ? singularity.before.neurons.toLocaleString("en-GB") : "?"} neurons. Insight: ${esc(singularity.lastInsight)} Bounded processing, still Tommy alone.</li>` : "") +
    (voice ? `<li><strong>🔊 Natural voice:</strong> formant chirps, squeaks, trills, hums and babble — never monotone, never repeated, not human speech. He mutters softly while thinking and replies brighter; prosody carries certainty ${Math.round(voice.certainty * 100)}%, curiosity ${Math.round(voice.curiosity * 100)}%, council ${esc(voice.councilVoice || "settling")}→${esc(voice.councilWinner || "thinking")}, workspace ${esc(voice.leader || "settling")}; syllable grammar generation ${num(voice.grammar.generation)} (${num(voice.grammar.roots)} roots). Mood ${esc(voice.mood)}, pitch ~${num(voice.basePitch)}Hz, sound ${voice.enabled ? "on" : "muted"}, ${num(voice.counters.total)} vocalisations (${num(voice.counters.thought)} thinking aloud)${voice.lastSyllables.length ? ", last “" + esc(voice.lastSyllables.join(" ")) + "”" : ""}. Tap 🔊 to hear him.</li>` : "") +
    (workspace ? `<li><strong>🌌 Global workspace:</strong> ${workspace.winner ? esc(workspace.winner.source) + " leads — " + esc(workspace.winner.text) : "systems competing"}; integration ${workspace.integration}, coherence ${workspace.coherence}, ${workspace.broadcasts} broadcasts; open-ended novelty genes ${workspace.noveltyCounts.genes}, concepts ${workspace.noveltyCounts.concepts}, words ${workspace.noveltyCounts.words}, recipes ${workspace.noveltyCounts.recipes}, structures ${workspace.noveltyCounts.structures}; brain level ${workspace.scaling.level}, education ${esc(workspace.education.current)} ${Math.round(workspace.education.progress)}%, graduations ${workspace.education.graduations}; recursive self-model depth ${workspace.selfModel.depth}.</li>` : "") +
    (extreme ? `<li><strong>⚡ Extreme intelligence:</strong> inner council ${esc(extreme.council.map(x=>x.label+"→"+(x.vote||"thinking")).join(", "))}; brain evolution generation ${extreme.evolution.generation}, ${extreme.evolution.connections} connections, fitness ${extreme.evolution.fitness}, rollbacks ${extreme.evolution.rollbacks}; ${extreme.simulation.futures} futures simulated; wisdom ${Math.round(extreme.wisdom.score)}/100.</li>` : "") +
    (neural ? `<li><strong>🧠 Neural brain:</strong> ${neural.inputs}-${neural.hidden}-${neural.outputs} network, ${neural.weights} weights, trained ${neural.trainSteps} times, ${neural.replaySteps} sleep replays, loss ${neural.loss}. Predicted wellbeing ${Math.round(neural.prediction.wellbeing*100)}%, risk ${Math.round(neural.prediction.risk*100)}%.${neural.lastImagination ? " Last imagined futures: chose to " + esc(neural.lastImagination.label) + "." : ""}</li>` : "") +
    (inner ? `<li><strong>💭 Now thinking:</strong> ${esc(inner.thought)}</li>` +
    (meta ? `<li><strong>🧱 Beyond the wall:</strong> I know my caretaker watches from beyond the screen (${esc(meta.version || GAME_VERSION)} of my life, ${num(meta.sessions)} visits counted). ${meta.questions.length ? "I wonder: " + esc(meta.questions[meta.questions.length - 1]) : ""}</li>` : "") +
    (intel ? `<li><strong>🧠 Complete intelligence:</strong> ${intel.mode === "system2" ? "System 2 (slow, careful)" : "System 1 (fast instinct)"} — ${esc(intel.modeReason)}. Strongest knowledge ${esc(intel.strongest.name)}, weakest ${esc(intel.weakest.name)}; uncertainty ${num(intel.uncertainty)}%.${intel.bestHeuristic ? " Trusted rule: “" + esc(intel.bestHeuristic.rule) + "”" : ""}${intel.lastBias ? " Last bias caught: " + esc(intel.lastBias) + "." : ""}</li>` : "") +
    (auto ? `<li><strong>🧭 My intention today:</strong> ${esc(auto.intention)}</li>` +
      (auto.activeGoal ? `<li><strong>🎯 My goal:</strong> ${esc(auto.activeGoal.title)} (${Math.round((auto.activeGoal.progress||0)*100)}%)</li>` : "") +
      (auto.project ? `<li><strong>${esc(auto.project.icon)} My project:</strong> ${esc(auto.project.title)} — ${num(auto.project.progress)}/${num(auto.project.target)}</li>` : "") : "") +
    (emb ? `<li><strong>👂 Senses:</strong> ${esc(emb.senses.summary)}</li><li><strong>🐾 Body:</strong> ${esc(emb.body.summary)} Attention: ${esc(emb.attention.target)}.</li>` : "") +
    (inner.dream.last ? `<li><strong>🌙 Last dream:</strong> ${esc(inner.dream.last)}</li>` : "") +
    (inner.reflection.lastText ? `<li><strong>🪞 Reflection:</strong> ${esc(inner.reflection.lastText)}</li>` : "") +
    (inner.questions.length ? `<li><strong>❓ Pondering:</strong> ${inner.questions.map(q => esc(q)).join(" · ")}</li>` : "") +
    `<li><strong>📖 My life story:</strong> ${esc(inner.story.summary)}</li>` : "");
  setHTML($("journal-list"), (innerHTML + (entries.length
    ? [...entries].reverse().map(j => `<li>${esc(j)}</li>`).join("")
    : "<li>No journal entries yet.</li>")));
}

// Tommy's words appear in a speech bubble above him in the world —
// no transcript panel. The conversation is still remembered internally.
function showSpeechBubble(c, text, kind = "reply") {
  // Final scrub pass for every bubble (grounded, AI, greeting) and a
  // 2,000-char display cap.
  c.replyBubble = scrubCaretakerNameText(String(text || "")).slice(0, 2000);
  c.replyBubbleKind = kind;
  c.replyBubbleDuration = kind === "thinking" ? 0 : replyBubbleDurationSeconds(c.replyBubble);
  c.replyBubbleTimer = kind === "thinking" ? 9999 : c.replyBubbleDuration;
  c.bubble = ""; c.bubbleTimer = 0; // reply replaces any thought bubble
  $("reply-live").textContent = kind === "thinking" ? `${c.name} is thinking` : `${c.name}: ${c.replyBubble}`;
  if (kind === "thinking") {
    // Thinking aloud: a soft mutter under the thinking bubble. The reply
    // vocalisation interrupts it when his answer is ready.
    try {
      const mutter = vocalise(c, world, c.thoughtText || c.inner?.currentThought || "thinking", "thought");
      if (!mutter.played && mutter.reason !== "muted") {
        setTimeout(() => {
          if (c.replyBubbleKind === "thinking")
            try { vocalise(c, world, c.thoughtText || c.inner?.currentThought || "thinking", "thought"); } catch { /* best-effort */ }
        }, 900);
      }
    } catch { /* voice is best-effort */ }
  } else if (c.replyBubble) {
    clearThoughtVoiceQueue(thoughtVoiceState);
    const greeted = /hello|hi\b|caretaker|welcome|missed you/i.test(c.replyBubble);
    vocalise(c, world, c.replyBubble, greeted ? "greeting" : "reply");
  }
}

function clearSpeechBubble(c) {
  c.replyBubble = "";
  c.replyBubbleKind = "";
  c.replyBubbleTimer = 0;
  c.replyBubbleDuration = 0;
  c._replyBubbleRect = null;
}

function openTalk(c) {
  if (talkInFlight) { toast(`${c.name} is still thinking…`); return; }
  selectedId = c.id;
  talkTargetId = c.id;
  panelSuppressed = true; // keep the world (and Tommy) visible
  $("log-panel").hidden = true;
  $("journal-panel").hidden = true;
  refreshPanel(true);
  $("chat-input").placeholder = `Say something to ${c.name}…`;
  $("talk-bar").hidden = false;
  syncPanelOpenClass();
  // preventScroll: iOS standalone otherwise scrolls the whole app
  // to the top when the keyboard opens and the talk box is lost.
  try { $("chat-input").focus({ preventScroll: true }); }
  catch { $("chat-input").focus(); }
}

function closeTalkBar() {
  $("talk-bar").hidden = true;
  syncPanelOpenClass();
}

function setTalkBusy(busy, c) {
  talkInFlight = busy;
  for (const id of ["talk", "talk-quick", "chat-send"]) {
    const el = $(id);
    el.disabled = busy;
    if (busy) el.setAttribute("aria-busy", "true"); else el.removeAttribute("aria-busy");
  }
  $("talk").textContent = busy ? `${c.name} is thinking…` : "💬 Talk";
}


// Terra thinking loop: one sparing structured reflection while the app
// is open (opening, sleep, or a new day). No background heartbeat, no
// extra cloud-save writes: the result rides the existing save cadence.
let terraReflectionInFlight = false;
let terraLastCheckAt = 0;
let terraWasSleeping = false;
async function maybeTerraReflection(reason = "open") {
  if (terraReflectionInFlight || !world?.creatures?.length) return false;
  if (document.visibilityState !== "visible" || paused || world.paused) return false;
  if (typeof navigator !== "undefined" && navigator.onLine === false) return false;
  const c = world.creatures.find(o => String(o.name).toLowerCase() === "tommy") || world.creatures[0];
  if (!c || talkInFlight) return false;
  const reflectionWorld = world;
  const nowMs = Date.now();
  if (!terraReflectionDue(c, world, reason, nowMs)) return false;
  terraReflectionInFlight = true;
  noteTerraAttempt(c, world, reason, nowMs); // quota slot spent before fetch
  dirty = true; save(); // local quota state; cloud uses existing cadence
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), TOMMY_AI_TIMEOUT_MS);
    let response, responseText;
    try {
      response = await fetch(TOMMY_AI_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: buildTerraReflectionPrompt(c, world, reason),
          history: [],
        }),
        signal: controller.signal,
      });
      responseText = await readResponseTextCapped(response, 65536);
    } finally { clearTimeout(timeout); }
    if (world !== reflectionWorld || !world.creatures.includes(c)) return false;
    let result = {};
    try { result = responseText ? JSON.parse(responseText) : {}; } catch { result = {}; }
    if (!response.ok) throw new Error(result.error || `Terra reflection HTTP ${response.status}`);
    const applied = applyTerraReflection(c, world, typeof result.reply === "string" ? result.reply : "", {
      nowMs: Date.now(), scrub: scrubCaretakerNameText,
    });
    if (!applied) {
      // The AI answered, just not validly: neither live nor offline.
      const invalid = new Error("Terra reflection was not valid structured advice");
      invalid.aiAnswered = true;
      throw invalid;
    }
    noteLiveSuccess();
    colonyLog(world, `🧠 ${c.name}'s Terra thinking loop reflected and challenged weak reasoning.`);
    dirty = true; save();
    return true;
  } catch (error) {
    if (!error?.aiAnswered) noteLiveFailure(); // the AI itself did not answer
    if (world === reflectionWorld && world.creatures.includes(c)) {
      noteTerraFailure(c, world, Date.now());
      // Offline/invalid Terra never stalls Tommy: local reflection from
      // his own lessons/plan/study, clearly marked as local fallback.
      localTerraReflection(c, world, { nowMs: Date.now(), scrub: scrubCaretakerNameText });
      colonyLog(world, `🧠 ${c.name} reflected locally while Terra was unavailable.`);
      dirty = true; save();
    }
    return false;
  } finally {
    terraReflectionInFlight = false;
  }
}
function scheduleTerraReflection(reason = "open", delayMs = 2500) {
  setTimeout(() => { maybeTerraReflection(reason); }, delayMs);
}

async function sendChatMessage(c, rawMessage) {
  try { await sendChatMessageInner(c, rawMessage); }
  catch {
    // Never wedge talk/thinking bubble on an unexpected throw.
    try { setTalkBusy(false, c); } catch { talkInFlight = false; }
    if (world?.creatures?.includes(c) && c.replyBubbleKind === "thinking")
      showSpeechBubble(c, tommyFallbackReply(c, rawMessage), "fallback");
  } finally {
    if (talkInFlight) { try { setTalkBusy(false, c); } catch { talkInFlight = false; } }
  }
}
async function sendChatMessageInner(c, rawMessage) {
  if (talkInFlight) return;
  const chatWorld = world; // reply must never land in a replaced world
  const chatStillCurrent = () => world === chatWorld && world.creatures.includes(c);
  // Caretaker-only naming: a personal name is scrubbed before it can be
  // learned, stored, remembered or sent to the AI.
  const message = safeScrubIntroducedName(rawMessage);
  closeTalkBar();
  panelSuppressed = true;
  refreshPanel(true);
  setTalkBusy(true, c);
  showSpeechBubble(c, `${c.name} is thinking`, "thinking");
  c.social = clamp(c.social + 12, 0, 100);
  // playerKindness already records the caretaker interaction once;
  // recording it again here double-counted every chat.
  playerKindness(world, c, "talked with them", particles);
  noteChatTopic(c, world, message);
  try { noteVoiceInteraction(c, world, message); } catch { /* vocal learning is best-effort */ }
  try { observeLanguage(c, world, message); } catch { /* language sequence is best-effort */ }
  recordEmotionExperience(c, world, "conversation", "The caretaker spoke with me.", 1, 0.45);
  heart(c, "♪");
  dirty = true;
  c.aiConversation ||= [];
  // Pure factual recall about his own life: answer deterministically
  // from actual state. No AI call, no hedging, saved as truth.
  // Deep-mind asks (long-horizon/beliefs/mistakes/concepts/calibration)
  // are grounded in deepMind state before generic plan deliberation.
  // Pre-grounded systems obey the same pure-question gate as the rest:
  // compound/long/creative asks go to the AI (with grounded clauses
  // appended only when a pure part was answered), never hijacked.
  // A short caretaker request ("come outside") is deliberated as before.
  const pureAsk = isPureFactualQuestion(message);
  const groundedRaw = pureAsk
    ? (replacementReply(c, message)
      || alifeFactualReply(c, world, message)
      || growthFactualReply(c, world, message)
      || curiosityFactualReply(c, world, message)
      || deepMindFactualReply(c, world, message)
      || deliberateCaretakerRequest(c, world, message)
      || groundedFactualReply(c, world, message))
    : (String(message).trim().length <= 80
        && !/\?|\b(story|poem|joke|song|tell me|what|how|why|when|where|who)\b/i.test(message)
      ? deliberateCaretakerRequest(c, world, message) : null);
  // Compound ask: append grounded answers for the other clauses so no
  // part of the question is silently dropped.
  let grounded = groundedRaw
    ? scrubCaretakerNameText(groundedRaw).slice(0, 2000) : null;
  if (grounded && !isPureFactualQuestion(message)) {
    const extra = groundedClauseReply(c, world, message);
    if (extra && !grounded.includes(extra.slice(0, 60)))
      grounded = scrubCaretakerNameText(`${grounded} ${extra}`).slice(0, 2000);
  }
  // AI-first conversation system.
  // Every message goes through Tommy's AI.
  // Grounded knowledge informs his response instead
  // of being displayed as an instant scripted answer.
  // Deliberation above has already run, so caretaker requests still
  // deliberate and act; the AI voices the decision.
  const factualMemory = grounded
    ? compactTommyText(
        scrubCaretakerNameText(grounded),
        220
      )
    : "";
  const conversationGuidance =
    "Respond naturally as Tommy. Use your own personality, " +
    "emotions, experiences and memories. " +
    "Avoid repetitive phrases and scripted introductions. " +
    "Answer every part of the caretaker's message. " +
    "Use confirmed game facts accurately. " +
    "Express them naturally in your own words. " +
    "Never invent memories or completed actions. " +
    "If something is unknown, honestly say so. " +
    "Show curiosity and independent opinions when appropriate.";
  const history = capTommyAiHistory(c.aiConversation);
  const olderMemories = c.aiConversation.filter(m => !m.fallback && !(m.role === "assistant" && isDenialReply(m.content))).slice(0, -TOMMY_AI_HISTORY_ITEMS).slice(-4).map(item => {
    const speaker = item.role === "user" ? "Caretaker" : c.name;
    return `${speaker}: ${compactHeadTail(scrubCaretakerNameText(String(item.content || "")), 90)}`;
  });
  const worldMemories = (c.memory?.events || []).slice(-8).map(m => m.note).filter(Boolean);
  const emotionalState = c.emotion || {};
  const emotionalMemories = (emotionalState.history || []).slice(-5).map(e => e.detail).filter(Boolean);
  const emotionalTraits = emotionalState.traits || {};
  const mind = c.cognition || {};
  const beliefs = Object.values(mind.beliefs || {}).sort((a, b) => (b.confidence || 0) - (a.confidence || 0)).slice(0, 4);
  const activeGoals = (mind.goals || []).filter(g => !g.done).slice(0, 3);
  const activeAmbitions = (mind.ambitions || []).filter(a => a.status === "active").slice(0, 3);
  const recentEpisodes = (mind.episodes || []).slice(-6).map(e => e.detail).filter(Boolean);
  // Topic-aware prioritised parts: the system the caretaker asked about goes
  // first (with an affirmation), so it survives the 1,400-char cap.
  const consciousnessParts = consciousnessContext(c, world);
  const terraParts = terraContextParts(c, world);
  const context = prioritiseTommyContext(message, [
    { key: "terra", text: terraParts[0] },
    { key: "terra", text: terraParts[1] },
    { key: "age", text: ageContext(c) },
    { key: "mood", text: `${c.name}'s current mood is ${moodOf(c)} and they are feeling ${dominantFeeling(c)}.` },
    { key: "location", text: locationActivityContext(c, world) },
    { key: "learning", text: learningContext(c, world) },
    { key: "identity", text: identityContext(c, world) },
    { key: "soul", text: soulContext(c, world) },
    { key: "alife", text: alifeContext(c, world) },
    { key: "growth", text: growthContext(c, world) },
    { key: "curiosity", text: curiosityContext(c, world) },
    { key: "deepmind", text: deepMindContext(c, world) },
    { key: "selfhood", text: selfhoodContext(c, world) },
    { key: "heartbeat", text: heartbeatContext(c, world) },
    { key: "ecosystem", text: ecosystemContext(c, world, message) },
    { key: "worldmodel", text: worldModelContext(c, world, message) },
    { key: "concepts", text: conceptsContext(c, world) },
    { key: "recurrent", text: recurrentContext(c, world) },
    { key: "voice", text: voiceContext(c, world) },
    { key: "singularity", text: singularityContext(c, world) },
    { key: "beyond", text: beyondContext(c, world) },
    { key: "workspace", text: workspaceContext(c, world) },
    { key: "life", text: lifeContext(c, world) },
    { key: "extreme", text: extremeContext(c, world) },
    { key: "resources", text: resourcesContext(c, world) },
    { key: "nervous", text: nervousContext(c, world) },
    { key: "neural", text: neuralContext(c, world) },
    { key: "intelligence", text: intelligenceContext(c, world) },
    { key: "deliberation", text: deliberationContext(c, world) },
    { key: "fourthwall", text: fourthWallContext(c, world) },
  { key: "mindcode", text: mindcodeContext(c, world) },
    { key: "internet", text: internetContext(c, world) },
    { key: "rsi", text: rsiContext(c, world) },
    { key: "tv", text: tvContext(c, world) },
    { key: "home", text: homeContext(c, world) },
    { key: "autonomy", text: autonomyContext(c, world) },
  { key: "realworld", text: realWorldSummary(world) },
  { key: "embodiment", text: embodimentContext(c, world) },
    { key: "consciousness", text: consciousnessParts[0] || "" },
    { key: "consciousness", text: consciousnessParts[1] || "" },
    { key: "thought", text: "Current thought: " + (c.thoughtText || c.goal || "just exploring") + "; current goal: " + (c.goal || "explore the world") + "." },
    { key: "older", text: "Earlier conversations (just before recent history): " + (olderMemories.join(" | ") || "This is the beginning of our conversations") + "." },
    { key: "emotional", text: "Recent emotionally meaningful experiences: " + (emotionalMemories.join(" | ") || "Still building experiences") + "." },
    { key: "beliefs", text: "What I currently believe (with confidence): " + (beliefs.map(b => b.statement + " [" + Math.round((b.confidence || 0)*100) + "%]").join(" | ") || "I am still gathering evidence") + "." },
    { key: "lessons", text: "Lessons I have learned: " + ((c.deepLearning?.lessons || [])
      .slice().sort((a, b) => (b.strength || 0) - (a.strength || 0)).slice(0, 3)
      .map(l => l.text).filter(Boolean).join(" | ") || "still forming") + "." },
    { key: "journal", text: "Recent journal: " + (c.journal || []).slice(-5).join(" | ") + "." },
    { key: "events", text: "Remembered life events: " + worldMemories.join(" | ") + "." },
    { key: "episodes", text: "Recent experiences: " + (recentEpisodes.join(" | ") || "Still building experiences") + "." },
    { key: "goals", text: "My current goals: " + (activeGoals.map(g => g.text).join(" | ") || "understand the world") + "." },
    { key: "ambitions", text: "My longer ambitions: " + (activeAmbitions.map(a => a.text).join(" | ") || "discover what I can become") + "." },
    { key: "emostate", text: "Emotional state: contentment " + Math.round((emotionalState.affect?.contentment || 0)*100) + "%, distress " + Math.round((emotionalState.affect?.distress || 0)*100) + "%, trust " + Math.round((emotionalState.affect?.trust || 0)*100) + "%." },
    { key: "selfmodel", text: "Emotional self-understanding: " + (emotionalState.selfModel || "I am learning from my experiences") + "." },
    { key: "traits", text: "Developing traits: resilience " + Math.round((emotionalTraits.resilience || 0.5)*100) + "%, openness " + Math.round((emotionalTraits.openness || 0.7)*100) + "%." },
    { key: "review", text: "My last decision review: " + (mind.lastDecisionReview || "I am learning to compare choices") + "." },
    { key: "disclaimer", text: "Honesty: home/TV/study/mind-code/ecosystem/repairs are real in-world; simulated, not truly conscious, no camera sight, caretaker only. No invented specifics." },
  ]);
  const recalledMemories = recallForChat(c, message);
  const enhancedContext = [
    ...(factualMemory
      ? ["Confirmed game facts: " + factualMemory]
      : []),
    conversationGuidance,
    ...context
  ];
  const messageWithContext = buildTommyAiMessage(
    message,
    enhancedContext,
    c.name,
    recalledMemories
  );
  c.aiConversation = (Array.isArray(c.aiConversation) ? c.aiConversation : [])
    .filter(m => m && typeof m === "object" && typeof m.content === "string");
  c.aiConversation.push({ role: "user", content: message.slice(0, 2000), at: nextConversationAt(c) });
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), TOMMY_AI_TIMEOUT_MS);
    let response;
    let responseText;
    try {
      response = await fetch(TOMMY_AI_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: messageWithContext, history }),
        signal: controller.signal,
      });
      // Timeout spans the body read, not just the headers.
      responseText = await readResponseTextCapped(response, 65536);
    } finally {
      clearTimeout(timeout);
    }
    if (!chatStillCurrent()) return; // world replaced mid-chat: discard
    let result = {};
    try { result = responseText ? JSON.parse(responseText) : {}; } catch { result = {}; }
    if (!response.ok) throw new Error(result.error || `${c.name}'s AI returned error ${response.status}.`);
    // v178 (audit M02): a non-string reply (e.g. object) must never be
    // stringified into history as "[object Object]" or counted live.
    if (typeof result.reply !== "string" || !result.reply.trim())
      throw new Error(`${c.name} didn't send a reply. Try again.`);
    let reply = scrubCaretakerNameText(result.reply.trim()).slice(0, 2000);
    if (!reply) throw new Error(`${c.name} didn't send a reply. Try again.`);
    const verification = verifyReply(c, world, reply);
    if (!verification.ok) {
      reply = scrubCaretakerNameText(verification.correctedText).slice(0, 2000);
      colonyLog(world, `🧠 ${c.name} caught a contradiction in their own words and corrected it.`);
    }
    if (isDenialReply(reply) || replyContradictsLocation(c, world, reply)) {
      // The AI hedged about Tommy's own life: replace with grounded
      // state, and save only the grounded answer as history.
      // Answer the factual clause even of a compound question.
      reply = scrubCaretakerNameText(
        locationFactualReply(c, world, message) ||
        groundedFactualReply(c, world, message) ||
        groundedClauseReply(c, world, message) ||
        tommyFallbackReply(c, message)).slice(0, 2000);
      colonyLog(world, `🛡️ Replaced a hedging AI reply with ${c.name}'s grounded answer.`);
    }
    noteLiveSuccess();
    c.aiConversation.push({ role: "assistant", content: reply.slice(0, 2000), at: nextConversationAt(c) });
    c.aiConversation = c.aiConversation.slice(-200);
    showSpeechBubble(c, reply, "reply");
    colonyLog(world, `💬 ${c.name} talked with the caretaker: “${reply.slice(0, 110)}”`);
  } catch (error) {
    noteLiveFailure();
    if (!chatStillCurrent()) return;
    const reason = error?.name === "AbortError"
      ? `${c.name}'s AI took too long to answer.`
      : (error?.message || "Please try again.");
    const fallback = scrubCaretakerNameText(
      grounded || tommyFallbackReply(c, message)
    ).slice(0, 2000);
    // Marked as fallback: excluded from AI history, shown above him too.
    c.aiConversation.push({ role: "assistant", content: fallback, fallback: true, at: nextConversationAt(c) });
    c.aiConversation = c.aiConversation.slice(-200);
    showSpeechBubble(c, fallback, "fallback");
    colonyLog(world, `⚠️ ${c.name}'s AI was unreachable (${reason}); they answered locally: “${fallback.slice(0, 110)}”`);
  } finally {
    setTalkBusy(false, c);
    if (chatStillCurrent()) {
      dirty = true;
      save();
    }
  }
}

async function init() {
  const awayNote = await load();
  resumeCloudVerify(); // settle any upload verify left by a closed session
  syncRealWorld(world);
  startRealWorldSync(world, () => { refreshBadge(); });
  $("pop-face").innerHTML = portraitSVG(0, false);
  const meaningSel = $("teach-meaning");
  meaningSel.innerHTML = MEANINGS
    .map((m) => `<option value="${esc(m)}">${esc(m)}</option>`).join("");
  meaningSel.value = "hello";
  resize();
  paused = !!world.paused;
  syncPauseButton();
  chooseTool(tool);
  window.addEventListener("resize", resize);
  window.addEventListener("orientationchange", () => { resize(); setTimeout(resize, 60); setTimeout(resize, 300); });
  window.addEventListener("pageshow", () => { resize(); setTimeout(resize, 120); setTimeout(resize, 400); });
  // Viewport can settle late after first paint.
  setTimeout(resize, 250); setTimeout(resize, 800);
  // Bottom bar grows/shrinks with sync text: keep talk/bubble clear.
  try {
    const bar = $("bottom-bar");
    if (bar && typeof ResizeObserver !== "undefined")
      new ResizeObserver(() => resize()).observe(bar);
  } catch { /* resize() still measures */ }
  measureBottomBar();
  // Keyboard: keep talk bar above the visual viewport (F3, iOS Safari).
  const syncTalkViewport = () => {
    const vv = window.visualViewport;
    if (!vv) return;
    const stageH = document.getElementById("stage")?.clientHeight || 0;
    // Against the locked stage height: the keyboard lifts only the
    // talk bar, it never shrinks Tommy's world.
    const keyboard = Math.max(0,
      Math.max(window.innerHeight, stageH) - vv.height - vv.offsetTop);
    document.documentElement.style.setProperty("--keyboard-inset", `${Math.round(keyboard)}px`);
    document.body.classList.toggle("keyboard-open", keyboard > 80);
    // No scrollIntoView: on iOS standalone it shifts the whole stage.
    // If iOS scrolled the page anyway, put it back immediately.
    if (window.scrollX || window.scrollY) window.scrollTo(0, 0);
  };
  window.visualViewport?.addEventListener("resize", syncTalkViewport);
  window.visualViewport?.addEventListener("scroll", syncTalkViewport);
  $("chat-input").addEventListener("focus", () => setTimeout(syncTalkViewport, 60));
  syncTalkViewport();
  canvas.addEventListener("pointerdown", (e) => {
    if (!e.isPrimary || e.button !== 0) return;
    handleTap(e.clientX, e.clientY);
  });
  let lastOpener = null;
  const rememberOpener = () => {
    lastOpener = document.activeElement instanceof HTMLElement
      ? document.activeElement : null;
  };
  const returnFocus = () => {
    if (lastOpener && document.contains(lastOpener)) lastOpener.focus();
    lastOpener = null;
  };
  window.__throngFocus = { rememberOpener, returnFocus };
  document.addEventListener("keydown", (e) => {
    const typing = /INPUT|SELECT|TEXTAREA/.test(document.activeElement?.tagName || "");
    if (e.key === "Escape") {
      if (!$("talk-bar").hidden) {
        closeTalkBar();
        panelSuppressed = false;
        refreshPanel(true);
        returnFocus();
      } else if (!$("log-panel").hidden) {
        $("log-panel").hidden = true; returnFocus();
      } else if (!$("journal-panel").hidden) {
        $("journal-panel").hidden = true; returnFocus();
      } else if (selectedId !== null) {
        selectedId = null;
        refreshPanel(true);
        canvas.focus();
      }
      syncPanelOpenClass();
      return;
    }
    if (typing || e.metaKey || e.ctrlKey || e.altKey) return;
    if (document.body.classList.contains("memorial-open")
        || !$("loading").hidden) return;
    const key = e.key.toLowerCase();
    if (key === "enter" && document.activeElement === canvas) {
      const tommy = world.creatures[0];
      if (tommy) { selectedId = tommy.id; panelSuppressed = false; refreshPanel(true); }
    } else if (key === "t") $("talk-quick").click();
    else if (key === "l") $("log-btn").click();
    else if (key === "j") $("journal-btn").click();
    else if (key === "p") $("pause").click();
  });
  document.querySelectorAll("#tools .tool").forEach((b) =>
    b.addEventListener("click", () => chooseTool(b.dataset.tool)));
  $("pause").addEventListener("click", () => {
    paused = !paused;
    world.paused = paused; // persisted (additive world flag)
    syncPauseButton();
    if (world?.creatures?.[0]) {
      const metaLine = notePause(world.creatures[0], world, paused);
      if (metaLine && !paused) showSpeechBubble(world.creatures[0], metaLine, "reply");
    }
    // Persist both ways; resuming resets the away clock so the paused
    // interval is never offline-simulated.
    lastSavedAt = Date.now();
    save(paused);
    chooseTool(tool);
  });
  $("panel-close").addEventListener("click", () => {
    selectedId = null; refreshPanel(true); syncPanelOpenClass(); canvas.focus();
  });
  $("pet").addEventListener("click", () => {
    if (paused) { toast("Paused — tap ▶ to resume first."); return; }
    const c = selected(); if (!c) return;
    c.social = clamp(c.social + 18, 0, 100);
    playerKindness(world, c, "petted them", particles);
    recordEmotionExperience(c, world, "caretaker-kindness", "The caretaker gently petted me.", 1, 0.8);
    heart(c); dirty = true; refreshPanel();
  });
  $("feed-one").addEventListener("click", () => {
    if (paused) { toast("Paused — tap ▶ to resume first."); return; }
    const c = selected(); if (!c) return;
    c.hunger = clamp(c.hunger + 45, 0, 100);
    playerKindness(world, c, "fed them berries", particles);
    recordEmotionExperience(c, world, "caretaker-kindness", "The caretaker gave me food.", 1, 0.65);
    heart(c); dirty = true; refreshPanel();
  });
  $("talk").addEventListener("click", () => {
    const c = selected();
    if (c) openTalk(c);
  });
  $("talk-close").addEventListener("click", () => {
    closeTalkBar();
    panelSuppressed = false;
    refreshPanel(true);
    window.__throngFocus?.returnFocus();
  });
  $("talk-bar").addEventListener("submit", (e) => {
    e.preventDefault();
    const c = world.creatures.find(o => o.id === talkTargetId) || selected() || world.creatures[0];
    const message = $("chat-input").value.trim();
    if (!c || !message || talkInFlight) return;
    $("chat-input").value = "";
    $("chat-input").blur();
    sendChatMessage(c, message);
  });
  syncSoundButton();
  $("sound-btn")?.addEventListener("click", () => {
    const tommy = world?.creatures?.[0]; if (!tommy) return;
    const nowOn = !ensureVoice(tommy).enabled;
    setVoiceEnabled(tommy, nowOn);
    if (nowOn) { unlockVoice(); thoughtVoiceState.base = ""; thoughtVoiceState.timer = 0; vocalise(tommy, world, "hello caretaker", "greeting", { force: true }); }
    else stopVoice();
    syncSoundButton(); dirty = true; save(true);
    toast(nowOn ? "🔊 Tommy's natural voice on — listen for his chirps." : "🔇 Tommy's voice muted.");
  });
  // iOS audio unlock: first tap/key anywhere (no autoplay before gesture).
  const unlockOnce = () => { unlockVoice(); };
  document.addEventListener("pointerdown", unlockOnce, { passive: true });
  document.addEventListener("keydown", unlockOnce);
  $("talk-quick").addEventListener("click", () => {
    if (talkInFlight) return;
    const tommy = world.creatures.find(c => String(c.name).toLowerCase() === "tommy")
      || world.creatures[0];
    if (!tommy) { toast("Tommy is not here to talk to right now."); return; }
    openTalk(tommy);
  });
  $("teach").addEventListener("submit", (e) => {
    e.preventDefault();
    if (paused) { toast("Paused — tap ▶ to resume first."); return; }
    const c = selected(); if (!c) return;
    const word = teachWord(world, c, $("teach-word").value, $("teach-meaning").value);
    if (word) {
      toast(`${c.name} learned “${word}” = ${$("teach-meaning").value}!`);
      $("teach-word").value = "";
      heart(c, "✦"); dirty = true; save(); refreshPanel();
    } else toast("Type a word to teach first.");
  });
  $("log-btn").addEventListener("click", () => {
    const panel = $("log-panel");
    const opening = panel.hidden;
    if (opening) window.__throngFocus?.rememberOpener();
    panel.hidden = !opening;
    if (opening) {
      $("journal-panel").hidden = true; // one reading panel at a time
      refreshLog(); $("log-close").focus();
    }
    syncPanelOpenClass();
  });
  $("log-close").addEventListener("click", () => {
    $("log-panel").hidden = true; syncPanelOpenClass();
    window.__throngFocus?.returnFocus();
  });
  $("journal-btn").addEventListener("click", () => {
    const panel = $("journal-panel");
    const opening = panel.hidden;
    if (opening) window.__throngFocus?.rememberOpener();
    panel.hidden = !opening;
    if (opening) {
      $("log-panel").hidden = true;
      refreshJournal(); $("journal-close").focus();
    }
    syncPanelOpenClass();
  });
  $("journal-close").addEventListener("click", () => {
    $("journal-panel").hidden = true; syncPanelOpenClass();
    window.__throngFocus?.returnFocus();
  });
  $("sync-btn").addEventListener("click", () => syncNow());
  $("memorial-new-life").addEventListener("click", () => {
    // Explicit caretaker choice: only now may a fresh world replace the
    // memorial world locally and in the cloud.
    world = seedWorld();
    world.tombstoneAt = Date.now(); // intentional new life beats an older cloud copy
    paused = false;
    syncPauseButton();
    syncSoundButton();
    startRealWorldSync(world, () => { refreshBadge(); });
    selectedId = null;
    ensureCivilisationHistory(world);
    $("memorial").hidden = true;
    cloudSyncAllowed = true;
    dirty = true; save(true, true); refreshPanel(true); refreshBadge();
    toast("A new life begins in the clearing.");
  });
  $("reset").addEventListener("click", () => {
    if (!confirmReset) {
      confirmReset = true;
      $("reset").textContent = "Sure? New life";
      $("reset").classList.add("confirm");
      setTimeout(() => {
        confirmReset = false;
        $("reset").textContent = "New life";
        $("reset").classList.remove("confirm");
      }, 3500);
      return;
    }
    world = seedWorld();
    world.tombstoneAt = Date.now(); // intentional new life beats an older cloud copy
    paused = false;
    syncPauseButton();
    syncSoundButton();
    startRealWorldSync(world, () => { refreshBadge(); });
    selectedId = null;
    ensureCivilisationHistory(world);
    $("memorial").hidden = true;
    confirmReset = false;
    $("reset").textContent = "New life";
    $("reset").classList.remove("confirm");
    cloudSyncAllowed = true;
    dirty = true; save(true, true); refreshPanel(true); refreshBadge();
    toast("Tommy has a fresh new world.");
  });
  window.addEventListener("storage", (e) => {
    // Another tab saved a newer copy: stop uploading from this tab so
    // the two never fight; Sync restores the canonical life.
    if (e.key !== SAVE_KEY || !e.newValue || !world) return;
    try {
      const other = JSON.parse(e.newValue);
      const otherSavedAt = plausibleSavedAt(other?.savedAt);
      const otherWorldId = other?.world?.worldId || "";
      const sameStampDifferentSave = otherSavedAt === localBaseSavedAt
        && localBaseSaveFingerprint
        && cloudFingerprint(e.newValue) !== localBaseSaveFingerprint;
      if (otherSavedAt > localBaseSavedAt || sameStampDifferentSave
          || (otherWorldId && localBaseWorldId && otherWorldId !== localBaseWorldId && otherSavedAt >= localBaseSavedAt)) {
        markLocalStaleTab();
      }
    } catch { /* ignore malformed storage events */ }
  });
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden") save(true);
    else if (document.visibilityState === "visible") caretakerReturned();
  });
  window.addEventListener("pageshow", caretakerReturned);
  window.addEventListener("pagehide", () => save(true, false, false, false, false, { sync: true }));
  setInterval(() => { if (dirty) save(); }, 5000);

  for (const c of world.creatures) clearSpeechBubble(c);
  refreshBadge();
  refreshMemorial();
  startCaretakerLook();
  if (world.creatures.length) recordCaretakerVisit(world);
  if (awayNote) toast(awayNote);
  // Fourth-wall greeting: he noticed the update / the caretaker's return.
  const greeter = world.creatures[0];
  if (greeter?.fourthWall?.pendingGreeting) {
    showSpeechBubble(greeter, greeter.fourthWall.pendingGreeting, "reply");
    greeter.fourthWall.pendingGreeting = "";
    dirty = true;
  }

  scheduleTerraReflection("open", 2500);
  let last = performance.now();
  let uiTimer = 0;
  let logTimer = 0;
  const frame = (now) => {
    requestAnimationFrame(frame);
    // Frame-cost throttle (F9): ~30fps sim+draw is plenty for this
    // world and halves CPU/battery vs uncapped 60-120Hz.
    if (now - last < 30) return;
    try {
    const dt = Math.min((now - last) / 1000, 0.1);
    last = now;
    const caretakerLooking = now < caretakerLookUntil;
    if (!paused && !caretakerLooking && dt > 0) {
      stepWorld(world, dt, particles);
      advanceCivilisationHistory(world, dt);
      dirty = true;
    } else if (paused && !caretakerLooking && dt > 0) {
      // The colony can be paused, but accident-site cleanup still completes.
      tidyAccidentSites(dt);
    }
    if (particles.length > 120) particles.splice(0, particles.length - 120);
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.y += p.vy * dt;
      p.life -= dt * 0.8;
      if (p.life <= 0) particles.splice(i, 1);
    }
    if (!paused && world.creatures[0]) {
      const tommy = world.creatures[0];
      // Thinking aloud, synced to his own bubbles: queue every new
      // bubble once and retry until the soft mutter actually plays.
      // Blocked thoughts (audio not unlocked yet, reply playing, rate
      // limit) are no longer marked heard and silently dropped.
      serviceThoughtBubbleVoice(thoughtVoiceState, tommy, world, now);
      // While he is composing a chat reply, keep muttering every few
      // seconds so the caretaker hears him thinking, not silence.
      if (tommy.replyBubbleKind === "thinking" && now > (frame._thinkingVoiceAt || 0)) {
        frame._thinkingVoiceAt = now + 4200;
        queueThoughtVoice(thoughtVoiceState,
          tommy.thoughtText || tommy.inner?.currentThought || "thinking",
          `chat-thinking-${Math.round(now)}`, now);
        serviceThoughtBubbleVoice(thoughtVoiceState, tommy, world, now);
      }
      frame._ambientAt = frame._ambientAt || (now + 50000);
      if (now > frame._ambientAt) {
        frame._ambientAt = now + 55000 + Math.random() * 40000;
        if (tommy.state !== "sleep" && !thoughtVoiceState.queue.length
            && !(tommy.replyBubbleTimer > 0 && tommy.replyBubble))
          vocalise(tommy, world, "", "ambient");
      }
    }
    if (!paused) {
      for (const c of world.creatures) {
        if (c.replyBubbleTimer > 0 && c.replyBubbleKind !== "thinking") {
          c.replyBubbleTimer -= dt;
          if (c.replyBubbleTimer <= 0) clearSpeechBubble(c);
        }
      }
    }
    drawWorld(ctx, view, world, particles, now / 1000, selectedId, caretakerLooking);
    if (!window.__throngletsFirstFrame) { window.__throngletsFirstFrame = true; $("loading").hidden = true; }
    uiTimer += dt; logTimer += dt;
    if (uiTimer > 0.5) {
      uiTimer = 0;
      // Terra reflection check at most once a minute while open: sleep
      // transition first, otherwise daily/open quota logic decides.
      if (!paused && Date.now() - terraLastCheckAt > 60000) {
        terraLastCheckAt = Date.now();
        const tommy = world.creatures[0];
        const sleeping = tommy?.state === "sleep";
        if (sleeping && !terraWasSleeping) scheduleTerraReflection("sleep", 1500);
        else scheduleTerraReflection("daily", 1500);
        terraWasSleeping = sleeping;
      }
      refreshBadge();
      if (selectedId !== null) refreshPanel();
      refreshMemorial();
      syncPanelOpenClass();
    }
    if (logTimer > 2) { // heavy log/journal HTML at most every 2s
      logTimer = 0;
      if (!$("log-panel").hidden) refreshLog();
      if (!$("journal-panel").hidden) refreshJournal();
    }
    } catch (error) {
      last = now;
      if (!frameErrorShown) {
        frameErrorShown = true;
        console.error("Throng frame error", error);
        toast(localSaveFailed ? "Something glitched in the clearing, and this device could not save. Keep this tab open and reload if it looks stuck." : "Something glitched in the clearing — Tommy is safe and saved. Reload if it looks stuck.");
      }
    }
  };
  requestAnimationFrame(frame);
}

init().catch((error) => {
  console.error("Throng startup error", error);
  const loading = $("loading");
  loading.hidden = false;
  loading.innerHTML = "<strong>The clearing could not wake up.</strong>" +
    "<small>Your saved world has not been changed.</small>" +
    '<button type="button" id="loading-retry">Try again</button>';
  $("loading-retry").addEventListener("click", () => window.location.reload());
});
