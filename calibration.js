'use strict';

// This screen always uses the hunter's current recorded loadout. The old
// measurement-state choices remain only as historical backup metadata.
const CAL_CORE_STATS=['ASPD','CRIT','EVA'];

function calibrationGradeOptions(value){
  return [...new Set(['','White','Blue','Orange','Purple',value||''])]
    .map(grade=>({value:grade,label:grade||'Unknown'}));
}

function calibrationCard(h,items){
  const grades=h.grades||{}, saved=h.calibration||{}, hunterLabel=h.name||h.id;
  const otherGrades=[...new Set([...Object.keys(SEED.hunters[0].grades),...Object.keys(grades)])]
    .filter(k=>!CAL_CORE_STATS.includes(k));
  const observed=key=>`<label class="field"><span>In-game ${e(key)} %</span><input type="number" min="0" max="100" step="any" inputmode="decimal" data-cal="${key}" aria-label="${e(hunterLabel)} in-game ${key} percent" placeholder="${Number.isFinite(saved[key])||key==='CRIT'&&Number.isFinite(h.baseCrit)?'Keep saved':'Enter total'}" autocomplete="off"></label>`;
  const core=CAL_CORE_STATS.map(key=>`<span class="cal-stat-name">${e(key)}</span><input type="number" min="0" ${key==='ASPD'?'':'max="10"'} step="any" inputmode="decimal" data-technique="${key}" aria-label="${e(hunterLabel)} ${key} technique percent" value="${e(techniqueBonus(h,key))}">${choices(calibrationGradeOptions(grades[key]),grades[key]||'',hunterLabel+' '+key+' innate grade',`data-grade="${key}"`)}`).join('');
  return card(`<div class="cal-hunter" data-cal-id="${e(h.id)}" data-cal-search="${e((hunterLabel+' '+(h.evolution||h.cls||'')).toLowerCase())}">${arg?'':`<div class="row between"><div class="grow"><h2>${e(hunterLabel)}</h2><small>${e(h.evolution||h.cls||'Hunter')}</small></div><small>${items.length} / ${SLOTS.length} gear</small></div>`}<div class="cal-observed grid2">${observed('CRIT')}${observed('EVA')}</div><div class="cal-stat-grid"><span class="cal-col-head">Stat</span><span class="cal-col-head">Technique %</span><span class="cal-col-head">Innate grade</span>${core}</div>${otherGrades.length?`<details class="cal-extras"><summary>Other grades</summary><div class="grid2">${otherGrades.map(key=>`<label class="field"><span>${e(key)}</span>${choices(calibrationGradeOptions(grades[key]),grades[key]||'',hunterLabel+' '+key+' innate grade',`data-grade="${e(key)}"`)}</label>`).join('')}</div>${arg&&(['CRIT','EVA'].some(k=>Number.isFinite(saved[k]))||Number.isFinite(h.baseCrit))?button('Reset calibration','clearCalibration','plain danger full'):''}</details>`:''}</div>`,'cal-card');
}

function calibrationView(){
  const hunters=arg?[actualOwner(arg)].filter(Boolean):data.hunters.filter(h=>h.status!=='Empty');
  const equipped=eqMap();
  calDirty=false;
  return heading(arg?(hunters[0]?.name||'Hunter calibration'):'Calibration','Uses equipped gear and runes.')+
    (hunters.length>4?'<input id="calSearch" type="search" placeholder="Find a hunter" aria-label="Find a hunter to calibrate">':'')+
    hunters.map(h=>calibrationCard(h,equipped[h.id]||[])).join('')+
    (hunters.length?'':'<div class="empty">Add a hunter to calibrate their stats.</div>')+
    '<div id="calMessage" role="status"></div>'+
    (hunters.length?'<div class="footer"><button class="primary" data-act="saveCalibration">Save changes</button></div>':'');
}

function writeCalibration(h,crit,eva,currentItems,legacyItems){
  const items=Array.isArray(currentItems)?currentItems:legacyItems||[];
  const values={CRIT:crit,EVA:eva}, results={};
  for(const key of ['CRIT','EVA']){
    if(values[key]===''||values[key]==null)continue;
    const result=calibrationResult(h,key,values[key],items);
    if(result.error)return result.error;
    results[key]=result;
  }
  if(!Object.keys(results).length)return 'Enter CRIT, EVA or both.';
  if(new Set(items.map(i=>i.slot)).size!==items.length)return 'Resolve duplicate equipment in this hunter’s slots first.';
  h.calibration??={};
  h.calibration.observed??={};
  for(const [key,result] of Object.entries(results)){
    h.calibration[key]=result.value;
    h.calibration.observed[key]={value:result.observed,mode:'equipped',gear:result.effective,shared:result.global,technique:result.technique,at:new Date().toISOString()};
  }
  if(results.CRIT){delete h.baseCrit;delete h.baseCritIncludesTechnique;}
  return '';
}

