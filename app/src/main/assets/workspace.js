'use strict';
// Navigation keeps view context in memory only. The encrypted work checkpoint
// remains the source of truth for a form, including its inspection cursor.
const navigationStack=[],tabRoutes=new Map();
function switchTab(name){
 const prior=view==='page'?captureRoute():navigationStack.find(s=>s.view==='page');
 if(prior&&['Registros','Agenda','Início'].includes(prior.tab))tabRoutes.set(prior.tab,prior);
 navigationStack.length=0;navigationRoute=null;
 const target=tabRoutes.get(name);
 if(!target)return page(name);
 navigationStack.push(target);return restoreRoute()
}
let navigationRoute=null,restoringRoute=false;
const snapshotControls=['search','kind','date','all','actSearch','actFilter','actDate','ncSearch','ncStage','dueFilter','dueSearch','catalogSearch'];
function captureRoute(){
 const controls={};
 for(const id of snapshotControls){const el=$('#'+id);if(el)controls[id]=el.type==='checkbox'?el.checked:el.value}
 const selected=$('.calendar .picked')?.dataset.v;
 return {pages:Array.from(document.querySelectorAll?.('main [data-list]')||[],el=>el.dataset.list+':'+el.dataset.index),
  folds:Array.from(document.querySelectorAll?.('main details')||[],el=>el.open),view,tab,filter,id:current?.id,route:navigationRoute,controls,selected,y:window.scrollY||0,
  openFilters:$('#recordFilters')?.open||false};
}
function resetNavigation(){tabRoutes.clear();navigationStack.length=0;navigationRoute=null}
const forwardActions=new Set(['cleanup','page','detail','new','history','searchAll','catalog','inventory','diary','assetHistory','deviations','routineDue','allDue','dueView','inspectionDrafts','resumeInspectionRecord','resumeWorking','repeatDelivery','linked','edit','assetNew','ddsTopic','ddsCustom','ddsUse','ddsBlank','scheduleDay','renewDue','trashPage']);
function navigateAction(a,v,root=false){
 if(root&&a==='page')return switchTab(v);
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
  if($('#results'))refresh();
  for(const entry of s.pages)turnPage(entry,true);
  document.querySelectorAll?.('main details').forEach((el,i)=>el.open=!!s.folds[i]);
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
 (groups.length?paged('trash',groups,part=>part.map(g=>{const r=get(g)||(db.trash||[]).filter(x=>x.group===g).map(x=>get(x.id)).find(Boolean);if(!r)return '';return '<section class="box trash-entry"><div class="between"><b>'+html(titleOf(r))+'</b><small>'+html(r.final?'Arquivado':'Rascunho')+'</small></div><small>'+html(r.code||'')+'</small><div class="flex">'+button('Restaurar','restoreTrash',g,'primary')+button('Consultar','detail',r.id)+(r.final?'':button('Excluir definitivamente','eraseDraft',g,'danger-button'))+'</div></section>'}).join('')):empty('Nenhum registro na lixeira.')))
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

function drawRecipient(form){
 const el=$('#workerAvatar');if(!el||!form.ownerDocument)return;
 const select=form.elements.person,name=get(select.value)?.f?.name;
 let display=$('#workerName');
 if(!display){
  select.insertAdjacentHTML('beforebegin','<span id="workerName" aria-hidden="true"></span>');
  display=$('#workerName')
 }
 display.textContent=select.value?select.selectedOptions[0]?.textContent||name:'';
 select.parentElement.classList.toggle('chosen-worker',!!select.value);
 if(name)el.textContent=name.trim().split(/\s+/).slice(0,2).map(word=>word[0]).join('').toUpperCase();
 else el.innerHTML=icon('Equipe')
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
  const summary=JSON.stringify([value.item,value.ca]);
  if(trigger.dataset.summary!==summary){
   trigger.dataset.summary=summary;
   trigger.innerHTML=productArt('epi',value.item)+'<span><b>'+html(value.item||'Escolher EPI')+'</b><small>CA '+html(value.ca||'pendente')+'</small></span>'+icon('arrow')
  }
  if(!line.querySelector('.summary-qty')){
   const key=i?String(i-1):'first';
   trigger.insertAdjacentHTML('afterend','<div class="summary-qty">'+button('−<span class="sr">Diminuir quantidade</span>','quantity',key+'|-1')+'<b></b>'+button('+<span class="sr">Aumentar quantidade</span>','quantity',key+'|1')+'</div>')
  }
  line.querySelector('.summary-qty b').textContent=value.qty||1;
  trigger.setAttribute('aria-expanded',String(!line.classList.contains('collapsed')))
 })
}

