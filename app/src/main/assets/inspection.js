'use strict';
let inspectionIndex=0;
const answers=['Conforme','Não conforme','Não aplicável'];
function beginInspection(){
 const form=$('#record');
 for(const el of [form.elements.equipment,form.elements.tag])if(!el.reportValidity())return;
 if(!draft.items.length||draft.items.some(i=>!i.text.trim())){
  $('#extra details').open=true;notice('Preencha o texto de todos os itens.');return
 }
 inspectionIndex=Math.max(0,draft.items.findIndex(i=>!i.status));
 const dlg=$('#inspection');
 dlg.oncancel=e=>{e.preventDefault();exitInspection()};
 paintInspection(1);dlg.showModal()
}
function paintInspection(direction){
 const dlg=$('#inspection'),f=$('#record').elements,it=draft.items[inspectionIndex];
 const count=draft.items.length,n=inspectionIndex+1,pct=Math.round(100*n/count);
 dlg.innerHTML='<article><div class="inspection-title">'+button(icon('back')+'<span class="sr">Voltar à ficha</span>','exitInspection','','close')+'Inspeção</div>'+
 '<section class="equipment"><h2>'+html(f.equipment.value)+'</h2><p>'+html(f.tag.value)+'</p></section>'+
 '<div class="bar"><span>Item '+n+' de '+count+'</span><span>'+pct+'%</span></div><div class="track"><div style="width:'+pct+'%"></div></div>'+
 '<div class="question"><h1>'+html(it.text)+'</h1><div class="choices">'+answers.map((answer,k)=>button('<i>'+icon('check')+'</i>'+(k===2?'Não se aplica':answer)+'<span></span>','status',k,'choice')).join('')+'</div>'+
 '<label id="reason">Observação ou ação corretiva<textarea placeholder="Descreva o que encontrou">'+html(it.note)+'</textarea></label>'+
 '<div class="photos">'+button(icon('camera')+' Adicionar foto','itemPhoto')+button('Galeria','itemGallery')+'</div><small id="photoState" role="status"></small></div>'+
 '<footer>'+(n>1?button(icon('back')+' Anterior','prevItem'):'')+button((n===count?'Revisar ficha':'Próximo item')+' '+icon('arrow'),'nextItem','','primary')+'</footer></article>';
 $('#reason textarea').oninput=e=>{invalidate();it.note=e.target.value};
 dlg.scrollTop=0;
 showSelection();animateIn($('.question'),direction*20)
}
function showSelection(){
 const it=draft.items[inspectionIndex];
 document.querySelectorAll('.choice').forEach((b,k)=>b.setAttribute('aria-pressed',String(answers[k]===it.status)));
 $('#reason').hidden=it.status!=='Não conforme'&&!it.note;
 $('#inspection [data-act=nextItem]').disabled=!it.status
}
function chooseStatus(index){
 const it=draft.items[inspectionIndex],value=answers[index];
 if(it.status!==value){invalidate();it.status=value}
 showSelection()
}
function moveItem(direction){
 const next=inspectionIndex+direction;
 if(next>=draft.items.length)return exitInspection();
 if(next<0)return;
 inspectionIndex=next;paintInspection(direction)
}
function exitInspection(){
 const dlg=$('#inspection');dlg.close();dlg.innerHTML='';
 drawItems();$('#extra').scrollIntoView({block:'center'})
}
