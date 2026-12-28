'use strict';
const deliveryFields=['item','ca','size','qty'];
const isDeliveryLine=x=>!!x&&deliveryFields.every(k=>typeof x[k]==='string');
const deliveryLines=r=>[r.f,...(r.delivery||[])];
const validQty=n=>Number.isSafeInteger(Number(n))&&Number(n)>0;
function requiredDelivery(line){return !!line.item?.trim()&&!!line.ca?.trim()&&validQty(line.qty)}
function drawDelivery(){
 const el=$('#extra');if(!el||draft.t!=='EPI')return;
 el.innerHTML='<div class="bar"><b>EPIs adicionais</b>'+button(icon('plus')+' Adicionar','addDelivery','','light')+'</div>'+
 (draft.delivery||[]).map((line,i)=>'<div class="box delivery-line"><div class="bar"><b>Item '+(i+2)+'</b>'+button('Remover','rmDelivery',i,'light')+'</div>'+
 deliveryFields.map(k=>'<label>'+labels[k]+'<input data-delivery="'+i+'" data-key="'+k+'" value="'+html(line[k])+'" '+(k==='item'?'list="listitem"':k==='qty'?'type="number" min="1" step="1"':'type="text"')+(k==='size'?'':' required')+'></label>').join('')+'</div>').join('');
 el.oninput=e=>{const d=e.target.dataset;if(d.delivery!=null){draft.delivery[+d.delivery][d.key]=e.target.value;queueCheckpoint()}}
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
 const m=stock(previous),lines=t==='EPI'?[f,...extra]:[f],delta={};
 if(lines.some(l=>!requiredDelivery(l)))throw Error('Informe EPI, CA e quantidade inteira positiva de cada item.');
 for(const l of lines){const k=stockKey(l),n=Number(l.qty);delta[k]=(delta[k]||0)+(t==='EST'&&f.movement==='Entrada'?n:-n)}
 const keys=new Set([...Object.keys(m),...Object.keys(delta)]);
 if([...keys].some(k=>(m[k]?.total||0)+(delta[k]||0)<0))throw Error('Saldo insuficiente para um ou mais EPIs. Confira o estoque e o CA.')
}
async function derivedIssue(inspection,records){
 if(inspection.t!=='INS'||!inspection.final||inspection.f.result!=='Com não conformidades')return null;
 if(latest().some(x=>x.t==='NC'&&x.f.sourceCode===inspection.code&&!x.archived&&!doneState(x)))return null;
 const f=inspection.f,now=new Date(),issues=inspection.items.filter(x=>x.status==='Não conforme');
 const r={t:'NC',f:{date:f.date,time:f.time,site:f.site||'',sector:f.sector||'',owner:f.owner,title:'Desvios • '+f.equipment+' • '+f.tag,body:issues.map((a,i)=>(i+1)+'. '+a.text+(a.note?' — '+a.note:'')).join('\n'),action:'',due:'',state:'Pendente',sourceCode:inspection.code},photos:[],signers:[],items:[],alerts:defaultAlerts(),cfg:{...db.cfg},final:false,issued:now.toLocaleString('pt-BR'),id:crypto.randomUUID(),code:db.cfg.prefix+'-NC-'+String(records.length+1).padStart(5,'0'),rev:1};
 r.hash=await digest(JSON.stringify(r));return r
}
