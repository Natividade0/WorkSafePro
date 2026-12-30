'use strict';
const ddsNR='https://www.gov.br/trabalho-e-emprego/pt-br/assuntos/inspecao-do-trabalho/seguranca-e-saude-no-trabalho/ctpp-nrs/normas-regulamentadoras-nrs';
const ddsHealth='https://www.gov.br/saude/pt-br/assuntos/saude-de-a-a-z';
const ddsContext={
 cal:['NR-01, NR-12 e normas aplicáveis à tarefa','Na caldeiraria, a peça, a ferramenta e o ambiente precisam ser avaliados em conjunto. As providências devem ser definidas antes de iniciar o serviço e revistas quando houver alteração. A proteção coletiva e a organização do posto têm prioridade sobre depender apenas da atenção individual.'],
 hot:['NR-01, NR-06 e normas aplicáveis ao trabalho a quente','Calor, radiação, fumos, projeções e fontes de ignição podem afetar também quem está próximo. O planejamento deve considerar combustíveis no entorno, ventilação, barreiras e a resposta a emergências. A liberação deve seguir os procedimentos locais.'],
 height:['NR-35 e anexos aplicáveis; NR-01 e NR-06','Antes de qualquer exposição, confira com os responsáveis se a análise de risco, a supervisão, a autorização, os sistemas de proteção e o plano de emergência contemplam a tarefa real. Priorize eliminar a exposição e a proteção coletiva. A escolha de ancoragem, componentes, distância livre e método de resgate depende de avaliação técnica e das instruções dos fabricantes.'],
 tools:['NR-01, NR-06, NR-12 e manual do fabricante','A inspeção pré-uso deve considerar tanto o estado da ferramenta quanto a compatibilidade com o material e a tarefa. Não improvise reparos, proteções ou acessórios. Se houver defeito ou dúvida sobre a condição, retire de uso por meio do procedimento da empresa.'],
 lift:['NR-01, NR-11 e normas aplicáveis','A movimentação começa no planejamento: capacidade, estabilidade, percurso, interferências e pessoas expostas precisam ser avaliados por responsáveis competentes. Ninguém deve permanecer sob carga suspensa. A comunicação entre os envolvidos deve ser clara e interrompida quando houver dúvida.'],
 ppe:['NR-06 e NR-01','A seleção de EPI deve partir da avaliação dos riscos e considerar compatibilidade, certificação aplicável, orientação de uso e conservação. EPI não substitui proteção coletiva. Defeitos, incompatibilidades e dúvidas precisam ser comunicados antes da exposição.'],
 usina:['NR-01 e normas aplicáveis à atividade','Em unidade industrial, nossa frente pode interferir na operação e em outras contratadas. Combine responsabilidades e condições de liberação. Não execute serviços fora do combinado nem altere isolamentos por conta própria.'],
 behavior:['NR-01 e procedimentos da organização','Prevenção não se limita a comportamento individual: a organização precisa disponibilizar os meios, as proteções e a orientação necessários. O relato de riscos e quase acidentes deve servir à melhoria dos controles, com respeito aos trabalhadores.'],
 confined:['NR-33 e NR-01','O DDS não autoriza entrada. A organização deve garantir identificação, gestão de riscos, equipe autorizada, permissão, controles atmosféricos e resposta a emergências conforme a NR-33 e o plano do local. Nunca entre para socorrer por iniciativa própria.'],
 electric:['NR-10, NR-12 e NR-01, conforme a atividade','Uma condição segura não pode ser presumida pelo silêncio da máquina ou pela posição de um comando. Intervenções e verificações de energia devem seguir procedimentos e ser realizadas por profissionais autorizados. Trabalhadores não autorizados devem manter distância e comunicar.'],
 emergency:['NR-01 e plano de emergência da unidade','A primeira prioridade é proteger as pessoas sem criar novas vítimas. Saiba identificar o local, acionar ajuda e respeitar os limites da sua preparação. Procedimentos específicos, resgate e atendimento devem ser conduzidos conforme o plano e por pessoas preparadas.'],
 health:['Ministério da Saúde; NR-07 quando aplicável','O objetivo é prevenir exposições e facilitar cuidado, não diagnosticar ou expor colegas. A avaliação de saúde é individual e informações clínicas são confidenciais. As medidas de organização e controle do ambiente devem acompanhar as ações de orientação.'],
 campaign:['Ministério da Saúde e calendário local de campanhas','A campanha é uma oportunidade para conversar sobre prevenção e acesso aos serviços, não uma obrigação de revelar informações pessoais. Recomendações de exames, tratamentos e vacinas dependem de orientação profissional e das diretrizes vigentes.']
};
const ddsHeightExtra={
 4:'Observe também o caminho de chegada e saída, as bordas e aberturas. O sistema coletivo precisa permanecer íntegro durante a movimentação de materiais. Se for necessário modificá-lo, aguarde a solução planejada e a liberação.',
 5:'O cinturão faz parte de um sistema, não funciona como garantia isolada. Confira identificação, inspeção, ajuste conforme fabricante e compatibilidade dos componentes. Não utilize material com sinais de queda, dano ou histórico desconhecido sem avaliação competente.',
 6:'A escolha do sistema deve considerar a possibilidade de queda livre, impacto contra estruturas, distância livre e deslocamento lateral. Não use elementos estruturais como ancoragem apenas por parecerem resistentes. A validação cabe a responsáveis competentes.',
 7:'O acesso é parte da atividade. Analise base, entorno, fixação, estabilidade e tipo de acesso conforme projeto, procedimento e fabricante. Mantenha mãos e percurso livres conforme o método previsto; não transforme um meio de acesso em posto de trabalho improvisado.',
 8:'Considere as pessoas em níveis diferentes. Sinalização sozinha não torna seguro permanecer na trajetória de um objeto em queda. Planeje contenção de ferramentas e segregação efetiva da área inferior.',
 9:'A condição segura pode mudar durante o turno. Chuva, vento, descargas atmosféricas, baixa visibilidade ou superfície escorregadia exigem avaliação conforme limites definidos. A retomada depende da confirmação de condições seguras.',
 10:'A resposta a uma emergência deve estar planejada antes da exposição, incluindo comunicação, equipe preparada, recursos e acesso à vítima. Não adote uma manobra de resgate improvisada; proteja também quem vai prestar ajuda.',
 11:'Uma plataforma elevatória depende de operador autorizado, avaliação do terreno, obstáculos, condições de operação e instruções do fabricante. Não altere proteções, não use recursos improvisados e não ultrapasse os limites previstos.'
};
const ddsMonths=['Janeiro','Fevereiro','Março','Abril','Maio','Junho','Julho','Agosto','Setembro','Outubro','Novembro','Dezembro'];
const ddsCoreIds=new Set("cal-04 cal-07 cal-09 cal-10 cal-22 cal-30 hot-01 hot-02 hot-06 hot-11 hot-14 hot-17 hot-19 hot-22 height-01 height-03 height-05 height-06 height-09 height-13 height-16 height-19 height-20 height-23 height-25 height-28 height-30 height-35 height-36 height-38 tools-01 tools-02 tools-04 tools-09 tools-11 tools-26 lift-01 lift-03 lift-04 lift-05 lift-06 lift-08 ppe-01 ppe-02 ppe-04 ppe-06 ppe-09 ppe-11 ppe-12 ppe-18 usina-01 usina-03 usina-04 usina-06 usina-08 usina-15 behavior-01 behavior-02 behavior-04 behavior-05 behavior-11 confined-01 confined-02 confined-03 confined-05 electric-02 electric-04 electric-05 electric-07 emergency-01 emergency-02 emergency-03 emergency-04 emergency-05 health-01 health-02 health-03 health-05 health-07 health-08 health-18 campaign-01 campaign-02 campaign-03 campaign-05 campaign-06 campaign-07 campaign-08 campaign-09 campaign-10 campaign-11 campaign-12 campaign-14".split(" "));
const ddsCore=ddsTopics.filter(t=>ddsCoreIds.has(t.id));
const ddsAll=()=>[...ddsCore,...(db?.ddsCustom||[])];
const ddsFind=id=>[...ddsTopics,...(db?.ddsCustom||[])].find(t=>t.id===id);
const ddsGroup=t=>ddsGroups[t.group]?.label||'Meus temas';
const ddsUsed=t=>active('DDS').filter(r=>r.ddsTopic?r.ddsTopic===t.id:(normalized(r.f.title||'')===normalized(t.title)||(t.id==='height-01'&&normalized(r.f.title||'')==='quando existe trabalho em altura')));
const ddsFavorite=t=>!!db.prefs?.ddsFav?.includes(t.id);
const ddsMin=t=>t.group==='height'?12:t.group==='custom'?7:10;
function ddsParts(t){
 const full=ddsFullParts(t);if(full)return full;
 const c=ddsContext[t.group],extra=t.group==='height'?ddsHeightExtra[t.art]:'';
 return [
 ['Entenda o risco',t.explanation],
 ['Situação para discutir',t.scenario+' O grupo deve identificar quem pode ser exposto, qual barreira falta e como comunicar a condição antes de prosseguir.'],
 ...(c?[['Na prática',c[1]+(extra?'\n\n'+extra:'')]]:[]),
 ['Medidas de prevenção',t.actions],
 ['Converse com a equipe',[t.question,'Quais controles precisam estar disponíveis na nossa frente e a quem devemos comunicar se algo não estiver correto?']],
 ['Encerramento','Confirme com a equipe os controles aplicáveis à tarefa. Registre dúvidas, encaminhe correções ao responsável e reavalie as condições quando houver mudanças. Este DDS é material de apoio; não substitui treinamento obrigatório, avaliação de riscos, autorização, procedimentos ou orientação de saúde.'],
 ['Referências para consulta',c?c[0]+'\n'+(['health','campaign'].includes(t.group)?ddsHealth:ddsNR):'Tema pessoal: valide as informações com as fontes e procedimentos aplicáveis.']
 ];
}
function ddsBody(t){return ddsParts(t).map(([h,b])=>h.toUpperCase()+'\n'+(Array.isArray(b)?b.map(v=>'• '+v).join('\n'):b)).join('\n\n')}
function ddsArt(t){return '<span role="img" aria-label="Ilustração educativa conceitual" class="dds-art" style="--x:'+(t.art%4*100/3)+'%;--y:'+(Math.floor(t.art/4)*100/3)+'%"></span>'}
let ddsFilter={q:'',group:'',status:'',month:'',limit:24};
function ddsHub(reset=false){
 if(reset)ddsFilter={q:'',group:'',status:'',month:'',limit:24};
 view='dds';draft=null;current=null;
 render(brandHeader()+pageTitle('DDS','Diálogo diário de segurança')+
 '<section class="dds-hero"><div><em>Biblioteca offline</em><h2>'+ddsCore.length+' temas essenciais</h2><p>Escolha, estude e registre o diálogo com a equipe.</p></div>'+ddsArt({art:15})+'</section>'+
 '<div class="flex">'+button('Registro livre','ddsBlank','','primary')+button('Histórico de DDS','history','DDS')+button('+ Meu tema','ddsCustom')+'</div>'+
 '<h2>Biblioteca de temas</h2><input type="search" id="ddsSearch" aria-label="Buscar tema" placeholder="Buscar altura, solda, saúde…" value="'+html(ddsFilter.q)+'">'+
 '<div class="fields"><select id="ddsGroup" aria-label="Categoria"><option value="">Todas as categorias</option>'+options([...Object.entries(ddsGroups).map(([k,v])=>[k,v.label]),['custom','Meus temas']],ddsFilter.group)+'</select><select id="ddsStatus" aria-label="Uso do tema"><option value="">Todos os temas</option>'+options([['fav','Favoritos'],['unused','Ainda não utilizados'],['used','Já utilizados']],ddsFilter.status)+'</select></div>'+
 '<div class="fields"><select id="ddsMonth" aria-label="Mês da campanha"><option value="">Todos os meses</option>'+options(ddsMonths.map((m,i)=>[String(i+1),m]),ddsFilter.month)+'</select>'+button('Campanha deste mês','ddsMonth',String(Number(today().slice(5,7))))+'</div><div id="ddsResults"></div>');
 const change=()=>{ddsFilter={q:$('#ddsSearch').value,group:$('#ddsGroup').value,status:$('#ddsStatus').value,month:$('#ddsMonth').value,limit:24};ddsResults()};
 $('main').oninput=change;$('#ddsGroup').onchange=change;$('#ddsStatus').onchange=change;$('#ddsMonth').onchange=change;ddsResults();
}
function ddsMatches(f=ddsFilter){
 const q=normalized(f.q);
 return ddsAll().filter(t=>(!f.group||t.group===f.group)&&(!f.month||t.month===Number(f.month))&&(!q||normalized([t.title,ddsGroup(t),t.explanation,t.scenario,...t.actions,ddsDetail[t.id]?.why,ddsDetail[t.id]?.signals?.join(' ')].join(' ')).includes(q))&&(!f.status||(f.status==='fav'?ddsFavorite(t):f.status==='used'?ddsUsed(t).length:!ddsUsed(t).length)));
}
function ddsResults(){
 const a=ddsMatches(),el=$('#ddsResults');
 el.innerHTML='<small>'+a.length+' tema(s) encontrados</small>'+a.slice(0,ddsFilter.limit).map(t=>{
  const used=ddsUsed(t);return button(ddsPicture(ddsFigures(t)[0],'dds-card-image')+'<span><small>'+html(ddsGroup(t))+'</small><b>'+html(t.title)+'</b><small>'+ddsMin(t)+' min sugeridos · '+(used.length?'Utilizado '+used.length+' vez(es)':'Ainda não utilizado')+(ddsFavorite(t)?' · ★':'')+'</small></span>'+icon('arrow'),'ddsTopic',t.id,'row dds-card')
 }).join('')+(a.length?'' : empty('Nenhum tema corresponde aos filtros.'))+(a.length>ddsFilter.limit?button('Ver mais temas','ddsMore','','wide'):'');
}
function ddsWordCount(t){return ddsBody(t).split(/\s+/).filter(w=>w!=='•').length}
function ddsTextSection(h,b){
 const isAvoid=/nunca devemos|atitudes que não/i.test(h);
 if(Array.isArray(b))return '<ul class="'+(isAvoid?'dds-avoid':'')+'">'+b.map(v=>'<li>'+html(v)+'</li>').join('')+'</ul>';
 return String(b).split('\n\n').map(v=>'<p>'+html(v)+'</p>').join('');
}
function ddsReader(id){
 const t=ddsFind(id);if(!t)return ddsHub();view='ddsReader';
 const used=ddsUsed(t),parts=ddsParts(t),size=[19,21,23].includes(db.prefs?.ddsFont)?db.prefs.ddsFont:19;
 const title=t.title;
 render(pageTitle('Tema de DDS',ddsGroup(t))+'<article id="ddsReader" class="dds-reader dds-long" style="--dds-font:'+size+'px"><div class="dds-cover-new">'+ddsPicture(ddsFigures(t)[0],'dds-cover-image')+'<div class="dds-cover-info"><em>'+html(ddsGroup(t))+'</em><h1>'+html(title)+'</h1><div class="dds-meta"><span>'+ddsMin(t)+' min sugeridos</span><span>'+ddsWordCount(t)+' palavras</span></div><small>'+(used.length?'Último registro: '+html(fmt(used[0].f.date)):'Ainda não utilizado')+'</small></div></div>'+
 '<div class="dds-reading-tools" aria-label="Opções de leitura"><div><small>Tamanho da letra</small><div class="dds-font-controls">'+[19,21,23].map((n,i)=>button('A'+(i===1?'+':i===2?'++':''),'ddsFont',String(n),(n===size?'active':'')+' dds-font')).join('')+'</div></div>'+button(ddsFavorite(t)?'★ Favorito':'☆ Favoritar','ddsFav',t.id,'dds-favorite')+'</div>'+
 '<div class="dds-reader-actions">'+button(art('DOC')+' Guia de Campo relacionado','fgOpen',fieldDDSContext(t),'field-context wide')+button('Apresentar em tela cheia','ddsPresent',t.id,'primary wide')+button('Registrar este DDS '+icon('forward'),'ddsUse',t.id,'wide')+'</div>'+
 '<details class="dds-outline"><summary>Ir para uma seção</summary><div>'+parts.map(([h],i)=>button(html(h),'ddsJump',String(i),'dds-outline-link')).join('')+'</div></details>'+
 parts.map(([h,b],i)=>'<section id="ddsSection'+i+'" class="dds-section'+(/exemplo|perguntas|encerramento|conclusão/i.test(h)?' dds-emphasis':'')+'"><h2>'+html(h)+'</h2>'+ddsTextSection(h,b)+ddsInlineVisual(t,h)+'</section>').join('')+
 '<p class="dds-art-note">Ilustrações conceituais de apoio. Não representam especificação técnica, instrução de montagem, resgate ou uso de equipamentos.</p></article>'+button('Registrar este DDS '+icon('forward'),'ddsUse',t.id,'primary wide'));
}
async function ddsFontSize(v){
 const n=Number(v);if(![19,21,23].includes(n))return;
 const reader=$('#ddsReader');if(!reader)return;
 reader.style.setProperty('--dds-font',n+'px');
 reader.querySelectorAll('.dds-font').forEach(el=>el.classList.toggle('active',Number(el.dataset.v)===n));
 await persist({...db,prefs:{...db.prefs,ddsFont:n}});
}
async function ddsUse(id){
 const t=ddsFind(id);if(!t||!await allowNewForm())return;
 startForm('DDS');view='form';draft.ddsTopic=t.id;draft.ddsEdition=2;const link=$('.dds-field-link');if(link)link.dataset.v=fieldDDSContext(t);
 const f=$('#record');f.elements.title.value=t.title;f.elements.duration.value=String(ddsMin(t));f.elements.body.value=ddsBody(t);const details=$('#ddsText');if(details)details.open=false;queueCheckpoint();
}
async function ddsToggle(id){
 if(!ddsFind(id))return;
 const fav=new Set(db.prefs?.ddsFav||[]);fav.has(id)?fav.delete(id):fav.add(id);
 await persist({...db,prefs:{...db.prefs,ddsFav:[...fav]}});ddsReader(id)
}
function validDdsCustom(t){
 return t&&typeof t.id==='string'&&/^custom-[\da-f-]{36}$/.test(t.id)&&t.group==='custom'&&t.art===15&&t.month===0&&['title','explanation','scenario','question'].every(k=>typeof t[k]==='string'&&t[k].trim()&&t[k].length<=10000)&&Array.isArray(t.actions)&&t.actions.length>0&&t.actions.length<=12&&t.actions.every(x=>typeof x==='string'&&x.trim()&&x.length<=1000)
}
function ddsCustomPage(){
 view='ddsCustom';render(pageTitle('Novo tema pessoal','Biblioteca de DDS')+'<form id="ddsCustomForm" class="box"><label>Tema<input name="title" required maxlength="180"></label><label>Explicação<textarea name="explanation" required maxlength="10000"></textarea></label><label>Situação para discutir<textarea name="scenario" required maxlength="10000"></textarea></label><label>Medidas de prevenção (uma por linha)<textarea name="actions" required maxlength="10000"></textarea></label><label>Pergunta à equipe<input name="question" required maxlength="1000"></label><button class="primary wide">Salvar tema</button></form>');
 $('#ddsCustomForm').onsubmit=e=>{e.preventDefault();run(async()=>{const f=Object.fromEntries(new FormData(e.target)),t={id:'custom-'+crypto.randomUUID(),group:'custom',art:15,month:0,title:f.title.trim(),explanation:f.explanation.trim(),scenario:f.scenario.trim(),question:f.question.trim(),actions:f.actions.split('\n').map(x=>x.trim()).filter(Boolean)};if(!validDdsCustom(t))throw Error('Preencha todos os campos e informe até 12 medidas.');await persist({...db,ddsCustom:[...(db.ddsCustom||[]),t]});ddsReader(t.id)})}
}

function openPresentation(id){
 const t=ddsFind(id),d=$('#ddsPresentation');if(!t||d.open)return;
 clearUsageTip();
 const size=[19,21,23].includes(db.prefs?.ddsFont)?db.prefs.ddsFont:19;
 d.innerHTML='<div class="presentation-bar">'+button(icon('back')+' Sair','ddsClosePresentation','','light')+'<b>DDS</b>'+button('Registrar','ddsPresentUse',id,'primary')+'</div><article class="dds-long presentation-content" style="--dds-font:'+Math.max(21,size)+'px"><h1>'+html(t.title)+'</h1>'+ddsParts(t).map(([h,b])=>'<section class="dds-section"><h2>'+html(h)+'</h2>'+ddsTextSection(h,b)+ddsInlineVisual(t,h)+'</section>').join('')+'<p class="dds-art-note">Ilustrações conceituais de apoio. Não substituem treinamento nem procedimentos.</p></article>';
 d.oncancel=e=>{e.preventDefault();closePresentation()};d.showModal();d.scrollTop=0
}
function closePresentation(){const d=$('#ddsPresentation');if(!d?.open)return;d.close();d.innerHTML=''}
