'use strict';
const fieldGroups=['Fundamentos','Caldeiraria','Atividades críticas','Usinas e manutenção','Atuação do técnico'];
const fieldById=id=>fieldLessons.find(x=>x.id===id);
const fieldNorm=num=>fieldNorms.find(x=>x.num===Number(num));
const fieldDefault=()=>({favorites:[],completed:[],history:[],quiz:{},last:'',theme:db?.prefs?.theme==='light'?'light':'dark',positions:{},recent:[]});
function validFieldStudy(x){
 return !!x&&(!x.chapters||typeof x.chapters==='object'&&!Array.isArray(x.chapters)&&Object.entries(x.chapters).every(([id,i])=>fieldById(id)&&Number.isInteger(i)&&i>=0&&i<chapterNames.length))&&Array.isArray(x.favorites)&&Array.isArray(x.completed)&&[x.favorites,x.completed].every(a=>a.length<=200&&a.every(s=>typeof s==='string'&&s.length<=80))&&Array.isArray(x.history)&&x.history.length<=80&&x.history.every(h=>h&&typeof h.id==='string'&&h.id.length<=80&&typeof h.at==='string'&&Number.isFinite(Date.parse(h.at)))&&x.quiz&&typeof x.quiz==='object'&&!Array.isArray(x.quiz)&&Object.entries(x.quiz).length<=200&&Object.entries(x.quiz).every(([k,v])=>k.length<=80&&v&&Number.isSafeInteger(v.attempts)&&v.attempts>=1&&Number.isSafeInteger(v.correct)&&v.correct>=0&&v.correct<=v.attempts)&&typeof x.last==='string'&&x.last.length<=80&&['light','dark'].includes(x.theme)&&(!x.positions||typeof x.positions==='object'&&!Array.isArray(x.positions)&&Object.keys(x.positions).length<=200&&Object.entries(x.positions).every(([k,v])=>!!fieldById(k)&&Number.isFinite(v)&&v>=0&&v<=1000000))&&(!x.recent||Array.isArray(x.recent)&&x.recent.length<=19&&x.recent.every(id=>!!fieldById(id)))
}
// Reading location is also checkpointed synchronously on the device; it contains no employee data.
const fieldLocalKey=()=>String(uid||'local')+':field-navigation';
function fieldLocal(){try{return JSON.parse(localStorage.getItem(fieldLocalKey())||'{}')||{}}catch(e){return {}}}
function fieldStudy(){
 const base=validFieldStudy(db?.fieldStudy)?db.fieldStudy:fieldDefault(),local=fieldLocal();
 const merged={...base,positions:{...(base.positions||{}),...(local.positions||{})},chapters:local.chapters||base.chapters||{},recent:local.recent||base.recent||[]};
 return validFieldStudy(merged)?merged:base
}
function fieldLocalUpdate(next){try{localStorage.setItem(fieldLocalKey(),JSON.stringify({...fieldLocal(),...next}))}catch(e){}}
function fieldRememberConsult(id){if(!fieldById(id))return;fieldLocalUpdate({recent:[id,...(fieldStudy().recent||[]).filter(x=>x!==id)].slice(0,19)})}
function fieldRememberPosition(){if(fieldView==='lessons'&&fieldById(fieldLessonId)&&$('#fieldBody'))fieldLocalUpdate({chapters:{...fieldStudy().chapters,[fieldLessonId]:chapter},positions:{...fieldStudy().positions,[fieldLessonId]:Math.max(0,Math.round($('#fieldBody').scrollTop))}})}
async function fieldSave(changes){const next={...fieldStudy(),...changes};if(!validFieldStudy(next))throw Error('Não foi possível atualizar o estudo.');await persist({...db,fieldStudy:next})}
const fieldAliases={
 grinder:['troca de disco','trocar disco','disco de corte','disco de desbaste','esmeril','lixamento','esmerilhadeira','lixadeira'],
 weld:['solda','soldagem','soldar','solda eletrica','soldagem industrial','maquina de solda','eletrodo','mig','mag','tig'],
 height:['trabalho em altura','solda em altura','soldagem em altura','altura','cinto de seguranca','cinturao','linha de vida','talabarte','ancoragem','trava quedas'],
 torch:['corte com macarico','oxicorte','macarico','cilindros','acetileno'],
 lifting:['movimentacao de carga','içamento','icamento','talha','guindaste','ponte rolante','carga suspensa','cinta de icamento'],
 confined:['espaco confinado','entrada em tanque','tanque','silo','pet'],
 machines:['ferramentas eletricas','furadeira','parafusadeira','extensao','maquina eletrica','troca de ferramenta'],
 loto:['bloqueio de energia','bloqueio','loto','desenergizacao','isolamento de energia'],
 scaffold:['andaime','plataforma','escada','guarda corpo'],
 fire:['incendio','extintor','trabalho a quente','fagulhas','rota de fuga'],
 pressure:['caldeira','vapor','tubulacao de vapor','vaso de pressao'],
 ppe:['epi','epc','equipamento de protecao','ca','oculos','luva','capacete'],
 mill:['usina','caldeiraria','montagem industrial','bagaço'],
 health:['ruido','calor','ergonomia','vibracao','fumos','poeira'],
 apr:['apr','analise de risco','analise preliminar'],
 permit:['permissao de trabalho','pt','pet'],
 approach:['orientar colaborador','abordagem','comunicar','dialogo'],
 posture:['tst','tecnico de seguranca','responsabilidade']
};
const fieldWords=q=>normalized(q).replace(/[^a-z0-9]+/g,' ').trim().split(/\s+/).filter(w=>w&&!['de','do','da','das','dos','em','no','na','e','a','o','para','com','um','uma','como'].includes(w));
function fieldSearch(q){
 const clean=normalized(q).replace(/[^a-z0-9]+/g,' ').trim(),words=fieldWords(q);
 if(!clean)return fieldLessons;
 const nr=clean.match(/^nr ?0?(\d+)$/);if(nr)return fieldLessons.filter(l=>l.nrs.includes(Number(nr[1])));
 // Match whole tokens; explicit aliases win over generic keyword matches. Compound
 // activities keep more than one relevant result, starting with the task itself.
 const matches=[];
 for(const l of fieldLessons){
  const title=fieldWords(l.title),keys=fieldWords(l.keywords+' '+l.group+' '+l.nrs.map(n=>'NR'+n+' NR '+String(n).padStart(2,'0')).join(' ')),aliases=(fieldAliases[l.id]||[]).map(a=>normalized(a).replace(/[^a-z0-9]+/g,' '));
  const has=(phrase)=>(' '+clean+' ').includes(' '+phrase+' ');
  let score=0;
  for(const a of aliases)if(has(a))score+=a===clean?100:15+fieldWords(a).length*8;
  const all=words.filter(w=>title.includes(w)||keys.includes(w)||aliases.some(a=>fieldWords(a).includes(w)));
  score+=all.length*3+words.filter(w=>title.includes(w)).length*4;
  if(words.length&&all.length===words.length)score+=12;
  // The operation itself comes first for compound phrases, e.g. solda em altura.
  if(clean.startsWith('solda')&&l.id==='weld')score+=125;
  if(clean.includes('disco')&&l.id==='grinder')score+=125;
  if(typeof dayCases!=='undefined'&&words.length&&dayCases.some(x=>x.ids[0]===l.id&&words.every(w=>fieldWords(x.title).includes(w))))score+=30;
  if(score)matches.push({l,score})
 }
 return matches.sort((a,b)=>b.score-a.score).map(x=>x.l)
}
function fieldContext(value){
 const v=normalized(value||'');if(fieldById(value))return value;
 const patterns=[[/lixadeira|esmerilhadeira|desbaste|disco|corte abrasivo/,'grinder'],[/solda|eletrodo|fumos/,'weld'],[/oxicorte|macarico|cilindro|regulador/,'torch'],[/andaime|escada|plataforma/,'scaffold'],[/cinturao|talabarte|altura|ancoragem|trava.quedas/,'height'],[/talha|guindaste|icamento|manilha|empilhadeira|cinta|carga/,'lifting'],[/confinado|tanque|silo|pet /,'confined'],[/bloqueio|energia|eletricidade/,'loto'],[/extintor|incendio|emergencia/,'fire'],[/caldeira[s]? |vapor|pressao|vaso/,'pressure'],[/usina|caldeiraria|bagaço|etanol/,'mill'],[/saude|ergonomia|ruido|calor|vibracao/,'health'],[/epi|protecao individual|luva|oculos|respirador|capacete|protetor/,'ppe'],[/furadeira|extensao|maquina|ferramenta|compressor|serra/,'machines'],[/apr|analise de risco/,'apr'],[/permissao/,'permit']];
 return patterns.find(([re])=>re.test(v))?.[1]||'risk'
}
function fieldDDSContext(t){
 const groups={cal:'mill',height:'height',hot:'weld',tools:'grinder',lift:'lifting',ppe:'ppe',usina:'mill',behavior:'approach',confined:'confined',electric:'loto',emergency:'fire',health:'health',campaign:'health'};
 const text=t?.title||'',found=fieldContext(text);return found!=='risk'?found:groups[t?.group]||'risk'
}
const fieldVisualCases=[
 {id:'v-levels',lesson:'height',title:'Solda acima de outra equipe',scene:'levels',prompt:'A passagem inferior está em uso. O soldador diz que terminará em dois minutos. O que fazer?',choices:['Avisar os pedestres e aguardar o fim da solda','Pedir pausa e coordenar proteção e isolamento dos níveis expostos','Verificar apenas a conexão do cinturão'],answer:1,feedback:'O tempo curto não elimina a trajetória das partículas. A proteção contra queda do soldador não protege a equipe inferior. Reavaliem a interferência antes da retomada.'},
 {id:'v-belt',lesson:'machines',title:'Transportador parado',scene:'belt',prompt:'A correia parou pelo comando. Ainda há material retido. Qual é a prioridade antes de intervir?',choices:['Confirmar com a equipe autorizada o controle de todas as energias e do material retido','Conferir somente o comando de parada','Pedir que um colega vigie o painel'],answer:0,feedback:'A correia pode ter tensão armazenada e o material pode se deslocar por gravidade. Vigiar o painel não substitui isolamento, controle e verificação conforme o procedimento.'},
 {id:'v-branch',lesson:'pressure',title:'Derivação de tubulação',scene:'branch',prompt:'A equipe aponta o isolamento A. O destino da derivação B é desconhecido. Como tratar a dúvida?',choices:['Aceitar a identificação de A como suficiente','Confiar apenas na indicação local de pressão','Suspender a intervenção até a operação identificar e verificar todas as fontes'],answer:2,feedback:'A derivação pode permitir alimentação por outro trecho. A posição de um único dispositivo ou uma leitura isolada não demonstra a condição segura de toda a linha.'},

 {id:'v-grinder',lesson:'grinder',title:'Proteção retirada',scene:'grinder',prompt:'Observe a ferramenta do esquema. Qual condição precisa ser tratada?',choices:['Disco exposto sem a proteção prevista','Compatibilidade da rotação, que não está indicada na figura','Estado da isolação do cabo, que exigiria inspeção'],answer:0,feedback:'A guarda não está presente. A ferramenta não deve ser usada nessa condição; solicite correção e confira o fabricante.'},
 {id:'v-height',lesson:'height',title:'Exposição na borda',scene:'height',prompt:'Na cena esquemática, qual ponto exige intervenção?',choices:['Capacidade da estrutura, que precisaria de documentação','A abertura no guarda-corpo junto ao trabalhador','A distância livre de queda, que não está demonstrada'],answer:1,feedback:'A abertura deixa a borda exposta. Priorize impedir a exposição e encaminhar uma proteção avaliada.'},
 {id:'v-lifting',lesson:'lifting',title:'Carga suspensa',scene:'lifting',prompt:'Qual é a irregularidade mais urgente na cena?',choices:['Capacidade dos acessórios, não indicada no desenho','Distribuição de peso, não confirmada pela figura','Pessoa na zona abaixo da carga suspensa'],answer:2,feedback:'A área abaixo e ao redor da carga deve ser segregada conforme planejamento; a pessoa não deve permanecer ali.'},
 {id:'v-fire',lesson:'fire',title:'Saída obstruída',scene:'fire',prompt:'O que impede uma evacuação rápida neste esquema?',choices:['Material colocado diante da saída','Sentido de abertura da porta, não indicado','Distância até outra saída, não informada'],answer:0,feedback:'A obstrução precisa ser removida e a rota mantida livre, conforme o plano e regras aplicáveis.'},
 {id:'v-loto',lesson:'loto',title:'Energia não isolada',scene:'loto',prompt:'O painel mostra parada, mas a alimentação continua conectada. O que falta confirmar?',choices:['Somente observar se o motor parou','Isolamento e controle das fontes de energia pelo procedimento','Reforçar apenas a indicação de parada no painel'],answer:1,feedback:'A parada via comando não prova condição de energia segura. Solicite o controle e a verificação por pessoal autorizado.'},
 {id:'v-confined',lesson:'confined',title:'Acesso ao tanque',scene:'confined',prompt:'Neste desenho, há uma pessoa entrando e ninguém do lado externo. Qual controle está visivelmente ausente?',choices:['Resultado da avaliação atmosférica, não mostrado','Capacidade do sistema de resgate, não indicada','Vigia no acesso'],answer:2,feedback:'A ausência de vigia impede a entrada conforme NR-33; também é necessário verificar PET, monitoramento, equipe e demais controles.'},
 {id:'v-torch',lesson:'torch',title:'Cilindro sem fixação',scene:'torch',prompt:'O que deve ser encaminhado antes do uso?',choices:['O cilindro não está fixado','Compatibilidade do regulador, não demonstrada','Validade da inspeção, que depende de identificação'],answer:0,feedback:'A fixação e as condições dos cilindros devem seguir procedimento e fabricante. Não usar conjunto em condição insegura.'},
 {id:'v-weld',lesson:'weld',title:'Arco e pedestre',scene:'weld',prompt:'O arco está visível para uma pessoa próxima. Qual proteção coletiva falta avaliar?',choices:['Somente delimitar a passagem com placa','Anteparo/cortina apropriado para segregar a radiação','Orientar somente o soldador sobre a máscara'],answer:1,feedback:'Uma cortina adequada, além de outras medidas, protege terceiros da radiação; não é suficiente orientar que desviem o olhar.'}
];
const fieldQuizItems=[...fieldLessons.map(l=>({id:'q-'+l.id,lesson:l.id,title:l.title,prompt:l.scenario,choices:l.choices,answer:l.answer,feedback:l.feedback})),...fieldVisualCases];
const fieldQuizById=id=>fieldQuizItems.find(q=>q.id===id);
// Simple original diagram scenes, not engineering drawings. Label actual depicted conditions.
function fieldScene(scene,safe=false){
 const line=(x1,y1,x2,y2,stroke='#57718b',width=5)=>'<line x1="'+x1+'" y1="'+y1+'" x2="'+x2+'" y2="'+y2+'" stroke="'+stroke+'" stroke-width="'+width+'" stroke-linecap="round"/>';
 const rect=(x,y,w,h,fill='#b9cde0',rx=5)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+rx+'" fill="'+fill+'" stroke="#5d7890" stroke-width="1.6"/>';
 const circle=(x,y,r,fill='#567d9f')=>'<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+fill+'" stroke="#385773" stroke-width="1.5"/>';
 const label=(x,y,t)=>'<text x="'+x+'" y="'+y+'" text-anchor="middle" font-size="11" font-weight="600" fill="#263f56">'+html(t)+'</text>';
 const person=(x,y)=>circle(x,y-37,9,'#f0c3a0')+line(x,y-26,x,y-5,'#2769a3',12)+line(x,y-18,x-13,y-6,'#2769a3',5)+line(x,y-18,x+12,y-4,'#2769a3',5)+line(x,y-4,x-8,y+17,'#385773',6)+line(x,y-4,x+8,y+17,'#385773',6);
 let draw='';
 if(scene==='grinder')draw=rect(31,131,277,15)+rect(110,84,93,32,'#2c79b8',9)+circle(218,100,34,'#a2aaba')+circle(218,100,7,'#465f76')+line(110,100,58,103)+label(219,57,'Disco exposto')+label(100,165,'Bancada');
 else if(scene==='height')draw=rect(20,110,300,13)+line(25,110,25,62)+line(25,62,142,62)+line(142,62,142,110)+line(240,62,240,110)+line(240,62,315,62)+line(315,62,315,110)+person(192,94)+line(42,124,42,182)+line(297,124,297,182)+label(190,48,'Abertura')+label(171,177,'Nível inferior');
 else if(scene==='lifting')draw=line(40,25,300,25)+line(170,25,170,60)+line(170,60,108,82)+line(170,60,232,82)+rect(97,82,146,29,'#6a8da8')+person(170,151)+label(170,74,'Carga')+line(25,179,315,179);
 else if(scene==='fire')draw=rect(118,28,104,128,'#d8e6ec')+rect(129,37,82,119,'#6c96b1')+rect(101,14,138,20,'#d0f1df')+label(170,28,'SAÍDA')+rect(105,127,130,43,'#c4a66e')+line(23,175,317,175)+label(170,154,'Material');
 else if(scene==='loto')draw=rect(31,49,89,82,'#b8d1e4')+rect(43,64,65,24,'#e9f3f6')+label(76,80,'PARADA')+circle(76,110,12,'#d56c65')+line(120,91,209,91,'#d19f39',5)+rect(210,57,98,71,'#8fb3ce')+circle(260,93,19,'#d9e4ea')+label(169,81,'Alimentação')+label(260,150,'Máquina');
 else if(scene==='confined')draw=rect(80,42,191,126,'#c6d7e5',16)+rect(119,42,70,17,'#496982')+line(131,25,131,100)+line(178,25,178,100)+[44,59,74,89].map(y=>line(131,y,178,y)).join('')+person(155,80)+line(20,179,318,179)+label(276,30,'Acesso')+label(250,155,'Tanque');
 else if(scene==='torch')draw=rect(132,46,59,103,'#83a9c6',24)+rect(151,29,21,22,'#7a95a9')+rect(146,17,31,15,'#8ca5b9')+label(170,166,'Cilindro')+line(30,180,310,180)+line(140,64,181,64,'#edf3f7',2);
 else if(scene==='weld')draw=rect(27,123,158,20)+person(91,91)+person(256,110)+line(102,83,137,115,'#4b6579',3)+circle(139,117,8,'#ffc259')+[[-16,-13],[15,-13],[21,1],[0,-21]].map(([dx,dy])=>line(139,117,139+dx,117+dy,'#e49a38',2)).join('')+label(145,158,'Arco')+label(256,158,'Passagem');
 else if(scene==='levels')draw=rect(12,70,126,10)+rect(168,70,160,10)+rect(12,169,316,8)+circle(150,62,7,'#ff9a27')+line(150,62,179,130,'#eb8520',3)+line(151,62,128,148,'#eb8520',3)+person(191,150)+label(150,27,'Solda sobre abertura')+label(251,101,'Piso inferior');
 else if(scene==='belt')draw=rect(27,95,284,35,'#8598aa',17)+circle(48,112,13)+circle(289,112,13)+rect(57,59,61,34,'#e3a15c')+line(134,73,191,73)+line(191,73,181,65)+line(191,73,181,81)+rect(241,130,13,37)+label(87,43,'Material retido')+label(235,184,'Ponto de intervenção');
 else if(scene==='branch')draw=rect(18,89,304,22)+rect(191,31,22,61)+rect(78,79,13,42,'#e69b4c')+rect(248,79,10,42,'#e69b4c')+label(84,66,'Isolamento A')+label(202,21,'Derivação B')+label(251,147,'Manutenção');
 else if(scene==='traffic')draw=rect(30,100,280,66,'#aebed0')+line(35,133,305,133,'#f8fbff',3)+rect(65,112,83,40,'#d8a44c')+circle(82,155,9,'#476278')+circle(132,155,9,'#476278')+person(183,137)+label(107,91,'Veículo')+label(183,174,'Pedestre');
 else if(scene==='machine')draw=rect(39,78,194,80,'#9eb4c8')+circle(116,111,31,'#688ca8')+circle(166,111,22,'#5b7b97')+person(267,124)+line(250,105,216,108,'#2769a3',5)+label(136,62,'Partes móveis expostas');
 else if(scene==='pressure')draw=rect(28,76,285,40,'#829cb3')+rect(164,67,12,58,'#536d84')+line(174,75,204,36,'#cbdce8',8)+line(176,80,227,46,'#cbdce8',5)+person(246,129)+label(198,25,'Vazamento suspeito');
 else if(scene==='ppe')draw=rect(18,42,146,113,'#f7fbff')+rect(176,42,146,113,'#f7fbff')+rect(49,61,86,31,'#9ac7e5')+rect(207,61,86,31,'#9ac7e5')+label(91,112,'Modelo A')+label(249,112,'Modelo B')+label(91,136,'CA do modelo A')+label(249,136,'CA copiado de A');
 else if(scene==='apr')draw=rect(25,31,122,136,'#f8fbff')+label(86,48,'Análise anterior')+line(42,66,130,66,'#7b96ad',3)+line(42,82,130,82,'#7b96ad',3)+line(42,98,130,98,'#7b96ad',3)+line(162,97,197,97,'#dc815b',4)+line(213,140,320,140)+line(217,140,217,72)+person(265,123)+label(265,57,'Nova condição');
 else return '';
 if(safe){
  const green='#267d65',bar=(x1,y1,x2,y2)=>line(x1,y1,x2,y2,green,7);
  // These paired scenes isolate one control only, not the full set of required conditions.
  if(scene==='levels')draw=rect(12,70,126,10)+rect(168,70,160,10)+rect(12,169,316,8)+bar(45,144,290,144)+label(167,47,'Atividade pausada')+label(167,117,'Sem circulação inferior');
  else if(scene==='belt')draw=rect(27,95,284,35,'#8598aa',17)+circle(48,112,13)+circle(289,112,13)+label(170,48,'Verificar energias e material')+bar(25,151,311,151)+label(169,178,'Área segregada');
  else if(scene==='branch')draw=rect(18,89,304,22)+rect(191,31,22,61)+label(165,18,'Confirmar todas as fontes')+bar(30,139,310,139)+label(170,171,'Intervenção suspensa');
  else if(scene==='grinder')draw=rect(31,131,277,15)+rect(110,84,93,32,'#2c79b8',9)+circle(218,100,34,'#a2aaba')+circle(218,100,7,'#465f76')+'<path d="M 184 100 A 34 34 0 0 1 252 100" fill="none" stroke="#267d65" stroke-width="12" stroke-linecap="round"/>'+line(110,100,58,103)+label(218,50,'Proteção prevista')+label(100,165,'Bancada');
  else if(scene==='height')draw=rect(20,110,300,13)+person(192,94)+bar(25,110,25,62)+bar(25,62,315,62)+bar(142,62,142,110)+bar(240,62,240,110)+bar(315,62,315,110)+bar(25,85,315,85)+line(42,124,42,182)+line(297,124,297,182)+label(170,45,'Barreira contínua');
  else if(scene==='lifting')draw=line(40,25,300,25)+line(170,25,170,60)+line(170,60,108,82)+line(170,60,232,82)+rect(97,82,146,29,'#6a8da8')+bar(246,120,246,175)+person(292,151)+label(170,74,'Carga')+label(170,152,'Zona isolada')+line(25,179,315,179);
  else if(scene==='fire')draw=rect(118,28,104,128,'#d8e6ec')+rect(129,37,82,119,'#6c96b1')+rect(101,14,138,20,'#d0f1df')+label(170,28,'SAÍDA')+line(23,175,317,175)+label(170,170,'Rota livre');
  else if(scene==='loto')draw=rect(31,49,89,82,'#b8d1e4')+rect(43,64,65,24,'#e9f3f6')+label(76,80,'ISOLAR')+rect(61,101,30,24,green)+line(68,100,68,91,green)+line(84,100,84,91,green)+line(68,91,84,91,green)+line(120,91,149,91,'#d19f39',5)+line(188,91,209,91,'#d19f39',5)+rect(210,57,98,71,'#8fb3ce')+circle(260,93,19,'#d9e4ea')+label(169,145,'Verificação por autorizado');
  else if(scene==='confined')draw=rect(80,42,191,126,'#c6d7e5',16)+rect(119,42,70,17,'#496982')+line(131,25,131,100)+line(178,25,178,100)+[44,59,74,89].map(y=>line(131,y,178,y)).join('')+person(155,100)+person(295,112)+label(289,146,'Vigia')+label(170,180,'Acesso controlado');
  else if(scene==='torch')draw=rect(132,46,59,103,'#83a9c6',24)+rect(151,29,21,22,'#7a95a9')+rect(146,17,31,15,'#8ca5b9')+bar(115,44,115,151)+bar(115,90,191,90)+label(170,166,'Fixação prevista')+line(30,180,310,180);
  else if(scene==='weld')draw=rect(27,123,158,20)+person(91,91)+person(276,110)+line(102,83,137,115,'#4b6579',3)+circle(139,117,8,'#ffc259')+rect(184,49,38,109,'#267d65')+label(205,37,'Anteparo')+label(276,158,'Passagem');
  else if(scene==='traffic')draw=rect(30,100,280,66,'#aebed0')+line(35,133,305,133,'#f8fbff',3)+rect(65,112,83,40,'#d8a44c')+circle(82,155,9,'#476278')+circle(132,155,9,'#476278')+person(255,56)+bar(25,82,315,82)+label(210,21,'Percurso segregado');
  else if(scene==='machine')draw=rect(39,78,194,80,'#9eb4c8')+circle(116,111,31,'#688ca8')+circle(166,111,22,'#5b7b97')+rect(80,73,120,80,'#267d65')+person(267,124)+label(136,62,'Proteção prevista');
  else if(scene==='pressure')draw=rect(28,76,285,40,'#829cb3')+rect(164,67,12,58,'#536d84')+line(174,75,204,36,'#cbdce8',8)+line(176,80,227,46,'#cbdce8',5)+bar(20,140,320,140)+label(170,165,'Área isolada · comunicar operação');
  else if(scene==='ppe')draw=rect(100,42,140,113,'#f7fbff')+rect(118,61,104,31,'#9ac7e5')+label(170,112,'Modelo conferido')+label(170,136,'CA correspondente');
  else if(scene==='apr')draw=rect(65,25,210,150,'#f7fbff')+label(170,46,'Análise revisada')+[72,99,126].map(y=>line(100,y,230,y,'#7b96ad',3)+circle(86,y,6,green)).join('')+label(170,155,'Condições atuais');
 }
 return '<figure class="field-scene"><svg role="img" aria-label="Cena esquemática de '+html(scene)+'" viewBox="0 0 340 195" xmlns="http://www.w3.org/2000/svg"><rect width="340" height="195" rx="14" fill="#edf5fd"/>'+draw+'</svg><figcaption>Esquema educativo, sem escala. Não é especificação nem inspeção de equipamento real.</figcaption></figure>'
}
let fieldView='quick',fieldLessonId='',fieldQuery='',fieldQuizId='',fieldResponse=null,fieldStack=[],fieldResume=false,fieldRoot=false;
const fieldD=()=>$('#fieldGuide');
function fieldHeader(){
 const label=fieldView==='norms'?(fieldLessonId?'NR-'+String(fieldLessonId).padStart(2,'0'):'Normas'):fieldView==='day'?'Meu dia':'Guia de Campo';
 return '<header class="field-head norm-head">'+button(icon('back')+' Voltar','fgBack','','norm-back')+'<div><h1>'+html(label)+'</h1></div>'+button(icon('theme')+'<span class="sr">Alternar tema</span>','fgTheme','','icon-control')+button(icon('x')+'<span class="sr">Fechar guia</span>','fgClose','','icon-control')+'</header>'
}
function fieldBottomNav(){
 return fieldRoot?'<nav class="field-bottom-nav" aria-label="Navegação principal">'+[['Início','Início'],['Registros','Registros'],['Agenda','Agenda'],['book','Guia']].map(([i,t])=>button(icon(i)+t,'fgRootNav',t,t==='Guia'?'active':'')).join('')+'</nav>':''
}
function fieldSnapshot(){return {chapter,choices:Array.from(fieldD()?.querySelectorAll?.('[name=planActivity]:checked')||[],el=>el.value),expanded:Array.from($('#fieldBody')?.querySelectorAll?.('details')||[],el=>el.open),day:planDate,picking:planPicking,view:fieldView,id:fieldLessonId,query:fieldQuery,quiz:fieldQuizId,response:fieldResponse,y:$('#fieldBody')?.scrollTop||0}}
function fieldPush(){fieldRememberPosition();fieldStack.push(fieldSnapshot())}
function fieldBack(){
 fieldRememberPosition();
 if(!fieldStack.length){if(fieldView==='quick'&&fieldQuery&&fieldLessonId){fieldLessonId='';fieldQuery='';return paintFieldGuide()}return closeFieldGuide()}
 const prev=fieldStack.pop();chapter=prev.chapter;planDate=prev.day;planPicking=prev.picking;fieldView=prev.view;fieldLessonId=prev.id;fieldQuery=prev.query;fieldQuizId=prev.quiz;fieldResponse=prev.response;paintFieldGuide();fieldD().querySelectorAll?.('[name=planActivity]').forEach(el=>el.checked=prev.choices.includes(el.value));$('#fieldBody').querySelectorAll?.('details').forEach((el,i)=>el.open=!!prev.expanded[i]);$('#fieldBody').scrollTop=prev.y
}
function fieldNav(){
 return '<nav class="field-nav" aria-label="Seções do Guia">'+[['quick','Consultar'],['day','Planejar'],['lessons','Estudar'],['norms','Normas']].map(([k,t])=>button(t,k==='day'?'fgDay':'fgTab',k==='day'?today():k,(fieldView===k||k==='lessons'&&['quiz','study'].includes(fieldView))?'selected':'')).join('')+'</nav>'
}
function fieldLearningNav(){
 return '<div class="field-extra-nav">'+button('Aulas','fgTab','lessons',fieldView==='lessons'?'primary':'')+button('Simulações','fgTab','quiz',fieldView==='quiz'?'primary':'')+button('Meu estudo','fgTab','study',fieldView==='study'?'primary':'')+'</div>'
}
function fieldList(items){
 if(!items.length)return empty('Nenhum assunto encontrado. Tente buscar um equipamento ou atividade.');
 return items.map(l=>button(ddsPicture(l.artCode,'field-thumb')+'<span><small>'+html(l.group)+'</small><b>'+html(l.title)+'</b><small>'+l.nrs.map(n=>'NR-'+String(n).padStart(2,'0')).join(' · ')+'</small></span>'+icon('arrow'),'fgQuick',l.id,'row field-list-row')).join('')
}
const fieldBullets=a=>'<ul class="field-bullets">'+a.map(v=>'<li>'+html(v)+'</li>').join('')+'</ul>';
const fieldBlock=(heading,body,cls='')=>'<section class="field-panel '+cls+'"><h2>'+html(heading)+'</h2>'+body+'</section>';
const fieldText=s=>'<p>'+html(s)+'</p>';
function fieldRefs(l){
 return '<div class="field-chips">'+l.nrs.map(n=>button('NR-'+String(n).padStart(2,'0'),'fgNorm',n,'light')).join('')+'</div>'
}
function fieldTopicTop(l){
 const saved=fieldStudy().favorites.includes(l.id);
 return '<section class="field-hero"><div class="field-hero-copy"><em>'+html(l.group)+'</em><h2>'+html(l.title)+'</h2>'+button((saved?'★ Salvo':'☆ Favoritar'),'fgFavorite',l.id,'light')+'</div>'+(l.id==='grinder'?productArt('equipment','Esmerilhadeira'):ddsPicture(l.artCode,'field-hero-art'))+'</section>'
}
const fieldPrimary=['height','weld','grinder','lifting','torch','confined','loto','scaffold','machines','fire','mill','pressure'];
const fieldCardName={height:'Trabalho em altura',weld:'Soldagem',grinder:'Corte e lixamento',lifting:'Içamento de cargas',torch:'Maçarico e oxicorte',confined:'Espaços confinados',loto:'Bloqueio de energias',scaffold:'Andaimes e plataformas',machines:'Máquinas e ferramentas',fire:'Prevenção de incêndios',mill:'Rotina na usina',pressure:'Vapor e pressão'};
function fieldQuickHome(){
 const s=fieldStudy();
 const recent=(s.recent||[]).filter(fieldById),featured=recent.length?fieldById(recent[0]):null;
 const section=(name,ids)=>ids.length?(name?'<h2>'+name+'</h2>':'')+'<div class="field-shortcuts">'+ids.map(id=>{const l=fieldById(id);return l?button(ddsPicture(l.artCode,'field-mini')+'<span>'+html(fieldCardName[id]||l.title)+'</span>'+icon('arrow'),'fgQuick',id,'field-shortcut'):''}).join('')+'</div>':'';
 const featuredCard=featured?button(icon('book')+'<div><small>'+html(recent.length?'Última consulta':featured.group)+'</small><b>'+html(featured.title)+'</b><small>Consultar ficha '+icon('arrow')+'</small></div>','fgQuick',featured.id,'field-feature'):'';
 return featuredCard+'<details class="library-list" '+(!featured?'open':'')+'><summary>'+icon('search')+' Por atividade</summary>'+section('',fieldPrimary)+'</details>'+'<details class="library-list"><summary>'+icon('check')+' Favoritos</summary>'+(section('Fichas salvas',s.favorites)||empty('Nenhuma ficha salva.'))+'</details>'+
 '<details class="field-panel"><summary>Outras atividades e fundamentos</summary>'+fieldList(fieldLessons.filter(l=>!fieldPrimary.includes(l.id)))+'</details>'+
 button(icon('book')+'<span><b>Glossário industrial ilustrado</b><small>Equipamentos e termos de campo</small></span>'+icon('arrow'),'fgGlossary','','row field-list-row')
}
const fieldGlossaryTerms=[
 ['grinder','Esmerilhadeira / lixadeira','Ferramenta portátil usada para corte ou desbaste de materiais. Disco e máquina devem ser compatíveis.'],
 ['weld','Tocha / porta-eletrodo','Componente utilizado para conduzir o arco ou o processo de soldagem, conforme o equipamento.'],
 ['torch','Maçarico','Ferramenta para aplicação de chama; no oxicorte, integra um conjunto de gases e acessórios.'],
 ['lifting','Talha, cinta e manilha','Talha movimenta uma carga; cintas e manilhas são acessórios de ligação ou içamento, conforme sua identificação.'],
 ['height','Cinturão, talabarte e ancoragem','Componentes de um sistema de proteção contra quedas; a seleção e compatibilidade dependem da avaliação do sistema.'],
 ['scaffold','Guarda-corpo e rodapé','Elementos de proteção coletiva em plataformas; consulte o projeto e procedimento aplicáveis.'],
 ['loto','LOTO','Bloqueio e etiquetagem de fontes de energia perigosas, conforme procedimento da empresa.'],
 ['confined','PET','Permissão de Entrada e Trabalho para espaços confinados; o guia explica o conceito, não emite a autorização.'],
 ['pressure','Caldeira e vaso de pressão','Equipamentos relacionados a vapor ou fluidos sob pressão; o enquadramento depende das características e da norma.'],
 ['ppe','CA, EPI e EPC','Certificado de Aprovação, equipamento de proteção individual e equipamento de proteção coletiva.'],
 ['apr','APR / AR','Análise preliminar de riscos / análise de risco: identificação e avaliação da atividade para definir controles.'],
 ['permit','PT','Permissão de Trabalho: documento de controle e autorização nas hipóteses aplicáveis; não é uma autorização emitida pelo SST Campo.']
];
function fieldGlossary(){
 return '<input id="glossarySearch" type="search" placeholder="Buscar termo ou equipamento" aria-label="Buscar no glossário"><div id="glossaryResults">'+glossaryRows('')+'</div>'
}
function glossaryRows(query){
 const q=normalized(query);
 return fieldGlossaryTerms.filter(([id,t,d])=>normalized(t+' '+d).includes(q)).map(([id,t,d])=>{const l=fieldById(id);return '<section class="field-panel glossary-row">'+ddsPicture(l.artCode,'field-thumb')+'<div><h2>'+html(t)+'</h2>'+fieldText(d)+button('Consultar atividade '+icon('arrow'),'fgQuick',id,'light')+'</div></section>'}).join('')||empty('Nenhum termo encontrado.')
}
const fieldFold=(title,body,open=false)=>'<details class="field-panel field-fold" '+(open?'open':'')+'><summary>'+html(title)+'</summary><div>'+body+'</div></details>';
function fieldQuick(l){
 return fieldTopicTop(l)+fieldBlock('Sinais de alerta · Quando interromper a exposição',fieldText(l.stop),'field-critical')+
 fieldFold('O que observar antes da atividade',fieldBullets(l.inspection),true)+
 fieldFold('O que observar durante a execução',fieldBullets(l.prevention)+fieldText(l.orient))+
 fieldFold('Após a tarefa',fieldText('Confira com a equipe o destino de ferramentas e resíduos, a recomposição das proteções aplicáveis e quem recebeu as pendências. Não presuma a liberação da área.'))+situationList(l)+fieldFold('Principais perigos e riscos',fieldBullets(l.risks))+
 
 fieldFold('EPIs e EPCs aplicáveis',fieldText(l.ppe))+
 fieldFold('Condição adequada e condição a corrigir','<div class="field-compare"><div class="field-panel field-good"><h2>'+icon('check')+' Condição adequada</h2>'+(fieldScene(l.visual,true)||ddsPicture(l.artCode,'field-compare-art'))+fieldText(l.correct)+'</div><div class="field-panel field-critical"><h2>'+icon('NC')+' Condição a corrigir</h2>'+(fieldScene(l.visual)||art('NC'))+fieldText(l.incorrect)+'</div></div><small>Ilustrações conceituais; confira o equipamento real e o procedimento.</small>')+
 fieldFold('Como abordar e orientar o trabalhador',fieldText(l.orient))+
 fieldFold('Minha responsabilidade como TST',fieldText(l.limit))+
 fieldFold('Normas relacionadas',fieldRefs(l))+
 (!draft?button('Registrar desvio observado','fgReport',l.id,'wide light'):'')+button('Estudar o assunto completo '+icon('forward'),'fgLesson',l.id,'primary wide')
}
let chapter=0;
const chapterNames=['Atividade','Riscos e prevenção','Inspeção visual','Proteção e intervenção','Orientação e limites','Exemplo e normas'];
function chapterContent(l){
 const done=fieldStudy().completed.includes(l.id);
 return [()=>fieldBlock('Entenda a atividade',fieldText(l.intro))+lookCloser(l)+
 (l.id==='height'?ddsPendulum()+ddsClearance():''),
 ()=>fieldBlock('Perigos e consequências',fieldBullets(l.risks)+fieldText(l.consequences))+
 fieldBlock('Como prevenir',fieldBullets(l.prevention)),
 ()=>fieldBlock('Inspeção em campo',fieldBullets(l.inspection))+
 '<section class="field-compare"><div class="field-panel field-good"><h2>'+icon('check')+' Condição adequada</h2>'+(fieldScene(l.visual,true)||ddsPicture(l.artCode,'field-compare-art'))+fieldText(l.correct)+'</div><div class="field-panel field-critical"><h2>'+icon('NC')+' Condição a corrigir</h2>'+(fieldScene(l.visual)||'<div class="field-symbol">'+art('NC')+'</div>')+fieldText(l.incorrect)+'</div></section><small>Ilustrações conceituais: as imagens não certificam conformidade e não substituem avaliação local.</small>',
 ()=>fieldBlock('EPIs e EPCs',fieldText(l.ppe))+fieldBlock('Quando interromper a exposição',fieldText(l.stop),'field-critical'),
 ()=>situationList(l,true)+fieldBlock('Como orientar o trabalhador',fieldText(l.orient)+fieldFold('Se houver resistência',fieldText('“Entendo a urgência. Vamos conferir juntos o que pode atingir a equipe e quem consegue resolver isso agora?” Descreva o fato sem julgamento. Se o risco persistir, mantenha a orientação de afastamento, acione a liderança e siga a resposta prevista para o local.')))+
 fieldBlock('Limites da competência',fieldText(l.limit)),
 ()=>fieldBlock('Exemplo de campo — situação hipotética',fieldText(l.scenario)+button('Praticar decisão','fgQuiz','q-'+l.id,'wide light'))+
 fieldBlock('Normas relacionadas',fieldRefs(l)+'<small>Resumo educativo · consulte versão e aplicação na biblioteca.</small>')+
 (['posture','approach'].includes(l.id)?fieldBlock('Fonte sobre as atribuições',fieldText('Portaria MTP 671/2021, arts. 129 e 130; compilação oficial de 08/12/2026.')+button('Copiar referência','fgCopy',fieldTSTSource,'light')):'')+
 button(done?'✓ Aula concluída':'Marcar aula como concluída','fgComplete',l.id,'primary wide')
 ][chapter]()+ (chapter<chapterNames.length-1?button('Próximo capítulo '+icon('forward'),'fgChapter',chapter+1,'wide primary'):'')
}
function fieldLessonBody(l){
 return fieldTopicTop(l)+'<div class="chapter-bar"><select aria-label="Capítulo da aula" id="chapterSelect">'+options(chapterNames.map((name,i)=>[String(i),(i+1)+'/'+chapterNames.length+' · '+name]),String(chapter))+'</select><div class="field-rail"><i style="width:'+100*(chapter+1)/chapterNames.length+'%"></i></div></div><article id="chapterText">'+chapterContent(l)+'</article>'
}
function changeChapter(i){
 if(!Number.isInteger(i)||!chapterNames[i]||!$('#chapterText'))return;
 chapter=i;$('#chapterSelect').value=String(i);
 $('.chapter-bar i').style.width=100*(i+1)/chapterNames.length+'%';
 $('#chapterText').innerHTML=chapterContent(fieldById(fieldLessonId));
 $('#fieldBody').scrollTop=0;fieldRememberPosition();animateIn($('#chapterText'),8)
}
function fieldNormBody(n){
 return '<section class="field-hero"><div><em>Biblioteca normativa</em><h2>NR-'+String(n.num).padStart(2,'0')+' · '+html(n.title)+'</h2><small>'+html(n.version)+'</small></div>'+art('DOC')+'</section>'+
 fieldBlock('Finalidade',fieldText(n.purpose))+fieldBlock('Requisitos e aplicação prática',fieldText(n.requirements))+fieldBlock('Exemplo industrial',fieldText(n.example))+
 fieldBlock('Referência oficial',fieldText('Fonte: Ministério do Trabalho e Emprego. Consulta em 30/12/2026. A versão indicada é a referência editorial consultada; anexos, transições e alterações devem ser conferidos antes da aplicação.')+'<small class="field-url">'+html(n.url)+'</small>'+button('Copiar endereço oficial','fgCopy',n.url,'primary wide'))+
 button('Ver todas as normas','fgTab','norms','wide light')
}
function fieldQuizBody(q){
 const l=fieldById(q.lesson),response=fieldResponse,answered=response!==null;
 return '<section class="field-hero"><div><em>'+(q.scene?'Identificação visual':'Decisão de campo')+'</em><h2>'+html(q.title)+'</h2><small>Exercício hipotético • não é registro real</small></div>'+(l.id==='grinder'?productArt('equipment','Esmerilhadeira'):ddsPicture(l.artCode,'field-hero-art'))+'</section>'+
 (q.scene?fieldScene(q.scene):'')+fieldBlock('Situação',fieldText(q.prompt))+
 '<div class="field-quiz-options">'+q.choices.map((c,i)=>'<button type="button" data-act="fgAnswer" data-v="'+i+'" '+(answered?'disabled':'')+' class="field-choice '+(answered&&i===q.answer?'correct':answered&&i===response?'wrong':'')+'"><span>'+String.fromCharCode(65+i)+'</span>'+html(c)+'</button>').join('')+'</div>'+
 (answered?fieldBlock(response===q.answer?'Resposta correta':'Vamos revisar',fieldText(q.feedback)+fieldText('A conduta deve tratar a condição apresentada. As outras alternativas não demonstram que o risco foi controlado; verifique os dados e controles efetivos antes de decidir.')+fieldText('Referência: '+l.nrs.map(n=>'NR-'+n).join(', ')+'.')+button('Consultar orientação','fgQuick',l.id,'wide')+button('Próxima situação','fgNext','','primary wide'),response===q.answer?'field-good':'field-critical'):'')+
 button('Voltar às simulações','fgTab','quiz','wide light')
}
function fieldQuizList(){
 const s=fieldStudy();
 return '<div class="field-dashboard"><div><b>'+Object.keys(s.quiz).length+'/'+fieldQuizItems.length+'</b><small>Exercícios praticados</small></div><div><b>'+Object.values(s.quiz).filter(x=>x.correct>0).length+'</b><small>Com acerto</small></div></div>'+
 '<h2>Decisões em campo</h2>'+fieldQuizItems.filter(q=>!q.scene).map(q=>button(art('INS')+'<span><b>'+html(q.title)+'</b><small>'+(s.quiz[q.id]?'Praticado':'Novo exercício')+'</small></span>'+icon('arrow'),'fgQuiz',q.id,'row field-list-row')).join('')+
 '<h2>Identificação visual de riscos</h2>'+fieldVisualCases.map(q=>button(art('NC')+'<span><b>'+html(q.title)+'</b><small>'+(s.quiz[q.id]?'Praticado':'Cena interativa')+'</small></span>'+icon('arrow'),'fgQuiz',q.id,'row field-list-row')).join('')
}
function fieldStudyBody(){
 const s=fieldStudy(),count=s.completed.filter(id=>fieldById(id)).length,pct=Math.round(count*100/fieldLessons.length);
 return '<section class="field-progress"><div class="bar"><h2>Seu aprendizado</h2><b>'+pct+'%</b></div><div class="field-rail"><i style="width:'+pct+'%"></i></div><p>'+count+' de '+fieldLessons.length+' aulas concluídas. Registro pessoal de estudo, não é certificado.</p></section>'+
 (fieldById(s.last)?button('Continuar última aula: '+html(fieldById(s.last).title),'fgLesson',s.last,'primary wide'):'')+
 '<h2>Favoritos</h2>'+fieldList(s.favorites.map(fieldById).filter(Boolean))+
 '<h2>Histórico de estudo</h2>'+(s.history.length?s.history.map(h=>{const l=fieldById(h.id);return l?button('<span><b>'+html(l.title)+'</b><small>'+html(new Date(h.at).toLocaleString('pt-BR'))+'</small></span>'+icon('arrow'),'fgLesson',l.id,'row field-list-row'):''}).join(''):empty('As aulas abertas aparecem aqui.'))+
 reviewErrors()+'<h2>Resultados dos exercícios</h2>'+fieldBlock('Desempenho pessoal',fieldText(Object.values(s.quiz).reduce((n,q)=>n+q.correct,0)+' acertos de '+Object.values(s.quiz).reduce((n,q)=>n+q.attempts,0)+' respostas. Refaça os exercícios quando desejar.'))
}
function paintFieldGuide(){
 const d=fieldD(),s=fieldStudy();d.dataset.theme=s.theme;
 let body='';
 if(fieldView==='day')body=dayBody();else if(fieldView==='quick'){
  body='<div class="field-search"><label for="fieldSearch">Buscar atividade</label><input id="fieldSearch" type="search" placeholder="Buscar atividade, equipamento ou NR" value="'+html(fieldQuery)+'"></div><div id="fieldResults">'+(fieldLessonId?fieldQuick(fieldById(fieldLessonId)):(fieldQuery.trim()?fieldList(fieldSearch(fieldQuery)):fieldQuickHome()))+'</div>'
 }else if(fieldView==='lessons'){
  const l=fieldById(fieldLessonId);body=l?fieldLessonBody(l):'<div class="field-dashboard"><div><b>'+s.completed.filter(fieldById).length+'/'+fieldLessons.length+'</b><small>Aulas concluídas</small></div><div><b>'+fieldNorms.length+'</b><small>Normas de referência</small></div></div>'+
   (fieldById(s.last)?button('Continuar: '+html(fieldById(s.last).title),'fgLesson',s.last,'primary wide'):'')+
   dayStudy()+reviewErrors()+tracks(s);
 }else if(fieldView==='norms'){
  const n=fieldNorm(fieldLessonId);body=n?fieldNormBody(n):'<p class="field-lead">Resumos para consulta offline, com versões e fontes oficiais verificadas em 30/12/2026. Não são cópia integral das NRs.</p>'+fieldNorms.map(n=>button('<span class="field-nr">'+String(n.num).padStart(2,'0')+'</span><span><b>'+html(n.title)+'</b><small>'+html(n.version)+'</small></span>'+icon('arrow'),'fgNorm',n.num,'row field-list-row')).join('')
 }else if(fieldView==='quiz'){body=fieldQuizId?fieldQuizBody(fieldQuizById(fieldQuizId)):fieldQuizList()}
 else if(fieldView==='glossary')body=fieldGlossary();else body=fieldStudyBody();
 d.innerHTML=fieldHeader()+fieldNav()+'<div class="field-body" id="fieldBody">'+(['lessons','study','quiz'].includes(fieldView)&&!fieldLessonId&&!fieldQuizId?fieldLearningNav():'')+body+'<p class="field-footer-note">Conteúdo educativo offline · edição 30/12/2026. Não substitui capacitação, procedimentos, análise local, autorizações ou profissionais qualificados. Não use o aparelho em local que proíba dispositivos eletrônicos.</p></div>'+fieldBottomNav();
 if($('#chapterSelect'))$('#chapterSelect').onchange=e=>changeChapter(Number(e.target.value));
 const dateInput=$('#planDate');if(dateInput)dateInput.onchange=()=>{if(validDate(dateInput.value)){planDate=dateInput.value;planPicking=false;paintFieldGuide()}};
 const input=$('#fieldSearch');if(input)input.oninput=e=>{
  const previous=fieldLessonId;
  fieldQuery=e.target.value;const matches=fieldSearch(fieldQuery);fieldLessonId=fieldQuery.trim()&&matches.length===1?matches[0].id:'';if(previous&&fieldLessonId===previous)return;
  if(fieldLessonId)fieldRememberConsult(fieldLessonId);$('#fieldResults').innerHTML=fieldLessonId?fieldQuick(matches[0]):fieldQuery.trim()?fieldList(matches):fieldQuickHome()};
 d.scrollTop=0;const scroller=$('#fieldBody');scroller.scrollTop=0;if(fieldResume&&fieldView==='lessons'){scroller.scrollTop=fieldStudy().positions?.[fieldLessonId]||0;fieldResume=false}let delay;scroller.onscroll=()=>{clearTimeout(delay);delay=setTimeout(()=>{if(scroller.isConnected&&d.open)fieldRememberPosition()},120)};const gs=$('#glossarySearch');if(gs)gs.oninput=()=>{$('#glossaryResults').innerHTML=glossaryRows(gs.value)}
}
function openFieldGuide(context='',root=false){
 const d=fieldD();if(!db||!d)return;clearUsageTip();
 fieldRoot=root;fieldStack=[];fieldResume=false;fieldView='quick';fieldQuery='';fieldQuizId='';fieldResponse=null;fieldLessonId=context?fieldContext(context):'';if(fieldLessonId)fieldRememberConsult(fieldLessonId);
 paintFieldGuide();d.oncancel=e=>{e.preventDefault();fieldBack()};if(!d.open)d.showModal()
}
function closeFieldGuide(){const d=fieldD();if(!d?.open)return;fieldRememberPosition();fieldStack=[];d.close();d.innerHTML='';}
async function fieldOpenLesson(id){
 if(!fieldById(id))return;fieldPush();const s=fieldStudy();fieldView='lessons';fieldLessonId=id;fieldResume=true;
 const saved=s.chapters?.[id];chapter=Number.isInteger(saved)&&chapterNames[saved]?saved:0;
 const history=[{id,at:new Date().toISOString()},...s.history.filter(h=>h.id!==id)].slice(0,80);
 await fieldSave({last:id,history});paintFieldGuide()
}
async function fieldAction(a,v){
 const s=fieldStudy();
 switch(a){
 case 'fgChapter':return changeChapter(Number(v));
 case 'fgDay':{
  if(!validDate(v)||fieldD().open&&fieldView==='day')return;
  if(!fieldD().open)openFieldGuide('',true);
  fieldPush();planDate=v;planPicking=false;fieldView='day';fieldLessonId='';fieldQuery='';fieldQuizId='';return paintFieldGuide()
 }
 case 'fgEditDay':planPicking=true;return paintFieldGuide();
 case 'fgSaveDay':{
  if(fieldView!=='day'||!validDate(planDate))return;
  const ids=Array.from(fieldD().querySelectorAll('[name=planActivity]:checked'),el=>el.value);
  const plans={...db.fieldPlans};if(ids.length)plans[planDate]=ids;else delete plans[planDate];
  if(!validPlans(plans))throw Error('Confira as atividades.');
  await persist({...db,fieldPlans:plans});planPicking=false;
  if(!draft&&view==='page'&&tab==='Agenda')calendar(planDate.slice(0,7),planDate);
  if(!draft&&view==='page'&&tab==='Início'){const slot=$('#homePlan');if(slot)slot.innerHTML=dayLink(today())}
  notice('Planejamento salvo.');if(!ids.length)return fieldBack();return paintFieldGuide()
 }
 case 'fgDayDDS':{
  const x=caseById(v);if(!x||draft)return;
  const group=({height:'height',weld:'hot',grinder:'tools',torch:'hot',lifting:'lift',machines:'tools',mill:'usina',pressure:'usina',health:'health'})[x.ids[0]]||'behavior';
  closeFieldGuide();ddsFilter={q:'',group,status:'',month:'',limit:24};return ddsHub()
 }
 case 'fgReport':{
  const l=fieldById(v);if(!l||draft)return;
  closeFieldGuide();await navigateAction('new','NC');
  if(draft?.t==='NC'){const note=$('#record').elements.notes;note.value='Atividade consultada: '+l.title;note.dispatchEvent(new Event('input',{bubbles:true}))}return
 }
 case 'fgOpen':return openFieldGuide(v);
 case 'fgRootOpen':return openFieldGuide('',true);
 case 'fgRootNav':if(v==='Guia'){fieldStack=[];fieldView='quick';fieldLessonId='';fieldQuery='';fieldQuizId='';return paintFieldGuide()}closeFieldGuide();return switchTab(v);
 case 'fgClose':return closeFieldGuide();
 case 'fgBack':return fieldBack();
 case 'fgGlossary':fieldPush();fieldView='glossary';fieldLessonId='';return paintFieldGuide();
 case 'fgTheme':await fieldSave({theme:s.theme==='dark'?'light':'dark'});fieldD().dataset.theme=fieldStudy().theme;return;
 case 'fgTab':if(v==='norms'&&fieldView==='norms'&&fieldLessonId){
  const prior=fieldStack.at(-1);
  if(prior?.view==='norms'&&!prior.id)return fieldBack();
  fieldLessonId='';return paintFieldGuide()
 }if(fieldView!==v||fieldLessonId||fieldQuizId)fieldPush();fieldView=v;fieldLessonId='';fieldQuery='';fieldQuizId='';fieldResponse=null;return paintFieldGuide();
 case 'fgQuick':if(!fieldById(v))return;fieldPush();fieldRememberConsult(v);fieldView='quick';fieldLessonId=v;fieldQuery='';return paintFieldGuide();
 case 'fgLesson':return fieldOpenLesson(v);
 case 'fgNorm':if(!fieldNorm(v))return;fieldPush();fieldView='norms';fieldLessonId=v;return paintFieldGuide();
 case 'fgFavorite':if(!fieldById(v))return;await fieldSave({favorites:s.favorites.includes(v)?s.favorites.filter(x=>x!==v):[...s.favorites,v]});{const b=$('#fieldGuide [data-act=fgFavorite]');if(b)b.textContent=fieldStudy().favorites.includes(v)?'★ Salvo':'☆ Favoritar'}return;
 case 'fgComplete':if(!fieldById(v))return;fieldRememberPosition();await fieldSave({completed:[...new Set([...s.completed,v])]});fieldView='study';return paintFieldGuide();
 case 'fgQuiz':if(!fieldQuizById(v))return;fieldPush();fieldView='quiz';fieldQuizId=v;fieldResponse=null;return paintFieldGuide();
 case 'fgAnswer':{
  const q=fieldQuizById(fieldQuizId),n=Number(v);if(!q||fieldResponse!==null||!Number.isInteger(n)||n<0||n>=q.choices.length)return;
  const old=s.quiz[q.id]||{attempts:0,correct:0};await fieldSave({quiz:{...s.quiz,[q.id]:{lastWrong:n!==q.answer,attempts:old.attempts+1,correct:old.correct+(n===q.answer?1:0)}}});fieldResponse=n;paintFieldGuide();$('#fieldBody .field-quiz-options')?.nextElementSibling?.scrollIntoView?.({block:'start'});return
 }
 case 'fgNext':{const index=fieldQuizItems.findIndex(q=>q.id===fieldQuizId);fieldQuizId=fieldQuizItems[(index+1)%fieldQuizItems.length].id;fieldResponse=null;return paintFieldGuide()}
 case 'fgCopy':if(typeof v==='string'&&v.startsWith('https://www.gov.br/trabalho-e-emprego/')){
  // Keep external navigation outside the offline WebView. Use Android's share sheet or select the visible URL.
  if(navigator.clipboard?.writeText)try{await navigator.clipboard.writeText(v);notice('Endereço oficial copiado.');return}catch(e){}
  const input=document.createElement('textarea');input.value=v;input.readOnly=true;input.setAttribute('aria-label','Endereço oficial');$('#fieldBody').append(input);input.select();input.scrollIntoView({block:'center'});try{if(document.execCommand('copy')){input.remove();notice('Endereço oficial copiado.');return}}catch(e){}notice('Selecione e copie o endereço oficial.');return;
 }
 }
}

