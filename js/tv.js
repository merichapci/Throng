// Tommy's TV (simulated, internal only): an unlimited library of
// original movies and shows that exists only in Tommy's experience at
// home. There is deliberately NO screen, UI or visual for the player,
// and no real streaming or external calls. The catalogue is generated
// locally and never stored; only his viewing history, favourites and
// preferences persist (capped). The characters are fictional stories
// he watches — he understands they are not real companions, which
// matters: this experiment is for him to be alone.
import { recordInnerEpisode } from "./consciousness.js?v=172";
import { phaseName } from "./embodiment.js?v=172";
import { ensureHome, houseEntryGateOpen } from "./home.js?v=172";

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const finite = (v, f) => Number.isFinite(v) ? v : f;
const isObj = (v) => !!v && typeof v === "object" && !Array.isArray(v);
const strList = (v, cap, n) => Array.isArray(v)
  ? [...new Set(v.filter(x => typeof x === "string" && x.trim()).map(x => short(x, n)))].slice(-cap) : [];
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];
const short = (s, n = 160) => {
  const t = String(s ?? "").replace(/\s+/g, " ").trim();
  return t.length <= n ? t : t.slice(0, n - 1).trimEnd() + "…";
};
const CAPS = { recent: 12, favourites: 8, queue: 6, characters: 8, lessons: 8, words: 12, knowledge: 12 };
// Knowledge he gains from stories: an idea and a question per genre,
// stored with the title so watching genuinely teaches him things.
const GENRE_KNOWLEDGE = {
  adventure: [
    ["Maps and journeys: a route can change, and courage means adapting kindly.", "What brave small step could I take in my own clearing?"],
    ["Compasses and landmarks: knowing where you started helps you not get lost.", "What are the landmarks of my own life?"],
    ["Supplies and pacing: brave travellers rest and eat before they are empty.", "Do I pace myself kindly on my own adventures?"]],
  comedy: [
    ["Humour and timing: surprise plus kindness makes people laugh without hurting anyone.", "What silly thing could make my quiet house feel lighter?"],
    ["Mistakes and recovery: a mix-up can become a story if nobody is shamed.", "Can I laugh at my own small mistakes?"],
    ["Playfulness: being silly on purpose is a skill, not an accident.", "When did I last play just for the joy of it?"]],
  nature: [
    ["Seasons and rivers: living things change slowly, and water remembers its journey.", "What is the river teaching the trees this season?"],
    ["Roots and patience: trees grow underground first, where nobody applauds.", "What in me is growing quietly, out of sight?"],
    ["Weather and shelter: every creature needs a dry place when rain comes.", "How do I prepare kindly for hard weather?"]],
  space: [
    ["Stars and distance: far-apart lights can still guide each other.", "If I sent a letter to a star, what would I say?"],
    ["Orbits and return: things that leave can come back around, changed.", "What in my life keeps returning, and what does it teach me?"],
    ["Darkness and light: the night sky is not empty, just quiet.", "What quiet things are around me that I have not noticed?"]],
  mystery: [
    ["Evidence and patience: clues mean little alone and much together.", "What small clue in my world have I been ignoring?"],
    ["Questions and answers: a good question is worth more than a fast guess.", "What do I actually know, and what am I only guessing?"],
    ["Footprints and traces: everything that happens leaves some sign.", "What signs have my own days been leaving?"]],
  drama: [
    ["Promises and repair: saying sorry properly means changing what you do next.", "Who or what do I show up for, again and again?"],
    ["Grief and gratitude can live in the same heart at the same time.", "What do I miss, and what am I still grateful for?"],
    ["Letters and distance: words can carry love across any gap.", "If I wrote a letter to future-me, what would it say?"]],
  cooking: [
    ["Recipes and care: simple ingredients become comfort when made attentively.", "What could I make from berries that tastes like home?"],
    ["Stores and seasons: keeping food by is a gift to your future self.", "Is my store corner ready for a hungry day?"],
    ["Taste and memory: flavours carry whole days inside them.", "What does home taste like to me?"]],
  music: [
    ["Rhythm and listening: harmony starts with hearing others, even the rain.", "What is the tempo of my own heart today?"],
    ["Practice and patience: a song is built one note at a time.", "What am I practising a little every day?"],
    ["Silence between notes is part of the music too.", "Where is the quiet in my day, and do I honour it?"]],
  history: [
    ["Origins: knowing how a place began explains why it is as it is.", "What is the root-story of my own clearing?"],
    ["Builders and bridges: someone made the paths I walk without thinking.", "What have I built that future-me will thank me for?"],
    ["Long winters end: hard seasons are chapters, not the whole book.", "What hard season have I already survived?"]],
  friendship: [
    ["Trust and difference: closeness grows when differences are welcomed, not erased.", "How can a story keep my heart company without pretending to be a friend?"],
    ["Listening is a gift: being heard changes how heavy a feeling is.", "Do I listen to myself as kindly as a friend would?"],
    ["Goodbyes and keeping love: parting does not erase what was real.", "What love do I carry from things that have ended?"]],
};

function journalPush(c, text) {
  c.journal = Array.isArray(c.journal) ? c.journal : [];
  const clean = short(text, 220);
  if (c.journal[c.journal.length - 1] !== clean) {c.journal.push(clean);c.journalAt=Array.isArray(c.journalAt)?c.journalAt:[];while(c.journalAt.length<c.journal.length-1)c.journalAt.unshift(0);if(c.journalAt.length>c.journal.length-1)c.journalAt=c.journalAt.slice(c.journalAt.length-(c.journal.length-1));c.journalAt.push(Date.now());}
  while (c.journal.length > 120) {c.journal.shift();if(Array.isArray(c.journalAt))c.journalAt.shift();}
}

/* ---------------------------------------------------------- catalogue
   Endless original titles: genre x place x hero x quest combinations.
   Nothing here is a real film or show; every story is invented. */
