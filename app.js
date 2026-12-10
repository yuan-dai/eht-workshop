'use strict';
const $=id=>document.getElementById(id), KEY='eht-workshop-pwa-v1:'+location.pathname.replace(/index\.html$/,'').replace(/\/$/,'');
let checks={},db=null,loadBlocked=false,queue=Promise.resolve(),saveState='Opening…',serial=0,version=0,tab='craft',route='craft',arg=null,historyStack=[],draft=null,editId=null,draftDirty=false,returnTo=null,recordMode='record',filterCache=null,filterQuery='',filterMode='3',hideChecked=false,invSlot='All',invOwner='All',invQuery='',invSort='new',invPage=1,hQuery='',reordering=false,plan=null,undo=null,worker=null,checkpoint=null,runVersion=0,runMode='scratch',runDepth=10,runText='',runFraction=0,calDirty=false,pickQuery='',pickScope='storage',pickPage=1;
data=migrateState({data:clone(SEED),checks:{}}).data;
function openDB(){return new Promise((resolve,reject)=>{let r=indexedDB.open(KEY,1);r.onupgradeneeded=()=>r.result.createObjectStore('state');r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error);r.onblocked=()=>reject(Error('Database blocked'))})}
function readDB(){return new Promise((resolve,reject)=>{let r=db.transaction('state','readonly').objectStore('state').get('current');r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)})}
function writeDB(state){return new Promise((resolve,reject)=>{let tx=db.transaction('state','readwrite');tx.objectStore('state').put(state,'current');tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error||Error('Save aborted'))})}
function save(){if(loadBlocked){saveState='Previous data unreadable; import backup';return Promise.resolve()}let stamp=++serial,snapshot=clone({data,checks});saveState='Saving…';queue=queue.catch(()=>{}).then(async()=>{if(db)await writeDB(snapshot);else localStorage.setItem(KEY,JSON.stringify(snapshot));if(stamp===serial)saveState='Saved on this device';}).catch(err=>{console.error(err);saveState='SAVE FAILED — export backup';toast(saveState)});return queue}
async function boot(){let saved;try{db=await openDB();saved=await readDB();if(!saved){let raw=localStorage.getItem(KEY);if(raw)saved=JSON.parse(raw)}}catch(err){let had=!!db;db=null;if(had)loadBlocked=true;else try{let raw=localStorage.getItem(KEY);if(raw)saved=JSON.parse(raw)}catch{loadBlocked=true}}if(saved){if(validBackup(saved)){let m=migrateState({data:saved.data,checks:validChecks(saved.checks)});data=m.data;checks=m.checks}else loadBlocked=true}else if(!loadBlocked){data.hunters=[];data.items=[];tab=route='hunters';}draft=newDraft(data.entryContext?.slot||'Armor',data.entryContext?.cls,data.entryContext?.tier);render();if(loadBlocked)alert('Existing data could not be read. It has not been overwritten. Import a backup in Settings.');else await save();document.documentElement.dataset.ready='true';if(navigator.storage?.persist)navigator.storage.persist().catch(()=>{});if('serviceWorker'in navigator&&isSecureContext)navigator.serviceWorker.register('./sw.js',{scope:'./',updateViaCache:'none'}).then(r=>r.update().catch(()=>{})).catch(console.error)}
function toast(msg,action,label='Undo'){let t=$('toast');const footer=$('screen').querySelector('.craft-footer');if(t.style){const box=footer?.getBoundingClientRect?.(),navBox=$('nav').getBoundingClientRect?.();const offset=box&&navBox?Math.max(76,window.innerHeight-box.top-navBox.height+12):76;t.style.setProperty('--toast-offset',offset+'px');}t.innerHTML=e(msg);if(action){let b=document.createElement('button');b.textContent=label;b.onclick=()=>{t.hidden=true;action()};t.append(b)}t.hidden=false;clearTimeout(toast.timer);toast.timer=setTimeout(()=>t.hidden=true,action?8500:3500)}
function change(){version++;if(worker){worker.terminate();worker=null;runText='Data changed — run again.'}plan=null;undo=null;filterCache=null;save()}
function opts(a,v){return a.map(x=>{let o=typeof x==='object'?x:{value:x,label:x};return `<option value="${e(o.value)}"${String(o.value)===String(v)?' selected':''}>${e(o.label)}</option>`}).join('')}
const choices=(list,val,label,attrs='')=>`<select aria-label="${e(label)}" ${attrs}>${opts(list,val)}</select>`;
function field(label,key,value,list=null,type='text'){return `<label class="field"><span>${e(label)}</span>${list?choices(list,value,label,`data-key="${e(key)}"`):`<input data-key="${e(key)}" aria-label="${e(label)}" type="${type}" ${type==='number'?'inputmode="decimal" step="any"':''} value="${e(value??'')}">`}</label>`}
function bind(root,fn){root.querySelectorAll('[data-key]').forEach(el=>el.onchange=()=>fn(el.dataset.key,el.type==='number'?(el.value===''?null:el.valueAsNumber):el.value,el))}
function heading(title,sub='',right=''){return `<div class="heading"><div><h1>${e(title)}</h1>${sub?`<p class="muted">${e(sub)}</p>`:''}</div>${right}</div>`}
function link(title,sub,act,icon=''){return `<button class="linkrow" data-act="${e(act)}">${icon?`<span class="avatar">${e(icon)}</span>`:''}<div class="grow"><strong>${e(title)}</strong>${sub?`<small>${e(sub)}</small>`:''}</div><span class="chev">›</span></button>`}
function button(label,act,cls=''){return `<button class="${cls}" data-act="${e(act)}">${e(label)}</button>`}
function card(body,cls=''){return `<section class="card ${cls}">${body}</section>`}
function gearTitle(i){return i?.name||[i?.tier,i?.slot].filter(Boolean).join(' ')||'Empty slot'}
function who(id){let h=actualOwner(id);return h?(h.name||h.id):'Storage'}
function chips(i){return `<div class="chips">${[...(i.stats||[]).map(r=>`<span class="chip">${e(r.type)} ${f(n(r.roll))}%</span>`),...(i.effects||[]).map(r=>`<span class="chip effect">${e(r.type)} ${f(n(r.roll))}%</span>`)].join('')||'<small>No stats</small>'}</div>`}
function dateLabel(i){let t=savedTime(i);return t===null?'Save date unknown':new Date(t).toLocaleString()}
const iconPaths={craft:'<path d="M4 19 16 7m-7-4 5 1 6 6-3 3-6-6-2-4ZM3 20l2 2 3-3-2-2-3 3Z"/>',gear:'<rect x="3" y="4" width="18" height="16" rx="3"/><path d="M3 10h18M10 10v4h4v-4"/>',hunters:'<circle cx="9" cy="8" r="3"/><path d="M2 20v-2a7 7 0 0 1 14 0v2M16 5a3 3 0 0 1 0 6m2 3a6 6 0 0 1 4 6"/>',optimize:'<path d="m3 15 6-6 4 4 7-8m-6 0h6v6M4 20h16"/>',settings:'<circle cx="12" cy="12" r="3"/><path d="M10 2h4l1 4 3 1 3-1 2 4-3 3v3l1 3-4 2-3-3h-3l-3 3-4-2 1-4-2-3-2-2 2-4 4 1 2-2Z"/>'};
function navigate(r,a=null){if(!leaveCalibration())return;if(r==='hunterSlot'){pickQuery='';pickScope='storage';pickPage=1;}if(r==='craftGuide'){guideSlot=draft.slot;guideClass=draft.cls;filterCache=null;}if(route==='editItem'&&draftDirty&&!confirm('Discard unsaved equipment changes?'))return;$('toast').hidden=true;historyStack.push({route,arg,scroll:window.scrollY});route=r;arg=a;render();window.scrollTo(0,0)}
function back(){if(!leaveCalibration())return;if(route==='editItem'){if(draftDirty&&!confirm('Discard unsaved equipment changes?'))return;draft=returnTo||draft;returnTo=null;editId=null;draftDirty=!!draft?.stats?.some(r=>r.type||r.roll!==null);}$('toast').hidden=true;let prev=historyStack.pop();route=prev?.route||tab;arg=prev?.arg??null;render();window.scrollTo(0,prev?.scroll||0)}
function switchTab(t){if(!leaveCalibration())return;if(route==='editItem'){if(draftDirty&&!confirm('Discard unsaved equipment changes?'))return;draft=returnTo||draft;returnTo=null;editId=null;draftDirty=!!draft?.stats?.some(r=>r.type||r.roll!==null);}$('toast').hidden=true;tab=t;route=t;arg=null;historyStack=[];reordering=false;render();window.scrollTo(0,0)}
function render(){const nav=$('nav');nav.innerHTML=Object.entries({craft:'Craft',gear:'Gear',hunters:'Hunters',optimize:'Optimize',settings:'Settings'}).map(([k,l])=>`<button data-tab="${k}" class="${tab===k?'active':''}"><svg viewBox="0 0 24 24" aria-hidden="true">${iconPaths[k]}</svg>${l}</button>`).join('');nav.querySelectorAll('button').forEach(b=>b.onclick=()=>switchTab(b.dataset.tab));$('back').hidden=route===tab&&!historyStack.length;$('back').onclick=back;$('back').textContent='‹ Back';$('topAction').hidden=true;let fn=views[route]||views[tab];$('screen').dataset.route=route;$('screen').innerHTML=fn();wire();if(route==='craft'||route==='editItem')updateEvaluation();if(route==='optimize'&&worker)updateProgress()}
const CLASSES=['Paladin','Sorcerer','Ranger','Berserker','Dark Knight'],TIERS=['Primal','Ancient','Chaos','Abyss','Other'];
function newDraft(slot='Armor',cls='',tier='Primal'){return {id:'candidate',slot:SLOTS.includes(slot)?slot:'Armor',name:'',owner:'',cls:slot==='Weapon'?cls||'':'',base:0,tier:tier||'Primal',main:'',virtue:'',enhance:0,sacred:0,improve:0,unique:'',notes:'',demo:false,locked:false,stats:Array.from({length:3},()=>({type:'',roll:null})),effects:[]}}
function rememberDraft(){const context={slot:draft.slot,cls:draft.cls,tier:draft.tier};if(JSON.stringify(data.entryContext)!==JSON.stringify(context)){data.entryContext=context;save()}}
function cleanDraft(){let d=clone(draft);if(!SLOTS.includes(d.slot))throw Error('Choose an equipment type.');if(d.slot==='Weapon'&&!d.cls)throw Error('Choose the weapon class.');if(d.slot==='Weapon'&&(!['Ancient','Primal'].includes(d.tier)&&!(d.base>0)||n(d.base)<0))throw Error('Enter the actual weapon attack interval.');for(let r of [...d.stats,...d.effects])if(r.type&&!Number.isFinite(r.roll)||!r.type&&r.roll!==null&&r.roll!=='')throw Error('Complete the selected stat entries.');d.stats=d.stats.filter(r=>r.type);d.effects=d.effects.filter(r=>r.type);if(!d.stats.length&&!d.effects.length)throw Error('Enter the equipment stats.');if(d.effects.some(r=>r.roll<0))throw Error('Effect values cannot be negative.');d.name=d.name.trim()||d.tier+' '+d.slot;return d}
let evalTimer;function scheduleEval(){clearTimeout(evalTimer);evalTimer=setTimeout(updateEvaluation,130)}
function saveItem(){try{let d=cleanDraft(),now=Date.now(),old=editId?data.items.find(i=>i.id===editId):null;if(old){if(old.locked)throw Error('Unlock the item before editing.');Object.assign(d,{id:old.id,owner:old.owner,locked:old.locked,savedAt:old.savedAt,savedAtSource:old.savedAtSource,updatedAt:new Date(now).toISOString()});if(old.owner&&(old.slot!==d.slot||old.cls!==d.cls)){if(!confirm('Move this item to storage after changing its type?'))return;d.owner=''}data.items[data.items.indexOf(old)]=d;updateEmpty([old.owner,d.owner]);}else{d.id='G'+now.toString(36)+'-'+Math.random().toString(36).slice(2,7);d.savedAt=new Date(now).toISOString();d.savedAtSource='recorded';data.items.push(d)}change();let id=d.id;draftDirty=false;if(old){draft=returnTo||newDraft(d.slot,d.cls,d.tier);editId=null;returnTo=null;back();toast('Equipment updated')}else{draft=newDraft(d.slot,d.cls,d.tier);rememberDraft();render();toast('Saved '+d.slot,()=>{let i=data.items.find(x=>x.id===id);if(i&&!i.owner&&!i.locked){data.items=data.items.filter(x=>x.id!==id);change();render();toast('Save undone')}})}}catch(err){toast(err.message)}}
async function downloadBackup(){const filename='EHT_Workshop_Backup_'+new Date().toISOString().slice(0,10)+'.json',text=JSON.stringify({data,checks},null,2),blob=new Blob([text],{type:'application/json'});if(/iPhone|iPad|iPod/i.test(navigator.userAgent)&&navigator.share&&typeof File==='function'){try{const file=new File([blob],filename,{type:'application/json'});if(navigator.canShare?.({files:[file]})){await navigator.share({files:[file],title:'EHT Workshop backup'});return}}catch(err){if(err.name==='AbortError')return}}let url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=filename;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000)}
function validChecks(x){return x&&typeof x==='object'&&!Array.isArray(x)?Object.fromEntries(Object.entries(x).filter(([k,v])=>typeof v==='boolean')):{}}
function validBackup(p){try{const d=p?.data, obj=x=>x&&typeof x==='object'&&!Array.isArray(x),str=x=>typeof x==='string',finite=x=>typeof x==='number'&&Number.isFinite(x),idUnique=a=>new Set(a.map(x=>x.id)).size===a.length;return d?.version===1&&Array.isArray(d.items)&&Array.isArray(d.hunters)&&Array.isArray(d.options)&&Array.isArray(d.profiles)&&obj(d.settings)&&obj(d.settings.base)&&obj(d.settings.grade)&&obj(d.settings.characteristic)&&['floor','guild','globalASPD','quicken','required','preferred','optional','alt','negative'].every(k=>finite(d.settings[k]))&&d.settings.floor>0&&idUnique(d.hunters)&&idUnique(d.items)&&idUnique(d.profiles)&&d.hunters.every(h=>str(h.id)&&h.id&&str(h.name)&&['Active','Planned','Empty'].includes(h.status)&&obj(h.extra)&&obj(h.grades)&&(h.techniques===undefined||obj(h.techniques)&&Object.entries(h.techniques).every(([k,v])=>['CRIT','EVA'].includes(k)&&finite(v)&&v>=0))&&Array.isArray(h.emptySlots)&&h.emptySlots.every(s=>SLOTS.includes(s)))&&d.items.every(i=>str(i.id)&&i.id&&str(i.name)&&SLOTS.includes(i.slot)&&Array.isArray(i.stats)&&Array.isArray(i.effects)&&[...i.stats,...i.effects].every(r=>str(r.type)&&finite(r.roll))&&i.effects.every(r=>r.roll>=0)&&(!i.owner||d.hunters.some(h=>h.id===i.owner)))&&d.options.length>0&&new Set(d.options.map(o=>o.name)).size===d.options.length&&d.options.every(o=>str(o.name)&&['Stat','Effect'].includes(o.type)&&finite(o.ref)&&o.ref>0&&obj(o.elig))&&d.profiles.length>0&&d.profiles.every(p=>str(p.id)&&obj(p.goals)&&finite(p.interval)&&p.interval>=0)}catch{return false}}