// Each situation joins existing lessons. A plan is personal, never a release or an inspection.
const dayCases=[
 ['bench','Solda na oficina','weld fire','Há gente do outro lado da bancada? Verifique a linha de visão do arco, respingos pelas frestas e materiais atrás do anteparo.','Mudou a posição da peça? Confira se a barreira ainda protege os vizinhos.','Verifique os dois lados da bancada e a vigilância pós-serviço prevista na análise.'],
 ['high','Solda em altura','weld height fire','Siga mentalmente o caminho de uma fagulha pelo piso vazado. Compare a área isolada embaixo com os níveis intermediários e a passagem de pessoas.','Observe se o reposicionamento expõe o sistema contra quedas a calor ou arestas. Se houver exposição, peça pausa e revisão antes de continuar.','Confira a retirada de materiais soltos e quem acompanha os níveis inferiores durante a vigilância definida.'],
 ['tank','Solda dentro de tanque','weld confined fire loto','Confirme a caracterização do local. Se for espaço confinado, confira PET, vigia, controle atmosférico, isolamento e resgate. A autorização de solda não substitui a PET.','Observe de fora a comunicação com o vigia. Diante de alarme ou perda de controle, acione o procedimento de abandono e emergência. Não entre para resgatar.','Com o supervisor, confira a saída de todos, retirada de ferramentas e encerramento da PET quando aplicável.'],
 ['pipe','Solda em tubulação','weld pressure loto','Peça ao responsável que identifique o trecho no campo e na documentação. Confira conteúdo anterior, derivações e evidência da condição segura.','Se a identificação divergir ou surgir calor, ruído de escape ou vazamento, afaste-se e acione operação. Não teste pelo toque.','Registre quem recebeu o trecho. A validação técnica e o retorno à operação cabem aos responsáveis autorizados.'],
 ['frame','Montagem de estrutura metálica','lifting height weld','Localize o ponto de montagem, a trajetória da peça e os acessos. Pergunte quem confirma a estabilidade antes da retirada do içamento.','Observe se alguém tenta alinhar a peça colocando as mãos entre superfícies. Solicite pausa se houver exposição a esmagamento.','Confira com a montagem se a estabilização prevista foi verificada antes de alterar os isolamentos.'],
 ['ethanol','Trabalho a quente perto de etanol','mill fire weld','Identifique com operação áreas classificadas, respiros, drenagens e transferências próximas. Confira análise, controles de ignição e permissões aplicáveis. Não leve aparelho não autorizado.','Uma transferência ou vazamento pode mudar o cenário. Peça suspensão, afaste-se e siga o plano de emergência diante de suspeita de liberação.','Confirme a vigilância definida e comunique qualquer alteração à operação em local permitido.'],
 ['disc','Troca de disco e lixamento','grinder loto','Peça que a equipe identifique na marcação o tipo de disco, dimensões e rotação admissível. Compare com máquina, tarefa e fabricante. Confira prevenção de partida inesperada.','Observe a direção das partículas e quem se aproximou. Vibração anormal ou proteção removida exigem pausa e avaliação.','Confira se o item rejeitado foi segregado para não voltar à bancada.'],
 ['cut','Corte com maçarico','torch fire','Observe o percurso das mangueiras até a peça. Há tráfego, superfícies quentes ou cantos que possam danificá-las?','Se houver indício de fuga, acione o procedimento da área. Não improvise teste de vazamento nem tente reparar conexões.','Confira com o operador a condição final do conjunto e a inspeção das áreas atingidas por partículas.'],
 ['lift','Içamento de peças','lifting','Percorra visualmente a rota da carga até o destino. Inclua curvas, pontos cegos e a área onde a peça será apoiada.','Se alguém entrar na zona de risco ou o operador perder comunicação com o sinaleiro, solicite parada pelo canal combinado.','Verifique se a peça está estável e se acessórios danificados foram identificados e retirados de uso.'],
 ['belt','Manutenção de transportador','machines loto mill','Verifique com manutenção se o bloqueio cobre alimentação por outros equipamentos, comandos remotos, tensão da correia e material acumulado.','Se outra equipe iniciar teste ou remover proteção sem coordenação, mantenha distância e solicite interrupção.','Antes da devolução, confirme com o responsável a recomposição das proteções e a retirada de pessoas e ferramentas.'],
 ['millstop','Entressafra e manutenção de moenda','mill machines loto','Compare a programação de manutenção com testes de operação. Verifique com os responsáveis energias elétricas, hidráulicas, movimento por gravidade e equipes terceiras.','Na troca de turno, confira quem assumiu cada isolamento. Se a equipe seguinte desconhecer o bloqueio, peça revisão conjunta.','Registre pendências por equipamento e equipe. Não considere o fim do turno uma liberação para partida.'],
 ['steam','Intervenção em linha de vapor','pressure loto','Confirme com operação o trecho, isolamento, pressão residual, condensado e temperatura. Uma indicação isolada no painel não comprova ausência de energia.','Observe de posição protegida. Diante de escape ou indício de pressão, afaste as pessoas e comunique operação.','Acompanhe a entrega formal do trecho e identifique quem coordena os testes. Não manobre válvulas por conta própria.'],
 ['platform','Acesso por andaime ou plataforma','scaffold height','Identifique o tipo de acesso previsto. Verifique documentação aplicável, apoio, piso, proteções e como ocorrerá o resgate.','Observe se a equipe improvisa extensão de alcance ou retira guarda-corpo. Mudou o acesso? Solicite reavaliação.','Confira se não ficaram peças soltas e se acessos incompletos permanecem impedidos.'],
 ['edge','Trabalho junto a abertura','height','Olhe o trajeto inteiro até o posto. Uma proteção no destino não elimina a exposição na chegada. Confira análise de risco e resgate.','Pergunte em local seguro como ocorre a transição entre pontos. Não peça demonstração na borda.','Confira a recomposição das barreiras e comunique aberturas que permanecem isoladas.'],
 ['third','Integração de equipes terceiras','apr approach posture','Peça a cada liderança que descreva sua frente e o que pode atingir a outra. Compare horários, circulação e emergência.','Se a tarefa real for diferente da combinada, reúna as lideranças fora da área de exposição para rever a análise.','Registre o que ficou pendente e diferencie solicitação feita de resposta comprovada.'],
 ['heat','Calor e esforço físico na usina','health mill','Identifique fontes radiantes, esforço, vestimentas e condições de recuperação. Consulte a avaliação de exposição e as medidas definidas para a equipe.','Observe mudanças no ritmo e queixas. Havendo mal-estar, interrompa a exposição e acione o atendimento previsto.','Comunique as condições observadas sem registrar diagnósticos ou dados clínicos desnecessários.']
].map(([id,title,ids,before,during,after])=>({id,title,ids:ids.split(' '),before,during,after}));
const caseById=id=>dayCases.find(x=>x.id===id);
const planAt=date=>(db?.fieldPlans?.[date]||[]).map(caseById).filter(Boolean);
const validPlans=p=>p===undefined||!!p&&typeof p==='object'&&!Array.isArray(p)&&Object.entries(p).every(([date,ids])=>validDate(date)&&Array.isArray(ids)&&new Set(ids).size===ids.length&&ids.every(caseById));
let planDate='',planPicking=false;
function dayLink(date){
 const list=planAt(date);
 return button(icon('Agenda')+'<span><b>'+(list.length?'Meu dia · '+list.length+' atividade'+(list.length===1?'':'s'):'Planejar atividades')+'</b><small>'+html(list.length?list.map(x=>x.title).join(' · '):'Escolher o que acompanhar')+'</small></span>'+icon('arrow'),'fgDay',date,'row day-link')
}
function dayWarnings(list){
 const has=id=>list.some(x=>x.ids.includes(id)),out=[];
 if(list.length>1)out.push('As frentes coincidem no tempo ou no espaço? Compare horários e áreas antes de combinar os serviços.');
 if(has('lifting')&&list.length>1)out.push('Içamento e outras equipes: confronte o trajeto da carga com acessos e postos. Combine a sequência com os responsáveis antes de expor pessoas.');
 if(has('height')&&['weld','grinder','torch'].some(has))out.push('Calor e altura: confira níveis inferiores, queda de materiais e proteção dos componentes contra fagulhas.');
 if(has('loto')&&list.length>1)out.push('Manutenção e testes: identifique quem ainda depende de cada bloqueio antes de qualquer mudança.');
 if(has('confined')&&has('weld'))out.push('Trabalho a quente em espaço confinado: confira a compatibilidade da PET com a atividade, a atmosfera e o resgate.');
 if(has('mill')&&['weld','torch','grinder'].some(has))out.push('Confirme com operação se há vapores inflamáveis ou poeira combustível na área de influência das fontes de ignição.');
 return out
}
const dayDocs={height:'NR-35 · Análise de risco, autorização, capacitação, aptidão e resgate. Para atividade não rotineira, confira também a PT.',confined:'NR-33 · Confira caracterização e, para entrada em espaço confinado, a PET e os procedimentos de emergência.',loto:'Procedimento de controle de energias e registro dos isolamentos aplicáveis ao equipamento.',lifting:'Planejamento da movimentação, condições dos acessórios e plano de içamento quando exigido.',pressure:'Identificação do sistema, procedimento e requisitos da NR-13 quando o equipamento estiver no seu campo de aplicação.',fire:'Confira os requisitos locais para trabalho a quente e controle de ignição. Verifique a aplicação da NR-20 em instalações com inflamáveis.',scaffold:'Identificação do acesso, inspeção, projeto e liberação conforme o tipo e requisitos aplicáveis.'};
function caseDrawing(x){
 const key=({high:'levels',belt:'belt',pipe:'branch',steam:'branch'})[x.id];
 return key?fieldScene(key)+button('Praticar com este desenho','fgQuiz','v-'+key,'wide light'):''
}
function caseSteps(x){
 const lessons=x.ids.map(fieldById);
 return fieldFold('Antes · Documentos e inspeção',caseDrawing(x)+fieldBullets(['Análise da tarefa e procedimentos aplicáveis à frente real.',...x.ids.map(id=>dayDocs[id]).filter(Boolean)])+lessons.map(l=>'<b>'+html(l.title)+'</b>'+fieldBullets(l.inspection)).join(''))+
 fieldFold('Durante · Mudanças e interferências',fieldText(x.during)+fieldBullets(lessons.map(l=>l.prevention[0])))+
 fieldFold('Intervir · Quando pedir pausa',lessons.map(l=>fieldText(l.stop)).join('')+fieldText('“Vamos pausar em segurança. O que mudou e quem pode verificar o controle antes de retomar?” Se houver resistência, mantenha-se fora da exposição e acione a liderança conforme o procedimento. Registre o fato e o retorno separadamente.'))+
 fieldFold('Depois · O que conferir',fieldText(x.after)+fieldText('O que foi verificado? O que ainda depende de retorno? Registre apenas o que ocorreu.'))
}
function dayBody(){
 const list=planAt(planDate),warnings=dayWarnings(list);
 const hints=warnings.map(w=>w.startsWith('As frentes')?'Frentes simultâneas':w.startsWith('Confirme')?'Fontes de ignição':w.split(':')[0]);
 const head='<div class="plan-bar"><input aria-label="Data do planejamento"  id="planDate" type="date" value="'+planDate+'">'+(list.length&&!planPicking?button(icon('edit')+' Editar','fgEditDay'):'')+'</div>';
 if(planPicking||!list.length)return head+'<p>Marque as atividades previstas. Salvar uma lista vazia remove o plano desse dia.</p>'+dayCases.map(x=>'<label class="plan-option"><input type="checkbox" name="planActivity" value="'+x.id+'" '+(list.includes(x)?'checked':'')+'>'+html(x.title)+'</label>').join('')+button('Salvar planejamento','fgSaveDay','','primary wide plan-save');
 return head+(warnings.length?'<details class="day-alert"><summary>'+icon('NC')+'<span>Conferir em conjunto · '+warnings.length+'<small>'+html(hints.join(' · '))+'</small></span></summary>'+fieldBullets(warnings)+'</details>':'')+
 '<h2>'+list.length+(list.length===1?' atividade':' atividades')+'</h2>'+
 list.map(x=>fieldFold(x.title,fieldText(x.before)+caseSteps(x)+'<div class="plan-links">'+button('Ficha rápida','fgQuick',x.ids[0],'primary')+button('Estudar','fgLesson',x.ids[0])+(!draft?button('DDS','fgDayDDS',x.id):'')+'</div>')).join('')
}
function dayStudy(){
 const ids=[...new Set(planAt(today()).flatMap(x=>x.ids))];
 return ids.length?'<h2>Para hoje</h2>'+ids.map(id=>button(html(fieldById(id).title)+icon('arrow'),'fgLesson',id,'wide')).join(''):''
}
function reviewErrors(){
 const q=fieldStudy().quiz,missed=fieldQuizItems.filter(x=>q[x.id]&&(q[x.id].lastWrong??(q[x.id].correct<q[x.id].attempts)));
 return missed.length?'<h2>Revisar erros</h2>'+missed.map(x=>button(html(x.title)+icon('arrow'),'fgQuiz',x.id,'wide')).join(''):''
}
const studyTracks=[
 ['Fundamentos','risk apr permit'],['Caldeiraria e montagem','weld grinder lifting'],['Altura e acessos','height scaffold'],['Solda, corte e incêndio','weld torch grinder fire'],['Máquinas e bloqueio','machines loto'],['Usinas e manutenção','mill pressure health'],['Movimentação de cargas','lifting risk'],['Espaços confinados','confined loto'],['Atuação do TST','posture approach ppe']
];
function tracks(s){
 return studyTracks.map(([title,keys])=>{
 const ids=keys.split(' '),n=ids.filter(id=>s.completed.includes(id)).length;
 return fieldFold(title+' · '+n+'/'+ids.length,ids.map(id=>{const l=fieldById(id);return button(ddsPicture(l.artCode,'field-thumb')+'<span><b>'+html(l.title)+'</b><small>'+(s.completed.includes(id)?'Concluída':'Estudar')+'</small></span>'+icon('arrow'),'fgLesson',id,'row field-list-row')}).join(''))
 }).join('')
}
function situationList(l,study=false){
 const cases=dayCases.filter(x=>x.ids.includes(l.id));
 if(!cases.length)return fieldFold('Prática · O que perguntar à equipe?',fieldText(l.scenario)+fieldText(l.orient)+fieldText('Peça um exemplo de mudança que exigiria revisar o trabalho. Registre a condição observada e confirme com o responsável como ela será verificada.'));
 return '<h2>Situações de campo</h2>'+cases.map(x=>fieldFold(x.title,caseDrawing(x)+fieldText(x.before)+fieldText(x.during)+fieldText(x.after)+(study?fieldText('Exercício: identifique quem pode ser atingido e explique que evidência falta para confirmar o controle.'):'')+x.ids.filter(id=>id!==l.id).map(id=>button(html(fieldById(id).title),'fgQuick',id,'wide light')).join(''))).join('')
}
function lookCloser(l){
 const scene=fieldScene(l.visual);
 return fieldBlock('Leia o desenho', (scene||ddsPicture(l.artCode,'field-compare-art'))+fieldText('Onde está a fonte de perigo? Quem pode ser atingido, inclusive fora da equipe?')+fieldFold('Conferir a análise',fieldText(l.incorrect)+fieldText(l.correct)+fieldScene(l.visual,true)))
}