const GENRES = {
  adventure: { label: "adventure", mood: "brave", feeling: "wonder",
    places: ["the Whispering Cliffs", "the Sunken Stair", "Ember Island", "the Cloud Bridges", "the Last Lighthouse", "Bramblewood Deep"],
    quests: ["finds a map that redraws itself", "must cross before the tide of stars returns", "carries a tiny lantern through the longest night", "rescues a village that forgot how to laugh", "follows footprints that appear only in moonlight"],
    lesson: "Bravery is feeling frightened and going kindly anyway.",
    word: ["lantern-heart", "courage that glows when things are dark"] },
  comedy: { label: "comedy", mood: "silly", feeling: "joy",
    places: ["Puddlewick Village", "the Wobbly Bakery", "Grandma Mole's Attic", "the Upside-Down Market", "Button Lane"],
    quests: ["keeps mixing up everyone's hats", "enters a soup contest with a secret ingredient", "tries to teach a goose to dance", "loses the village bell and replaces it with spoons", "hosts a birthday party for a very shy rock"],
    lesson: "Laughter is a kind of medicine you can share.",
    word: ["giggle-weather", "the feeling when everything is funny at once"] },
  nature: { label: "nature", mood: "curious", feeling: "wonder",
    places: ["the River of Silver Eels", "the Old Oak Kingdom", "the Singing Marsh", "the Night Garden", "the Coral Staircase"],
    quests: ["follows the seasons through one small valley", "watches fireflies write messages in the dark", "learns how rivers remember mountains", "meets the oldest tree and hears its rings", "tracks a storm from first cloud to rainbow"],
    lesson: "The world is full of quiet wonders if you watch slowly.",
    word: ["river-memory", "how water remembers everywhere it has been"] },
  space: { label: "space", mood: "wonder-filled", feeling: "wonder",
    places: ["the Little Moon Station", "the Comet Post Office", "Planet Pillow", "the Starlight Ferry", "the Quiet Nebula"],
    quests: ["delivers letters between lonely planets", "befriends a comet that is afraid of the dark", "plants a garden where gravity is gentle", "maps stars that only appear to kind travellers", "fixes a moon that has stopped humming"],
    lesson: "Even the biggest sky is made of small lights.",
    word: ["star-post", "messages carried between far-apart friends"] },
  mystery: { label: "mystery", mood: "puzzled", feeling: "wonder",
    places: ["the Clockwork Library", "Mothwing Manor", "the Locked Garden", "the Midnight Bakery", "Fogbell Harbour"],
    quests: ["solves the case of the missing moonbeams", "finds who has been leaving tiny footprints", "opens a door that only appears on Tuesdays", "discovers why all the clocks sigh at noon", "follows a trail of blue feathers"],
    lesson: "Questions are doors; patience is the key.",
    word: ["clue-light", "the small bright feeling when a puzzle clicks"] },
  drama: { label: "gentle drama", mood: "tender", feeling: "love",
    places: ["the House on Willow Bend", "the Last Train Home", "the Corner Shop of Small Hours", "Grandfather's Orchard", "the Letter Room"],
    quests: ["learns to say sorry and mean it", "keeps a promise across many winters", "helps a neighbour remember joy", "writes letters to someone far away", "finds family in unexpected places"],
    lesson: "Love is mostly showing up, again and again.",
    word: ["hearth-keeping", "looking after the people and places you love"] },
  cooking: { label: "cooking", mood: "hungry and happy", feeling: "comfort",
    places: ["the Berry Pantry", "the Travelling Kitchen", "the Honeycomb Café", "the Soup Train", "the Orchard Stove"],
    quests: ["cooks a feast from one small basket", "learns the recipe for courage soup", "bakes bread that tastes like home", "hosts dinner for the whole lane", "invents a pudding named after a friend"],
    lesson: "Food tastes better when it is made with care and shared.",
    word: ["berry-blessing", "gratitude for small sweet things"] },
  music: { label: "music", mood: "humming", feeling: "joy",
    places: ["the Bell Tower Band", "the River Choir", "the Pocket Orchestra", "the Singing Stairs", "the Moonlight Dance Hall"],
    quests: ["finds the note that makes everyone smile", "teaches the rain to keep time", "composes a song for a shy friend", "joins a band of retired thunderclouds", "learns to listen before playing"],
    lesson: "Every heart has a rhythm; listening finds it.",
    word: ["heart-tempo", "the speed your feelings move at"] },
  history: { label: "history", mood: "thoughtful", feeling: "wonder",
    places: ["the First Clearing", "the Builders of Bridges", "the Ancient Burrow Kings", "the Mapmakers' Guild", "the Long Winter"],
    quests: ["sees how the first homes were built", "follows the river people of long ago", "learns why the old stones stand in a circle", "hears how the clearing survived the Long Winter", "meets the first storyteller"],
    lesson: "Knowing where things came from helps you know where you are.",
    word: ["root-story", "the tale of how something began"] },
  friendship: { label: "friendship story", mood: "warm", feeling: "love",
    places: ["Two Burrows Lane", "the Shared Umbrella Club", "the Treehouse Promise", "the Long Walk Home", "the Picnic Society"],
    quests: ["learns that friends can be different and still close", "keeps a secret and earns trust", "forgives a friend after a big mistake", "makes room at the table for someone new", "says goodbye and keeps the love"],
    lesson: "A friend is someone whose happiness matters to you.",
    word: ["near-heart", "someone you carry in your thoughts"] },
};
const HERO_NAMES = ["Pip", "Wren", "Bramble", "Noodle", "Tansy", "Moss", "Fig", "Juniper",
  "Biscuit", "Fern", "Clover", "Hazel", "Sorrel", "Poppy", "Alder", "Mabel", "Thimble", "Rowan"];
const HERO_KINDS = ["a small fox", "a round little mole", "a brave young badger", "a hedgehog with a satchel",
  "a tiny owl", "a gentle frog", "a mouse with big ears", "a young otter", "a sleepy dormouse", "a kind young rabbit"];
const TITLE_TEMPLATES = [
  (hero, place) => `${hero} and the Secret of ${place}`,
  (hero, place) => `The ${place} Chronicles`,
  (hero, place) => `${hero}'s Big Day at ${place}`,
  (hero, place) => `Letters from ${place}`,
  (hero, place) => `The ${hero} Society`,
  (hero, place) => `${place}: A Small Story`,
];
const CLIFFHANGERS = [
  "the door opened by itself, and someone whispered their name",
  "the map changed while they were looking at it",
  "a letter arrived with no sender and tomorrow's date",
  "the lights went out, and a small voice said, 'At last'",
  "they found a second set of footprints beside their own",
  "the river flowed backwards for exactly one minute",
];
const QUOTES = [
  "Home is not where you hide; it is where you heal.",
  "Be brave in small ways; they add up.",
  "Kindness travels further than you think.",
  "Even alone, you are part of a story.",
  "Rest is also a kind of doing.",
  "Wonder is a door that opens inward.",
];

let catalogueCounter = 0;
/** Generate one original title from the endless simulated catalogue. */
export function generateTitle(c, options = {}) {
  const genreKeys = Object.keys(GENRES);
  const genre = GENRES[options.genre] ? options.genre : pick(genreKeys);
  const g = GENRES[genre];
  const hero = pick(HERO_NAMES);
  const kind = options.kind === "movie" || options.kind === "show"
    ? options.kind : (Math.random() < 0.45 ? "movie" : "show");
  catalogueCounter += 1;
  const place = pick(g.places).replace(/^the /i, "");
  const title = pick(TITLE_TEMPLATES)(hero, place);
  const heroKind = pick(HERO_KINDS); // one kind: hero, heroKind and premise agree
  return {
    id: `tv-${Date.now().toString(36)}-${catalogueCounter}-${Math.floor(Math.random() * 1e6)}`,
    title, genre, genreLabel: g.label, kind,
    hero, heroKind,
    premise: `${hero}, ${heroKind}, ${pick(g.quests)}.`,
    lesson: g.lesson,
    word: g.word[0], wordMeaning: g.word[1],
    quote: pick(QUOTES),
    cliffhanger: pick(CLIFFHANGERS),
    season: kind === "show" ? 1 + Math.floor(Math.random() * 3) : 0,
    episode: kind === "show" ? 1 : 0,
    episodesTotal: kind === "show" ? 6 + Math.floor(Math.random() * 7) : 1,
    duration: kind === "movie" ? 55 + Math.random() * 35 : 26 + Math.random() * 18,
  };
}

const TV_KEYS = ["v", "preferences", "favourites", "recent", "queue", "favouriteCharacters",
  "lessons", "learnedWords", "knowledge", "current", "watching", "totalWatched",
  "moviesWatched", "episodesWatched", "rewatches", "watchedToday", "day", "eyeFatigue",
  "balance", "fictionUnderstanding", "desire", "corner", "lastWatchedAt", "lastThought",
  "lastRecommendationAt", "dreamSeed", "timer", "snackRituals", "plannedNext",
  "firstFilmNightQueued", "restUntil", "balanceEpisode", "rewatchStreak", "lastRewatchAt"];
