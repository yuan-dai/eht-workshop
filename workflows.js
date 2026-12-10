'use strict';

// Primary workflows. Existing data keys and calculation functions are retained.
let guideSlot='Armor',guideClass='';
function gearLine(i,sub){
  return `<button class="gearline" data-act="item:${e(i.id)}"><div class="row between"><strong>${e(gearTitle(i))}</strong>${i.locked?'<span class="tag">Locked</span>':''}</div><div class="row between item-meta"><small>${e(sub||i.slot)}</small><span class="gear-location">${e(who(i.owner))}</span></div>${chips(i)}</button>`;
}

function rollRows(kind){
  return draft[kind].map((r,j)=>`<div class="roll">${choices([{value:'',label:kind==='stats'?'Stat':'Effect'},...new Set([...(kind==='stats'?statNames():effectNames()),...(r.type?[r.type]:[])])],r.type,(kind==='stats'?'Stat':'Effect')+' '+(j+1),`data-roll="${kind}:${j}:type"`)}<input aria-label="${kind==='stats'?'Stat':'Effect'} ${j+1} percentage" data-roll="${kind}:${j}:roll" type="number" step="any" inputmode="decimal" placeholder="%" value="${e(r.roll??'')}" autocomplete="off"><button class="icon plain" data-act="remove:${kind}:${j}" aria-label="Remove ${kind==='stats'?'stat':'effect'} ${j+1}">×</button></div>`).join('');
}

function recordView(edit=false){
  const d=draft;
  const customBase=d.slot==='Weapon';
  return card(`<div class="record-context grid2"><label class="field"><span>Equipment</span>${choices(SLOTS,d.slot,'Equipment type','data-draft="slot"')}</label>${field('Tier','tier',d.tier,[...new Set([...TIERS,d.tier])])}</div>${d.slot==='Weapon'?`<div class="${customBase?'grid2':'stack'}">${field('Class','cls',d.cls,[{value:'',label:'Choose class'},...CLASSES])}${customBase?field('ATK SPD · s','base',d.base||null,null,'number'):''}</div>`:''}<div class="form-header"><span>Stats</span><span>%</span><span></span></div>${rollRows('stats')}${d.effects.length?`<h3>Effects</h3>${rollRows('effects')}`:''}<div class="row between craft-add-row">${button('+ Stat','add:stats','plain')}${button('+ Effect','add:effects','plain')}</div><details><summary>Details</summary><div class="stack">${field('Name','name',d.name)}${d.slot==='Weapon'&&!customBase?field('ATK SPD · s','base',d.base||null,null,'number'):''}<div class="grid3">${['enhance','sacred','improve'].map(k=>field(k[0].toUpperCase()+k.slice(1),k,d[k],null,'number')).join('')}</div>${['main','virtue','unique','notes'].map(k=>field(k[0].toUpperCase()+k.slice(1),k,d[k])).join('')}</div></details>`,'craft-entry')+
    `<div class="footer craft-footer"><div id="evaluation" aria-live="polite" aria-atomic="true"></div><div class="craft-actions"><button id="skipItem" data-act="${edit?'back':'skipCraft'}">${edit?'Cancel':'Discard'}</button><button class="primary" id="saveItem" data-act="saveItem">${edit?'Save changes':'Save'}</button></div></div>`;
}

function craftDecision(item){
  return fastCraftDecision(item);
}

function updateEvaluation(){
  const el=$('evaluation'),primary=$('saveItem');
  if(!el||!primary)return;
  const show=html=>{if(el.innerHTML!==html)el.innerHTML=html;};
  // Recommendation never changes either action: Save always saves, Discard
  // only clears this unsaved entry. Validation happens when Save is pressed.
  primary.disabled=false;
  try{
    const item=cleanDraft();
    if(editId){show('');return;}
    const verdict=craftDecision(item),discard=verdict.kind==='dismantle',review=verdict.kind==='review';
    show(`<div class="craft-verdict ${discard?'bad':review?'warn':'good'}"><span aria-hidden="true">${discard?'×':review?'·':'✓'}</span><strong>${e(verdict.label)}</strong></div>`);
  }catch(err){
    const hasValue=[...draft.stats,...draft.effects].some(r=>r.roll!==null&&r.roll!=='');
    show(hasValue?`<small class="muted">${e(err.message)}</small>`:'');
  }
}

