'use strict';

const reduced=()=>db?.prefs?.motion===false||window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
function applyPreferences(){const theme=db?.prefs?.theme==='light'?'light':'dark';document.documentElement.dataset.theme=theme;window.Device?.appearance?.(theme==='dark');document.documentElement.dataset.motion=db?.prefs?.motion===false?'off':'on';document.documentElement.dataset.blur=db?.prefs?.blur===false?'off':'on'}
function animateIn(el,dx=0){
 if(!reduced()&&el?.animate)el.animate([
  {opacity:.25,transform:'translate('+dx+'px,'+(dx?0:9)+'px) scale(.989)'},
  {opacity:1,transform:'translate(0) scale(1)'}
 ],{duration:260,easing:'cubic-bezier(.2,.75,.2,1)'})
}

// Cada posição corresponde a uma célula da folha de ícones 4 x 4.
const artMap={logo:0,bell:1,INS:2,DDS:3,EPI:4,Equipe:5,COL:5,NC:6,OCO:6,AGE:7,
 harness:8,aso:9,grinder:10,camera:11,REL:12,PT:13,APR:13,DIA:14,DOC:14,settings:15};
function art(name){
 if(!Object.hasOwn(artMap,name))return icon(name);
 const i=artMap[name];
 return '<i class="art art-'+i+'" aria-hidden="true" style="--x:'+(i%4*100/3)+'%;--y:'+(Math.floor(i/4)*100/3)+'%"></i>'
}
function recordArt(r){
 const title=titleOf(r);
 if(r.t==='INS'||r.t==='EPI'||r.t==='EST')return productArt(r.t==='INS'?'equipment':'epi',r.f.equipment||r.f.item);
 return art(/\bASO\b/i.test(title)?'aso':/NR[\s-]*35\b|trabalho em altura/i.test(title)?'harness':r.t)
}
function wordmark(){return art('logo')}
function brandHeader(){
 const count=alertsList().length;
 return '<header><div class="identity">'+wordmark()+'<strong>SST Campo</strong></div>'+
 button(art('bell')+(count?'<i class="dot"></i>':'')+'<span class="sr">Notificações</span>','alerts','','bell')+
 button(html(db.name.trim()[0].toUpperCase())+'<span class="sr">Conta e configurações</span>','page','Conta','avatar')+'</header>'
}

