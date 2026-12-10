'use strict';
// Progression changes allocation, not recorded class/skills or equipped items.
// These are editable planning policies. Sources and scope are in BUILD_GUIDE.md.
const BUILD_PHASES=[
 {value:'b30',label:'B30 farming',allocation:'boost',hint:'Farm carries first',enemyOptions:['Demon']},
 {value:'prepare',label:'Prepare for Chaos',allocation:'prepare',hint:'Tank first, then field damage',enemyOptions:['Demon','Undead']},
 {value:'chaos1',label:'Chaos 1–10',allocation:'chaos',hint:'Secure the tank and chosen lane',enemyOptions:['Demon','Undead']},
 {value:'chaos11',label:'Chaos 11–20',allocation:'chaos',hint:'Field damage and boss upgrades',enemyOptions:['Demon','Animal','Primate']},
 {value:'chaos21',label:'Chaos 21–30',allocation:'chaos',hint:'Field damage and boss upgrades',enemyOptions:['Demon','Animal','Primate']},
 {value:'abyss',label:'Abyss / late game',allocation:'chaos',hint:'Role presets · validate unique effects',enemyOptions:['Demon','Primate','Animal','Undead']}
];
const PHASE_BUILD_KEYS=['profile','overrides','preferred','alternative','priority','effectSlot','minProc'];
const PRESET_PREFIX='preset:';
function buildPhase(d=data){return BUILD_PHASES.some(p=>p.value===d?.settings?.buildPhase)?d.settings.buildPhase:'b30';}
function phaseDefinition(value=buildPhase()){return BUILD_PHASES.find(p=>p.value===value)||BUILD_PHASES[0];}
function phaseName(value=buildPhase()){return phaseDefinition(value).label;}
function phaseEnemy(d=data,phase=buildPhase(d)){
 const saved=d.settings.phaseEnemies?.[phase];
 return phaseDefinition(phase).enemyOptions.includes(saved)?saved:'Demon';
}
function phaseProfileLabel(pOrId,d=data){const p=typeof pOrId==='string'?d.profiles.find(x=>x.id===pOrId):pOrId;return p?.phasePreset&&p.buildJob==='field-damage'?(RACES.includes(p.race)?p.race+' field damage':'Field damage'):p?.label||p?.id||'Choose build';}

