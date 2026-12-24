'use strict';
const prefersDark=window.matchMedia?.('(prefers-color-scheme: dark)');
const reduced=()=>window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
function themeMode(){return localStorage.getItem('campo-theme')||'system'}
function applyTheme(){
 const mode=themeMode();
 const dark=mode==='dark'||(mode==='system'&&(window.Device?.night?.()??prefersDark?.matches??true));
 if(document.documentElement)document.documentElement.dataset.theme=dark?'dark':'light';
 window.Device?.appearance?.(dark);
}
prefersDark?.addEventListener?.('change',applyTheme);
applyTheme();
function themePanel(){
 return '<section class="box"><b>Aparência</b><div class="segment">'+
 [['system','Sistema'],['light','Claro'],['dark','Escuro']].map(([key,name])=>button(name,'theme',key,key===themeMode()?'selected':'')).join('')+'</div></section>'
}
function selectTheme(mode){
 localStorage.setItem('campo-theme',mode);
 applyTheme();
 document.querySelectorAll('[data-act=theme]').forEach(b=>b.classList.toggle('selected',b.dataset.v===mode))
}
function animateIn(el,dx=0){
 if(!reduced()&&el?.animate)el.animate([{opacity:.25,transform:'translate('+dx+'px,'+(dx?0:9)+'px)'},{opacity:1,transform:'translate(0)'}],{duration:260,easing:'cubic-bezier(.2,.75,.2,1)'})
}
function wordmark(){
 return '<span class="wordmark"><svg viewBox="0 0 24 25" aria-hidden="true"><path fill="currentColor" d="M5 1L12 7L19 1V4L12 10L5 4ZM1 4L12 14L23 4V19L19 23V12L12 18L5 12V23L1 19ZM6 16L12 21L18 16V19L12 24L6 19Z"/></svg>JMV</span>'
}
function brandHeader(){
 const logo=db.cfg.logo?'<img src="'+db.cfg.logo+'" alt="Empresa">':wordmark();
 const count=alertsList().length;
 return '<header><div class="identity">'+logo+'<strong>SST Campo</strong></div>'+
 button(icon('bell')+(count?'<i class="dot"></i>':'')+'<span class="sr">Notificações</span>','alerts','','bell')+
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
 const tasks=latest().filter(r=>!r.archived&&r.f.state!=='Não aplicável'&&!['COL','OBR'].includes(r.t)&&(r.f.due||r.f.date)===date);
 const done=tasks.filter(r=>r.final&&(!r.f.due||r.f.state==='Concluído')).length;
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
 const due=r.f.due,tag=dueText(due),urgent=due<=today(),person=r.f.person?personName(r.f.person):'';
 return button('<span>'+html(titleOf(r))+(person?'<small>'+html(person)+'</small>':'')+'</span><b class="badge '+(urgent?'urgent':tag==='Amanhã'?'soon':'')+'">'+tag+'</b>'+icon('arrow'),'detail',r.id,'deadline')
}
function homeView(){
 const hour=new Date().getHours(),salute=hour<12?'Bom dia':hour<18?'Boa tarde':'Boa noite';
 const {tasks,done,pct}=routine(),p=pending();
 const shortcuts=[['INS','Inspeção'],['DDS','DDS'],['EPI','EPIs'],['Equipe','Equipe']];
 const summary='<span class="daily-copy">Rotina de hoje<strong>'+done+' de '+tasks.length+'</strong><small>atividades concluídas</small></span>'+
 '<span class="ring"><svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="43"/><circle cx="50" cy="50" r="43" pathLength="100" stroke-dasharray="100" style="stroke-dashoffset:'+(100-pct)+'"/></svg><b>'+pct+'%</b></span>';
 return '<section class="greeting"><h1>'+salute+', '+html(db.name.trim().split(/\s+/)[0])+'</h1><p>'+icon('pin')+' '+html(db.cfg.site||db.cfg.brand)+'</p></section>'+
 '<div class="home-grid">'+button(summary,'routine','','daily')+
 '<section class="deadlines"><div class="heading"><h2>Próximos prazos</h2>'+(p.length>3?button('Ver todos','page','Agenda','light'):'')+'</div>'+
 '<div class="group">'+(p.length?p.slice(0,3).map(dueRow).join(''):button('<span>Nenhum prazo pendente<small>Adicionar lembrete</small></span>'+icon('plus'),'new','AGE','deadline'))+'</div></section>'+
 '<section class="quick"><h2>Acesso rápido</h2><div>'+shortcuts.map(([k,title])=>button(icon(k)+title,k==='Equipe'?'page':'new',k)).join('')+'</div></section></div>'+
 '<div class="heading"><h2>Últimos registros</h2>'+button('Ver todos','page','Registros','light')+'</div>'+rows(latest().slice(0,4),'Toque em + para criar o primeiro registro.')
}
function alertsList(){
 const date=today();
 return pending().filter(r=>r.f.due<=date||(r.alerts||[]).some(n=>shift(r.f.due,-n)===date))
}
function bannerFor(r){
 const date=dueText(r.f.due),suffix=date==='Vencido'?' • prazo vencido':date==='Hoje'||date==='Amanhã'?' vence '+date.toLowerCase():' • '+date;
 return button(icon('Agenda')+'<span>'+html(titleOf(r)+suffix)+'</span>'+icon('arrow'),'detail',r.id,'alert-banner')
}
const alreadyShown=new Set();
function alertOnce(){
 const r=alertsList()[0],key=uid+today();
 if(!r||alreadyShown.has(key))return;
 alreadyShown.add(key);$('#banner').innerHTML=bannerFor(r);
 setTimeout(()=>{$('#banner').innerHTML=''},5500)
}
function showSheet(title,body,banner=''){
 const dlg=$('#sheet');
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
 showSheet('Novo registro','<div class="group">'+items.map(([key,label])=>button(icon(key)+'<span>'+label+'</span>'+icon('arrow'),'new',key,'sheet-link')).join('')+'</div>',upcoming?bannerFor(upcoming):'')
}
function openAlerts(){
 const list=alertsList(),issues=active('INS').filter(r=>r.f.result==='Com não conformidades').length;
 const low=Object.values(stock()).filter(o=>o.total<=o.min).length;
 showSheet('Notificações',(list.length?'<div class="group">'+list.map(dueRow).join('')+'</div>':empty('Sem avisos de prazo para hoje.'))+
 (issues?button(issues+' inspeções com desvios '+icon('arrow'),'deviations','','row'):'')+
 (low?button(low+' itens no mínimo ou abaixo '+icon('arrow'),'inventory','','row'):'')+
 (!lastBackup()||lastBackup()<shift(today(),-7)?button('Fazer backup '+icon('arrow'),'page','Conta','row'):'')+
 button('Abrir agenda','page','Agenda','primary wide'))
}
function openRoutine(){
 const {tasks}=routine();
 showSheet('Rotina de hoje',rows(tasks,'Ainda não há atividades para hoje.')+button('Novo registro','create','','primary wide'))
}

