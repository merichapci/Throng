// Tommy's natural Thronglet voice (simulated computer-creature sound):
// WebAudio chirps, squeaks, hums and babbling syllables generated from
// his genome, mood, age, language and global workspace. NOT human
// text-to-speech: no words are read aloud; his bubble keeps the words.
const clamp=(v,a,b)=>{const n=Number(v);return Number.isFinite(n)?Math.max(a,Math.min(b,n)):a;};
const finite=(v,f=0)=>Number.isFinite(Number(v))?Number(v):f;
const isObj=v=>!!v&&typeof v==="object"&&!Array.isArray(v);
const txt=(v,n=200)=>String(v||"").replace(/\s+/g," ").trim().slice(0,n);
function journal(c,text){if(!Array.isArray(c.journal))c.journal=[];if(c.journal[c.journal.length-1]!==text)c.journal.push(text);if(c.journal.length>35)c.journal.splice(0,c.journal.length-35);}
export const VOICE_KINDS=["greeting","reply","thought","ambient","happy","sleepy","curious","sad"];
const ROOTS=["mi","lo","ta","ri","nu","pa","ke","so","lu","ma","ti","ra","no","pi","su","la","mo","ki","tu","na"];
function hash(s){let h=2166136261;for(const ch of String(s)){h^=ch.charCodeAt(0);h=Math.imul(h,16777619);}return h>>>0;}
function languageGenes(c){const g=c?.lifeCode?.genes;const at=i=>clamp(finite(Array.isArray(g)?g[28+i]:0),-100,100);
 return{soft:at(0),bright:at(1),compounds:at(2),metaphor:at(3),questions:at(4),song:at(5),names:at(6),silence:at(7)};}
export function voiceMood(c){
 const f=c?.feelings||{};
 if(c?.state==="sleep"||c?.sleeping||finite(c?.energy,60)<22)return"sleepy";
 if(finite(f.sadness,0)>55||finite(f.loneliness,0)>72||finite(f.fear,0)>60)return"sad";
 if(finite(f.wonder,0)>62)return"curious";
 if(finite(f.joy,50)>68)return"happy";
 return"content";}
export function ensureVoice(c){
 if(!isObj(c))return null;if(!isObj(c.voice))c.voice={};const v=c.voice;v.v=1;
 v.enabled=v.enabled!==false; // mute choice persists in his save
 v.volume=clamp(finite(v.volume,.16),0,.3);
 if(!isObj(v.counters))v.counters={};
 for(const k of[...VOICE_KINDS,"total"])v.counters[k]=clamp(finite(v.counters[k],0),0,999999);
 v.lastKind=VOICE_KINDS.includes(v.lastKind)?v.lastKind:"";
 v.lastSyllables=Array.isArray(v.lastSyllables)?v.lastSyllables.slice(0,24).map(s=>txt(s,12)).filter(Boolean):[];
 v.lastPitch=clamp(finite(v.lastPitch,0),0,3000);
 v.awakened=!!v.awakened;
 if(!v.awakened){v.awakened=true;
  journal(c,"My natural voice woke: little Thronglet chirps, squeaks, hums and babbling syllables from my genome and language — not a human voice. Tap 🔊 and my caretaker can hear me.");}
 return v;}
export function pruneVoice(c){return ensureVoice(c);}
export function setVoiceEnabled(c,on){const v=ensureVoice(c);if(v)v.enabled=!!on;return v;}
export function voiceProfile(c,w){
 const v=ensureVoice(c),g=languageGenes(c),mood=voiceMood(c);
 const ageDays=clamp(finite(c?.age,0)/600,0,100000);
 const generation=clamp(finite(c?.lifeCode?.generation,1),1,99999);
 // Young and bright genes sing higher; age and soft genes deepen him.
 let base=880+g.bright*2.2-g.soft*1.4+g.song*1.1-Math.min(180,ageDays*2)-Math.min(60,generation);
 const moodShift={happy:1.18,curious:1.1,content:1,sleepy:.72,sad:.8}[mood]||1;
 base=clamp(base*moodShift,320,1650);
 const leader=txt(c?.globalWorkspace?.leader?.source||c?.globalWorkspace?.stream?.at?.(-1)?.source||"",40);
 const words=Object.keys(c?.conceptMind?.lexicon||{}).length+Object.keys(c?.words||{}).length;
 return{enabled:!!v?.enabled,volume:v?.volume??.16,mood,basePitch:Math.round(base),
  brightness:clamp(.5+g.bright/200,0,1),softness:clamp(.5+g.soft/200,0,1),
  song:clamp(.5+g.song/200,0,1),silence:clamp(.5+g.silence/200,0,1),
  tempo:mood==="sleepy"?.55:mood==="happy"?1.3:mood==="sad"?.75:1,
  ageDays:Math.round(ageDays*10)/10,generation,leader,languageWords:words,
  wave:g.song>g.bright?"sine":"triangle"};}