function resetCraft(){
  clearTimeout(evalTimer);
  const previous=clone(draft),next=newDraft(draft.slot,draft.cls,draft.tier);
  // Preserve equipment context; every new item starts with blank stats.
  draft=next;
  draftDirty=false;
  rememberDraft();
  render();
  toast('Discarded',()=>{
    if(draftDirty||editId)return toast('Finish the current item first.');
    draft=previous;draftDirty=true;render();
  });
}

function craftNext(){
  saveItem();
}

function craftView(){
  return heading('Craft','',button('Guide','craftGuide','plain small'))+recordView();
}

function craftGuideView(){
  return heading('Craft guide')+
    card(`<div class="${guideSlot==='Weapon'?'grid2':'stack'}"><label class="field"><span>Equipment</span>${choices(SLOTS,guideSlot,'Equipment type','data-guide="slot"')}</label>${guideSlot==='Weapon'?`<label class="field"><span>Class</span>${choices([{value:'',label:'Any class'},...CLASSES],guideClass,'Weapon class','data-guide="cls"')}</label>`:''}</div><div class="grid2">${choices([{value:'3',label:'3 stats'},{value:'2',label:'2 stats'},{value:'all',label:'All combinations'},{value:'needed',label:'Upgrades'},{value:'effect',label:'With effects'}],filterMode,'Guide filter','id="filterMode"')}<label class="check"><input id="hideChecked" type="checkbox" ${hideChecked?'checked':''}>Hide checked</label></div><input id="filterQuery" type="search" placeholder="Find stats or hunters" aria-label="Find guide combinations" value="${e(filterQuery)}">`)+`<div id="filterList"></div>`;
}

function gearView(){
  const locations=[{value:'All',label:'All locations'},{value:'Storage',label:'Storage'},{value:'Equipped',label:'Equipped'},...data.hunters.filter(h=>h.status!=='Empty').map(h=>({value:h.id,label:who(h.id)}))];
  return heading('Gear',`${validItems().length} items`,button('+ Add','newGear','small plain'))+
    `<div class="stack"><input id="invQuery" type="search" placeholder="Search gear" aria-label="Search gear" value="${e(invQuery)}"><div class="grid2">${choices([{value:'All',label:'All slots'},...SLOTS],invSlot,'Equipment slot','id="invSlot"')}${choices(locations,invOwner,'Location','id="invOwner"')}</div><div class="inventory-toolbar"><small id="gearCount"></small>${choices([{value:'new',label:'Newest'},{value:'old',label:'Oldest'},{value:'best',label:'Best upgrade'}],invSort,'Sort equipment','id="invSort" class="sort-control"')}</div></div><div class="stack" id="gearList"></div>`;
}

function renderGearList(){
  const root=$('gearList');if(!root)return;
  let items=visibleGear();
  if(invSort==='best'){
    const cs=contexts();
    items=items.map(i=>({i,r:evaluate(i,cs,[])})).sort((a,b)=>vcmp(b.r.best?.objectiveDelta||ZERO(),a.r.best?.objectiveDelta||ZERO())).map(x=>x.i);
  }
  if($('gearCount'))$('gearCount').textContent=items.length+' item'+(items.length===1?'':'s');
  root.innerHTML=card(items.slice(0,invPage*40).map(i=>gearLine(i)).join('')||'<div class="empty">No matching gear.</div>','tight')+
    (items.length>invPage*40?button('Show more','moreGear','full'):'');
  wireActions(root);
}

