'use strict';
const deliveryFields=['item','ca','size','qty'];
const isDeliveryLine=x=>!!x&&deliveryFields.every(k=>typeof x[k]==='string');
const deliveryLines=r=>[r.f,...(r.delivery||[])];
const validQty=n=>Number.isSafeInteger(Number(n))&&Number(n)>0;
// Suggestions come only from previously finalized records on this account.
// Never assume that a previous CA/model applies to a new delivery.
function caSuggestions(item){
 if(!item)return [];
 const seen=new Set(),out=[];
 for(const r of latest()){
  if(!r.final||r.archived||!['EPI','EST'].includes(r.t))continue;
  for(const l of r.t==='EPI'?deliveryLines(r):[r.f]){
   const ca=String(l.ca||'').trim();
   if(normalized(l.item)!==normalized(item)||!ca||seen.has(ca))continue;
   seen.add(ca);out.push(ca);if(out.length===8)return out;
  }
 }
 return out
}
function equipmentTags(equipment,site){
 if(!equipment)return [];
 return [...new Set(active('INS').filter(r=>normalized(r.f.equipment)===normalized(equipment)&&normalized(r.f.site)===normalized(site)).map(r=>String(r.f.tag||'').trim()).filter(Boolean))].slice(0,12)
}
function drawFieldSuggestions(){
 const f=$('#record')?.elements;if(!f)return;
 const ca=$('#knownCa'),tags=$('#knownTags'),sectors=$('#knownSectors');
 if(sectors){const site=f.site?.value;sectors.innerHTML=options(site?[...new Set(latest().filter(r=>r.final&&!r.archived&&r.f.site===site&&r.f.sector).map(r=>r.f.sector))].slice(0,12):[])}
 if(ca&&draft&&['EPI','EST'].includes(draft.t)){
  const values=caSuggestions(formControl($('#record'),'item')?.value);ca.innerHTML=options(values);
  const choices=$('#caChoices');if(choices){choices.hidden=!!f.ca?.value||!values.length;choices.innerHTML=choices.hidden?'':'<small>CA anteriores • confira o CA do EPI atual</small><div class="flex">'+values.slice(0,3).map(v=>button('CA '+html(v),'useCa',v,'light')).join('')+'</div>'}
 }
 if(tags&&draft?.t==='INS'){
  const values=equipmentTags(f.equipment?.value,f.site?.value);tags.innerHTML=options(values);
  const choices=$('#tagChoices');if(choices){choices.hidden=!!f.tag?.value||!values.length;choices.innerHTML=choices.hidden?'':'<small>Identificações já utilizadas neste local</small><div class="flex">'+values.slice(0,3).map(v=>button(html(v),'useTag',v,'light')).join('')+'</div>'}
 }
}
function syncConditionalFields(){
 const f=$('#record')?.elements;if(!f||!draft)return;
 const el=$('#reminderFields');if(el)el.hidden=!f.due?.value;
 const close=$('#correctionEvidence');if(close)close.hidden=f.state?.value!=='Concluído'&&!f.close?.value;
}
function samePerson(id,other){
 return !!id&&!!other&&(id===other||!!get(id)?.code&&get(id).code===get(other)?.code);
}
function duplicateWarning(t,f,previous,id,extra=[]){
 const list=active(t).filter(r=>r.id!==previous&&r.id!==id);
 if(t==='COL'&&!f.reg&&list.some(r=>normalized(r.f.name)===normalized(f.name)))return 'Já existe um colaborador com esse nome. Se for outra pessoa, você pode continuar; informe a matrícula se disponível.';
 if(t==='AGE'&&f.person&&list.some(r=>!doneState(r)&&samePerson(r.f.person,f.person)&&normalized(r.f.title)===normalized(f.title)&&r.f.due===f.due))return 'Já existe um lembrete pendente para esse colaborador, assunto e vencimento. Deseja manter os dois?';
 if(t==='EPI'){
  const seen=new Set();
  for(const l of [f,...extra]){
   const k=normalized(l.item)+'|'+normalized(l.ca)+'|'+normalized(l.size);
   if(seen.has(k))return 'O mesmo EPI, CA e tamanho aparece mais de uma vez. Confira as quantidades antes de continuar.';
   seen.add(k)
  }
 }
 return ''
}