// All changes happen only after explicit confirmation, scoped to this account.
let cleanKeys=new Set();
function cleanupPage(selected=''){
 if(!db||draft)return;
 view='cleanup';current=null;
 const index=selected?db.records.findIndex(r=>r.id===selected):-1;
 cleanKeys=new Set(index>=0?[String(index)]:[]);
 const hidden=trashIds();
 let section=0;
 const group=(title,items)=>{
  if(!items.length)return '';
  const id='clean'+section++;
  const ordered=index<0?items:items.slice().sort((a,b)=>Number(cleanKeys.has(b.key))-Number(cleanKeys.has(a.key)));
  return '<h2>'+title+'</h2>'+paged(id,ordered,part=>part.map(({r,key,sub})=>'<label class="clean-row"><input type="checkbox" value="'+html(key)+'" '+(cleanKeys.has(key)?'checked':'')+'><span><b>'+html(titleOf(r))+'</b><small>'+html([types[r.t],fmt(r.f.date),sub].filter(Boolean).join(' · '))+'</small></span></label>').join(''))
 };
 const list=db.records.map((r,i)=>({r,key:String(i),sub:[r.code,'R'+r.rev,r.final?'Finalizado':'Rascunho'].join(' · ')}));
 render(pageTitle('Dados salvos')+'<p>Marque apenas o que quer apagar. Registros vinculados precisam ser selecionados juntos.</p>'+
 button('Exportar backup antes de apagar','backup','','wide light')+
 '<section id="cleanList">'+group('Rascunhos',[...(working?[{r:working.draft,key:'auto',sub:'Salvamento automático'}]:[]),...list.filter(x=>!x.r.final&&!hidden.has(x.r.id))])+
 group('Registros e revisões',list.filter(x=>x.r.final&&!hidden.has(x.r.id)))+group('Lixeira e arquivados',list.filter(x=>hidden.has(x.r.id)))+
 (!list.length&&!working?empty('Nenhum registro ou rascunho salvo.'):'')+'</section>'+
 '<details><summary>Recomeçar do zero</summary><p>Limpar todos os dados locais desta conta e abrir o tutorial. Seu acesso será mantido.</p>'+button('Apagar todos os dados locais','resetLocal','','danger-button wide')+'</details>'+
 button('Apagar selecionados','deleteSelection','','fixed-action danger-button'),true);
 const b=$('[data-act=deleteSelection]');
 const update=()=>{const n=cleanKeys.size;b.disabled=!n;b.textContent='Apagar selecionados ('+n+')'};
 $('#cleanList').onchange=e=>{const el=e.target;if(el.type==='checkbox'){if(el.checked)cleanKeys.add(el.value);else cleanKeys.delete(el.value);update()}};
 update();
 if(selected)$('#cleanList input:checked')?.scrollIntoView({block:'center'})
}
function afterDeletion(data,ids,work){
 const removed=data.records.filter(x=>ids.has(x.id)),records=data.records.filter(x=>!ids.has(x.id));
 const codes=new Set(removed.map(x=>x.code).filter(Boolean));for(const x of records)codes.delete(x.code);
 const references=x=>ids.has(x.prev)||ids.has(x.f.sourceId)||ids.has(x.f.linkedId)||ids.has(x.f.person)||codes.has(x.f.linkedCode)||codes.has(x.f.sourceCode)||x.signers.some(s=>ids.has(s.id));
 if(work&&(ids.has(work.id)||references(work)))throw Error('Selecione também o rascunho automático vinculado ou conclua a edição.');
 const linked=records.find(references);
 if(linked)throw Error('Selecione também o registro vinculado: '+titleOf(linked)+' · '+linked.code);
 const trash=(data.trash||[]).filter(x=>!ids.has(x.id));
 if(trash.some(x=>ids.has(x.group)))throw Error('Selecione todas as revisões deste grupo arquivado.');
 return {...data,records,trash,erasedCodes:[...new Set([...(data.erasedCodes||[]),...codes])],updated:new Date().toLocaleString('pt-BR')}
}
async function cleanSelected(){
 if(view!=='cleanup'||draft)return;
 const keys=[...cleanKeys];
 if(!keys.length)return;
 const clear=keys.includes('auto'),base=db,id=uid,w=working;
 const ids=new Set(keys.filter(k=>k!=='auto').map(k=>db.records[Number(k)].id));
 const next=afterDeletion(db,ids,clear?null:working?.draft);
 if(!await ask('Apagar '+keys.length+' item(ns)?','Exclusão definitiva, sem lixeira. Os anexos e assinaturas dos itens marcados também serão removidos. O histórico, os prazos e o estoque podem mudar. Backups externos permanecem intactos.','Apagar selecionados','trash'))return;
 if(base!==db||id!==uid||w!==working||view!=='cleanup')return;
 await persist(next,clear,true);resetNavigation();results=[];cleanupPage();notice('Seleção apagada.')
}
async function resetLocal(){
 if(!uid||view!=='cleanup'||draft)return;
 const id=uid,base=db;
 const answer=await glassDialog({title:'Apagar tudo e recomeçar?',image:'trash',message:'Conta '+db.email+'. Serão apagados registros, revisões, rascunhos, equipe, evidências, lixeira, estudos, modelos e preferências. Sem desfazer. Nome, login e arquivos externos permanecem.',inputs:[{name:'password',type:'password',label:'Senha atual',required:true}],actions:[['cancel','Cancelar'],['ok','Apagar tudo','danger-button']]});
 if(!answer||id!==uid||base!==db)return;
 const pack=await account(id);
 try{await unseal(pack,await derive(answer.password,pack.salt))}catch{throw Error('Não foi possível validar a senha. Nada foi apagado.')}
 if(id!==uid||base!==db||view!=='cleanup')return;
 await persist({email:db.email,name:db.name,cfg:initialConfig(),records:[],templates:{},updated:new Date().toLocaleString('pt-BR')},true,true);
 for(const k of [guideKey(),fieldLocalKey(),inspectionPreferenceKey(),'first'+id,'backup'+id])try{localStorage.removeItem(k)}catch{}
 guideMemory.delete(guideKey());guideIndex=0;fieldStack=[];fieldQuery='';autoInspectionAdvance=false;results=[];firstDeliveryUndo=null;lastRemoval=null;ddsFilter={q:'',group:'',status:'',month:'',limit:24};
 clearUsageTip();notice('');applyPreferences();startSessionHome();try{schedule()}catch{}
}

