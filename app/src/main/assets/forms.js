const types={
 COL:'Colaborador',OBR:'Obra',AGE:'Treinamento e prazo',DDS:'Registro de DDS',INS:'Checklist',EPI:'Entrega de EPI',EST:'Movimentação de estoque',NC:'Não conformidade',APR:'Análise preliminar de risco',PT:'Permissão de trabalho',OCO:'Ocorrência',DIA:'Diário do TST',DOC:'Documento',REL:'Relatório mensal'
};
// PT permanece reconhecido somente para leitura e validação de backups antigos.
const canCreateType=t=>Object.hasOwn(types,t)&&t!=='PT';
const creatableTypes=()=>Object.keys(types).filter(canCreateType);
const recordTypes=()=>Object.entries(types).filter(([t])=>canCreateType(t)||db.records.some(r=>r.t===t));
const hints={COL:'Ficha e histórico',OBR:'Frentes de serviço',AGE:'ASO, integração e NR',DDS:'Temas, presença e fotos',INS:'Equipamentos e áreas',EPI:'Entrega e assinatura',EST:'Entradas e saídas',NC:'Correções e prazos',APR:'Etapas e riscos',PT:'Condições e autorizações',OCO:'Incidente ou acidente',DIA:'Atividades de campo',DOC:'Anexos e validade',REL:'Indicadores e resumo'};
const epi='Capacete de segurança|Óculos incolor|Óculos escuro|Protetor facial|Máscara de solda|Protetor auricular de inserção|Protetor auricular tipo concha|Respirador PFF2|Respirador semifacial|Luva de raspa|Luva de vaqueta|Luva anticorte|Luva de soldador|Luva química|Avental de raspa|Mangote de raspa|Perneira|Botina de segurança|Bota impermeável|Vestimenta de proteção térmica|Capuz de proteção|Cinturão paraquedista|Talabarte|Trava-quedas'.split('|');
const exams='ASO|Integração da empresa|Integração da usina|NR-06|NR-10|NR-11|NR-12|NR-18|NR-20|NR-33|NR-35 • Trabalho em altura|Outro lembrete'.split('|');
const checks={
 'Esmerilhadeira':'Disco identificado e compatível com a máquina e a rotação|Proteção do disco e punho auxiliar|Interruptor, cabo e plugue|Fixação da peça e direção das fagulhas',
 'Lixadeira / esmerilhadeira':'Disco identificado e compatível com a máquina e a rotação|Proteção do disco e punho auxiliar|Interruptor, cabo e plugue|Fixação da peça e direção das fagulhas',
 'Máquina de solda':'Cabos, conectores e isolação|Porta-eletrodo ou tocha|Garra de retorno|Ventilação e proteção do entorno|Condições de prevenção de incêndio',
 'Oxicorte':'Cilindros identificados e fixados|Mangueiras e conexões|Reguladores e dispositivos de segurança|Condições do maçarico',
 'Furadeira / parafusadeira':'Mandril e acessórios|Bateria ou cabo|Comando e empunhadura',
 'Extensão elétrica':'Isolamento e tomadas|Identificação e capacidade|Trajeto protegido',
 'Escada':'Degraus e montantes|Sapatas e travas|Estabilidade e fixação',
 'Andaime':'Identificação e liberação|Bases e travamentos|Plataformas, guarda-corpo e rodapés|Acesso',
 'Cinturão e talabarte':'Identificação e histórico|Fitas e costuras|Conectores e travas|Absorvedor e indicadores',
 'Talha':'Capacidade identificada|Freio e comandos|Corrente e gancho|Fixação',
 'Acessórios de içamento':'Identificação e capacidade|Integridade física|Travas e conexões',
 'Compressor':'Identificação e inspeções|Mangueiras e conexões|Manômetro e proteção|Vazamentos',
 'Ferramentas manuais':'Cabos e fixação|Integridade e desgaste|Proteções',
 'Extintor':'Acesso e sinalização|Identificação e validade|Lacre e condição externa',
 'Área de caldeiraria':'Circulação e organização|Isolamento e sinalização|Ventilação|Proteção contra incêndio',
 'Personalizado':''
};
const labels={followupAssignee:'Responsável proposto',followupDue:'Prazo proposto',date:'Data',time:'Horário',site:'Obra / unidade',sector:'Setor',owner:'Responsável',name:'Nome completo',job:'Função',reg:'Matrícula',start:'Admissão',title:'Assunto',due:'Vencimento ou prazo',dueTime:'Horário do lembrete na agenda',state:'Situação',person:'Colaborador',duration:'Duração (min)',body:'Descrição',notes:'Observações',equipment:'Equipamento ou área',tag:'Patrimônio / identificação',item:'EPI',ca:'Certificado de Aprovação (CA)',qty:'Quantidade',reason:'Motivo',movement:'Movimento',min:'Estoque mínimo',action:'Ação corretiva',cause:'Causas e investigação',risk:'Perigos e riscos',control:'Medidas de prevenção',step:'Etapas de trabalho',permit:'Autorizações e responsáveis',end:'Fim previsto',category:'Tipo',month:'Competência',result:'Resultado',address:'Endereço',company:'Razão social',brand:'Marca',cnpj:'CNPJ',color:'Cor institucional',prefix:'Prefixo documental',registry:'Registro profissional',revision:'Motivo da revisão',completedAt:'Concluído em',sourceCode:'Inspeção vinculada',size:'Tamanho / modelo',trainer:'Instrutor ou entidade',close:'Evidência da correção',location:'Local específico',assignee:'Responsável pela correção',correction:'Correção informada',verifiedBy:'Verificado por',linkedCode:'Registro vinculado',actKind:'Tipo de atuação',contact:'Pessoa ou função comunicada',channel:'Canal utilizado',commState:'Situação da comunicação',reply:'Resposta registrada',stageDate:'Data do fato da etapa',stageTime:'Hora do fato da etapa'};
const schemas={
 COL:'name! job reg start:date',OBR:'title! address',AGE:'title:exams! person:people due:date! dueTime:time state:states! trainer',DDS:'title! duration:number! body:area!',INS:'equipment:equipment! tag!',EPI:'person:people! item:epi! ca! qty:number! size reason',EST:'movement:moves! item:epi! ca! qty:number! min:number',NC:'title! body:area! action:area assignee due:date',APR:'title! step:area! risk:area! control:area!',PT:'title! end:datetime-local! risk:area! control:area! permit:area!',OCO:'category:events! location! body:area! cause:area action:area',DIA:'title! body:area! action:area',DOC:'title! person:people due:date state:states body:area',REL:'month:month! body:area'
};
const html=s=>String(s??'').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[ch]));
const $=s=>document.querySelector(s);
// 'item' is also a native HTMLFormControlsCollection method: use namedItem explicitly.
const formControl=(form,name)=>form?.elements?.namedItem?.(name)??form?.elements?.[name];
const fmt=s=>s?s.split('-').reverse().join('/'):'—';
const latest=()=>{const replaced=new Set(db.records.filter(r=>r.final&&r.prev).map(r=>r.prev));return activeHistory(db.records.filter(r=>!replaced.has(r.id)))};
const active=t=>latest().filter(r=>r.t===t&&r.final&&!r.archived);
const pending=()=>deadlineRecords().filter(r=>validDate(r.f.due)&&!r.archived&&!doneState(r)).sort((a,b)=>a.f.due.localeCompare(b.f.due));
const recordIndexes=new WeakMap();
function get(id){
 if(!id)return;
 const rows=db.records;
 let map=recordIndexes.get(rows);
 if(!map||map.size!==rows.length){
  map=new Map(rows.map(r=>[r.id,r]));recordIndexes.set(rows,map)
 }
 return map.get(id)
}
const personName=id=>{let r=get(id);return r?r.f.name+(r.f.reg?' • '+r.f.reg:''):id};
const fieldValue=(k,v)=>k==='person'?personName(v):v;
const stockKey=f=>f.item.trim().toLowerCase()+' • '+f.ca.trim();
function stock(exclude){
 let map={};
 for(let r of latest().slice().reverse())if(r.final&&['EPI','EST'].includes(r.t)&&r.id!==exclude&&!(r.t==='EPI'&&r.f.stockMode==='direct')){
  for(const l of r.t==='EPI'?deliveryLines(r):[r.f]){
   let k=stockKey(l),o=map[k]??={name:l.item,ca:l.ca,total:0,min:0};
   o.total+=(r.f.movement==='Entrada'?1:-1)*Number(l.qty);
   if(r.f.min)o.min=Number(r.f.min)
  }
 }
 return map
}
function options(list,current){return list.map(x=>{let [v,l]=Array.isArray(x)?x:[x,x];return '<option value="'+html(v)+'" '+(v===current?'selected':'')+'>'+html(l)+'</option>'}).join('')}
function fields(schema,values){
 const sets={stockMode:[['direct','Somente registrar entrega'],['stock','Baixar do estoque']],states:['Pendente','Em acompanhamento','Concluído','Não aplicável'],events:['Quase acidente','Incidente','Acidente'],moves:['Entrada','Saída avulsa'],people:active('COL').map(r=>[r.id,personName(r.id)]),equipment:catalogList('equipment'),epi:catalogList('epi'),exams,sites:active('OBR').map(r=>r.f.title)};
 return schema.split(' ').filter(Boolean).map(spec=>{
  let req=spec.endsWith('!'),[k,kind='text']=spec.replace('!','').split(':'),v=values[k]??'',attrs='name="'+k+'" '+(req?'required':'')+(k==='ca'?' list="knownCa"':k==='tag'?' list="knownTags"':k==='sector'?' list="knownSectors"':'');
  if(kind==='epi'&&v&&!sets.epi.includes(v))sets.epi.push(v);
  if(kind==='people'&&v&&!sets.people.some(a=>a[0]===v))sets.people.push([v,personName(v)]);
  let input=kind==='area'?'<textarea '+attrs+(k==='body'&&draft?.t==='DDS'?' class="dds-edit"':'')+'>'+html(v)+'</textarea>':
   ['people','states','moves','events','equipment','epi','stockMode'].includes(kind)?'<select '+attrs+'><option value="">Selecionar</option>'+options(sets[kind],v)+'</select>':
   '<input '+attrs+' type="'+(sets[kind]?'text':kind)+'" '+(kind==='number'?'min="'+(k==='min'?0:1)+'" step="1"':'')+' value="'+html(v)+'" '+(sets[kind]?'list="list'+k+'"':'')+'>'+(sets[kind]?'<datalist id="list'+k+'">'+options(sets[kind])+'</datalist>':'');
  return '<label data-field="'+k+'">'+(k==='title'&&draft?.t==='DDS'?'Tema do DDS':(k==='stockMode'?'Controle de estoque':labels[k]))+(req?' *':'')+input+'</label>'
 }).join('')
}
let draft=null;
function startForm(t,old,recover=false){
 view='form';firstDeliveryUndo=null;
 if(!canCreateType(t))throw Error('Este tipo de registro não está mais disponível para edição.');
 let now=new Date();
 draft=old?JSON.parse(JSON.stringify(old)):{t,f:{date:today(),time:now.toTimeString().slice(0,5),owner:db.name,site:db.cfg.site,month:today().slice(0,7),state:'Pendente',movement:'Entrada'},photos:[],signers:[],alerts:defaultAlerts(),items:[]};
 if(old?.final&&!recover){draft.prev=old.id;draft.signers.forEach(s=>delete s.sig);delete draft.signature;draft.f.revision='';delete draft.id}
 draft.final=false;draft.id ||= crypto.randomUUID();lastWorkText='';
 let f=draft.f;
 if(t==='EPI'){f.qty ||= '1';f.reason ||= 'Entrega';f.stockMode ||= old?.final||old?.prev?'stock':'direct'}
 if(t==='DDS')f.duration ||= '10';
 const mainFields=t==='NC'?'<p class="nc-form-state">Situação: '+html(ncStage(draft))+'</p>'+'<label>Tipo de desvio *<select name="title" required>'+deviationOptions(f.title)+'</select></label>'+button(icon('plus')+' Criar outra opção','addDeviationType','','light')+fields('body:area!',f)+'<details '+(f.action||f.assignee||f.due?'open':'')+'><summary>Ação e acompanhamento</summary>'+fields('action:area assignee due:date',f)+'</details>'+'<input type="hidden" name="state" value="'+html(f.state||'Em aberto')+'">':t==='DDS'?fields('title! duration:number!',f)+'<details id="ddsText" '+(draft.ddsTopic?'':'open')+'><summary>Texto do DDS</summary>'+fields('body:area!',f)+'</details>':fields(schemas[t],f);
 render(pageTitle(types[t],draft.prev?'Nova revisão':'Registro de campo')+'<form id="record" class="'+(t==='EPI'?'epi-form':'')+'" novalidate><div class="work-status" id="workStatus" role="status">Salvamento automático ao editar</div><div id="formIssue" class="form-issue" role="alert" hidden></div>'+
 '<details class="context-details" '+(draft.prev?'open':'')+'><summary>Dados da ficha <small>'+html(fmt(f.date))+' · '+html(f.time||'')+'</small></summary><div class="fields">'+fields('date:date! time:time!',f)+'</div>'+fields((t==='OBR'?'':'site:sites sector ')+'owner!'+(draft.prev?' revision!':''),f)+'</details><datalist id="knownSectors"></datalist>'+
 (['INS','PT','APR'].includes(t)?'<p>Modelo inicial. Valide os critérios com a empresa, o procedimento da atividade e o fabricante. O aplicativo não libera o serviço.</p>':'')+
 '<div class="form-content">'+(['INS','EST'].includes(t)?'<div id="productPreview"></div>':'')+(t==='EPI'?'<div class="epi-recipient"><span id="workerAvatar" aria-hidden="true"></span>'+fields('person:people!',f)+button(icon('plus')+'<span class="sr">Cadastrar colaborador</span>','quickWorker','','icon-control')+'</div><div class="epi-list-title"><h2>Equipamentos</h2><small id="deliveryCount"></small></div><div class="epi-line primary-delivery"><div class="epi-line-head"><small>EPI 01</small>'+button(icon('trash')+'<span class="sr">Remover primeiro EPI</span>','removeFirstDelivery','','light')+'</div><div class="epi-product"><div id="epiPrimaryArt">'+productArt('epi',f.item)+'</div><div class="epi-selection">'+fields('item:epi!',f)+button('Catálogo '+icon('arrow'),'pickProduct','epi','light')+'</div></div><div class="epi-line-fields">'+fields('ca! qty:number!',f)+'</div><details class="epi-options" '+(f.size?'open':'')+'><summary>Tamanho / modelo</summary>'+fields('size',f)+'</details></div>':mainFields)+(t==='DDS'?button(art('DOC')+' Guia de Campo relacionado','fgOpen',fieldDDSContext(ddsFind(draft.ddsTopic)),'field-context wide dds-field-link'):'')+'<div id="extra"></div>'+(t==='INS'?'<datalist id="knownTags"></datalist><div id="tagChoices" class="field-suggestions" hidden></div>':['EPI','EST'].includes(t)?'<datalist id="knownCa"></datalist><div id="caChoices" class="field-suggestions" hidden></div>':'')+'<details class="form-optional"><summary>Mais detalhes</summary>'+(t==='EPI'?fields('reason stockMode:stockMode!',f)+button(icon('book')+' Guia de EPI','fgOpen','ppe','field-context wide'):'')+fields('notes:area',f)+'</details></div>'+
 (schemas[t].includes('due:')?'<details id="reminderFields"><summary>Antecedência dos lembretes</summary><div class="flex">'+[60,30,15,7,1,0].map(n=>'<label><input type="checkbox" data-day="'+n+'" '+(draft.alerts.includes(n)?'checked':'')+'>'+(n?n+' dias':'No dia')+'</label>').join('')+'</div><p>Informe as datas conforme o documento ou procedimento da empresa.</p></details>':'')+
 ('<details class="epi-evidence" '+(draft.photos.length||t==='DDS'?'open':'')+'><summary>'+icon('camera')+' '+(t==='DDS'?'Foto do DDS':'Evidências e anexos')+'</summary>')+'<div class="flex">'+button('Tirar foto','camera')+button('Galeria','gallery')+button('Anexar PDF','attach')+'</div><div id="photos"></div>'+'</details>'+
 (['DDS','PT','APR'].includes(t)?'<h2>Participantes</h2><p>Confira o conteúdo antes de assinar. Alterar os campos após a assinatura exige nova coleta.</p><div class="flex"><select id="who"><option value="">Selecionar colaborador</option>'+options(active('COL').map(r=>[r.id,personName(r.id)]))+'</select>'+button('Adicionar','addPerson')+button('Avulso','guest')+'</div><details><summary>Adicionar vários colaboradores</summary><div id="teamPick"></div></details>':'')+
 '<div id="people"></div><div id="ownerSig"></div><details class="form-secondary"><summary>Opções do rascunho</summary>'+button('Salvar rascunho','saveDraft','','wide')+'</details><div class="record-actions"><div class="flex">'+button('Descartar','discardDraft','','delete-visible')+'<button class="primary" id="finishRecord">Finalizar '+icon('check')+'</button></div></div></form>',true);
 const form=$('#record');
 if(t==='INS'){
  const select=form.elements.equipment;
  select.onchange=()=>{const name=select.value;delete draft.inspectionCursor;delete draft.inspectionOpen;delete draft.inspectionFollowup;draft.items=(db.templates[name]??checks[name]??'').split('|').filter(Boolean).map(text=>({text,status:'',note:''}));drawItems();catalogPreview();drawFieldSuggestions()};
  drawItems()
 }
 if(['EPI','EST'].includes(t)){
  const itemControl=formControl(form,'item');let selectedItem=itemControl.value;itemControl.onchange=()=>{drawPrimaryDeliveryArt();if(selectedItem!==itemControl.value){if(selectedItem){form.elements.ca.value='';if(form.elements.size)form.elements.size.value=''}selectedItem=itemControl.value;invalidate();drawFieldSuggestions();queueCheckpoint()}};
 }
 if(t==='EPI'){
  form.elements.person.onchange=()=>{drawRecipient(form);delete draft.signature;draft.signers=active('COL').filter(c=>c.id===form.elements.person.value).map(c=>({id:c.id,name:c.f.name,job:c.f.job,reg:c.f.reg}));drawPeople()};
  drawRecipient(form);if(!draft.signers.length&&form.elements.person.value)form.elements.person.onchange();drawDelivery();decorateQuantity(form.elements.qty,'first');drawPrimaryDeliveryArt()
 }
 form.addEventListener('input',e=>{firstDeliveryUndo=null;compactDelivery();if(!e.target.closest?.('#who,#teamPick'))invalidate();clearFormIssue(e.target);syncConditionalFields();if(['ca','tag'].includes(e.target.name))drawFieldSuggestions();queueCheckpoint()});
 form.addEventListener('change',()=>{compactDelivery();syncConditionalFields();drawFieldSuggestions();queueCheckpoint()});
 if(['INS','EPI','EST'].includes(t)){catalogPreview();const el=formControl(form,t==='INS'?'equipment':'item');el.addEventListener?.('input',catalogPreview);el.addEventListener?.('change',catalogPreview)}
 if(form.ownerDocument&&['EPI','DDS','INS','NC'].includes(t)){
 const details=document.createElement('details');details.className='form-extras';
 details.innerHTML='<summary>Detalhes '+({EPI:'da entrega',DDS:'do DDS',INS:'da inspeção',NC:'do desvio'})[t]+'</summary>';
 form.insertBefore(details,$('#ownerSig'));
 for(const el of form.querySelectorAll('.context-details,.form-optional,#ownerSig,.form-secondary'))details.appendChild(el);
 if(draft.prev)details.open=true;
}
 drawPhotos();drawPeople();if(['DDS','PT','APR'].includes(t))drawTeamChoices();syncConditionalFields();drawFieldSuggestions();
 form.onsubmit=e=>{e.preventDefault();run(()=>finishForm())};syncFinishButton()
}
class FormIssue extends Error{
 constructor(message,field){super(message);this.field=field}
}
function issue(message,field){throw new FormIssue(message,field)}
function clearFormIssue(el){
 const box=$('#formIssue');if(box){box.hidden=true;box.textContent=''}
 el?.removeAttribute?.('aria-invalid')
}
function revealFormIssue(error){
 const el=typeof error.field==='string'?formControl($('#record'),error.field):error.field;
 const box=$('#formIssue');
 if(!box)return notice(error.message);
 box.textContent=error.message;box.hidden=false;
 if(el){
  const line=el.closest?.('.epi-line');if(line?.classList.contains('collapsed'))line.querySelector('.item-summary').click();let section=el.closest?.('details');
  while(section){section.open=true;section=section.parentElement?.closest('details')}
  el.setAttribute?.('aria-invalid','true');el.focus?.({preventScroll:true});el.scrollIntoView?.({block:'center',behavior:'auto'});
 }else box.scrollIntoView?.({block:'center',behavior:'auto'})
}
function formValidation(form,f,t){
 for(const el of form.querySelectorAll('input,select,textarea')){
  if(el.disabled||!el.required&&!el.value)continue;
  const label=el.name?labels[el.name]||el.name:labels[el.dataset?.key]||'Campo do formulário';
  if(el.required&&!String(el.value||'').trim())issue('Preencha: '+label+'.',el);
  if(el.validity&&!el.validity.valid)issue('Confira: '+label+'. Informe um valor válido.',el);
 }
 for(const k of ['date','due','start'])if(f[k]&&!validDate(f[k]))issue('Informe uma data válida em '+labels[k]+'.',k);
 if(t==='DDS'&&!validQty(f.duration))issue('Informe a duração do DDS em minutos inteiros.','duration');
 if(t==='COL'&&f.reg&&active(t).some(r=>normalized(r.f.reg)===normalized(f.reg)&&r.id!==draft.prev&&r.id!==draft.id))issue('Matrícula já cadastrada. Confira o cadastro existente.','reg');
}
function invalidate(){
 if(draft.signature||draft.signers.some(s=>s.sig)){
  delete draft.signature;draft.signers.forEach(s=>delete s.sig);drawPeople();notice('Conteúdo alterado. Recolha as assinaturas.')
 }
}
function drawItems(){
 const total=draft.items.length,answered=draft.items.filter(it=>it.status).length;
 $('#extra').innerHTML=(total?button((!answered?'Iniciar inspeção':answered===total?'Revisar inspeção':'Continuar inspeção')+' • '+answered+'/'+total+' '+icon('arrow'),'begin','','wide light'):'')+
 '<details '+(!total||draft.items.some(i=>!i.text)?'open':'')+'><summary>Editar itens e modelo</summary>'+draft.items.map((it,i)=>'<div class="box"><textarea aria-label="Item" data-i="'+i+'">'+html(it.text)+'</textarea><select data-status="'+i+'"><option value="">Avaliar</option>'+options(['Conforme','Não conforme','Não aplicável'],it.status)+'</select><input placeholder="Observação" value="'+html(it.note)+'" data-note="'+i+'"><input placeholder="Ação corretiva (opcional)" value="'+html(it.action||'')+'" data-action="'+i+'">'+button('Remover','rmItem',i,'light')+'</div>').join('')+'<div class="flex">'+button('Adicionar item','addItem')+button('Salvar modelo','template')+'</div></details>';
 $('#extra').oninput=e=>{let d=e.target.dataset;for(let k of ['i','status','note','action'])if(d[k]!=null)draft.items[d[k]][k==='i'?'text':k]=e.target.value;syncFinishButton()};syncFinishButton()
}
function drawPeople(){
 $('#people').innerHTML=(draft.t==='DDS'?'<p>Declaro que participei do DDS registrado acima.</p>':draft.t==='EPI'?'<h2>Recebimento</h2>':'')+
 (draft.signers.length?'<h2>'+draft.signers.filter(s=>s.sig).length+' de '+draft.signers.length+' assinaturas</h2>':'')+draft.signers.map((s,i)=>'<div class="box"><b>'+html(s.name)+'</b><small>'+html(s.job)+' • '+html(s.reg)+'</small>'+(s.sig?'<img class="sig" src="'+s.sig+'">':'')+'<div class="flex">'+button(s.sig?'Refazer assinatura':'Assinar','sign',i,'light')+(draft.t==='EPI'?'':button('Remover','rmPerson',i,'light'))+'</div></div>').join('');
 syncFinishButton();
 $('#ownerSig').innerHTML=(draft.t==='PT'?'<h2>Assinatura do responsável</h2>':'<details '+(draft.signature?'open':'')+'><summary>Assinatura do responsável (opcional)</summary>')+(draft.signature?'<img class="sig" src="'+draft.signature+'">':'')+button(draft.signature?'Refazer assinatura':'Assinar como responsável','sign','owner')+(draft.t==='PT'?'':'</details>')
}
function signature(i){
 clearUsageTip();
 const dlg=$('#basic'),s=i==='owner'?null:draft.signers[i];
 dlg.className='signature-dialog';dlg.oncancel=null;dlg.removeAttribute('aria-labelledby');dlg.setAttribute('aria-label','Coleta de assinatura');
 dlg.innerHTML='<h2>'+html(s?s.name:$('#record').elements.owner.value)+'</h2><p>Assine no espaço abaixo</p><canvas width="900" height="390"></canvas><div class="flex">'+button('Cancelar','cancel')+button('Limpar','sign',i)+'<button type="button" id="accept" class="primary">Confirmar</button></div>';
 if(!dlg.open)dlg.showModal();
 const c=$('canvas'),ctx=c.getContext('2d');ctx.lineWidth=4;ctx.lineCap='round';ctx.strokeStyle='#142945';
 let length=0,lastPoint;
 function xy(e){const b=c.getBoundingClientRect();return [(e.clientX-b.left)*c.width/b.width,(e.clientY-b.top)*c.height/b.height]}
 c.onpointerdown=e=>{c.setPointerCapture(e.pointerId);lastPoint=xy(e);ctx.beginPath();ctx.moveTo(...lastPoint)};
 c.onpointermove=e=>{if(!lastPoint)return;let p=xy(e);length+=Math.hypot(p[0]-lastPoint[0],p[1]-lastPoint[1]);lastPoint=p;ctx.lineTo(...p);ctx.stroke()};
 c.onpointerup=c.onpointercancel=()=>lastPoint=null;
 $('#accept').onclick=()=>{if(length<32){notice('Assine no espaço indicado antes de confirmar.');return}const data=c.toDataURL();if(s)s.sig=data;else draft.signature=data;dlg.close();drawPeople();queueCheckpoint(true)}
}
function drawPhotos(){
 $('#photos').innerHTML=draft.photos.map((p,i)=>'<div class="box">'+(p.pdf?html(p.name):button('<img class="pic" loading="lazy" decoding="async" src="'+p.data+'" alt="Ampliar evidência">','photo',i,'photo-button'))+'<small>'+html(p.name||'Evidência')+' · '+Math.max(1,Math.round(p.data.length*.75/1024))+' KB</small>'+'<input data-caption="'+i+'" value="'+html(p.caption)+'" placeholder="Legenda, local ou identificação">'+button('Remover','rmPhoto',i,'light')+'</div>').join('');
 $('#photos').oninput=e=>draft.photos[e.target.dataset.caption].caption=e.target.value
}
function imageOf(src){return new Promise((ok,fail)=>{let im=new Image;im.onload=()=>ok(im);im.onerror=()=>fail(Error('Imagem inválida.'));im.src=src})}
async function jpeg(src,max=1600,quality=.85){
 let im=await imageOf(src),scale=Math.min(1,max/Math.max(im.width,im.height)),c=document.createElement('canvas');
 c.width=Math.round(im.width*scale);c.height=Math.round(im.height*scale);let ctx=c.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,c.width,c.height);ctx.drawImage(im,0,0,c.width,c.height);return c.toDataURL('image/jpeg',quality)
}
const base64Valid=v=>typeof v==='string'&&/^[A-Za-z0-9+/=]+$/.test(v);
function validEvidence(p){
 const img=v=>typeof v==='string'&&/^data:image\/(png|jpeg);base64,[A-Za-z0-9+/=]+$/.test(v);
 return !!p&&(p.pdf?base64Valid(p.data):img(p.data))&&(!p.original||base64Valid(p.original)&&typeof p.originalType==='string'&&p.originalType.length<=100)
}
async function fileEvidence(f,caption='',forcePdf=false){
 if(!f||!f.size||f.size>15000000)throw Error('Escolha um arquivo válido de até 15 MB.');
 const raw=new Uint8Array(await f.arrayBuffer()),pdf=dec.decode(raw.subarray(0,5))==='%PDF-';
 if(forcePdf&&!pdf)throw Error('O arquivo não é um PDF.');
 const entry={pdf,name:f.name||'Evidência',caption,at:new Date().toLocaleString('pt-BR')};
 if(pdf)return {...entry,data:b64(raw)};
 const url=URL.createObjectURL(f);
 try{return {...entry,data:await jpeg(url,2048,.90),original:b64(raw),originalType:typeof f.type==='string'?f.type.slice(0,100):''}}
 finally{URL.revokeObjectURL(url)}
}
function pick(kind,index=null){
 const editing=draft?.id,caption=index===null?'':'Item '+(index+1)+' • '+draft.items[index].text;
 const el=document.createElement('input');el.type='file';el.accept=kind==='attach'?'application/pdf':'image/*';
 if(kind==='camera')el.setAttribute('capture','environment');if(kind==='gallery')el.multiple=true;
 el.onchange=()=>run(async()=>{
  const files=[...el.files];if(!files.length)return;
  if(kind!=='logo'&&(!draft||draft.id!==editing))return notice('A ficha mudou. Selecione as evidências novamente.');
  if(files.length>10)throw Error('Selecione até 10 fotos de cada vez.');
  let added=0,skipped=0;
  for(const f of files){
   if(f.size>15000000){skipped++;continue}
   let evidence;
   try{
    if(kind==='logo'){const url=URL.createObjectURL(f);try{$('#brandImg').src=await jpeg(url);return}finally{URL.revokeObjectURL(url)}}
    evidence=await fileEvidence(f,caption,kind==='attach');
   }catch(e){if(kind==='logo')throw e;skipped++;continue}
   if(draft.photos.some(p=>(p.original||p.data)===(evidence.original||evidence.data)&&p.caption===caption)){skipped++;continue}
   invalidate();draft.photos.push(evidence);added++;
   // Persist each successfully processed evidence before beginning the next.
   drawPhotos();await flushCheckpoint();
  }
  if(index!==null&&$('#inspection').open&&inspectionIndex===index)$('#photoState').textContent=added?added+' evidência(s) adicionada(s) ao item '+(index+1):'Nenhuma nova evidência';
  if(added||skipped)notice(added+' evidência(s) adicionada(s)'+(skipped?' • '+skipped+' ignorada(s): repetida, inválida ou acima de 15 MB.':''));
 });el.click()
}
async function saveRecord(final){
 const form=$('#record'),f=Object.fromEntries(new FormData(form));for(const k in f)f[k]=f[k].trim();
 const t=draft.t;
 if(!canCreateType(t))throw Error('Este tipo de registro não está mais disponível para edição.');
 for(const k of ['sourceCode','sourceId','completedAt','correction','verifiedBy','close',...activityKeys])if(draft.f[k])f[k]=draft.f[k];
 if(t==='NC')f.state=draft.f.state||'Em aberto';
 if(t==='EPI'&&!f.stockMode)f.stockMode=draft.f.stockMode||'direct';
 if(final){
  formValidation(form,f,t);
  if(t==='NC'&&draft.prev&&ncStage(get(draft.prev))==='Resolvido')throw Error('Desvio encerrado: preserve a verificação original.');
  if(t==='NC'&&ncStage(draft)!=='Em aberto'&&(!f.action||!f.assignee||!validDate(f.due)))throw Error('Mantenha ação, responsável e prazo nesta etapa.');
  if(t==='AGE'&&f.state==='Concluído'&&!f.completedAt)f.completedAt=new Date().toLocaleString('pt-BR');
  if(t==='AGE'&&f.state!=='Concluído')delete f.completedAt;
  if(t==='INS'){
   if(!draft.items.length||draft.items.some(i=>!i.text.trim()||!i.status))throw Error('Complete os itens da inspeção.');
   f.result=draft.items.some(i=>i.status==='Não conforme')?'Com não conformidades':draft.items.some(i=>i.status==='Conforme')?'Sem desvios registrados':'Sem itens aplicáveis'
  }
  if(['DDS','EPI','PT'].includes(t)&&(!draft.signers.length||draft.signers.some(s=>!s.sig)))throw Error(t==='EPI'?'Colete a assinatura do colaborador.':'Colete as assinaturas dos participantes.');
  if(t==='EPI'&&(draft.signers.length!==1||draft.signers[0].id!==f.person))throw Error('Selecione o colaborador e recolha sua assinatura.');
  if(t==='PT'&&!draft.signature)throw Error('Colete a assinatura do responsável.');
  if(['EPI','EST'].includes(t))validateMovements(t,f,draft.delivery||[],draft.prev);
  const warning=duplicateWarning(t,f,draft.prev,draft.id,draft.delivery||[]);
  if(warning&&!await ask('Conferir informações',warning,'Continuar','DOC'))return
 }
 form.inert=true;
 let r,linkedIssue;
 try{
 // A final tap captures the latest edit even if the regular debounce has not fired.
 await flushCheckpoint().catch(()=>{});
 const now=new Date().toLocaleString('pt-BR');
 r={...draft,f,final,alerts:Array.from(form.querySelectorAll('[data-day]:checked'),x=>Number(x.dataset.day)),cfg:{...db.cfg},issued:now,recordedAt:new Date().toISOString(),id:draft.id||crypto.randomUUID(),code:draft.code||nextRecordCode(t),rev:draft.prev?get(draft.prev).rev+1:1};
 if(final){delete r.inspectionCursor;delete r.inspectionOpen;if(t==='INS'&&f.result==='Com não conformidades'){const extra=r.inspectionFollowup||{};if(extra.assignee?.trim())f.followupAssignee=extra.assignee.trim();if(validDate(extra.due))f.followupDue=extra.due;}delete r.inspectionFollowup;}
 if(t==='REL')r.metrics=recordTypes().map(([k])=>k).filter(k=>k!=='REL').map(k=>[types[k],active(k).filter(x=>x.f.date.startsWith(f.month)&&(!f.site||x.f.site===f.site)).length]);
 delete r.hash;r.hash=await digest(JSON.stringify(r));
 const records=[r,...db.records.filter(x=>x.id!==r.id)];linkedIssue=await derivedIssue(r,records);if(linkedIssue)records.unshift(linkedIssue);
 await persist({...db,updated:now,records},true)
 }finally{form.inert=false}
 draft=null;detail(r.id);notice(linkedIssue?'Inspeção finalizada. Desvio vinculado criado em Minha rotina.':final?'Registro finalizado.':'Rascunho salvo.');if(r.f.due&&final&&!localStorage.getItem('askedNotifications'+uid)){localStorage.setItem('askedNotifications'+uid,'1');window.Device?.permission()}
}