// Earlier factories remain migration baselines, so edited shared fields can
// be distinguished from stock defaults without replacing a user's profile.
function phaseProfileDefaults(d,version=3){
 const keys=d.options.filter(o=>o.type==='Stat').map(o=>o.name),profiles=[];
 const add=(key,label,cls,job,focus,changes={})=>{
  const share=focus==='damage'?1:focus==='tank'?0:.5;
  const p={id:PRESET_PREFIX+key,label,cls,buildJob:job,phasePreset:true,presetVersion:version,
   stage:job,role:focus==='tank'?'Tank':'DPS',combatFocus:focus,damageShare:share,
   ...(version>=2?{combatContext:job==='arena'?'pvp':'pve'}:{}),
   interval:.25,race:'Neutral',teamPriority:1,shortage:'Balanced progress',focus:0,
   goals:Object.fromEntries(keys.map(k=>[k,0])),rules:Object.fromEntries(keys.map(k=>[k,{mode:'Ignore',weight:null}])),
   preferred:'None',alternative:'None',priority:'Ignore',effectSlot:'Any',minProc:0,effectRank:1,
   coreTargets:[],avoid:false,cadenceWeight:focus==='tank'?.25:0,
   source:'BUILD_GUIDE.md',confidence:'Editable role preset',notes:'',...changes};
  const enable=(k,mode='Maximize',goal=0,weight=null)=>{p.goals[k]=goal;p.rules[k]={mode,weight};};
  enable('ASPD','Required 1');
  if(p.damageShare>0){enable('ATK');enable('CRIT','Required 2',50);enable('CD');if(RACES.includes(p.race))enable(p.race);}
  if(p.damageShare<1){
   const arena=version>=2&&job==='arena';
   enable('DEF','Maximize',0,arena?.75:1.5);enable('HP','Maximize',0,arena?1.5:version>=3?.25:null);
   enable('EVA',version>=2?'Maximize':'Required 2',40);enable('DD');enable('Lifesteal','Maximize',10,.25);
  }
  // The mandatory Chaos weapon effect must win before an otherwise faster
  // weapon. Partial speed still contributes to damage or functional cadence.
  if(job==='field-tank'){
   enable('ASPD','Required 2');enable('DD',version>=2?'Maximize':'Required 2',100);
   if(version<2)p.coreTargets=['EVA','DD'];
  }
  if(job==='field-damage'&&p.preferred==='Demonlord'&&p.priority==='Required'){enable('ASPD','Required 2');enable('CRIT','Required 3',50);}
  if(changes.statRules)for(const [k,r] of Object.entries(changes.statRules))p.rules[k]={...p.rules[k],...r};
  if(changes.statGoals)Object.assign(p.goals,changes.statGoals);
  delete p.statRules;delete p.statGoals;
  profiles.push(p);
 };
 add('inquisitor-farm','B30 farmer','Paladin','farm','hybrid',{
  preferred:'Dodge',priority:'Preferred',effectSlot:'Weapon',
  notes:version<3?'Neutral farming. Attack speed, damage and defense; racial damage is unused. Keep this farm setup when preparing the Chaos team.':'Continuous B30 farming. Attack speed, damage and DEF lead; HP has a small supporting weight. Racial damage is unused. Retain this build for B30 farming in later phases.'});
 add('darklord-field','Chaos tank','Sorcerer','field-tank','tank',{
  preferred:'Dodge',priority:'Required',effectSlot:'Weapon',minProc:1,avoid:true,
  notes:version<2?'Cast Evasion weapon; 40% gear EVA and 100% DD chance. Maximize DEF and HP. No damage reward. DD100 means a 25% reduction proc on every eligible hit.':'Cast Evasion weapon. EVA40 and DD100 are soft goals; DEF and HP compete with them. No damage reward. DD100 means a guaranteed 25% reduction on eligible hits.'});
 for(const race of ['Demon','Undead','Animal','Primate'])add('conjuror-'+race.toLowerCase(),race+' field damage','Sorcerer','field-damage','damage',{
  race,preferred:'Demonlord',priority:'Required',effectSlot:'Weapon',minProc:1,avoid:true,
  notes:'Protected Meteor Conjuror. Match the farm enemy; offense only. No survival target. Keep control effects from disrupting the tank formation.'});
 add('swordsaint-boss','Boss damage','Berserker','boss','damage',{
  race:'Boss',preferred:'Demonlord',priority:'Preferred',effectSlot:'Weapon',
  notes:'World Boss damage. Actual weapon speed and recorded Fury determine needed ASPD. Check skill-related aggro before field bosses.'});
 add('archer-boss','World Boss damage','Ranger','boss','damage',{
  race:'Boss',notes:'Damage only. A recorded Sniping skill is kept; it can disrupt a Chaos field formation. Phoenix is not assumed.'});
 add('barbarian-dungeon','Dungeon frontline','Berserker','dungeon','hybrid',{
  damageShare:.25,preferred:'Archangel',priority:'Preferred',effectSlot:'Weapon',
  notes:'Survival-led dungeon hybrid. Neutral covers mixed rooms. Select Boss only for a boss-specific run.'});
 add('guardian-support','Support tank','Paladin','support','tank',{
  interval:.45,preferred:'Archangel',priority:'Preferred',effectSlot:'Weapon',
  notes:'Survival and support uptime. No unrecorded High Priest shield, taunt or damage reduction is assumed.'});
 add('guardian-late','Late support tank','Paladin','support','tank',{
  interval:.25,preferred:'Archangel',priority:'Preferred',effectSlot:'Weapon',
  notes:'Faster support/proc cadence is a planning preference. Validate survival in the selected encounter; future class skills are not assumed.'});
 add('darklord-arena','Arena tank','Sorcerer','arena','tank',{
  interval:.45,preferred:'Archangel',priority:'Preferred',effectSlot:'Weapon',
  notes:version<2?'Dedicated PvP tank. DEF, HP, EVA and DD; offensive lines have no default reward. PvP skill and unique effects need in-game validation.':'PvP tank. HP has higher default utility than DEF; EVA and DD remain useful. Offensive stats have no default reward. Validate skill and unique effects in game.'});
 add('swordsaint-arena','Arena damage','Berserker','arena','hybrid',{
  damageShare:.7,race:'Primate',preferred:'Demonlord',priority:'Preferred',effectSlot:'Weapon',notes:'Damage-led PvP hybrid; Fury and weapon base are taken from the hunter.'});
 add('executor-arena','Arena damage','Paladin','arena','hybrid',{
  damageShare:.7,race:'Primate',notes:'Preserves the saved PvP purpose. Dark Weapon damage/support interactions are not a full combat simulation.'});
 add('executor-neutral','Flexible damage','Paladin','reserve','hybrid',{
  damageShare:.65,notes:'General PvE or dungeon hybrid. Select a racial or Boss target only for a matching encounter.'});
 add('illusionist-arena','Arena control','Sorcerer','arena','hybrid',{
  race:'Primate',notes:'Control/damage PvP hybrid. Do not add this build to a Chaos formation without checking skill aggro behavior.'});
 add('minstrel-arena','Arena support','Ranger','arena','hybrid',{
  damageShare:.35,race:'Primate',notes:'Support uptime with some PvP damage. Charismatic is situational; healing is not assumed to scale with ATK.'});
 add('minstrel-boss','Boss support','Ranger','support','hybrid',{
  damageShare:.35,race:'Boss',notes:'Phoenix/support uptime and supplementary boss damage. Party buffs are not automatically applied to the whole roster.'});
 add('scout-neutral','General damage','Ranger','reserve','damage',{
  notes:'Neutral damage reserve. Match enemy manually for a specialist build; no unused racial line is rewarded.'});
 add('scout-arena','Scout · arena','Ranger','arena','hybrid',{
  damageShare:.7,race:'Primate',notes:'Selectable Rainfall/Scout PvP direction. Does not change recorded class or skills.'});
 add('evilknight-flex','Flexible attacker','Dark Knight','reserve','hybrid',{
  damageShare:.65,confidence:'Provisional · record skills',notes:'Damage-led neutral default. Record the actual weapon speed and skills; no Equitation or Shadow Strike bonuses are inferred.'});
 add('dragonknight-flex','Durable frontline','Dark Knight','dungeon','hybrid',{
  damageShare:.35,confidence:'Provisional · record skills',notes:'Survival-led neutral default. Record actual weapon speed and skills. Dragon Breath, Piercing Thrust and future evolutions are not assumed.'});
 add('darkknight-boss','Dark Knight · boss','Dark Knight','boss','damage',{
  race:'Boss',confidence:'Provisional · record skills',notes:'Optional boss assignment. No unrecorded skill/Paragon bonuses are added.'});
 add('darkknight-arena','Dark Knight · arena','Dark Knight','arena','hybrid',{
  damageShare:.7,race:'Primate',confidence:'Provisional · record skills',notes:'Optional PvP assignment. Validate the recorded skill and unique equipment combination.'});
 return profiles;
}