function itemView(){
  const i=data.items.find(x=>x.id===arg);
  if(!i)return heading('Item not found')+button('Back','back','full');
  return heading(gearTitle(i),[i.slot,i.tier,i.cls].filter(Boolean).join(' · '),button(i.locked?'Unlock':'Lock','lock','plain small'))+
    card(chips(i)+`<div class="row between item-meta"><small>Location</small><strong>${e(who(i.owner))}</strong></div>${i.locked?(i.owner?button('Unequip','unequip:'+i.id,'full'):''):`<div class="item-actions grid2">${button(i.owner?'Move':'Equip','assign:'+i.id,'primary')}${i.owner?button('Unequip','unequip:'+i.id):button('Edit','edit:'+i.id)}</div>`}`)+
    card(`${i.owner&&!i.locked?link('Edit stats','','edit:'+i.id):''}<details class="item-details"><summary>Details</summary><div class="stack"><small>${e(dateLabel(i))}</small>${['main','virtue','unique','notes'].filter(k=>i[k]).map(k=>`<p class="muted"><b>${e(k[0].toUpperCase()+k.slice(1))}</b> · ${e(i[k])}</p>`).join('')}<small>Enhance ${n(i.enhance)} · Sacred ${n(i.sacred)} · Improve ${n(i.improve)}</small>${i.locked?'':button('Delete item','delete:'+i.id,'danger full')}</div></details>`);
}

function assignView(){
  const i=data.items.find(x=>x.id===arg);if(!i)return heading('Item not found');
  const map=eqMap(),hs=data.hunters.filter(h=>h.status!=='Empty'&&(i.slot!=='Weapon'||i.cls===h.cls));
  return heading('Equip',gearTitle(i))+card(hs.map(h=>link(h.name||h.id,i.owner===h.id?'Equipped':(map[h.id]||[]).some(x=>x.slot===i.slot)?'Replaces '+gearTitle(map[h.id].find(x=>x.slot===i.slot)):h.evolution||h.cls,equipAction(i.id,h.id))).join('')||'<div class="empty">No compatible hunters.</div>','tight');
}

function assignmentUndo(previous,message){
  const stamp=version;
  toast(message,()=>{
    if(version!==stamp)return toast('Equipment has changed.');
    const owners=new Map(previous);
    for(const i of data.items)if(owners.has(i.id))i.owner=owners.get(i.id);
    updateEmpty(data.hunters.map(h=>h.id));
    change();render();toast('Restored');
  });
}

function unequipItem(id){
  const i=data.items.find(x=>x.id===id);
  if(!i||!i.owner)return;
  if(i.locked&&!confirm('Unequip this locked item? It will stay locked in storage.'))return;
  const previous=[[i.id,i.owner]],owner=i.owner;
  i.owner='';updateEmpty([owner]);change();render();
  assignmentUndo(previous,'Moved to storage');
}

function toggleLock(id){
  const i=data.items.find(x=>x.id===id);if(!i)return;
  i.locked=!i.locked;change();render();toast(i.locked?'Locked':'Unlocked');
}

function equip(id,owner){
  if(!owner)return unequipItem(id);
  const i=data.items.find(x=>x.id===id),h=actualOwner(owner);
  if(!i)return toast('Item not found.');
  if(!h||h.status==='Empty'||i.slot==='Weapon'&&i.cls!==h.cls)return toast('Incompatible hunter.');
  const replaced=data.items.filter(x=>x.owner===owner&&x.slot===i.slot&&x.id!==id);
  if(i.owner===owner&&!replaced.length)return toast('Already equipped.');
  if(i.locked||replaced.some(x=>x.locked))return toast('Unlock this slot’s equipment first.');
  if(i.owner&&i.owner!==owner&&!confirm('Move '+gearTitle(i)+' from '+who(i.owner)+' to '+who(owner)+'?'))return;
  const previous=[[i.id,i.owner],...replaced.map(x=>[x.id,x.owner])],oldOwner=i.owner;
  for(const old of replaced)old.owner='';
  i.owner=owner;updateEmpty([oldOwner,owner]);change();
  if(route==='assign'||route==='hunterSlot')back();else render();
  assignmentUndo(previous,'Equipped to '+who(owner));
}

