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
 inspectionIndex=Math.max(0,draft.items.findIndex(i=>!i.status));
 try{autoInspectionAdvance=localStorage.getItem(inspectionPreferenceKey())==='1'}catch(e){autoInspectionAdvance=false}
 clearUsageTip();
 const dlg=$('#inspection');
 dlg.oncancel=e=>{e.preventDefault();exitInspection()};
 paintInspection(1);dlg.showModal()
}
function paintInspection(direction){
 const dlg=$('#inspection'),f=$('#record').elements,it=draft.items[inspectionIndex];
 const count=draft.items.length,n=inspectionIndex+1;
 const label=f.equipment.value,grinder=label==='Esmerilhadeira'||label==='Lixadeira / esmerilhadeira';
 const progress=Array.from({length:Math.min(count,24)},(_,k)=>'<i class="'+(k<Math.round(n/count*Math.min(count,24))?'filled':'')+'"></i>').join('');
 dlg.innerHTML='<article><div class="inspection-title">'+button(icon('back')+'<span class="sr">Voltar à ficha</span>','exitInspection','','close')+'Inspeção<div class="identity">'+wordmark()+'<strong>SST Campo</strong></div></div>'+
 '<section class="equipment"><div class="machine">'+productArt('equipment',label)+'<div><h2>'+html(label)+'</h2><p>'+html(f.tag.value)+'</p></div></div>'+
 '<div class="count"><b>'+padCount(n)+'</b> / '+padCount(count)+'</div><div class="steps" aria-label="Item '+n+' de '+count+'">'+progress+'</div></section>'+
 button(art('DOC')+' Guia de Campo','fgOpen',fieldContext(label),'field-context wide')+'<label class="inspection-auto"><input id="inspectionAuto" type="checkbox" '+(autoInspectionAdvance?'checked':'')+'> Avançar ao marcar Conforme</label><div class="question"><h1>'+html(it.text)+'</h1><div class="choices">'+answers.map((answer,k)=>button('<i>'+icon('check')+'</i>'+(k===2?'Não se aplica':answer),'status',k,'choice')).join('')+'</div>'+
 '<label id="reason">Observação do desvio<textarea id="inspectionNote" placeholder="Descreva o que encontrou">'+html(it.note)+'</textarea></label><label id="correctiveAction">Ação corretiva (se definida)<textarea placeholder="Descreva a ação ou encaminhamento">'+html(it.action||'')+'</textarea></label>'+
 button(art('camera')+'Adicionar evidência','evidence','','evidence')+'<div id="sources" class="flex" hidden>'+button('Câmera','itemPhoto')+button('Galeria','itemGallery')+'</div><small id="photoState" role="status"></small></div>'+
 '<footer>'+button((n===count?'Revisar ficha':'Próximo item')+' '+icon('forward'),'nextItem','','primary wide')+
 (n>1?button('Item anterior','prevItem','','light'):'')+'</footer></article>';
 $('#inspectionAuto').onchange=e=>setInspectionAdvance(e.target.checked);
 $('#reason textarea').oninput=e=>{invalidate();it.note=e.target.value;queueCheckpoint()};
 $('#correctiveAction textarea').oninput=e=>{invalidate();it.action=e.target.value;queueCheckpoint()};
 dlg.scrollTop=0;
 showSelection();animateIn($('.question'),direction*20)
}
function showSelection(){
 const it=draft.items[inspectionIndex];
 document.querySelectorAll('.choice').forEach((b,k)=>b.setAttribute('aria-pressed',String(answers[k]===it.status)));
 $('#reason').hidden=it.status!=='Não conforme'&&!it.note;
 $('#correctiveAction').hidden=it.status!=='Não conforme'&&!it.action;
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
 inspectionIndex=next;paintInspection(direction);queueCheckpoint(true)
}
function exitInspection(){
 const dlg=$('#inspection');dlg.close();dlg.innerHTML='';
 drawItems();$('#extra').scrollIntoView({block:'center'})
}