function makeFilters(slot,cls){let ctx=contexts().filter(c=>slot!=='Weapon'||cls==='Any'||c.h.cls===cls), map=new Map();for(const c of ctx){const usable=statNames().filter(k=>option(k).elig[slot]!=='No'&&(statRule(c.p,k).mode!=='Ignore'&&(!RACES.includes(k)||k===c.p.race)&&(k==='ASPD'?(n(c.m.goals.ASPD)>EPS||!c.m.speedKnown&&n(c.p.interval)>0):n(c.p.goals[k])>0||statRule(c.p,k).mode==='Maximize'))), ef=c.m.ef;const eff=ef.priority!=='Ignore'&&(ef.slot==='Any'||ef.slot===slot)?[ef.preferred,ef.alternative].filter((x,i,a)=>x&&x!=='None'&&a.indexOf(x)===i&&option(x).elig[slot]!=='No'&&!(ef.avoid&&['Stun','Taunt'].includes(x))):[];let sets=[];function combos(a,k,start=0,p=[]){if(p.length===k){sets.push([...p]);return}for(let j=start;j<a.length;j++)combos(a,k,j+1,[...p,a[j]])}combos(usable,3);combos(usable,2);for(let x of eff){sets.push([x]);for(let a of usable)sets.push([a,x]);for(let i=0;i<usable.length;i++)for(let j=i+1;j<usable.length;j++)sets.push([usable[i],usable[j],x])}for(const set of sets){let key=set.join('|');if(!map.has(key))map.set(key,{key,set,ideal:[],potential:[],score:0,deltaVec:ZERO(),pool:set.some(k=>option(k).elig[slot]!=='Yes')?'Check pool':'Known',effect:set.some(k=>option(k).type==='Effect')});let r=map.get(key);r.ideal.push(c.h);let hypothetical={id:'hyp',slot,cls:c.h.cls,stats:set.filter(k=>option(k).type==='Stat').map(k=>({type:k,roll:option(k).ref})),effects:set.filter(k=>option(k).type==='Effect').map(k=>({type:k,roll:Math.max(n(option(k).ref),n(ef.min))})),base:0,tier:'Primal'};let q=compare(hypothetical,c);if(q.allowed&&positive(q.objectiveDelta)){r.potential.push(c.h);r.score+=q.score;r.deltaVec=vadd(r.deltaVec,q.objectiveDelta)}}}
 return [...map.values()].sort((a,b)=>b.set.length-a.set.length||vcmp(b.deltaVec,a.deltaVec)||b.potential.length-a.potential.length||b.ideal.length-a.ideal.length||b.score-a.score||a.key.localeCompare(b.key));}