function requiredDelivery(line){return !!line.item?.trim()&&!!line.ca?.trim()&&validQty(line.qty)}
function drawDelivery(){
 const el=$('#extra');if(!el||draft.t!=='EPI')return;
 const count=$('#deliveryCount');if(count)count.textContent=String(1+(draft.delivery||[]).length)+' item(ns)';
 const input=(line,i,k)=>'<label>'+(k==='ca'?'CA *':k==='qty'?'Qtd. *':'Tamanho / modelo')+'<input data-delivery="'+i+'" data-key="'+k+'" value="'+html(line[k])+'" '+(k==='qty'?'type="number" min="1" step="1"':k==='ca'?'type="text" inputmode="numeric" list="caExtra'+i+'"':'type="text"')+(k==='size'?'':' required')+'>'+(k==='ca'?'<datalist id="caExtra'+i+'">'+options(caSuggestions(line.item))+'</datalist>':'')+'</label>';
 el.innerHTML=(draft.delivery||[]).map((line,i)=>'<div class="epi-line delivery-line"><div class="epi-line-head"><small>Item '+padCount(i+2)+'</small>'+button(icon('x')+'<span class="sr">Remover item '+(i+2)+'</span>','rmDelivery',i,'light')+'</div>'+
 '<div class="epi-product">'+productArt('epi',line.item)+'<div class="epi-selection"><label>EPI *<select required data-delivery="'+i+'" data-key="item"><option value="">Selecionar EPI</option>'+options([...new Set([...catalogList('epi'),...(line.item?[line.item]:[])])],line.item)+'</select></label></div></div><div class="epi-line-fields">'+input(line,i,'ca')+input(line,i,'qty')+'</div><details class="epi-options" '+(line.size?'open':'')+'><summary>Tamanho / modelo</summary>'+input(line,i,'size')+'</details></div>').join('')+button(icon('plus')+' Adicionar EPI','addDelivery','','epi-add wide');
 el.querySelectorAll?.('[data-key=qty]').forEach(input=>decorateQuantity(input,input.dataset.delivery));
 compactDelivery();
 el.oninput=e=>{const d=e.target.dataset;if(d.delivery!=null){const line=draft.delivery[+d.delivery];if(d.key==='item'&&line.item!==e.target.value){if(line.item){line.ca='';line.size=''}line.item=e.target.value;drawDelivery()}else line[d.key]=e.target.value;queueCheckpoint()}}
}
function addTeam(){
 const chosen=[...document.querySelectorAll('#teamPick input:checked')].map(el=>get(el.value)).filter(r=>r&&!draft.signers.some(s=>s.id===r.id||get(s.id)?.code===r.code));
 if(!chosen.length)throw Error('Selecione pelo menos um colaborador.');
 delete draft.signature;draft.signers.push(...chosen.map(r=>({id:r.id,name:r.f.name,job:r.f.job,reg:r.f.reg})));drawPeople();drawTeamChoices();queueCheckpoint()
}
function drawTeamChoices(){
 const el=$('#teamPick');if(!el)return;
 const people=active('COL').filter(r=>!draft.signers.some(s=>s.id===r.id||get(s.id)?.code===r.code));
 el.innerHTML=people.length?'<div class="team-select-list">'+people.map(r=>'<label><input type="checkbox" value="'+html(r.id)+'"><span>'+html(r.f.name)+'<small>'+html(r.f.job+' • '+r.f.reg)+'</small></span></label>').join('')+'</div>'+button('Adicionar selecionados','addTeam','','primary wide'):empty('Nenhum colaborador disponível para adicionar.');
}
function validateMovements(t,f,extra,previous){
 const lines=t==='EPI'?[f,...extra]:[f],delta={};
 if(lines.some(l=>!requiredDelivery(l)))throw Error('Informe EPI, CA e quantidade inteira positiva de cada item.');
 if(t==='EPI'&&f.stockMode==='direct')return;
 const m=stock(previous);
 for(const l of lines){const k=stockKey(l),n=Number(l.qty);delta[k]=(delta[k]||0)+(t==='EST'&&f.movement==='Entrada'?n:-n)}
 const keys=new Set(Object.keys(delta));
 if([...keys].some(k=>(m[k]?.total||0)+(delta[k]||0)<0))throw Error('Saldo insuficiente para um ou mais EPIs. Confira o estoque e o CA.')
}
async function derivedIssue(inspection,records){
 if(inspection.t!=='INS'||!inspection.final||inspection.f.result!=='Com não conformidades')return null;
 const existing=relatedDeviations(inspection);
 const f=inspection.f,now=new Date(),issues=inspection.items.filter(x=>x.status==='Não conforme');
 const body=issues.map((a,i)=>(i+1)+'. '+a.text+(a.note?' — '+a.note:'')).join('\n');
 if(existing.some(x=>x.f.sourceId===inspection.id||x.f.body===body))return null;
 const r={t:'NC',f:{date:f.date,time:f.time,site:f.site||'',sector:f.sector||'',owner:f.owner,title:'Desvios • '+f.equipment+' • '+f.tag,body,action:issues.filter(a=>a.action?.trim()).map(a=>a.text+' — '+a.action.trim()).join('\n'),due:f.followupDue||'',state:'Em aberto',sourceCode:inspection.code,sourceId:inspection.id,assignee:f.followupAssignee||''},photos:[],signers:[],items:[],alerts:defaultAlerts(),cfg:{...db.cfg},final:true,issued:now.toLocaleString('pt-BR'),id:crypto.randomUUID(),code:nextRecordCode('NC',records),rev:1};
 r.hash=await digest(JSON.stringify(r));return r
}