function hunterSlotView(){
  const {h,slot}=slotContext();
  if(!h||!SLOTS.includes(slot))return heading('Slot not found');
  const current=validItems().filter(i=>i.owner===h.id&&i.slot===slot),locked=current.some(i=>i.locked);
  return heading(slot,h.name||h.id)+
    (current.length?card(current.map(i=>`<div class="hunter-gear-row"><button class="hunter-gear-main" data-act="item:${e(i.id)}"><span class="slot-name">Current${i.locked?' · Locked':''}</span><strong class="gear-name">${e(gearTitle(i))}</strong>${chips(i)}</button><div class="hunter-gear-actions">${button(i.locked?'Unlock':'Unequip',i.locked?'lock:'+i.id:'unequip:'+i.id,'small plain')}</div></div>`).join(''),'tight'):'')+
    (h.status==='Empty'?'<div class="empty">Set up this hunter first.</div>':locked?'<small>Unlock current gear to replace it.</small>':
      `<div class="stack"><input id="pickQuery" type="search" placeholder="Find equipment" aria-label="Find equipment" value="${e(pickQuery)}">${choices([{value:'storage',label:'Storage'},{value:'all',label:'All locations'}],pickScope,'Equipment source','id="pickScope"')}</div><div class="stack" id="pickList"></div>`);
}

function renderPicker(){
  const root=$('pickList');if(!root)return;
  const {h,slot}=slotContext(),query=pickQuery.trim().toLowerCase();
  const items=validItems().filter(i=>i.owner!==h.id&&i.slot===slot&&(slot!=='Weapon'||i.cls===h.cls)&&(pickScope==='all'||!i.owner)&&
    (!query||[gearTitle(i),who(i.owner),...i.stats.map(r=>r.type+' '+r.roll),...i.effects.map(r=>r.type+' '+r.roll)].join(' ').toLowerCase().includes(query)))
    .sort((a,b)=>Number(!!a.locked)-Number(!!b.locked)||Number(!!a.owner)-Number(!!b.owner)||(savedTime(b)??0)-(savedTime(a)??0));
  root.innerHTML=card(items.slice(0,pickPage*40).map(i=>`<button class="slotrow" data-act="${e(i.locked?'item:'+i.id:equipAction(i.id,h.id))}"><div class="row between"><strong>${e(gearTitle(i))}</strong><small>${i.locked?'Locked':'Equip'} ›</small></div><span class="gear-location">${e(who(i.owner))}</span>${chips(i)}</button>`).join('')||'<div class="empty">No matching equipment.</div>','tight')+
    (items.length>pickPage*40?button('Show more','morePicker','full'):'');
  wireActions(root);
}

function buildFocusLabel(p){return ({damage:'Damage',hybrid:'Hybrid',tank:'Tank'})[p?.combatFocus]||(p?.role==='Tank'?'Tank':'Damage');}
function phaseControls(disabled=''){
 const phase=buildPhase(),definition=phaseDefinition(phase);
 return `<div class="phase-controls"><label class="field"><span>Build phase</span>${choices(BUILD_PHASES,phase,'Build phase',`data-build-phase ${disabled}`)}</label>${phase!=='b30'?`<label class="field"><span>Farm enemy</span>${choices(definition.enemyOptions||['Demon','Undead','Animal','Primate'],phaseEnemy(),'Farm enemy',`data-phase-enemy ${disabled}`)}</label>`:''}${definition.hint?`<small class="phase-hint">${e(definition.hint)}</small>`:''}</div>`;
}
function phaseDefaultsEditor(h){
 return `<details class="phase-defaults"><summary>Phase builds</summary><div class="stack">${phaseRows(h).map(row=>`<label class="field"><span>${e(row.label)}${row.phase===buildPhase()?' · Current':''}<small>P${e(row.priority)}</small></span>${choices([{value:'__default__',label:'Auto · '+row.defaultProfileLabel},...phaseBuildChoices(h,row.phase)],row.automatic?'__default__':row.profile,'Build for '+row.label,`data-phase-profile="${e(row.phase)}" data-phase-hunter="${e(h.id)}"`)}</label>`).join('')}</div></details>`;
}