function checkKey(r){return guideSlot+'|'+(guideSlot==='Weapon'?(guideClass||'Any'):'Any')+'|'+r.key}
function filterRows(){let rows=filterCache||[],q=filterQuery.toLowerCase();return rows.filter(r=>(filterMode==='all'||filterMode==='needed'&&r.potential.length||filterMode==='effect'&&r.effect||String(r.set.length)===filterMode)&&(!hideChecked||!checks[checkKey(r)])&&(!q||[...r.set,...r.ideal.map(name)].join(' ').toLowerCase().includes(q)))}
function renderFilterList(){let el=$('filterList');if(!el)return;let rows=filterRows(),all=filterCache||[];el.innerHTML=`<div class="row between"><small>${rows.length} combinations · ${all.filter(r=>checks[checkKey(r)]).length} checked</small><small>Unverified pools marked *</small></div>${card(rows.map(r=>`<div class="filterline ${checks[checkKey(r)]?'done':''}"><input type="checkbox" aria-label="Mark ${e(r.set.join(' + '))} checked" data-check="${e(r.key)}" ${checks[checkKey(r)]?'checked':''}><div><strong>${e(r.set.join(' + '))}${r.pool==='Check pool'?' *':''}</strong><br><small>${e([...new Set(r.ideal.map(h=>h.evolution||h.cls))].join(', '))} · ${r.potential.length} upgrades</small></div><button data-act="use:${e(r.key)}" aria-label="Use ${e(r.set.join(' + '))}">›</button></div>`).join('')||'<div class="empty">No matching combinations.</div>','tight')}`;wireActions(el);el.querySelectorAll('[data-check]').forEach(x=>x.onchange=()=>{checks[checkKey({key:x.dataset.check})]=x.checked;save();renderFilterList()})}
function visibleGear(){return validItems().filter(i=>(invSlot==='All'||i.slot===invSlot)&&(invOwner==='All'||invOwner==='Storage'&&!i.owner||invOwner==='Equipped'&&i.owner||i.owner===invOwner)&&(!invQuery||[gearTitle(i),i.slot,i.tier,i.cls,who(i.owner),...i.stats.map(r=>r.type+' '+r.roll),...i.effects.map(r=>r.type+' '+r.roll)].join(' ').toLowerCase().includes(invQuery.toLowerCase()))).sort((a,b)=>invSort==='old'?(savedTime(a)??0)-(savedTime(b)??0):(savedTime(b)??0)-(savedTime(a)??0))}
function updateEmpty(ids){let map=eqMap();for(let id of new Set(ids)){let h=actualOwner(id);if(h)h.emptySlots=SLOTS.filter(s=>!(map[id]||[]).some(i=>i.slot===s))}}
function equipAction(id,owner){return 'equip:'+encodeURIComponent(id)+':'+encodeURIComponent(owner||'')}
function slotContext(){let [id,slot]=String(arg||'').split(':');return {h:actualOwner(decodeURIComponent(id||'')),slot}}