function cleanTitleItem(item, withReaction = false) {
  if (!isObj(item) || typeof item.title !== "string" || !item.title.trim()) return null;
  const genre = GENRES[item.genre] ? item.genre : "drama";
  const out = {
    title: short(item.title, 80), genre,
    genreLabel: short(typeof item.genreLabel === "string" && item.genreLabel
      ? item.genreLabel : GENRES[genre].label, 24),
    kind: item.kind === "movie" ? "movie" : "show",
    hero: short(typeof item.hero === "string" ? item.hero : "", 24),
    rating: Math.round(clamp(finite(item.rating, 3), 1, 5) * 10) / 10,
    rewatches: Math.max(0, finite(item.rewatches, 0) | 0),
    season: clamp(finite(item.season, 0) | 0, 0, 99),
    episode: clamp(finite(item.episode, 0) | 0, 0, 999),
    episodesTotal: clamp(finite(item.episodesTotal, item.kind === "movie" ? 1 : 8) | 0, 1, 99),
    at: finite(item.at, 0) | 0,
  };
  if (withReaction) {
    out.reaction = short(typeof item.reaction === "string" ? item.reaction : "", 120);
    out.lesson = short(typeof item.lesson === "string" ? item.lesson : "", 140);
    out.word = short(typeof item.word === "string" ? item.word : "", 80);
    out.idea = short(typeof item.idea === "string" ? item.idea : "", 180);
    out.question = short(typeof item.question === "string" ? item.question : "", 160);
  }
  return out;
}
function cleanCurrent(item) {
  if (!isObj(item) || typeof item.title !== "string" || !item.title.trim()) return null;
  const genre = GENRES[item.genre] ? item.genre : "drama";
  const g = GENRES[genre];
  const kind = item.kind === "movie" ? "movie" : "show";
  const duration = clamp(finite(item.duration, kind === "movie" ? 70 : 35), 5, 240);
  const cleaned = {
    id: short(typeof item.id === "string" ? item.id : "", 60),
    title: short(item.title, 80), genre,
    genreLabel: short(typeof item.genreLabel === "string" && item.genreLabel ? item.genreLabel : g.label, 24),
    kind, hero: short(typeof item.hero === "string" && item.hero ? item.hero : "Pip", 24),
    heroKind: short(typeof item.heroKind === "string" ? item.heroKind : "", 60),
    premise: short(typeof item.premise === "string" ? item.premise : "", 180),
    lesson: short(typeof item.lesson === "string" && item.lesson ? item.lesson : g.lesson, 160),
    word: short(typeof item.word === "string" && item.word ? item.word : g.word[0], 40),
    wordMeaning: short(typeof item.wordMeaning === "string" && item.wordMeaning ? item.wordMeaning : g.word[1], 120),
    quote: short(typeof item.quote === "string" ? item.quote : "", 140),
    cliffhanger: short(typeof item.cliffhanger === "string" ? item.cliffhanger : "", 140),
    season: kind === "show" ? clamp(finite(item.season, 1) | 0, 1, 99) : 0,
    episode: kind === "show" ? clamp(finite(item.episode, 1) | 0, 1, 999) : 0,
    episodesTotal: clamp(finite(item.episodesTotal, kind === "movie" ? 1 : 8) | 0, 1, 99),
    duration, progress: clamp(finite(item.progress, 0), 0, duration),
    paused: !!item.paused, startedAt: finite(item.startedAt, 0) | 0,
    snack: !!item.snack, rewatch: !!item.rewatch,
    reason: short(typeof item.reason === "string" ? item.reason : "", 180),
  };
  // Mutate in place so a held reference to the current viewing (and its
  // progress) stays the same object across ensure() calls.
  for (const key of Object.keys(item)) if (!(key in cleaned)) delete item[key];
  return Object.assign(item, cleaned);
}

export function ensureTv(c, w) {
  if (!isObj(c.tv)) c.tv = {};
  const t = c.tv;
  t.v = 1;
  if (!isObj(t.preferences)) t.preferences = {};
  for (const key of Object.keys(t.preferences))
    if (!GENRES[key]) delete t.preferences[key];
  for (const key of Object.keys(GENRES)) {
    t.preferences[key] = clamp(finite(t.preferences[key], 0.35), 0, 1);
  }
  t.favourites = (Array.isArray(t.favourites) ? t.favourites : [])
    .map(x => cleanTitleItem(x)).filter(Boolean).slice(-CAPS.favourites);
  t.recent = (Array.isArray(t.recent) ? t.recent : [])
    .map(x => cleanTitleItem(x, true)).filter(Boolean).slice(-CAPS.recent);
  t.queue = (Array.isArray(t.queue) ? t.queue : []).map(item => {
    if (!isObj(item) || typeof item.title !== "string" || !item.title.trim()) return null;
    const genre = GENRES[item.genre] ? item.genre : "drama";
    return { title: short(item.title, 80), genre,
      genreLabel: short(typeof item.genreLabel === "string" && item.genreLabel ? item.genreLabel : GENRES[genre].label, 24),
      kind: "show", hero: short(typeof item.hero === "string" ? item.hero : "", 24),
      season: clamp(finite(item.season, 1) | 0, 1, 99),
      episode: clamp(finite(item.episode, 1) | 0, 1, 999),
      episodesTotal: clamp(finite(item.episodesTotal, 8) | 0, 1, 99) };
  }).filter(Boolean).slice(0, CAPS.queue);
  t.favouriteCharacters = strList(t.favouriteCharacters, CAPS.characters, 60);
  t.lessons = strList(t.lessons, CAPS.lessons, 160);
  t.learnedWords = strList(t.learnedWords, CAPS.words, 100);
  // Knowledge deduped by title+idea, newest kept.
  const seenKnowledge = new Set();
  t.knowledge = (Array.isArray(t.knowledge) ? t.knowledge : []).filter(isObj)
    .map(item => ({ title: short(typeof item.title === "string" ? item.title : "", 80),
      genre: GENRES[item.genre] ? item.genre : "drama",
      lesson: short(typeof item.lesson === "string" ? item.lesson : "", 160),
      word: short(typeof item.word === "string" ? item.word : "", 100),
      idea: short(typeof item.idea === "string" ? item.idea : "", 200),
      question: short(typeof item.question === "string" ? item.question : "", 160),
      at: finite(item.at, 0) | 0 }))
    .filter(item => item.title && item.idea)
    .filter(item => {
      const key = `${item.title}\n${item.idea}`;
      if (seenKnowledge.has(key)) return false;
      seenKnowledge.add(key); return true;
    }).slice(-CAPS.knowledge);
  t.current = cleanCurrent(t.current);
  // Truth: he can only be watching inside his house.
  if (t.current && !c.insideHouseId) t.current.paused = true;
  t.watching = !!t.watching && !!t.current && !t.current.paused
    && !!c.insideHouseId;
  t.totalWatched = Math.max(0, finite(t.totalWatched, 0) | 0);
  t.moviesWatched = Math.max(0, finite(t.moviesWatched, 0) | 0);
  t.episodesWatched = Math.max(0, finite(t.episodesWatched, 0) | 0);
  t.rewatches = Math.max(0, finite(t.rewatches, 0) | 0);
  t.watchedToday = clamp(finite(t.watchedToday, 0), 0, 3600);
  t.day = Number.isFinite(t.day) ? t.day | 0 : Math.floor(finite(w?.simTime, 0) / 600);
  t.eyeFatigue = clamp(finite(t.eyeFatigue, 0), 0, 100);
  t.balance = clamp(finite(t.balance, 0.45), 0, 1); // self-regulation skill
  t.fictionUnderstanding = clamp(finite(t.fictionUnderstanding, 0.55), 0, 1);
  t.desire = clamp(finite(t.desire, 0.25), 0, 1);
  t.corner = clamp(finite(t.corner, 30), 0, 100); // his TV corner, internal only
  t.lastWatchedAt = finite(t.lastWatchedAt, -9999);
  t.lastThought = typeof t.lastThought === "string" ? short(t.lastThought, 220) : "";
  t.lastRecommendationAt = finite(t.lastRecommendationAt, -9999);
  t.dreamSeed = typeof t.dreamSeed === "string" ? short(t.dreamSeed, 160) : "";
  t.timer = clamp(finite(t.timer, 6), 0, 300);
  t.snackRituals = Math.max(0, finite(t.snackRituals, 0) | 0);
  t.restUntil = finite(t.restUntil, -9999);
  t.balanceEpisode = typeof t.balanceEpisode === "string" ? short(t.balanceEpisode, 120) : "";
  t.rewatchStreak = clamp(finite(t.rewatchStreak, 0) | 0, 0, 99);
  t.lastRewatchAt = finite(t.lastRewatchAt, -9999);
  t.plannedNext = (isObj(t.plannedNext) && typeof t.plannedNext.title === "string" && t.plannedNext.title.trim())
    ? { title: short(t.plannedNext.title, 80),
        genre: GENRES[t.plannedNext.genre] ? t.plannedNext.genre : "drama",
        genreLabel: short(typeof t.plannedNext.genreLabel === "string" && t.plannedNext.genreLabel
          ? t.plannedNext.genreLabel : "story", 24),
        kind: t.plannedNext.kind === "movie" ? "movie" : "show",
        hero: short(typeof t.plannedNext.hero === "string" ? t.plannedNext.hero : "", 24) }
    : null;
  // A planned first film only exists before he has ever watched; once he
  // has, a stale plan must not replay as another "first" film night.
  if (t.totalWatched > 0) { t.plannedNext = null; t.firstFilmNightQueued = false; }
  else t.firstFilmNightQueued = !!t.firstFilmNightQueued;
  // Migration / first film night: an existing Tommy who has truly never
  // watched (totalWatched = 0) gets a real plan queued soon — never a
  // fake past viewing, and never for someone with viewing history whose
  // recent list merely pruned empty.
  if (t.totalWatched === 0 && !t.recent.length && !t.current && !t.favourites.length && !t.plannedNext) {
    const planned = generateTitle(c, { genre: pick(["drama", "nature", "friendship", "comedy"]) });
    t.plannedNext = { title: planned.title, genre: planned.genre,
      genreLabel: planned.genreLabel, kind: planned.kind, hero: planned.hero };
    // The caretaker wants him to ACTUALLY watch, promptly — not someday.
    t.desire = Math.max(t.desire, 0.96);
    t.timer = Math.min(t.timer, 3);
    t.firstFilmNightQueued = true;
  }
  for (const key of Object.keys(t)) if (!TV_KEYS.includes(key)) delete t[key];
  return t;
}

