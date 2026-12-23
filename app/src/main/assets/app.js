'use strict';
const icons={
 'Início':'M3 10L12 3L21 10V21H15V14H9V21H3Z',
 'Equipe':'M14 20V18Q14 14 8 14T2 18V20M12 7A4 4 0 1 1 4 7A4 4 0 1 1 12 7M16 4Q22 7 16 10M17 14Q22 15 22 20',
 'Agenda':'M3 5H21V21H3ZM3 10H21M8 3V7M16 3V7M8 15H10M14 15H16',
 'Registros':'M5 2H14L20 8V22H5ZM14 2V8H20M9 12H16M9 16H14',
 'Conta':'M12 2L21 6V12Q20 18 12 22Q4 18 3 12V6ZM8 12L11 15L16 9',
 'Ferramentas':'M3 3H10V10H3ZM14 3H21V10H14ZM3 14H10V21H3ZM17 14V21M14 17H21',
 INS:'M8 5H4V22H20V5H16M8 3H16V7H8ZM8 14L11 17L16 11',
 EPI:'M2 18H22V21H2ZM4 18V14Q4 7 10 6M14 6Q20 7 20 14V18M10 12V4H14V12',
 DDS:'M3 4H21V17H10L5 21V17H3ZM7 9H17M7 13H13',
 NC:'M12 3L22 21H2ZM12 10V14M12 17V18',
 EST:'M3 7L12 2L21 7V17L12 22L3 17ZM3 7L12 12L21 7M12 12V22',
 REL:'M3 21H21M6 17V10M12 17V4M18 17V8',
 arrow:'M9 6L15 12L9 18',back:'M15 6L9 12L15 18'
};
function icon(k){return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="'+(icons[k]||icons[{COL:'Equipe',AGE:'Agenda',OCO:'NC',OBR:'EST'}[k]]||icons.Registros)+'"/></svg>'}
function button(label,a,v='',cls=''){return '<button type="button" class="'+cls+'" data-act="'+a+'" data-v="'+html(v)+'">'+label+'</button>'}
const empty=s=>'<p class="empty">'+s+'</p>';
const pageTitle=(title,subtitle='SST Campo')=>'<div class="bar"><div><em>'+html(subtitle)+'</em><h1>'+html(title)+'</h1></div>'+button(icon('back')+' Voltar','back')+'</div>';
let timer,tab='Início',current,view,filter='',running=false;
function notice(s){clearTimeout(timer);$('#toast').textContent=s;timer=setTimeout(()=>$('#toast').textContent='',4800)}
async function run(fn){if(running)return;running=true;try{await fn()}catch(e){console.error(e);notice(e.message||'Erro no processamento.')}finally{running=false}}
function render(body,hide=false){
 $('main').innerHTML=body;window.scrollTo(0,0);
 $('nav').hidden=hide;
 $('nav').innerHTML=['Início','Equipe','Ferramentas','Agenda','Registros'].map(k=>button(icon(k)+k,'page',k,k===tab?'active':'')).join('')
}
function login(mode='login'){
 const reg=mode==='register',restore=mode==='restore';
 render('<section class="login"><img src="jmv.webp" alt="JMV"><div class="box"><em>SST Campo &nbsp; / &nbsp; Acesso local</em><h1>'+(reg?'Criar conta':restore?'Restaurar backup':'Entrar')+'</h1><form id="login">'+
 (reg?'<label>Nome<input name="name" required></label>':'')+
 (restore?'<label>Backup do SST Campo<input required type="file" name="file"></label>':'<label>E-mail<input required type="email" name="email" autocomplete="username"></label>')+
 '<label>Senha'+(restore?' do backup':'')+'<input type="password" name="pass" minlength="10" required placeholder="Mínimo de 10 caracteres"></label>'+
 (reg?'<label>Confirme a senha<input required name="repeat" type="password"></label><p>Guarde sua senha. Não há recuperação por e-mail.</p>':'')+
 '<button class="primary">'+(reg?'Cadastrar':restore?'Conferir backup':'Entrar')+'</button></form>'+
 (reg||restore?button('Voltar ao login','auth','login','light'):button('Entrar com biometria','bio')+button('Criar conta','auth','register','light')+button('Restaurar backup','auth','restore'))+'</div><p>Uso offline • Dados armazenados neste aparelho</p></section>',true);
 $('#login').onsubmit=e=>{e.preventDefault();run(()=>authenticate(mode,e.target))}
}
function tiles(keys){return '<div class="grid">'+keys.map(k=>button('<i>'+icon(k)+'</i><b>'+types[k]+'</b><small>'+hints[k]+'</small>','new',k,'tile')).join('')+'</div>'}
function row(r){
 let label=titleOf(r),sub=(r.f.person?personName(r.f.person)+' · ':'')+(r.f.due?'Prazo '+fmt(r.f.due):fmt(r.f.date))+(r.f.site?' · '+r.f.site:'');
 return button('<i>'+icon(r.t)+'</i><span><b>'+html(label)+'</b><small>'+html(types[r.t]+' · '+sub)+'</small><small class="'+(!r.final?'warn':'')+'">'+html(r.code)+' · R'+r.rev+(r.final?'':' · Rascunho')+'</small></span>'+icon('arrow'),'detail',r.id,'row')
}
const rows=(a,msg='Nenhum registro encontrado.')=>a.length?a.map(row).join(''):empty(msg);
const header=()=>'<header><img src="'+(db.cfg.logo||'jmv.webp')+'" alt="Empresa"><b>SST Campo</b>'+button(icon('Conta')+' Conta','page','Conta')+'</header>';
function page(name,kind=''){
 draft=null;current=null;view='page';tab=name;filter=kind;
 let s=header(),list=latest(),due=pending(),soon=due.filter(r=>r.f.due<=shift(today(),30)),late=due.filter(r=>r.f.due<today());
 if(name==='Início'){
  s+='<section class="hero"><em>'+html(new Date().toLocaleDateString('pt-BR',{weekday:'long',day:'numeric',month:'long'}))+'</em><h1>Olá, '+html(db.name.split(' ')[0])+'</h1><p>'+html(db.cfg.site||db.cfg.brand)+'</p><div class="stats">'+[['Vencidos',late.length,'Agenda'],['Em 30 dias',soon.length-late.length,'Agenda'],['Na equipe',active('COL').length,'Equipe']].map(([title,n,p])=>button('<strong>'+n+'</strong>'+title,'page',p,title==='Vencidos'&&n?'warn':'')).join('')+'</div></section>';
  s+='<div class="bar"><h2>Ações rápidas</h2>'+button('Ver todas '+icon('arrow'),'page','Ferramentas','light')+'</div>'+tiles(['INS','DDS','EPI','AGE','NC','DIA']);
  const repairs=active('INS').filter(r=>r.f.result==='Com não conformidades'),low=Object.values(stock()).filter(o=>o.total<=o.min);
  if(repairs.length||low.length)s+='<h2>Atenção</h2><div class="flex">'+button(repairs.length+' inspeções com desvios','deviations')+button(low.length+' EPIs no mínimo ou abaixo','inventory')+'</div>';
  if(!lastBackup()||lastBackup()<shift(today(),-7))s+=button(icon('Conta')+'<span>Proteja seus registros<small>Faça uma cópia de segurança.</small></span>'+icon('arrow'),'page','Conta','row');
  s+='<div class="split"><section><h2>Próximos prazos</h2>'+rows(soon.slice(0,4),'Nenhum prazo nos próximos 30 dias.')+'</section><section><h2>Últimos registros</h2>'+rows(list.slice(0,4),'Seus registros aparecerão aqui.')+'</section></div>'
 }else if(name==='Ferramentas'){
  s+='<em>Operação</em><h1>Ferramentas</h1><h2>Rotina de campo</h2>'+tiles(['INS','DDS','NC','DIA','OCO','APR','PT'])+'<h2>Pessoas e materiais</h2>'+tiles(['COL','AGE','EPI','EST'])+button('Consultar estoque '+icon('arrow'),'inventory','','row')+'<h2>Gestão documental</h2>'+tiles(['OBR','DOC','REL'])+'<div class="flex">'+button('Identidade e backups','page','Conta')+'</div>'
 }else if(name==='Agenda'){
  render(s+'<div class="bar"><h1>Agenda</h1>'+button('+ Prazo','new','AGE','primary')+'</div><div id="cal"></div><div class="flex">'+button('Todos os prazos','page','Agenda')+button('Ativar notificações','permission')+'</div><div id="dueList"></div>');calendar(today().slice(0,7));return
 }else if(name==='Equipe'||name==='Registros'){
  let team=name==='Equipe';
  s+='<div class="bar"><h1>'+name+'</h1>'+button(team?'+ Colaborador':'+ Novo',team?'new':'page',team?'COL':'Ferramentas','primary')+'</div><input type="search" id="search" placeholder="Buscar nome, obra, código ou assunto">'+
  (team?'':'<div class="fields"><select id="kind"><option value="">Todas as categorias</option>'+options(Object.entries(types),kind)+'</select><input type="date" aria-label="Filtrar data" id="date"></div><label><input id="all" type="checkbox">Incluir revisões anteriores</label><div class="flex">'+button('PDF dos resultados','batch')+button('Verificar PDF','verify')+'</div>')+'<div id="results"></div>';
  render(s);$('main').oninput=()=>{if($('#results'))refresh()};refresh();return
 }else if(name==='Conta'){
  const auto=window.Device?.hasFolder(uid);
  s+=pageTitle('Conta e configurações',db.email)+'<div class="flex">'+button('Bloquear e sair','logout','','primary')+button('Ativar biometria','enroll')+button('Desativar biometria','disable')+'</div><p>Bloqueio após 5 minutos de inatividade. Salve o rascunho antes de sair.</p>'+
  '<div class="box"><em>Proteção de dados</em><h2>Backup e transferência</h2><p>Última cópia neste aparelho • '+fmt(lastBackup())+'</p><p>Use a senha da conta vigente na data da cópia para restaurar pelo login. Guarde o arquivo em local autorizado e protegido.</p><div class="flex">'+button('Exportar backup','backup','','primary')+button(auto?'Desativar cópia diária':'Escolher pasta automática',auto?'stopAuto':'folder')+'</div><small>A cópia diária é feita no primeiro acesso ou salvamento do dia, com a conta desbloqueada. A pasta pode ser externa.</small></div>'+
  '<details><summary>Identidade da empresa e obra padrão</summary><form id="identity"><img id="brandImg" class="brand" src="'+(db.cfg.logo||'jmv.webp')+'">'+button('Trocar logo','logo','','light')+fields('brand! company! cnpj! address site:sites registry color:color prefix!',db.cfg)+'<button class="primary">Salvar configurações</button></form></details>'+
  '<details><summary>Alterar senha</summary><form id="password"><label>Senha atual<input type="password" name="old" required></label><label>Nova senha<input name="pass" minlength="10" required type="password"></label><label>Confirmar<input type="password" name="repeat" required></label><button>Atualizar senha</button></form></details><p>SST Campo • Piloto 1.0</p>';
  render(s);$('#password').onsubmit=e=>{e.preventDefault();run(()=>changePass(e.target))};
  $('#identity').onsubmit=e=>{e.preventDefault();run(async()=>{const cfg=Object.fromEntries(new FormData(e.target));if(!/^[A-Za-z0-9_-]{1,12}$/.test(cfg.prefix))throw Error('Prefixo deve ter 1 a 12 letras ou números, sem espaços.');if($('#brandImg').src.startsWith('data:'))cfg.logo=$('#brandImg').src;await persist({...db,cfg});page('Conta');notice('Identidade atualizada para novos documentos.')})};return
 }
 render(s)
}
let results=[];
function refresh(){
 const q=$('#search').value.toLowerCase(),kind=$('#kind')?.value,date=$('#date')?.value;
 results=($('#all')?.checked?db.records:latest()).filter(r=>(tab!=='Equipe'||r.t==='COL')&&(!kind||r.t===kind)&&(!date||r.f.date===date)&&[r.code,types[r.t],...Object.values(r.f),personName(r.f.person),...r.signers.map(s=>s.name)].join(' ').toLowerCase().includes(q));
 $('#results').innerHTML='<small>'+results.length+' registro(s)</small>'+rows(results)
}
function calendar(month){
 let start=new Date(month+'-01T12:00:00'),p=pending(),days=new Date(start.getFullYear(),start.getMonth()+1,0).getDate();
 $('#cal').innerHTML='<section class="box"><div class="bar">'+button('‹','cal',shift(month+'-01',-1).slice(0,7))+'<b>'+start.toLocaleDateString('pt-BR',{month:'long',year:'numeric'})+'</b>'+button('›','cal',shift(month+'-01',32).slice(0,7))+'</div><div class="calendar">'+[...'DSTQQSS'].map(x=>'<small>'+x+'</small>').join('')+'<span></span>'.repeat(start.getDay())+Array.from({length:days},(_,i)=>{const d=shift(month+'-01',i);return button(i+1,'day',d,p.some(r=>r.f.due===d)?'hit':'')}).join('')+'</div></section>';
 $('#dueList').innerHTML='<h2>Vencidos</h2>'+rows(p.filter(r=>r.f.due<today()),'Nenhum vencido.')+'<h2>Próximos</h2>'+rows(p.filter(r=>r.f.due>=today()),'Nenhum prazo pendente.')
}
function inventory(){
 view='stock';draft=null;render(pageTitle('Estoque')+'<div class="flex">'+button('+ Movimentação','new','EST','primary')+button('Entregar EPI','new','EPI')+button('Histórico','history','EST')+'</div>'+(Object.values(stock()).map(o=>'<div class="box"><b>'+html(o.name)+'</b><p>CA '+html(o.ca)+'</p><strong class="'+(o.total<=o.min?'warn':'')+'">'+o.total+' em estoque</strong><small>Mínimo '+o.min+'</small></div>').join('')||empty('Registre uma entrada antes da primeira entrega.')))
}
function detail(id){
 const r=get(id);current=r;view='detail';draft=null;
 let next=db.records.find(x=>x.prev===id);
 let s=pageTitle(titleOf(r),types[r.t])+'<small>'+html(r.code)+' • Revisão '+r.rev+' • '+(r.final?'Finalizado':'Rascunho')+'</small><div class="flex">'+button('Visualizar PDF','preview','','primary')+button('Salvar PDF','pdf')+button('Compartilhar','share')+(next?button('Revisão seguinte','detail',next.id):button(r.final?'Criar revisão':'Continuar','edit'))+(r.prev?button('Revisão anterior','detail',r.prev):'')+'</div>';
 if(r.t==='COL'&&r.final){
  const linked=latest().filter(x=>get(x.f.person)?.code===r.code||x.signers.some(a=>get(a.id)?.code===r.code));
  s+='<div class="flex">'+button('+ Prazo','linked','AGE')+button('+ Entrega','linked','EPI')+'</div><details open><summary>Histórico individual</summary>'+rows(linked)+'</details>'
 }
 s+='<section class="box">'+entries(r).map(([k,v])=>'<small>'+html(k)+'</small><div class="copy">'+html(v)+'</div>').join('')+'</section>';
 s+=r.items.map(a=>'<div class="box">'+html(a.text)+'<p>'+html(a.status)+' • '+html(a.note)+'</p></div>').join('');
 s+=r.photos.map((p,i)=>'<div class="box">'+(p.pdf?button('Salvar '+html(p.name),'attachment',i):'<img class="pic" src="'+p.data+'">')+'<small>'+html(p.caption)+' • '+html(p.at)+'</small></div>').join('');
 s+=r.signers.map(a=>'<div class="box">'+html(a.name)+' • '+html(a.job)+(a.sig?'<img class="sig" src="'+a.sig+'">':' • Pendente')+'</div>').join('');
 if(r.signature)s+='<small>Responsável</small><img class="sig" src="'+r.signature+'">';
 s+='<details><summary>Conferir registro e QR Code</summary><small>'+html(r.hash)+'</small>'+button('Comparar conteúdo do QR','qr')+'</details>';render(s)
}
function backPage(){
 if(!db)return login();
 if(draft&&!confirm('Sair sem salvar as alterações?'))return;
 page(view==='page'&&tab!=='Conta'?'Início':tab==='Conta'?'Início':tab,filter)
}
async function act(a,v){
 if(a==='auth')return login(v);
 if(a==='bio'){
  const email=$('#login').elements.email.value.trim().toLowerCase();if(!email)throw Error('Informe o e-mail da conta.');
  if(!window.Device)throw Error('Disponível no aplicativo Android.');
  return Device.bio(await digest(email),'')
 }
 if(!db)return;
 switch(a){
 case 'page':return page(v);
 case 'history':return page('Registros',v);
 case 'logout':location.reload();return;
 case 'back':return backPage();
 case 'permission':return window.Device?.permission();
 case 'enroll':return window.Device?.bio(uid,b64(key));
 case 'disable':window.Device?.disable(uid);return notice('Biometria desativada.');
 case 'folder':return window.Device?.folder(uid);
 case 'stopAuto':window.Device?.stop(uid);return page('Conta');
 case 'backup':return sendFile('SST-'+Date.now()+'.sst',enc.encode(JSON.stringify(await account(uid))));
 case 'logo':case 'gallery':case 'camera':case 'attach':return pick(a);
 case 'new':view='form';return startForm(v);
 case 'linked':{
  const id=current.id;view='form';startForm(v);const el=$('#record').elements.person;el.value=id;el.dispatchEvent(new Event('change'));return
 }
 case 'edit':view='form';return startForm(current.t,current);
 case 'detail':return detail(v);
 case 'saveDraft':return saveRecord(false);
 case 'sign':return signature(v);
 case 'cancel':return $('dialog').close();
 case 'rmPhoto':invalidate();draft.photos.splice(+v,1);return drawPhotos();
 case 'rmPerson':invalidate();draft.signers.splice(+v,1);return drawPeople();
 case 'addPerson':case 'guest':{
  let p;
  if(a==='guest'){
   let name=prompt('Nome do participante')?.trim();if(!name)return;
   p={name,job:prompt('Função')||'—',reg:prompt('Matrícula')||'—'}
  }else{
   let r=get($('#who').value);if(!r)throw Error('Selecione o colaborador.');
   if(draft.signers.some(s=>s.id===r.id))throw Error('Participante já selecionado.');
   p={id:r.id,name:r.f.name,job:r.f.job,reg:r.f.reg}
  }
  delete draft.signature;draft.signers.push(p);return drawPeople()
 }
 case 'addItem':invalidate();draft.items.push({text:'',status:'',note:''});return drawItems();
 case 'rmItem':invalidate();draft.items.splice(+v,1);return drawItems();
 case 'template':{
  let name=prompt('Nome do modelo',$('#record').elements.equipment.value)?.trim();
  if(!name)return;
  let value=draft.items.map(x=>x.text.trim().replace(/\|/g,'/')).filter(Boolean).join('|');
  if(!value)throw Error('Inclua pelo menos um item.');
  await persist({...db,templates:{...db.templates,[name]:value}});return notice('Modelo disponível nas próximas inspeções.')
 }
 case 'inventory':return inventory();
 case 'deviations':view='issues';return render(pageTitle('Inspeções com desvios')+rows(active('INS').filter(r=>r.f.result==='Com não conformidades')));
 case 'cal':return calendar(v);
 case 'day':$('#dueList').innerHTML='<h2>'+fmt(v)+'</h2>'+rows(pending().filter(r=>r.f.due===v));return;
 case 'pdf':case 'share':case 'preview':return report([current],a==='pdf'?'save':a);
 case 'batch':if(!results.length)throw Error('Sem resultados.');return report(results,'save');
 case 'attachment':return sendFile('Anexo-'+Date.now()+'.pdf',bytes(current.photos[+v].data));
 case 'verify':{const file=document.createElement('input');file.type='file';file.accept='application/pdf';file.onchange=()=>run(()=>verify(file.files[0]));file.click();return}
 case 'qr':{
  const value=prompt('Cole o texto lido pelo leitor de QR Code.');
  if(value)return notice(value.trim()===current.code+' / '+current.rev+' / '+current.hash&&await checkHash(current)?'Confere com o registro local.':'Código divergente.')
 }
 }
}
document.addEventListener('click',e=>{let b=e.target.closest('[data-act]');if(b)run(()=>act(b.dataset.act,b.dataset.v))});
login()