function hunterList(){
 const map=eqMap(),q=reordering?'':hQuery.trim().toLowerCase(),hs=data.hunters;
 return hs.filter(h=>!q||[name(h),h.characteristic,h.cls,h.evolution,phaseProfileLabel(profile(h))].join(' ').toLowerCase().includes(q)).map(h=>{
 const trait=h.characteristic||'Ordinary',p=profile(h),sub=[p?phaseProfileLabel(p):h.evolution||h.cls||'Unconfigured',p?buildFocusLabel(p):'',p?`P${priorityRank(p.teamPriority||1)}`:'',h.status==='Planned'?'Planned':''].filter(Boolean).join(' · '),idx=hs.indexOf(h);
 const info=`<span class="avatar">${e((h.name||'New').slice(0,2).toUpperCase())}</span><div class="grow hunter-list-text"><div class="hunter-name-line"><strong>${e(h.name||'New hunter')}</strong><span class="hunter-characteristic">${e(trait)}</span></div><small class="hunter-class-line">${e(h.evolution||h.cls||'Unconfigured')} · ${map[h.id]?.length||0}/8</small><small>${e(sub)}</small></div>`;
 if(reordering)return `<div class="roster-reorder-row">${info}<div class="roster-reorder-actions"><button class="plain" data-act="moveHunter:${e(h.id)}:-1" aria-label="Move ${e(h.name||'hunter')} up" ${idx===0?'disabled':''}>↑</button><button class="plain" data-act="moveHunter:${e(h.id)}:1" aria-label="Move ${e(h.name||'hunter')} down" ${idx===hs.length-1?'disabled':''}>↓</button></div></div>`;
 return `<button class="linkrow hunter-list-row" data-act="hunter:${e(h.id)}">${info}<span class="chev">›</span></button>`;
 }).join('');
}
function moveHunter(id,direction){
 const i=data.hunters.findIndex(h=>h.id===id),j=i+direction;
 if(!reordering||i<0||![-1,1].includes(direction)||j<0||j>=data.hunters.length)return;
 const y=window.scrollY;[data.hunters[i],data.hunters[j]]=[data.hunters[j],data.hunters[i]];save();render();window.scrollTo(0,y);
}
function deleteHunter(id){
 const h=actualOwner(id);if(!h)return;
 const gear=data.items.filter(i=>i.owner===id);
 if(gear.some(i=>i.locked))return toast('Unlock this hunter’s gear before deleting.');
 if(!confirm(`Delete ${h.name||'this hunter'}?${gear.length?' '+gear.length+' equipped items will return to Storage.':''}`))return;
 for(const i of gear)i.owner='';
 data.hunters=data.hunters.filter(x=>x.id!==id);
 if(invOwner===id)invOwner='All';
 change();tab=route='hunters';arg=null;historyStack=[];reordering=false;render();window.scrollTo(0,0);toast('Hunter deleted');
}
function interval(m){return m.interval===null?'—':f(m.interval)+'s'}
function metrics(m,h){
  const speedNote=m.projectedWeapon?'Planned weapon':m.berserker?'Before: '+f(m.beforeFury)+'s':'Calculated';
  return `<div class="grid3"><div class="metric"><small>${m.berserker?'During Fury':'ATK SPD'}</small><b>${interval(m)}</b><small>${speedNote}</small></div>${['CRIT','EVA'].map(k=>`<div class="metric"><small>Total ${k}</small><b>${f(n(m.final[k]))}%</b><small>${Number.isFinite(h.calibration?.[k])?'Calibrated':'Estimated'}</small></div>`).join('')}</div>`;
}
function editHunterView(){
  const h=actualOwner(arg);
  if(!h)return heading('Hunter not found');
  return heading('Edit hunter')+
    card(field('Name','name',h.name)+`<div class="grid2">${field('Class','cls',h.cls,[{value:'',label:'Choose class'},...CLASSES])}${field('Status','status',h.status,['Active','Planned'])}</div>`+field('Evolution','evolution',h.evolution)+field('Build · '+phaseName(),'profile',h.profile,[{value:'',label:'Choose build'},...phaseBuildChoices(h)])+field('Characteristic','characteristic',h.characteristic,[...new Set([h.characteristic,...Object.keys(data.settings.characteristic)])])+`<small id="characteristicEffect">${e(characteristicSummary(h)||'No modeled combat bonus')}</small>`+`<details><summary>Details</summary><div class="stack">${field('Skill','skill',h.skill)}${field('Notes','notes',h.notes)}<div class="grid2">${Object.keys(SEED.hunters[0].grades).map(k=>field(k+' grade','grade:'+k,h.grades?.[k]||'',calibrationGradeOptions(h.grades?.[k]))).join('')}</div>${button('CRIT & EVA calibration','calibrate:'+h.id,'full')}</div></details>`)+
    card(phaseDefaultsEditor(h))+button('Done','back','primary full')+button('Delete hunter','deleteHunter:'+h.id,'danger plain full');
}
function bonusesView(){
  const h=actualOwner(arg),m=model(h,eqMap()[h.id]||[]);
  const common=statNames().filter(k=>['ASPD','CRIT','EVA'].includes(k)||n(h.extra[k])!==0),other=statNames().filter(k=>!common.includes(k));
  const rune=k=>field(k+' %','extra:'+k,h.extra[k]||0,null,'number');
  return heading('Runes & bonuses',h.name)+
    card(`<h2>Runes</h2><small>Included in gear totals.</small><div class="grid2">${common.map(rune).join('')}</div>${other.length?`<details><summary>Other runes</summary><div class="grid2">${other.map(rune).join('')}</div></details>`:''}`)+
    card(`<details><summary>Attack speed</summary><div class="stack">${field('Weapon family','family',h.family,['Primal','Ancient','PvP / World Boss','Custom'])}${field('Weapon fallback · s','base',h.base||null,null,'number')}<div class="grid2">${field('ASPD grade','grade:ASPD',h.grades?.ASPD||'',calibrationGradeOptions(h.grades?.ASPD))}${[['secret','Technique %'],['quicken','Quicken level'],['fury','Fury multiplier'],['other','Other ASPD %']].map(([k,l])=>field(l,k,h[k],null,'number')).join('')}</div><small>${m.projectedWeapon?'Planned · ':''}${interval(m)}${m.berserker&&m.beforeFury!==null?' · '+f(m.beforeFury)+'s before Fury':''}</small></div></details>`)+
    card(`<details><summary>Advanced</summary><div class="stack"><div class="grid2">${[['baseCritMultiplier','Crit multiplier'],['attackScale','Attack scale'],['baseCrit','Legacy CRIT']].map(([k,l])=>field(l,k,h[k],null,'number')).join('')}</div>${field('Observed HP','actualHP',h.actualHP,null,'number')}${field('Observed DEF','actualDEF',h.actualDEF,null,'number')}${field('Observed DPS','actualDPS',h.actualDPS,null,'number')}</div></details>`)+
    button('Done','back','primary full');
}
function targetsView(){let h=actualOwner(arg),p=profile(h);return heading('Build & targets',h.name+' · '+phaseName())+(p?buildEditor(p,h):card('<p>Choose a template first.</p>'+button('Edit hunter','editHunter:'+h.id,'primary')))}
function templateView(){let p=data.profiles.find(x=>x.id===arg);return heading('Edit template',p.id)+card(`<p class="muted">${e(p.confidence||'Custom')} · ${e(p.source||'')}</p>${field('Class','cls',p.cls,['Any',...CLASSES])}${field('Notes','notes',p.notes)}`)+buildEditor(p,null)}

function templatesView(){const presets=data.profiles.filter(p=>p.phasePreset),other=data.profiles.filter(p=>!p.phasePreset),rows=ps=>ps.map(p=>link(phaseProfileLabel(p),buildFocusLabel(p),'template:'+p.id)).join('');return heading('Build templates','Shared across hunters',button('+ New','newTemplate','small'))+(presets.length?card(rows(presets),'tight'):'')+(other.length?card(`<details><summary>Other templates <small>${other.length}</small></summary>${rows(other)}</details>`):'')}
function advancedView(){let s=data.settings;return heading('Advanced calculations','Changes affect all recommendations')+card(`<h2>Speed model</h2><div class="grid2">${[['floor','Minimum interval'],['globalASPD','Other global ASPD %'],['quicken','Quicken per level']].map(([k,l])=>field(l,'setting:'+k,s[k],null,'number')).join('')}</div><details><summary>Base weapon intervals</summary><div class="grid2">${Object.entries(s.base).flatMap(([k,a])=>a.map((v,j)=>field(k+(j?' PvP':' PvE'),'base:'+k+':'+j,v,null,'number'))).join('')}</div></details><details><summary>Innate & characteristic ASPD</summary><div class="grid2">${Object.entries(s.grade).map(([k,v])=>field(k,'grade:'+k,v,null,'number')).join('')}${Object.entries(s.characteristic).map(([k,v])=>field(k,'characteristic:'+k,v,null,'number')).join('')}</div></details>`)+card(`<h2>Optimization</h2>${[['protect','Protect achieved speed'],['releaseLowerSpeed','Allow lower priorities to lose speed for higher priorities'],['includePlanned','Include planned hunters']].map(([k,l])=>`<label class="check"><input type="checkbox" data-key="setting:${k}" ${s[k]?'checked':''}>${e(l)}</label>`).join('')}`)+card(link('Stat and effect rules','Caps, reference values, slot pools','options'),'tight')}
function optionsView(){return heading('Stat & effect rules')+card(data.options.map(o=>link(o.name,o.type+' · '+(o.cap?'Cap '+o.cap+'%':'No configured cap'),'option:'+o.name)).join(''),'tight')}
function optionView(){let o=option(arg);return heading(o.name,'Calculation rule')+card(`<div class="grid2">${[['ref','Reference value %'],['weight','Weight'],['cap','Equipment cap % (0 = none)'],['surplus','Surplus value']].map(([k,l])=>field(l,k,o[k],null,'number')).join('')}</div><h2>Slot eligibility</h2><div class="grid2">${SLOTS.map(s=>field(s,'elig:'+s,o.elig[s]||'Check',['Yes','Check','No'])).join('')}</div>${field('Notes','notes',o.notes)}${button('Done','back','primary')}`)}
function backupView(){return heading('Backup & restore')+card(`<h2>${e(saveState)}</h2><p>${data.hunters.filter(h=>h.status!=='Empty').length} hunters · ${data.items.length} equipment items</p>${button('Export backup','export','primary full')}${button('Import backup','importBackup','full')}<small>Import replaces your entire local data. Export before updates or changing devices.</small>`)+card(`<small>The app works offline after its files have been cached. Do not clear Safari website data unless you have a backup.</small>`)}
const OPT_MODES=[{value:'scratch',label:'Rebuild'},{value:'redistribute',label:'Improve'},{value:'fill',label:'Fill empty slots'}];
const OPT_HINTS={scratch:'Rebuilds with unlocked gear and storage.',redistribute:'Improves current setups with swaps and storage.',fill:'Uses storage gear; keeps equipped items.'};
function depthLabel(d){return d===10?'Maximum (10)':d===5?'Thorough (5)':'Quick (2)'}