const deviationChoices={
 'Corte e lixamento':['Proteção do disco ausente ou danificada','Disco trincado ou incompatível','Empunhadura auxiliar ausente','Projeção de partículas sem proteção'],
 'Solda e oxicorte':['Fagulhas próximas a combustíveis','Cilindro sem fixação','Mangueira danificada','Ausência de anteparo de solda','Acúmulo de fumos de soldagem'],
 'Trabalho em altura':['Abertura sem proteção contra queda','Guarda-corpo incompleto','Andaime com piso incompleto','Escada danificada ou instável','Cinturão ou talabarte danificado','Ferramentas com risco de queda'],
 'Máquinas e energia':['Parte móvel exposta','Cabo elétrico com isolamento danificado','Painel elétrico aberto','Intervenção sem bloqueio de energia','Parada de emergência obstruída'],
 'Içamento e transporte':['Pessoa sob carga suspensa','Acessório de içamento danificado','Área de movimentação sem isolamento','Conflito entre pedestres e veículos'],
 'Usina e manutenção':['Vazamento de vapor','Superfície quente exposta','Acesso a espaço confinado sem controle','Vazamento de produto químico','Acúmulo de material combustível'],
 'EPI e organização':['EPI ausente','EPI danificado ou inadequado','Proteção coletiva removida','Passagem obstruída','Piso escorregadio','Rota de fuga bloqueada','Extintor com acesso obstruído','Sinalização ausente ou ilegível']
};
function deviationOptions(value=''){
 const groups={...deviationChoices,'Minhas opções':db.deviationTypes||[]};
 if(value&&!Object.values(groups).flat().includes(value))groups['Registro original']=[value];
 return '<option value="">Selecione o desvio</option>'+Object.entries(groups).filter(([,items])=>items.length).map(([name,items])=>'<optgroup label="'+html(name)+'">'+options(items,value)+'</optgroup>').join('')
}
function deviationSettings(){
 return '<h2>Tipos de desvio</h2>'+button(icon('plus')+' Criar opção de desvio','addDeviationType','','wide')+(db.deviationTypes||[]).map((v,i)=>button('<span>'+html(v)+'</span>'+icon('trash')+' Apagar','removeDeviationType',i,'row')).join('')
}
async function addDeviationType(){
 const result=await glassDialog({title:'Criar opção de desvio',image:'NC',inputs:[{name:'title',label:'Nome do desvio',required:true}],validate:d=>!d.title.trim()||d.title.trim().length>120?'Use de 1 a 120 caracteres.':'',actions:[['cancel','Cancelar'],['ok','Salvar opção','primary']]});
 if(!result)return;
 const name=result.title.trim().replace(/\s+/g,' '),custom=db.deviationTypes||[];
 const found=[...Object.values(deviationChoices).flat(),...custom].find(x=>normalized(x)===normalized(name));
 if(!found)await persist({...db,deviationTypes:[...custom,name]});
 if(draft?.t==='NC'){
  const select=formControl($('#record'),'title');select.innerHTML=deviationOptions(found||name);
  select.dispatchEvent(new Event('input',{bubbles:true}));queueCheckpoint(true)
 }else page('Conta');
 notice(found?'Essa opção já existe.':'Opção salva para os próximos desvios.')
}
async function removeDeviationType(index){
 const v=db.deviationTypes?.[index];if(!v||!await ask('Apagar opção?',v+' será removida da lista. As fichas existentes serão mantidas.','Apagar','trash'))return;
 await persist({...db,deviationTypes:db.deviationTypes.filter(x=>x!==v)});page('Conta');notice('Opção removida.')
}
function deleteButton(r){return button(icon('trash')+' Apagar','cleanup',r.id,'delete-visible')}