function huntersView(){
 const count=data.hunters.length;
 return heading('Hunters',count+' in roster',button('+ Add','addHunter','small plain'))+
 card(phaseControls(worker?'disabled':''),'phase-card')+
 (reordering?`<div class="row between"><small>Move hunters up or down</small>${button('Done','reorderHunters','small plain')}</div>`:
 `<div class="row"><input id="hunterQuery" type="search" placeholder="Find hunter" aria-label="Find hunter" value="${e(hQuery)}">${button('Calibrate','calibrate','small')}</div>${count>1?`<div class="row between roster-tools"><small>Manual order</small>${button('Reorder','reorderHunters','plain small')}</div>`:''}`)+
 `<div class="card tight" id="hunterList">${hunterList()||'<div class="empty">Add your first hunter.</div>'}</div>`;
}
function hunterEquipment(h,m){
  return SLOTS.map(slot=>{
    const assigned=m.items.filter(i=>i.slot===slot),target='hunterSlot:'+encodeURIComponent(h.id)+':'+slot;
    if(!assigned.length)return `<button class="hunter-gear-main empty-slot" data-act="${e(target)}"><span class="slot-name">${e(slot)}</span><span class="row between"><span class="muted">Empty</span><span class="chev">＋</span></span></button>`;
    return assigned.map(i=>`<div class="hunter-gear-row"><button class="hunter-gear-main" data-act="${e(target)}" aria-label="Change ${e(slot)} for ${e(h.name||h.id)}"><span class="slot-name">${e(slot)}${i.locked?' · Locked':''}</span><strong class="gear-name">${e(!i.name||i.name===i.tier+' '+slot?i.tier:gearTitle(i))}</strong>${chips(i)}</button><div class="hunter-gear-actions"><button class="plain small" data-act="unequip:${e(i.id)}" aria-label="Unequip ${e(slot)} from ${e(h.name||h.id)}">Unequip</button></div></div>`).join('');
  }).join('');
}

function hunterView(){
  const h=actualOwner(arg);if(!h)return heading('Hunter not found');
  const m=model(h,eqMap()[h.id]||[]),p=profile(h);
  return heading(h.name||'New hunter',[h.evolution||h.cls||'Unconfigured',h.characteristic||'Ordinary',h.status==='Planned'?'Planned':'',p?'P'+priorityRank(p.teamPriority||1):''].filter(Boolean).join(' · '),button('Edit','editHunter:'+h.id,'small plain'))+
    card(`<div class="hunter-build-summary"><div><small>${e(phaseName())}</small><strong>${e(phaseProfileLabel(p)||'Choose build')}</strong></div><span class="priority-badge">${e(buildFocusLabel(p))}</span></div>`+metrics(m,h)+(characteristicSummary(h)?`<small class="characteristic-summary">${e(characteristicSummary(h))}${CHARACTERISTICS[h.characteristic]?.party?' · not applied automatically':''}</small>`:'')+`<details class="target-details"><summary>Targets <small>${m.metCount} / ${m.requiredCount}</small></summary><div class="stack">${reqs(m)||'<small>No targets set.</small>'}${statsTable(m)}</div></details><div class="grid2 profile-actions">${button('Build & targets','targets:'+h.id)}${button('Calibrate','calibrate:'+h.id)}</div>`,'hunter-overview')+
    `<div class="row between"><h2>Equipment</h2><small>${SLOTS.length-m.empty.length} / ${SLOTS.length}</small></div>`+
    card(hunterEquipment(h,m),'tight')+
    card(link('Runes & bonuses','','bonuses:'+h.id),'tight');
}

function reqs(m){
  return (m.requirements||m.req||[]).map(r=>`<div class="req"><span>${e(r.key==='DD'?'DD chance':r.label||r.key)}</span><b class="${r.met?'good':'warn'}">${r.key==='ASPD'?(m.planningWithoutWeapon?'Needs weapon':m.interval===null?'Unknown':f(m.berserker?m.beforeFury:m.interval)+' / '+f(m.berserker?m.beforeFuryTarget:m.target)+' s'):r.key==='Effect'?(r.met?'✓':'Missing'):r.key==='Lifesteal'?f(n(m.final?.Lifesteal))+' / '+f(n(m.sustainTarget))+'%':f(gearPool(r.key,n(m.total[r.key])))+' / '+f(n(m.goals[r.key]))+'%'}</b></div>`).join('');
}

