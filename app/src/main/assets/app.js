'use strict';
const icons={
 theme:'M21 13A9 9 0 1 1 11 3A8 8 0 0 0 21 13Z',
 search:'M11 3A8 8 0 1 0 11 19A8 8 0 1 0 11 3M17 17L22 22',book:'M12 6Q7 2 2 4V20Q8 18 12 22Q16 18 22 20V4Q17 2 12 6V22',more:'M5 12H5.1M12 12H12.1M19 12H19.1',trash:'M4 6H20M8 6V3H16V6M6 6L7 21H17L18 6M10 10V17M14 10V17',download:'M12 3V16M7 11L12 16L17 11M4 17V21H20V17',share:'M12 16V3M7 8L12 3L17 8M5 12H3V21H21V12H19',edit:'M4 16L16 4L20 8L8 20H4V16M13 7L17 11',restore:'M4 10A8 8 0 1 1 5 18M4 3V10H11',settings:'M12 2V5M12 19V22M2 12H5M19 12H22M5 5L7 7M17 17L19 19M19 5L17 7M7 17L5 19M12 7A5 5 0 1 0 12 17A5 5 0 1 0 12 7',
 forward:'M3 12H21M14 5L21 12L14 19',
 'Início':'M3 10L12 3L21 10V21H15V14H9V21H3Z',
 'Equipe':'M14 20V18Q14 14 8 14T2 18V20M12 7A4 4 0 1 1 4 7A4 4 0 1 1 12 7M16 4Q22 7 16 10M17 14Q22 15 22 20',
 'Agenda':'M3 5H21V21H3ZM3 10H21M8 3V7M16 3V7M8 15H10M14 15H16',
 'Registros':'M5 2H14L20 8V22H5ZM14 2V8H20M9 12H16M9 16H14',
 'Conta':'M12 2L21 6V12Q20 18 12 22Q4 18 3 12V6ZM8 12L11 15L16 9',
 'Ferramentas':'M3 3H10V10H3ZM14 3H21V10H14ZM3 14H10V21H3ZM17 14V21M14 17H21',
 INS:'M8 5H4V22H20V5H16M8 3H16V7H8ZM8 14L11 17L16 11',
 EPI:'M12 2L21 6V12Q20 18 12 22Q4 18 3 12V6Z',
 'Gestão':'M3 20V11H7V20ZM10 20V4H14V20ZM17 20V8H21V20Z',
 plus:'M12 4V20M4 12H20',x:'M5 5L19 19M19 5L5 19',
 bell:'M3 18H21Q19 16 19 12V10A7 7 0 0 0 5 10V12Q5 16 3 18ZM10 21Q12 23 14 21M12 2V3',
 pin:'M12 22C10 19 4 14 4 10A8 8 0 1 1 20 10C20 14 14 19 12 22ZM15 10A3 3 0 1 1 9 10A3 3 0 1 1 15 10',
 camera:'M2 7H7L9 4H15L17 7H22V20H2ZM16 13A4 4 0 1 1 8 13A4 4 0 1 1 16 13',
 check:'M5 12L10 17L19 7',
 DDS:'M3 4H21V17H10L5 21V17H3ZM7 9H17M7 13H13',
 NC:'M12 3L22 21H2ZM12 10V14M12 17V18',
 EST:'M3 7L12 2L21 7V17L12 22L3 17ZM3 7L12 12L21 7M12 12V22',
 REL:'M3 21H21M6 17V10M12 17V4M18 17V8',
 arrow:'M9 6L15 12L9 18',back:'M15 6L9 12L15 18'
};
function icon(k){return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="'+(icons[k]||icons[{COL:'Equipe',AGE:'Agenda',OCO:'NC',OBR:'EST'}[k]]||icons.Registros)+'"/></svg>'}
function button(label,a,v='',cls=''){return '<button type="button" class="'+cls+'" data-act="'+a+'" data-v="'+html(v)+'">'+label+'</button>'}
const empty=s=>'<p class="empty">'+s+'</p>';
const pageTitle=(title,subtitle='SST Campo')=>'<div class="screen-header">'+button(icon('back')+'<span class="sr">Voltar</span>','back','','back-control')+'<div>'+(subtitle==='SST Campo'?'':'<small>'+html(subtitle)+'</small>')+'<h1>'+html(title)+'</h1></div></div>';
let timer,tab='Início',current,view,filter='',running=false;
let lastRemoval=null;
function notice(s){lastRemoval=null;clearTimeout(timer);const el=$('#toast');el.classList?.remove('undo-toast');animateIn(el);el.textContent=s;timer=setTimeout(()=>el.textContent='',4800)}
function showUndo(text,kind,index,value){
 clearTimeout(timer);
 lastRemoval={record:draft.id,kind,index,value};
 const el=$('#toast');el.classList.add('undo-toast');
 el.innerHTML='<span>'+html(text)+'</span>'+button('Desfazer','undoRemoval','','light');
 animateIn(el);timer=setTimeout(()=>{lastRemoval=null;el.textContent='';el.classList.remove('undo-toast')},9000)
}
function drawChanged(kind){
 if(kind==='photos')drawPhotos();
 if(kind==='signers'){drawPeople();drawTeamChoices()}
 if(kind==='delivery')drawDelivery();
 if(kind==='items')drawItems()
}
function removeDraftEntry(kind,index){
 if(!draft||!Array.isArray(draft[kind])||!draft[kind][index])return;
 invalidate();const value=draft[kind].splice(index,1)[0];
 if(kind==='signers')delete value.sig;
 drawChanged(kind);showUndo({photos:'Evidência removida',signers:'Participante removido',delivery:'EPI removido',items:'Item removido'}[kind],kind,index,value);queueCheckpoint(true)
}
function undoRemoval(){
 const entry=lastRemoval;if(!entry||!draft||entry.record!==draft.id)return;
 lastRemoval=null;invalidate();
 draft[entry.kind].splice(Math.min(entry.index,draft[entry.kind].length),0,entry.value);
 drawChanged(entry.kind);notice('Remoção desfeita.');queueCheckpoint(true)
}
let sessionRememberBio=false;
async function run(fn){if(running)return;running=true;try{await fn()}catch(e){if(e instanceof FormIssue){revealFormIssue(e);return}console.error(e);await glassDialog({title:'Não foi possível concluir',message:e.message||'Erro no processamento.',actions:[['cancel','Entendi','primary']]})}finally{running=false;if(draft)queueCheckpoint()}}
function render(body,hide=false){
 if(lastRemoval){lastRemoval=null;$('#toast').textContent='';$('#toast').classList?.remove('undo-toast')}
 const transition=$('main').dataset?.view!==view||$('main').dataset?.tab!==tab;
 $('main').oninput=null;$('main').innerHTML=body;window.scrollTo(0,0);
 $('nav').hidden=hide;
 const menu=hide?'':menuBar();
 if($('nav').innerHTML!==menu)$('nav').innerHTML=menu;
 for(const id of lists.keys())if(!$('[data-list="'+id+'"]'))lists.delete(id);
 if($('main').dataset)$('main').dataset.tab=tab;
 $('#banner').innerHTML='';
 if($('main').dataset){
  $('main').dataset.view=view;
  $('main').dataset.kind=draft?.t||current?.t||(view.startsWith('dds')?'DDS':tab)
 }
 if($('#record'))$('main').getAnimations?.().forEach(a=>a.cancel());else if(transition)animateIn($('main'));scheduleUsageTip()
}
function login(mode='login'){applyPreferences();
 const reg=mode==='register',restore=mode==='restore';
 render('<section class="login"><div class="identity">'+wordmark()+'<strong>SST Campo</strong></div><div class="box"><em>Acesso local</em><h1>'+(reg?'Criar conta':restore?'Restaurar backup':'Entrar')+'</h1><form id="login">'+
 (reg?'<label>Nome<input name="name" required></label>':'')+
 (restore?'<label>Backup do SST Campo<input required type="file" name="file"></label>':'<label>E-mail<input required type="email" name="email" autocomplete="username"></label>')+
 '<label>Senha'+(restore?' do backup':'')+'<input type="password" name="pass" minlength="10" required placeholder="Mínimo de 10 caracteres"></label>'+
 (reg?'<label>Confirme a senha<input required name="repeat" type="password"></label><p>Guarde sua senha. Não há recuperação por e-mail.</p>':'')+
 (window.Device?.canRemember?.()?'<label class="switch-row">Manter conectado por 12 horas<input type="checkbox" name="remember" checked></label>':'')+'<button class="primary">'+(reg?'Cadastrar':restore?'Conferir backup':'Entrar')+'</button></form>'+
 (reg||restore?button('Voltar ao login','auth','login','light'):button('Entrar com biometria','bio')+button('Criar conta','auth','register','light')+button('Restaurar backup','auth','restore'))+'</div><p>Uso offline • Dados armazenados neste aparelho</p>'+'</section>',true);
 $('#login').onsubmit=e=>{e.preventDefault();run(()=>authenticate(mode,e.target))}
}
function tiles(keys){return '<div class="grid">'+keys.filter(canCreateType).map(k=>button(art(k)+'<b>'+types[k]+'</b><small>'+hints[k]+'</small>','new',k,'tile')).join('')+'</div>'}
function row(r){
 let label=titleOf(r),sub=(r.f.person?personName(r.f.person)+' · ':'')+(r.f.due?'Prazo '+fmt(r.f.due):fmt(r.f.date))+(r.f.site?' · '+r.f.site:'');
 return button(recordArt(r)+'<span><b>'+html(label)+'</b><small>'+html(types[r.t]+' · '+sub)+'</small><small class="'+(!r.final?'warn':'')+'">'+html(r.code)+' · R'+r.rev+(r.final?' · '+statusLabel(r):' · Rascunho')+'</small></span>'+icon('arrow'),'detail',r.id,'row')
}
const rows=(a,msg='Nenhum registro encontrado.')=>a.length?a.map(row).join(''):empty(msg);
function page(name,kind=''){
 draft=null;current=null;view='page';tab=name;filter=kind;
 let s=brandHeader();
 if(name==='Início'){
  render(s+homeView());if(!guidePending())alertOnce();return
 }else if(name==='Ferramentas'){
  s=pageTitle('Ferramentas','Minha área')+'<h2>Registros complementares</h2>'+tiles(['OCO','APR','DOC','REL'])+'<h2>Organização</h2>'+tiles(['EST','OBR'])+button(icon('EST')+'<span>Consultar estoque</span>'+icon('arrow'),'inventory','','row')+button(icon('INS')+'<span>Catálogos de equipamentos e EPIs</span>'+icon('arrow'),'catalog','equipment','row')+button(icon('Equipe')+'<span>Equipe</span>'+icon('arrow'),'page','Equipe','row')+button(icon('DIA')+'<span>Diário do TST</span>'+icon('arrow'),'diary','','row')+button(icon('settings')+'<span>Configurações</span>'+icon('arrow'),'page','Conta','row')

 }else if(name==='Agenda'){
  render(s+agendaView()+dueSummary());calendar(today().slice(0,7));return
 }else if(name==='Equipe'||name==='Registros'){
  let team=name==='Equipe';
  s=(team?pageTitle('Equipe','Minha área'):s)+'<div class="bar records-heading">'+(team?'':button(icon('more')+' Opções','recordsMenu','','light'))+button(team?'+ Colaborador':icon('plus')+' Novo',team?'new':'create',team?'COL':'','primary compact')+'</div>'+(!team?recoveryCard():'')+'<div class="search-shell">'+icon('search')+'<input type="search" id="search" placeholder="Buscar pessoa, equipamento ou assunto" aria-label="Buscar registros"></div>'+
  (team?'':'<details id="recordFilters"><summary>Filtros</summary><div class="record-filter-line"><select id="kind" aria-label="Categoria"><option value="">Todas as categorias</option>'+options(recordTypes(),kind)+'</select>'+'</div><label>Data do fato<input type="date" id="date"></label><label><input id="all" type="checkbox">Incluir revisões anteriores</label></details>')+'<div id="results"></div>';

  render(s);$('main').oninput=filterInput(()=>{if($('#results')&&!restoringRoute)refresh()});refresh();return
 }else if(name==='Conta'){
  const auto=window.Device?.hasFolder(uid),prefs=db.prefs||{};
  s= pageTitle('Configurações','Minha área')+'<section class="settings-profile"><span class="avatar">'+html(db.name.trim()[0].toUpperCase())+'</span><div><b>'+html(db.name)+'</b><small>'+html(db.email)+'</small></div></section>'+
  '<h2>Personalização</h2><details open><summary>'+art('settings')+' Aparência e perfil</summary><form id="preferences"><label>Tema visual<select name="theme"><option value="dark" '+(prefs.theme!=='light'?'selected':'')+'>Escuro • Obsidian Glass</option><option value="light" '+(prefs.theme==='light'?'selected':'')+'>Claro • Crystal Glass</option></select></label><label>Nome de exibição<input required name="name" value="'+html(db.name)+'"></label><label>Obra / unidade padrão<input name="site" value="'+html(db.cfg.site||'')+'" placeholder="Opcional"></label><label class="switch-row">Animações da interface<input type="checkbox" name="motion" '+(prefs.motion!==false?'checked':'')+'></label><label class="switch-row">Desfoque de vidro<input type="checkbox" name="blur" '+(prefs.blur!==false?'checked':'')+'></label><label class="switch-row">Avisos ao abrir o início<input type="checkbox" name="banner" '+(prefs.banner!==false?'checked':'')+'></label><button class="primary wide">Salvar preferências</button></form></details>'+
  '<h2>Dados e segurança</h2><details><summary>'+art('bell')+' Notificações</summary><p>Os prazos cadastrados geram avisos locais. Autorize as notificações nas configurações do Android. Prazos vencidos continuam em alerta até a conclusão.</p>'+button('Permitir notificações','permission','','wide')+'<form id="reminderPrefs"><p>Antecedência padrão para novos registros</p><div class="flex">'+[60,30,15,7,1,0].map(n=>'<label><input type="checkbox" name="days" value="'+n+'" '+(defaultAlerts().includes(n)?'checked':'')+'>'+(n?n+' dias':'No dia')+'</label>').join('')+'</div><button class="wide primary">Salvar antecedência</button></form></details>'+
  '<details><summary>'+art('settings')+' Acesso e biometria</summary><p>Sessão de até 12 horas neste aparelho, quando a opção Manter conectado é selecionada e o Android tem bloqueio de tela. Sair encerra a sessão imediatamente.</p><div class="flex">'+button('Ativar biometria','enroll')+button('Desativar biometria','disable')+'</div><form id="password"><label>Senha atual<input type="password" name="old" required></label><label>Nova senha<input name="pass" minlength="10" required type="password"></label><label>Confirmar<input type="password" name="repeat" required></label><button class="wide">Atualizar senha</button></form></details>'+
  '<details><summary>'+art('DOC')+' Backup e transferência</summary><p>Última cópia neste aparelho • '+fmt(lastBackup())+'</p><p>Use a senha vigente na data da cópia para restaurar pelo login. Guarde o arquivo em local autorizado e protegido.</p><div class="flex">'+button('Exportar backup','backup','','primary')+button(auto?'Desativar cópia diária':'Escolher pasta automática',auto?'stopAuto':'folder')+'</div><small>A cópia diária é feita no primeiro acesso ou salvamento do dia, com a conta desbloqueada.</small></details>'+
  '<h2>Documentos e catálogos</h2><details><summary>'+art('DOC')+' Identidade dos PDFs</summary><form id="identity"><img id="brandImg" class="brand" src="'+(db.cfg.logo||'jmv.webp')+'">'+button('Trocar logo','logo','','light')+fields('brand! company! cnpj! address registry color:color prefix!',db.cfg)+'<button class="primary wide">Salvar identidade</button></form></details>'+
  button(productArt('equipment','Máquina de solda')+'<span>Catálogos ilustrados<small>Gerenciar equipamentos e EPIs</small></span>'+icon('arrow'),'catalog','equipment','row')+
  '<h2>Ajuda</h2><details><summary>'+art('DOC')+' Ajuda e dicas de uso</summary>'+button('Rever tutorial completo','guide','','primary wide')+'<label class="switch-row">Mostrar dicas de uso<input id="usageTipsEnabled" type="checkbox" '+(prefs.tips!==false?'checked':'')+'></label><small>Uma dica por vez, com pelo menos 48 horas entre elas. Cada sugestão aparece automaticamente apenas uma vez. Desativar dicas não altera os avisos de vencimentos.</small></details>'+
  button(icon('back')+' Restaurar configurações iniciais','resetPreferences','','wide')+'<small>Volte aos padrões e reinicie o tutorial sem apagar seus registros.</small>'+
  '<h2>Dados salvos</h2>'+button(icon('trash')+' Apagar registros e rascunhos','cleanup','','wide')+button('Lixeira e arquivados','trashPage','','wide light')+deviationSettings()+
  '<div class="settings-footer"><small>SST Campo • 3.0.0</small><small>Armazenamento local criptografado</small>'+button('Bloquear e sair','logout','','wide')+'</div>';
  render(s);
  $('#preferences').onsubmit=e=>{e.preventDefault();run(async()=>{const f=new FormData(e.target),name=f.get('name').trim();if(!name)throw Error('Informe seu nome.');await persist({...db,name,cfg:{...db.cfg,site:f.get('site').trim()},prefs:{...prefs,theme:f.get('theme')==='light'?'light':'dark',motion:f.has('motion'),blur:f.has('blur'),banner:f.has('banner')}});applyPreferences();page('Conta');notice('Preferências salvas.')})};
  $('#reminderPrefs').onsubmit=e=>{e.preventDefault();run(async()=>{const days=new FormData(e.target).getAll('days').map(Number);await persist({...db,prefs:{...db.prefs,alertDays:days}});notice('Antecedência salva para novos registros.')})};
  $('#usageTipsEnabled').onchange=e=>{const el=e.target,enabled=el.checked;clearUsageTip();run(async()=>{try{await persist({...db,prefs:{...db.prefs,tips:enabled}});notice(enabled?'Dicas de uso ativadas.':'Dicas desativadas. Seus lembretes continuam ativos.')}catch(err){el.checked=!enabled;throw err}})};
  $('#password').onsubmit=e=>{e.preventDefault();run(()=>changePass(e.target))};
  $('#identity').onsubmit=e=>{e.preventDefault();run(async()=>{const cfg={...db.cfg,...Object.fromEntries(new FormData(e.target))};if(!/^[A-Za-z0-9_-]{1,12}$/.test(cfg.prefix))throw Error('Prefixo deve ter 1 a 12 letras ou números, sem espaços.');if($('#brandImg').src.startsWith('data:'))cfg.logo=$('#brandImg').src;await persist({...db,cfg});page('Conta');notice('Identidade atualizada para novos documentos.')})};return
 }
 render(s)
}
// The complete selection remains available to PDF export; only one page
// per visible group owns DOM nodes. Drop closures when their screen leaves.
const lists=new Map(),pageSize=30;
function paged(id,items,draw){
 lists.delete(id);
 if(items.length<=pageSize)return draw(items);
 const paint=page=>{
  const start=page*pageSize,end=Math.min(items.length,start+pageSize);
  return draw(items.slice(start,end))+'<div class="page-step">'+
   (page?button(icon('back')+' Anterior','turn',id+':'+(page-1)):'<span></span>')+
   '<small aria-live="polite">'+(start+1)+'–'+end+' de '+items.length+'</small>'+
   (end<items.length?button('Próxima '+icon('forward'),'turn',id+':'+(page+1)):'<span></span>')+'</div>'
 };
 paint.last=Math.ceil(items.length/pageSize)-1;lists.set(id,paint);
 return '<div data-list="'+id+'" data-index="0">'+paint(0)+'</div>'
}
function turnPage(value,restore=false){
 const [id,raw]=value.split(':'),box=$('[data-list="'+id+'"]');
 if(!box||!lists.has(id))return;
 const draw=lists.get(id),index=Math.min(Number(raw),draw.last);
 box.innerHTML=draw(index);box.dataset.index=index;
 if(!restore){box.scrollIntoView({block:'start'});animateIn(box,6)}
}
function filterInput(draw){
 let timer;
 return e=>{
  clearTimeout(timer);
  if(restoringRoute||e.target.type!=='search'||!e.target.value)return draw();
  const target=e.target;
  timer=setTimeout(()=>{if(target.isConnected)draw()},125)
 }
}
let results=[],searchSource,searchKeys=new WeakMap();
function refresh(){
 const q=normalized($('#search').value),kind=$('#kind')?.value,date=$('#date')?.value;
 if(db.records!==searchSource){searchSource=db.records;searchKeys=new WeakMap()}
 const matches=r=>{
  if(!q)return true;
  if(!searchKeys.has(r))searchKeys.set(r,recordSearch(r));
  return searchKeys.get(r).includes(q)
 };
 results=activeHistory($('#all')?.checked?db.records:latest()).filter(r=>(tab!=='Equipe'||r.t==='COL')&&(!kind||r.t===kind)&&(!date||r.f.date===date)&&matches(r));
 const sorted=results.slice().sort((a,b)=>factOrder(b).localeCompare(factOrder(a)));
 $('#results').innerHTML='<small class="result-count">'+results.length+' registro(s)</small>'+paged('history',sorted,timelineRecords)
}
// Os registros sem prazo entram na data em que foram feitos. Um prazo
// sem hora própria não deve herdar a hora em que o lembrete foi cadastrado.
function agendaEntries(){
 return latest().filter(r=>!r.archived&&!['COL','OBR'].includes(r.t)&&r.f.state!=='Não aplicável')
 .map(r=>({r,date:r.f.due||r.f.date,time:r.f.due?(r.f.dueTime||''):(r.f.time||'')}))
 .sort((a,b)=>(a.time||'99').localeCompare(b.time||'99'))
}
function agendaView(){
 return '<div class="agenda-title"><h2>Calendário</h2>'+
 button(icon('Agenda')+'<span class="sr">Opções da agenda</span>','agendaOptions','','round')+
 button(icon('plus')+'<span class="sr">Adicionar lembrete</span>','new','AGE','round')+'</div>'+
 '<div class="planner"><section id="cal"></section><section id="dueList"></section></div>'
}
function calendar(month,selected){
 const start=new Date(month+'-01T12:00:00'),days=new Date(start.getFullYear(),start.getMonth()+1,0).getDate();
 const current=today(),pickDate=selected||(current.startsWith(month)?current:month+'-01');
 const label=start.toLocaleDateString('pt-BR',{month:'long',...(current.slice(0,4)!==month.slice(0,4)?{year:'numeric'}:{})});
 const entries=agendaEntries(),marked=new Map(Object.keys(db.fieldPlans||{}).map(d=>[d,'event']));
 for(const {date,r} of entries){
  const urgent=r.f.due&&date<current&&!doneState(r);
  marked.set(date,urgent?'late':marked.get(date)==='late'?'late':doneState(r)?marked.get(date)||'complete':'event')
 }
 const dayCells=Array.from({length:days},(_,i)=>{
  const d=month+'-'+padCount(i+1);
  return button('<span>'+String(i+1)+'</span>','day',d,[d===pickDate?'picked':'',marked.get(d)||''].join(' '))
 }).join('');
 $('#cal').innerHTML='<section class="month-card"><div class="bar">'+
 button(icon('back')+'<span class="sr">Mês anterior</span>','cal',shift(month+'-01',-1).slice(0,7))+'<b>'+label[0].toUpperCase()+label.slice(1)+'</b>'+
 button(icon('arrow')+'<span class="sr">Próximo mês</span>','cal',shift(month+'-01',32).slice(0,7))+'</div><div class="calendar">'+
 ['Dom','Seg','Ter','Qua','Qui','Sex','Sáb'].map(x=>'<small>'+x+'</small>').join('')+'<span></span>'.repeat(start.getDay())+dayCells+'</div></section>';
 const dayEntries=entries.filter(x=>x.date===pickDate);
 $('#dueList').innerHTML='<h2>'+(pickDate===current?'Hoje':fmt(pickDate))+'</h2>'+dayLink(pickDate)+
 (dayEntries.length?'<div class="timeline">'+paged('calendar',dayEntries,part=>part.map(({r,time})=>
 '<div class="event-row"><time>'+(time?html(time):'Dia todo')+'</time>'+
 button(recordArt(r)+'<span>'+html(titleOf(r))+(r.f.person?'<small>'+html(personName(r.f.person))+'</small>':'')+'</span>'+icon('arrow'),'detail',r.id,'deadline')+'</div>').join(''))+'</div>':
 button(art('AGE')+'<span>Adicionar lembrete</span>'+icon('plus'),'scheduleDay',pickDate,'deadline'));
 animateIn($('#dueList'))
}
function allDue(){return dueCenter('all')}

function inventory(){
 view='stock';draft=null;render(pageTitle('Estoque')+'<div class="flex">'+button('+ Movimentação','new','EST','primary')+button('Entregar EPI','new','EPI')+button('Histórico','history','EST')+'</div>'+(Object.values(stock()).map(o=>'<div class="box"><b>'+html(o.name)+'</b><p>CA '+html(o.ca)+'</p><strong class="'+(o.total<=o.min?'warn':'')+'">'+o.total+' em estoque</strong><small>Mínimo '+o.min+'</small></div>').join('')||empty('Registre uma entrada antes da primeira entrega.')))
}
function detail(id){
 const r=get(id);current=r;view='detail';draft=null;
 let next=db.records.find(x=>x.prev===id&&x.final)||db.records.find(x=>x.prev===id);
 let s=pageTitle(titleOf(r),types[r.t])+'<div class="record-meta"><small>'+html(r.code)+' · R'+r.rev+' · '+(r.final?html(statusLabel(r)):'Rascunho')+(isTrashed(r)?' · Na lixeira':'')+'</small>'+deleteButton(r)+button(icon('more')+'<span class="sr">Mais opções</span>','recordOptions',r.id,'icon-control')+'</div>';
 if(isTrashed(r))s+='<div class="box"><p>Registro preservado na lixeira. Restaure para voltar a trabalhar nele.</p>'+button('Restaurar','restoreTrash',(db.trash||[]).find(x=>x.id===r.id).group,'primary wide')+'</div>';
 else if(!r.final&&!next&&canCreateType(r.t)&&r.t!=='NC')s+=button('Continuar rascunho','edit','','primary wide');


 if(!canCreateType(r.t))s+='<p>Registro antigo preservado para consulta e exportação. Não é possível editar ou criar novas permissões de trabalho.</p>';
 if(!isTrashed(r)&&r.t==='EPI'&&r.final&&!next&&!r.archived)s+=button(icon('plus')+' Repetir itens para outro colaborador','repeatDelivery',r.id,'primary wide repeat-delivery');
 if(!isTrashed(r)&&r.t==='AGE'&&r.final&&!next){s+='<div class="flex">'+(!doneState(r)?button('Concluir lembrete','completeDue','','primary'):'')+button('Renovar prazo','renewDue')+'</div>'}
 if(!isTrashed(r)&&r.t==='COL'&&r.final){
  const linked=relatedPeople(r);let part=0;const personRows=(list,msg)=>paged('person'+part++,list,set=>rows(set,msg));
  s+='<div class="flex">'+button('+ Prazo','linked','AGE')+button('+ Entrega','linked','EPI')+'</div><h2>Prazos do colaborador</h2>'+personRows(linked.filter(x=>x.f.due&&!doneState(x)).sort((a,b)=>a.f.due.localeCompare(b.f.due)),'Nenhum prazo pendente.')+'<details><summary>Treinamentos, ASOs e integrações</summary>'+personRows(linked.filter(x=>x.t==='AGE'||x.t==='DOC'))+'</details><details><summary>Entregas de EPIs</summary>'+personRows(linked.filter(x=>x.t==='EPI'))+'</details><details><summary>Todos os registros relacionados</summary>'+personRows(linked)+'</details>'
 }
 if(!isTrashed(r)&&r.t==='NC'&&r.final)return deviationView(r,next);
 if(!isTrashed(r)&&r.t==='NC'){const src=originInspection(r);if(src)s+=button('Abrir inspeção original','detail',src.id,'wide')+button('Histórico do equipamento','assetHistory',src.id,'wide light')+button('DDS relacionado','ddsFromInspection',src.id,'wide light');s+=ncControls(r,next);s+=actHistory(r);if(!r.final&&!next)s+=button('Editar rascunho','edit','','wide')}
 if(r.t==='DIA'&&r.f.linkedId&&get(r.f.linkedId))s+=button('Abrir registro vinculado','detail',currentFamily(get(r.f.linkedId)).id,'wide light');
 if(!isTrashed(r)&&r.t==='INS'&&r.final)s+=button('Registrar orientação / atuação','actQuick',r.id,'wide light');
 s+='<section class="box">'+entries(r).map(([k,v])=>'<small>'+html(k)+'</small><div class="copy'+(r.t==='DDS'&&k===labels.body?' dds-saved-body':'')+'">'+html(v)+'</div>').join('')+'</section>';
 if(r.t==='EPI'&&r.delivery?.length)s+='<h2>EPIs adicionais</h2>'+r.delivery.map(l=>'<div class="box"><b>'+html(l.item)+'</b><p>CA '+html(l.ca)+' · '+html(l.qty)+' unidade(s) '+html(l.size)+'</p></div>').join('');
 if(!isTrashed(r)&&r.t==='INS'){const issues=relatedDeviations(r);s+=button('Histórico deste equipamento','assetHistory',r.id,'wide')+button('Guia desta atividade','fgOpen',fieldContext(r.f.equipment),'wide light')+(r.f.result==='Com não conformidades'?button('DDS sobre os riscos observados','ddsFromInspection',r.id,'wide'):'');if(issues.length)s+='<h2>Desvios vinculados</h2>'+issues.map(ncRow).join('')}
 if(r.t==='EPI'&&r.f.person&&get(r.f.person))s+=button('Abrir ficha do colaborador','detail',active('COL').find(x=>samePerson(x.id,r.f.person))?.id||r.f.person,'wide light');
 s+=r.items.map(a=>'<div class="box">'+html(a.text)+'<p>'+html(a.status)+' • '+html(a.note)+(a.action?'<small>Ação corretiva: '+html(a.action)+'</small>':'')+'</p></div>').join('');
 s+=r.photos.map((p,i)=>'<div class="box">'+(p.pdf?button('Salvar '+html(p.name),'attachment',i):button('<img loading="lazy" decoding="async" class="pic" src="'+p.data+'" alt="Ampliar evidência">','photo',i,'photo-button'))+'<small>'+html(p.caption)+' • '+html(p.at)+'</small></div>').join('');
 s+=r.signers.map(a=>'<div class="box">'+html(a.name)+' • '+html(a.job)+(a.sig?'<img loading="lazy" decoding="async" class="sig" src="'+a.sig+'">':' • Pendente')+'</div>').join('');
 if(r.signature)s+='<small>Responsável</small><img loading="lazy" decoding="async" class="sig" src="'+r.signature+'">';
 s+='<details><summary>Conferir integridade local (não certifica autoria ou data)</summary><small>'+html(r.hash)+'</small>'+button('Comparar conteúdo do QR','qr')+'</details>';render(s)
}
async function backPage(){
 if(fieldD()?.open)return fieldBack();
 if($('#guide')?.open)return closeGuide(false);
 if($('#ddsPresentation')?.open)return closePresentation();
 if(dismissGlass){dismissGlass();return}
 if($('#sheet').open)return closeSheet();
 if($('#inspection').open)return exitInspection();
 if($('#basic').open){const d=$('#basic');d.oncancel?.();d.close();return}

 if(!db)return login();
 if(!draft&&['ddsReader','ddsCustom'].includes(view)&&!navigationStack.length)return ddsHub();
 if(draft){
  try{await flushCheckpoint();notice('Rascunho salvo automaticamente.');}
  catch(e){notice('Não foi possível salvar. Você continua na ficha.');return}
 }
 if(await restoreRoute())return;
 page(view==='page'||tab==='Conta'?'Início':tab,filter)
}
function nativeBack(){if(fieldD()?.open)return fieldBack();if($('#guide')?.open)return closeGuide(false);if($('#ddsPresentation')?.open)return closePresentation();if(dismissGlass||$('#sheet').open||$('#inspection').open||$('#basic').open)return backPage();return run(backPage)}
async function act(a,v){
 if(a==='turn')return turnPage(v);
 if(a.startsWith('fg'))return db?fieldAction(a,v):undefined;
 if(a==='hideAlert'){const el=$('#sheet .alert-banner')||$('#banner .alert-banner');el?.remove();return}
 if(a==='evidence'){const el=$('#sources');el.hidden=!el.hidden;return}
 if($('#sheet').open)closeSheet();

 if(a==='auth')return login(v);
 if(a==='bio'){
  const email=$('#login').elements.email.value.trim().toLowerCase();if(!email)throw Error('Informe o e-mail da conta.');
  if(!window.Device)throw Error('Disponível no aplicativo Android.');
  sessionRememberBio=!!$('#login').elements.remember?.checked;return Device.bio(await digest(email),'')
 }
 if(!db)return;
 switch(a){
 case 'dismiss':return;
 case 'followMenu':return followMenu(get(v));
 case 'cleanup':return cleanupPage(v);
 case 'addDeviationType':return addDeviationType();
 case 'removeDeviationType':return removeDeviationType(+v);
 case 'deleteSelection':return cleanSelected();
 case 'resetLocal':return resetLocal();
 case 'resetPreferences':return resetPreferences();
 case 'profile':return profileMenu();
 case 'trashPage':return trashPage();
 case 'trashRecord':return moveToTrash(v);
 case 'restoreTrash':return restoreTrash(v);
 case 'eraseDraft':return eraseDraft(v);
 case 'recordOptions':return recordOptions(get(v));
 case 'recordsMenu':return showSheet('Registros',button('Selecionar para apagar','cleanup','','sheet-link')+button('PDF dos resultados','batch','','sheet-link')+button('Verificar PDF / ZIP','verify','','sheet-link')+button('Lixeira e arquivados','trashPage','','sheet-link')+button('Diário do TST','diary','','sheet-link'));
 case 'quantity':return changeQuantity(v);
 case 'removeFirstDelivery':return removeFirstDelivery();
 case 'undoFirstDelivery':return undoFirstDelivery();

 case 'guide':return openGuide(false);
 case 'guideChapter':return openGuide(false,v);
 case 'hideUsageTip':return clearUsageTip();
 case 'catalog':return catalogPage(v);
 case 'pickProduct':return catalogPage(v,true);
 case 'selectProduct':return selectProduct(v);
 case 'customProduct':return editProduct();
 case 'photo':return photoDialog((draft||current).photos[+v].data);
 case 'create':return openCreate();
 case 'alerts':return openAlerts();
 case 'routine':return openRoutine();
 case 'begin':return beginInspection();
 case 'status':return chooseStatus(v);
 case 'nextItem':return moveItem(1);
 case 'prevItem':return moveItem(-1);
 case 'exitInspection':return exitInspection();
 case 'itemPhoto':return pick('camera',inspectionIndex);
 case 'itemGallery':return pick('gallery',inspectionIndex);
 case 'page':return page(v);
 case 'history':return page('Registros',v);
 case 'searchAll':return page('Registros');
 case 'logout':if(await ask('Bloquear e sair?','Você poderá entrar novamente com sua senha ou biometria.','Sair','settings'))await nativeLock();return;
 case 'back':return backPage();
 case 'permission':return window.Device?.permission();
 case 'enroll':return window.Device?.bio(uid,b64(key));
 case 'disable':if(!await ask('Desativar biometria?','O acesso biométrico será desativado. A sessão atual poderá continuar até sair.','Desativar','settings'))return;window.Device?.disable(uid);return notice('Biometria desativada.');
 case 'folder':return window.Device?.folder(uid);
 case 'stopAuto':if(!await ask('Desativar cópia diária?','Você ainda poderá exportar backups manualmente.','Desativar','DOC'))return;window.Device?.stop(uid);return page('Conta');
 case 'backup':return sendFile('SST-'+Date.now()+'.sst',enc.encode(JSON.stringify(await secureBackup())));
 case 'logo':case 'gallery':case 'camera':case 'attach':return pick(a);
 case 'resumeWorking':return resumeWorking();
 case 'ddsTopic':return ddsReader(v);
 case 'ddsPresent':return openPresentation(v);
 case 'ddsClosePresentation':return closePresentation();
 case 'ddsPresentUse':closePresentation();return ddsUse(v);
 case 'repeatDelivery':return repeatDelivery(get(v));
 case 'resumeInspectionRecord':if(!await allowNewForm())return;view='form';return startForm('INS',get(v));
 case 'inspectionDrafts':view='inspectionDrafts';return render(pageTitle('Inspeções pendentes')+rows(homeInspections(),'Nenhuma inspeção em rascunho.'));
 
 case 'ddsFont':return ddsFontSize(v);
 case 'ddsJump':{const section=$('#ddsSection'+Number(v));section?.scrollIntoView({block:'start',behavior:reduced()?'auto':'smooth'});return}
 case 'ddsFav':return ddsToggle(v);
 case 'ddsUse':return ddsUse(v);
 case 'ddsCustom':return ddsCustomPage();
 case 'ddsMore':ddsFilter.limit+=24;return ddsResults();
 case 'ddsMonth':ddsFilter={q:'',group:'campaign',status:'',month:v,limit:24};return ddsHub();
 case 'ddsBlank':if(!await allowNewForm())return;view='form';return startForm('DDS');
 case 'diary':return diaryPage();
 case 'actQuick':return actQuick(v);
 case 'actFollow':return actQuick(v,true);
 case 'evidencePackage':return evidencePackage(v);
 case 'new':if(v==='DIA')return diaryPage();if(!canCreateType(v))return notice('Este tipo de registro foi removido.');if(v==='DDS')return ddsHub(true);if(!await allowNewForm())return;view='form';return startForm(v);
 case 'linked':{
  if(!canCreateType(v))return notice('Este tipo de registro foi removido.');
  const id=current.id;if(!await allowNewForm())return;view='form';startForm(v);const el=$('#record').elements.person;el.value=id;el.dispatchEvent(new Event('change'));return
 }
 case 'edit':{const record=current;if(!record||isTrashed(record)||!canCreateType(record.t)||record.t==='NC'&&ncStage(record)==='Resolvido')return notice('Registro antigo disponível somente para consulta.');if(!await allowNewForm())return;view='form';return startForm(record.t,record);}
 case 'detail':return detail(v);
 case 'saveDraft':return saveRecord(false);
 case 'discardRecovery':if(working&&!draft&&await ask('Descartar edição automática?','A última edição automática será apagada. As versões salvas em Registros serão mantidas.','Descartar','trash')){await clearWorking();page(tab,filter);notice('Edição descartada.')}return;
 case 'discardDraft':if(await ask('Descartar rascunho?',get(draft.id)?'Descartar as alterações e manter a última versão salva?':'A edição atual, seus anexos e a cópia automática serão descartados. Registros anteriores serão mantidos.','Descartar','DOC')){await clearWorking();if($('#inspection').open){$('#inspection').close();$('#inspection').innerHTML=''}draft=null;resetNavigation();page('Início');notice('Edição descartada.')}return;
 case 'sign':return signature(v);
 case 'cancel':return $('#basic').close();
 case 'undoRemoval':return undoRemoval();
 case 'rmPhoto':return removeDraftEntry('photos',+v);
 case 'rmPerson':return removeDraftEntry('signers',+v);
 case 'useCa':case 'useTag':{
  const el=$('#record')?.elements[a==='useCa'?'ca':'tag'];if(!el)return;
  el.value=v;el.dispatchEvent(new Event('input',{bubbles:true}));el.dispatchEvent(new Event('change',{bubbles:true}));return
 }
 case 'quickWorker':return quickWorker();
 case 'addTeam':return addTeam();
 case 'addDelivery':{const line=$('.primary-delivery');if(line&&!line.classList.contains('collapsed')&&formControl($('#record'),'item').value&&$('#record').elements.ca.value)line.querySelector('.item-summary').click()}invalidate();(draft.delivery??=[]).push({item:'',ca:'',size:'',qty:'1'});return drawDelivery();
 case 'rmDelivery':return removeDraftEntry('delivery',+v);
 case 'addPerson':case 'guest':{
  let p;
  if(a==='guest'){
   const data=await glassDialog({title:'Participante avulso',image:'Equipe',inputs:[{name:'name',label:'Nome',required:true},{name:'job',label:'Função'},{name:'reg',label:'Matrícula'}],actions:[['cancel','Cancelar'],['ok','Adicionar','primary']]});if(!data?.name.trim())return;p={name:data.name.trim(),job:data.job||'—',reg:data.reg||'—'}
  }else{
   let r=get($('#who').value);if(!r)throw Error('Selecione o colaborador.');
   if(draft.signers.some(s=>s.id===r.id||get(s.id)?.code===r.code))throw Error('Participante já selecionado.');
   p={id:r.id,name:r.f.name,job:r.f.job,reg:r.f.reg}
  }
  delete draft.signature;draft.signers.push(p);drawPeople();return drawTeamChoices()
 }
 case 'addItem':invalidate();draft.items.push({text:'',status:'',note:''});return drawItems();
 case 'rmItem':return removeDraftEntry('items',+v);
 case 'template':{
  const data=await glassDialog({title:'Salvar modelo de checklist',image:'INS',inputs:[{name:'name',label:'Nome do modelo',value:$('#record').elements.equipment.value,required:true}],actions:[['cancel','Cancelar'],['ok','Salvar','primary']]});let name=data?.name.trim();
  if(!name)return;
  let value=draft.items.map(x=>x.text.trim().replace(/\|/g,'/')).filter(Boolean).join('|');
  if(!value)throw Error('Inclua pelo menos um item.');
  await persist({...db,templates:{...db.templates,[name]:value}});return notice('Modelo disponível nas próximas inspeções.')
 }
 case 'inventory':return inventory();
 case 'deviations':return ncCenter(v||'all');
 case 'ncAdvance':return ncAdvance(v);
 case 'ncReturn':return ncAdvance(v,true);
 case 'routineDue':return routineDue(v);
 case 'assetHistory':return equipmentHistory(v);
 case 'assetNew':return assetNew(v);
 case 'ddsFromInspection':return ddsFromInspection(v);
 case 'cal':calendar(v);return animateIn($('#cal'),16);
 case 'day':return calendar(v.slice(0,7),v);
 case 'agendaOptions':return showSheet('Agenda','<div class="group">'+
  button(art('AGE')+'<span>Ir para hoje</span>'+icon('arrow'),'today','','sheet-link')+
  button(art('DOC')+'<span>Todos os prazos</span>'+icon('arrow'),'allDue','','sheet-link')+
  button(art('bell')+'<span>Ativar notificações</span>'+icon('arrow'),'permission','','sheet-link')+'</div>');
 case 'today':return calendar(today().slice(0,7));
 case 'allDue':return allDue();
 case 'dueView':return dueCenter(v);
 case 'completeDue':return completeDue(current);
 case 'renewDue':return renewDue(current);
 case 'scheduleDay':if(!await allowNewForm())return;view='form';startForm('AGE');$('#record').elements.due.value=v;syncConditionalFields();return;
 case 'pdf':case 'share':case 'preview':return report([current],a==='pdf'?'save':a);
 case 'dailyPdf':{const list=latest().filter(r=>r.final&&!r.archived&&!['COL','OBR'].includes(r.t)&&r.f.date===today());if(!list.length)throw Error('Não há registros finalizados para hoje.');return report(list,v==='save'?'save':'preview',{daily:today()})}
 case 'batch':refresh();if(!results.length)throw Error('Sem resultados.');return report(results,'save');
 case 'attachment':return sendFile('Anexo-'+Date.now()+'.pdf',bytes(current.photos[+v].data));
 case 'verify':{const file=document.createElement('input');file.type='file';file.accept='application/pdf,application/zip,.zip';file.onchange=()=>run(async()=>{const f=file.files[0];if(!f)return;const signature=new Uint8Array(await f.slice(0,4).arrayBuffer());return signature[0]===80&&signature[1]===75?verifyEvidenceZip(f):verify(f)});file.click();return}
 case 'qr':{
  const input=await glassDialog({title:'Conferir QR Code',image:'DOC',inputs:[{name:'value',label:'Texto lido pelo leitor',required:true}],actions:[['cancel','Cancelar'],['ok','Conferir','primary']]});const value=input?.value;
  if(value)return notice(value.trim()===current.code+' / '+current.rev+' / '+current.hash&&await checkHash(current)?'Confere com o registro local.':'Código divergente.')
 }
 }
}
document.addEventListener('click',e=>{let b=e.target.closest('[data-act]');if(b)run(()=>navigateAction(b.dataset.act,b.dataset.v,!!b.closest('body > nav')))});
login();restoreAccess().catch(()=>{});
