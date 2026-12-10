'use strict';
let data;
const SLOTS=['Weapon','Hat','Armor','Gloves','Shoes','Necklace','Ring','Belt'], EPS=1e-7, RELEASE='5.12';
// Legacy app-generated IDs encode Date.now() in base 36. Do not invent a date
// for older/manual IDs that do not contain a plausible Unix millisecond stamp.
function savedTime(i){
 if(!i)return null;
 if(typeof i.savedAt==='string' && i.savedAt.trim()){const t=Date.parse(i.savedAt);if(Number.isFinite(t))return t;}
 const m=/^G([a-z0-9]{8,9})-[a-z0-9]{1,5}$/.exec(i.id||'');
 if(!m)return null;const t=parseInt(m[1],36);return t>=1577836800000&&t<4102444800000?t:null;
}
function migrateSaveTime(i){const t=savedTime(i);if(t!==null){if(!i.savedAt||!Number.isFinite(Date.parse(i.savedAt))){i.savedAt=new Date(t).toISOString();i.savedAtSource='id';}}return i;}
// Same database schema/key as v1. Migrate both stored state and imported backups.
function migrateState(state){
 const d=state.data; const before=d.items.length;
 d.items=d.items.filter(i=>!i.demo);
 d.options=d.options.filter(o=>o.name!=='DR');
 for(const h of d.hunters){if(h.extra)delete h.extra.DR;}
 for(const p of d.profiles)delete p.goals.DR;
 let removedRolls=0;for(const i of d.items){const count=i.stats.length;i.stats=i.stats.filter(r=>r.type!=='DR');removedRolls+=count-i.stats.length;migrateSaveTime(i);}
 d.settings.includeDemo=false;
 // v4.1: requested endgame planning assumptions. A zero in a legacy backup
 // was the old default. Change it only once; subsequently entered zeroes persist.
 if(!d.settings.speedDefaultsV41){
  if(!(Number(d.settings.guild)>0))d.settings.guild=5;
  for(const h of d.hunters){
   if(!(Number(h.secret)>0))h.secret=10;
   if(h.cls==='Berserker'&&!(Number(h.fury)>1))h.fury=4;
   if(h.cls!=='Berserker'&&h.fury==null)h.fury=1;
   h.extra=h.extra||{};if(h.extra.ASPD==null)h.extra.ASPD=0;
  }
  d.settings.speedDefaultsV41=true;
 }
 if(d.settings.defaultSecretASPD==null)d.settings.defaultSecretASPD=10;
 initializeRequirements(d);
 if(!d.settings.dynamicRosterV58){
  const owned=new Set(d.items.map(i=>i.owner).filter(Boolean));
  d.hunters=d.hunters.filter(h=>{
   const named=!!String(h.name||'').trim(),saved=owned.has(h.id)||!!h.calibration||!!h.speedCalibration||!!String(h.notes||'').trim();
   if(h.status==='Empty'){if(!named&&!saved)return false;h.status='Planned';return true;}
   return named||saved||!!(h.cls||h.evolution||h.profile||h.skill)||Object.values(h.grades||{}).some(Boolean)||Object.values(h.extra||{}).some(v=>Number(v)!==0);
  });
  d.settings.dynamicRosterV58=true;
 }

 const checks=Object.fromEntries(Object.entries(state.checks||{}).filter(([k,v])=>typeof v==='boolean'&&!k.split('|').includes('DR')));
 return {data:d,checks,removedDemo:before-d.items.length,removedRolls};
}
const clone=x=>JSON.parse(JSON.stringify(x)), n=x=>Number.isFinite(+x)?+x:0, e=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])), f=x=>Number.isFinite(x)?(+x.toFixed(2)).toString():'Unknown', pct=x=>f(x)+'%', name=h=>h?(h.name||h.id)+' · '+(h.evolution||h.cls||'Hunter'):'Unknown hunter';
let cachedData=null, optMap, statCache, effectCache;
function ensureOptions(){if(cachedData!==data){cachedData=data;optMap=new Map(data.options.map(o=>[o.name,o]));statCache=data.options.filter(o=>o.type==='Stat').map(o=>o.name);effectCache=data.options.filter(o=>o.type==='Effect').map(o=>o.name)}}
const statNames=()=>{ensureOptions();return statCache},effectNames=()=>{ensureOptions();return effectCache},option=k=>{ensureOptions();return optMap.get(k)||{ref:15,weight:1,cap:0,surplus:0,elig:{}}};
const active=()=>data.hunters.filter(h=>h.status==='Active'||data.settings.includePlanned&&h.status==='Planned'), validItems=()=>data.items.filter(i=>!i.demo), profile=h=>effectiveProfile(h,data.profiles.find(p=>p.id===h.profile)), actualOwner=id=>data.hunters.find(h=>h.id===id);
function aggregate(item){const v={};for(const r of item?.stats||[])if(r.type&&r.type!=='DR')v[r.type]=(v[r.type]||0)+n(r.roll);return v}
function prefs(h,p){return {preferred:h.preferred||p.preferred,alternative:h.alternative||p.alternative,priority:h.priority||p.priority,slot:h.effectSlot||p.effectSlot,min:h.minProc??p.minProc,avoid:p.avoid}}
function eqMap(items=validItems()){let map={};for(const i of items)if(i.owner){(map[i.owner]??=[]).push(i)}return map}
function configured(h,p=profile(h)){return !!p&&(p.interval>0&&statRule(p,'ASPD').mode!=='Ignore'||Object.entries(p.goals).some(([k,x])=>(n(x)>0&&statRule(p,k).mode!=='Ignore'||statRule(p,k).mode==='Maximize'&&k!=='ASPD'))||p.priority!=='Ignore')&&(p.cls==='Any'||p.cls===h.cls)}
function getBase(h,weapon){
 // No recorded weapon: use only the configured planned weapon family/base.
 // Old measurement-only weapon data must never affect the plan.
 // Actual equipment data takes precedence over an old per-hunter fallback.
 if(weapon&&n(weapon.base)>0)return n(weapon.base);
 if(n(h.base)>0)return n(h.base);
 return h.family==='Custom'||weapon&&!['Ancient','Primal'].includes(weapon.tier)?0:
   n(data.settings.base[h.cls]?.[h.family==='PvP / World Boss'?1:0]);
}
// Quicken and Fury share the denominator in the historical community formula.
function speedDivisors(h,s=data.settings){const fury=h.cls==='Berserker'?Math.max(1,n(h.fury)):1,quicken=Math.max(0,n(s.quicken)*n(h.quicken));return {fury,quicken,without:1+quicken,with:fury+quicken};}
function beforeFuryFactor(h){if(!h)return 4;const d=speedDivisors(h);return d.with/d.without;}
function model(h,items,p=profile(h)){
 const total={...h.extra}, slots=new Set(), duplicates=[], effects={}, ef=p?prefs(h,p):{}, s=data.settings;for(const i of items){if(slots.has(i.slot))duplicates.push(i.slot);slots.add(i.slot);for(const [k,v] of Object.entries(aggregate(i)))total[k]=n(total[k])+v;for(const r of i.effects||[]){if(!r.type)continue;if(ef.slot&&ef.slot!=='Any'&&ef.slot!==i.slot)continue;effects[r.type]=Math.max(effects[r.type]||0,n(r.roll))}}
 const weapon=items.find(i=>i.slot==='Weapon'), base=getBase(h,weapon), speedBonuses=speedBonusesFor(h,s), other=speedBonuses.guild+speedBonuses.global+speedBonuses.innate+speedBonuses.characteristic+speedBonuses.secret+speedBonuses.other, divisors=speedDivisors(h,s), div=divisors.with, rawInterval=base*(1-(n(total.ASPD)+other)/100), interval=base>0?Math.max(n(s.floor),rawInterval/div):null, beforeFury=base>0?Math.max(n(s.floor),rawInterval/divisors.without):null, goals={...(p?.goals||{})};let target=p?.interval>0&&statRule(p,'ASPD').mode!=='Ignore'?Math.max(n(s.floor),n(p.interval)):0;if(target&&base>0)goals.ASPD=Math.max(0,100*(1-target*div/base)-other);else if(!target)goals.ASPD=0;
 if(statRule(p,'Lifesteal').mode!=='Ignore')goals.Lifesteal=Math.max(0,lifestealTarget(p)-permanentBonus(h,'Lifesteal'));
 let missing={},wasted={},score=0;const speedCap=base>0?Math.max(0,100*(1-n(s.floor)*div/base)-other):null;for(const k of statNames()){const o=option(k),g=n(goals[k]),v=n(total[k]),cap=n(o.cap),q=gearPool(k,v),goal=cap>0?Math.min(g,cap):g;wasted[k]=k==='ASPD'&&speedCap!==null?Math.max(0,v-speedCap):Math.max(0,v-q);goals[k]=statRule(p,k).mode==='Ignore'||RACES.includes(k)&&k!==p?.race?0:goal;missing[k]=k==='Lifesteal'?statRule(p,k).mode==='Ignore'?0:Math.max(0,lifestealTarget(p)-finalStat(h,k,total)):Math.max(0,goals[k]-q);if(goal>0)score+=n(o.weight)/Math.max(.001,n(o.ref))*(Math.min(q,goal)+Math.max(0,q-goal)*n(o.surplus));else if(q<0)score+=q*n(s.negative)/Math.max(.001,n(o.ref))}
 let prefRoll=n(effects[ef.preferred]),altRoll=n(effects[ef.alternative]),preferredOk=ef.preferred&&ef.preferred!=='None'&&prefRoll>0&&prefRoll>=n(ef.min),altOk=ef.alternative&&ef.alternative!=='None'&&altRoll>0&&altRoll>=n(ef.min),effectOk=!!(preferredOk||altOk),effectScore=0;const ew=ef.priority==='Required'?n(s.required):ef.priority==='Preferred'?n(s.preferred):ef.priority==='Optional'?n(s.optional):0;if(preferredOk)effectScore=Math.max(effectScore,ew*prefRoll/Math.max(1,n(option(ef.preferred).ref)));if(altOk)effectScore=Math.max(effectScore,ew*n(s.alt)*altRoll/Math.max(1,n(option(ef.alternative).ref)));score+=effectScore;
 const badAggro=!!ef.avoid&&items.some(i=>(i.effects||[]).some(r=>['Stun','Taunt'].includes(r.type)&&n(r.roll)>0)), known=SLOTS.length, unknown=[], empty=SLOTS.filter(k=>!slots.has(k)), speedKnown=!target||base>0;
 const final=Object.fromEntries([...BONUS_STATS.filter(k=>k!=='ASPD'),'DD','Lifesteal','Move speed'].map(k=>[k,finalStat(h,k,total)]));
 const m={total,final,characteristicDamageTaken:characteristicDamageTaken(h),goals,missing,wasted,speedCap,score,interval,target,base,beforeFury,beforeFuryTarget:target?target*div/divisors.without:0,berserker:h.cls==='Berserker',fury:divisors.fury,speedBonuses,gearASPD:n(total.ASPD)-speedBonuses.extra,known,unknown,empty,speedKnown,duplicates,effectOk,effectScore,ef,badAggro,items,complete:!duplicates.length&&(!weapon||weapon.cls===h.cls)};m.rawAttackInterval=base>0?rawInterval/div:null;m.projectedWeapon=!weapon||!(n(weapon.base)>0);return Object.assign(m,objectiveModel(h,p,m));
}
function modelForPlan(h,items,p=profile(h)){
 const m=model(h,items,p);
 if(items.some(i=>i.slot==='Weapon'))return m;
 // A projected weapon must not earn credit for an achieved speed breakpoint.
 // Other targets can still progress while a real weapon is missing.
 const planning={...m,interval:null,goals:{...m.goals,ASPD:0}};
 return Object.assign(m,objectiveModel(h,p,planning),{planningWithoutWeapon:true});
}
function contexts(items=validItems(),hunters=active()){let map=eqMap(items);return hunters.filter(h=>configured(h)).map(h=>({h,p:profile(h),m:model(h,map[h.id]||[])}))}
function compare(item,c,ignoreLock=false){let {h,p,m}=c,old=m.items.find(i=>i.slot===item.slot), result={h,old,before:m,after:m,score:0,objectiveDelta:ZERO(),allowed:false,reason:'',confirmed:false};if(item.slot==='Weapon'&&item.cls!==h.cls)return {...result,reason:'Wrong weapon class'};if(m.duplicates.length)return {...result,reason:'Duplicate equipped slots'};if(old?.locked&&!ignoreLock&&old.id!==item.id)return {...result,reason:'Current item locked'};if(item.locked&&item.owner&&item.owner!==h.id)return {...result,reason:'Item locked'};if(item.owner===h.id&&old?.id===item.id)return {...result,reason:'Already equipped'};
 const after=model(h,[...m.items.filter(i=>i.slot!==item.slot),item],p);result.after=after;result.score=after.score-m.score;result.objectiveDelta=modelDelta(after,m);result.confirmed=m.complete&&after.complete&&after.speedKnown&&m.speedKnown&&(!old||sameBasis(old,item));
 if(after.ef.avoid&&after.badAggro&&!m.badAggro||after.ef.avoid&&(item.effects||[]).some(r=>['Stun','Taunt'].includes(r.type)&&n(r.roll)>0))return {...result,reason:'Stun/Taunt conflicts with Chaos'};
 if(after.ef.priority==='Required'&&!after.effectOk&&m.effectOk)return {...result,reason:'Required '+after.ef.preferred+' effect missing'};
 if(m.items.some(i=>i.slot==='Weapon')&&data.settings.protect&&m.target&&m.interval!==null&&m.interval<=m.target+EPS&&(after.interval===null||after.interval>m.target+EPS))return {...result,reason:'Would break achieved ASPD target'};
 result.allowed=true;result.reason=positive(result.objectiveDelta)?(result.confirmed?'Recorded gear improves':'Estimated improvement; weapon speed or item quality needs verification'):'No modeled improvement';return result}