function installPhaseProfiles(d){
 const profiles=phaseProfileDefaults(d,2),previous=new Map(phaseProfileDefaults(d,1).map(p=>[p.id,p]));
 for(const next of profiles){
  const saved=d.profiles.find(p=>p.id===next.id);
  if(!saved){d.profiles.push(next);continue;}
  if(!saved.phasePreset||n(saved.presetVersion)>=2)continue;
  const old=previous.get(next.id),strict=saved.shortage==='Strict progress';
  const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b),required=mode=>/^Required [1-4]$/.test(mode);
  const oldCore=Array.isArray(saved.coreTargets)?saved.coreTargets:[],customCore=Array.isArray(saved.coreTargets)&&!same(saved.coreTargets,old.coreTargets);
  // Update only individual fields that still equal their old stock values.
  // Explicit Strict progress keeps its existing requirements and core gates.
  // New fields are supplied only when absent; personal overrides are untouched.
  const update=(target,before,after,path=[])=>{
   for(const [key,value] of Object.entries(after)){
    if(key==='presetVersion')continue;
    const route=[...path,key];
    if(strict&&(key==='coreTargets'||key==='notes'||route[0]==='rules'&&key==='mode'))continue;
    if(customCore&&route[0]==='rules'&&key==='mode'&&oldCore.includes(route[1])&&required(saved.rules?.[route[1]]?.mode))continue;
    if(!Object.prototype.hasOwnProperty.call(before,key)){
     if(target[key]===undefined)target[key]=clone(value);
    }else if(value&&typeof value==='object'&&!Array.isArray(value)&&before[key]&&typeof before[key]==='object'&&!Array.isArray(before[key])&&target[key]&&typeof target[key]==='object'&&!Array.isArray(target[key])){
     update(target[key],before[key],value,route);
    }else if(same(target[key],before[key]))target[key]=clone(value);
   }
  };
  const revised=clone(saved);update(revised,old,next);
  // A changed Required rank expresses a deliberate gate even when its core
  // list was inherited. Retain that member without retaining untouched gates.
  if(!strict&&same(saved.coreTargets,old.coreTargets)&&!same(saved.coreTargets,revised.coreTargets)){
   const deliberate=oldCore.filter(k=>required(saved.rules?.[k]?.mode)&&saved.rules[k].mode!==old.rules?.[k]?.mode);
   if(deliberate.length)revised.coreTargets=[...new Set([...(revised.coreTargets||[]),...deliberate])];
  }
  const changingModes=['EVA','DD'].filter(k=>saved.rules?.[k]?.mode!==revised.rules?.[k]?.mode),changingCore=!same(saved.coreTargets,revised.coreTargets);
  const preservePersonal=entry=>{
   if(entry?.profile!==saved.id||!entry.overrides)return;
   const overrides=entry.overrides,personalStrict=overrides.shortage==='Strict progress';
   for(const k of changingModes){
    const explicitGate=Array.isArray(overrides.coreTargets)&&overrides.coreTargets.includes(k)&&required(saved.rules?.[k]?.mode);
    if(overrides.rules?.[k]?.mode===undefined&&(personalStrict||explicitGate)){
     overrides.rules??={};overrides.rules[k]={...overrides.rules[k],mode:saved.rules[k].mode};
    }
   }
   if(changingCore&&overrides.coreTargets===undefined){
    if(personalStrict)overrides.coreTargets=clone(saved.coreTargets);
    else{
     const deliberate=oldCore.filter(k=>required(overrides.rules?.[k]?.mode));
     if(deliberate.length)overrides.coreTargets=[...new Set([...(revised.coreTargets||[]),...deliberate])];
    }
   }
  };
  // Pin only changing inherited requirements, in active and inactive phases.
  // Explicit Ignore/Maximize modes and an explicit empty core list win.
  for(const hunter of d.hunters||[]){
   preservePersonal(hunter);
   for(const entry of Object.values(hunter.phaseBuilds||{}))preservePersonal(entry);
  }
  Object.assign(saved,revised,{presetVersion:2});
 }
 // v5.12 lowers HP's stock PvE preference. Custom weights (including personal
 // null/zero overrides) and PvP builds keep their previous values. This is an
 // editable policy, not evidence that a hunter has reached sustainable DEF.
 const previousV2=new Map(phaseProfileDefaults(d,2).map(p=>[p.id,p]));
 for(const next of phaseProfileDefaults(d,3)){
  const saved=d.profiles.find(p=>p.id===next.id);
  if(!saved){d.profiles.push(next);continue;}
  if(!saved.phasePreset||n(saved.presetVersion)>=3)continue;
  const old=previousV2.get(saved.id);
  if(combatContext(saved)==='pve'&&next.rules.HP.mode!=='Ignore'){
   if(saved.rules?.HP?.weight===old.rules.HP.weight){
    // A context-only personal PvP edit previously inherited the shared HP
    // weight. Pin that old value before changing the PvE shared default.
    const preservePvp=entry=>{
     if(entry?.profile!==saved.id||entry.overrides?.combatContext!=='pvp'||entry.overrides.rules?.HP?.weight!==undefined)return;
     entry.overrides.rules??={};entry.overrides.rules.HP={...entry.overrides.rules.HP,weight:saved.rules.HP.weight};
    };
    for(const h of d.hunters||[]){preservePvp(h);for(const entry of Object.values(h.phaseBuilds||{}))preservePvp(entry);}
    saved.rules.HP.weight=next.rules.HP.weight;
   }
   if(saved.notes===old.notes)saved.notes=next.notes;
  }
  saved.presetVersion=3;
 }
}

