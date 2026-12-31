'use strict';
// Navigation keeps view context in memory only. The encrypted work checkpoint
// remains the source of truth for a form, including its inspection cursor.
const navigationStack=[];
let navigationRoute=null,restoringRoute=false;
const snapshotControls=['search','kind','date','all','actSearch','actFilter','actDate','ncSearch','ncStage','dueFilter','dueSearch','catalogSearch'];
function captureRoute(){
 const controls={};
 for(const id of snapshotControls){const el=$('#'+id);if(el)controls[id]=el.type==='checkbox'?el.checked:el.value}
 const selected=$('.calendar .picked')?.dataset.v;
 return {view,tab,filter,id:current?.id,route:navigationRoute,controls,selected,y:window.scrollY||0,
  openFilters:$('#recordFilters')?.open||false};
}
function resetNavigation(){navigationStack.length=0;navigationRoute=null}
const forwardActions=new Set(['page','detail','new','history','searchAll','catalog','inventory','diary','assetHistory','deviations','routineDue','allDue','dueView','inspectionDrafts','resumeInspectionRecord','resumeWorking','repeatDelivery','linked','edit','assetNew','ddsTopic','ddsCustom','ddsUse','ddsBlank','scheduleDay','renewDue','trashPage']);
function navigateAction(a,v,root=false){
 if(!forwardActions.has(a)||restoringRoute)return act(a,v);
 return (async()=>{
 const previous=captureRoute(),before=$('main').firstElementChild;
 await act(a,v);
 if($('main').firstElementChild===before)return;
 if(root)resetNavigation();
 else if(previous.view&&!draftAtSnapshot(previous)&&navigationStack.length<40)navigationStack.push(previous);
 navigationRoute={a,v};
 })()
}
function draftAtSnapshot(s){return s.view==='form'}
async function restoreRoute(){
 const s=navigationStack.pop();if(!s)return false;
 restoringRoute=true;
 try{
  if(s.view==='page'){page(s.tab,s.filter)}
  else if(s.view==='detail'&&get(s.id)){detail(s.id)}
  else if(s.view==='dds'){ddsHub()}
  else if(s.view==='diary'){diaryPage()}
  else if(s.view==='trash'){trashPage()}
  else if(s.route&&forwardActions.has(s.route.a)&&!['new','edit','linked','resumeWorking','resumeInspectionRecord','repeatDelivery','ddsUse','ddsBlank','assetNew','scheduleDay','renewDue'].includes(s.route.a)){
   await act(s.route.a,s.route.v);
  }else page(s.tab||'Início',s.filter);
  if(s.selected&&s.tab==='Agenda'&&$('#cal'))calendar(s.selected.slice(0,7),s.selected);
  for(const [id,value] of Object.entries(s.controls)){const el=$('#'+id);if(!el)continue;if(el.type==='checkbox')el.checked=value;else el.value=value;el.dispatchEvent(new Event('input',{bubbles:true}));el.dispatchEvent(new Event('change',{bubbles:true}))}
  if($('#recordFilters'))$('#recordFilters').open=s.openFilters;
  navigationRoute=s.route;window.scrollTo(0,s.y);
  return true;
 }finally{restoringRoute=false}
}
function profileMenu(){
 showSheet('Minha área','<div class="profile-identity"><span class="profile-initial">'+html(db.name.trim()[0].toUpperCase())+'</span><div><b>'+html(db.name)+'</b><small>'+html(db.email)+'</small></div></div>'+
 [['Equipe','Equipe','Colaboradores e seus prazos','page','Equipe'],['DIA','Diário do TST','Histórico de atuação','diary',''],['Ferramentas','Outras ferramentas','Documentos, estoque e catálogos','page','Ferramentas'],['trash','Lixeira e arquivados','Recuperar registros','trashPage',''],['settings','Configurações','Aparência, segurança e backups','page','Conta']].map(([i,t,sub,a,v])=>button(icon(i)+'<span><b>'+t+'</b><small>'+sub+'</small></span>'+icon('arrow'),a,v,'sheet-link')).join(''))
}
// Trash is encrypted account metadata, separate from the immutable document
// payload, so hashes, attachments, revisions and signatures are unchanged.
const trashIds=()=>new Set((db?.trash||[]).map(x=>x.id));
function isTrashed(r){return (db?.trash||[]).some(x=>x.id===r.id)}
function activeHistory(records){const ids=trashIds();return records.filter(r=>!ids.has(r.id))}
function nextRecordCode(t,records=db.records){
 const used=new Set([...records.map(r=>r.code),...(db.erasedCodes||[])]);
 // Keep the historical global sequence convention and avoid reusing purged codes.
 let seq=records.length+(db.erasedCodes||[]).length+1,code;
 do{code=db.cfg.prefix+'-'+t+'-'+String(seq++).padStart(5,'0')}while(used.has(code));
 return code;
}
function trashTargets(r){
 if(!r||isTrashed(r)||working&&(working.draft.id===r.id||working.draft.prev===r.id))return [];
 if(!r.final)return db.records.some(x=>x.prev===r.id||x.f.sourceId===r.id||x.f.linkedId===r.id||x.f.person===r.id||(x.signers||[]).some(s=>s.id===r.id))?[]:[r];
 const family=recordFamily(r),ids=new Set(family.map(x=>x.id)),codes=new Set(family.map(x=>x.code).filter(Boolean));
 // Do not hide an operational commitment, active collaborator, quantity ledger,
 // or remove a node that another record uses as evidence.
 if(['COL','EST'].includes(r.t)||r.t==='EPI'&&family.some(x=>x.f.stockMode!=='direct')||family.some(x=>!x.final))return [];
 const currentVersion=currentFamily(r);
 if(currentVersion.id!==r.id)return [];
 if(r.t==='NC'&&ncStage(r)!=='Resolvido'||r.t==='AGE'&&!doneState(r)||validDate(r.f.due)&&!doneState(r))return [];
 const external=db.records.some(x=>!ids.has(x.id)&&(ids.has(x.prev)||ids.has(x.f.sourceId)||ids.has(x.f.linkedId)||ids.has(x.f.person)||codes.has(x.f.sourceCode)||codes.has(x.f.linkedCode)||(x.signers||[]).some(s=>ids.has(s.id))));
 return external?[]:family;
}
function validTrash(data){
 const list=data.trash||[],codes=data.erasedCodes||[];
 if(!Array.isArray(list)||!Array.isArray(codes)||!codes.every(c=>typeof c==='string'&&c.length<=160)||new Set(codes).size!==codes.length)return false;
 const ids=new Set(data.records.map(r=>r.id));
 return new Set(list.map(x=>x?.id)).size===list.length&&list.every(x=>x&&ids.has(x.id)&&typeof x.group==='string'&&typeof x.at==='string'&&Number.isFinite(Date.parse(x.at)));
}
async function moveToTrash(id){
 const r=get(id),list=trashTargets(r);
 if(!list.length)return notice('Este registro deve permanecer disponível por seus vínculos, prazos ou movimentações.');
 if(!await ask(r.final?'Arquivar registro?':'Mover rascunho para a lixeira?',r.final?'O conteúdo finalizado, as evidências e as revisões serão preservados. Você pode restaurar pelo perfil.':'O rascunho poderá ser recuperado na lixeira.','Confirmar','DOC'))return;
 const finishWork=!!working&&list.some(x=>x.id===working.draft.id||x.id===working.draft.prev);
 const group=r.id,at=new Date().toISOString();
 await persist({...db,trash:[...(db.trash||[]),...list.map(x=>({id:x.id,group,at}))]},finishWork);
 page('Registros');trashUndo(group);
}
let trashUndoTimer;
function trashUndo(group){
 notice('Movido para a lixeira.');
 const toast=$('#toast');toast.classList.add('undo-toast');
 toast.innerHTML='<span>Movido para a lixeira.</span>'+button('Desfazer','restoreTrash',group,'light');
}
async function restoreTrash(group){
 const list=(db.trash||[]).filter(x=>x.group===group);if(!list.length)return;
 await persist({...db,trash:(db.trash||[]).filter(x=>x.group!==group)});
 if(view==='trash')trashPage();else page('Registros');
 notice('Registro restaurado.');
}
async function eraseDraft(group){
 const list=(db.trash||[]).filter(x=>x.group===group),ids=new Set(list.map(x=>x.id)),records=db.records.filter(r=>ids.has(r.id));
 if(!records.length||records.some(r=>r.final)||db.records.some(x=>!ids.has(x.id)&&(ids.has(x.prev)||ids.has(x.f.sourceId)||ids.has(x.f.linkedId)||ids.has(x.f.person)||(x.signers||[]).some(s=>ids.has(s.id)))))return notice('Somente rascunhos sem vínculos podem ser excluídos definitivamente.');
 if(!await ask('Excluir rascunho definitivamente?','O conteúdo e as evidências deste rascunho serão apagados do banco atual. Cópias antigas de backup não são alteradas.','Excluir','DOC'))return;
 await persist({...db,records:db.records.filter(r=>!ids.has(r.id)),trash:(db.trash||[]).filter(x=>x.group!==group),erasedCodes:[...new Set([...(db.erasedCodes||[]),...records.map(r=>r.code).filter(Boolean)])]});
 trashPage();notice('Rascunho excluído.');
}
function trashPage(){
 draft=null;current=null;view='trash';
 const groups=[...new Set((db.trash||[]).map(x=>x.group))];
 render(pageTitle('Lixeira e arquivados','Minha área')+'<p>Rascunhos podem ser excluídos definitivamente. Registros finalizados permanecem preservados e podem ser restaurados.</p>'+
 (groups.length?groups.map(g=>{const r=get(g)||(db.trash||[]).filter(x=>x.group===g).map(x=>get(x.id)).find(Boolean);if(!r)return '';return '<section class="box trash-entry"><div class="between"><b>'+html(titleOf(r))+'</b><small>'+html(r.final?'Arquivado':'Rascunho')+'</small></div><small>'+html(r.code||'')+'</small><div class="flex">'+button('Restaurar','restoreTrash',g,'primary')+button('Consultar','detail',r.id)+(r.final?'':button('Excluir definitivamente','eraseDraft',g,'danger-button'))+'</div></section>'}).join(''):empty('Nenhum registro na lixeira.')))
}
function recordOptions(r){
 if(!r)return;
 const next=db.records.find(x=>x.prev===r.id&&x.final)||db.records.find(x=>x.prev===r.id);
 const line=(i,label,a,v='')=>button(icon(i)+'<span>'+label+'</span>'+icon('arrow'),a,v,'sheet-link');
 showSheet('Opções do registro',line('DOC','Visualizar PDF','preview')+line('download','Salvar PDF','pdf')+line('share','Compartilhar PDF','share')+
 (r.final?line('EST','Pacote de evidências (ZIP)','evidencePackage',r.id):'')+
 (!isTrashed(r)&&!next&&canCreateType(r.t)&&r.t!=='NC'?line('edit',r.final?'Criar revisão':'Continuar rascunho','edit'):'')+
 (next?line('forward','Revisão seguinte','detail',next.id):'')+(r.prev?line('back','Revisão anterior','detail',r.prev):'')+
 (isTrashed(r)?line('restore','Restaurar registro','restoreTrash',(db.trash||[]).find(x=>x.id===r.id)?.group):trashTargets(r).length?line('trash',r.final?'Arquivar registro':'Mover para lixeira','trashRecord',r.id):''))
}

