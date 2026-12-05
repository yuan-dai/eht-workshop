'use strict';
// Preset priorities are adjustable planner decisions. The saved v1 schema remains compatible.
const RACES=['Demon','Primate','Undead','Animal','Boss'];
const RULE_MODES=['Required 1','Required 2','Required 3','Required 4','High priority','Maximize','Ignore'];
const BASE_OBJECTIVE_LABELS=['Priority 1 met','Priority 1 tank/strict progress','Priority 2 met','Priority 2 tank/strict progress','Priority 3 met','Priority 3 tank/strict progress','Priority 4 met','Priority 4 tank/strict progress','High-priority progress','Estimated combat output','Weighted stat value','Avoid wasted racial rolls'];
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

function initialRules(p){
 const id=p.id.toLowerCase(), tank=/tank|guardian|barbarian|oppositer|high priest|battle commander/.test(id), chaosTank=/dark lord.*chaos|oppositer.*chaos/.test(id), farmer=/inquisitor.*farmer/.test(id), berserker=p.cls==='Berserker';
 const race=RACES.filter(k=>Number(p.goals[k])>0).sort((a,b)=>p.goals[b]-p.goals[a])[0]||'Neutral';
 const rules={};for(const k of Object.keys(p.goals)){const g=Number(p.goals[k])||0;rules[k]={mode:g>0?'Maximize':'Ignore',weight:null};}
 if(p.interval>0)rules.ASPD={mode:'Required 1',weight:null};
 if(tank){if(p.goals.EVA>0)rules.EVA.mode='Required 2';if(p.goals.DD>0)rules.DD.mode=chaosTank?'Required 2':'High priority';if(p.goals.DEF>0)rules.DEF.mode='High priority';if(p.goals.HP>0)rules.HP.mode='Maximize';if(p.goals.Lifesteal>0)rules.Lifesteal.mode='High priority';if(chaosTank){rules.DD.mode='Required 2';rules.EVA.mode='Required 3';rules.ASPD.mode='Required 4';/* one rune is not a verified 10% cap: a positive roll is the planning proxy */}else{if(p.interval>0)rules.ASPD.mode='Required 3';if(p.goals.EVA>0)rules.EVA.mode='Required 1';}}
 else{if(p.goals.CRIT>0)rules.CRIT.mode='Required 2';if(p.goals.EVA>0)rules.EVA.mode=farmer?'Required 3':'Maximize';}
 const teamPriority=chaosTank?4:/conjuror.*chaos/.test(id)?3:/arcane archer|deadeye|inquisitor/.test(id)?2:1;
 return {rules,role:tank?'Tank':'DPS',race,teamPriority,shortage:tank?'Strict progress':'Combat output',effectRank:chaosTank?1:2,focus:race==='Neutral'?0:.15};
}
function initializeRequirements(d){
 if(!STAGES.some(s=>s.value===d.settings.allocationStage))d.settings.allocationStage='boost';
 if(typeof d.settings.releaseLowerSpeed!=='boolean')d.settings.releaseLowerSpeed=false;
 for(const p of d.profiles){let r=initialRules(p);if(!p.rules)p.rules=r.rules;else for(const [k,v] of Object.entries(r.rules))if(!p.rules[k])p.rules[k]=v;for(const k of ['role','race','teamPriority','shortage','effectRank','focus'])if(p[k]===undefined)p[k]=r[k];}
 const add=(id,source,changes)=>{if(d.profiles.some(p=>p.id===id))return;const p=d.profiles.find(p=>p.id===source);if(!p)return;let x=JSON.parse(JSON.stringify(p));Object.assign(x,changes,{id});x.goals={...p.goals,...(changes.goals||{})};delete x.rules;delete x.role;delete x.race;delete x.teamPriority;delete x.shortage;delete x.effectRank;delete x.focus;Object.assign(x,initialRules(x));d.profiles.push(x);};
 add('Arcane Archer • boss killer','Arcane Archer • custom',{stage:'Boss',goals:{Boss:230,CD:180,ATK:40,EVA:24},avoid:true,source:'2026 community AA boss guidance; numerical goals provisional',confidence:'Role supported; soft targets provisional',notes:'Phoenix + Mystic Arrow recommended for field bosses; Sniping can reset aggro. Boss damage is primary specialization. 230% is a starting target, not a breakpoint.'});
 add('Arcane Archer • world boss','Arcane Archer • boss killer',{stage:'World Boss',avoid:false,source:'2026 community AA boss advice; provisional targets',confidence:'Role supported; soft targets provisional',notes:'Sniping/Mystic Arrow is usable in World Boss where the field-boss aggro restriction does not apply. Phoenix also valuable. Use field boss template for Phoenix where appropriate.'});
 add('Deadeye • boss killer','Arcane Archer • boss killer',{stage:'Paragon / Boss',source:'2026 community Deadeye recommendations; provisional',confidence:'Provisional Paragon template',notes:'Phoenix + Mystic Arrow. Paragon skill effects not simulated; use actual weapon speed. Adjust goals with in-game testing.'});
 for(const [race,stage] of [['Undead','Chaos 1–10'],['Animal','Chaos 11–20'],['Primate','Chaos 11–20']])add('Conjuror • Chaos '+race.toLowerCase(),'Conjuror • Chaos demon',{stage,goals:{Demon:0,[race]:230},source:'Community alternate Chaos races; soft goal provisional',confidence:'Provisional alternate-race template',notes:'Use only against the matching enemies. Select individually; no race assumption for unrelated builds.'});
 add('Scout • demon DPS','Scout • neutral',{stage:'Demon farming',goals:{Demon:210,ATK:0,CD:160},source:'Excision historical demon Scout',confidence:'Historical template',notes:'Race-specific alternative; not a required Chaos field hunter.'});
 // Preserve existing templates, targets and all user choices. A hunter can choose a new named template explicitly.
 for(const h of d.hunters){if(!h.overrides||typeof h.overrides!=='object'||Array.isArray(h.overrides))h.overrides={};}
}
function effectiveProfile(h,p){if(!p)return p;const o=h.overrides||{};const goals={...p.goals,...(o.goals||{})},rules={};for(const k of Object.keys(goals))rules[k]={...(p.rules?.[k]||{mode:Number(goals[k])>0?'Maximize':'Ignore',weight:null}),...(o.rules?.[k]||{})};const out={...p,...o,goals,rules,teamPriority:hunterPriority(h,p)};return out;}
function statRule(p,k){let r=p?.rules?.[k],g=n(p?.goals?.[k]);return {mode:RULE_MODES.includes(r?.mode)?r.mode:g>0?'Maximize':'Ignore',weight:r?.weight===null||r?.weight===undefined?Math.max(0,n(option(k).weight)):Math.max(0,n(r.weight))};}
function rankOf(mode){return /^Required [1-4]$/.test(mode)?Number(mode.slice(-1)):0;}
function clamp(v,a=0,b=1){return Math.min(b,Math.max(a,v))}
function objectiveModel(h,p,m){
 const raw=Array(BAND).fill(0), req=[], priority=tier(p?.teamPriority), weight=allocationStage()==='balanced'?priority:1, strict=p?.shortage==='Strict progress'||p?.role==='Tank';let high=0,weighted=0,waste=0;
 const reqAdd=(key,rank,met,progress,label,unknown=false)=>{req.push({key,rank,met,progress:clamp(progress),label,unknown});if(met)raw[2*(rank-1)]+=weight;if(strict)raw[2*(rank-1)+1]+=weight*clamp(progress);};
 for(const k of statNames()){
  const r=statRule(p,k),g=n(m.goals[k]),v=n(m.total[k]),opt=option(k),cap=n(opt.cap),q=cap>0?Math.min(v,cap):v,rank=rankOf(r.mode),race=RACES.includes(k);
  if(r.mode==='Ignore'||race&&k!==p?.race){if(race&&v>0)waste+=v/Math.max(1,n(opt.ref));if(v<0)weighted+=v*n(data.settings.negative)/Math.max(1,n(opt.ref));continue;}
  const speed=k==='ASPD'&&m.target>0, known=!speed||m.interval!==null, met=speed?known&&m.interval<=m.target+EPS:g>0&&q>=g-EPS;
  const fraction=speed?(known?Math.min(1,m.target/m.interval):g>0?clamp(q/g):0):g>0?clamp(q/g):0;
  if(rank&&(speed||g>0))reqAdd(k,rank,met,fraction,speed?(m.berserker?'Before Fury':'Attack interval'):k,!known);
  if(r.mode==='High priority'&&g>0)high+=r.weight*fraction;
  if(g>0){const surplus=(r.mode==='Maximize'&&!cap&&k!=='ASPD')?Math.max(0,n(opt.surplus)):0;weighted+=r.weight/Math.max(.001,n(opt.ref))*(Math.min(q,g)+Math.max(0,q-g)*surplus);}else if(r.mode==='Maximize'&&k!=='ASPD'||q<0)weighted+=q*r.weight/Math.max(.001,n(opt.ref));
 }
 if(m.ef.priority==='Required'){const rank=clamp(Math.trunc(n(p?.effectRank)||1),1,4);reqAdd('Effect',rank,m.effectOk,m.effectOk?1:0,m.ef.preferred||'Required effect');}
 // Relative normal-attack output, NOT in-game DPS. Treat percentages as additive
 // within each pool and apply only one selected enemy context. No guessed proc uptime.
 const use=k=>statRule(p,k).mode!=='Ignore', val=k=>{const q=use(k)?n(m.total[k]):0,cap=n(option(k).cap);return cap>0?Math.min(cap,q):q;};
 const attack=Math.max(.01,1+val('ATK')/100), crit=clamp((n(h.baseCrit)+Math.min(Math.max(0,n(option('CRIT').cap)||100),val('CRIT')))/100), critMulti=Math.max(1,(h.baseCritMultiplier==null?1.5:n(h.baseCritMultiplier))+val('CD')/100), race=RACES.includes(p?.race)&&use(p.race)?Math.max(.01,1+val(p.race)/100):1;
 const interval=use('ASPD')?m.interval:null, speed=interval!==null?Math.max(.001,n(data.settings.floor))/Math.max(.001,interval):1;
 const actualPool=k=>{let q=n(m.total[k]),cap=n(option(k).cap);return cap>0?Math.min(q,cap):q;};
 const actualCrit=clamp((n(h.baseCrit)+actualPool('CRIT'))/100),actualMulti=Math.max(1,(h.baseCritMultiplier==null?1.5:n(h.baseCritMultiplier))+actualPool('CD')/100),actualRace=RACES.includes(p?.race)?Math.max(.01,1+actualPool(p.race)/100):1,attackScale=Math.max(.01,n(h.attackScale)||1);
 const output=m.interval!==null?Math.max(.01,1+actualPool('ATK')/100)*(1+actualCrit*(actualMulti-1))*actualRace*Math.max(.001,n(data.settings.floor))/Math.max(.001,m.interval)*attackScale:null,proxy=p?.role==='DPS'?output:null;
 // Tank metric is a survival proxy without inventing a DEF formula. DEF is separately a high goal.
 const eva=clamp(val('EVA')/100,0,.99),dd=clamp(val('DD')/100),hp=Math.max(.01,1+val('HP')/100),tank=hp/Math.max(.001,(1-eva)*(1-.25*dd));
 // User-entered weights also affect estimated combat utility. The unweighted displayed DPS index stays physical.
 const mult=k=>use(k)?clamp(statRule(p,k).weight/Math.max(.001,n(option(k).weight)||1),0,5):0, critFactor=1+crit*(critMulti-1), critWeight=(mult('CRIT')+mult('CD'))/Math.max(1,Number(use('CRIT'))+Number(use('CD'))), racial=RACES.includes(p?.race)?p.race:null, focused=racial?clamp(val(racial)/Math.max(1,n(m.goals[racial])||230)):0;
 const damageUtility=Math.pow(attack,mult('ATK'))*Math.pow(Math.max(.001,critFactor),critWeight)*Math.pow(race,racial?mult(racial):0)*Math.pow(speed,mult('ASPD'))*Math.max(.01,n(h.attackScale)||1)*(1+clamp(n(p?.focus),0,2)*focused*focused);
 const survivalUtility=Math.pow(hp,mult('HP'))/Math.max(.001,Math.pow(1-eva,mult('EVA'))*Math.pow(1-.25*dd,mult('DD')));
 raw[8]=weight*high;raw[9]=weight*(p?.role==='Tank'?survivalUtility:m.interval===null?0:damageUtility);raw[10]=weight*(weighted+m.effectScore);raw[11]=-weight*waste;const objective=ZERO();objective.splice(priorityBand(priority),BAND,...raw.map(quant));
 return {objective,requirements:req.sort((a,b)=>a.rank-b.rank),metCount:req.filter(r=>r.met).length,requiredCount:req.length,proxy,output,tankProxy:p?.role==='Tank'?tank:null,teamPriority:priority,role:p?.role||'DPS',race:p?.race||'Neutral',shortage:p?.shortage||'Combat output',score:weighted+m.effectScore};
}
function modelDelta(a,b){return vdiff(a.objective,b.objective)}
function gainLabel(x){const d=x.objectiveDelta||x.deltaVec;return d?objectiveReason(d):'Model improvement'}
function reqSummary(m){return m.metCount+'/'+m.requiredCount+' required'}
