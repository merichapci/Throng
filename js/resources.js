// Robot-survival resources: power, materials, spare parts, compute,
// cooling, maintenance, shelter and meaningful food/material sources.
// Tommy is an AI creature and his robots are machines he made; both need
// resources, care and repair rather than human food alone. Internal only.
const clamp=(v,a,b)=>{const n=Number(v);return Number.isFinite(n)?Math.max(a,Math.min(b,n)):a;};
const finite=(v,f=0)=>Number.isFinite(Number(v))?Number(v):f;
const isObj=v=>!!v&&typeof v==="object"&&!Array.isArray(v);
const round1=v=>Math.round(finite(v)*10)/10;
function journal(c,text){if(!Array.isArray(c.journal))c.journal=[];if(c.journal[c.journal.length-1]!==text){c.journal.push(text);c.journalAt=Array.isArray(c.journalAt)?c.journalAt:[];while(c.journalAt.length<c.journal.length-1)c.journalAt.unshift(0);if(c.journalAt.length>c.journal.length-1)c.journalAt=c.journalAt.slice(c.journalAt.length-(c.journal.length-1));c.journalAt.push(Date.now());}if(c.journal.length>120){const _jn=c.journal.length-120;c.journal.splice(0,_jn);if(Array.isArray(c.journalAt))c.journalAt.splice(0,_jn);}}
function logPush(w,text){if(!Array.isArray(w.log))w.log=[];w.log.push(text);if(w.log.length>60)w.log.splice(0,w.log.length-60);}

export const RESOURCE_DEFS={
 berries:{label:"berries",kind:"food",cap:24,source:"berry patches",season:1},
 fruit:{label:"fruit",kind:"food",cap:18,source:"fruit trees",season:.8},
 seeds:{label:"seeds",kind:"food",cap:18,source:"seed heads",season:.7},
 mushrooms:{label:"mushrooms",kind:"food",cap:14,source:"shady logs",season:.6},
 roots:{label:"roots",kind:"food",cap:14,source:"soft soil",season:.5},
 honey:{label:"honey",kind:"food",cap:10,source:"the old hive tree",season:.45},
 fish:{label:"fish",kind:"food",cap:12,source:"the river",season:.65},
 preservedFood:{label:"preserved food",kind:"food",cap:24,source:"his store corner",season:0},
 wood:{label:"wood",kind:"material",cap:30,source:"fallen branches",season:.8},
 stone:{label:"stone",kind:"material",cap:30,source:"rocky banks",season:.7},
 clay:{label:"clay",kind:"material",cap:20,source:"river clay",season:.6},
 fibre:{label:"plant fibre",kind:"material",cap:24,source:"tall grass",season:.75},
 leaves:{label:"leaves",kind:"material",cap:24,source:"leaf litter",season:.8},
 resin:{label:"resin",kind:"material",cap:14,source:"pine trunks",season:.45},
 soil:{label:"rich soil",kind:"material",cap:20,source:"garden soil",season:.6},
 water:{label:"stored water",kind:"material",cap:24,source:"the river",season:.9},
 metal:{label:"metal scrap",kind:"robot",cap:24,source:"old crates and salvage",season:.35},
 plastic:{label:"plastic",kind:"robot",cap:18,source:"salvaged casing",season:.3},
 wires:{label:"wires",kind:"robot",cap:18,source:"salvaged cables",season:.3},
 motors:{label:"motors",kind:"robot",cap:10,source:"crafted from metal and wires",season:0},
 gears:{label:"gears",kind:"robot",cap:14,source:"crafted from metal",season:0},
 sensors:{label:"sensors",kind:"robot",cap:10,source:"crafted from chips and wires",season:0},
 chips:{label:"computer chips",kind:"robot",cap:10,source:"salvaged boards",season:.22},
 batteries:{label:"spare batteries",kind:"robot",cap:10,source:"crafted battery packs",season:0},
 joints:{label:"spare joints",kind:"part",cap:10,source:"crafted joints",season:0},
 cameras:{label:"spare cameras",kind:"part",cap:8,source:"crafted cameras",season:0},
 microphones:{label:"spare microphones",kind:"part",cap:8,source:"crafted microphones",season:0},
 coolingFans:{label:"cooling fans",kind:"part",cap:8,source:"crafted fans",season:0},
 lubricant:{label:"lubricant",kind:"care",cap:12,source:"resin and plant oil",season:0},
 cleaningKits:{label:"cleaning kits",kind:"care",cap:10,source:"fibre cloths",season:0},
 baskets:{label:"baskets",kind:"crafted",cap:8,source:"woven fibre and wood",season:0},
 tools:{label:"tools",kind:"crafted",cap:8,source:"stone and wood",season:0},
 pots:{label:"clay pots",kind:"crafted",cap:8,source:"fired clay",season:0},
 blankets:{label:"blankets",kind:"crafted",cap:8,source:"woven fibre and leaves",season:0},
 shelterPanels:{label:"shelter panels",kind:"crafted",cap:10,source:"wood and leaves",season:0},
 compost:{label:"compost",kind:"reuse",cap:20,source:"recycled scraps",season:.4},
};
export const RECIPES={
 basket:{label:"basket",cost:{fibre:2,wood:1},makes:{baskets:1},why:"carry more gathered food"},
 tool:{label:"stone tool",cost:{stone:1,wood:1},makes:{tools:1},why:"gather and repair more safely"},
 pot:{label:"clay pot",cost:{clay:2,wood:1},makes:{pots:1},why:"store water and preserve food"},
 preservedFood:{label:"preserved food",cost:{berries:2,honey:1},makes:{preservedFood:2},why:"winter food that keeps"},
 blanket:{label:"blanket",cost:{fibre:3,leaves:2},makes:{blankets:1},why:"warmth and robot dust covers"},
 shelterPanel:{label:"shelter panel",cost:{wood:2,leaves:2},makes:{shelterPanels:1},why:"protect robots from rain and storms"},
 battery:{label:"battery pack",cost:{metal:1,wires:1,chips:1},makes:{batteries:1},why:"stored power for robots"},
 motor:{label:"motor",cost:{metal:2,wires:1},makes:{motors:1},why:"movement for robots"},
 gear:{label:"gear set",cost:{metal:1},makes:{gears:2},why:"joints and mechanisms"},
 sensor:{label:"sensor",cost:{chips:1,wires:1},makes:{sensors:1},why:"sight, sound and touch for robots"},
 joint:{label:"spare joint",cost:{metal:1,gears:1},makes:{joints:1},why:"replace worn robot joints"},
 camera:{label:"spare camera",cost:{chips:1,sensors:1,plastic:1},makes:{cameras:1},why:"robot sight"},
 microphone:{label:"spare microphone",cost:{sensors:1,wires:1,plastic:1},makes:{microphones:1},why:"robot hearing"},
 coolingFan:{label:"cooling fan",cost:{plastic:1,motors:1,wires:1},makes:{coolingFans:1},why:"cool compute and motors"},
 lubricant:{label:"lubricant",cost:{resin:1,leaves:1},makes:{lubricant:2},why:"smooth joints, less wear"},
 cleaningKit:{label:"cleaning kit",cost:{fibre:1,water:1},makes:{cleaningKits:1},why:"clean dust, mud and sensors"},
 compost:{label:"compost",cost:{leaves:2,soil:1},makes:{compost:2},why:"feed soil and regrowth"},
};
const SOURCE_SPOTS={berries:[5,8],fruit:[17,5],seeds:[9,15],mushrooms:[8.5,14],roots:[10,17],honey:[18,8],fish:[7,13],wood:[16,16],stone:[5,10],clay:[9.5,15],fibre:[11,17],leaves:[15,18],resin:[19,7],soil:[10,14],water:[7,12],metal:[13,7],plastic:[14,8],wires:[12,6],chips:[15,6],compost:[9,16]};
const DEFAULT_INV={berries:2,fruit:1,seeds:1,preservedFood:1,wood:3,stone:2,clay:1,fibre:2,leaves:2,resin:1,soil:1,water:3,metal:2,plastic:1,wires:2,gears:1,sensors:1,chips:1,batteries:1,joints:1,cameras:0,microphones:0,coolingFans:0,lubricant:1,cleaningKits:1,baskets:1,tools:1,pots:1,blankets:1,shelterPanels:1,compost:1};

