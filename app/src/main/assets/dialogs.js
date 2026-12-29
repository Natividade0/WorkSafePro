'use strict';
let dismissGlass=null;
function glassDialog({title,message='',image='NC',visual='',inputs=[],actions=[['cancel','Cancelar'],['ok','Confirmar','primary']]}){
 clearUsageTip();
 return new Promise(resolve=>{
  const d=$('#basic');
  const finish=value=>{dismissGlass=null;d.close();d.innerHTML='';resolve(value)};
  dismissGlass=()=>finish(null);
  d.className='glass-dialog';
  d.innerHTML='<form><div class="modal-top">'+(visual||art(image))+'<button type="button" class="close" aria-label="Fechar">'+icon('x')+'</button></div><h2 id="modalTitle">'+html(title)+'</h2><p>'+html(message)+'</p>'+inputs.map(i=>'<label>'+html(i.label)+'<input name="'+html(i.name)+'" type="'+(i.type||'text')+'" '+(i.type==='file'?'accept="image/*"':'value="'+html(i.value||'')+'"')+(i.required?' required':'')+(i.readonly?' readonly':'')+'></label>').join('')+'<div class="modal-actions">'+actions.map(([id,label,cls])=>'<button type="button" class="'+(cls||'')+'" data-modal="'+id+'">'+html(label)+'</button>').join('')+'</div></form>';
  const form=d.querySelector('form');
  d.setAttribute('aria-labelledby','modalTitle');
  form.onsubmit=e=>{e.preventDefault();d.querySelector('.modal-actions .primary')?.click()};
  d.querySelector('.close').onclick=dismissGlass;
  d.querySelectorAll('[data-modal]').forEach(b=>b.onclick=()=>{const id=b.dataset.modal;if(id==='cancel')return finish(null);if(inputs.length){if(!form.reportValidity())return;return finish(Object.fromEntries(new FormData(form)))}finish(id)});
  d.oncancel=e=>{e.preventDefault();dismissGlass?.()};d.showModal()
 })
}
async function ask(title,message,yes='Confirmar',image='NC'){return (await glassDialog({title,message,image,actions:[['cancel','Cancelar'],['ok',yes,'primary']]}))==='ok';}
function photoDialog(src){return glassDialog({title:'Evidência fotográfica',visual:'<img class="photo-large" src="'+html(src)+'" alt="Evidência">',actions:[['cancel','Fechar','primary']]})}