function menuBar(){
 const activeTab=['Ferramentas','Registros','Conta'].includes(tab)?'Gestão':tab;
 return ['Início','Equipe','Novo','Agenda','Gestão'].map(label=>label==='Novo'?
  button(icon('plus')+'<span class="sr">Novo registro</span>','create','','plus'):
  button(icon(label)+label,'page',label==='Gestão'?'Ferramentas':label,label===activeTab?'active':'')).join('')
}
function routine(){
 const date=today();
 const tasks=deadlineRecords().filter(r=>!r.archived&&r.f.state!=='Não aplicável'&&!['COL','OBR'].includes(r.t)&&((r.f.due||r.f.date)===date||validDate(r.f.due)&&r.f.due<date&&!doneState(r)));
 const done=tasks.filter(r=>r.final&&(r.t==='NC'?doneState(r):!r.f.due||doneState(r))).length;
 return {tasks,done,pct:tasks.length?Math.round(done*100/tasks.length):0}
}
function dueText(date){
 const now=today();
 if(date<now)return 'Vencido';
 if(date===now)return 'Hoje';
 if(date===shift(now,1))return 'Amanhã';
 return new Date(date+'T12:00:00').toLocaleDateString('pt-BR',{day:'numeric',month:'short',...(date.slice(0,4)!==now.slice(0,4)?{year:'numeric'}:{})}).replace(' de ',' ').replace('.','')
}
function dueRow(r){
 const due=r.f.due,tag=validDate(due)?dueText(due):'Definir prazo',person=r.f.person?personName(r.f.person):'';
 return button(recordArt(r)+'<span>'+html(titleOf(r))+(person?'<small>'+html(person)+'</small>':'')+'</span><b class="badge '+(due&&due<today()?'urgent':'soon')+'">'+tag+'</b>'+icon('arrow'),'detail',r.id,'deadline')
}
function padCount(n){return String(n).padStart(2,'0')}
function homeInspections(){return latest().filter(r=>r.t==='INS'&&!r.final&&!r.archived)}
function recentFieldRecords(){return latest().filter(r=>r.final&&!r.archived&&!['COL','OBR'].includes(r.t)).slice(0,4)}
function homeWorkRow(r){
 return button(recordArt(r)+'<span><b>'+html(titleOf(r))+'</b><small>'+html(types[r.t]+' · '+(r.f.person?personName(r.f.person)+' · ':'')+fmt(r.f.date))+'</small></span><span class="home-record-status '+(!r.final?'warn':'')+'">'+(r.final?html(statusLabel(r)):'Rascunho')+'</span>'+icon('arrow'),r.final?'detail':'resumeInspectionRecord',r.id,'row home-record')
}
function homeView(){
 const now=new Date(),salute=now.getHours()<12?'Bom dia':now.getHours()<18?'Boa tarde':'Boa noite';
 const {tasks,done,pct}=routine(),g=routineGroups();
 const shortcuts=[['INS','Inspeção'],['DDS','DDS'],['EPI','EPIs'],['Equipe','Equipe']];
 const summary='<span class="overview-title">'+art('REL')+'Visão do dia</span>'+
 '<span class="metrics"><span><strong>'+padCount(done)+'</strong><span><i class="ok">'+icon('check')+'</i>Concluídos</span></span>'+
 '<span><strong>'+padCount(tasks.length-done)+'</strong><span><i class="attention">!</i>Pendências e vencidos</span></span></span>'+
 '<span class="progress"><span class="rail"><i style="width:'+pct+'%"></i></span><b>'+pct+'%</b></span>';
 const site=(db.cfg.site||'').trim();
 return '<section class="greeting"><h1>'+salute+', '+html(db.name.trim().split(/\s+/)[0])+'.</h1><p>'+
 now.toLocaleDateString('pt-BR',{day:'numeric',month:'long'})+(site?' · '+html(site):'')+'</p></section>'+recoveryCard()+
 '<div class="home-grid">'+button(summary,'routine','','daily')+
 '<section class="deadlines"><div class="heading"><h2>Minha rotina</h2>'+button('Ver prazos','allDue','','light')+'</div><div class="routine-grid">'+
 [['deviations','Desvios abertos','deviations','all'],['late','Prazos vencidos','routineDue','late'],['today','Compromissos de hoje','routineDue','today'],['soon','Próximos vencimentos','routineDue','soon']].map(([k,label,a,v])=>button('<b>'+padCount(g[k].length)+'</b><span>'+label+'</span>',a,v,'routine-stat '+k)).join('')+'</div>'+
 '<div class="routine-section"><h3>Desvios abertos</h3>'+(g.deviations.length?g.deviations.slice(0,2).map(ncRow).join(''):empty('Nenhum desvio aberto.'))+'</div>'+
 [['late','Prazos vencidos'],['today','Compromissos de hoje'],['soon','Próximos 30 dias'],['unscheduled','Sem prazo definido']].filter(([k])=>g[k].length).map(([k,label])=>'<div class="routine-section"><div class="heading"><h3>'+label+'</h3>'+button('Ver todos','routineDue',k,'light')+'</div>'+g[k].slice(0,2).map(r=>r.t==='NC'?ncRow(r):dueRow(r)).join('')+'</div>').join('')+
 '</section>'+
 '<section class="quick"><h2>Acesso rápido</h2><div>'+shortcuts.map(([k,title])=>button(art(k)+title,k==='Equipe'?'page':'new',k)).join('')+'</div>'+button(art('DIA')+'<span><b>Diário do TST</b><small>Anotações e atuação</small></span>'+icon('arrow'),'diary','','row field-entry')+button(art('DOC')+'<span><b>Guia de Campo</b><small>Consulta offline e aprendizado</small></span>'+icon('arrow'),'fgOpen','','row field-entry')+'</section><section class="home-activity"><div class="heading"><h2>Inspeções pendentes</h2>'+button('Ver todas','inspectionDrafts','','light')+'</div>'+
 (homeInspections().length?homeInspections().slice(0,2).map(homeWorkRow).join(''):button(art('INS')+'<span>Nenhuma inspeção em rascunho<small>Iniciar checklist</small></span>'+icon('plus'),'new','INS','deadline'))+
 '<div class="heading"><h2>Registros recentes</h2>'+button('Histórico','searchAll','','light')+'</div>'+
 (recentFieldRecords().length?recentFieldRecords().map(homeWorkRow).join(''):empty('Seus registros finalizados aparecerão aqui.'))+'</section></div>'
}