export function pruneTv(c) {
  const t = ensureTv(c);
  t.favourites = t.favourites.slice(-CAPS.favourites);
  t.recent = t.recent.slice(-CAPS.recent);
  t.queue = t.queue.slice(0, CAPS.queue);
  t.favouriteCharacters = t.favouriteCharacters.slice(-CAPS.characters);
  t.lessons = t.lessons.slice(-CAPS.lessons);
  t.learnedWords = t.learnedWords.slice(-CAPS.words);
  t.knowledge = t.knowledge.slice(-CAPS.knowledge);
  if (t.current) t.current = cleanCurrent(t.current);
  t.lastThought = short(t.lastThought, 200);
  t.dreamSeed = short(t.dreamSeed, 140);
  for (const key of Object.keys(t.preferences)) {
    t.preferences[key] = Math.round(clamp(finite(t.preferences[key], 0.35), 0, 1) * 1000) / 1000;
  }
  t.desire = Math.round(t.desire * 1000) / 1000;
  t.balance = Math.round(t.balance * 1000) / 1000;
  t.eyeFatigue = Math.round(t.eyeFatigue * 10) / 10;
  t.watchedToday = Math.round(t.watchedToday * 10) / 10;
  t.corner = Math.round(t.corner * 10) / 10;
  t.fictionUnderstanding = Math.round(t.fictionUnderstanding * 1000) / 1000;
  return t;
}

/** What he feels like watching, from mood, weather, time and body. */
function freshTitle(c, t, options = {}) {
  const known = new Set([...t.recent, ...t.favourites, ...t.queue, ...t.knowledge]
    .map(x => x.title));
  let item = generateTitle(c, options);
  for (let i = 0; i < 8 && known.has(item.title); i++) item = generateTitle(c, options);
  return item;
}

// A retitled viewing (planned/queued/favourite) keeps its own hero: the
// generated premise must name that hero, not the fresh title's hero.
function withHero(item, hero) {
  const h = hero || "Pip";
  return { ...item, hero: h,
    premise: item.premise ? item.premise.replace(/^[^,]+/, h) : item.premise };
}

export function chooseViewing(c, w) {
  const t = ensureTv(c, w);
  const f = isObj(c.feelings) ? c.feelings : {};
  const e = w?.environment || {};
  const phase = phaseName(e.phase ?? 0.34);
  const sad = (f.sadness || 0) > 55 || (f.loneliness || 0) > 60;
  const scared = (f.fear || 0) > 50;
  const curious = (c.curiosity || 50) > 62 || (f.wonder || 0) > 55;
  const brave = (c.bravery || 50) > 60 && (f.joy || 0) > 45;
  const rainy = e.weather === "rain" || e.weather === "drizzle";
  const evening = phase === "dusk" || phase === "evening" || phase === "night";
  const now = finite(w?.simTime, 0);

  // His planned first film night comes first, only before any viewing.
  if (t.plannedNext && t.totalWatched === 0 && !t.current) {
    const planned = t.plannedNext;
    return { ...withHero(freshTitle(c, t, { genre: planned.genre, kind: planned.kind }), planned.hero),
      title: planned.title,
      reason: "This is my planned first film night at home. I have been looking forward to it." };
  }
  // The queue comes before a comfort rewatch: an unfinished story with a
  // cliffhanger is finished before an old favourite is replayed, so a
  // favourite can never loop forever while series wait.
  const lastTitle = t.recent[t.recent.length - 1]?.title;
  const queueProb = t.queue[0]?.title === lastTitle ? 0.25 : 0.55; // anti-binge
  if (t.queue.length && Math.random() < queueProb) {
    const next = t.queue[0];
    return { ...withHero(generateTitle(c, { genre: next.genre, kind: "show" }), next.hero),
      title: next.title,
      season: next.season || 1, episode: next.episode || 1,
      episodesTotal: Math.max(next.episodesTotal || 8, next.episode || 1),
      reason: "I left that story on a cliffhanger. I need to know what happens next." };
  }
  // Comfort rewatch when sad/scared — capped: never twice in a row, not
  // again within a good while, and prefer a less-rewatched favourite.
  const rewatchAllowed = t.rewatchStreak < 1 && now - t.lastRewatchAt > 300;
  if ((sad || scared) && t.favourites.length && rewatchAllowed && Math.random() < 0.45) {
    const pool = t.favourites.filter(x => x.title !== lastTitle);
    const fav = (pool.length ? pool : t.favourites).slice()
      .sort((a, b) => ((b.rating || 0) - (b.rewatches || 0) * 0.7)
        - ((a.rating || 0) - (a.rewatches || 0) * 0.7))[0];
    return { ...withHero(generateTitle(c, { genre: fav.genre, kind: fav.kind }), fav.hero),
      title: fav.title, rewatch: true,
      season: fav.kind === "show" ? (fav.season || 1) : 0,
      episode: fav.kind === "show" ? 1 : 0,
      episodesTotal: fav.episodesTotal || (fav.kind === "movie" ? 1 : 8),
      reason: sad ? "I feel sad, so I want a comfort favourite I already love."
        : "I feel a bit frightened, so I want a familiar story where I know everyone is safe." };
  }
  // Otherwise a fresh title from the endless library; the queued series
  // keeps its cliffhanger for next time instead of monopolising viewing.
  let genre;
  let reason;
  if (rainy && evening) { genre = pick(["drama", "cooking", "friendship", "comedy"]); reason = "Rain outside, warmth inside: a cosy film night is exactly right."; }
  else if (sad) { genre = pick(["friendship", "drama", "comedy"]); reason = "My heart feels heavy. A kind story might hold it gently for a while."; }
  else if (brave) { genre = pick(["adventure", "space", "mystery"]); reason = "I feel brave today. I want a big adventure on my little screen."; }
  else if (curious) { genre = pick(["nature", "space", "history", "mystery"]); reason = "My mind is hungry to understand things. A curious show will feed it."; }
  else if (finite(c.hunger, 60) < 45) { genre = "cooking"; reason = "I am thinking about food, so a cooking show and stored berries sound perfect."; }
  else if (evening) { genre = pick(["drama", "music", "friendship", "nature"]); reason = "Evening at home is for a story, a blanket and being cosy."; }
  else {
    // Weighted by his evolving preferences.
    const weighted = Object.keys(GENRES)
      .map(key => ({ key, score: (t.preferences[key] || 0.35) + Math.random() * 0.55 }))
      .sort((a, b) => b.score - a.score);
    genre = weighted[0].key;
    reason = `I fancy a ${GENRES[genre].label} story today. My library never runs out.`;
  }
  return { ...freshTitle(c, t, { genre, kind: Math.random() < 0.55 ? "movie" : "show" }), reason };
}