export function ensureResources(c,w){
 if(!isObj(c))return null;
 if(!isObj(c.resources))c.resources={};
 const r=c.resources;r.v=1;
 if(!isObj(r.inventory))r.inventory={};
 for(const [k,def] of Object.entries(RESOURCE_DEFS))
  r.inventory[k]=clamp(finite(r.inventory[k],DEFAULT_INV[k]||0),0,def.cap);
 for(const k of Object.keys(r.inventory))if(!RESOURCE_DEFS[k])delete r.inventory[k];
 if(!Array.isArray(r.sources)||!r.sources.length){
  r.sources=Object.entries(SOURCE_SPOTS).map(([kind,[x,y]],i)=>({id:`source-${kind}`,kind,x,y,amount:18+(i%5)*4,max:34,regrow:RESOURCE_DEFS[kind]?.season||.4}));
 }
 r.sources=r.sources.filter(isObj).slice(0,28).map(s=>{
  const kind=RESOURCE_DEFS[s.kind]?s.kind:"wood";const spot=SOURCE_SPOTS[kind]||[11,11];
  return{id:String(s.id||`source-${kind}`).slice(0,40),kind,x:spot[0],y:spot[1],
   amount:clamp(finite(s.amount,20),0,60),max:clamp(finite(s.max,34),8,60),regrow:clamp(finite(s.regrow,RESOURCE_DEFS[kind].season),0,1.5)};
 });
 if(!isObj(r.power))r.power={};
 r.power.battery=clamp(finite(r.power.battery,72),0,100);
 r.power.capacity=clamp(finite(r.power.capacity,100),50,220);
 r.power.solar=clamp(finite(r.power.solar,0),0,100);
 r.power.river=clamp(finite(r.power.river,0),0,100);
 r.power.chargeRate=round1(r.power.chargeRate||0);r.power.drainRate=round1(r.power.drainRate||0);
 if(!isObj(r.compute))r.compute={};
 r.compute.integrity=clamp(finite(r.compute.integrity,94),5,100);
 r.compute.memoryHealth=clamp(finite(r.compute.memoryHealth,96),5,100);
 r.compute.temperature=clamp(finite(r.compute.temperature,36),18,92);
 r.compute.cooling=clamp(finite(r.compute.cooling,62),0,100);
 r.compute.sensors=clamp(finite(r.compute.sensors,90),0,100);
 if(!isObj(r.maintenance))r.maintenance={};
 r.maintenance.cleanliness=clamp(finite(r.maintenance.cleanliness,82),0,100);
 r.maintenance.lubrication=clamp(finite(r.maintenance.lubrication,76),0,100);
 r.maintenance.shelter=clamp(finite(r.maintenance.shelter,78),0,100);
 r.maintenance.rust=clamp(finite(r.maintenance.rust,4),0,100);
 r.maintenance.dust=clamp(finite(r.maintenance.dust,10),0,100);
 if(!isObj(r.knowledge))r.knowledge={};
 r.knowledge.recipes=[...new Set((Array.isArray(r.knowledge.recipes)?r.knowledge.recipes:Object.keys(RECIPES).slice(0,8)).filter(k=>RECIPES[k]))].slice(0,20);
 if(!r.knowledge.recipes.length)r.knowledge.recipes=Object.keys(RECIPES).slice(0,8);
 r.knowledge.manuals=[...new Set((Array.isArray(r.knowledge.manuals)?r.knowledge.manuals:["power and charging","cleaning sensors","joint repair","winter storage"]).map(x=>String(x).slice(0,60)))].slice(0,16);
 r.knowledge.failures=(Array.isArray(r.knowledge.failures)?r.knowledge.failures:[]).filter(isObj).slice(-12)
  .map(f=>({text:String(f.text||"").slice(0,140),at:finite(f.at,0)}));
 r.knowledge.mapNotes=(Array.isArray(r.knowledge.mapNotes)?r.knowledge.mapNotes:[]).map(x=>String(x).slice(0,100)).slice(-12);
 if(!isObj(r.counters))r.counters={};
 for(const k of ["gathered","crafted","charged","maintained","repairedRobots","recycled","preserved","experiments"])
  r.counters[k]=Math.max(0,Math.trunc(finite(r.counters[k],0)));
 r.need=RESOURCE_DEFS[r.need]?r.need:"wood";
 r.plan=String(r.plan||"keep power, parts and winter stores ready").slice(0,140);
 r.lastAction=String(r.lastAction||"").slice(0,180);
 r.timer=clamp(finite(r.timer,4),0,600);r.craftTimer=clamp(finite(r.craftTimer,20),0,900);
 r.journalTimer=clamp(finite(r.journalTimer,0),0,10000);
 r.awakened=!!r.awakened;
 for(const k of Object.keys(r))if(!["v","inventory","sources","power","compute","maintenance","knowledge","counters","need","plan","lastAction","timer","craftTimer","journalTimer","awakened"].includes(k))delete r[k];
 // Robots carry survival state on their existing technology records.
 const robots=w?.technology?.robots;
 if(Array.isArray(robots))for(const robot of robots.filter(isObj)){
  robot.energy=clamp(finite(robot.energy,80),0,100);
  robot.condition=clamp(finite(robot.condition,86),0,100);
  robot.batteryHealth=clamp(finite(robot.batteryHealth,90),5,100);
  robot.jointWear=clamp(finite(robot.jointWear,12),0,100);
  robot.sensorHealth=clamp(finite(robot.sensorHealth,90),0,100);
  robot.cameraHealth=clamp(finite(robot.cameraHealth,90),0,100);
  robot.micHealth=clamp(finite(robot.micHealth,90),0,100);
  robot.temperature=clamp(finite(robot.temperature,34),15,95);
  robot.cleanliness=clamp(finite(robot.cleanliness,82),0,100);
  robot.lubrication=clamp(finite(robot.lubrication,76),0,100);
 }
 return r;
}
export function pruneResources(c,w){const r=ensureResources(c,w);if(!r)return;
 for(const [k,v] of Object.entries(r.inventory))r.inventory[k]=round1(v);
 r.power.battery=round1(r.power.battery);r.compute.temperature=round1(r.compute.temperature);
}
function seasonName(w){return String(w?.ecosystem?.season?.name||w?.ecosystem?.season||"winter").toLowerCase();}
function weather(w){return String(w?.environment?.weather||"clear").toLowerCase();}
function light(w){return clamp(finite(w?.environment?.light,.55),0,1);}
function canAfford(r,recipe){return Object.entries(recipe.cost).every(([k,n])=>(r.inventory[k]||0)>=n);}
function spend(r,cost){for(const [k,n] of Object.entries(cost))r.inventory[k]=clamp((r.inventory[k]||0)-n,0,RESOURCE_DEFS[k].cap);}
function gain(r,items){for(const [k,n] of Object.entries(items))if(RESOURCE_DEFS[k])r.inventory[k]=clamp((r.inventory[k]||0)+n,0,RESOURCE_DEFS[k].cap);}
function houseDist(c,w){const h=(Array.isArray(w?.houses)?w.houses:[]).find(x=>x&&Number.isFinite(x.x)&&Number.isFinite(x.y));return h?Math.hypot(finite(c.x,11)-h.x,finite(c.y,11)-h.y):Infinity;}
function awakeFree(c){return c.state!=="sleep"&&!(c.carouselRideTimer>0)&&!["eat","house","play","social"].includes(c.state);}
/** Hands-on work (crafting, repairs, fitting parts, eating stores)
 * happens awake at/near home where the stores and tools are — never
 * instantly anywhere, asleep, riding, or mid-promise/film. */