let firstDeliveryUndo=null;
function drawPrimaryDeliveryArt(){
 const target=$('#epiPrimaryArt'),form=$('#record');if(target&&form&&draft?.t==='EPI')target.innerHTML=productArt('epi',formControl(form,'item').value)
}
function decorateQuantity(input,key){
 if(!input||input.parentElement?.classList.contains('quantity-control'))return;
 const wrap=document.createElement('span');wrap.className='quantity-control';
 input.before(wrap);wrap.innerHTML=button('−<span class="sr">Diminuir quantidade</span>','quantity',key+'|-1','qty-control')+button('+<span class="sr">Aumentar quantidade</span>','quantity',key+'|1','qty-control');
 wrap.insertBefore(input,wrap.lastElementChild);
}
function changeQuantity(value){
 const [index,change]=value.split('|'),delta=Number(change),form=$('#record');
 const input=index==='first'?form?.elements.qty:form?.querySelector('[data-delivery="'+Number(index)+'"][data-key=qty]');
 if(!input||![-1,1].includes(delta))return;
 input.value=String(Math.max(1,Math.min(Number.MAX_SAFE_INTEGER,(Number(input.value)||1)+delta)));
 input.dispatchEvent(new Event('input',{bubbles:true}));
}
function firstLineValues(form){return Object.fromEntries(deliveryFields.map(k=>[k,formControl(form,k).value]))}
function replaceFirstLine(form,line){
 const item=formControl(form,'item');
 if(line.item&&!Array.from(item.options).some(x=>x.value===line.item))item.add(new Option(line.item,line.item));
 item.value=line.item;item.dispatchEvent(new Event('change',{bubbles:true}));
 for(const k of deliveryFields.filter(k=>k!=='item'))formControl(form,k).value=line[k]||'';
 drawPrimaryDeliveryArt();drawDelivery();drawFieldSuggestions();queueCheckpoint(true);
}
function removeFirstDelivery(){
 const form=$('#record');if(draft?.t!=='EPI'||!form)return;
 const first=firstLineValues(form),hadExtra=!!draft.delivery?.length,next=draft.delivery?.shift()||{item:'',ca:'',qty:'1',size:''};
 invalidate();replaceFirstLine(form,next);
 firstDeliveryUndo={id:draft.id,first,next:!hadExtra?null:next};
 notice('Item removido.');const toast=$('#toast');toast.classList.add('undo-toast');
 toast.innerHTML='<span>EPI removido.</span>'+button('Desfazer','undoFirstDelivery','','light');
}
function undoFirstDelivery(){
 const u=firstDeliveryUndo,form=$('#record');if(!u||draft?.id!==u.id||!form)return;
 firstDeliveryUndo=null;invalidate();if(u.next)(draft.delivery??=[]).unshift(u.next);replaceFirstLine(form,u.first);notice('EPI restaurado.');
}
function syncFinishButton(){
 const b=$('#finishRecord');if(!b||!draft)return;
 if(draft.t==='EPI'&&draft.signers.length===1&&!draft.signers[0].sig)b.textContent='Coletar assinatura';
 else if(draft.t==='INS'&&(!draft.items.length||draft.items.some(x=>!x.status)))b.innerHTML=(draft.items.some(x=>x.status)?'Continuar inspeção':'Iniciar inspeção')+' '+icon('forward');
 else b.innerHTML='Finalizar registro '+icon('check');
}
function finishForm(){
 const form=$('#record');
 if(draft.t==='EPI'&&draft.signers.length===1&&!draft.signers[0].sig){const f=Object.fromEntries(new FormData(form));formValidation(form,f,'EPI');validateMovements('EPI',f,draft.delivery||[],draft.prev);return signature(0)}
 if(draft.t==='INS'&&(!draft.items.length||draft.items.some(x=>!x.status)))return beginInspection();
 return saveRecord(true);
}

function compactDelivery(){
 const form=$('#record');if(!form?.ownerDocument||!form?.querySelectorAll||draft?.t!=='EPI')return;
 form.querySelectorAll('.epi-line').forEach((line,i)=>{
  let trigger=line.querySelector('.item-summary');
  if(!trigger){
   line.insertAdjacentHTML('afterbegin','<button type="button" class="item-summary"></button>');
   trigger=line.querySelector('.item-summary');
   trigger.onclick=()=>{compactDelivery();line.classList.toggle('collapsed');trigger.setAttribute('aria-expanded',String(!line.classList.contains('collapsed')))}
   const value=i?draft.delivery[i-1]:firstLineValues(form);
   line.classList.toggle('collapsed',!!(value.item&&value.ca&&value.qty))
  }
  const value=i?draft.delivery[i-1]:firstLineValues(form);
  trigger.innerHTML=productArt('epi',value.item)+'<span><b>'+html(value.item||'Escolher EPI')+'</b><small>CA '+html(value.ca||'pendente')+'</small><strong>Quantidade · '+html(value.qty||1)+'</strong></span>'+icon('arrow');
  trigger.setAttribute('aria-expanded',String(!line.classList.contains('collapsed')))
 })
}