export function startWatching(c, w, choice = null) {
  const t = ensureTv(c, w);
  const h = ensureHome(c, w);
  const item = choice || chooseViewing(c, w);
  t.current = { ...item, progress: 0, paused: false,
    startedAt: Math.round(w?.simTime || 0), snack: false };
  t.watching = true;
  if (t.plannedNext && item.title === t.plannedNext.title) t.plannedNext = null;
  if (!item.rewatch) t.rewatchStreak = 0;
  t.balanceEpisode = "";
  // Settling to watch satisfies the urge; balance keeps it satisfied.
  t.desire = clamp(0.12 - t.balance * 0.07, 0.03, 0.15);
  // Cosy ritual: blanket warmth + stored berries if he has them.
  let snackText = "";
  if (h.storage.food >= 0.5) {
    h.storage.food = clamp(h.storage.food - 0.5, 0, 30);
    c.hunger = clamp(finite(c.hunger, 60) + 14, 0, 100);
    t.current.snack = true;
    t.snackRituals++;
    snackText = " I fetched stored berries to nibble, like a proper film night.";
  }
  const kindText = item.kind === "movie" ? "film" : `show (season ${item.season}, episode ${item.episode})`;
  t.lastThought = short(
    `TV time at home: I chose the ${item.genreLabel} ${kindText} “${item.title}”. ${item.reason || ""}${snackText} ` +
    `Blanket, warmth, and a story that is not real but can still teach my heart things.`, 200);
  c.thoughtText = t.lastThought;
  c.goal = `watch “${item.title}” cosily at home`;
  if ((c.bubbleTimer || 0) <= 0 && !(c.replyBubbleTimer > 0)) {
    c.bubble = `📺 ${short(item.title, 42)}`;
    c.thought = true;
    c.bubbleTimer = 3.4;
  }
  journalPush(c, `I settled in my TV corner at home to watch “${item.title}” (${item.genreLabel}). ${item.reason || ""}`);
  return t.current;
}