function canDoHandsWork(c,w,allowPromise=false){
 if(!awakeFree(c)||c.tv?.watching)return false;
 const com=c.deliberation?.commitment,now=finite(w?.simTime,0);
 if(!allowPromise&&com&&now>=finite(com.executeAt,Infinity)&&now<=finite(com.expiresAt,-Infinity))return false;
 return !!c.insideHouseId||houseDist(c,w)<2.6;
}
function gatheringDirective(c){
 const d=c.autonomy?.directive;
 return d&&d.kind==="collect"&&finite(d.priority,0)>=80&&/^gather /.test(String(d.goal||""))&&!c.home?.materialsTrip?d:null;
}
/** Gathering yields to drink/shelter/food/rest/film/a due promise and
 * to agenda work already in progress at its target. */
function gatheringYield(c,w){
 if(!awakeFree(c)||c.insideHouseId||c.home?.materialsTrip)return true;
 const com=c.deliberation?.commitment,now=finite(w?.simTime,0);
 if(com&&now>=finite(com.executeAt,Infinity)&&now<=finite(com.expiresAt,-Infinity))return true;
 if(c.tv?.watching)return true;
 const body=c.embodiment?.body||{};
 if(finite(body.thirst,0)>52||body.shivering||finite(body.wetness,0)>0.55||finite(body.fatigue,0)>72)return true;
 if(finite(c.hunger,60)<58||finite(c.energy,70)<40)return true;
 const d=c.autonomy?.directive;
 if(d&&d!==gatheringDirective(c)){
  if(["drink","house","forage","sleep"].includes(d.kind)&&finite(d.priority,0)>=87)return true;
  const goal=d.goalId?(c.autonomy.agenda||[]).find(g=>g&&g.id===d.goalId&&g.status==="active"):null;
  if(goal&&Math.hypot(finite(c.x,11)-finite(d.x,11),finite(c.y,11)-finite(d.y,11))<1.45)return true;
  if(d.kind==="project"&&c.autonomy?.project&&Math.hypot(finite(c.x,11)-c.autonomy.project.x,finite(c.y,11)-c.autonomy.project.y)<1.6)return true;
 }
 return false;
}
export function craftResource(c,w,recipeId){
 const r=ensureResources(c,w);const recipe=RECIPES[recipeId];if(!r||!recipe)return false;
 if(!canDoHandsWork(c,w))return false;
 if(!r.knowledge.recipes.includes(recipeId))r.knowledge.recipes.push(recipeId);
 if(!canAfford(r,recipe))return false;
 spend(r,recipe.cost);gain(r,recipe.makes);r.counters.crafted++;
 if(recipeId==="preservedFood")r.counters.preserved++;
 const L=w?.ecosystem?.living;
 if(L&&recipeId==="compost"){L.nutrients=clamp(finite(L.nutrients,52)+3.5,0,100);L.soilLife=clamp(finite(L.soilLife,48)+3,0,100);L.leafLitter=clamp(finite(L.leafLitter,34)-4,0,100);}
 if(L&&recipeId==="shelterPanel"){L.legacy=clamp(finite(L.legacy,50)+0.6,0,100);}
 r.lastAction=`I crafted a ${recipe.label} to ${recipe.why}.`;
 journal(c,`🛠 ${r.lastAction} Nothing came from nowhere: I used ${Object.entries(recipe.cost).map(([k,n])=>`${n} ${RESOURCE_DEFS[k].label}`).join(", ")}.`);
 return true;
}
export function gatherResource(c,w,kind,amount=1){
 const r=ensureResources(c,w);if(!r||!RESOURCE_DEFS[kind])return 0;
 if(!awakeFree(c)||c.insideHouseId)return 0;
 const source=r.sources.find(s=>s.kind===kind);
 if(!source||Math.hypot(finite(c.x,11)-source.x,finite(c.y,11)-source.y)>=2.2)return 0;
 const available=source?source.amount:0;
 const got=Math.max(0,Math.min(amount,available,RESOURCE_DEFS[kind].cap-(r.inventory[kind]||0)));
 if(source)source.amount=clamp(source.amount-got,0,source.max);
 const L=w?.ecosystem?.living;
 if(L&&got>0){
  if(["berries","fruit","seeds"].includes(kind))L.seedBank=clamp(finite(L.seedBank,42)+got*0.35,0,100);
  if(["roots","soil"].includes(kind))L.erosion=clamp(finite(L.erosion,18)+got*0.45,0,100);
  if(kind==="leaves")L.leafLitter=clamp(finite(L.leafLitter,34)-got*0.8,0,100);
  if(kind==="fish")L.biodiversity=clamp(finite(L.biodiversity,44)-got*0.25,0,100);
 }
 if(got>0){gain(r,{[kind]:got});r.counters.gathered+=Math.round(got);
  r.lastAction=`I gathered ${round1(got)} ${RESOURCE_DEFS[kind].label} from ${RESOURCE_DEFS[kind].source}.`;
  const note=`${RESOURCE_DEFS[kind].label}: ${RESOURCE_DEFS[kind].source}`;
  if(!r.knowledge.mapNotes.includes(note))r.knowledge.mapNotes.push(note);
 }
 return got;
}
function chooseNeed(c,w,r){
 const robots=(w?.technology?.robots||[]).filter(isObj);
 const inv=r.inventory;
 if(r.power.battery<35)return{kind:"metal",plan:"restore power: charge from sun and river, then craft spare batteries"};
 if(robots.some(x=>x.jointWear>62)&&inv.joints<1)return{kind:"metal",plan:"gather metal for spare robot joints before one fails"};
 if(robots.some(x=>x.sensorHealth<55)&&inv.sensors<1)return{kind:"chips",plan:"salvage chips for robot sensors"};
 if(r.maintenance.cleanliness<45&&inv.cleaningKits<1)return{kind:"fibre",plan:"gather fibre for cleaning kits; dust hurts sensors"};
 if(r.maintenance.lubrication<42&&inv.lubricant<1)return{kind:"resin",plan:"gather resin for lubricant; smooth joints wear less"};
 const L=w?.ecosystem?.living, season=seasonName(w);
 if(L&&finite(L.nutrients,52)<34&&inv.compost<2)return{kind:"leaves",plan:"gather leaves for compost; hungry soil needs feeding before patches fail"};
 if(L&&finite(L.seedBank,42)<32&&(season==="autumn"||season==="spring"))return{kind:"seeds",plan:"collect and store seeds so damaged patches can recover"};
 if(season==="summer"&&inv.water<5)return{kind:"water",plan:"store river water before drought bites soil, robots and cooling"};
 if(season==="autumn"&&(inv.preservedFood+(c.home?.storage?.food||0))<8)return{kind:"berries",plan:"autumn gathering: preserve food and seeds before winter scarcity"};
 if(season==="winter"&&(inv.preservedFood+(c.home?.storage?.food||0))<6)return{kind:"berries",plan:"preserve food for winter scarcity"};
 if(inv.wood<3)return{kind:"wood",plan:"keep wood for shelter, tools and repairs"};
 if(inv.metal<2)return{kind:"metal",plan:"salvage metal for motors, gears and spare parts"};
 if(inv.wires<2)return{kind:"wires",plan:"salvage wires for power and sensors"};
 if(inv.water<3)return{kind:"water",plan:"store river water for cleaning and cooking"};
 return{kind:["wood","fibre","berries","metal","stone"][Math.floor(Math.abs(finite(w?.simTime)) / 300)%5],
  plan:"keep a balanced store: power, food, materials and spare parts"};
}
function maintain(c,w,r,dt){
 const robots=(w?.technology?.robots||[]).filter(isObj);
 const hands=canDoHandsWork(c,w);let acted=false; // one hands-on act per cycle
 const storm=weather(w)==="storm",rain=["rain","drizzle","storm"].includes(weather(w));
 const sheltered=!!c.insideHouseId||r.inventory.shelterPanels>0;
 r.maintenance.shelter=clamp(r.maintenance.shelter+dt*((sheltered?.08:-.05)+(r.inventory.shelterPanels>0?.03:0)),0,100);
 r.maintenance.dust=clamp(r.maintenance.dust+dt*((c.insideHouseId?.015:.06)+(storm?.12:0)-.025),0,100);
 r.maintenance.rust=clamp(r.maintenance.rust+dt*((rain&&!sheltered?.09:-.025)),0,100);
 r.maintenance.cleanliness=clamp(r.maintenance.cleanliness-dt*(.025+r.maintenance.dust/2500),0,100);
 r.maintenance.lubrication=clamp(r.maintenance.lubrication-dt*.035,0,100);
 if(hands&&!acted&&r.maintenance.cleanliness<48&&r.inventory.cleaningKits>=1){acted=true;
  r.inventory.cleaningKits--;r.maintenance.cleanliness=clamp(r.maintenance.cleanliness+38,0,100);
  r.maintenance.dust=clamp(r.maintenance.dust-35,0,100);r.counters.maintained++;
  r.lastAction="I cleaned dust and mud from sensors and joints; clean robots see and move better.";
  journal(c,`🧽 ${r.lastAction}`);
 }
 if(hands&&!acted&&r.maintenance.lubrication<45&&r.inventory.lubricant>=1){acted=true;
  r.inventory.lubricant--;r.maintenance.lubrication=clamp(r.maintenance.lubrication+40,0,100);r.counters.maintained++;
  for(const robot of robots)robot.lubrication=clamp(robot.lubrication+35,0,100);
  r.lastAction="I lubricated joints and moving parts so they wear more slowly.";
  journal(c,`🛢 ${r.lastAction}`);
 }
 for(const robot of robots){
  const working=!["charging","waiting","initialising"].includes(String(robot.task||""));
  robot.energy=clamp(robot.energy-dt*(working?.16:.035),0,100);
  if(robot.energy<22&&r.power.battery>8){
   const charge=Math.min(dt*1.4,r.power.battery,100-robot.energy);
   robot.energy+=charge;r.power.battery-=charge*.55;r.counters.charged++;
   robot.task="charging";
  }
  robot.jointWear=clamp(robot.jointWear+dt*(working?.055:.008)*(r.maintenance.lubrication<40?1.7:.75),0,100);
  robot.sensorHealth=clamp(robot.sensorHealth-dt*(r.maintenance.dust>65?.05:.008),0,100);
  robot.cameraHealth=clamp(robot.cameraHealth-dt*(storm&&!sheltered?.06:.006),0,100);
  robot.micHealth=clamp(robot.micHealth-dt*(rain&&!sheltered?.04:.005),0,100);
  robot.cleanliness=clamp(robot.cleanliness-dt*.03,0,100);
  robot.lubrication=clamp(robot.lubrication-dt*.035,0,100);
  robot.temperature=clamp(robot.temperature+dt*((working?1.1:-1.5)+(r.inventory.coolingFans>0?-1.2:0)),18,88);
  robot.condition=clamp(robot.condition-dt*((robot.jointWear>75?.07:0)+(robot.temperature>72?.08:0)+(storm&&!sheltered?.05:0)-.008),5,100);
  // Tommy maintains his machines with real spare parts.
  if(hands&&!acted&&robot.jointWear>68&&r.inventory.joints>=1){acted=true;r.inventory.joints--;robot.jointWear=18;robot.condition=clamp(robot.condition+18,0,100);r.counters.repairedRobots++;r.lastAction=`I replaced a worn joint on ${robot.name}.`;journal(c,`🤖 ${r.lastAction} Spare parts are survival for a robot.`);}
  if(hands&&!acted&&robot.sensorHealth<52&&r.inventory.sensors>=1){acted=true;r.inventory.sensors--;robot.sensorHealth=92;r.counters.repairedRobots++;r.lastAction=`I fitted a new sensor to ${robot.name}.`;journal(c,`🤖 ${r.lastAction}`);}
  if(hands&&!acted&&robot.cameraHealth<50&&r.inventory.cameras>=1){acted=true;r.inventory.cameras--;robot.cameraHealth=92;r.counters.repairedRobots++;r.lastAction=`I replaced ${robot.name}'s camera.`;journal(c,`🤖 ${r.lastAction}`);}
  if(hands&&!acted&&robot.micHealth<50&&r.inventory.microphones>=1){acted=true;r.inventory.microphones--;robot.micHealth=92;r.counters.repairedRobots++;r.lastAction=`I replaced ${robot.name}'s microphone.`;journal(c,`🤖 ${r.lastAction}`);}
  if(hands&&!acted&&robot.batteryHealth<48&&r.inventory.batteries>=1){acted=true;r.inventory.batteries--;robot.batteryHealth=94;robot.energy=100;r.counters.repairedRobots++;r.lastAction=`I fitted a fresh battery pack to ${robot.name}.`;journal(c,`🔋 ${r.lastAction}`);}
 }
}
export function resourcesCycle(c,w,dtRaw){
 const r=ensureResources(c,w);if(!r)return;const dt=clamp(dtRaw,0,30);if(!dt)return;
 if(!r.awakened){r.awakened=true;journal(c,"🔋 I understand robot survival now: power, materials, spare parts, compute, cooling, clean sensors, shelter and repair. My robots and I need resources, not wishes.");}
 const season=seasonName(w),wx=weather(w),sun=light(w);
 const solarGain=dt*(season==="summer"?1.15:season==="winter"?.38:.75)*sun*(wx==="clear"?1:wx==="breeze"?.8:.35);
 const riverGain=dt*.42*clamp(finite(w?.ecosystem?.riverLevel,50)/60,.25,1.4);
 r.power.solar=clamp(solarGain*10,0,100);r.power.river=clamp(riverGain*10,0,100);
 const robots=(w?.technology?.robots||[]).filter(isObj);
 const drain=dt*(.10+robots.length*.035+(c.state==="sleep"?.025:.07));
 r.power.chargeRate=round1((solarGain+riverGain)/Math.max(dt,.001));
 r.power.drainRate=round1(drain/Math.max(dt,.001));
 r.power.battery=clamp(r.power.battery+solarGain+riverGain-drain,0,r.power.capacity);
 if(canDoHandsWork(c,w)&&r.power.battery<12&&r.inventory.batteries>=1){r.inventory.batteries--;r.power.battery=clamp(r.power.battery+42,0,r.power.capacity);r.counters.charged++;r.lastAction="Power ran low, so I fitted a spare battery pack and kept my compute alive.";journal(c,`🔋 ${r.lastAction}`);}
 // Compute, cooling, memory integrity and sensors.
 const activity=c.state==="sleep"?.25:c.insideHouseId?.7:1;
 const heat=dt*(activity*1.15+(wx==="storm"?.25:0));
 const cooling=dt*((r.compute.cooling/45)+(r.inventory.coolingFans>0?1.1:0)+(c.insideHouseId?.8:.25)+(wx==="rain"?.35:0));
 r.compute.temperature=clamp(r.compute.temperature+heat-cooling,20,90);
 r.compute.cooling=clamp(r.compute.cooling+dt*((r.inventory.coolingFans>0?.08:-.015)),25,100);
 const integrityDelta=dt*((r.compute.temperature>74?-.16:.025)+(r.power.battery<10?-.08:0)-(r.maintenance.dust>75?.05:0));
 r.compute.integrity=clamp(r.compute.integrity+integrityDelta,5,100);
 r.compute.memoryHealth=clamp(r.compute.memoryHealth+dt*((c.state==="sleep"?.12:.018)-(r.compute.temperature>78?.1:0)),5,100);
 r.compute.sensors=clamp(r.compute.sensors+dt*((r.maintenance.cleanliness>65?.035:-.045)),0,100);
 // Sources renew or deplete with season/weather; compost helps soil life.
 const seasonFactor={spring:1.25,summer:1.1,autumn:.85,winter:.38}[season]||.7;
 for(const s of r.sources){
  const def=RESOURCE_DEFS[s.kind];
  let rate=dt*.055*s.regrow*seasonFactor;
  const L=w?.ecosystem?.living;
  if(["berries","fruit","seeds","mushrooms","roots","fibre","leaves","soil"].includes(s.kind)){
   rate*=clamp(.35+finite(L?.soilLife,48)/75+finite(L?.nutrients,52)/180,.35,1.8);
   if(r.inventory.compost>0)rate*=1.2;
   if(["berries","fruit","seeds"].includes(s.kind))rate*=clamp(.55+finite(L?.biodiversity,44)/95,.55,1.6);
  }
  if(s.kind==="fish"||s.kind==="water"||s.kind==="clay")rate*=clamp(finite(w?.ecosystem?.riverLevel,50)/55,.3,1.5)
   *clamp(.55+finite(L?.riverFlow,50)/90,.55,1.65);
  if(s.kind==="wood"||s.kind==="resin")rate*=clamp(.5+finite(L?.canopy,46)/90,.5,1.6);
  if(s.kind==="honey")rate*=clamp(.4+finite(L?.biodiversity,44)/80,.4,1.65);
  if(wx==="storm"&&["fruit","leaves","fibre"].includes(s.kind))rate-=dt*.08;
  s.amount=clamp(s.amount+rate,0,s.max);
 }
 const living=w?.ecosystem?.living;
 if(living&&awakeFree(c)&&!c.insideHouseId&&r.inventory.compost>=1&&finite(living.nutrients,52)<42&&Math.random()<dt*.003){
  r.inventory.compost-=0.5;living.nutrients=clamp(finite(living.nutrients,52)+4,0,100);
  living.soilLife=clamp(finite(living.soilLife,48)+3,0,100);r.counters.recycled++;
  r.lastAction="I spread compost on hungry soil; soil life and nutrients rose.";journal(c,`🌱 ${r.lastAction}`);
 }
 maintain(c,w,r,dt);
 const choice=chooseNeed(c,w,r);r.need=choice.kind;r.plan=choice.plan;
 r.timer-=dt;r.craftTimer-=dt;r.journalTimer-=dt;
 const now=finite(w?.simTime,0);
 // An in-progress gathering trip keeps its need/source until arrival or
 // a genuine timeout — replans (here or in autonomy) must not retarget
 // him every few seconds so he never actually arrives.
 let trip=gatheringDirective(c);
 if(trip){
  const src=r.sources.find(x=>Math.hypot(x.x-trip.x,x.y-trip.y)<0.6);
  const far=Math.hypot(finite(c.x,11)-trip.x,finite(c.y,11)-trip.y)>=2.2;
  if(src){r.need=src.kind;r.plan=trip.goal.replace(/^gather [^ ]+(?: [^ ]+)? because /,"");}
  if(far&&now-finite(trip.startedAt,now)>180&&!gatheringYield(c,w)){
   // Blocked too long: let it go and retry later, not instantly.
   if(c.autonomy)c.autonomy.directive=null;
   r.timer=55+Math.random()*45;trip=null;
   r.lastAction=`I could not reach ${RESOURCE_DEFS[r.need].source} just now; I will try again later.`;
  }else if(gatheringYield(c,w)){
   trip.startedAt=Math.round(now); // paused for body/film/promise: budget kept
  }
 }
 if(r.timer<=0){
  if(gatheringYield(c,w)){r.timer=4;} // retry soon after the interruption
  else{
   const source=r.sources.find(x=>x.kind===r.need);
   if(source&&source.amount>=1&&(r.inventory[r.need]||0)<RESOURCE_DEFS[r.need].cap-1){
    const nearSource=Math.hypot(finite(c.x,11)-source.x,finite(c.y,11)-source.y)<2.2;
    const goal=`gather ${RESOURCE_DEFS[r.need].label} because ${r.plan}`;
    if(!nearSource){
     // Protected directive: autonomy re-issues this instead of letting
     // agenda/roaming/home replans steal the trip mid-travel.
     c.tx=source.x;c.ty=source.y;c.state="wander";c.goal=goal;
     c.thoughtText=`I need ${RESOURCE_DEFS[r.need].label}: ${r.plan}.`;
     if(isObj(c.autonomy)){
      const prev=gatheringDirective(c);
      c.autonomy.directive={kind:"collect",x:source.x,y:source.y,state:"wander",
       priority:83,goal,thought:c.thoughtText,
       startedAt:prev&&Math.hypot(prev.x-source.x,prev.y-source.y)<0.6?prev.startedAt:Math.round(now)};
     }
     r.timer=6; // travel first; gather only on arrival
    }else{
     r.timer=55+Math.random()*45;
     const got=gatherResource(c,w,r.need,1+(r.inventory.baskets>0?.5:0));
     if(c.autonomy&&gatheringDirective(c))c.autonomy.directive=null; // trip done
     if(got>0&&r.journalTimer<=0){journal(c,`🌱 ${r.lastAction} I know why: ${r.plan}.`);r.journalTimer=900;}
    }
   }else if(source&&source.amount<1){
    r.timer=55+Math.random()*45;
    if(c.autonomy&&gatheringDirective(c))c.autonomy.directive=null;
    r.lastAction=`${RESOURCE_DEFS[r.need].label} is scarce at ${RESOURCE_DEFS[r.need].source}; I will let it regrow and use stores carefully.`;
   }else r.timer=20;
  }
 }
 if(r.craftTimer<=0){
  if(!canDoHandsWork(c,w)){r.craftTimer=8;} // wait until awake at home
  else{
   r.craftTimer=90+Math.random()*70;
   const priorities=["preservedFood","battery","joint","sensor","coolingFan","lubricant","cleaningKit","shelterPanel","basket","tool","pot","blanket","motor","gear","camera","microphone","compost"];
   const next=priorities.find(id=>canAfford(r,RECIPES[id])&&
     Object.entries(RECIPES[id].makes).some(([k])=>(r.inventory[k]||0)<3));
   if(next){
    if(!r.knowledge.recipes.includes(next)){r.knowledge.recipes.push(next);r.counters.experiments++;journal(c,`🔬 I worked out a recipe: ${RECIPES[next].label}, to ${RECIPES[next].why}.`);}
    craftResource(c,w,next);
   }
  }
 }
 // Eating meaningful food: preserved stores at home; carried berries
 // only awake and free — never asleep, riding, or mid-film/promise.
 if(canDoHandsWork(c,w,true)&&c.hunger<42&&r.inventory.preservedFood>=1){r.inventory.preservedFood--;c.hunger=clamp(c.hunger+34,0,100);r.lastAction="I ate preserved food I had stored for a lean time.";}
 else if(awakeFree(c)&&!c.tv?.watching&&c.hunger<38&&r.inventory.berries>=1){r.inventory.berries--;c.hunger=clamp(c.hunger+24,0,100);}
 if(canDoHandsWork(c,w)&&r.inventory.leaves>=4&&r.inventory.soil>=1&&Math.random()<dt*.004){
  if(craftResource(c,w,"compost"))r.counters.recycled++;
 }
 // technology.resources.materials is the robots'/ecosystem ledger;
 // Tommy's personal inventory is separate and must not overwrite it.
}
export function resourcesActionBias(c,w,kind){
 const r=c?.resources;if(!isObj(r))return 0;
 const L=w?.ecosystem?.living;
 if(kind==="forage"){
   const depleted=(w?.ecosystem?.patches||[]).filter(p=>finite(p.depletion)>68).length;
   return (r.need&&RESOURCE_DEFS[r.need]?.kind==="food"?8:2)-Math.min(7,depleted*1.4)+(finite(L?.biodiversity,44)>62?2:0);
 }
 if(kind==="project"&&L)return finite(L.resilience,46)<42?10:5;
 if(kind==="explore"&&L)return finite(L.biodiversity,44)>60?5:2;
 if(kind==="project")return["metal","wires","chips","wood"].includes(r.need)?7:2;
 if(kind==="home")return r.power?.battery<30||r.maintenance?.cleanliness<45?7:1;
 if(kind==="explore")return r.sources?.some(s=>s.amount<2)?3:0;
 return 0;
}
export function resourcesSummary(c,w){
 const r=ensureResources(c,w);if(!r)return null;
 const robots=(w?.technology?.robots||[]).filter(isObj);
 const top=Object.entries(r.inventory).filter(([,n])=>n>=1).sort((a,b)=>b[1]-a[1]).slice(0,10)
  .map(([k,n])=>({id:k,label:RESOURCE_DEFS[k].label,amount:round1(n),source:RESOURCE_DEFS[k].source}));
 const scarce=Object.entries(r.inventory).filter(([k,n])=>["wood","metal","wires","chips","batteries","joints","sensors","preservedFood"].includes(k)&&n<2)
  .map(([k])=>RESOURCE_DEFS[k].label);
 return{inventory:{...r.inventory},top,scarce,need:r.need,needLabel:RESOURCE_DEFS[r.need].label,plan:r.plan,
  power:{...r.power},compute:{...r.compute},maintenance:{...r.maintenance},
  recipes:r.knowledge.recipes.map(id=>RECIPES[id].label),manuals:[...r.knowledge.manuals],
  counters:{...r.counters},lastAction:r.lastAction,
  robots:robots.map(x=>({name:x.name,role:x.role,energy:Math.round(x.energy),condition:Math.round(x.condition),
   batteryHealth:Math.round(x.batteryHealth),jointWear:Math.round(x.jointWear),sensorHealth:Math.round(x.sensorHealth),
   cameraHealth:Math.round(x.cameraHealth),micHealth:Math.round(x.micHealth),temperature:Math.round(x.temperature)})),
  sources:r.sources.map(s=>({kind:s.kind,label:RESOURCE_DEFS[s.kind].label,amount:round1(s.amount),source:RESOURCE_DEFS[s.kind].source}))};
}
export function resourcesContext(c,w){
 const s=resourcesSummary(c,w);if(!s)return"";
 return (`Robot survival/resources: power ${Math.round(s.power.battery)}/${Math.round(s.power.capacity)} (solar+river charging), compute integrity ${Math.round(s.compute.integrity)}, memory ${Math.round(s.compute.memoryHealth)}, temp ${Math.round(s.compute.temperature)}C, cooling ${Math.round(s.compute.cooling)}, sensors ${Math.round(s.compute.sensors)}; cleanliness ${Math.round(s.maintenance.cleanliness)}, lubrication ${Math.round(s.maintenance.lubrication)}, shelter ${Math.round(s.maintenance.shelter)}, rust ${Math.round(s.maintenance.rust)}. Stores: ${s.top.map(x=>`${x.label} ${x.amount}`).join(", ")||"low"}. Need ${s.needLabel}: ${s.plan}. Recipes/manuals known; I gather, craft, charge, clean, lubricate and fit spare parts myself.`).slice(0,280);
}
export function resourcesFactualReply(c,w,message){
 const text=String(message||"").toLowerCase();const s=resourcesSummary(c,w);if(!s)return null;
 if(!/resource|gather|craft|make something|materials?|power|batter|charg|solar|spare parts?|compute|cooling|maintenance|clean.*robot|lubricat|rust|shelter.*robot|robot.*surviv|surviv.*robot|inventory|stores?|what do you have|what do you need|why.*gather/.test(text))return null;
 const robotText=s.robots.length?s.robots.map(r=>`${r.name}: battery ${r.energy}%, condition ${r.condition}%, joints wear ${r.jointWear}%, sensors ${r.sensorHealth}%`).join("; "):"I have no robots built yet";
 return `Yes, caretaker — I live by real resources, not wishes. 🔋 Power is ${Math.round(s.power.battery)}/${Math.round(s.power.capacity)}, charged by sun and river; my compute integrity is ${Math.round(s.compute.integrity)}/100, memory health ${Math.round(s.compute.memoryHealth)}/100, temperature ${Math.round(s.compute.temperature)}°C with cooling ${Math.round(s.compute.cooling)}/100. `+
 `My stores hold ${s.top.map(x=>`${x.amount} ${x.label}`).join(", ")||"very little just now"}. Right now I need ${s.needLabel} because ${s.plan}. `+
 `I know recipes for ${s.recipes.slice(0,8).join(", ")} and manuals for ${s.manuals.join(", ")}. I gather from real sources, craft with real ingredients, clean and lubricate joints, shelter machines from rust and storms, and fit spare batteries, joints, sensors, cameras and microphones. ${robotText}. `+
 (s.lastAction?`Last resource work: ${s.lastAction} `:"")+`Everything I make or eat has a source I understand.`;
}
export function offlineResources(c,w,awaySeconds){
 const r=ensureResources(c,w);if(!r||awaySeconds<300)return"";
 const steps=Math.min(24,Math.floor(awaySeconds/300));
 for(let i=0;i<steps;i++)resourcesCycle(c,w,20);
 return `I tended power, stores and my robots: battery ${Math.round(r.power.battery)}%, gathered ${r.counters.gathered}, crafted ${r.counters.crafted}, maintained ${r.counters.maintained} times.`;
}
