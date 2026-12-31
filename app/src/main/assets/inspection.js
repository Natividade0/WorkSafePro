'use strict';
let inspectionIndex=0,autoInspectionAdvance=false;
const inspectionPreferenceKey=()=>String(uid||'local')+':inspection-auto';
function setInspectionAdvance(enabled){autoInspectionAdvance=enabled;try{localStorage.setItem(inspectionPreferenceKey(),enabled?'1':'0')}catch(e){}}
const answers=['Conforme','Não conforme','Não aplicável'];
function beginInspection(){
 const form=$('#record');
 for(const el of [form.elements.equipment,form.elements.tag])if(!el.reportValidity())return;
 if(!draft.items.length||draft.items.some(i=>!i.text.trim())){
  $('#extra details').open=true;notice('Preencha o texto de todos os itens.');return
 }
 inspectionIndex=Number.isInteger(draft.inspectionCursor)?Math.min(Math.max(0,draft.inspectionCursor),draft.items.length-1):Math.max(0,draft.items.findIndex(i=>!i.status));draft.inspectionOpen=true;draft.inspectionCursor=inspectionIndex;
 try{autoInspectionAdvance=localStorage.getItem(inspectionPreferenceKey())==='1'}catch(e){autoInspectionAdvance=false}
 clearUsageTip();
 const dlg=$('#inspection');
 dlg.oncancel=e=>{e.preventDefault();exitInspection()};
 paintInspection(1);dlg.showModal();queueCheckpoint(true)
}
function paintInspection(direction){
 const dlg=$('#inspection'),f=$('#record').elements,it=draft.items[inspectionIndex];
 const count=draft.items.length,n=inspectionIndex+1;
 const label=f.equipment.value,follow=draft.inspectionFollowup||{};
 const progress=Array.from({length:Math.min(count,24)},(_,k)=>'<i class="'+(k<Math.round(n/count*Math.min(count,24))?'filled':'')+'"></i>').join('');
 dlg.innerHTML='<article><div class="inspection-title">'+button(icon('back')+'<span class="sr">Voltar à ficha</span>','exitInspection','','close')+'<b>Inspeção</b>'+button(icon('book')+'<span class="sr">Guia de Campo</span>','fgOpen',fieldContext(label),'icon-control inspection-guide')+'</div>'+
 '<section class="equipment"><div class="machine">'+productArt('equipment',label)+'<div><h2>'+html(label)+'</h2><p>'+html(f.tag.value)+'</p></div></div></section>'+
 '<div class="inspection-progress"><span>Item '+n+' de '+count+'</span><small>'+draft.items.filter(x=>x.status).length+' respondidos</small></div><div class="steps" aria-label="Item '+n+' de '+count+'">'+progress+'</div>'+
 '<div class="question"><section class="answer-panel"><h1>'+html(it.text)+'</h1><div class="choices">'+answers.map((answer,k)=>button('<i>'+icon('check')+'</i>'+(k===2?'Não se aplica':answer),'status',k,'choice')).join('')+'</div></section>'+
 '<label id="reason">O que foi identificado?<textarea id="inspectionNote" placeholder="Descreva o desvio">'+html(it.note)+'</textarea></label><label id="correctiveAction">Orientação / ação corretiva<textarea placeholder="Registre a orientação realmente dada">'+html(it.action||'')+'</textarea></label>'+
  '<details id="inspectionFollowup"><summary>Acompanhamento (opcional)</summary><label>Responsável pela correção<input maxlength="200" id="inspectionAssignee" value="'+html(follow.assignee||'')+'"></label><label>Prazo proposto<input id="inspectionDue" type="date" value="'+html(follow.due||'')+'"></label><small>Aplicado ao desvio vinculado desta inspeção, sem confirmar correção.</small></details>'+button(icon('camera')+' Adicionar evidência' ,'evidence','','evidence')+'<div id="sources" class="flex" hidden>'+button('Câmera','itemPhoto')+button('Galeria','itemGallery')+'</div><small id="photoState" role="status">'+(draft.photos.some(p=>p.caption?.startsWith('Item '+n+' •'))?'Evidência vinculada ao item':'')+'</small></div>'+
 '<details class="inspection-options"><summary>Opções da inspeção</summary><label class="inspection-auto"><input id="inspectionAuto" type="checkbox" '+(autoInspectionAdvance?'checked':'')+'> Avançar ao marcar Conforme</label>'+button('Descartar inspeção','discardDraft','','delete-visible')+'</details>'+
 '<footer><div class="inspection-footer-row">'+(n>1?button(icon('back')+'<span class="sr">Item anterior</span>','prevItem','','icon-control'):'')+button((n===count?'Revisar ficha':'Próximo item')+' '+icon('forward'),'nextItem','','primary wide')+'</div></footer></article>';

 $('#inspectionAuto').onchange=e=>setInspectionAdvance(e.target.checked);
 $('#reason textarea').oninput=e=>{invalidate();it.note=e.target.value;queueCheckpoint()};
 $('#correctiveAction textarea').oninput=e=>{invalidate();it.action=e.target.value;queueCheckpoint()};
 for(const [id,k] of [['inspectionAssignee','assignee'],['inspectionDue','due']])$('#'+id).oninput=e=>{invalidate();(draft.inspectionFollowup??={})[k]=e.target.value;queueCheckpoint()};
 dlg.scrollTop=0;
 showSelection();animateIn($('.question'),direction*20)
}
function showSelection(){
 const it=draft.items[inspectionIndex];
 document.querySelectorAll('.choice').forEach((b,k)=>b.setAttribute('aria-pressed',String(answers[k]===it.status)));
 $('#reason').hidden=it.status!=='Não conforme'&&!it.note;
 $('#correctiveAction').hidden=it.status!=='Não conforme'&&!it.action;
 $('#inspectionFollowup').hidden=it.status!=='Não conforme';
 $('#inspection .inspection-progress small').textContent=draft.items.filter(x=>x.status).length+' de '+draft.items.length+' avaliados';
 $('#inspection [data-act=nextItem]').disabled=!it.status
}
function chooseStatus(index){
 const it=draft.items[inspectionIndex],value=answers[index];
 if(it.status!==value){invalidate();it.status=value;queueCheckpoint(true)}
 showSelection();
 if(value==='Conforme'&&autoInspectionAdvance&&inspectionIndex<draft.items.length-1&&!it.note&&!it.action)moveItem(1);
}
function moveItem(direction){
 const next=inspectionIndex+direction;
 if(next>=draft.items.length)return exitInspection();
 if(next<0)return;
 inspectionIndex=next;draft.inspectionCursor=next;paintInspection(direction);queueCheckpoint(true)
}
function exitInspection(){
 const dlg=$('#inspection');draft.inspectionOpen=false;draft.inspectionCursor=inspectionIndex;dlg.close();dlg.innerHTML='';queueCheckpoint(true);
 drawItems();syncFinishButton();$('#extra').scrollIntoView({block:'center'})
}
