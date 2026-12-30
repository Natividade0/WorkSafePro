'use strict';
let dismissGlass=null;
function glassDialog({title,message='',image='NC',visual='',inputs=[],validate=null,actions=[['cancel','Cancelar'],['ok','Confirmar','primary']]}){
 clearUsageTip();
 return new Promise(resolve=>{
  const d=$('#basic');
  const finish=value=>{dismissGlass=null;d.close();d.innerHTML='';resolve(value)};
  dismissGlass=()=>finish(null);
  d.className='glass-dialog';
  const input=i=>{const a='name="'+html(i.name)+'" '+(i.required?' required':'')+(i.readonly?' readonly':'');
   return '<label>'+html(i.label)+(i.choices?'<select '+a+'><option value="">Selecionar</option>'+options(i.choices,i.value)+'</select>':i.type==='textarea'?'<textarea '+a+' rows="3">'+html(i.value||'')+'</textarea>':'<input '+a+' type="'+(i.type||'text')+'" '+(i.type==='file'?'accept="'+html(i.accept||'image/*')+'"':'value="'+html(i.value||'')+'"')+'>')+'</label>'};
  const optional=inputs.filter(i=>i.optional);
  d.innerHTML='<form><div class="modal-top">'+(visual||art(image))+'<button type="button" class="close" aria-label="Fechar">'+icon('x')+'</button></div><h2 id="modalTitle">'+html(title)+'</h2><p>'+html(message)+'</p>'+inputs.filter(i=>!i.optional).map(input).join('')+(optional.length?'<details><summary>Complementos, comprovantes e horário</summary>'+optional.map(input).join('')+'</details>':'')+'<div class="modal-actions">'+actions.map(([id,label,cls])=>'<button type="button" class="'+(cls||'')+'" data-modal="'+id+'">'+html(label)+'</button>').join('')+'</div></form>';
  const form=d.querySelector('form');
  d.setAttribute('aria-labelledby','modalTitle');
  form.onsubmit=e=>{e.preventDefault();d.querySelector('.modal-actions .primary')?.click()};
  d.querySelector('.close').onclick=dismissGlass;
  d.querySelectorAll('[data-modal]').forEach(b=>b.onclick=()=>{const id=b.dataset.modal;if(id==='cancel')return finish(null);if(inputs.length){if(!form.reportValidity())return;const data=Object.fromEntries(new FormData(form));const error=validate?.(data);if(error){let el=form.querySelector('.modal-error');if(!el){el=document.createElement('p');el.className='modal-error';el.setAttribute('role','alert');form.insertBefore(el,form.querySelector('.modal-actions'))}el.textContent=error;return}return finish(data)}finish(id)});
  d.oncancel=e=>{e.preventDefault();dismissGlass?.()};d.showModal()
 })
}
async function ask(title,message,yes='Confirmar',image='NC'){return (await glassDialog({title,message,image,actions:[['cancel','Cancelar'],['ok',yes,'primary']]}))==='ok';}
function photoDialog(src){return glassDialog({title:'Evidência fotográfica',visual:'<img class="photo-large" src="'+html(src)+'" alt="Evidência">',actions:[['cancel','Fechar','primary']]})}
