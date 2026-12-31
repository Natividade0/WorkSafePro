'use strict';
// Operational state is a projection of immutable records, not a second database.
const ncStages=['Em aberto','Em correção','Aguardando verificação','Resolvido'];
function ncStage(r){
 if(['Concluído','Não aplicável','Resolvido'].includes(r.f.state))return 'Resolvido';
 if(r.f.state==='Aguardando verificação')return ncStages[2];
 if(['Em acompanhamento','Em correção'].includes(r.f.state))return ncStages[1];
 return ncStages[0]
}
function ncRecords(){
 const map=new Map();
 for(const r of latest().filter(r=>r.t==='NC'&&!r.archived)){
  const key=r.code||r.id,old=map.get(key);
  if(!old||r.final&&!old.final)map.set(key,r)
 }
 return [...map.values()]
}
const openDeviations=()=>ncRecords().filter(r=>ncStage(r)!=='Resolvido').sort((a,b)=>(a.f.due||'9999').localeCompare(b.f.due||'9999'));
function routineGroups(date=today()){
 const g=dueGroups(date);
 const only=a=>a.filter(r=>r.t!=='NC');
 return {deviations:openDeviations(),late:g.late,today:g.today,soon:g.soon,later:g.later,unscheduled:only(g.unscheduled)}
}
function routineDue(k){
 const labels={late:'Prazos vencidos',today:'Compromissos de hoje',soon:'Próximos vencimentos',unscheduled:'Sem prazo definido'};
 const list=routineGroups()[k]||[];view='routineDue';draft=null;current=null;
 render(pageTitle(labels[k]||'Minha rotina')+(list.length?paged('routine',list,part=>part.map(r=>r.t==='NC'?ncRow(r):validDate(r.f.due)?dueRow(r):row(r)).join('')):empty('Nenhuma pendência neste grupo.'))+button('Agenda completa','allDue','','wide light'))
}
function assetIdentity(r){
 const f=r?.f||{};
 if(!f.equipment?.trim()||!f.tag?.trim())return '';
 // Unit + equipment type + actual tag, not the equipment model alone.
 return JSON.stringify([normalized(f.site),normalized(f.equipment),normalized(f.tag)])
}
function assetRecords(r){
 const identity=assetIdentity(r);
 return identity?active('INS').filter(x=>assetIdentity(x)===identity):[]
}
function originInspection(r){
 if(r.f.sourceId){const x=get(r.f.sourceId);if(x?.t==='INS')return x}
 return db.records.find(x=>x.t==='INS'&&x.code===r.f.sourceCode&&x.final)
}
function relatedDeviations(r){return ncRecords().filter(x=>x.f.sourceCode===r.code||x.f.sourceId===r.id)}
function relatedPeople(r){return latest().filter(x=>x.t!=='COL'&&!x.archived&&(samePerson(x.f.person,r.id)||(x.signers||[]).some(a=>samePerson(a.id,r.id))))}
function recordSearch(r){
 return normalized([r.code,types[r.t],...Object.values(r.f),...(r.delivery||[]).map(x=>x.item+' '+x.ca),personName(r.f.person),...(r.signers||[]).map(s=>s.name),...(r.items||[]).map(i=>[i.text,i.note,i.action].join(' '))].join(' '))
}
function ncRow(r){
 const state=ncStage(r),due=r.f.due;
 return button(recordArt(r)+'<span><b>'+html(titleOf(r))+'</b><small>'+html(statusLabel(r)+(r.f.assignee?' · '+r.f.assignee:'')+(validDate(due)?' · '+fmt(due):' · Sem prazo'))+'</small></span><span class="badge '+(state!=='Resolvido'&&validDate(due)&&due<today()?'urgent':'soon')+'">'+(state==='Resolvido'?'✓':validDate(due)&&due<today()?'Vencido':state==='Aguardando verificação'?'Verificar':'Abrir')+'</span>'+icon('arrow'),'detail',r.id,'row nc-row')
}
function ncCenter(stage='all'){
 view='ncCenter';draft=null;current=null;
 render(pageTitle('Acompanhamento de desvios')+'<input type="search" id="ncSearch" placeholder="Buscar equipamento, desvio ou responsável"><select id="ncStage" aria-label="Situação">'+options([['all','Todos os desvios'],...ncStages.map(x=>[x,x])],stage)+'</select><div id="ncResults"></div>'+button('+ Registrar desvio','new','NC','primary wide'));
 const draw=()=>{const q=normalized($('#ncSearch').value),k=$('#ncStage').value,records=ncRecords();$('#ncResults').innerHTML=ncStages.filter(s=>k==='all'||s===k).map(s=>{const list=records.filter(r=>ncStage(r)===s&&(!q||recordSearch(r).includes(q)));return '<h2>'+s+' <small>'+list.length+'</small></h2>'+ (list.length?paged('nc'+ncStages.indexOf(s),list,part=>part.map(ncRow).join('')):empty('Nenhum desvio nesta etapa.'))}).join('')};
 $('#ncSearch').oninput=filterInput(draw);$('#ncStage').onchange=draw;draw()
}
function equipmentHistory(id){
 const r=get(id);if(!r||r.t!=='INS')return;
 view='equipmentHistory';draft=null;current=r;
 const list=assetRecords(r),codes=new Set(list.map(x=>x.code)),ids=new Set(list.map(x=>x.id));
 const issues=ncRecords().filter(x=>codes.has(x.f.sourceCode)||ids.has(x.f.sourceId));
 render(pageTitle('Histórico do equipamento')+'<section class="box machine">'+productArt('equipment',r.f.equipment)+'<div><h2>'+html(r.f.equipment)+'</h2><b>'+html(r.f.tag)+'</b><p>'+html(r.f.site||'Unidade não informada')+'</p></div></section>'+
 (!r.f.site?'<p>Sem unidade definida: confira se as identificações se referem ao mesmo equipamento.</p>':'')+
 button('Nova inspeção neste equipamento','assetNew',id,'primary wide')+button('Voltar à inspeção','detail',id,'wide light')+
 '<h2>Inspeções</h2>'+paged('asset',list,part=>rows(part,'Nenhuma inspeção finalizada.'))+'<h2>Desvios relacionados</h2>'+(issues.length?paged('issue',issues,part=>part.map(ncRow).join('')):empty('Nenhum desvio vinculado.')))
}
async function assetNew(id){
 const r=get(id);if(!r||!await allowNewForm())return;
 view='form';startForm('INS');const f=$('#record').elements;
 f.equipment.value=r.f.equipment;f.equipment.dispatchEvent(new Event('change',{bubbles:true}));
 for(const k of ['tag','site','sector'])f[k].value=r.f[k]||'';
 drawFieldSuggestions();queueCheckpoint(true)
}
function ncControls(r,next){
 if(next||!r.final&&r.prev||ncStage(r)==='Resolvido')return '';
 const state=ncStage(r),label=state===ncStages[0]?'Definir ação e iniciar correção':state===ncStages[1]?'Registrar correção executada':'Verificar e encerrar';
 return '<div class="nc-status box"><small>Situação do desvio</small><b>'+html(state)+'</b>'+
 (r.f.assignee?'<small>Responsável: '+html(r.f.assignee)+'</small>':'')+
 button(label,'ncAdvance',r.id,'primary wide')+
 (state===ncStages[2]?button('Correção insuficiente — retornar','ncReturn',r.id,'wide light'):'')+
 (r.final?button('Editar dados / anexar evidências','edit','','wide light'):'')+'</div>'
}
function validNCTransition(r,target,data){
 const from=ncStage(r),clean=k=>String(data[k]||'').trim(),f={...r.f};
 if(target===ncStages[1]&&from===ncStages[0]){
  for(const k of ['action','assignee','due'])f[k]=clean(k);
  if(!f.action||!f.assignee||!validDate(f.due))throw Error('Informe ação corretiva, responsável e prazo válido.')
 }else if(target===ncStages[2]&&from===ncStages[1]){
  if(!f.action?.trim()||!f.assignee?.trim()||!validDate(f.due))throw Error('Defina a ação, responsável e prazo antes de encaminhar.');
  f.correction=clean('correction');if(!f.correction)throw Error('Descreva a correção executada.');
 }else if(from===ncStages[2]&&target===ncStages[3]){
  f.close=clean('close');if(!f.close)throw Error('Registre o que foi verificado e o resultado.');
  f.verifiedBy=db.name;f.completedAt=new Date().toLocaleString('pt-BR')
 }else if(from===ncStages[2]&&target===ncStages[1]){
  f.correction=clean('correction');if(!f.correction)throw Error('Informe o motivo do retorno.');
 }else throw Error('Etapa inválida. Abra a versão atual do desvio.');
 f.state=target;f.revision='Acompanhamento: '+target;f.stageDate=String(data.stageDate||today());f.stageTime=String(data.stageTime||factTime());if(!validDate(f.stageDate)||!validTime(f.stageTime))throw Error('Confira data e horário da etapa.');return f
}
async function transitionNC(r,target,data){
 if(!r||r.t!=='NC'||!ncRecords().some(x=>x.id===r.id)||latest().some(x=>x.prev===r.id&&!x.final))throw Error('Abra a versão atual do desvio.');
 const f=validNCTransition(r,target,data),now=new Date().toLocaleString('pt-BR');
 // Legacy generated drafts are promoted in place; subsequent transitions become revisions.
 const next={...r,f,final:true,issued:now,recordedAt:new Date().toISOString(),id:r.final?crypto.randomUUID():r.id,rev:r.final?r.rev+1:r.rev,signers:[]};
 if(r.final)next.prev=r.id;
 delete next.signature;delete next.hash;next.hash=await digest(JSON.stringify(next));
 await persist({...db,records:[next,...db.records.filter(x=>x.id!==next.id)],updated:now});return next
}
async function ncAdvance(id,returnCorrection=false){
 const r=get(id);if(!r)return;
 const from=ncStage(r),to=returnCorrection?ncStages[1]:ncStages[ncStages.indexOf(from)+1];
 if(!to)return;
 let inputs, message;
 if(from===ncStages[0]){inputs=[{name:'action',label:'Ação corretiva',value:r.f.action,required:true},{name:'assignee',label:'Responsável pela correção',value:r.f.assignee,required:true},{name:'due',label:'Prazo',type:'date',value:r.f.due,required:true}];message='Registre o encaminhamento. Isto não autoriza a execução da atividade.'}
 else if(from===ncStages[1]){inputs=[{name:'correction',label:'O que foi corrigido',required:true}];message='A execução foi informada. A verificação ainda está pendente.'}
 else if(returnCorrection){inputs=[{name:'correction',label:'O que ainda precisa ser corrigido',required:true}];message='O desvio continuará aberto.'}
 else {inputs=[{name:'close',label:'O que você verificou e qual foi o resultado',required:true}];message='Encerre somente após verificar a eficácia da correção. Se necessário, anexe evidência na ficha antes desta etapa.'}
 inputs.push({name:'stageDate',label:'Data do fato da etapa',type:'date',value:today(),optional:true},{name:'stageTime',label:'Horário do fato da etapa',type:'time',value:factTime(),optional:true});
 const data=await glassDialog({title:to,message,inputs,actions:[['cancel','Cancelar'],['ok',to===ncStages[3]?'Confirmar verificação':'Salvar etapa','primary']]});
 if(!data)return;
 const next=await transitionNC(r,to,data);detail(next.id);notice('Etapa registrada. Histórico preservado.')
}
function inspectionDDS(r){
 const txt=[r.f.equipment,r.f.title,r.f.body,...(r.items||[]).filter(i=>i.status==='Não conforme').map(i=>i.text+' '+i.note)].join(' ');
 const id=fieldContext(txt),groups={height:'height',weld:'hot',grinder:'tools',torch:'hot',lifting:'lift',confined:'confined',machines:'tools',loto:'electric',scaffold:'height',fire:'emergency',ppe:'ppe',mill:'usina',pressure:'usina',health:'health',approach:'behavior',risk:'behavior'};
 return groups[id]||'behavior'
}
function ddsFromInspection(id){
 const r=get(id);if(!r)return;
 ddsFilter={q:'',group:inspectionDDS(r),status:'',month:'',limit:24};ddsHub()
}
