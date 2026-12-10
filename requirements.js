'use strict';
// Preset priorities are adjustable planner decisions. The saved v1 schema remains compatible.
const RACES=['Demon','Primate','Undead','Animal','Boss'];
const BONUS_STATS=['CRIT','EVA','CD','ATK','DEF','HP',...RACES,'ASPD'];
const BONUS_DEFAULTS={secret:{CRIT:10,EVA:10,HP:15,ATK:15,DEF:15},guild:{CRIT:5,HP:15,ATK:15,DEF:15},index:{}};
function initBonuses(d){const b=d.settings.permanentBonuses;d.settings.permanentBonuses=Object.fromEntries(Object.entries(BONUS_DEFAULTS).map(([pool,defaults])=>[pool,Object.fromEntries(BONUS_STATS.filter(k=>k!=='ASPD'||pool==='index').map(k=>[k,Number.isFinite(b?.[pool]?.[k])?b[pool][k]:Number(defaults[k]||0)]))]));}
function sharedBonus(k){const b=data.settings.permanentBonuses||{};return n(b.secret?.[k])+n(b.guild?.[k])+n(b.index?.[k]);}
// CRIT and EVA techniques are trained per hunter. Missing overrides retain the
// existing shared defaults; loading an older backup does not alter its totals.
function techniqueBonus(h,k){if(k==='ASPD')return n(h.secret);return ['CRIT','EVA'].includes(k)&&Number.isFinite(h.techniques?.[k])?h.techniques[k]:n(data.settings.permanentBonuses?.secret?.[k]);}
// Characteristic magnitudes: community Hunter Characteristics table; official guide confirms directions.
// Party morale requires actual party membership and context, not a hunter's build label.
const CHARACTERISTICS={Heroic:{ATK:7,ASPD:7,'Move speed':7},Swift:{ASPD:10},Strong:{ATK:10},'Man of Steel':{incomingDamage:.9},Sharp:{CRIT:3},Nimble:{EVA:3},'Fast Runner':{'Move speed':10},Fragile:{ATK:-10},Dull:{CRIT:-3},Sluggish:{EVA:-3},Slow:{'Move speed':-10},Thickheaded:{ASPD:-10},Charismatic:{party:5},'Strong Leadership':{party:true},'Dead Weight':{party:-5},Ordinary:{},Gambler:{}};
function characteristicBonus(h,k,s=data.settings){const t=h?.characteristic;return k==='ASPD'?n(s.characteristic?.[t]??CHARACTERISTICS[t]?.ASPD):n(CHARACTERISTICS[t]?.[k]);}
function characteristicDamageTaken(h){return CHARACTERISTICS[h?.characteristic]?.incomingDamage??1;}
function characteristicSummary(h){const t=h?.characteristic||'Ordinary',c=CHARACTERISTICS[t]||{},parts=[];for(const k of ['ASPD','ATK','CRIT','EVA','Move speed']){const v=characteristicBonus(h,k);if(v)parts.push((v>0?'+':'')+f(v)+'% '+k);}if(c.incomingDamage)parts.push('−10% damage taken');if(c.party)parts.push(typeof c.party==='number'?(c.party>0?'+':'')+c.party+'% party stats · situational':'Party morale · situational');if(t==='Gambler'||t==='Slight of Hand')parts.push('Enhancement');return parts.join(' · ');}
function migrateCharacteristics(d){
 // Preserve old calibrated totals, which already absorbed Sharp/Nimble.
 // The prior characteristic at measurement was not recorded. For legacy records,
 // use the saved hunter's characteristic as the reference (no numerical drift).
 for(const [t,c] of Object.entries(CHARACTERISTICS)){if(!Number.isFinite(d.settings.characteristic[t]))d.settings.characteristic[t]=n(c.ASPD);}
 for(const h of d.hunters){
  if(h.calibration&&h.calibration.characteristicVersion!==1){
   for(const k of ['CRIT','EVA'])if(Number.isFinite(h.calibration[k]))h.calibration[k]-=characteristicBonus(h,k,d.settings);
   h.calibration.characteristicVersion=1;
  }
  if(Number.isFinite(h.baseCrit)&&!Number.isFinite(h.baseCritCharacteristic))h.baseCritCharacteristic=characteristicBonus(h,'CRIT',d.settings);
 }
}
function hunterBonuses(h,k){const b=data.settings.permanentBonuses||{};return techniqueBonus(h,k)+n(b.guild?.[k])+n(b.index?.[k])+characteristicBonus(h,k);}
function permanentBonus(h,k){
 if(k==='Lifesteal')return hunterBonuses(h,k)+Math.max(0,n(data.settings.petLifesteal));
 if(k==='CRIT'||k==='EVA'){
  if(Number.isFinite(h.calibration?.[k]))return hunterBonuses(h,k)+h.calibration[k];
  // Unmarked legacy totals retain the supplied v5.3 interpretation. A v5.4
  // technique edit stores its effective absolute total and marks it once.
  if(k==='CRIT'&&Number.isFinite(h.baseCrit))return h.baseCrit+(h.baseCritIncludesTechnique===true?0:techniqueBonus(h,k)-n(data.settings.permanentBonuses?.secret?.[k]))+characteristicBonus(h,k)-n(h.baseCritCharacteristic);
 }
 return hunterBonuses(h,k);
}
function gearPool(k,v){const cap=n(option(k).cap);return cap>0?Math.min(cap,v):v;}
function finalStat(h,k,pool){return permanentBonus(h,k)+gearPool(k,n(pool[k]));}
function calibrationResult(h,k,observed,currentItems,legacyItems){if(!['CRIT','EVA'].includes(k)||observed===null||observed===''||!Number.isFinite(Number(observed))||Number(observed)<0||Number(observed)>100)return {error:'Enter an in-game percentage from 0 to 100.'};const items=Array.isArray(currentItems)?currentItems:legacyItems||[],raw=n(h.extra?.[k])+items.reduce((s,i)=>s+n(aggregate(i)[k]),0),effective=gearPool(k,raw),global=hunterBonuses(h,k),residual=Number(observed)-effective-global;if(residual<-EPS)return {error:k+': this total is below the equipped gear, runes and bonuses. Check those values.'};return {value:Math.max(0,residual),effective,global,technique:techniqueBonus(h,k),observed:Number(observed),mode:'equipped'};}
const RULE_MODES=['Required 1','Required 2','Required 3','Required 4','High priority','Maximize','Ignore'];
const BASE_OBJECTIVE_LABELS=['Core rank 1 progress','Rank 1 completion / progress','Core rank 2 progress','Rank 2 completion / progress','Core rank 3 progress','Rank 3 completion / progress','Core rank 4 progress','Rank 4 completion / progress','Shared supporting-stat progress','Combat value','Supporting stat value','Avoid wasted capped and racial stats'];
const STAGES=[{value:'boost',label:'Boost → B30 · Inquisitor carries',hint:'Finish the Inquisitor farming carries before investing shared gear in the Chaos team.'},{value:'prepare',label:'Prepare for Chaos · tank first',hint:'Build the main Chaos Dark Lord first, then Conjurors; retain Boost farmers as a third priority.'},{value:'chaos',label:'Chaos farming · tank + Conjurors',hint:'Prioritize the Chaos tank, then specialized Conjurors. Boost farmers, boss and arena units use lower-priority gear.'},{value:'balanced',label:'Balanced · all hunters',hint:'Use template and hunter weights without strict allocation tiers (legacy distribution).'}];
const TIER_COUNT=5, BAND=BASE_OBJECTIVE_LABELS.length, OD=TIER_COUNT*BAND, ZERO=()=>Array(OD).fill(0), quant=x=>Math.round(Math.max(-1e8,Math.min(1e8,Number.isFinite(x)?x:0))*10000);
const vdiff=(a,b)=>a.map((x,j)=>x-b[j]), vadd=(a,b)=>a.map((x,j)=>x+b[j]);
function vcmp(a,b=ZERO()){for(let j=0;j<OD;j++){const d=(a?.[j]||0)-(b?.[j]||0);if(d)return d>0?1:-1}return 0}
const positive=v=>vcmp(v)>0, sumObjectives=ms=>ms.reduce((s,m)=>vadd(s,m.objective),ZERO());
function allocationStage(d=data){return STAGES.some(s=>s.value===d?.settings?.allocationStage)?d.settings.allocationStage:'boost'}
function allocationLabel(){return STAGES.find(s=>s.value===allocationStage()).label}
function tier(n){return Math.max(1,Math.min(TIER_COUNT,Math.round(Number(n)||1)))}
// Stored strength stays 5 = strongest for backward compatibility. Only the displayed rank is reversed.
function priorityRank(strength){return TIER_COUNT+1-tier(strength)}
function guidePriority(p,h,stage=allocationStage()){
 if(stage==='balanced')return tier(p?.teamPriority||1);
 if(p?.phasePreset&&typeof phasePriority==='function')return phasePriority(h,p);
 const id=String(p?.id||'').toLowerCase(), evo=String(h?.evolution||'').toLowerCase(), isInq=/inquisitor/.test(id+' '+evo), chaosTank=/dark lord.*chaos|oppositer.*chaos/.test(id)||(/dark lord|oppositer/.test(evo)&&String(p?.stage||'').toLowerCase().includes('chaos')&&p?.role==='Tank'), conju=/conjuror|manalord/.test(id+' '+evo)&&(/chaos/.test(id)||/chaos/.test(String(p?.stage||'').toLowerCase())), boss=/boss|dungeon/.test(String(p?.stage||'').toLowerCase()), arena=/pvp|arena/.test(String(p?.stage||'').toLowerCase());
 if(stage==='boost')return isInq&&!arena?5:chaosTank?3:conju?2:arena?1:boss?2:1;
 if(stage==='prepare')return chaosTank?5:conju?4:isInq&&!arena?3:boss?2:1;
 return chaosTank?5:conju?4:boss?2:1;
}
function templatePriority(p,h,stage=allocationStage()){const x=p?.stagePriorities?.[stage];return x==null||x==='auto'?guidePriority(p,h,stage):tier(x)}
function hunterPriority(h,p,stage=allocationStage()){const o=h?.overrides||{},x=o.stagePriorities?.[stage];if(x==='auto')return templatePriority(p,h,stage);if(x!=null)return tier(x);if(o.teamPriority!=null)return tier(o.teamPriority);return templatePriority(p,h,stage)}
function priorityBand(priority){return allocationStage()==='balanced'?0:(TIER_COUNT-tier(priority))*BAND}
function objectiveReason(delta){let j=delta?.findIndex(x=>x!==0)??-1;return j<0?'No modeled change':(allocationStage()==='balanced'?'':'Priority '+(Math.floor(j/BAND)+1)+' · ')+BASE_OBJECTIVE_LABELS[j%BAND]+(delta[j]>0?' improves':' declines')}
function objectiveTier(delta){const j=delta?.findIndex(x=>x!==0)??-1;return j<0||allocationStage()==='balanced'?0:TIER_COUNT-Math.floor(j/BAND)}

