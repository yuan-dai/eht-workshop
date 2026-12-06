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

function huntersView(){
  const count=data.hunters.filter(h=>h.status!=='Empty').length;
  return heading('Hunters',count+' in roster',button('+ Add','addHunter','small plain'))+
    `<div class="row"><input id="hunterQuery" type="search" placeholder="Find hunter" aria-label="Find hunter" value="${e(hQuery)}">${button('Calibrate','calibrate','small')}</div><div class="card tight" id="hunterList">${hunterList()||'<div class="empty">Add your first hunter.</div>'}</div>`+
    button(showEmpty?'Hide empty slots':'Show empty slots','toggleEmpty','plain');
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
    card(metrics(m,h)+(characteristicSummary(h)?`<small class="characteristic-summary">${e(characteristicSummary(h))}${CHARACTERISTICS[h.characteristic]?.party?' · not applied automatically':''}</small>`:'')+`<details class="target-details"><summary>Targets <small>${m.metCount} / ${m.requiredCount}</small></summary><div class="stack">${reqs(m)||'<small>No targets set.</small>'}${statsTable(m)}</div></details><div class="grid2 profile-actions">${button('Edit targets','targets:'+h.id)}${button('Calibrate','calibrate:'+h.id)}</div>`,'hunter-overview')+
    `<div class="row between"><h2>Equipment</h2><small>${SLOTS.length-m.empty.length} / ${SLOTS.length}</small></div>`+
    card(hunterEquipment(h,m),'tight')+
    card(link('Runes & bonuses','','bonuses:'+h.id),'tight');
}

function reqs(m){
  return (m.requirements||m.req||[]).map(r=>`<div class="req"><span>${e(r.key==='DD'?'DD chance':r.label||r.key)}</span><b class="${r.met?'good':'warn'}">${r.key==='ASPD'?(m.planningWithoutWeapon?'Needs weapon':m.interval===null?'Unknown':f(m.berserker?m.beforeFury:m.interval)+' / '+f(m.berserker?m.beforeFuryTarget:m.target)+' s'):r.key==='Effect'?(r.met?'✓':'Missing'):f(gearPool(r.key,n(m.total[r.key])))+' / '+f(n(m.goals[r.key]))+'%'}</b></div>`).join('');
}

function statsTable(m){
  return `<div class="statrow muted"><span>Gear + runes</span><span>Total</span><span>Excess</span></div>${statNames().filter(k=>n(m.total[k])||n(m.goals[k])).map(k=>`<div class="statrow"><span>${e(k)}</span><span>${pct(n(m.total[k]))}</span><span class="${m.wasted[k]>EPS?'warn':''}">${pct(n(m.wasted[k]))}</span></div>`).join('')}`;
}

function optimizeView(){
  const cs=contexts(),items=validItems(),stage=allocationStage(),disabled=worker?'disabled':'';
  return heading('Optimize',`${cs.length} hunters · ${items.length} items`)+
    card(`<label class="field"><span>Progression</span>${choices(STAGES.map(s=>({value:s.value,label:({boost:'Boost / B30',prepare:'Prepare for Chaos',chaos:'Chaos',balanced:'Balanced'})[s.value]})),stage,'Progression',`id="stage" ${disabled}`)}</label><label class="field"><span>Mode</span>${choices(OPT_MODES,runMode,'Assignment mode',`data-key="mode" ${disabled}`)}</label><small id="modeHint">${e(OPT_HINTS[runMode])}</small><details><summary id="depthSummary">Search · ${e(depthLabel(runDepth))}</summary><label class="field"><span>Depth</span>${choices([{value:2,label:'Quick · 2'},{value:5,label:'Thorough · 5'},{value:10,label:'Maximum · 10'}],runDepth,'Search depth',`data-key="depth" ${disabled}`)}</label></details><div id="runStatus">${runText?`<small>${e(runText)}</small>`:''}</div>${worker?`<progress id="progress" max="1" value="${runFraction}"></progress>${button('Stop & review','stop','full')}`:button('Find best setup','run','primary full')}`)+
    (plan?planSummary():undo?card(button('Undo last setup','undo','full')):'')+
    card(link('Hunter priorities','1 = highest','priorities'),'tight')+
    card(`<details><summary>Equipment coverage</summary><div class="grid3"><div class="metric"><small>Equipped</small><b>${items.filter(i=>i.owner).length}</b></div><div class="metric"><small>Storage</small><b>${items.filter(i=>!i.owner).length}</b></div><div class="metric"><small>Locked</small><b>${items.filter(i=>i.locked).length}</b></div></div></details>`);
}

function planSummary(){
  const checked=checkPlan(plan),moves=plan.changes.length,unmet=checked?checked.rows.reduce((sum,r)=>sum+r.after.requiredCount-r.after.metCount,0):0;
  return card(`<div class="row between"><h2>${moves?'Setup ready':'No improvement found'}</h2>${moves?`<strong>${moves} moves</strong>`:''}</div>${moves?`<small>${checked?checked.rows.length:0} hunters${unmet?' · '+unmet+' unmet target'+(unmet===1?'':'s'):''}</small>${button('Review setup','review','primary full')}`:''}`);
}