function calibrationPending(row,items){
  const h=actualOwner(row.dataset.calId);
  if(!h)return {error:'Hunter no longer exists.'};
  const copy=clone(h), observations={};
  let edited=false;
  const fail=(error,field)=>({h,error,field});
  for(const key of ['CRIT','EVA']){
    const input=row.querySelector(`[data-cal="${key}"]`);
    if(input.validity.badInput)return fail('Enter a valid '+key+' percentage.',input);
    observations[key]=input.value;
  }
  // Validate a changed technique against its range. Unchanged legacy values
  // are preserved even if an older shared default was outside today's range.
  for(const input of row.querySelectorAll('[data-technique]')){
    const key=input.dataset.technique, oldValue=techniqueBonus(h,key), next=input.valueAsNumber;
    if(input.validity.badInput||input.value===''||!Number.isFinite(next))return fail('Enter a valid '+key+' technique percentage.',input);
    if(next===oldValue)continue;
    if(next<0||key!=='ASPD'&&next>10)return fail(key==='ASPD'?'ASPD technique must be zero or greater.':key+' technique must be between 0 and 10%.',input);
    if(key==='ASPD')copy.secret=next;
    else{
      copy.techniques={...(copy.techniques||{}),[key]:next};
      // Capture the currently predicted legacy total before applying the
      // change, then mark that stored absolute total. Imported v5.3 data may
      // still carry a separate un-applied override; do not count it twice.
      if(key==='CRIT'&&!Number.isFinite(copy.calibration?.CRIT)&&Number.isFinite(copy.baseCrit)&&observations.CRIT===''){
        const revised=permanentBonus(h,'CRIT')+next-oldValue;
        if(revised<-EPS)return fail('Enter the current in-game CRIT total to update this legacy calibration.',row.querySelector('[data-cal="CRIT"]'));
        copy.baseCrit=Math.max(0,revised);
        copy.baseCritIncludesTechnique=true;
      }
    }
    edited=true;
  }
  copy.grades??={};
  for(const input of row.querySelectorAll('[data-grade]')){
    const key=input.dataset.grade;
    if(input.value!==(h.grades?.[key]||'')){copy.grades[key]=input.value;edited=true;}
  }
  const measured=observations.CRIT!==''||observations.EVA!=='';
  if(measured){
    const error=writeCalibration(copy,observations.CRIT,observations.EVA,items);
    if(error)return fail(error,row.querySelector(error.startsWith('EVA:')?'[data-cal="EVA"]':'[data-cal="CRIT"]'));
  }
  return {h,copy,edited,measured};
}

function saveCalibration(){
  const equipped=eqMap(), pending=[];
  for(const row of document.querySelectorAll('[data-cal-id]')){
    const result=calibrationPending(row,equipped[row.dataset.calId]||[]);
    if(result.error){
      const prefix=result.h?(result.h.name||result.h.id)+': ':'';
      $('calMessage').innerHTML=`<p class="notice warn">${e(prefix+result.error)} Nothing saved.</p>`;
      const search=$('calSearch');
      if(search){search.value='';search.dispatchEvent(new Event('input'));}
      if(result.field){result.field.setAttribute('aria-invalid','true');result.field.focus();}
      return toast(prefix+result.error);
    }
    if(result.edited||result.measured)pending.push(result);
  }
  if(!pending.length){calDirty=false;return toast('No changes to save.');}
  for(const {h,copy} of pending){
    for(const key of ['secret','techniques','grades','calibration','baseCrit','baseCritIncludesTechnique']){
      if(Object.hasOwn(copy,key))h[key]=copy[key];
      else delete h[key];
    }
  }
  calDirty=false;
  change();
  if(arg&&historyStack.length)back();
  else render();
  toast(pending.length===1?'Calibration saved':`${pending.length} hunters saved`);
}

function clearCalibration(){
  const h=actualOwner(arg);
  if(!h)return;
  if(!confirm('Reset saved CRIT and EVA measurements?'+(calDirty?' Unsaved edits will be discarded.':'')))return;
  calDirty=false;
  delete h.calibration;
  delete h.baseCrit;
  delete h.baseCritIncludesTechnique;
  change();
  render();
  toast('Calibration reset');
}

function leaveCalibration(){
  if(route!=='calibrate'||!calDirty)return true;
  if(!confirm('Discard unsaved calibration changes?'))return false;
  calDirty=false;
  return true;
}

function wireCalibration(root){
  root.querySelectorAll('[data-cal],[data-technique],[data-grade]').forEach(input=>{
    input.addEventListener(input.tagName==='SELECT'?'change':'input',()=>{
      calDirty=true;
      input.removeAttribute('aria-invalid');
    });
  });
  const search=$('calSearch');
  if(search)search.addEventListener('input',()=>{
    const query=search.value.trim().toLowerCase();
    root.querySelectorAll('[data-cal-id]').forEach(row=>{
      row.closest('.cal-card').hidden=!!query&&!row.dataset.calSearch.includes(query);
    });
  });
}