function alertsList(){
 const date=today();
 return pending().filter(r=>r.f.due<=date||(r.alerts||[]).some(n=>shift(r.f.due,-n)===date))
}
function bannerFor(r){
 const date=dueText(r.f.due),suffix=date==='Vencido'?' • prazo vencido':date==='Hoje'||date==='Amanhã'?' vence '+date.toLowerCase():' • '+date;
 return '<div class="alert-banner">'+button(art('bell')+'<span>'+html(titleOf(r)+suffix)+'</span>','detail',r.id,'alert-content')+button(icon('x')+'<span class="sr">Fechar aviso</span>','hideAlert','','close')+'</div>'
}
const alreadyShown=new Set();
function alertOnce(){
 const r=alertsList()[0],key=uid+today();
 if(!r||alreadyShown.has(key)||db.prefs?.banner===false)return;
 alreadyShown.add(key);$('#banner').innerHTML=bannerFor(r);
 setTimeout(()=>{$('#banner').innerHTML=''},5500)
}
function showSheet(title,body,banner=''){
 clearUsageTip();
 const dlg=$('#sheet');
 $('#banner').innerHTML='';
 dlg.innerHTML=banner+'<section class="drawer"><div class="handle"></div><div class="bar"><h2 id="sheetTitle">'+title+'</h2>'+button(icon('x')+'<span class="sr">Fechar</span>','dismiss','','close')+'</div>'+body+'</section>';
 dlg.showModal();
 const drawer=dlg.querySelector('.drawer');
 let y=null;
 dlg.onclick=e=>{if(e.target===dlg)closeSheet()};
 drawer.onpointerdown=e=>{if(e.target.closest('button')||e.clientY-drawer.getBoundingClientRect().top>80)return;y=e.clientY;drawer.setPointerCapture(e.pointerId)};
 drawer.onpointermove=e=>{if(y!==null)drawer.style.transform='translateY('+Math.max(0,e.clientY-y)+'px)'};
 drawer.onpointerup=drawer.onpointercancel=e=>{if(y!==null&&e.clientY-y>72)closeSheet();y=null;drawer.style.transform=''}
}
function closeSheet(){
 const dlg=$('#sheet');if(!dlg.open)return;
 dlg.close();dlg.innerHTML=''
}
function openCreate(){
 const items=[['INS','Inspeção'],['DDS','Registro de DDS'],['EPI','Entrega de EPI'],['NC','Não conformidade'],['AGE','Novo lembrete']];
 const upcoming=alertsList()[0];
 showSheet('Novo registro','<div class="group">'+items.map(([key,label])=>button(art(key)+'<span>'+label+'</span>'+icon('arrow'),'new',key,'sheet-link')).join('')+'</div>',upcoming?bannerFor(upcoming):'')
}
function openAlerts(){
 const list=alertsList(),issues=openDeviations();
 const low=Object.values(stock()).filter(o=>o.total<=o.min).length;
 showSheet('Notificações',(list.length?'<div class="group">'+list.map(dueRow).join('')+'</div>':empty('Sem avisos de prazo para hoje.'))+
 (issues.length?button(art('NC')+'<span>'+issues.length+' desvio(s) aberto(s)</span>'+icon('arrow'),'deviations','all','row'):'')+
 (low?button(low+' itens no mínimo ou abaixo '+icon('arrow'),'inventory','','row'):'')+
 (!lastBackup()||lastBackup()<shift(today(),-7)?button('Fazer backup '+icon('arrow'),'page','Conta','row'):'')+
 button('Central de prazos','dueView','all','primary wide'))
}
function openRoutine(){
 const {tasks}=routine();
 showSheet('Visão do dia',rows(tasks,'Ainda não há atividades para hoje.')+button('Salvar PDF do dia','dailyPdf','save','wide')+button('Visualizar PDF','dailyPdf','preview','wide')+button('Novo registro','create','','primary wide'))
}