function reviewView(){
  const checked=checkPlan(plan);
  if(!checked||!plan.changes.length)return heading('No pending setup')+button('Back','back','primary');
  return heading('Review setup',`${plan.changes.length} moves`)+
    card(checked.rows.sort((a,b)=>b.after.teamPriority-a.after.teamPriority).map(r=>link(r.h.name||r.h.id,`${r.before.metCount} → ${r.after.metCount} targets · ${SLOTS.length-r.before.empty.length} → ${SLOTS.length-r.after.empty.length} gear`,'reviewHunter:'+r.h.id)).join(''),'tight')+
    `<small>Apply here, then match the equipment in-game.</small><div class="footer">${button('Apply setup','apply','primary')}</div>`;
}

function settingsView(){
  return heading('Settings')+card(link('Shared bonuses','Index & guild','buffs')+link('Build templates','','templates')+link('Calculations','','advanced')+link('Backup & restore',saveState,'backup'),'tight')+
    '<small>EHT Workshop 5.7</small>';
}

function buffsView(){
  const bonuses=data.settings.permanentBonuses;
  return heading('Bonuses')+
    card(`<div class="row between"><h2>Costume Index</h2>${button('Import','importIndex','small plain')}</div><div class="grid2">${BONUS_STATS.map(k=>field(k+' %','index:'+k,bonuses.index[k]??0,null,'number')).join('')}</div>`)+
    card(`<h2>Guild</h2><div class="grid2">${['CRIT','EVA','HP','ATK','DEF'].map(k=>field(k+' %','guild:'+k,bonuses.guild[k],null,'number')).join('')}${field('ASPD %','setting:guild',data.settings.guild,null,'number')}</div>`)+
    card(`<details><summary>Technique defaults</summary><div class="grid2">${['CRIT','EVA','HP','ATK','DEF'].map(k=>field(k+' %','secret:'+k,bonuses.secret[k],null,'number')).join('')}${field('ASPD %','setting:defaultSecretASPD',data.settings.defaultSecretASPD,null,'number')}</div><small>Individual CRIT/EVA values override these defaults.</small></details>`);
}

function buildEditor(p,h){
  const isHunter=!!h,rank=priorityRank(p.teamPriority||1);
  const stats=statNames().filter(k=>k!=='ASPD'),common=stats.filter(k=>['CRIT','EVA'].includes(k)||n(p.goals[k])>0),other=stats.filter(k=>!common.includes(k));
  const goal=k=>field(k+' %','goal:'+k,p.goals[k]||0,null,'number');
  const stage=h?.overrides?.stagePriorities?.[allocationStage()];
  return card(`${isHunter?field('Build','template',h.profile,data.profiles.filter(x=>x.cls==='Any'||x.cls===h.cls||x.id===h.profile).map(x=>x.id)):field('Stage','stage',p.stage)}<div class="grid2">${field('Role','role',p.role,['DPS','Tank'])}${field('Enemy','race',p.race,['Neutral',...RACES])}</div>`)+
    card(`<h2>Targets</h2>${field(h?.cls==='Berserker'||p.cls==='Berserker'?'Before Fury · s':'Attack interval · s','interval',h?.cls==='Berserker'?p.interval*beforeFuryFactor(h):p.cls==='Berserker'?p.interval*4:p.interval,null,'number')}<small>Percentages below are gear + runes.</small><div class="grid2">${common.map(goal).join('')}</div>${other.length?`<details><summary>Other targets</summary><div class="grid2">${other.map(goal).join('')}</div></details>`:''}`)+
    card(`<h2>Effect</h2><div class="grid2">${field('Preferred','preferred',h?.preferred||p.preferred,['None',...effectNames()])}${field('Importance','priority',h?.priority||p.priority,['Ignore','Optional','Preferred','Required'])}</div><details><summary>Effect options</summary>${field('Alternative','alternative',h?.alternative||p.alternative,['None',...effectNames()])}<div class="grid2">${field('Slot','effectSlot',h?.effectSlot||p.effectSlot,['Any',...SLOTS])}${field('Minimum %','minProc',h?.minProc??p.minProc,null,'number')}${field('Rank','effectRank',p.effectRank,[1,2,3,4])}</div><label class="check"><input type="checkbox" data-key="avoid" ${p.avoid?'checked':''}>Avoid Taunt / Stun</label></details>`)+
    card(`<details><summary>Priorities & weights</summary><div class="stack">${isHunter?field('Hunter priority','stageRank',stage!=null&&stage!=='auto'?priorityRank(stage):'auto',[{value:'auto',label:'Auto · '+rank},...Array.from({length:5},(_,j)=>({value:j+1,label:String(j+1)}))]):field('Balanced priority','teamRank',rank,['1','2','3','4','5'])}${field('Progress policy','shortage',p.shortage||'Balanced progress',['Balanced progress','Strict progress','Combat output'])}${field('Racial focus','focus',p.focus,null,'number')}${statNames().map(k=>`<div class="rule"><strong>${e(k)}</strong><div class="grid2">${field('Priority','rule:'+k,statRule(p,k).mode,RULE_MODES)}${field('Weight','weight:'+k,p.rules?.[k]?.weight??null,null,'number')}</div></div>`).join('')}${isHunter?button('Reset overrides','resetOverrides','danger full'):''}</div></details>`);
}