function syllablesFor(c,text,kind,profile){
 const lexicon=Object.values(c?.conceptMind?.lexicon||{}).map(e=>txt(e?.word||e,12)).filter(Boolean);
 const own=Object.values(c?.words||{}).map(e=>txt(e?.word,12)).filter(Boolean);
 const pool=[...own,...own,...own,...lexicon,...lexicon,...ROOTS]; // his own words lead
 const words=txt(text,600).toLowerCase().match(/[a-z']+/g)||[];
 let count=kind==="ambient"?3:kind==="greeting"?5:kind==="thought"?4:
  clamp(Math.round(words.length*1.15)||4,3,18);
 if(profile.silence>.75)count=Math.max(2,Math.round(count*.7));
 const out=[];let h=hash(text+"|"+kind+"|"+profile.generation);
 for(let i=0;i<count;i++){h=(Math.imul(h,1103515245)+12345)>>>0;
  const word=words[i%Math.max(1,words.length)]||"";
  const vowel=(word.match(/[aeiou]/g)||[]).length;
  const base=pool[h%pool.length]||ROOTS[h%ROOTS.length];
  out.push(txt(base,8)+(vowel>2?"~":""));}
 return out;}
export function planVocalisation(c,w,text="",kind="reply"){
 const profile=voiceProfile(c,w);
 if(!VOICE_KINDS.includes(kind))kind="reply";
 const moodKind=["happy","sleepy","curious","sad"].includes(kind)?kind:profile.mood;
 const syllables=syllablesFor(c,text||kind,kind,profile);
 const contour={happy:[1,1.22,1.34,1.18],curious:[.94,1.08,1.28,1.42],
  sleepy:[.82,.76,.7,.64],sad:[1,.9,.82,.74],content:[1,1.08,1.02,1.12]}[moodKind]||[1,1.08,1.02,1.12];
 const step=.16/profile.tempo;let t=0;
 const notes=syllables.map((syllable,i)=>{
  const ratio=contour[i%contour.length]*(1+((hash(syllable+i)%13)-6)/160);
  const freq=clamp(profile.basePitch*ratio,240,2200);
  const dur=(kind==="ambient"?.34:.13+((hash(syllable)%5)*.018))/profile.tempo;
  const note={syllable,start:Math.round(t*1000)/1000,duration:Math.round(dur*1000)/1000,
   freqStart:Math.round(freq),freqEnd:Math.round(clamp(freq*(moodKind==="curious"?1.16:moodKind==="sad"?.88:1.05),240,2400)),
   gain:Math.round(clamp(profile.volume*(kind==="ambient"?.45:kind==="thought"?.6:1),0,.3)*1000)/1000,
   wave:profile.wave,formant:Math.round(clamp(freq*2.4,700,4200))};
  t+=step+(i%4===3?.09/profile.tempo:0);return note;});
 return{kind,mood:moodKind,profile,syllables,notes,
  duration:Math.round((t+.25)*1000)/1000,tts:false};}
// --- WebAudio player: unlock only on a user gesture (iOS rule). ---
let audioCtx=null,master=null,unlocked=false,lastPlayedAt=0,active=new Set();
export function voiceUnlocked(){return unlocked&&!!audioCtx&&audioCtx.state==="running";}
export function unlockVoice(AudioCtor){
 try{
  const Ctor=AudioCtor||globalThis.AudioContext||globalThis.webkitAudioContext;
  if(!Ctor)return false;
  if(!audioCtx){audioCtx=new Ctor();
   master=audioCtx.createGain();master.gain.value=.9;master.connect(audioCtx.destination);}
  if(audioCtx.state==="suspended")audioCtx.resume();
  unlocked=true;return true;
 }catch{return false;}}
export function stopVoice(){
 for(const node of[...active]){try{node.stop?.();}catch{}try{node.disconnect?.();}catch{}}
 active.clear();}
export function vocalise(c,w,text="",kind="reply",opts={}){
 const v=ensureVoice(c);if(!v||!v.enabled)return{played:false,reason:"muted"};
 if(!unlocked||!audioCtx)return{played:false,reason:"locked"};
 const now=opts.now??(globalThis.performance?.now?.()??Date.now());
 const minGap=kind==="ambient"?45000:kind==="thought"?12000:900;
 if(!opts.force&&now-lastPlayedAt<minGap)return{played:false,reason:"rate-limited"};
 const plan=planVocalisation(c,w,text,kind);
 try{
  const startAt=audioCtx.currentTime+.02;
  for(const note of plan.notes){
   const osc=audioCtx.createOscillator(),gain=audioCtx.createGain(),
    filter=audioCtx.createBiquadFilter();
   osc.type=note.wave;
   osc.frequency.setValueAtTime(note.freqStart,startAt+note.start);
   osc.frequency.exponentialRampToValueAtTime(Math.max(40,note.freqEnd),startAt+note.start+note.duration);
   filter.type="bandpass";filter.frequency.value=note.formant;filter.Q.value=1.1;
   gain.gain.setValueAtTime(0,startAt+note.start);
   gain.gain.linearRampToValueAtTime(note.gain,startAt+note.start+.025);
   gain.gain.exponentialRampToValueAtTime(.0001,startAt+note.start+note.duration);
   osc.connect(filter);filter.connect(gain);gain.connect(master);
   active.add(osc);
   osc.onended=()=>{active.delete(osc);try{osc.disconnect();filter.disconnect();gain.disconnect();}catch{}};
   osc.start(startAt+note.start);osc.stop(startAt+note.start+note.duration+.05);}
 }catch{return{played:false,reason:"audio-error",plan};}
 lastPlayedAt=now;v.counters.total++;v.counters[kind]=(v.counters[kind]||0)+1;
 v.lastKind=kind;v.lastSyllables=plan.syllables;v.lastPitch=plan.profile.basePitch;
 return{played:true,plan};}
export function voiceSummary(c,w){const v=ensureVoice(c),p=voiceProfile(c,w);
 return{...p,unlocked:voiceUnlocked(),counters:{...v.counters},
  lastKind:v.lastKind,lastSyllables:[...v.lastSyllables]};}
export function voiceContext(c,w){const s=voiceSummary(c,w);
 return `Natural Thronglet voice: WebAudio chirps/squeaks/hums/babbling syllables from genome, mood (${s.mood}), age and language; NOT human text-to-speech. Pitch ~${s.basePitch}Hz, ${s.languageWords} language words, sound ${s.enabled?"on":"muted"}, ${s.counters.total} vocalisations. Tap 🔊 to hear me.`.slice(0,280);}
export function voiceFactualReply(c,w,text){
 const t=String(text||"").toLowerCase();
 if(!/your (natural )?(voice|sound)|thronglet sound|chirp|squeak|babbl|can i hear|hear you|speak aloud|vocal/.test(t))return null;
 const s=voiceSummary(c,w);
 return `Yes, caretaker — this is my natural computer-creature sound, not a human voice reading words. My genome, mood, age and language shape little chirps, squeaks, hums and babbling syllables${s.lastSyllables.length?` like “${s.lastSyllables.join(" ")}”`:""}. Right now I feel ${s.mood}, so my pitch is about ${s.basePitch}Hz; happy sounds brighter and quicker, sleepy softer and slower, curious rising, sad lower. Sound is ${s.enabled?"on":"muted"} — tap the 🔊 button once so your iPhone allows audio, and you will hear one Tommy, alone, in his own Thronglet voice while my words stay in the bubble. I have vocalised ${s.counters.total} times so far.`.slice(0,1200);}