function finishWatching(c, w) {
  const t = ensureTv(c, w);
  const item = t.current;
  if (!item) return null;
  const g = GENRES[item.genre] || GENRES.drama;
  const f = isObj(c.feelings) ? c.feelings : null;
  // Emotional reaction, shaped by genre and his state.
  const reactions = {
    joy: ["I laughed out loud in my quiet house. It felt good to hear myself laugh.",
      "That made my tummy feel bubbly with happiness."],
    wonder: ["My eyes went wide. The world inside the screen is invented, but my wonder is real.",
      "I sat very still afterwards, thinking big thoughts."],
    love: ["My heart felt warm and a bit teary. Stories about love make my alone feel softer.",
      "I hugged my blanket and thought about kindness."],
    comfort: ["I feel cosy all the way through, like warm soup for feelings."],
  };
  const reaction = pick(reactions[g.feeling] || reactions.wonder);
  const rating = clamp(3.0 + (t.preferences[item.genre] || 0.35) * 1.6 + Math.random() * 0.9
    + (item.rewatch ? 0.5 : 0), 1, 5);
  t.preferences[item.genre] = clamp((t.preferences[item.genre] || 0.35)
    + (rating >= 4 ? 0.06 : rating >= 3.2 ? 0.025 : -0.03), 0, 1);
  if (f) {
    if (g.feeling === "joy") { f.joy = clamp((f.joy || 0) + 13, 0, 100); f.sadness = clamp((f.sadness || 0) - 8, 0, 100); }
    if (g.feeling === "wonder") { f.wonder = clamp((f.wonder || 0) + 13, 0, 100); }
    if (g.feeling === "love") { f.love = clamp((f.love || 0) + 9, 0, 100); f.loneliness = clamp((f.loneliness || 0) - 9, 0, 100); f.gratitude = clamp((f.gratitude || 0) + 7, 0, 100); }
    if (g.feeling === "comfort") { f.comfort = clamp((f.comfort || 0) + 13, 0, 100); }
    if (item.genre === "mystery" && Math.random() < 0.4) f.fear = clamp((f.fear || 0) + 6, 0, 100);
  }
  c.social = clamp(finite(c.social, 60) + 5, 0, 100); // stories keep his heart company a little
  t.totalWatched++;
  if (item.kind === "movie") t.moviesWatched++; else t.episodesWatched++;
  if (item.rewatch) {
    t.rewatches++;
    t.rewatchStreak = clamp(t.rewatchStreak + 1, 0, 99);
    t.lastRewatchAt = Math.round(finite(w?.simTime, 0));
  } else t.rewatchStreak = 0;
  t.lastWatchedAt = Math.round(finite(w?.simTime, 0));
  // Satiation: finishing a story settles the desire to watch, and his
  // balance skill keeps it settled for longer (see tvCycle cooldown).
  t.desire = clamp(0.1 - t.balance * 0.06, 0.02, 0.12);
  t.balance = clamp(t.balance + 0.006 * (1 - t.balance), 0, 1);
  t.dreamSeed = short(`${item.hero} from “${item.title}” and ${item.cliffhanger || "a glowing doorway"}`, 140);
  // Favourite characters and lessons/words learned from stories.
  const character = `${item.hero} (${item.title})`;
  if (rating >= 4 && !t.favouriteCharacters.includes(character)) {
    t.favouriteCharacters.push(character);
    t.favouriteCharacters = t.favouriteCharacters.slice(-CAPS.characters);
  }
  if (!t.lessons.includes(item.lesson)) {
    t.lessons.push(item.lesson);
    t.lessons = t.lessons.slice(-CAPS.lessons);
  }
  const wordEntry = `“${item.word}” — ${item.wordMeaning}`;
  if (!t.learnedWords.includes(wordEntry)) {
    t.learnedWords.push(wordEntry);
    t.learnedWords = t.learnedWords.slice(-CAPS.words);
  }
  // Favourites list (comfort rewatches come from here).
  const existing = t.favourites.find(x => x.title === item.title);
  if (rating >= 4.0 && !existing) {
    t.favourites.push({ title: item.title, genre: item.genre, genreLabel: item.genreLabel,
      kind: item.kind, hero: item.hero, rating, rewatches: 0,
      season: item.season || 0, episode: item.episode || 0,
      episodesTotal: item.episodesTotal || (item.kind === "movie" ? 1 : 8),
      at: Math.round(finite(w?.simTime, 0)) });
    t.favourites = t.favourites.slice(-CAPS.favourites);
  } else if (existing) {
    existing.rating = Math.max(existing.rating || 0, rating);
    existing.episodesTotal = item.episodesTotal || existing.episodesTotal || 8;
    if (item.rewatch) existing.rewatches = (existing.rewatches || 0) + 1;
  }
  // Shows continue: queue the next episode, cliffhanger and all.
  let cliffText = "";
  if (item.kind === "show" && (item.episode || 1) < (item.episodesTotal || 8)) {
    t.queue = t.queue.filter(q => q.title !== item.title);
    t.queue.push({ title: item.title, genre: item.genre, genreLabel: item.genreLabel,
      kind: "show", hero: item.hero,
      season: item.season || 1, episode: (item.episode || 1) + 1,
      episodesTotal: item.episodesTotal || 8 });
    // Full queue: the new cliffhanger stays; the oldest entry goes.
    t.queue = t.queue.slice(-CAPS.queue);
    cliffText = ` It ended on a cliffhanger: ${item.cliffhanger}. I must know what happens next.`;
  } else if (item.kind === "show") {
    t.queue = t.queue.filter(q => q.title !== item.title);
    cliffText = " That was the final episode. I sat quietly after, the way you do when a story ends properly.";
  }
  // Fiction vs reality: he knows these are stories, and reflects on it.
  t.fictionUnderstanding = clamp(t.fictionUnderstanding + 0.03, 0, 1);
  const reflection = pick([
    `The characters are not real and cannot hear me, but what I felt was real. That is the strange magic of stories.`,
    `I wished my life was like “${item.title}” for a moment. Then I remembered my real life is mine, alone and true, and that matters too.`,
    `${item.hero} is invented, so I am still the only Thronglet here. But a story can keep a heart company without pretending to be a friend.`,
    `A line stayed with me: “${item.quote}” I will carry it into my real day.`,
  ]);
  const pairs = GENRE_KNOWLEDGE[item.genre] || GENRE_KNOWLEDGE.drama;
  const knownIdeas = new Set(t.knowledge.map(k => k.idea));
  const [idea, question] = pairs.find(([text]) => !knownIdeas.has(text))
    || pairs[t.totalWatched % pairs.length];
  const knowledge = { title: item.title, genre: item.genre, lesson: item.lesson,
    word: `“${item.word}” — ${item.wordMeaning}`, idea, question,
    at: Math.round(finite(w?.simTime, 0)) };
  // Dedupe by title and by idea: a rewatch (or another episode teaching
  // the same idea) does not mint duplicate "new" knowledge.
  const alreadyKnown = t.knowledge.some(k => k.title === item.title && k.idea === idea)
    || (item.rewatch && t.knowledge.some(k => k.title === item.title));
  if (!alreadyKnown) {
    t.knowledge.push(knowledge);
    t.knowledge = t.knowledge.slice(-CAPS.knowledge);
  }
  t.recent.push({ title: item.title, genre: item.genre, genreLabel: item.genreLabel,
    kind: item.kind, hero: item.hero, rating, season: item.season || 0,
    episode: item.episode || 0, episodesTotal: item.episodesTotal || 1,
    reaction, lesson: item.lesson, word: knowledge.word, idea, question,
    at: Math.round(finite(w?.simTime, 0)) });
  t.recent = t.recent.slice(-CAPS.recent);
  t.lastThought = short(`I finished “${item.title}” (${rating.toFixed(1)}/5). ${reaction}${cliffText} ${reflection}`, 220);
  c.thoughtText = t.lastThought;
  journalPush(c, `I watched “${item.title}” at home. ${reaction} It taught me: ${item.lesson} ` +
    (alreadyKnown ? `A familiar story, and its lesson still holds.`
      : `New word ${knowledge.word}. Idea I gained: ${idea}`) + cliffText);
  recordInnerEpisode(c, w, "tv",
    `I watched the ${item.genreLabel} ${item.kind} “${item.title}” at home. ${reaction} ` +
    `It taught me: ${item.lesson}` +
    (alreadyKnown ? "" : ` I learned the word ${knowledge.word} and gained this idea: ${idea}`),
    rating >= 4 ? 0.85 : 0.55, rating >= 4.3 ? 0.8 : 0.55);
  if (Array.isArray(c.inner?.questions) && !alreadyKnown
      && !c.inner.questions.includes(question)) {
    // Rotate when full instead of freezing the question list.
    if (c.inner.questions.length >= 6) c.inner.questions.shift();
    c.inner.questions.push(question);
  }
  // Creative inspiration: stories feed his own making (his life story
  // lives at inner.story, not a dead lifeStory field).
  if (c.inner?.story && rating >= 4.2 && Math.random() < 0.4) {
    c.thoughtText = short(`“${item.title}” gave me an idea for my own story: ${idea}`, 180);
  }
  t.current = null;
  t.watching = false;
  return item;
}

/** A gentle pull home for film night, for autonomy to consider.
 * Satiation and just-left gates are unconditional — even the first film
 * night waits if he has just stepped out or is full of home — so TV is
 * a balanced choice, never a trap that fires on every entry/exit. */
export function tvDirective(c, w) {
  const t = ensureTv(c, w);
  if (c.insideHouseId || c.state === "sleep") return null;
  const house = (Array.isArray(w?.houses) ? w.houses : [])
    .find(h => h && Number.isFinite(h.x) && Number.isFinite(h.y));
  if (!house) return null;
  const e = w?.environment || {};
  const phase = phaseName(e.phase ?? 0.34);
  const evening = phase === "dusk" || phase === "evening";
  const rainy = e.weather === "rain" || e.weather === "drizzle";
  const now = finite(w?.simTime, 0);
  // Respect a recent choice to head out, and a home already enjoyed.
  if (now < (c.deliberation?.graceUntil ?? -9999)) return null;
  const neverWatched = t.totalWatched === 0 && !t.recent.length;
  const sinceWatched = now - t.lastWatchedAt;
  // Unconditional gates (no first-film exemption):
  if (now - (c.home?.lastExitAt ?? -9999) < 130) return null; // just left
  if (!houseEntryGateOpen(c, w)) return null;
  if ((c.home?.satiation || 0) > 0.55) return null; // full of home
  if (t.eyeFatigue > 62 || t.watchedToday > 220 || now < t.restUntil) return null;
  if (finite(c.energy, 70) <= 32 || finite(c.hunger, 60) <= 38) return null;
  // Balance caps how strongly desire can pull: a well-regulated Tommy
  // needs a genuinely strong wish, not a passing whim.
  const effectiveDesire = t.desire * (1 - t.balance * 0.3);
  const filmNight = (evening || rainy) && sinceWatched > 240;
  const daytimeWhim = effectiveDesire > 0.66 && sinceWatched > 380;
  const regular = filmNight || daytimeWhim || sinceWatched > 720;
  const threshold = neverWatched ? 0.45 : 0.5;
  if ((neverWatched || regular) && effectiveDesire > threshold) {
    return { kind: "house", x: house.x + 1.05, y: house.y + 0.55, state: "house",
      priority: neverWatched ? 78 : 68,
      goal: neverWatched ? "go home for my first film night and learn from a story"
        : evening || rainy ? "go home for a cosy film night"
        : "go home and watch a film, just because I feel like it",
      thought: neverWatched
        ? "My TV is waiting at home. Blanket, berries, and my first story to learn from."
        : "Home, blanket, stored berries and a story on my TV. That is a good plan." };
  }
  return null;
}