function prioritiesView(){let stage=allocationStage();return heading('Hunter priorities',phaseName()+' · P1 first')+card(active().filter(h=>profile(h)).sort((a,b)=>profile(b).teamPriority-profile(a).teamPriority).map(h=>{let p=profile(h),v=h.overrides?.stagePriorities?.[stage]??h.overrides?.teamPriority??'auto';return `<div class="row between"><div class="grow"><b>${e(h.name||h.id)}</b><br><small>${e(h.evolution||h.cls)}</small></div><div style="width:112px">${choices([{value:'auto',label:'Auto · '+priorityRank(templatePriority(data.profiles.find(p=>p.id===h.profile),h))},...Array.from({length:5},(_,j)=>({value:j+1,label:String(j+1)}))],v==='auto'?'auto':priorityRank(v),'Priority for '+h.name,`data-priority="${e(h.id)}"`)}</div></div>`}).join(''))+button('Done','back','primary full')}
function checkPlan(p){
 if(!p||p.version!==version||!Array.isArray(p.changes))return null;
 const seen=new Set(),ids=new Map(data.items.map(i=>[i.id,i])),owners=new Map();
 const hs=active().filter(h=>configured(h)),eligible=new Set(hs.map(h=>h.id));
 for(const c of p.changes){const i=ids.get(c.id),h=actualOwner(c.to);
  if(!i||i.demo||seen.has(c.id)||i.locked||(i.owner||'')!==(c.from||'')||c.from&&!eligible.has(c.from)||c.to&&(!h||!eligible.has(h.id)||i.slot==='Weapon'&&i.cls!==h.cls))return null;
  seen.add(c.id);owners.set(c.id,c.to||'');
 }
 const next=data.items.map(i=>owners.has(i.id)?{...i,owner:owners.get(i.id)}:i),before=eqMap(validItems()),after=eqMap(next.filter(i=>!i.demo));
 const rows=hs.filter(h=>p.changes.some(c=>c.from===h.id||c.to===h.id)).map(h=>({h,before:modelForPlan(h,before[h.id]||[]),after:modelForPlan(h,after[h.id]||[])}));
 if(rows.some(r=>!r.after.complete||r.after.duplicates.length))return null;
 const top=Math.max(1,...hs.map(h=>profile(h).teamPriority));
 // Initial plan was checked against all original loadouts. After a confirmed partial
 // transfer, the final goal is unchanged; intermediate donor slots may be empty.
 if(!p.partialApplied&&!legalTeamPlan(rows,top))return null;
 return {next,rows};
}
function prepareHunterSet(id,p=plan){
 const checked=checkPlan(p),row=checked?.rows.find(r=>r.h.id===id);
 if(!row)return null;
 const wanted=new Set(row.after.items.map(i=>i.id));
 const affected=new Set([id]);
 const transfers=[],removals=[];
 const next=data.items.map(i=>{
  if(wanted.has(i.id)&&i.owner!==id){if(i.locked)return i;if(i.owner){affected.add(i.owner);transfers.push({item:i,from:i.owner});}return {...i,owner:id};}
  if(i.owner===id&&!wanted.has(i.id)){if(i.locked)return i;removals.push(i);return {...i,owner:''};}
  return i;
 });
 const actual=next.filter(i=>!i.demo&&i.owner===id).map(i=>i.id);
 if(actual.length!==wanted.size||actual.some(x=>!wanted.has(x)))return null;
 const target=new Map(checked.next.map(i=>[i.id,i.owner||'']));
 const changes=next.filter(i=>(i.owner||'')!==target.get(i.id)).map(i=>({id:i.id,name:i.name,slot:i.slot,from:i.owner||'',to:target.get(i.id)}));
 return {row,next,changes,affected:[...affected],transfers,removals};
}
function prepareHunterItem(id,itemId,p=plan){
 const checked=checkPlan(p),row=checked?.rows.find(r=>r.h.id===id);
 const item=data.items.find(i=>i.id===itemId);
 if(!row||!item||item.demo||item.locked||item.owner===id||!row.after.items.some(i=>i.id===itemId)||item.slot==='Weapon'&&item.cls!==row.h.cls)return null;
 const replaced=data.items.filter(i=>i.owner===id&&i.slot===item.slot&&i.id!==itemId);
 if(replaced.some(i=>i.locked))return null;
 const replacedIds=new Set(replaced.map(i=>i.id)),affected=[...new Set([id,item.owner].filter(Boolean))];
 const next=data.items.map(i=>i.id===itemId?{...i,owner:id}:replacedIds.has(i.id)?{...i,owner:''}:i);
 const after=modelForPlan(row.h,next.filter(i=>!i.demo&&i.owner===id));
 if(!after.complete||after.duplicates.length)return null;
 const target=new Map(checked.next.map(i=>[i.id,i.owner||'']));
 const changes=next.filter(i=>(i.owner||'')!==target.get(i.id)).map(i=>({id:i.id,name:i.name,slot:i.slot,from:i.owner||'',to:target.get(i.id)}));
 const risks=[];
 if(row.before.target>0&&!row.before.planningWithoutWeapon&&row.before.interval!==null&&row.before.interval<=row.before.target+EPS&&(after.planningWithoutWeapon||after.interval===null||after.interval>after.target+EPS))risks.push('attack-speed target');
 if(row.before.ef.priority==='Required'&&row.before.effectOk&&!after.effectOk)risks.push('required '+row.before.ef.preferred+' effect');
 return {row,item,replaced,next,changes,affected,risks};
}
// Raw equipment-option totals only. Do not use model.total (includes extras),
// final (includes permanent bonuses and caps), or effect rolls.
function equipmentComparison(before,after){
 const sum=items=>{const totals=new Map();for(const item of items)for(const [key,value] of Object.entries(aggregate(item)))totals.set(key,(totals.get(key)||0)+value);return totals;};
 const a=sum(before.items),b=sum(after.items),keys=[...new Set([...statNames(),...a.keys(),...b.keys()])].filter(k=>k!=='DR'&&!effectNames().includes(k));
 return `<div class="equipment-comparison"><h3>Equipment stats</h3><small>Before caps · no runes or other bonuses</small><table class="comparison-table" aria-label="Equipment stat comparison"><thead><tr><th scope="col">Stat</th><th scope="col">Before</th><th scope="col">After</th></tr></thead><tbody>${keys.map(k=>{const old=a.get(k)||0,next=b.get(k)||0;return `<tr${Math.abs(next-old)<EPS?' class="unchanged"':''}><th scope="row">${e(k)}</th><td>${pct(old)}</td><td>${pct(next)}</td></tr>`}).join('')}</tbody></table></div>`;
}
function reviewHunterView(){
 const r=checkPlan(plan)?.rows.find(x=>x.h.id===arg);
 if(!r)return heading('No pending changes')+button('Back','back','primary');
 const set=prepareHunterSet(r.h.id),donors=set?[...new Set(set.transfers.map(x=>who(x.from)))]:[];
 const stats=[['Attack interval',r.before.planningWithoutWeapon?'—':interval(r.before),r.after.planningWithoutWeapon?'Needs weapon':interval(r.after)],['Total CRIT',pct(r.before.final.CRIT),pct(r.after.final.CRIT)],['Total EVA',pct(r.before.final.EVA),pct(r.after.final.EVA)],...(r.after.damageShare>0?[['Damage index',r.before.output==null?'—':f(r.before.output)+'×',r.after.output==null?'—':f(r.after.output)+'×']]:[]),...(r.after.survivalShare>0?[['Survival score',f(r.before.survivalUtility)+'×',f(r.after.survivalUtility)+'×']]:[]),['Required targets',`${r.before.metCount}/${r.before.requiredCount}`,`${r.after.metCount}/${r.after.requiredCount}`]];
 return heading(r.h.name||'Hunter','Proposed equipment',undo?button('Undo','undo','small plain'):'')+
 card(`<h2>Before → after</h2><div class="comparison-summary"><div class="statrow muted comparison-head"><span>Combat summary</span><span>Before</span><span>After</span></div>${stats.map(([k,a,b])=>`<div class="statrow"><span>${e(k)}</span><span>${e(a)}</span><b style="text-align:right">${e(b)}</b></div>`).join('')}</div>${equipmentComparison(r.before,r.after)}${reqs(r.after)}`)+
 card(SLOTS.map(s=>{let a=r.before.items.find(i=>i.slot===s),b=r.after.items.find(i=>i.slot===s);if(a?.id===b?.id)return '';return `<div class="proposal-slot"><div class="row between"><h3>${e(s)}</h3>${b?button('Equip','equipItem:'+encodeURIComponent(r.h.id)+':'+encodeURIComponent(b.id),'small'):''}</div>${a?`<small>Current · ${e(gearTitle(a))}</small>${chips(a)}`:'<small>Empty slot</small>'}<strong>${b?e(gearTitle(b)):'Return to Storage'}</strong>${b?chips(b)+`<small>From ${e(who(data.items.find(i=>i.id===b.id)?.owner))} · ${e(dateLabel(b))}</small>`:''}</div>`}).join(''),'proposal-card')+
 (set?`<div class="proposal-footer"><div class="proposal-footer-inner">${donors.length?`<small>Transfers from ${e(donors.join(', '))}</small>`:''}${button('Equip set','equipSet:'+r.h.id,'primary full')}</div></div>`:'');
}
function updateProgress(){if($('progress'))$('progress').value=runFraction;if($('runStatus'))$('runStatus').textContent=runText}
function startRun(){if(worker)return;if(!contexts().some(c=>c.m.complete))return toast('No configured hunters with valid gear.');plan=null;undo=null;checkpoint=null;runVersion=version;runText='Searching…';runFraction=0;try{worker=new Worker('worker.js?v=5.13')}catch(err){return toast('Cannot start optimizer on this browser.')}worker.onmessage=({data:m})=>{if(runVersion!==version)return;if(m.type==='progress'){runText=m.text;runFraction=m.fraction;updateProgress()}else if(m.type==='checkpoint')checkpoint=m;else if(m.type==='done'){finishRun(m)}else if(m.type==='error'){worker?.terminate();worker=null;runText=m.message;if(route==='optimize')render();else toast(runText)}};worker.onerror=err=>{worker?.terminate();worker=null;runText='Search failed: '+err.message;if(route==='optimize')render();else toast(runText)};worker.postMessage({type:'optimize',data,depth:runDepth,mode:runMode});render()}
function finishRun(m){worker?.terminate();worker=null;plan=m?{...m,version}:null;runText=m?'Search complete':'Search stopped';if(route==='optimize')render();else toast(runText)}
function applyHunterItem(id,itemId){
 const choice=prepareHunterItem(id,itemId);
 if(!choice)return toast('Recommendation unavailable. Run again.');
 const warnings=[];
 if(choice.item.owner)warnings.push('Move from '+who(choice.item.owner)+'; their '+choice.item.slot.toLowerCase()+' slot will be empty.');
 if(choice.risks.length)warnings.push('This swap loses '+choice.risks.join(' and ')+'.');
 if(warnings.length&&!confirm('Equip '+gearTitle(choice.item)+' on '+(choice.row.h.name||'this hunter')+'? '+warnings.join(' ')))return;
 undo={owners:data.items.map(i=>[i.id,i.owner]),empty:data.hunters.map(h=>[h.id,clone(h.emptySlots)]),plan:clone(plan)};
 data.items=choice.next;updateEmpty(choice.affected);version++;filterCache=null;
 plan=choice.changes.length?{...plan,version,partialApplied:true,changes:choice.changes}:null;
 const pending=plan&&checkPlan(plan)?.rows.some(r=>r.h.id===id);
 if(!pending){route='optimize';arg=null;historyStack=[];}else{route='reviewHunter';arg=id;}
 save();runText=plan?'Item equipped · remaining recommendations ready':'Setup complete';render();
 toast((choice.row.h.name||'Hunter')+' · '+choice.item.slot+' equipped',()=>undoPlan());
}
function applyHunterSet(id){
 const set=prepareHunterSet(id);
 if(!set)return toast('Plan expired. Run again.');
 const donors=[...new Set(set.transfers.map(x=>who(x.from)))];
 // Apply only this hunter's final set. Displaced equipment goes to Storage;
 // the remaining recommendations are rebased against the actual owners.
 const removedWithoutReplacement=set.removals.filter(i=>!set.row.after.items.some(j=>j.slot===i.slot)).length;
 if((donors.length||removedWithoutReplacement)&&!confirm(`Equip ${set.row.h.name||'this hunter'}?${donors.length?' Move '+set.transfers.length+' item(s) from '+donors.join(', ')+'. Their slots may be temporarily empty.':''}${removedWithoutReplacement?' Return '+removedWithoutReplacement+' item(s) to Storage without replacement.':''}`))return;
 undo={owners:data.items.map(i=>[i.id,i.owner]),empty:data.hunters.map(h=>[h.id,clone(h.emptySlots)]),plan:clone(plan)};
 data.items=set.next;updateEmpty(set.affected);version++;filterCache=null;
 plan=set.changes.length?{...plan,version,partialApplied:true,changes:set.changes}:null;
 save();route='optimize';arg=null;historyStack=[];runText=plan?'Set equipped · continue with remaining hunters':'Setup complete';render();window.scrollTo(0,0);toast(`${set.row.h.name||'Hunter'} · set equipped`);
}
function undoPlan(){
 if(!undo)return;
 const previous=undo,m=new Map(previous.owners),em=new Map(previous.empty);
 for(const i of data.items)if(m.has(i.id))i.owner=m.get(i.id);
 for(const h of data.hunters)if(em.has(h.id))h.emptySlots=em.get(h.id);
 version++;filterCache=null;undo=null;plan=previous.plan?{...previous.plan,version}:null;
 save();runText='Last equip undone';render();toast(runText);
}
const views={craft:craftView,craftGuide:craftGuideView,gear:gearView,item:itemView,assign:assignView,editItem:()=>heading('Edit equipment')+recordView(true),hunters:huntersView,hunter:hunterView,hunterSlot:hunterSlotView,editHunter:editHunterView,bonuses:bonusesView,targets:targetsView,template:templateView,calibrate:calibrationView,optimize:optimizeView,priorities:prioritiesView,review:reviewView,reviewHunter:reviewHunterView,settings:settingsView,buffs:buffsView,templates:templatesView,advanced:advancedView,options:optionsView,option:optionView,backup:backupView};
function editGear(id){let i=data.items.find(x=>x.id===id);if(!i||i.locked)return toast('Unlock equipment first');if(draftDirty&&!confirm('Set aside current recording to edit this item?'))return;returnTo=draft;draft=clone(i);editId=id;draftDirty=false;navigate('editItem')}
function addHunter(){
 let id;do{id='H'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,8);}while(actualOwner(id));
 const h={id,name:'',status:'Active',cls:'',evolution:'',profile:'',characteristic:'Ordinary',skill:'',grades:Object.fromEntries(Object.keys(SEED.hunters[0].grades).map(k=>[k,''])),family:'Primal',base:0,secret:data.settings.defaultSecretASPD,quicken:0,fury:1,other:0,extra:Object.fromEntries(statNames().map(k=>[k,0])),overrides:{},notes:'',emptySlots:[...SLOTS],preferred:'',alternative:'',priority:'',effectSlot:'',minProc:null,actualHP:null,actualDEF:null,actualDPS:null,actualInterval:null,aggro:false};
 data.hunters.push(h);hQuery='';reordering=false;change();navigate('editHunter',h.id);
}
function importFile(kind){let el=$('file');el.value='';el.onchange=async()=>{try{if(!el.files[0])return;let x=JSON.parse(await el.files[0].text());if(kind==='index'){if(x.type!=='eht-index-totals-v1'||!x.index||Object.keys(x.index).some(k=>!BONUS_STATS.includes(k)||!Number.isFinite(x.index[k])||x.index[k]<0))throw Error('Invalid Index totals file');data.settings.permanentBonuses.index=Object.fromEntries(BONUS_STATS.map(k=>[k,n(x.index[k])]));change();render();toast('Index imported');return}if(!validBackup(x))throw Error('Invalid workshop backup');if(!confirm(`Replace local data with ${x.data.items.length} items and ${x.data.hunters.filter(h=>h.status!=='Empty').length} hunter records?`))return;let m=migrateState({data:x.data,checks:validChecks(x.checks)});data=m.data;checks=m.checks;loadBlocked=false;draft=newDraft(data.entryContext?.slot||'Armor',data.entryContext?.cls,data.entryContext?.tier);editId=null;draftDirty=false;change();await queue;render();toast('Backup restored')}catch(err){alert(err.message)}finally{el.value=''}};el.click()}
function act(a){let [cmd,...parts]=a.split(':'),v=parts.join(':');switch(cmd){case 'back':back();break;case 'record':recordMode='record';if(route==='craftGuide')back();else render();break;case 'filters':navigate('craftGuide');break;case 'add':draft[v].push({type:'',roll:null});render();break;case 'remove':{let [k,j]=parts;draft[k].splice(+j,1);draftDirty=true;render();break}case 'saveItem':saveItem();break;case 'craftNext':craftNext();break;case 'skipCraft':resetCraft();break;case 'use':{let r=filterCache.find(x=>x.key===v);if(!r)return;if(draftDirty&&!confirm('Replace current unsaved stats with this combination?'))return;let d=newDraft(guideSlot,guideClass||((r.ideal.every(h=>h.cls===r.ideal[0]?.cls))?r.ideal[0]?.cls:''),draft.tier);d.stats=r.set.filter(k=>option(k).type==='Stat').map(type=>({type,roll:null}));d.effects=r.set.filter(k=>option(k).type==='Effect').map(type=>({type,roll:null}));draft=d;draftDirty=false;recordMode='record';rememberDraft();back();window.scrollTo(0,0);break}case 'newGear':if(draftDirty&&!confirm('Replace unsaved recording?'))return;draft=newDraft(invSlot==='All'?draft.slot:invSlot,draft.cls,draft.tier);draftDirty=false;editId=null;rememberDraft();recordMode='record';switchTab('craft');break;case 'moreGear':invPage++;renderGearList();break;case 'item':navigate('item',v);break;case 'assign':navigate('assign',v);break;case 'equip':equip(decodeURIComponent(parts[0]),decodeURIComponent(parts[1]||''));break;case 'unequip':unequipItem(v);break;case 'morePicker':pickPage++;renderPicker();break;case 'edit':editGear(v);break;case 'lock':toggleLock(v||arg);break;case 'delete':{let i=data.items.find(x=>x.id===v);if(!i||i.locked)return toast('Unlock before deleting');if(confirm('Delete '+gearTitle(i)+' permanently?')){data.items=data.items.filter(x=>x.id!==v);updateEmpty([i.owner]);change();back();toast('Item deleted')}break}case 'addHunter':addHunter();break;case 'reorderHunters':reordering=!reordering;render();break;case 'moveHunter':moveHunter(parts[0],Number(parts[1]));break;case 'deleteHunter':deleteHunter(v);break;case 'slotGear':navigate('hunterSlot',encodeURIComponent(arg)+':'+v);break;case 'resetOverrides':{let h=actualOwner(arg);if(confirm('Reset this phase’s build settings?')){resetHunterPhase(h);change();render()}break}case 'saveCalibration':saveCalibration();break;case 'clearCalibration':clearCalibration();break;case 'newTemplate':{let id=prompt('New template name');if(!id||data.profiles.some(p=>p.id===id))return;let p=clone(data.profiles.find(x=>x.id==='Custom • 17')||data.profiles[0]);p.id=id;delete p.phasePreset;delete p.phase;delete p.presetKey;p.cls='Any';p.stage='Custom';p.interval=0;p.goals=Object.fromEntries(statNames().map(k=>[k,0]));p.priority='Ignore';p.preferred='None';p.alternative='None';p.notes='';Object.assign(p,initialRules(p));data.profiles.push(p);change();navigate('template',id);break}case 'importIndex':importFile('index');break;case 'importBackup':importFile('backup');break;case 'export':downloadBackup().catch(err=>toast(err.message));break;case 'run':startRun();break;case 'stop':finishRun(checkpoint);break;case 'equipSet':applyHunterSet(v);break;case 'equipItem':applyHunterItem(decodeURIComponent(parts[0]||''),decodeURIComponent(parts[1]||''));break;case 'undo':undoPlan();break;default:if(views[cmd])navigate(cmd,v||null)}}
function wireActions(root){root.querySelectorAll('[data-act]').forEach(b=>b.onclick=()=>act(b.dataset.act))}
// One canonical grade record for Edit hunter, Runes & bonuses, and Calibration.
// Grade corrections are metadata; measured CRIT/EVA residuals stay intact.
function setHunterGrade(h,key,value){
  if(!h||!Object.hasOwn(SEED.hunters[0].grades,key))return false;
  h.grades??={};
  if((h.grades[key]||'')===value)return false;
  h.grades[key]=value;
  change();
  return true;
}
function updateHunterField(h,k,v){
 if(k.startsWith('grade:'))return setHunterGrade(h,k.slice(6),v);
 if(k==='profile'){setHunterPhaseProfile(h,v);change();render();return;}
 if(k.startsWith('extra:'))h.extra[k.slice(6)]=n(v);
 else{
  if(k==='cls'&&v!==h.cls&&data.items.some(i=>i.owner===h.id&&i.slot==='Weapon'&&i.cls!==v)){
   if(data.items.some(i=>i.owner===h.id&&i.slot==='Weapon'&&i.cls!==v&&i.locked)){render();return toast('Unlock weapon first');}
   if(!confirm('Move incompatible weapon to storage?'))return render();
   for(let i of data.items)if(i.owner===h.id&&i.slot==='Weapon'&&i.cls!==v)i.owner='';
   updateEmpty([h.id]);
  }
  if(k==='status'&&v==='Empty'&&data.items.some(i=>i.owner===h.id)){render();return toast('Move this hunter’s gear to storage first.');}
  if(k==='cls'&&v!==h.cls){delete h.automaticWeaponBase;delete h.speedCalibration;}
  h[k]=v;
  if(k==='baseCrit'){if(Number.isFinite(v))h.baseCritCharacteristic=characteristicBonus(h,'CRIT');else delete h.baseCritCharacteristic;}
  if(k==='cls'){
   h.fury=v==='Berserker'?4:1;
   let p=data.profiles.find(p=>p.id===h.profile);if(p&&p.cls!=='Any'&&p.cls!==v)h.profile='';
  }
  if(k==='cls'||k==='evolution')ensureHunterPhases(h);
 }
 change();
 if(k==='characteristic'&&$('characteristicEffect'))$('characteristicEffect').textContent=characteristicSummary(h)||'No modeled combat bonus';
 if(['cls','status','profile','evolution'].includes(k))render();
}
function tuneCombatFocus(o,p,value){
 if(!['damage','hybrid','tank'].includes(value))return;
 const share=Number.isFinite(p.damageShare)?p.damageShare:combatFocus(p).damageShare;
 o.combatFocus=value;o.role=value==='tank'?'Tank':'DPS';
 o.damageShare=value==='damage'?1:value==='tank'?0:share>0&&share<1?share:.5;
 o.rules??={};o.goals??={};
 const damage=['ATK','CRIT','CD',...RACES],survival=['DEF','HP','EVA','DD','Lifesteal'];
 const allowed=k=>damage.includes(k)?o.damageShare>0&&(!RACES.includes(k)||k===p.race):survival.includes(k)?o.damageShare<1:true;
 for(const k of [...damage,...survival]){
  if(!allowed(k)){o.rules[k]={...p.rules?.[k],mode:'Ignore'};o.goals[k]=0;continue;}
  if(statRule(p,k).mode!=='Ignore')continue;
  const mode=k==='CRIT'?'Required 2':'Maximize',goal=k==='CRIT'?50:k==='EVA'?40:k==='Lifesteal'?10:0;
  o.rules[k]={mode,weight:['DEF','HP'].includes(k)?survivalDefaultWeight(k,combatContext(p)):k==='Lifesteal'?.25:null};o.goals[k]=goal;
 }
 o.coreTargets=(p.coreTargets||[]).filter(allowed);
 if(value==='tank')o.cadenceWeight=Number.isFinite(p.cadenceWeight)&&p.cadenceWeight>0?p.cadenceWeight:.25;
 if(value==='damage')o.cadenceWeight=0;
}
function updateBuild(k,v,h,p,el){
 if(k==='template'){setHunterPhaseProfile(h,v);change();render();return;}
 let o=h?(h.overrides??={}):p;
 if(k==='stageRank'){o.stagePriorities??={};o.stagePriorities[allocationStage()]=v==='auto'?'auto':6-n(v);}
 else if(k==='teamRank')o.teamPriority=6-n(v);
 else if(k.startsWith('goal:')){o.goals??={};o.goals[k.split(':')[1]]=Math.max(0,n(v));}
 else if(k.startsWith('rule:')||k.startsWith('weight:')){let [type,s]=k.split(':');o.rules??={};o.rules[s]??={};o.rules[s][type==='rule'?'mode':'weight']=type==='rule'?v:v===null?null:Math.max(0,n(v));}
 else if(k==='interval')o.interval=Math.max(0,n(v))/(h?.cls==='Berserker'?beforeFuryFactor(h):p.cls==='Berserker'?4:1);
 else if(k==='damageShare')o.damageShare=Math.max(0,Math.min(1,n(v)));
 else if(k==='combatFocus')tuneCombatFocus(o,p,v);
 else if(k==='combatContext'){
  if(!['pve','pvp'].includes(v))return;
  const previous=combatContext(p);o.combatContext=v;o.rules??={};
  for(const stat of ['DEF','HP']){
   const saved=p.rules?.[stat]?.weight??null;
   if(saved===survivalDefaultWeight(stat,previous))o.rules[stat]={...p.rules?.[stat],...o.rules[stat],weight:survivalDefaultWeight(stat,v)};
  }
 }
 else if(k==='race'){
  o.race=v;o.rules??={};o.goals??={};
  const damaging=combatFocus(p).damageShare>0;
  for(const race of RACES){o.rules[race]={mode:damaging&&race===v?'Maximize':'Ignore',weight:null};o.goals[race]=0;}
  o.coreTargets=(p.coreTargets||[]).filter(k=>!RACES.includes(k));
 }
 else if(h&&['preferred','alternative','priority','effectSlot','minProc'].includes(k))h[k]=k==='minProc'?n(v):v;
 else o[k]=el.type==='checkbox'?el.checked:['effectRank','focus','minProc'].includes(k)?n(v):v;
 change();if(['race','stageRank','combatFocus','combatContext'].includes(k))render();
}
function wire(){
  const root=$('screen');
  root.querySelectorAll('[data-build-phase]').forEach(el=>el.onchange=()=>{if(setBuildPhase(el.value)){change();render();}});
  root.querySelectorAll('[data-phase-enemy]').forEach(el=>el.onchange=()=>{setPhaseEnemy(el.value);change();render();});
  root.querySelectorAll('[data-phase-profile]').forEach(el=>el.onchange=()=>{
    const h=actualOwner(el.dataset.phaseHunter);if(!h)return;
    setHunterPhaseProfile(h,el.value,el.dataset.phaseProfile);change();render();
  });

  wireActions(root);
  if(route==='craft'||route==='editItem'){
    root.querySelectorAll('[data-draft]').forEach(el=>el.onchange=()=>{
      $('toast').hidden=true;
      const key=el.dataset.draft,old=draft.slot;
      if(key==='slot'){
        if(draft.name===draft.tier+' '+old)draft.name='';
        draft.slot=el.value;
        if(draft.slot!=='Weapon'){draft.cls='';draft.base=0;}
      }else draft[key]=el.value;
      if(route==='editItem'||draft.stats.some(r=>r.type||r.roll!==null))draftDirty=true;
      if(route!=='editItem')rememberDraft();
      render();
    });
    root.querySelectorAll('[data-key]').forEach(el=>el.addEventListener(el.tagName==='SELECT'?'change':'input',()=>{
      $('toast').hidden=true;
      const key=el.dataset.key;
      draft[key]=el.type==='number'?(el.value===''?null:el.valueAsNumber):el.value;
      draftDirty=true;
      if(key==='tier'||key==='cls'){
        if(key==='tier'&&draft.name&&TIERS.some(t=>draft.name===t+' '+draft.slot))draft.name='';
        if(route!=='editItem')rememberDraft();
      }
      if(key==='tier')render();else scheduleEval();
    }));
    root.querySelectorAll('[data-roll]').forEach(el=>el.addEventListener(el.tagName==='SELECT'?'change':'input',()=>{
      $('toast').hidden=true;
      const [kind,index,key]=el.dataset.roll.split(':');
      draft[kind][+index][key]=key==='roll'?(el.value===''?null:el.valueAsNumber):el.value;
      draftDirty=true;scheduleEval();
    }));
  }else if(route==='craftGuide'){
    if(!filterCache)filterCache=makeFilters(guideSlot,guideClass||'Any');
    renderFilterList();
    root.querySelectorAll('[data-guide]').forEach(el=>el.onchange=()=>{
      if(el.dataset.guide==='slot'){guideSlot=el.value;if(guideSlot!=='Weapon')guideClass='';}
      else guideClass=el.value;
      filterCache=null;render();
    });
    $('filterMode').onchange=x=>{filterMode=x.target.value;renderFilterList();};
    $('hideChecked').onchange=x=>{hideChecked=x.target.checked;renderFilterList();};
    $('filterQuery').oninput=x=>{filterQuery=x.target.value;renderFilterList();};
  }else if(route==='gear'){
    renderGearList();
    $('invQuery').oninput=x=>{invQuery=x.target.value;invPage=1;renderGearList();};
    $('invSlot').onchange=x=>{invSlot=x.target.value;invPage=1;renderGearList();};
    $('invOwner').onchange=x=>{invOwner=x.target.value;invPage=1;renderGearList();};
    $('invSort').onchange=x=>{invSort=x.target.value;invPage=1;renderGearList();};
  }else if(route==='hunterSlot'){
    if($('pickList')){
      renderPicker();
      $('pickQuery').oninput=x=>{pickQuery=x.target.value;pickPage=1;renderPicker();};
      $('pickScope').onchange=x=>{pickScope=x.target.value;pickPage=1;renderPicker();};
    }
  }else if(route==='hunters'){
    if($('hunterQuery'))$('hunterQuery').oninput=x=>{hQuery=x.target.value;$('hunterList').innerHTML=hunterList()||'<div class="empty">No hunters match.</div>';wireActions($('hunterList'));};
  }else if(route==='editHunter'||route==='bonuses'){
    bind(root,(key,value)=>updateHunterField(actualOwner(arg),key,value));
  }else if(route==='targets'||route==='template'){
    const h=route==='targets'?actualOwner(arg):null,p=h?profile(h):data.profiles.find(p=>p.id===arg);
    bind(root,(key,value,el)=>updateBuild(key,value,h,p,el));
  }else if(route==='calibrate')wireCalibration(root);
  else if(route==='buffs'||route==='advanced'){
    bind(root,(key,value,el)=>{
      const [kind,a,b]=key.split(':');
      if(kind==='setting')data.settings[a]=el.type==='checkbox'?el.checked:a==='floor'?Math.max(.001,n(value)):a==='petLifesteal'?Math.max(0,n(value)):n(value);
      else if(kind==='base')data.settings.base[a][+b]=Math.max(0,n(value));
      else if(kind==='grade'||kind==='characteristic')data.settings[kind][a]=n(value);
      else data.settings.permanentBonuses[kind][a]=Math.max(0,n(value));
      change();
    });
  }else if(route==='option'){
    const o=option(arg);
    bind(root,(key,value)=>{if(key.startsWith('elig:'))o.elig[key.slice(5)]=value;else o[key]=key==='notes'?value:key==='ref'?Math.max(.001,n(value)):Math.max(0,n(value));change();});
  }else if(route==='optimize'){
    bind(root,(key,value)=>{if(key==='mode'){runMode=value;$('modeHint').textContent=OPT_HINTS[value];}else{runDepth=n(value);$('depthSummary').textContent='Search · '+depthLabel(runDepth);}});
  }else if(route==='priorities'){
    root.querySelectorAll('[data-priority]').forEach(el=>el.onchange=()=>{
      const h=actualOwner(el.dataset.priority);h.overrides??={};h.overrides.stagePriorities??={};
      h.overrides.stagePriorities[allocationStage()]=el.value==='auto'?'auto':6-n(el.value);change();
    });
  }
}
boot().catch(err=>{console.error(err);$('screen').textContent='Cannot open workshop: '+err.message});
