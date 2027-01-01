// Run with Node 24. No network, real secrets, or customer data.
import {DatabaseSync} from 'node:sqlite';
import {timingSafeEqual} from 'node:crypto';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import worker from './worker.mjs';
crypto.subtle.timingSafeEqual=timingSafeEqual;
globalThis.fetch=()=>{throw Error("Unexpected network call")};
const sql=new DatabaseSync(':memory:');
sql.exec(readFileSync(new URL('./schema.sql',import.meta.url),'utf8'));
let fail=false;
const db={
 prepare(query){
   const q=sql.prepare(query);
   return {all:async()=>({results:q.all()}),bind:(...args)=>()=>({meta:q.run(...args)})};
 },
 async batch(ops){
   sql.exec('BEGIN IMMEDIATE');
   try {
     const results=ops.map((op,i)=>{if(fail&&i===2)throw Error('Injected failure');return op()});
     sql.exec('COMMIT');return results;
   }catch(e){sql.exec('ROLLBACK');throw e}
 }
};
const now=Date.now(), stamp=now-3600000, key='X'.repeat(43);
const life={worldId:'test',creatures:[{name:'Tommy',age:5,hunger:50}]};
let legacy={savedAt:stamp,world:life};
const env={TOMMY_MODE:'import',TOMMY_ACCESS_KEY:key,TOMMY_DB:db,TOMMY_MEMORY:{get:async()=>JSON.stringify(legacy)}};
const request=(body,auth=key,method=body?'POST':'GET')=>worker.fetch(new Request('https://example.invalid/?memory=1',{
 method,headers:{Origin:'https://merichapci.github.io',Authorization:'Bearer '+auth},body:body?JSON.stringify(body):undefined}),env);
const get=async()=> (await (await request()).json()).memory;
const save=async(base,savedAt,world=life,extra={})=> (await (await request({action:'save-memory',baseSavedAt:base,savedAt,world,...extra})).json());
assert.equal((await request()).status,503);
assert.equal((await request(null,'','OPTIONS')).status,200);
for(const body of [null,{message:'hi'},{action:'save-memory'}]){
 for(const auth of ['', 'Z'.repeat(43)])assert.equal((await request(body,auth)).status,401);
}
await worker.scheduled({},env);await worker.scheduled({},env);
env.TOMMY_MODE='active';
assert.deepEqual(await get(),legacy);
const contenders=await Promise.all(Array.from({length:12},(_,n)=>save(stamp,now,{...life,n},{force:n%2===0})));
assert.equal(contenders.filter(r=>r.saved).length,1);
assert.equal(contenders.filter(r=>r.reason==='conflict').length,11);
const winner=await get();
assert.equal(winner.world.n,contenders.findIndex(r=>r.saved));
for(const base of [undefined,null,0,stamp])assert.equal((await save(base,now+1,life,{force:true})).reason,'conflict');
assert.equal((await save(now,now)).reason,'conflict');
fail=true;assert.equal((await save(now,now+1)).saved,undefined);fail=false;
assert.deepEqual(await get(),winner);
const large={...life,notes:Array.from({length:80},()=> '🌲'.repeat(5000))};
assert.ok((await save(now,now+2,large)).saved);
assert.deepEqual((await get()).world,large);
const memorial={worldId:'test',creatures:[],memorial:{name:'Tommy'},tombstoneAt:now};
assert.equal((await save(stamp,now+3,memorial)).reason,'conflict');
assert.ok((await save(now+2,now+3,memorial)).saved);
assert.equal((await save(now+3,now+4,life,{force:true})).reason,'tombstone');
assert.ok((await save(now+3,now+5,{...life,revivedAt:now+4})).saved);
assert.equal(sql.prepare('SELECT count(*) n FROM tommy_parts').get().n,1);
env.TOMMY_MODE='import';await assert.rejects(worker.scheduled({},env));
env.TOMMY_MODE='active';assert.equal((await get()).savedAt,now+5);
for(const order of [0,1]){
 sql.exec('DELETE FROM tommy_head; DELETE FROM tommy_parts');
 env.TOMMY_MODE='import';await worker.scheduled({},env);env.TOMMY_MODE='active';
 const beat=()=>worker.scheduled({},env), post=()=>save(stamp,now,{...life,fromTab:true});
 const [out]=await (order?Promise.all([post(),beat()]):Promise.all([beat(),post()]).then(v=>v.reverse()));
 const latest=await get();
 assert.equal(!!latest.world.fromTab,!!out.saved);
 assert.equal(!!latest.world.cloudHeartbeat?.beats,!out.saved);
}
console.log('PASS auth, import, 12 concurrent uploads, stale/forced writes, rollback, Unicode chunks, memorial, revival, heartbeat');