function snapshotHunterBuild(h){
 const result={};
 for(const key of PHASE_BUILD_KEYS)if(h[key]!==undefined)result[key]=clone(h[key]);
 result.profile||='';result.overrides||={};return result;
}
function applyHunterBuild(h,entry){
 h.profile=entry.profile||'';h.overrides=clone(entry.overrides||{});
 for(const k of ['preferred','alternative','priority','effectSlot'])h[k]=entry[k]||'';
 h.minProc=entry.minProc??null;
}
function phaseJobFor(h,d=data){
 const prior=h.legacyBuild?.profile||h.profile||'',p=d.profiles.find(x=>x.id===prior),s=String(h.evolution||prior).toLowerCase();
 if(/inquisitor|holy knight/.test(s))return 'inquisitor';
 if(/dark lord|oppositer/.test(s))return /pvp|arena/.test(prior.toLowerCase())||p?.buildJob==='arena'?'darklord-arena':'darklord-field';
 if(/conjuror|manalord|mana lord/.test(s))return 'conjuror';
 if(/sword saint|duelist/.test(s))return /pvp|arena/.test(prior.toLowerCase())||p?.buildJob==='arena'?'swordsaint-arena':'swordsaint-boss';
 if(/barbarian|battle commander/.test(s))return 'barbarian';
 if(/minstrel/.test(s))return /boss/.test(prior.toLowerCase())?'minstrel-boss':'minstrel-arena';
 if(/arcane archer|deadeye/.test(s))return 'archer';
 if(/scout/.test(s))return /pvp|arena/.test(prior.toLowerCase())?'scout-arena':'scout';
 if(/guardian|high priest/.test(s))return 'guardian';
 if(/executor/.test(s))return p?.race==='Primate'||/pvp|arena/.test(prior.toLowerCase())?'executor-arena':'executor-neutral';
 if(/illusionist|dark whisper/.test(s))return 'illusionist';
 if(/dragon knight|deathbringer/.test(s))return 'dragonknight';
 if(/evil knight|overlord/.test(s))return 'evilknight';
 return '';
}
function phaseDefaultProfileId(h,phase=buildPhase(),d=data){
 const job=phaseJobFor(h,d),simple={inquisitor:'inquisitor-farm',barbarian:'barbarian-dungeon',archer:'archer-boss',scout:'scout-neutral',illusionist:'illusionist-arena',evilknight:'evilknight-flex',dragonknight:'dragonknight-flex'};
 if(job==='conjuror')return PRESET_PREFIX+'conjuror-'+phaseEnemy(d,phase).toLowerCase();
 if(job==='guardian')return PRESET_PREFIX+(['chaos11','chaos21','abyss'].includes(phase)?'guardian-late':'guardian-support');
 if(simple[job])return PRESET_PREFIX+simple[job];
 if(job&&d.profiles.some(p=>p.id===PRESET_PREFIX+job))return PRESET_PREFIX+job;
 return h.legacyBuild?.profile||h.profile||'';
}
function defaultPhaseEntry(h,phase,d){
 return {profile:phaseDefaultProfileId(h,phase,d),overrides:{},preferred:'',alternative:'',priority:'',effectSlot:'',minProc:null,manual:false};
}
function ensureHunterPhases(h,d=data){
 if(!h||h.status==='Empty')return;
 if(!h.legacyBuild)h.legacyBuild=snapshotHunterBuild(h);
 const first=!h.phaseBuilds||typeof h.phaseBuilds!=='object'||Array.isArray(h.phaseBuilds);
 if(first)h.phaseBuilds={};
 for(const phase of BUILD_PHASES){
  const old=h.phaseBuilds[phase.value];
  if(!old||typeof old!=='object'||Array.isArray(old))h.phaseBuilds[phase.value]=defaultPhaseEntry(h,phase.value,d);
  else if(!old.manual){
   const next=phaseDefaultProfileId(h,phase.value,d);
   if(next&&old.profile!==next){old.profile=next;if(phase.value===buildPhase(d))h.profile=next;}
  }
 }
 if(first){
  const current=h.phaseBuilds[buildPhase(d)];
  // Preserve deliberate individual adjustments on first migration, and retain
  // the entire previous build for inspection/reselection. New phase entries are independent.
  if(Object.keys(h.overrides||{}).length)current.overrides=clone(h.overrides);
  const prior=d.profiles.find(p=>p.id===h.profile);
  if(prior&&!prior.phasePreset&&['damage','hybrid','tank'].includes(prior.combatFocus)){
   current.profile=prior.id;current.manual=true;
  }
  for(const k of ['preferred','alternative','priority','effectSlot','minProc'])if(h[k]!==undefined&&h[k]!==''&&h[k]!==null)current[k]=clone(h[k]);
  applyHunterBuild(h,current);
 }
}
function initializePhases(d){
 installPhaseProfiles(d);
 if(!BUILD_PHASES.some(p=>p.value===d.settings.buildPhase))d.settings.buildPhase=({boost:'b30',prepare:'prepare',chaos:'chaos1',balanced:'b30'})[d.settings.allocationStage]||'b30';
 if(!d.settings.phaseEnemies||typeof d.settings.phaseEnemies!=='object'||Array.isArray(d.settings.phaseEnemies))d.settings.phaseEnemies={};
 for(const phase of BUILD_PHASES)d.settings.phaseEnemies[phase.value]=phaseEnemy(d,phase.value);
 const first=!d.settings.phaseProfilesV510;
 for(const h of d.hunters)ensureHunterPhases(h,d);
 if(first){d.settings.previousAllocationStage=d.settings.allocationStage;d.settings.allocationStage=phaseDefinition(d.settings.buildPhase).allocation;d.settings.phaseProfilesV510=true;}
}
function rememberActivePhase(h,d=data){
 ensureHunterPhases(h,d);
 const phase=buildPhase(d),old=h.phaseBuilds?.[phase];
 if(!old)return;
 h.phaseBuilds[phase]={...old,...snapshotHunterBuild(h)};
}
function setBuildPhase(value,d=data){
 if(!BUILD_PHASES.some(p=>p.value===value))return false;
 if(value===buildPhase(d))return false;
 for(const h of d.hunters)if(h.status!=='Empty')rememberActivePhase(h,d);
 d.settings.buildPhase=value;d.settings.allocationStage=phaseDefinition(value).allocation;
 for(const h of d.hunters)if(h.status!=='Empty'){ensureHunterPhases(h,d);applyHunterBuild(h,h.phaseBuilds[value]);}
 return true;
}
function setPhaseEnemy(value,d=data){
 const phase=buildPhase(d);
 if(!phaseDefinition(phase).enemyOptions.includes(value)||value===phaseEnemy(d))return false;
 for(const h of d.hunters)if(h.status!=='Empty')rememberActivePhase(h,d);
 d.settings.phaseEnemies[phase]=value;
 for(const h of d.hunters){
  if(h.status==='Empty'||phaseJobFor(h,d)!=='conjuror'||h.phaseBuilds?.[phase]?.manual)continue;
  h.phaseBuilds[phase].profile=phaseDefaultProfileId(h,phase,d);applyHunterBuild(h,h.phaseBuilds[phase]);
 }
 return true;
}
function setHunterPhaseProfile(h,id,phase=buildPhase(),d=data){
 if(!BUILD_PHASES.some(p=>p.value===phase))return false;
 ensureHunterPhases(h,d);if(phase===buildPhase(d))rememberActivePhase(h,d);
 if(id==='__default__')h.phaseBuilds[phase]=defaultPhaseEntry(h,phase,d);
 else if(id==='')h.phaseBuilds[phase]={...defaultPhaseEntry(h,phase,d),profile:'',manual:true};
 else{
  const p=d.profiles.find(x=>x.id===id);if(!p||(p.cls!=='Any'&&p.cls!==h.cls))return false;
  h.phaseBuilds[phase]={...defaultPhaseEntry(h,phase,d),profile:id,manual:true};
 }
 if(phase===buildPhase(d))applyHunterBuild(h,h.phaseBuilds[phase]);
 return true;
}
function resetHunterPhase(h,d=data){return setHunterPhaseProfile(h,'__default__',buildPhase(d),d);}
function phaseBuildChoices(h,phase=buildPhase(),d=data){
 const saved=h.phaseBuilds?.[phase]?.profile;
 const useful=p=>p.phasePreset||p.id===h.profile||p.id===saved||p.id===h.legacyBuild?.profile||!/^Future|^Custom/.test(p.id)&&Object.values(p.goals||{}).some(Number);
 return d.profiles.filter(p=>(p.cls==='Any'||p.cls===h.cls)&&useful(p))
  .sort((a,b)=>Number(!!b.phasePreset)-Number(!!a.phasePreset)||phaseProfileLabel(a,d).localeCompare(phaseProfileLabel(b,d)))
  .map(p=>({value:p.id,label:phaseProfileLabel(p,d)+(p.phasePreset?'':' · saved')}));
}
function phasePriority(h,p,phase=buildPhase()){
 // Return stored strength (5 highest), not the displayed rank. Encounter-specific
 // custom profiles are respected; this only supplies stock phase defaults.
 const job=p?.buildJob;
 let rank=4;
 if(job==='arena')rank=5;
 else if(phase==='b30')rank=job==='farm'?1:job==='field-tank'?2:['field-damage','boss'].includes(job)?3:4;
 else if(phase==='prepare')rank=job==='field-tank'?1:job==='field-damage'?2:['farm','boss'].includes(job)?3:4;
 else if(phase==='chaos1')rank=job==='field-tank'?1:job==='field-damage'?2:job==='boss'?3:4;
 else if(['chaos11','chaos21'].includes(phase))rank=job==='field-tank'?1:['field-damage','boss'].includes(job)?2:job==='support'?3:4;
 else if(phase==='abyss')rank=['field-tank','field-damage'].includes(job)?1:job==='boss'?2:job==='support'?3:4;
 return 6-rank;
}
function phaseRows(h,d=data){
 ensureHunterPhases(h,d);
 return BUILD_PHASES.map(def=>{
  const entry=def.value===buildPhase(d)?{...h.phaseBuilds[def.value],...snapshotHunterBuild(h)}:h.phaseBuilds[def.value];
  const p=d.profiles.find(x=>x.id===entry.profile);
  const override=entry.overrides||{},specific=override.stagePriorities?.[def.allocation];
  const custom=specific==='auto'?null:specific??override.teamPriority;
  const presetPriority=p?.stagePriorities?.[def.allocation];
  const strength=custom!=null?tier(custom):presetPriority!=null&&presetPriority!=='auto'?tier(presetPriority):p?.phasePreset?phasePriority(h,p,def.value):templatePriority(p,h,def.allocation);
  return {phase:def.value,label:def.label,profile:entry.profile,profileLabel:phaseProfileLabel(p?{...p,...override}:null,d),defaultProfileLabel:phaseProfileLabel(phaseDefaultProfileId(h,def.value,d),d),priority:priorityRank(strength),automatic:!entry.manual};
 });
}
