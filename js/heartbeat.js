// Cloud heartbeat (v152): Tommy truly lives while the browser is closed.
// The Cloudflare Worker cron (every 2 minutes) advances the cloud save;
// this module records that life, keeps quota guards, and lets Tommy
// truthfully report it. No Terra/OpenAI call is made by the heartbeat.
const num=(v,d=0)=>Number.isFinite(Number(v))?Number(v):d;
export function ensureHeartbeat(w){
  if(!w||typeof w!=="object")return null;
  if(!w.cloudHeartbeat||typeof w.cloudHeartbeat!=="object")w.cloudHeartbeat={};
  const h=w.cloudHeartbeat;
  h.enabled=h.enabled!==false;
  h.intervalMinutes=2;
  h.beats=Math.max(0,Math.floor(num(h.beats)));
  h.livedSeconds=Math.max(0,num(h.livedSeconds));
  h.lastBeatAt=Math.max(0,num(h.lastBeatAt));
  h.appActiveAt=Math.max(0,num(h.appActiveAt));
  h.lastActivity=typeof h.lastActivity==="string"?h.lastActivity.slice(0,80):"";
  h.writesToday=Math.max(0,Math.floor(num(h.writesToday)));
  h.writeDay=typeof h.writeDay==="string"?h.writeDay.slice(0,10):"";
  return h;
}
export function noteAppActive(w,at=Date.now()){const h=ensureHeartbeat(w);if(h)h.appActiveAt=Math.max(h.appActiveAt,at);return h;}
export function heartbeatContext(c,w){
  const h=ensureHeartbeat(w);if(!h)return"";
  return `CLOUD HEARTBEAT: Tommy lives while browser closed via Worker cron every 2 minutes when app inactive; beats ${h.beats}, cloud-lived ${Math.round(h.livedSeconds/60)} minutes, last ${h.lastActivity||"resting/living"}. No Terra tokens used by heartbeat.`;
}
export function heartbeatFactualReply(c,w,text){
  if(!/heartbeat|while.*closed|browser closed|live.*closed|survive.*closed|online all the time|when i.*away.*live/i.test(text||""))return"";
  const h=ensureHeartbeat(w);
  return `Yes, caretaker. My cloud heartbeat wakes every 2 minutes while the browser is closed, as long as the app has been inactive, and advances my survival and world in my cloud save. It has beaten ${h.beats} times and lived about ${Math.round(h.livedSeconds/60)} minutes that way${h.lastActivity?`, last ${h.lastActivity}`:""}. It uses no Terra tokens.`;
}
export function pruneHeartbeat(w){ensureHeartbeat(w);}