function sameBasis(a,b){return a.tier===b.tier&&String(a.main||'')===String(b.main||'')&&String(a.virtue||'')===String(b.virtue||'')&&n(a.enhance)===n(b.enhance)&&n(a.sacred)===n(b.sacred)&&n(a.improve)===n(b.improve)&&String(a.unique||'')===String(b.unique||'')&&(!a.unique&&!b.unique)}
function effectMap(i){let m={};for(let r of i.effects||[])if(r.type)m[r.type]=Math.max(m[r.type]||0,n(r.roll));return m}
function dominates(a,b){if(a.id===b.id||a.slot!==b.slot||a.cls!==b.cls||!sameBasis(a,b)||n(a.base)!==n(b.base))return false;let x=aggregate(a),y=aggregate(b),ex=effectMap(a),ey=effectMap(b);if(Object.keys(ex).sort().join('|')!==Object.keys(ey).sort().join('|'))return false;let strict=false;for(let k of new Set([...Object.keys(x),...Object.keys(y)])){if(n(x[k])+EPS<n(y[k]))return false;if(n(x[k])>n(y[k])+EPS)strict=true}for(let k of Object.keys(ey)){if(ex[k]+EPS<ey[k])return false;if(ex[k]>ey[k]+EPS)strict=true}return strict||String(a.id)<String(b.id)}
function spareStatUseful(h,p,k){
 if(!combatStatUseful(p,k))return false;
 // Equipped lifesteal can be replaced; permanent pet/rune contributions cannot
 // be freed by a gear swap. Only the latter remove demand for a spare LS line.
 return k!=='Lifesteal'||permanentBonus(h,k)+gearPool(k,n(h.extra?.[k]))<lifestealTarget(p)-EPS;
}
function idealFor(item,c){let {h,m}=c;if(item.slot==='Weapon'&&item.cls!==h.cls)return false;if(m.ef.avoid&&(item.effects||[]).some(r=>['Stun','Taunt'].includes(r.type)))return false;return (item.stats||[]).some(r=>n(r.roll)>0&&spareStatUseful(h,c.p,r.type)&&(n(m.goals[r.type])>0||r.type!=='ASPD'&&statRule(c.p,r.type).mode==='Maximize'||r.type==='ASPD'&&!m.speedKnown&&n(c.p.interval)>0))||(item.effects||[]).some(r=>n(r.roll)>0&&[m.ef.preferred,m.ef.alternative].includes(r.type)&&m.ef.priority!=='Ignore')}
function evaluate(item,ctx=contexts(),inventory=validItems()){let all=ctx.map(c=>compare(item,c)), positives=all.filter(r=>r.allowed&&positive(r.objectiveDelta)).sort((a,b)=>vcmp(b.objectiveDelta,a.objectiveDelta)), confirmed=positives.filter(r=>r.confirmed), best=positives[0], fit=ctx.filter(c=>idealFor(item,c)), eligible=ctx.filter(c=>item.slot!=='Weapon'||c.h.cls===item.cls), dom=(!item.owner&&!positives.length&&eligible.length&&eligible.every(c=>c.m.complete&&c.m.speedKnown)&&active().every(h=>configured(h))&&!item.effects.length&&!item.unique&&!item.virtue&&!data.settings.includeDemo)?inventory.filter(i=>!i.demo&&!i.locked&&dominates(i,item)):[];let verdict,explanation;
 if(item.owner){verdict='Equipped';explanation='Currently assigned to '+name(actualOwner(item.owner))+'.'}else if(best?.confirmed){verdict='Keep — upgrade';explanation='Improves the recorded build or fills an empty slot within the model.'}else if(positives.length){verdict='Keep — promising';explanation='Could improve a hunter, but weapon speed or comparable item quality needs verification.'}else if(eligible.length&&active().every(h=>configured(h))&&eligible.every(c=>c.m.complete&&c.m.speedKnown)&&dom.length>=eligible.length&&!item.effects.length&&!item.unique&&!item.virtue&&!data.settings.includeDemo){verdict='Dismantle candidate';explanation=dom.length+' comparable items are at least as strong on every recorded stat; no immediate modeled improvement. Check unique properties and future builds before dismantling.'}else if(fit.length){verdict='Keep — reserve';explanation='Useful for a target build; no immediate single-slot improvement. Could work in a coordinated set swap.'}else{verdict='Review';explanation='No modeled improvement. Do not dismantle automatically: profiles, slot pools, special effects or gear may be incomplete.'}
 return {all,positives,confirmed,best,fit,verdict,explanation,dom:dom.length}}
