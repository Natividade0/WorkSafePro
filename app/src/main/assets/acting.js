'use strict';
// Personal observations. A receipt status describes the TST's recorded evidence,
// not approval, authenticated identity, or independently certified delivery.
const actKinds=['Comunicação','Cobrança','Orientação','Intervenção','Solicitação de correção','Interrupção','Acompanhamento','Verificação','Ocorrência'];
const commStates=['Aguardando retorno','Comunicação relatada','Retorno informado','Confirmação documentada'];
const commChannels=['Presencial','Telefone','WhatsApp / mensagem','E-mail','Rádio','Documento','Outro'];
const activityKeys=['linkedId','linkedCode','actKind','contact','channel','commState','reply','stageDate','stageTime'];
const factTime=()=>new Date().toTimeString().slice(0,5);
const validTime=t=>/^([01]\d|2[0-3]):[0-5]\d$/.test(t);
function recordFamily(r){
 if(!r)return [];
 const ids=new Set([r.id]);let changed=true;
 while(changed){changed=false;for(const x of db.records)if(x.t===r.t&&(ids.has(x.id)||x.prev&&ids.has(x.prev))){if(!ids.has(x.id)){ids.add(x.id);changed=true}if(x.prev&&!ids.has(x.prev)){ids.add(x.prev);changed=true}}}
 return db.records.filter(x=>ids.has(x.id))
}
function linkedActs(r){
 const ids=new Set(recordFamily(r).map(x=>x.id));
 return latest().filter(x=>x.t==='DIA'&&x.final&&!x.archived&&ids.has(x.f.linkedId)).sort((a,b)=>factOrder(b).localeCompare(factOrder(a)))
}
function currentFamily(r){
 const ids=new Set(recordFamily(r).map(x=>x.id));
 return latest().find(x=>ids.has(x.id)&&x.final)||r
}
function factOrder(r){
 const date=r.f.stageDate||r.f.date||'',time=r.f.stageTime||r.f.time||'';
 return date+'T'+time+'|'+(r.recordedAt||'')+'|'+String(r.rev).padStart(6,'0')
}
function factLabel(r){
 return (r.t==='NC'&&r.rev>1&&!r.f.stageDate?'Fato original: ':'')+fmt(r.f.stageDate||r.f.date)+(r.f.stageTime||r.f.time?' às '+(r.f.stageTime||r.f.time):'')
}
function recordedLabel(r){
 if(r.issued)return r.issued;
 if(r.recordedAt&&Number.isFinite(Date.parse(r.recordedAt)))return new Date(r.recordedAt).toLocaleString('pt-BR');
 return 'Não informado na versão antiga'
}
function statusLabel(r){
 return r.t==='NC'?(['Concluído','Não aplicável'].includes(r.f.state)?r.f.state+' (legado)':ncStage(r)):r.t==='DIA'&&r.f.commState?r.f.commState:r.f.state|| (r.final?'Finalizado':'Rascunho')
}
function diaryRows(records){
 return records.length?records.map(r=>button('<span class="act-dot"></span><span><small>'+html(factLabel(r))+'</small><b>'+html(titleOf(r))+'</b><small>'+html(statusLabel(r)+(r.f.linkedCode?' · '+r.f.linkedCode:'')+(r.photos?.length?' · '+r.photos.length+' evidência(s)':''))+'</small><small>Registro: '+html(recordedLabel(r))+' · R'+r.rev+'</small></span>'+icon('arrow'),'detail',r.id,'row act-row')).join(''):empty('Nenhum registro neste histórico.')
}
function diaryRecords(){
 return db.records.filter(r=>r.final&&!r.archived&&!['COL','OBR'].includes(r.t)).sort((a,b)=>factOrder(b).localeCompare(factOrder(a)))
}
function diaryPage(){
 draft=null;current=null;view='diary';
 render(pageTitle('Diário do TST','Histórico de atuação')+button('+ Anotação rápida','actQuick','','primary wide')+
 '<p>Fatos e registros profissionais pessoais. As revisões finalizadas permanecem no histórico.</p><input id="actSearch" type="search" placeholder="Buscar orientação, desvio ou equipamento"><div class="fields"><select id="actFilter" aria-label="Filtrar histórico">'+options([['all','Toda minha atuação'],['DIA','Anotações e comunicações'],['NC','Desvios e verificações'],['INS','Inspeções'],['DDS','DDS'],['EPI','Entregas']],'all')+'</select><input id="actDate" aria-label="Data do fato" type="date"></div><div id="actResults"></div>');
 const draw=()=>{const q=normalized($('#actSearch').value),k=$('#actFilter').value,date=$('#actDate').value;const list=diaryRecords().filter(r=>(k==='all'||k===r.t)&&(!date||(r.f.stageDate||r.f.date)===date)&&recordSearch(r).includes(q));$('#actResults').innerHTML=diaryRows(list)};
 $('#actSearch').oninput=draw;$('#actFilter').onchange=draw;$('#actDate').onchange=draw;draw()
}
function actHistory(r){
 const acts=linkedActs(r),family=recordFamily(r).filter(x=>x.final).sort((a,b)=>factOrder(b).localeCompare(factOrder(a)));
 return '<section class="box act-history"><div class="heading"><h2>Comunicações e acompanhamento</h2></div>'+
 button('Registrar comunicação','actQuick',r.id,'primary wide')+button('Nova cobrança / anotação','actFollow',r.id,'wide light')+
 (acts.length?diaryRows(acts):empty('Nenhuma comunicação registrada. O desvio não implica ciência de terceiros.'))+
 '<details><summary>Histórico de revisões ('+family.length+')</summary>'+diaryRows(family)+'</details></section>'
}
async function saveAct(data,source=null,photos=[]){
 const d=k=>String(data[k]||'').trim(),now=new Date();
 const kind=d('kind'),date=d('date')||today(),time=d('time')||factTime(),body=d('body');
 if(!actKinds.includes(kind)||!validDate(date)||!validTime(time)||!body)throw Error('Informe tipo, data, horário e o fato observado ou orientação.');
 const state=d('commState'),contact=d('contact'),channel=d('channel'),reply=d('reply');
 if(state&&!commStates.includes(state))throw Error('Situação de comunicação inválida.');
 if(channel&&!commChannels.includes(channel))throw Error('Canal inválido.');
 if((['Comunicação','Cobrança'].includes(kind)||state)&&(!contact||!channel||!state))throw Error('Informe quem foi comunicado, canal e situação.');
 if(state==='Retorno informado'&&!reply)throw Error('Descreva o retorno informado.');
 if(state==='Confirmação documentada'&&(!reply||!photos.length))throw Error('Para registrar confirmação documentada, descreva o retorno e anexe o comprovante. Sem isso, use Retorno informado ou Aguardando retorno.');
 const f={date,time,owner:db.name,site:source?.f.site||db.cfg.site||'',sector:source?.f.sector||'',title:kind+(source?' • '+titleOf(source):''),body,actKind:kind,contact,channel,commState:state,reply,linkedId:source?.id||'',linkedCode:source?.code||''};
 const r={t:'DIA',f,photos,signers:[],items:[],alerts:[],cfg:{...db.cfg},id:crypto.randomUUID(),code:db.cfg.prefix+'-DIA-'+String(db.records.length+1).padStart(5,'0'),rev:1,final:true,issued:now.toLocaleString('pt-BR'),recordedAt:now.toISOString()};
 r.hash=await digest(JSON.stringify(r));await persist({...db,records:[r,...db.records],updated:r.issued});return r
}
async function actQuick(id,follow=false){
 const source=id?get(id):null;if(id&&!source)return;
 const link=source?currentFamily(source):null;
 const communication=link?.t==='NC';
 const data=await glassDialog({title:communication?(follow?'Registrar cobrança ou acompanhamento':'Registrar comunicação'):'Anotação rápida',image:'DIA',message:'Registre seu relato pessoal. Não é necessária assinatura ou aprovação de terceiros.',inputs:[
 {name:'kind',label:'Tipo',choices:actKinds,value:communication?(follow?'Cobrança':'Comunicação'):'Orientação',required:true},
 {name:'body',label:'O que foi identificado, orientado ou solicitado?',type:'textarea',required:true},
 {name:'contact',label:'Comunicado a (nome ou função)',value:follow?linkedActs(link)[0]?.f.contact||'':'',optional:!communication},
 {name:'channel',label:'Canal',choices:commChannels,value:follow?linkedActs(link)[0]?.f.channel||'':'',optional:!communication},
 {name:'commState',label:'Situação da comunicação',choices:commStates,value:communication?'Aguardando retorno':'',optional:!communication},
 {name:'reply',label:'Resposta / confirmação (se houver)',type:'textarea',optional:true},
 {name:'proof',label:'Comprovante (foto ou PDF, opcional)',type:'file',accept:'image/*,application/pdf',optional:true},
 {name:'date',label:'Data do fato',type:'date',value:today(),required:true,optional:true},
 {name:'time',label:'Horário do fato',type:'time',value:factTime(),required:true,optional:true}
 ],validate:d=>{if((['Comunicação','Cobrança'].includes(d.kind)||d.commState)&&(!String(d.contact||'').trim()||!d.channel||!d.commState))return 'Informe pessoa ou função, canal e situação.';if(d.commState==='Retorno informado'&&!String(d.reply||'').trim())return 'Descreva o retorno.';if(d.commState==='Confirmação documentada'&&(!String(d.reply||'').trim()||!d.proof?.size))return 'Descreva a confirmação e anexe o comprovante.';if(d.proof?.size>15000000)return 'O comprovante deve ter até 15 MB.';return ''},actions:[['cancel','Cancelar'],['ok','Salvar registro','primary']]});
 if(!data)return;
 const photos=[];if(data.proof?.size)photos.push(await fileEvidence(data.proof,'Comprovante da atuação'));
 const r=await saveAct(data,link,photos);if(link)detail(currentFamily(link).id);else detail(r.id);notice('Atuação registrada. Histórico anterior preservado.')
}