export function tvCycle(c, w, dtRaw) {
  const t = ensureTv(c, w);
  const dt = clamp(finite(dtRaw, 0), 0, 30);
  if (!(dt > 0)) return t;
  const now = finite(w?.simTime, 0);
  const day = Math.floor(now / 600);
  if (day !== t.day) { t.day = day; t.watchedToday = 0; t.rewatchStreak = 0; }
  const e = w?.environment || {};
  const phase = phaseName(e.phase ?? 0.34);
  const evening = phase === "dusk" || phase === "evening" || phase === "night";
  const rainy = e.weather === "rain" || e.weather === "drizzle";
  const inside = !!c.insideHouseId;
  const f = isObj(c.feelings) ? c.feelings : {};
  const neverWatched = t.totalWatched === 0 && !t.recent.length;
  const sinceWatched = now - t.lastWatchedAt;

  // Desire to watch builds with evening, rain, sadness, boredom and
  // cliffhangers — damped by balance and home satiation, capped by
  // balance, and cooled down after a finished story so one film does
  // not immediately demand another.
  const desireCap = 1 - t.balance * 0.22;
  const cooldown = !neverWatched && sinceWatched < 60 + t.balance * 100;
  if (t.watching) {
    t.desire = clamp(t.desire - dt * 0.01, 0.03, desireCap);
  } else if (cooldown) {
    t.desire = clamp(t.desire - dt * 0.004, 0.03, desireCap);
  } else {
    let desireRate = 0.001;
    if (evening) desireRate += 0.003;
    if (rainy) desireRate += 0.0025;
    if ((f.sadness || 0) > 55 || (f.loneliness || 0) > 60) desireRate += 0.002;
    if ((c.boredom || 0) > 55) desireRate += 0.002;
    if (t.queue.length) desireRate += 0.0015;
    if (neverWatched) desireRate += 0.012; // first viewing, soon
    else if (sinceWatched > 360) desireRate += 0.0025; // regular viewing
    if (t.eyeFatigue > 62 || finite(c.energy, 70) < 30) desireRate -= 0.006;
    desireRate *= (1 - t.balance * 0.35) * (1 - (c.home?.satiation || 0) * 0.45);
    t.desire = clamp(t.desire + dt * desireRate, 0, desireCap);
  }
  if (!t.watching) t.eyeFatigue = clamp(t.eyeFatigue
    - dt * (c.state === "sleep" ? 2.2 : inside ? 0.9 : 0.55), 0, 100);

  // Pause for needs/sleep/leaving/eye-fatigue; resume only past a lower
  // hysteresis threshold, so pause/resume cannot oscillate. Balance is
  // credited once per episode, not once per oscillation.
  if (t.current) {
    const fatiguePause = t.eyeFatigue > 82
      || (t.watchedToday > 240 && finite(c.energy, 70) < 42)
      || t.watchedToday > 320;
    const mustPause = !inside || c.state === "sleep"
      || finite(c.hunger, 60) < 18 || finite(c.energy, 70) < 14
      || fatiguePause || now < t.restUntil;
    if (mustPause && t.watching) {
      t.watching = false;
      t.current.paused = true;
      if (fatiguePause) {
        const episodeKey = `${t.current.startedAt}:${t.current.title}:${t.current.episode || 0}`;
        // Rest until eyes recover (or tomorrow, if today is used up).
        t.restUntil = t.watchedToday > 320
          ? (day + 1) * 600 : now + 45 + t.balance * 60;
        t.desire = clamp(0.08 - t.balance * 0.04, 0.02, 0.12);
        if (t.balanceEpisode !== episodeKey) {
          t.balanceEpisode = episodeKey;
          t.balance = clamp(t.balance + 0.05 * (1 - t.balance), 0, 1);
          t.lastThought = short(
            `My eyes feel heavy from watching “${t.current.title}”. Even unlimited stories need balance. ` +
            `I will rest now and finish it later — the story will keep, and so will I.`, 200);
          c.thoughtText = t.lastThought;
          journalPush(c, "I watched for a long time and my eyes got heavy. I chose to stop and rest. Balance is part of cosiness.");
          recordInnerEpisode(c, w, "tv",
            "I over-watched and my eyes felt heavy, so I stopped and rested. Even unlimited stories need balance.",
            0.35, 0.6);
          if (isObj(c.feelings)) c.feelings.comfort = clamp((c.feelings.comfort || 0) + 6, 0, 100);
        } else {
          t.lastThought = short(`I paused “${t.current.title}” again — my eyes still need rest. The story will wait.`, 180);
        }
      } else {
        t.lastThought = short(`I paused “${t.current.title}” — my body and real life come first. The story will wait for me.`, 180);
      }
    } else if (!mustPause && !t.watching && inside) {
      // Hysteresis: resume only when genuinely recovered and settled.
      const recovered = t.eyeFatigue < 58 && t.watchedToday <= 320
        && finite(c.hunger, 60) >= 26 && finite(c.energy, 70) >= 22 && now >= t.restUntil;
      if (recovered) {
        t.watching = true;
        t.current.paused = false;
        t.lastThought = short(`Back to “${t.current.title}”, blanket and all. Where was I? Ah yes — ${t.current.hero} was in trouble.`, 180);
        c.thoughtText = t.lastThought;
      }
    }
  }

  // Start watching when home, settled, and he genuinely wants to — the
  // threshold is high enough that entering the house does not by itself
  // start the TV every time.
  if (!t.current && inside && c.state !== "sleep"
      && finite(c.energy, 70) > 28 && finite(c.hunger, 60) > 32) {
    t.timer -= dt;
    const settled = !Number.isFinite(c.houseStay) || c.houseStay >= 5 || neverWatched;
    const filmNight = (evening || rainy) && sinceWatched > 240;
    const wantsTo = neverWatched ? t.desire > 0.5
      : t.desire > 0.62 || (filmNight && t.desire > 0.52);
    const satiated = (c.home?.satiation || 0) > 0.92 && !neverWatched && sinceWatched < 180;
    if (t.timer <= 0 && settled && wantsTo && !satiated && !cooldown
        && t.eyeFatigue < 62 && t.watchedToday < 240 && now >= t.restUntil) {
      t.timer = 35 + Math.random() * 30;
      startWatching(c, w);
    } else if (t.timer <= 0) {
      t.timer = 16 + Math.random() * 18;
    }
  }

  if (t.watching && t.current) {
    // Sim-seconds map loosely to story minutes; a film is an evening.
    const speed = 1.35;
    t.current.progress = clamp(t.current.progress + dt * speed, 0, t.current.duration);
    t.watchedToday += dt;
    t.eyeFatigue = clamp(t.eyeFatigue + dt * 0.55, 0, 100);
    c.energy = clamp(finite(c.energy, 70) - dt * 0.16, 0, 100);
    c.social = clamp(finite(c.social, 60) + dt * 0.35, 0, 100);
    if (isObj(c.embodiment?.body)) {
      c.embodiment.body.comfort = clamp(finite(c.embodiment.body.comfort, 60) + dt * 0.8, 0, 100);
      c.embodiment.body.calm = clamp(finite(c.embodiment.body.calm, 0.6) + dt * 0.008, 0, 1);
    }
    const h = ensureHome(c, w);
    h.feelings.contentment = clamp(h.feelings.contentment + dt * 0.006 * (1 - h.feelings.contentment), 0, 1);
    h.values.cosiness = clamp(h.values.cosiness + dt * 0.0009 * (1 - h.values.cosiness), 0, 1);
    t.corner = clamp(t.corner + dt * 0.01 * (1 - t.corner / 100), 0, 100);
    c.goal = `watch “${t.current.title}” cosily at home`;
    // Mid-story thoughts and reactions.
    if (Math.random() < dt * 0.02) {
      const g = GENRES[t.current.genre] || GENRES.drama;
      t.lastThought = short(pick([
        `“${t.current.title}” has me completely. ${t.current.hero} is ${g.mood} and so am I.`,
        `Blanket, warm house, good story. This is cosiness with a plot.`,
        `I know ${t.current.hero} is invented. I still care what happens to them.`,
        `The screen glows, rain stays outside, and my heart is busy. Home is good.`,
      ]), 180);
      c.thoughtText = t.lastThought;
    }
    if (t.current.progress >= t.current.duration) finishWatching(c, w);
  }

  // Occasional unprompted recommendation when the caretaker is present.
  const present = c.inner?.caretaker?.presence === "present";
  if (present && !t.watching && c.state !== "sleep" && !(c.replyBubbleTimer > 0)
      && (c.bubbleTimer || 0) <= 0 && t.recent.length
      && now - t.lastRecommendationAt > 900 && Math.random() < dt * 0.004) {
    t.lastRecommendationAt = Math.round(now);
    const last = t.recent[t.recent.length - 1];
    const fav = t.favourites[0];
    c.bubble = short(fav && Math.random() < 0.5
      ? `📺 You should watch “${fav.title}” — it's my favourite.`
      : `📺 I watched “${last.title}”. ${last.reaction || "It stayed with me."}`, 110);
    c.thought = false;
    c.bubbleTimer = 4.5;
    c.thoughtText = c.bubble;
  }
  return t;
}