function legalLoadout(before,after,allowSpeedLoss=false){
 if(!after.complete||after.duplicates.length)return false;
 // Never introduce a prohibited proc; existing bad items may remain until replaced.
 if(after.ef.avoid&&after.items.some(i=>!before.items.some(j=>j.id===i.id)&&(i.effects||[]).some(r=>['Stun','Taunt'].includes(r.type)&&n(r.roll)>0)))return false;
 // Missing required effect on a partial build is a warning, not a blocker for other slots.
 // Keep a satisfied required effect. If unavailable, allow compatible temporary gear;
 // the ranked objective and warnings expose the unmet effect.
 if(after.ef.priority==='Required'&&!after.effectOk&&before.effectOk)return false;
 if(!allowSpeedLoss&&speedProtectionLoss(before,after))return false;
 return true;
}
function optItemsValid(i,h){return !i.locked&&(i.slot!=='Weapon'||i.cls===h.cls)}

function speedProtectionLoss(before,after){return !!(!before.planningWithoutWeapon&&data.settings.protect&&before.target&&before.interval!==null&&before.interval<=before.target+EPS&&(after.planningWithoutWeapon||after.interval===null||after.interval>before.target+EPS))}
function canReleaseSpeed(before,topTier){return allocationStage()!=='balanced'&&data.settings.releaseLowerSpeed===true&&before.teamPriority<topTier}
// Required effects, aggro, weapon compatibility and locks are never relaxed. A speed
// breakpoint may be surrendered only if an explicitly enabled transfer improves a higher tier.
function legalTeamPlan(rows,topTier){const delta=rows.reduce((a,r)=>vadd(a,modelDelta(r.after,r.before)),ZERO()), gainTier=objectiveTier(delta);return rows.every(r=>legalLoadout(r.before,r.after,canReleaseSpeed(r.before,topTier)&&positive(delta)&&gainTier>r.before.teamPriority));}