// Guide-derived role groups; targets are editable planning goals, not game caps.
// Sasvatara: Chaos tank needs Dodge, DD, EVA, speed and lifesteal; Chaos conjurors
// need damage, not survival. Excision: balanced defensive/damage goals for other roles.
function balancedTemplate(p){
 const id=String(p.id||'').toLowerCase(), g=p.goals||{}, tank=p.role==='Tank', chaosTank=/dark lord.*chaos|oppositer.*chaos/.test(id), chaosDps=/conjuror.*chaos|manalord.*chaos/.test(id), barb=/barbarian|battle commander/.test(id), active=(k)=>n(g[k])>0&&p.rules?.[k]?.mode!=='Ignore';
 if(!(n(p.interval)>0||Object.values(g).some(v=>n(v)>0)))return p;
 p.shortage='Balanced progress';
 const set=(k,mode)=>{if(active(k)||k==='ASPD'&&n(p.interval)>0&&p.rules?.ASPD?.mode!=='Ignore')p.rules[k]={...p.rules[k],mode};};
 if(chaosTank){set('ASPD','Required 2');set('DD','Required 2');set('EVA','Required 2');for(const k of ['DEF','HP','Lifesteal'])set(k,'High priority');p.effectRank=1;}
 else if(tank){set('ASPD',barb?'Required 1':'Required 2');for(const k of ['EVA','DD','DEF','HP'])set(k,'Required 2');for(const k of ['Lifesteal','CRIT','CD','ATK',...RACES])set(k,'High priority');}
 else{set('ASPD','Required 1');set('CRIT','Required 2');set('EVA','Required 2');for(const k of ['CD','ATK',...RACES])set(k,'Maximize');if(chaosDps&&p.preferred==='Demonlord'&&['Preferred','Required'].includes(p.priority)){p.priority='Required';p.effectRank=1;set('ASPD','Required 2');set('CRIT','Required 3');}}
 return p;
}
function initialRules(p){
 const id=p.id.toLowerCase(),tank=/tank|guardian|barbarian|oppositer|high priest|battle commander/.test(id),chaosTank=/dark lord.*chaos|oppositer.*chaos/.test(id);
 const race=RACES.filter(k=>Number(p.goals[k])>0).sort((a,b)=>p.goals[b]-p.goals[a])[0]||'Neutral';
 const rules={};for(const k of Object.keys(p.goals)){const g=Number(p.goals[k])||0;rules[k]={mode:g>0?'Maximize':'Ignore',weight:null};}
 if(p.interval>0)rules.ASPD={mode:'Required 1',weight:null};
 const teamPriority=chaosTank?4:/conjuror.*chaos/.test(id)?3:/arcane archer|deadeye|inquisitor/.test(id)?2:1;
 const r={rules,role:tank?'Tank':'DPS',race,teamPriority,shortage:'Balanced progress',effectRank:chaosTank?1:2,focus:race==='Neutral'?0:.15};
 const out=balancedTemplate({...p,...r});return {...r,rules:out.rules,shortage:out.shortage,effectRank:out.effectRank};
}
function initializeRequirements(d){
 initBonuses(d);
 // This workshop's owner reported 10% shared Vampire Bat lifesteal. It is an
 // editable roster bonus, not a universal pet value or an equipment stat.
 if(!Number.isFinite(d.settings.petLifesteal))d.settings.petLifesteal=10;
 d.settings.petLifesteal=Math.max(0,d.settings.petLifesteal);
 migrateCharacteristics(d);
 // Upgrade only the stock B30 policy; preserve deliberate non-default choices and hunter overrides.
 if(!d.settings.balanceDefaultsV44){for(const p of d.profiles){if(p.id==='Inquisitor • B30 farmer'&&p.shortage==='Combat output'&&p.rules?.CRIT?.mode==='Required 2'&&p.rules?.EVA?.mode==='Required 3'){p.shortage='Balanced progress';p.rules.EVA.mode='Required 2';}}d.settings.balanceDefaultsV44=true;}
 if(!STAGES.some(s=>s.value===d.settings.allocationStage))d.settings.allocationStage='boost';
 if(typeof d.settings.releaseLowerSpeed!=='boolean')d.settings.releaseLowerSpeed=false;
 for(const p of d.profiles){let r=initialRules(p);if(!p.rules)p.rules=r.rules;else for(const [k,v] of Object.entries(r.rules))if(!p.rules[k])p.rules[k]=v;for(const k of ['role','race','teamPriority','shortage','effectRank','focus'])if(p[k]===undefined)p[k]=r[k];}
 const add=(id,source,changes)=>{if(d.profiles.some(p=>p.id===id))return;const p=d.profiles.find(p=>p.id===source);if(!p)return;let x=JSON.parse(JSON.stringify(p));Object.assign(x,changes,{id});x.goals={...p.goals,...(changes.goals||{})};delete x.rules;delete x.role;delete x.race;delete x.teamPriority;delete x.shortage;delete x.effectRank;delete x.focus;Object.assign(x,initialRules(x));d.profiles.push(x);};
 add('Arcane Archer • boss killer','Arcane Archer • custom',{stage:'Boss',goals:{Boss:230,CD:180,ATK:40,EVA:24},avoid:true,source:'2026 community AA boss guidance; numerical goals provisional',confidence:'Role supported; soft targets provisional',notes:'Phoenix + Mystic Arrow recommended for field bosses; Sniping can reset aggro. Boss damage is primary specialization. 230% is a starting target, not a breakpoint.'});
 add('Arcane Archer • world boss','Arcane Archer • boss killer',{stage:'World Boss',avoid:false,source:'2026 community AA boss advice; provisional targets',confidence:'Role supported; soft targets provisional',notes:'Sniping/Mystic Arrow is usable in World Boss where the field-boss aggro restriction does not apply. Phoenix also valuable. Use field boss template for Phoenix where appropriate.'});
 add('Deadeye • boss killer','Arcane Archer • boss killer',{stage:'Paragon / Boss',source:'2026 community Deadeye recommendations; provisional',confidence:'Provisional Paragon template',notes:'Phoenix + Mystic Arrow. Paragon skill effects not simulated; use actual weapon speed. Adjust goals with in-game testing.'});
 for(const [race,stage] of [['Undead','Chaos 1–10'],['Animal','Chaos 11–20'],['Primate','Chaos 11–20']])add('Conjuror • Chaos '+race.toLowerCase(),'Conjuror • Chaos demon',{stage,goals:{Demon:0,[race]:230},source:'Community alternate Chaos races; soft goal provisional',confidence:'Provisional alternate-race template',notes:'Use only against the matching enemies. Select individually; no race assumption for unrelated builds.'});
 add('Scout • demon DPS','Scout • neutral',{stage:'Demon farming',goals:{Demon:210,ATK:0,CD:160},source:'Excision historical demon Scout',confidence:'Historical template',notes:'Race-specific alternative; not a required Chaos field hunter.'});
 // One-time migration requested by the user: use role-based shared priorities for every
 // configured template, including configured custom profiles. Numeric goals, weights,
 // explicit Ignore, effect overrides, and per-hunter overrides stay intact.
 if(!d.settings.balanceAllV44){for(const p of d.profiles)balancedTemplate(p);d.settings.balanceAllV44=true;}
 // v5.9: the neutral B30 farmer must value survivability, not only damage.
 // Enable the stock zero-target/Ignore rules once; keep custom targets, weights,
 // non-default policies and all individual hunter overrides intact.
 if(!d.settings.combatBalanceV59){
  for(const p of d.profiles){
   if(p.id!=='Inquisitor • B30 farmer'||p.role!=='DPS'||p.race!=='Neutral'||p.shortage!=='Balanced progress')continue;
   for(const k of ['DEF','HP','DD','Lifesteal'])if(n(p.goals[k])===0&&p.rules?.[k]?.mode==='Ignore'&&p.rules[k].weight==null)p.rules[k]={...p.rules[k],mode:'Maximize'};
  }
  d.settings.combatBalanceV59=true;
 }
 // Preserve other saved templates, targets and all individual overrides.
 for(const h of d.hunters){if(!h.overrides||typeof h.overrides!=='object'||Array.isArray(h.overrides))h.overrides={};}
 if(typeof initializePhases==='function')initializePhases(d);
}
function effectiveProfile(h,p){if(!p)return p;const o=h.overrides||{};const goals={...p.goals,...(o.goals||{})},rules={};for(const k of Object.keys(goals))rules[k]={...(p.rules?.[k]||{mode:Number(goals[k])>0?'Maximize':'Ignore',weight:null}),...(o.rules?.[k]||{})};const out={...p,...o,goals,rules,teamPriority:hunterPriority(h,p)};return out;}
function statRule(p,k){let r=p?.rules?.[k],g=n(p?.goals?.[k]);return {mode:RULE_MODES.includes(r?.mode)?r.mode:g>0?'Maximize':'Ignore',weight:r?.weight===null||r?.weight===undefined?Math.max(0,n(option(k).weight)):Math.max(0,n(r.weight))};}
function rankOf(mode){return /^Required [1-4]$/.test(mode)?Number(mode.slice(-1)):0;}
function clamp(v,a=0,b=1){return Math.min(b,Math.max(a,v))}
// Approximation only: damage-to-DEF scaling is not publicly documented.
// Use relative modeled DEF, not DEF as a percentage of damage prevented.
const defenseFactor=bonus=>Math.max(.01,1+n(bonus)/100);
const LIFESTEAL_SOFT_CAP=10, LIFESTEAL_MAX_UTILITY=.05, SURVIVAL_CHANCE_WEIGHT=.3;
// A risk preference, not a measured damage formula. A power mean of residual
// hit damage discounts unreliable avoidance without a discontinuity when a
// proc becomes guaranteed. DD at 100% always gives exactly 1 / .75.
function chanceMitigation(chance,reduction,weight=SURVIVAL_CHANCE_WEIGHT){
 const p=clamp(chance),q=clamp(weight,.1,1),remaining=1-clamp(reduction);
 return Math.pow(Math.max(1e-12,1-p+p*Math.pow(remaining,1/q)),-q);
}
function combatContext(p){
 if(['pve','pvp'].includes(p?.combatContext))return p.combatContext;
 return p?.buildJob==='arena'||/\b(?:pvp|arena)\b/i.test(String(p?.stage||'')+' '+String(p?.id||''))?'pvp':'pve';
}
// Sustained PvE uses a small HP buffer preference. This does not
// infer healing balance, enemy damage or a DEF threshold from relative stats.
function survivalDefaultWeight(k,context='pve'){return k==='DEF'?(context==='pvp'?.75:1.5):k==='HP'?(context==='pvp'?1.5:.25):null;}
function lifestealTarget(p){return n(p?.goals?.Lifesteal)>0?n(p.goals.Lifesteal):LIFESTEAL_SOFT_CAP;}
function lifestealGearValue(h,p,amount){
 const target=lifestealTarget(p),base=Math.max(0,permanentBonus(h,'Lifesteal'));
 return Math.min(target,Math.max(0,base+n(amount)))-Math.min(target,base);
}
// The split is an editable planning preference, not a measured class constant.
// Explicit phase presets select it; legacy records keep their broad role intent.
function combatFocus(p){
 const focus=['damage','hybrid','tank'].includes(p?.combatFocus)?p.combatFocus:p?.role==='Tank'?'tank':p?.shortage==='Balanced progress'?'hybrid':'damage';
 const damageShare=focus==='damage'?1:focus==='tank'?0:Number.isFinite(p?.damageShare)?clamp(p.damageShare):.5;
 return {focus,damageShare,survivalShare:1-damageShare};
}
function combatRoleStat(p,k,focus=combatFocus(p)){
 if(['ATK','CRIT','CD',...RACES].includes(k))return focus.damageShare>0&&(!RACES.includes(k)||k===p?.race);
 if(['DEF','HP','EVA','DD','Lifesteal'].includes(k))return focus.survivalShare>0;
 return true; // Attack cadence and explicitly enabled movement are functional stats.
}
function combatStatUseful(p,k){
 const rule=statRule(p,k);
 return rule.mode!=='Ignore'&&(!RACES.includes(k)||k===p?.race)&&(rankOf(rule.mode)>0||combatRoleStat(p,k));
}
function objectiveModel(h,p,m){
 const raw=Array(BAND).fill(0), req=[], priority=tier(p?.teamPriority), weight=allocationStage()==='balanced'?priority:1, strict=p?.shortage==='Strict progress', balanced=p?.shortage==='Balanced progress', focus=combatFocus(p), coreTargets=new Set(Array.isArray(p?.coreTargets)?p.coreTargets:[]);let high=0,weighted=0,waste=0;
 const reqAdd=(key,rank,met,progress,label,unknown=false)=>{
  req.push({key,rank,met,progress:clamp(progress),label,unknown});
  // Completed functional breakpoints precede combat value. Partial progress
  // competes through its actual damage/survival benefit, avoiding a tiny CRIT
  // increase beating a whole useful stat. A deliberate required stat outside
  // the chosen role remains a minimum constraint; ordinary extras earn nothing.
  if(balanced){if(met&&(key==='ASPD'||key==='Effect'||coreTargets.has(key)||!combatRoleStat(p,key,focus)))raw[2*(rank-1)]+=weight;return;}
  if(met)raw[2*(rank-1)]+=weight;
  if(strict)raw[2*(rank-1)+1]+=weight*clamp(progress);
 };
 for(const k of statNames()){
  const r=statRule(p,k),g=n(m.goals[k]),v=n(m.total[k]),opt=option(k),cap=n(opt.cap),q=cap>0?Math.min(v,cap):v,rank=rankOf(r.mode),race=RACES.includes(k);
  // A different enemy race has no encounter damage. The final, weakest
  // tiebreak can still prefer less wasted equipment; Craft does not call that
  // alone an upgrade.
  if(race&&k!==p?.race){if(v>0)waste+=v/Math.max(1,n(opt.ref));continue;}
  if(!combatStatUseful(p,k))continue;
  waste+=n(m.wasted?.[k])/Math.max(1,n(opt.ref));
  const speed=k==='ASPD'&&m.target>0,known=!speed||m.interval!==null,ls=k==='Lifesteal',target=ls?lifestealTarget(p):g,progressValue=ls?finalStat(h,k,m.total):q;
  const met=speed?known&&m.interval<=m.target+EPS:target>0&&progressValue>=target-EPS;
  const fraction=speed?(known?Math.min(1,m.target/m.interval):g>0?clamp(q/g):0):target>0?clamp(progressValue/target):0;
  if(rank&&(speed||target>0))reqAdd(k,rank,met,fraction,speed?(m.berserker?'Before Fury':'Attack interval'):ls?'Total lifesteal':k,!known);
  if(r.mode==='High priority'&&target>0)high+=r.weight*(balanced?1-(1-fraction)**2:fraction);
  const value=ls?lifestealGearValue(h,p,q):q;
  if(g>0){const surplus=(r.mode==='Maximize'&&!cap&&k!=='ASPD')?Math.max(0,n(opt.surplus)):0;weighted+=r.weight/Math.max(.001,n(opt.ref))*(Math.min(value,g)+Math.max(0,value-g)*surplus);}else if(r.mode==='Maximize'&&k!=='ASPD'||value<0)weighted+=value*r.weight/Math.max(.001,n(opt.ref));
 }
 if(m.ef.priority==='Required'){const rank=clamp(Math.trunc(n(p?.effectRank)||1),1,4);reqAdd('Effect',rank,m.effectOk,m.effectOk?1:0,m.ef.preferred||'Required effect');}
 // Relative normal-attack output, NOT in-game DPS. Treat percentages as additive
 // within each pool and apply only one selected enemy context. No guessed proc uptime.
 const use=k=>combatStatUseful(p,k), val=k=>{const q=use(k)?n(m.total[k]):0,cap=n(option(k).cap);return cap>0?Math.min(cap,q):q;};
 const effective=k=>permanentBonus(h,k)+val(k);
 const attack=Math.max(.01,1+effective('ATK')/100), crit=clamp(effective('CRIT')/100), critMulti=Math.max(1,(h.baseCritMultiplier==null?1.5:n(h.baseCritMultiplier))+effective('CD')/100), race=RACES.includes(p?.race)&&use(p.race)?Math.max(.01,1+effective(p.race)/100):1;
 const interval=use('ASPD')?m.interval:null, speed=interval!==null?Math.max(.001,n(data.settings.floor))/Math.max(.001,interval):1;
 const actualPool=k=>finalStat(h,k,m.total);
 const actualCrit=clamp(actualPool('CRIT')/100),actualMulti=Math.max(1,(h.baseCritMultiplier==null?1.5:n(h.baseCritMultiplier))+actualPool('CD')/100),actualRace=RACES.includes(p?.race)?Math.max(.01,1+actualPool(p.race)/100):1,attackScale=Math.max(.01,n(h.attackScale)||1);
 const output=m.interval!==null?Math.max(.01,1+actualPool('ATK')/100)*(1+actualCrit*(actualMulti-1))*actualRace*Math.max(.001,n(data.settings.floor))/Math.max(.001,m.interval)*attackScale:null,proxy=focus.damageShare>0?output:null;
 // Relative survival indices, NOT absolute HP, measured EHP or a one-hit test.
 // Equipment caps are applied to their own pools before innate/shared bonuses.
 const eva=clamp(effective('EVA')/100,0,.99),dd=clamp(effective('DD')/100),hp=Math.max(.01,1+effective('HP')/100),def=defenseFactor(effective('DEF'));
 const reliableIndex=Math.max(.01,1+actualPool('HP')/100)*defenseFactor(actualPool('DEF'))/characteristicDamageTaken(h),actualEva=clamp(actualPool('EVA')/100,0,.99),actualDD=clamp(actualPool('DD')/100);
 const meanEhpProxy=reliableIndex/Math.max(.001,(1-actualEva)*(1-.25*actualDD));
 const ehpProxy=reliableIndex*chanceMitigation(actualEva,1)*chanceMitigation(actualDD,.25);
 // Weights express build preferences. DEF stays a comparison proxy: there is
 // no invented PvP armor-bypass fraction or measured DEF-to-damage equation.
 const mult=k=>use(k)?clamp(statRule(p,k).weight/Math.max(.001,n(option(k).weight)||1),0,5):0, critFactor=1+crit*(critMulti-1), critWeight=(mult('CRIT')+mult('CD'))/Math.max(1,Number(use('CRIT'))+Number(use('CD'))), racial=RACES.includes(p?.race)?p.race:null, focused=racial?clamp(val(racial)/Math.max(1,n(m.goals[racial])||230)):0;
 const damageUtility=m.interval===null?0:Math.pow(attack,mult('ATK'))*Math.pow(Math.max(.001,critFactor),critWeight)*Math.pow(race,racial?mult(racial):0)*Math.pow(speed,mult('ASPD'))*attackScale*(1+clamp(n(p?.focus),0,2)*focused*focused);
 const survivalUtility=Math.pow(hp,mult('HP'))*Math.pow(def,mult('DEF'))*Math.pow(chanceMitigation(eva,1),mult('EVA'))*Math.pow(chanceMitigation(dd,.25),mult('DD'))/characteristicDamageTaken(h);
 // Optional sustain preference, NOT simulated healing or time-to-death.
 // Count shared pet + runes + equipment before valuing any additional line.
 // The selected total target is a preference, never a cap on the raw stat.
 const sustainTarget=lifestealTarget(p),sustain=focus.survivalShare>0?Math.pow(1+LIFESTEAL_MAX_UTILITY*clamp(effective('Lifesteal')/sustainTarget),mult('Lifesteal')):1;
 // Functional attack cadence preference for proc-dependent tanks. This is
 // deliberately not a claimed Dodge uptime or healing model. Stop rewarding it
 // at the selected target, and never give an unknown weapon full cadence credit.
 const cadenceWeight=Number.isFinite(p?.cadenceWeight)?clamp(p.cadenceWeight,0,2):0;
 const cadenceEnabled=focus.survivalShare>0&&cadenceWeight>0&&m.target>0&&rankOf(statRule(p,'ASPD').mode)>0;
 const cadenceUtility=cadenceEnabled?(m.interval===null?0:m.interval<=m.target+EPS?1:Math.pow(clamp(m.target/Math.max(.001,m.interval)),cadenceWeight)):1;
 const combatUtility=Math.pow(Math.max(0,damageUtility),focus.damageShare)*Math.pow(survivalUtility*sustain*cadenceUtility,focus.survivalShare);
 raw[8]=balanced?0:weight*high;raw[9]=weight*combatUtility;raw[10]=weight*(weighted+m.effectScore+(balanced?high:0));raw[11]=-weight*waste;const objective=ZERO();objective.splice(priorityBand(priority),BAND,...raw.map(quant));
 return {objective,requirements:req.sort((a,b)=>a.rank-b.rank),metCount:req.filter(r=>r.met).length,requiredCount:req.length,proxy,output,ehpProxy,meanEhpProxy,reliableIndex,tankProxy:focus.survivalShare>0?ehpProxy:null,combatUtility,damageUtility,survivalUtility,sustain,sustainTarget,cadenceUtility,combatContext:combatContext(p),chanceWeight:SURVIVAL_CHANCE_WEIGHT,combatFocus:focus.focus,damageShare:focus.damageShare,survivalShare:focus.survivalShare,teamPriority:priority,role:p?.role||'DPS',race:p?.race||'Neutral',shortage:p?.shortage||'Combat output',score:weighted+m.effectScore};
}
function modelDelta(a,b){return vdiff(a.objective,b.objective)}
function gainLabel(x){const d=x.objectiveDelta||x.deltaVec;return d?objectiveReason(d):'Model improvement'}
function reqSummary(m){return m.metCount+'/'+m.requiredCount+' required'}
