'use strict';
const validDate=v=>typeof v==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(v)&&!isNaN(new Date(v+'T12:00:00').getTime())&&today(new Date(v+'T12:00:00'))===v;
const deadlineRecords=()=>[...latest().filter(r=>r.t!=='NC'),...ncRecords()];
const doneState=r=>['Concluído','Não aplicável','Resolvido'].includes(r.f.state);
function dueGroups(date=today()){
 const groups={late:[],today:[],soon:[],later:[],unscheduled:[],done:[]};
 for(const r of deadlineRecords()){
  if(r.archived)continue;
  if(r.f.state==='Não aplicável')continue;
  if(validDate(r.f.due)){
   let k=doneState(r)?'done':r.f.due<date?'late':r.f.due===date?'today':r.f.due<=shift(date,30)?'soon':'later';
   groups[k].push(r)
  }else if(!doneState(r)&&(r.t==='NC'||r.t==='AGE'&&r.f.title))groups.unscheduled.push(r)
 }
 for(const k in groups)groups[k].sort((a,b)=>(a.f.due||'9999').localeCompare(b.f.due||'9999'));
 return groups
}
const dueGroupLabels={late:'Vencidos',today:'Hoje',soon:'Próximos 30 dias',later:'Mais adiante',unscheduled:'Sem prazo definido',done:'Concluídos'};
function dueSummary(){
 const g=dueGroups();
 return '<div class="due-summary">'+[['late','Vencidos'],['today','Hoje'],['soon','Próximos']].map(([k,label])=>button('<strong>'+g[k].length+'</strong><span>'+label+'</span>','dueView',k,'due-stat '+k)).join('')+'</div>'+button(art('AGE')+'<span>Central de prazos<small>Vencimentos, pendências e concluídos</small></span>'+icon('arrow'),'dueView','all','row')
}
let dueFilter='all';
function dueCenter(kind='all'){
 view='due';tab='Agenda';dueFilter=kind;
 render(pageTitle('Central de prazos')+dueSummary()+'<label>Filtrar prazos<select id="dueFilter"><option value="all">Todos</option>'+options(Object.entries(dueGroupLabels),kind)+'</select></label><input type="search" id="dueSearch" placeholder="Buscar prazo ou colaborador"><div id="dueResults"></div>');
 $('#dueFilter').value=kind;$('#dueFilter').onchange=()=>{dueFilter=$('#dueFilter').value;drawDueCenter()};$('#dueSearch').oninput=filterInput(drawDueCenter);drawDueCenter()
}
function drawDueCenter(){
 const g=dueGroups(),q=normalized($('#dueSearch').value);
 $('#dueResults').innerHTML=Object.keys(g).filter(k=>dueFilter==='all'||dueFilter===k).map(k=>{
  const list=g[k].filter(r=>normalized(titleOf(r)+' '+(r.f.person?personName(r.f.person):'')+' '+r.code).includes(q));
  return '<h2>'+dueGroupLabels[k]+' <small class="count-label">'+list.length+'</small></h2>'+(list.length?paged('due'+k,list,part=>part.map(r=>r.t==='NC'?ncRow(r):k==='unscheduled'||k==='done'?row(r):dueRow(r)).join('')):empty('Nenhum registro.'))
 }).join('')
}
const normalized=v=>String(v||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().trim();
function defaultAlerts(){return (db.prefs?.alertDays||[30,7,1,0]).slice()}
function reminderDates(date=today()){
 const values=new Set();
 for(const r of pending()){
  if(!validDate(r.f.due))continue;
  for(const n of r.alerts||[0])if(Number.isInteger(n)&&n>=0&&n<=365)values.add(shift(r.f.due,-n));
  // Avisos diários de vencimento seguem ativos até a conclusão.
  values.add('after:'+r.f.due)
 }
 return values
}
async function completeDue(r){
 if(!r.final||r.t!=='AGE'||doneState(r)||latest().some(x=>x.prev===r.id))throw Error('Abra a versão atual do lembrete para concluir.');
 if(!await ask('Concluir lembrete?',titleOf(r)+' será marcado como concluído. O histórico anterior será preservado.','Concluir','AGE'))return;
 const now=new Date();
 let next={...r,id:crypto.randomUUID(),prev:r.id,rev:r.rev+1,f:{...r.f,state:'Concluído',revision:'Conclusão do lembrete',completedAt:now.toLocaleString('pt-BR')},issued:now.toLocaleString('pt-BR'),signers:[]};
 delete next.signature;delete next.hash;next.hash=await digest(JSON.stringify(next));
 await persist({...db,records:[next,...db.records],updated:next.issued});detail(next.id);notice('Lembrete concluído.')
}
async function renewDue(r){
 if(!await allowNewForm())return;
 view='form';startForm('AGE');
 const form=$('#record'),source=r.f;
 for(const k of ['title','person','site','sector','trainer'])if(form.elements[k]){const value=k==='person'&&source.person?active('COL').find(x=>x.code===get(source.person)?.code)?.id||source.person:source[k]||'';if(k==='person'&&value&&![...form.elements[k].options].some(o=>o.value===value))form.elements[k].add(new Option(personName(value),value));form.elements[k].value=value}
 // Data de validade deve ser informada a partir do documento real.
 form.elements.due.value='';syncConditionalFields();form.elements.due.focus();queueCheckpoint()
}