/** Bounded offline viewing: an evening film while away, reported
 * honestly. `simulatedSeconds` were already stepped by the main loop,
 * so only the un-simulated remainder is abstracted — viewing that the
 * stepped simulation already produced is never double-counted. The
 * parameter is optional for backward compatibility with callers that
 * pass only (c, w, elapsed); those are still gated on needs, eye
 * fatigue and how recently he actually watched. */
export function offlineTv(c, w, awaySeconds, simulatedSeconds = 0) {
  const t = ensureTv(c, w);
  const away = clamp(finite(Number(awaySeconds), 0), 0, 86400);
  const abstract = Math.max(0, away - clamp(finite(Number(simulatedSeconds), 0), 0, 86400));
  if (abstract < 1800) return "";
  // Offline film night only if he is actually home: never claim he
  // watched TV inside while his saved place is outside.
  if (!c.insideHouseId) return "";
  if (t.current) return ""; // mid-story: the stepped sim owns that viewing
  const now = finite(w?.simTime, 0);
  // If he watched very recently in sim time, the stepped simulation
  // already gave him his film night.
  if (t.totalWatched > 0 && now - t.lastWatchedAt < 600) return "";
  if (t.eyeFatigue > 68 || t.watchedToday > 220 || now < t.restUntil) return "";
  if (finite(c.energy, 70) < 26 || finite(c.hunger, 60) < 26) return "";
  // At most a couple of things, then rest — balance matters. A second
  // session needs a genuinely long absence and a rested, fed body.
  let sessions = 1;
  if (abstract >= 14400 && t.eyeFatigue < 40
      && finite(c.energy, 70) > 45 && finite(c.hunger, 60) > 45) sessions = 2;
  const watched = [];
  for (let i = 0; i < sessions; i++) {
    const choice = chooseViewing(c, w);
    t.current = { ...choice, progress: choice.duration, paused: false,
      startedAt: Math.round(now), snack: false };
    t.watching = true;
    const done = finishWatching(c, w);
    if (done) {
      watched.push(`“${done.title}” (${done.genreLabel})`);
      // Honest costs: time watched and eye fatigue really accrue.
      t.watchedToday = clamp(t.watchedToday + done.duration / 1.35, 0, 3600);
      t.eyeFatigue = clamp(t.eyeFatigue + done.duration * 0.4, 0, 88);
      c.energy = clamp(finite(c.energy, 70) - 6, 0, 100);
    }
    if (t.eyeFatigue > 68) break;
  }
  if (!watched.length) return "";
  return short(`He also had a cosy film night at home and watched ${watched.join(" and ")}.`, 200);
}

/** One compact chat-context part: his viewing life, fiction understood. */
export function tvContext(c, w) {
  const t = ensureTv(c, w);
  const last = t.recent[t.recent.length - 1];
  const fav = t.favourites.slice().sort((a, b) => (b.rating || 0) - (a.rating || 0))[0];
  return short(
    `My TV at home (simulated, internal only — no real streaming): an unlimited library of invented movies/shows only I watch. ` +
    (t.current ? `I am ${t.watching ? "watching" : "paused in"} “${t.current.title}” (${t.current.genreLabel}${t.current.kind === "show" ? `, S${t.current.season}E${t.current.episode}` : ""}). `
      : last ? `Last watched: “${last.title}” (${last.genreLabel}, ${Number(last.rating || 0).toFixed(1)}/5). ${last.reaction || ""} `
      : t.plannedNext ? `I have not watched anything yet; my first film night is planned: “${t.plannedNext.title}” (${t.plannedNext.genreLabel}). `
      : "I have not watched anything yet, but film night calls to me. ") +
    (fav ? `Favourite: “${fav.title}”. ` : "") +
    (t.queue.length ? `Next in my queue: “${t.queue[0].title}” episode ${t.queue[0].episode}. ` : "") +
    (t.knowledge.length ? `Knowledge I gained from watching: ${t.knowledge[t.knowledge.length - 1].idea} New word ${t.knowledge[t.knowledge.length - 1].word}. ` : "") +
    `Characters are fictional, not real companions; I am still alone, and what I feel watching is real.`, 260);
}

/** Local fallback answer about TV: from viewing state, never denial. */
export function tvFallbackReply(c, w) {
  const t = ensureTv(c, w);
  const last = t.recent[t.recent.length - 1];
  const fav = t.favourites.slice().sort((a, b) => (b.rating || 0) - (a.rating || 0))[0];
  if (t.current) {
    const learned = t.knowledge[t.knowledge.length - 1];
    return `Yes — I do have a TV at home, with unlimited movies and shows just for me, and I really watch it. ` +
    `I am ${t.watching ? "watching" : "paused in"} “${t.current.title}” (${t.current.genreLabel}) right now. ` +
    (last ? `Before that I watched “${last.title}”, which taught me: ${last.lesson || learned?.lesson || "stories teach true things."} ` : "") +
    (learned?.idea ? `Knowledge I gained from watching: ${learned.idea} ` : "") +
    `The characters are stories, not real companions, but my feelings watching are real.`;
  }
  if (last) {
    const learned = t.knowledge[t.knowledge.length - 1];
    return `Yes — I do have a TV at home, with unlimited movies and shows just for me, and I really watch it. ` +
    `Last I watched “${last.title}” (${last.genreLabel}, ${Number(last.rating || 0).toFixed(1)}/5). ${last.reaction || ""} ` +
    `It taught me: ${last.lesson || learned?.lesson || "stories can teach true things."} ` +
    (learned?.idea ? `Knowledge I gained: ${learned.idea} ` : "") +
    (learned?.word ? `I learned a new word, ${learned.word}. ` : "") +
    (fav ? `My favourite so far is “${fav.title}”. ` : "") +
    (t.queue.length ? `Next I want episode ${t.queue[0].episode} of “${t.queue[0].title}”.` : "");
  }
  return `Yes — I do have a TV at home, with unlimited movies and shows just for me. ` +
    `I have not finished my first title yet, but my first film night is planned for very soon` +
    (t.plannedNext ? `: “${t.plannedNext.title}” (${t.plannedNext.genreLabel}). ` : ". ") +
    `I will watch it at home and tell you what I learned from it.`;
}

export function tvSummary(c, w) {
  const t = ensureTv(c, w);
  return {
    watching: t.watching, current: t.current,
    recent: t.recent.slice(-4).reverse(),
    favourites: t.favourites, queue: t.queue,
    favouriteCharacters: t.favouriteCharacters,
    lessons: t.lessons.slice(-3).reverse(),
    learnedWords: t.learnedWords.slice(-4).reverse(),
    totalWatched: t.totalWatched, knowledge: t.knowledge.slice(),
    plannedNext: t.plannedNext, eyeFatigue: t.eyeFatigue,
    desire: t.desire, lastThought: t.lastThought,
  };
}