function statsTable(m){
  return `<div class="statrow muted"><span>Gear + runes</span><span>Total</span><span>Excess</span></div>${statNames().filter(k=>n(m.total[k])||n(m.goals[k])).map(k=>`<div class="statrow"><span>${e(k)}</span><span>${pct(n(m.total[k]))}</span><span class="${m.wasted[k]>EPS?'warn':''}">${pct(n(m.wasted[k]))}</span></div>`).join('')}<div class="statrow"><span>Total lifesteal</span><span>${pct(n(m.final?.Lifesteal))}</span><span class="muted">Incl. pet</span></div>`;
}

function optimizeView(){
  const cs=contexts(),items=validItems(),disabled=worker?'disabled':'';
  return heading('Optimize',`${cs.length} hunters · ${items.length} items`)+
    card(`${phaseControls(disabled)}<label class="field"><span>Mode</span>${choices(OPT_MODES,runMode,'Assignment mode',`data-key="mode" ${disabled}`)}</label><small id="modeHint">${e(OPT_HINTS[runMode])}</small><details><summary id="depthSummary">Search · ${e(depthLabel(runDepth))}</summary><label class="field"><span>Depth</span>${choices([{value:2,label:'Quick · 2'},{value:5,label:'Thorough · 5'},{value:10,label:'Maximum · 10'}],runDepth,'Search depth',`data-key="depth" ${disabled}`)}</label></details><div id="runStatus">${runText?`<small>${e(runText)}</small>`:''}</div>${worker?`<progress id="progress" max="1" value="${runFraction}"></progress>${button('Stop & review','stop','full')}`:button('Find best setup','run','primary full')}`)+
    (plan?planSummary():'')+(undo?button('Undo last equip','undo','plain full'):'')+
    card(link('Hunter priorities','1 = highest','priorities'),'tight');
}

function planSummary(){
 const checked=checkPlan(plan);
 if(!checked)return card('<h2>Plan expired</h2><small>Run Optimize again.</small>');
 if(!plan.changes.length)return card('<h2>No improvement found</h2>');
 return `<div class="row between"><h2>Recommended sets</h2><small>${checked.rows.length} hunters</small></div>`+
 card(checked.rows.sort((a,b)=>b.after.teamPriority-a.after.teamPriority).map(r=>link(r.h.name||'Hunter',`${r.before.metCount} → ${r.after.metCount} targets · ${SLOTS.length-r.after.empty.length}/8 gear`,'reviewHunter:'+r.h.id)).join(''),'tight');
}
function reviewView(){return heading('Recommended sets')+planSummary();}

function settingsView(){
  return heading('Settings')+card(link('Shared bonuses','Index, guild & pet','buffs')+link('Build templates','','templates')+link('Calculations','','advanced')+link('Backup & restore',saveState,'backup'),'tight')+
    '<small>EHT Workshop 5.13</small>';
}

function buffsView(){
  const bonuses=data.settings.permanentBonuses;
  return heading('Bonuses')+
    card(`<div class="row between"><h2>Costume Index</h2>${button('Import','importIndex','small plain')}</div><div class="grid2">${BONUS_STATS.map(k=>field(k+' %','index:'+k,bonuses.index[k]??0,null,'number')).join('')}</div>`)+
    card(`<h2>Guild</h2><div class="grid2">${['CRIT','EVA','HP','ATK','DEF'].map(k=>field(k+' %','guild:'+k,bonuses.guild[k],null,'number')).join('')}${field('ASPD %','setting:guild',data.settings.guild,null,'number')}</div>`)+
    card(`<h2>Vampire Bat</h2>${field('Lifesteal %','setting:petLifesteal',data.settings.petLifesteal??10,null,'number')}`)+
    card(`<details><summary>Technique defaults</summary><div class="grid2">${['CRIT','EVA','HP','ATK','DEF'].map(k=>field(k+' %','secret:'+k,bonuses.secret[k],null,'number')).join('')}${field('ASPD %','setting:defaultSecretASPD',data.settings.defaultSecretASPD,null,'number')}</div><small>Individual CRIT/EVA values override these defaults.</small></details>`);
}