async function quickWorker(){
 const f=await glassDialog({title:'Cadastrar colaborador',image:'Equipe',inputs:[{name:'name',label:'Nome completo',required:true},{name:'job',label:'Função (opcional)'},{name:'reg',label:'Matrícula (opcional)'}],actions:[['cancel','Cancelar'],['ok','Cadastrar','primary']]});
 if(!f?.name.trim())return;
 const name=f.name.trim(),job=(f.job||'').trim(),reg=(f.reg||'').trim();
 if(reg&&active('COL').some(r=>normalized(r.f.reg)===normalized(reg)))throw Error('Matrícula já cadastrada. Selecione o colaborador na lista.');
 const warning=duplicateWarning('COL',{name,reg},null,null);if(warning&&!await ask('Conferir cadastro',warning,'Cadastrar mesmo assim','Equipe'))return;
 const now=new Date(),r={t:'COL',id:crypto.randomUUID(),f:{name,job,reg,date:today(),time:now.toTimeString().slice(0,5),owner:db.name,site:db.cfg.site||''},code:nextRecordCode('COL'),rev:1,final:true,issued:now.toLocaleString('pt-BR'),cfg:{...db.cfg},photos:[],signers:[],items:[],alerts:[]};
 r.hash=await digest(JSON.stringify(r));await persist({...db,records:[r,...db.records]});
 const select=$('#record').elements.person;select.add(new Option(personName(r.id),r.id));select.value=r.id;select.dispatchEvent(new Event('change',{bubbles:true}));queueCheckpoint();notice('Colaborador cadastrado e selecionado.');
}

function repeatDeliveryData(r){
 const lines=deliveryLines(r).map(l=>Object.fromEntries(deliveryFields.map(k=>[k,String(l[k]??'')])));
 return {first:lines[0],extra:lines.slice(1),stockMode:r.f.stockMode==='direct'?'direct':'stock'}
}
async function repeatDelivery(r){
 if(!r?.final||r.t!=='EPI')return;
 const copy=repeatDeliveryData(r);if(!await allowNewForm())return;
 view='form';startForm('EPI');const form=$('#record'),f=form.elements,item=formControl(form,'item');
 if(![...item.options].some(o=>o.value===copy.first.item))item.add(new Option(copy.first.item,copy.first.item));item.value=copy.first.item;item.dispatchEvent(new Event('change',{bubbles:true}));
 for(const k of deliveryFields.filter(k=>k!=='item'))f[k].value=copy.first[k];
 f.stockMode.value=copy.stockMode;f.person.value='';draft.signers=[];draft.delivery=copy.extra;drawDelivery();if(form.ownerDocument){const first=form.querySelector('.primary-delivery');first.classList.add('collapsed');compactDelivery()}drawPeople();drawFieldSuggestions();queueCheckpoint(true);
 notice('Itens copiados. Confira CA, quantidade e selecione outro colaborador para assinar.')
}
