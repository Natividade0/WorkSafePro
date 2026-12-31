'use strict';

const reduced=()=>db?.prefs?.motion===false||window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
function applyPreferences(){const theme=db?.prefs?.theme==='light'?'light':'dark';document.documentElement.dataset.theme=theme;window.Device?.appearance?.(theme==='dark');document.documentElement.dataset.motion=db?.prefs?.motion===false?'off':'on';document.documentElement.dataset.blur=db?.prefs?.blur===false?'off':'on'}
function animateIn(el,dx=0){
 if(!reduced()&&el?.animate)el.animate([
  {opacity:.25,transform:'translate('+dx+'px,'+(dx?0:9)+'px) scale(.989)'},
  {opacity:1,transform:'translate(0) scale(1)'}
 ],{duration:185,easing:'cubic-bezier(.2,.75,.2,1)'})
}

// Ícones de interface seguem o mesmo conjunto de traços em todas as telas.
function art(name){
 const key=({aso:'Agenda',harness:'EPI',grinder:'INS',settings:'Ferramentas',DIA:'Registros',DOC:'Registros',APR:'INS',logo:'Conta'})[name]||name;
 return '<span class="art mono" aria-hidden="true">'+icon(key)+'</span>'
}
function recordArt(r){return art(r.t)}
function wordmark(){return art('logo')}
function brandHeader(){
 const count=alertsList().length+openDeviations().length;
 return '<header class="app-header"><div class="identity">'+(tab==='Início'?'<strong>SST Campo</strong>':'<strong>'+html(tab)+'</strong>')+'</div><div class="header-actions">'+button(icon('bell')+(count?'<i class="dot"></i>':'')+'<span class="sr">Notificações</span>','alerts','','bell')+button(icon('Equipe')+'<span class="sr">Minha área</span>','profile','','avatar')+'</div></header>'
}
function menuBar(){
 const activeTab=['Início','Registros','Agenda'].includes(tab)?tab:'';
 return [['Início','Início'],['Registros','Registros'],['Agenda','Agenda'],['book','Guia']].map(([i,label])=>button(icon(i)+label,label==='Guia'?'fgRootOpen':'page',label==='Guia'?'':label,label===activeTab?'active':'')).join('')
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
 return button(icon('Agenda')+'<span>'+html(titleOf(r))+(person?'<small>'+html(person)+'</small>':'')+'</span><b class="badge '+(due&&due<today()?'urgent':'soon')+'">'+tag+'</b>'+icon('arrow'),'detail',r.id,'deadline')
}
function padCount(n){return String(n).padStart(2,'0')}
function homeInspections(){return latest().filter(r=>r.t==='INS'&&!r.final&&!r.archived)}
function recentFieldRecords(){return latest().filter(r=>r.final&&!r.archived&&!['COL','OBR'].includes(r.t)).slice(0,4)}
function homeWorkRow(r){
 return button(recordArt(r)+'<span><b>'+html(titleOf(r))+'</b><small>'+html(types[r.t]+' · '+(r.f.person?personName(r.f.person)+' · ':'')+fmt(r.f.date))+'</small></span><span class="home-record-status '+(!r.final?'warn':'')+'">'+(r.final?html(statusLabel(r)):'Rascunho')+'</span>'+icon('arrow'),r.final?'detail':'resumeInspectionRecord',r.id,'row home-record')
}
function homeView(){
 const now=new Date(),g=routineGroups(),site=(db.cfg.site||'').trim();
 const issue=g.deviations[0],seen=new Set(g.deviations.map(r=>r.id));
 const urgent=[...g.late,...g.today].filter(r=>!seen.has(r.id)), upcoming=[...g.soon,...g.later].filter(r=>!seen.has(r.id));
 const inspections=homeInspections(),recent=recentFieldRecords().filter(r=>r!==issue&&!urgent.slice(0,2).includes(r)&&r!==upcoming[0]);
 const photo=issue?.photos?.find(p=>!p.pdf&&p.data);
 const first=issue?'<div class="priority-block">'+button('<span><small>'+icon('NC')+' Requer atenção'+(issue.f.due?' · '+html(dueText(issue.f.due)):'')+'</small><b>'+html(titleOf(issue))+'</b><small>'+html(ncStage(issue))+' · Acompanhar '+icon('forward')+'</small></span>'+(photo?'<img alt="" decoding="async" src="'+html(photo.data)+'">':''),'detail',issue.id,'priority-action')+'</div>':'';
 const shortcuts=[['INS','Inspeção',productArt('equipment','Esmerilhadeira')],['EPI','Entrega de EPI',productArt('epi','Luva de raspa')],['DDS','DDS',productArt('epi','Máscara de solda')],['NC','Desvio',icon('NC')]];
 const greeting=now.getHours()<12?'Bom dia':now.getHours()<18?'Boa tarde':'Boa noite';
 const pending=(first||(urgent.length?dueRow(urgent[0]):''))+(g.deviations.length>1?button('Ver mais desvios ('+(g.deviations.length-1)+') '+icon('arrow'),'deviations','all','text-row'):'');
 const moreDue=urgent.slice(issue?0:1,2).map(dueRow).join('')+(urgent.length>2?button('Todos os vencimentos '+icon('arrow'),'allDue','','text-row'):'');
 return '<section class="greeting home-greeting"><h1>'+greeting+', '+html(db.name.trim().split(/\s+/)[0])+'</h1><p>'+html(now.toLocaleDateString('pt-BR',{weekday:'long',day:'numeric',month:'long'}))+(site?' · '+html(site):'')+'</p></section>'+
 '<div class="home-layout">'+(pending?'<section class="home-priorities">'+(issue?'':'<h2>Precisa de atenção</h2>')+'<div class="focus-list">'+pending+'</div></section>':'')+
 '<section class="home-actions"><h2>Registrar</h2><div class="quick-strip">'+shortcuts.map(([k,t,image])=>button('<span class="shortcut-image">'+image+'</span><span class="shortcut-label">'+icon(k)+t+'</span>','new',k,'quick-start')).join('')+'</div></section>'+
 '<section class="home-activity"><div id="homePlan">'+dayLink(today())+'</div>'+recoveryCard()+(moreDue?'<h2>Outros prazos</h2><div class="focus-list">'+moreDue+'</div>':'')+(inspections.length?'<div class="heading"><h2>Continuar inspeção</h2>'+button('Ver todas','inspectionDrafts','','light')+'</div>'+inspections.slice(0,1).map(homeWorkRow).join(''):'')+
 (upcoming.length?'<div class="heading"><h2>Próximos vencimentos</h2>'+button('Ver todos','routineDue','soon','light')+'</div>'+upcoming.slice(0,1).map(dueRow).join(''):'')+
 '<div class="heading"><h2>Últimos registros</h2>'+button('Ver todos','searchAll','','light')+'</div>'+
 (recent.length?recent.slice(0,3).map(homeWorkRow).join(''):empty('Seus registros aparecerão aqui.'))+'</section></div>'
}
function timelineRecords(list){
 if(!list.length)return empty('Nenhum registro encontrado.');
 const groups=new Map();
 for(const r of list){const date=r.f.stageDate||r.f.date||'';if(!groups.has(date))groups.set(date,[]);groups.get(date).push(r)}
 return [...groups].map(([d,rs])=>'<section class="history-date"><h2>'+html(d===today()?'Hoje':d===shift(today(),-1)?'Ontem':fmt(d)||'Sem data')+'</h2>'+rows(rs)+'</section>').join('')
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
 showSheet('Novo registro','<div class="group">'+items.map(([key,label])=>button(art(key)+'<span>'+label+'</span>'+icon('arrow'),'new',key,'sheet-link')).join('')+'</div>'+button('Mais tipos de registro '+icon('arrow'),'page','Ferramentas','wide light'),upcoming?bannerFor(upcoming):'')
}
function openAlerts(){
 const list=alertsList(),issues=openDeviations();
 const low=Object.values(stock()).filter(o=>o.total<=o.min).length;
 showSheet('Notificações',(list.length?'<div class="group">'+list.slice(0,8).map(dueRow).join('')+(list.length>8?'<small>Mais '+(list.length-8)+' na central de prazos</small>':'')+'</div>':empty('Sem avisos de prazo para hoje.'))+
 (issues.length?button(art('NC')+'<span>'+issues.length+' desvio(s) aberto(s)</span>'+icon('arrow'),'deviations','all','row'):'')+
 (low?button(low+' itens no mínimo ou abaixo '+icon('arrow'),'inventory','','row'):'')+
 (!lastBackup()||lastBackup()<shift(today(),-7)?button('Fazer backup '+icon('arrow'),'page','Conta','row'):'')+
 button('Central de prazos','dueView','all','primary wide'))
}
function openRoutine(){
 const {tasks}=routine();
 showSheet('Visão do dia',rows(tasks,'Ainda não há atividades para hoje.')+button('Salvar PDF do dia','dailyPdf','save','wide')+button('Visualizar PDF','dailyPdf','preview','wide')+button('Novo registro','create','','primary wide'))
}