function buildEditor(p,h){
  const isHunter=!!h,rank=priorityRank(p.teamPriority||1),focus=p.combatFocus||(p.role==='Tank'?'tank':'damage');
  const stats=statNames().filter(k=>k!=='ASPD'&&k!=='Lifesteal'),common=stats.filter(k=>['CRIT','EVA'].includes(k)||n(p.goals[k])>0),other=stats.filter(k=>!common.includes(k));
  const goal=k=>field(k+' %','goal:'+k,p.goals[k]||0,null,'number');
  const showLifesteal=statRule(p,'Lifesteal').mode!=='Ignore'&&combatFocus(p).survivalShare>0;
  const stage=h?.overrides?.stagePriorities?.[allocationStage()];
  return card(`${isHunter?field('Build · '+phaseName(),'template',h.profile,phaseBuildChoices(h)):field('Phase','stage',p.stage)}<div class="grid2">${field('Focus','combatFocus',focus,[{value:'damage',label:'Damage'},{value:'hybrid',label:'Hybrid'},{value:'tank',label:'Tank'}])}${field('Enemy','race',p.race,['Neutral',...RACES])}</div>${isHunter?phaseDefaultsEditor(h):''}`)+
    card(`<h2>Targets</h2>${field(h?.cls==='Berserker'||p.cls==='Berserker'?'Before Fury · s':'Attack interval · s','interval',h?.cls==='Berserker'?p.interval*beforeFuryFactor(h):p.cls==='Berserker'?p.interval*4:p.interval,null,'number')}<small>Gear + runes</small><div class="grid2">${common.map(goal).join('')}</div>${other.length?`<details><summary>Other targets</summary><div class="grid2">${other.map(goal).join('')}</div></details>`:''}${showLifesteal?field('Total lifesteal %','goal:Lifesteal',lifestealTarget(p),null,'number'):''}`)+
    card(`<h2>Effect</h2><div class="grid2">${field('Preferred','preferred',h?.preferred||p.preferred,['None',...effectNames()])}${field('Importance','priority',h?.priority||p.priority,['Ignore','Optional','Preferred','Required'])}</div><details><summary>Effect options</summary>${field('Alternative','alternative',h?.alternative||p.alternative,['None',...effectNames()])}<div class="grid2">${field('Slot','effectSlot',h?.effectSlot||p.effectSlot,['Any',...SLOTS])}${field('Minimum %','minProc',h?.minProc??p.minProc,null,'number')}${field('Rank','effectRank',p.effectRank,[1,2,3,4])}</div><label class="check"><input type="checkbox" data-key="avoid" ${p.avoid?'checked':''}>Avoid Taunt / Stun</label></details>`)+
    card(`<details><summary>Priorities & weights</summary><div class="stack">${isHunter?field('Hunter priority','stageRank',stage!=null&&stage!=='auto'?priorityRank(stage):'auto',[{value:'auto',label:'Auto · P'+rank},...Array.from({length:5},(_,j)=>({value:j+1,label:'P'+(j+1)}))]):field('Priority','teamRank',rank,['1','2','3','4','5'])}${field('Target policy','shortage',p.shortage||'Balanced progress',[{value:'Balanced progress',label:'Combat value'},{value:'Strict progress',label:'Strict targets'},{value:'Combat output',label:'Combat output'}])}${field('Defense style','combatContext',combatContext(p),[{value:'pve',label:'PvE · DEF'},{value:'pvp',label:'PvP · HP'}])}${focus==='hybrid'?field('Damage share · 0–1','damageShare',p.damageShare??0.5,null,'number'):''}${field('Racial focus','focus',p.focus,null,'number')}${statNames().map(k=>`<div class="rule"><strong>${e(k)}</strong><div class="grid2">${field('Priority','rule:'+k,statRule(p,k).mode,RULE_MODES)}${field('Weight','weight:'+k,p.rules?.[k]?.weight??null,null,'number')}</div></div>`).join('')}${isHunter?button('Reset this phase','resetOverrides','danger full'):''}</div></details>`);
}
