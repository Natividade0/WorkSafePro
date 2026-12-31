'use strict';
// A local, account-scoped guide. No analytics, network calls or AI.
const guideChapters=[
 {id:'home',art:'logo',title:'Comece por aqui',intro:'O SST Campo reúne os seus registros de segurança do trabalho no próprio aparelho.',steps:[
  'Na tela Início, confira a visão do dia, prazos, registros recentes e atalhos. O Guia de Campo permite estudar e consultar riscos sem sair da ficha em edição.',
  'Na tela Início, toque na atividade desejada. Em Registros, Novo abre os demais tipos de ficha.',
  'Registros reúne o histórico; Agenda reúne datas e vencimentos; Guia de Campo reúne orientações. O perfil abre equipe, ferramentas, lixeira e configurações.',
  'Não precisa preparar tudo de uma vez. Comece cadastrando quem trabalha na sua frente e use somente as ferramentas que precisar.'
 ],example:'Primeiro dia: cadastre os colaboradores, configure a unidade se desejar e faça o primeiro DDS ou inspeção.'},
 {id:'team',art:'Equipe',title:'Cadastre a equipe',intro:'O cadastro do colaborador conecta suas entregas, lembretes e participações nos registros.',steps:[
  'Abra seu perfil, entre em Equipe e toque em + Colaborador. Informe o nome completo; função, matrícula e admissão podem ser acrescentadas quando disponíveis.',
  'Finalize o cadastro. Use a busca para localizar o nome do colaborador.',
  'Abra a ficha individual para conferir prazos, entregas de EPIs e demais registros relacionados.',
  'Na própria ficha, + Prazo cria um lembrete vinculado e + Entrega abre a ficha de EPI com a pessoa selecionada. Também é possível cadastrar alguém diretamente na entrega.'
 ],example:'Cadastre o soldador da equipe uma vez e selecione seu nome nas próximas entregas e DDS.'},
 {id:'epi',art:'EPI',title:'Registre a entrega de EPI',intro:'A ficha de entrega funciona sem precisar controlar o estoque.',steps:[
  'Na tela Início, toque em Entregar EPI. Selecione o colaborador e o equipamento na lista ou no catálogo ilustrado.',
  'Informe o CA que corresponde ao equipamento entregue e a quantidade. Os CAs registrados anteriormente são apenas sugestões para conferência.',
  'Use Adicionar EPI para incluir mais itens na lista compacta. Abra Tamanho / modelo somente se necessário; o motivo fica nos campos opcionais.',
  'Confira os itens, colha a assinatura e finalize. Na ficha finalizada, Repetir itens para outro colaborador copia somente os dados dos EPIs, exigindo uma nova assinatura.',
  'O controle de estoque é opcional: selecione Baixar do estoque somente se desejar registrar e controlar as movimentações.'
 ],example:'Entrega de óculos, luvas e protetor auditivo: inclua os três itens, confira os dados de cada um e colha a assinatura após a conferência.'},
 {id:'inspection',art:'INS',title:'Faça uma inspeção',intro:'Utilize os modelos de checklist para documentar as condições encontradas, sem copiar respostas anteriores.',steps:[
  'Na tela Início, toque em Inspecionar e escolha o equipamento ou área no catálogo. Informe sua identificação.',
  'Os itens do modelo serão carregados. Se necessário, abra Editar itens e modelo para adequar o checklist à atividade e às orientações aplicáveis.',
  'Toque em Iniciar inspeção. Responda Conforme, Não conforme ou Não se aplica. Se desejar, ative Avançar ao marcar Conforme.',
  'Quando encontrar um desvio, descreva a situação e a ação corretiva se definida. Registre evidências quando possível; o avanço continua manual.',
  'Revise a ficha antes de finalizar. Se houver não conformidade, o SST Campo cria uma pendência vinculada para acompanhamento.'
 ],example:'Selecione Máquina de solda, identifique o equipamento e avalie cada item do modelo. A inspeção não é autorização para executar o serviço.'},
 {id:'dds',art:'DDS',title:'Prepare e registre o DDS',intro:'Use a biblioteca de temas completos e ilustrados como apoio à conversa com a equipe.',steps:[
  'Abra DDS. Use a busca e os filtros para encontrar um assunto pertinente à atividade, como esmerilhadeira, soldagem ou trabalho em altura.',
  'Abra o tema, ajuste a fonte e toque em Apresentar em tela cheia para ler sem menus. Discuta os exemplos e perguntas com a equipe.',
  'Toque em Registrar DDS para abrir a ficha já preenchida com o tema. Ajuste data, local, duração e texto conforme o que realmente foi realizado.',
  'Adicione os colaboradores individualmente ou use Adicionar vários colaboradores. Registre a foto da reunião e colete as assinaturas dos presentes.',
  'Finalize o registro. O PDF reúne o texto, evidências e lista de presença coletada. No histórico, você pode reabrir e compartilhar a ficha.'
 ],example:'Escolha um tema de soldagem antes do expediente, realize a conversa e depois registre apenas os participantes que estiveram presentes.'},
 {id:'agenda',art:'AGE',title:'Controle os vencimentos',intro:'A agenda ajuda a acompanhar os prazos cadastrados, sem definir validade automaticamente.',steps:[
  'Toque em + Novo lembrete ou abra a Agenda e selecione uma data. Escolha o assunto, como ASO, integração ou treinamento.',
  'Selecione o colaborador quando o prazo for individual. Informe a data de vencimento indicada no documento real; o aplicativo não determina a validade.',
  'Abra Antecedência dos lembretes para selecionar quando deseja receber avisos. Em Configurações, autorize as notificações do Android e defina o padrão para novas fichas.',
  'Na Agenda, toque em um dia para ver seus registros. A Central de prazos organiza vencidos, hoje, próximos e sem prazo.',
  'Ao regularizar um prazo, abra o registro e use Concluir lembrete ou Renovar prazo. A nova data deve ser conferida antes de salvar.'
 ],example:'Cadastre o vencimento de um ASO com aviso antecipado de 30 e 7 dias; consulte a Central de prazos ao iniciar a jornada.'},
 {id:'pending',art:'NC',title:'Acompanhe desvios e pendências',intro:'Registre o que encontrou e mantenha a informação organizada para poder acompanhar depois.',steps:[
  'Use Não conformidade para registrar uma situação identificada. Descreva o desvio, a ação corretiva e o prazo definido com os responsáveis.',
  'Adicione evidências por câmera ou galeria. Quando a correção for efetivamente realizada, atualize o registro e documente a evidência.',
  'Uma inspeção finalizada com desvio também cria uma pendência vinculada em rascunho. Abra-a na Central de prazos para completar os dados.',
  'No perfil > Outras ferramentas, você encontra registros complementares, como diário de campo, ocorrências, APR e documentos. Use somente o que for pertinente.'
 ],example:'Ao encontrar um cabo com dano, registre a condição e o encaminhamento real, acompanhe a correção e atualize a situação.'},
 {id:'evidence',art:'camera',title:'Fotos, assinaturas e rascunhos',intro:'Os registros ficam salvos localmente; finalize depois de revisar o que foi preenchido.',steps:[
  'Em uma ficha, use Tirar foto, Galeria ou Anexar PDF. A galeria aceita até dez imagens por seleção, conforme o seletor do aparelho.',
  'Confira as evidências e acrescente uma legenda para facilitar a identificação. A opção Desfazer aparece por alguns segundos após remover um item, foto ou participante.',
  'Colha a assinatura de cada pessoa presente ou que recebeu o EPI; confira os dados antes de assinar. Alterações no conteúdo podem exigir nova assinatura.',
  'Se precisar interromper o registro, toque em Salvar rascunho ou volte à tela anterior. A recuperação automática aparece no Início quando houver edição disponível.',
  'Ao concluir, toque em Finalizar. Se uma ficha já foi finalizada, use Criar revisão para manter o histórico da alteração.'
 ],example:'Se sair da ficha para atender outra atividade, procure Continuar rascunho no Início. Uma interrupção antes de gravar pode perder as últimas alterações.'},
 {id:'pdf',art:'DOC',title:'Consulte e exporte os PDFs',intro:'O registro finalizado fica na Central de registros e pode ser consultado sem criar uma nova ficha.',steps:[
  'Abra a aba Registros. Use a pesquisa, a categoria ou a data para localizar o documento.',
  'Abra o registro escolhido. Toque em Visualizar PDF para conferir o documento, as fotos e as assinaturas coletadas.',
  'Escolha Salvar PDF ou Compartilhar na prévia ou na ficha. O Android permite escolher a pasta ou o aplicativo de destino.',
  'O nome do arquivo contém data, tipo, código e revisão. Use os filtros e PDF dos resultados para exportar os registros selecionados em conjunto.'
 ],example:'Busque Entrega de EPI e o nome do colaborador para encontrar a ficha correspondente e escolher onde salvar o PDF.'},
 {id:'backup',art:'settings',title:'Proteja seus registros',intro:'Como o SST Campo é offline, faça cópias de segurança e mantenha seu acesso protegido.',steps:[
  'Toque no perfil no canto superior da tela para abrir Configurações. Em Aparência e perfil, você pode definir uma obra ou unidade padrão, se desejar.',
  'Em Backup e transferência, use Exportar backup para criar um arquivo protegido pela senha da conta. Guarde-o em um local seguro e autorizado.',
  'Escolher pasta automática permite criar a cópia diária no primeiro acesso ou salvamento do dia, com a conta desbloqueada.',
  'Para transferir os registros, use Restaurar backup na tela de acesso do outro aparelho. Antes de substituir dados locais, confira a conta e a data da cópia.',
  'Em Acesso e biometria, configure a digital e a senha. Manter conectado por 12 horas depende do bloqueio de tela do Android; Bloquear e sair encerra a sessão.'
 ],example:'Exporte uma cópia antes de trocar de celular ou desinstalar o aplicativo. Guarde a senha vigente na data do backup.'},
 {id:'finish',art:'bell',title:'Pronto para usar',intro:'Você pode voltar a este guia sempre que tiver dúvidas, sem repetir o tutorial a cada acesso.',steps:[
  'Abra Configurações > Ajuda e dicas de uso > Rever tutorial para consultar qualquer capítulo.',
  'As sugestões de uso aparecem de forma discreta em telas relevantes. Cada dica aparece automaticamente uma vez, com intervalo mínimo de 48 horas entre elas.',
  'Se quiser trabalhar sem sugestões, desligue Dicas de uso em Ajuda e dicas de uso. Isso não desativa os lembretes de vencimento cadastrados.',
  'O foco do SST Campo é facilitar seus registros. Confira as informações e utilize os documentos e procedimentos adequados às atividades reais.'
 ],example:'Sugestões são opcionais; seus prazos continuam sendo acompanhados mesmo com as dicas desligadas.'}
];
const guideTips=[
 {id:'home-shortcuts',contexts:['home'],chapter:'home',title:'Atalhos da sua rotina',body:'A tela Início abre inspeções, DDS, entregas de EPI e desvios. Para lembretes, use Agenda.'},
 {id:'team-link',contexts:['team'],chapter:'team',title:'Tudo na ficha do colaborador',body:'Abra um colaborador para conferir suas entregas e prazos ou iniciar um novo registro vinculado.'},
 {id:'epi-direct',contexts:['epi'],chapter:'epi',title:'Entrega sem burocracia',body:'Você pode registrar vários EPIs na mesma ficha. Não precisa cadastrar estoque.'},
 {id:'epi-ca',contexts:['epi'],chapter:'epi',title:'CAs já utilizados',body:'Ao selecionar um EPI com histórico, aparecem sugestões de CA. Confira o número do equipamento atual.'},
 {id:'inspect-model',contexts:['inspection'],chapter:'inspection',title:'Checklist pronto para conferir',body:'Escolha o equipamento para carregar o modelo. Você pode ajustar os itens antes da inspeção.'},
 {id:'inspect-follow',contexts:['inspection','pending'],chapter:'pending',title:'Desvios não ficam esquecidos',body:'Inspeções finalizadas com não conformidade geram uma pendência vinculada para completar.'},
 {id:'dds-use',contexts:['dds'],chapter:'dds',title:'Do tema à ficha',body:'Abra um tema ilustrado e toque em Registrar DDS para aproveitar o conteúdo na ficha.'},
 {id:'dds-team',contexts:['dds','ddsform'],chapter:'dds',title:'Presença da equipe',body:'Em um registro de DDS, use Adicionar vários colaboradores e colha as assinaturas dos presentes.'},
 {id:'agenda-remind',contexts:['agenda'],chapter:'agenda',title:'Antecipe os vencimentos',body:'Configure os dias de aviso para cada lembrete, com a data conferida no documento.'},
 {id:'agenda-renew',contexts:['agenda'],chapter:'agenda',title:'Histórico dos prazos',body:'Abra um lembrete para consultar a situação, concluir ou renovar sem perder o registro anterior.'},
 {id:'pdf-history',contexts:['records','detail'],chapter:'pdf',title:'Encontre o PDF certo',body:'Na Central de registros, use a pesquisa e os filtros para encontrar o documento.'},
 {id:'pdf-preview',contexts:['detail'],chapter:'pdf',title:'Confira antes de enviar',body:'Visualizar PDF permite conferir o documento e depois salvar ou compartilhar a mesma prévia.'},
 {id:'draft-recovery',contexts:['home','records'],chapter:'evidence',title:'Retome de onde parou',body:'Se houver uma ficha em edição protegida, procure Continuar rascunho no Início.'},
 {id:'backup-local',contexts:['settings','home'],chapter:'backup',title:'Uma cópia fora do aparelho',body:'Exporte o backup em Configurações e guarde-o com segurança antes de trocar de celular.'},
 {id:'catalog-custom',contexts:['catalog'],chapter:'inspection',title:'Catálogo personalizável',body:'Abra um equipamento ou EPI no catálogo para utilizar a ficha ou personalizar sua imagem.'}
];
const GUIDE_DAY=86400000,GUIDE_GAP=2*GUIDE_DAY;
const guideMemory=new Map();
const guideKey=()=>uid?'sst.guide.v1.'+uid:'';
function guideState(){
 const key=guideKey();if(!key)return {intro:'',step:0,introAt:0,lastTipAt:0,seenTips:[]};
 let value=guideMemory.get(key);
 if(!value){try{value=JSON.parse(localStorage.getItem(key)||'null')}catch{}}
 const n=v=>Number.isFinite(v)&&v>=0?v:0;
 return {intro:['complete','skipped'].includes(value?.intro)?value.intro:'',step:Math.min(guideChapters.length-1,Math.floor(n(value?.step))),introAt:n(value?.introAt),lastTipAt:n(value?.lastTipAt),seenTips:Array.isArray(value?.seenTips)?value.seenTips.filter(v=>guideTips.some(t=>t.id===v)):[]}
}
function writeGuideState(state){
 const key=guideKey();if(!key)return;
 guideMemory.set(key,state);try{localStorage.setItem(key,JSON.stringify(state))}catch{}
}
function guidePending(){return !!(db&&uid&&!guideState().intro)}
function selectUsageTip(context,state,now=Date.now(),enabled=true){
 if(!enabled||!state.intro||now-state.introAt<GUIDE_DAY||state.lastTipAt&&now-state.lastTipAt<GUIDE_GAP)return null;
 return guideTips.find(t=>t.contexts.includes(context)&&!state.seenTips.includes(t.id))||null
}
let guideIndex=0,guideFirst=false,tipDelay,tipDismiss;
function startSessionHome(){
 resetNavigation();page('Início');
 if(guidePending())openGuide(true)
}
function openGuide(first=false,chapter=''){
 clearUsageTip();
 const d=$('#guide');if(!d||d.open)return;
 guideFirst=first;
 guideIndex=first?guideState().step:Math.max(0,guideChapters.findIndex(c=>c.id===chapter));
 paintGuide();
 d.oncancel=e=>{e.preventDefault();closeGuide(false)};
 d.showModal()
}
function paintGuide(){
 const d=$('#guide'),c=guideChapters[guideIndex],n=guideIndex+1;
 if(guideFirst)writeGuideState({...guideState(),step:guideIndex});
 d.innerHTML='<div class="guide-top"><div class="guide-heading">'+wordmark()+'<span><b>Guia do SST Campo</b><small>'+n+' de '+guideChapters.length+' capítulos</small></span></div><button type="button" class="close" data-guide="close" aria-label="'+(guideFirst?'Pular tutorial':'Fechar tutorial')+'">'+icon('x')+'</button></div>'+
 '<progress max="'+guideChapters.length+'" value="'+n+'" aria-label="Progresso do tutorial"></progress>'+
 '<label class="guide-jump">Ir para capítulo<select id="guideJump">'+options(guideChapters.map(x=>[x.id,x.title]),c.id)+'</select></label>'+
 '<div class="guide-scroll"><div class="guide-hero">'+art(c.art)+'<h2 id="guideTitle">'+html(c.title)+'</h2><p>'+html(c.intro)+'</p></div><ol class="guide-steps">'+c.steps.map(s=>'<li>'+html(s)+'</li>').join('')+'</ol><div class="guide-example"><b>Na prática</b><p>'+html(c.example)+'</p></div></div>'+
 '<footer class="guide-footer"><button type="button" class="light" data-guide="prev" '+(guideIndex===0?'disabled':'')+'>Voltar</button><button type="button" class="primary" data-guide="next">'+(n===guideChapters.length?'Concluir tutorial':'Próximo '+icon('forward'))+'</button></footer>'+
 '<button type="button" class="light guide-skip" data-guide="close">'+(guideFirst?'Pular tutorial':'Fechar tutorial')+'</button>';
 d.querySelectorAll('[data-guide]').forEach(b=>b.onclick=()=>{
  if(b.dataset.guide==='close')return closeGuide(false);
  if(b.dataset.guide==='next'&&guideIndex===guideChapters.length-1)return closeGuide(true);
  guideIndex=Math.min(guideChapters.length-1,Math.max(0,guideIndex+(b.dataset.guide==='next'?1:-1)));paintGuide()
 });
 $('#guideJump').onchange=e=>{guideIndex=Math.max(0,guideChapters.findIndex(c=>c.id===e.target.value));paintGuide()};
 d.querySelector('.guide-scroll').scrollTop=0;
 animateIn(d.querySelector('.guide-scroll'),12)
}
function closeGuide(completed=false){
 const d=$('#guide');if(!d?.open)return;
 const wasFirst=guideFirst;
 if(wasFirst)writeGuideState({...guideState(),intro:completed?'complete':'skipped',introAt:Date.now(),step:guideIndex});
 guideFirst=false;d.close();d.innerHTML='';
 if(wasFirst&&tab==='Início'&&db)alertOnce()
}
function tipContext(){
 if(draft)return ({EPI:'epi',INS:'inspection',DDS:'ddsform',AGE:'agenda',NC:'pending'})[draft.t]||'';
 if(view==='dds')return 'dds';
 if(view==='due')return 'agenda';
 if(view==='catalog')return 'catalog';
 if(view==='detail')return 'detail';
 if(view!=='page')return '';
 return ({'Início':'home','Equipe':'team','Agenda':'agenda','Registros':'records','Conta':'settings'})[tab]||''
}
function clearUsageTip(){
 clearTimeout(tipDelay);clearTimeout(tipDismiss);
 const el=$('#usageTip');if(el){el.hidden=true;el.innerHTML=''}
}
function scheduleUsageTip(){
 clearUsageTip();
 if(!db||!uid||!selectUsageTip(tipContext(),guideState(),Date.now(),db.prefs?.tips!==false))return;
 tipDelay=setTimeout(()=>showUsageTip(),6500)
}
function showUsageTip(now=Date.now()){
 if(!db||!uid||running||document.visibilityState==='hidden'||document.querySelector('dialog[open]')||document.activeElement?.matches?.('input,textarea,select,[contenteditable]'))return false;
 if(($('#banner')?.textContent||'').trim()||($('#toast')?.textContent||'').trim()||tipContext()==='home'&&alertsList().length)return false;
 const state=guideState(),tip=selectUsageTip(tipContext(),state,now,db.prefs?.tips!==false);
 const el=$('#usageTip');if(!tip||!el)return false;
 writeGuideState({...state,lastTipAt:now,seenTips:[...state.seenTips,tip.id]});
 el.innerHTML='<div class="tip-top">'+art('bell')+'<span><small>Dica de uso</small><b>'+html(tip.title)+'</b></span>'+button(icon('x')+'<span class="sr">Fechar dica</span>','hideUsageTip','','close')+'</div><p>'+html(tip.body)+'</p>'+button('Ver como funciona','guideChapter',tip.chapter,'tip-more light');
 el.hidden=false;animateIn(el);clearTimeout(tipDismiss);tipDismiss=setTimeout(clearUsageTip,14000);return true
}
document.addEventListener('input',clearUsageTip);
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden')clearUsageTip()});

async function resetPreferences(){
 if(!db||!uid||draft||tab!=='Conta')return;
 if(!await ask('Restaurar configurações iniciais?','O app voltará ao tema escuro e abrirá o tutorial. A obra padrão ficará em branco. Aparência, dicas, avanço da inspeção e avisos para novos registros voltarão ao padrão. Sua conta, registros, anexos, rascunhos, favoritos e estudos serão mantidos.','Restaurar','settings'))return;
 const prefs={...db.prefs};
 for(const k of ['theme','motion','blur','banner','tips','alertDays','ddsFont'])delete prefs[k];
 const next={...db,cfg:{...db.cfg,site:''},prefs};
 if(db.fieldStudy)next.fieldStudy={...db.fieldStudy,theme:'dark'};
 await persist(next);
 setInspectionAdvance(false);
 writeGuideState({intro:'',step:0,introAt:0,lastTipAt:0,seenTips:[]});
 applyPreferences();startSessionHome()
}
