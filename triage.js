'use strict';

// Crafting is a short roster-wide screening pass, not an optimizer run.
// Cache recorded loadouts and comparable stock between candidate edits. A save,
// assignment, calibration or settings change increments the app's version.
let craftRosterCache=null;

function craftBasisKey(item){
  return JSON.stringify([item.slot,item.slot==='Weapon'?item.cls:'',item.tier,
    String(item.main||''),String(item.virtue||''),n(item.enhance),n(item.sacred),
    n(item.improve),String(item.unique||''),n(item.base)]);
}

function craftRosterSnapshot(){
  if(craftRosterCache?.data===data&&craftRosterCache.version===version)return craftRosterCache;
  const items=validItems(),hunters=data.hunters.filter(h=>h.status!=='Empty');
  const stats=statNames(),statSet=new Set(stats),pools=new Map();
  const knownStats=item=>(item.stats||[]).every(r=>statSet.has(r.type)&&Number.isFinite(r.roll));
  // Each physical item appears once in a pool, even in a damaged imported list.
  const seen=new Set();
  for(const item of items){
    if(seen.has(item.id))continue;
    seen.add(item.id);
    if(item.locked||item.unique||item.virtue||(item.effects||[]).length||!knownStats(item))continue;
    const key=craftBasisKey(item),totals=aggregate(item);
    const entry={item,values:stats.map(k=>n(totals[k]))};
    if(!pools.has(key))pools.set(key,[]);
    pools.get(key).push(entry);
  }
  // Planned hunters deliberately participate even if the optimizer currently
  // excludes them. That switch controls assignment runs, not what is worth saving.
  craftRosterCache={data,version,items,hunters,contexts:contexts(items,hunters),
    stats,statSet,pools,lastKey:null,lastDecision:null};
  return craftRosterCache;
}

function craftUsefulGain(delta){
  const first=delta.findIndex(x=>Math.abs(x)>EPS);
  // Removing excess with no other gain is not an upgrade worth advertising.
  return first>=0&&delta[first]>0&&first%BAND!==BAND-1;
}

function fastCraftDecision(input){
  const snapshot=craftRosterSnapshot();
  const item={...input,owner:'',locked:false,stats:input.stats||[],effects:input.effects||[]};
  const key=JSON.stringify([item.id,craftBasisKey(item),item.stats,item.effects]);
  if(key===snapshot.lastKey)return snapshot.lastDecision;
  const remember=decision=>{snapshot.lastKey=key;snapshot.lastDecision=decision;return decision;};
  const compatible=h=>item.slot!=='Weapon'||!h.cls||h.cls===item.cls;
  const demand=snapshot.hunters.filter(compatible);
  const eligible=snapshot.contexts.filter(c=>compatible(c.h)&&!!c.h.cls);
  const byPriority=(a,b)=>n(b.p.teamPriority)-n(a.p.teamPriority)||String(a.h.id).localeCompare(String(b.h.id));
  const ordered=[...eligible].sort(byPriority);
  const knownItem=item.stats.every(r=>snapshot.statSet.has(r.type)&&Number.isFinite(r.roll));
  const fullyKnown=knownItem&&demand.length>0&&eligible.length===demand.length&&
    eligible.every(c=>c.m.complete&&c.m.speedKnown);
  const special=item.effects.length>0||!!item.unique||!!item.virtue;
  const comparisons=ordered.map(c=>({...compare(item,c),p:c.p}));
  const upgrades=comparisons.filter(r=>r.allowed&&craftUsefulGain(r.objectiveDelta))
    .sort((a,b)=>n(b.p.teamPriority)-n(a.p.teamPriority)||vcmp(b.objectiveDelta,a.objectiveDelta));
  const fit=ordered.filter(c=>idealFor(item,c));
  let alternatives=0;

  // Only reject redundant stock when there are enough DISTINCT, no-worse copies
  // for the ENTIRE compatible roster. An equipped copy counts once for its owner;
  // it cannot simultaneously cover a second hunter. Locked gear is not free stock,
  // and gear assigned outside this roster cannot cover its demand.
  if(fullyKnown&&!special){
    const ids=new Set(demand.map(h=>h.id)),totals=aggregate(item);
    const values=snapshot.stats.map(k=>n(totals[k]));
    for(const entry of snapshot.pools.get(craftBasisKey(item))||[]){
      const other=entry.item;
      if(other.id===item.id||other.owner&&!ids.has(other.owner))continue;
      if(!entry.values.every((value,j)=>value+EPS>=values[j]))continue;
      if(++alternatives>=demand.length)break;
    }
    if(alternatives>=demand.length)return remember({kind:'dismantle',label:'Dismantle',
      alternatives,demand:demand.length,reason:'roster-covered'});
  }

  if(upgrades.length){
    const best=upgrades[0],confirmed=knownItem&&best.confirmed;
    return remember({kind:'upgrade',label:(best.h.name||best.h.id)+(confirmed?' upgrade':' potential'),
      hunter:best.h.id,alternatives,demand:demand.length,reason:'single-slot-gain'});
  }
  // A useful combination can be a spare even when a one-slot swap loses a target.
  // Full set changes belong to Optimize. Do not discard such combinations merely
  // because the current highest-priority hunter does not need them.
  if(fit.length){
    const h=fit[0].h;
    return remember({kind:'spare',label:(h.name||h.id)+' spare',hunter:h.id,
      alternatives,demand:demand.length,reason:'useful-combination'});
  }
  // "No useful stat" is not enough evidence when a slot is empty or when main
  // attributes, quality, enhancement or weapon base differ. Those properties
  // are not modeled as ordinary percentage stats, so retain them for review.
  const comparableLoadouts=fullyKnown&&eligible.every(c=>{
    const current=c.m.items.find(i=>i.slot===item.slot);
    return current&&craftBasisKey(current)===craftBasisKey(item);
  });
  if(comparableLoadouts&&!special)return remember({kind:'dismantle',label:'Dismantle',
    alternatives,demand:demand.length,reason:'no-roster-use'});
  return remember({kind:'review',label:'Review',alternatives,demand:demand.length,
    reason:special?'unmodeled-property':fullyKnown?'incomparable-loadouts':'incomplete-roster'});
}
