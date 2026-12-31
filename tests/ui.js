// Loaded only by the isolated test server. No test fixtures ship inside the APK.
(async()=>{
 const expect=(ok,why)=>{if(!ok)throw Error(why)};
 const fits=label=>expect(document.documentElement.scrollWidth<=innerWidth+1,label+' transbordou '+innerWidth);
 const click=async selector=>{
  const b=document.querySelector(selector);expect(b&&!b.disabled,'Botão indisponível '+selector);
  b.click();for(let i=0;i<12;i++)await Promise.resolve()
 };
 try{
  expect(typeof page==='function'&&document.querySelector('#login'),'Login não carregou');
  fits('login');
  expect(getComputedStyle(document.documentElement).colorScheme==='dark','tema escuro nativo');
  expect(document.documentElement.dataset.theme==='dark','tema escuro inicial');
  db={name:'Teste',email:'teste@example.org',cfg:{brand:'Organização de teste',site:'Obra',prefix:'SST'},templates:{},records:[]};
  // First login opens the guide once, with skip, replay, and chapter navigation.
  uid='ui-guide';localStorage.removeItem(guideKey());guideMemory.delete(guideKey());
  startSessionHome();expect($('#guide').open,'tutorial no primeiro acesso');
  expect($('#guideTitle').textContent==='Comece por aqui','primeiro capítulo');
  for(let i=0;i<guideChapters.length;i++){
   expect($('#guideTitle').textContent===guideChapters[i].title,'capítulo '+i);
   fits('tutorial '+i);const box=$('#guide').getBoundingClientRect(),footer=$('.guide-footer').getBoundingClientRect();
   expect(box.left>=-1&&box.right<=innerWidth+1&&footer.bottom<=box.bottom+1,'tutorial e botões cabem');
   expect($('.guide-scroll').clientHeight>40,'área de leitura acessível');
   if(i<guideChapters.length-1)$('#guide [data-guide=next]').click();
  }
  $('#guide [data-guide=next]').click();expect(!$('#guide').open&&guideState().intro==='complete','tutorial concluído');
  startSessionHome();expect(!$('#guide').open,'tutorial não reaparece no login');
  page('Conta');expect($('#usageTipsEnabled').checked,'dicas ativadas inicialmente');
  $('[data-act=guide]').click();await Promise.resolve();await Promise.resolve();
  expect($('#guide').open,'rever tutorial nas configurações');
  $('#guideJump').value='epi';$('#guideJump').dispatchEvent(new Event('change'));expect($('#guideTitle').textContent==='Registre a entrega de EPI','índice de capítulos');
  nativeBack();expect(!$('#guide').open&&guideState().intro==='complete','voltar não altera conclusão');
  uid='ui-guide-skip';startSessionHome();expect($('#guide').open,'conta diferente abre guia');
  $('#guide [data-guide=next]').click();$('#guide [data-guide=close]').click();expect(guideState().intro==='skipped','pular tutorial');
  startSessionHome();expect(!$('#guide').open,'pular respeitado');
  writeGuideState({...guideState(),introAt:Date.now()-3*GUIDE_DAY,lastTipAt:0,seenTips:[]});
  document.activeElement?.blur();for(let i=0;i<16;i++)await Promise.resolve();expect(showUsageTip(),'dica após espera inicial: '+JSON.stringify({running,context:tipContext(),dialog:document.querySelector('dialog[open]')?.id,banner:$('#banner').textContent,toast:$('#toast').textContent,visibility:document.visibilityState}));expect(!$('#usageTip').hidden,'dica não modal');
  fits('dica de uso');expect(guideState().seenTips.length===1,'dica registrada');
  clearUsageTip();expect(!showUsageTip(),'intervalo impede repetição');
  db.prefs={tips:false};writeGuideState({...guideState(),lastTipAt:0,seenTips:[]});
  expect(!showUsageTip(),'preferência desativa dica');db.prefs={};clearUsageTip();
  const beforeResetPersist=persist;
  db.prefs={theme:'light',tips:false,ddsFav:['height-01'],alertDays:[1],ddsFont:23};db.cfg.site='Obra';
  db.fieldStudy={...fieldDefault(),theme:'light',favorites:['grinder']};setInspectionAdvance(true);
  const preserved=db.records;page('Conta');persist=async next=>{db=next};
  await click('[data-act=resetPreferences]');await click('#basic [data-modal=cancel]');
  expect(db.cfg.site==='Obra'&&db.prefs.theme==='light'&&!$('#guide').open,'cancelar mantém preferências');
  await click('[data-act=resetPreferences]');await click('#basic [data-modal=ok]');
  expect($('#guide').open&&guideIndex===0&&tab==='Início'&&!db.cfg.site&&!autoInspectionAdvance&&document.documentElement.dataset.theme==='dark','restaurar padrões e tutorial');
  expect(db.records===preserved&&db.prefs.ddsFav[0]==='height-01'&&fieldStudy().favorites.includes('grinder')&&fieldStudy().theme==='dark'&&defaultAlerts().length===4,'preservar conteúdo e repor alertas');
  closeGuide(false);persist=beforeResetPersist;db.cfg.site='Obra';db.prefs={};delete db.fieldStudy;
  uid=undefined;
  page('Início');fits('início vazio');
  expect(routine().pct===0,'percentual sem registros');
  expect(!document.querySelector('header img')&&!document.querySelector('header').textContent.includes('JMV'),'marca própria');
  expect($('.greeting').textContent.includes('Obra'),'obra padrão');
  db.cfg.site='';page('Início');
  expect(!$('.greeting').textContent.includes('Organização')&&!$('.greeting').textContent.includes('Obra'),'nenhum local automático');
  expect($('.identity').textContent.includes('SST Campo')&&document.querySelectorAll('.quick-start').length===4,'marca e ações');
  await click('nav [data-v=Agenda]');
  expect(document.querySelectorAll('.calendar small').length===7,'dias da semana');
  expect($('.picked').dataset.v===today(),'hoje marcado');
  await click('.calendar button');
  expect($('.picked').dataset.v.endsWith('01'),'seleção de dia');
  await click('[data-act=agendaOptions]');
  await click('[data-act=today]');
  expect($('.picked').dataset.v===today(),'retorno a hoje');
  await click('nav [data-v="Início"]');
  db.records=Array.from({length:12},(_,i)=>({id:String(i),code:'T-'+i,rev:1,t:'AGE',f:{date:today(),due:today(),state:i<8?'Concluído':'Pendente',title:'Integração '+i},final:true,items:[],photos:[],signers:[]}));
  page('Início');fits('início');
  expect(routine().pct===67&&document.querySelectorAll('main .home-priorities .row').length<=2,'pendências prioritárias');
  await click('nav [data-v=Registros]');await click('[data-act=create]');expect($('#sheet').open,'menu de registro');
  expect(getComputedStyle($('#sheet'),'::backdrop').backdropFilter.includes('blur'),'desfoque');
  expect(document.querySelectorAll('#sheet .sheet-link').length>=5,'atalhos');
  expect($('.drawer').scrollWidth<=$('.drawer').clientWidth+1,'largura menu');
  backPage();expect(!$('#sheet').open,'voltar');
  await click('.bell');expect($('#sheetTitle').textContent==='Notificações','avisos');
  await click('#sheet .close');
  await click('.avatar');await click('#sheet [data-v=Conta]');
  expect(document.documentElement.dataset.theme==='dark','tema escuro na conta');
  await click('nav [data-v="Início"]');await click('main [data-act=new][data-v=INS]');
  const form=$('#record');
  form.elements.equipment.selectedIndex=1;
  form.elements.equipment.dispatchEvent(new Event('change'));
  form.elements.tag.value='EQ-014';
  await click('[data-act=begin]');
  expect($('#inspection').open&&$('#inspection').scrollWidth<=$('#inspection').clientWidth+1,'inspeção');
  await click('.choice[data-v="1"]');
  expect(!$('#reason').hidden&&!$('#correctiveAction').hidden,'observação e ação corretiva');
  const beforeGuide=draft,idxBefore=inspectionIndex;await click('#inspection [data-act=fgOpen]');expect($('#fieldGuide').open&&$('#inspection').open&&$('#fieldResults').textContent.includes('Corte e lixamento'),'consulta contextual em inspeção');nativeBack();expect(!$('#fieldGuide').open&&$('#inspection').open&&draft===beforeGuide&&inspectionIndex===idxBefore,'retorna ao mesmo item');
  $('#correctiveAction textarea').value='Encaminhar';$('#correctiveAction textarea').dispatchEvent(new Event('input'));
  await click('.evidence');expect(!$('#sources').hidden,'opções de evidência');await click('.evidence');
  $('#reason textarea').value='Teste';$('#reason textarea').dispatchEvent(new Event('input'));
  await click('[data-act=nextItem]');await click('[data-act=prevItem]');
  expect($('#reason textarea').value==='Teste'&&$('#correctiveAction textarea').value==='Encaminhar','anotação e ação preservadas');
  for(let i=0;i<draft.items.length;i++){
   if(i)await click('.choice[data-v="0"]');
   await click('[data-act=nextItem]')
  }
  expect(!$('#inspection').open&&draft.items[0].status==='Não conforme'&&draft.items.every(i=>i.status),'itens');
  fits('ficha');
  await click('[data-act=begin]');$('#inspectionAuto').checked=true;$('#inspectionAuto').dispatchEvent(new Event('change'));
  inspectionIndex=1;paintInspection(1);if(draft.items.length>2){await click('.choice[data-v="0"]');expect(inspectionIndex===2,'avanço automático');}
  $('#inspectionAuto').checked=false;$('#inspectionAuto').dispatchEvent(new Event('change'));exitInspection();
  await click('[data-act=pickProduct]');
  expect($('#sheet').open&&document.querySelectorAll('.catalog-card').length>=15,'catálogo de equipamentos');
  $('#catalogSearch').value='solda';$('#catalogSearch').dispatchEvent(new Event('input'));
  expect(document.querySelectorAll('.catalog-card').length===1,'busca de equipamento');
  await click('.catalog-card');
  expect(form.elements.equipment.value==='Máquina de solda'&&document.querySelector('.product-preview .catalog-art,.product-preview .field-product-photo'),'seleção ilustrada');
  await backPage();expect(!draft&&!$('#basic').open,'retorno sem confirmação repetitiva');
  catalogPage('epi');fits('catálogo EPI');
  expect(document.querySelectorAll('.catalog-card').length>=24,'EPIs ilustrados');
  page('Conta');fits('configurações');
  dueCenter('today');fits('central de prazos');
  expect($('#dueResults').textContent.includes('Hoje'),'central de vencimentos');
  $('#dueFilter').value='done';$('#dueFilter').dispatchEvent(new Event('change'));expect($('#dueResults').textContent.includes('Concluídos'),'filtro concluídos');
  page('Início');startForm('EPI');await click('[data-act=addDelivery]');
  expect(document.querySelectorAll('.delivery-line').length===1,'vários EPIs');expect($('#record').elements.stockMode.value==='direct'&&$('#record').elements.qty.value==='1','entrega direta');expect($('.delivery-line select').options.length>=24,'seletor de EPI adicional');fits('entrega múltipla');
  expect($('#deliveryCount').textContent==='2 item(ns)'&&$('.epi-line-fields').children.length===2,'lista compacta');await click('[data-act=quantity][data-v="first|1"]');expect($('#record').elements.qty.value==='2','incremento de quantidade');await click('[data-act=quantity][data-v="first|-1"]');expect($('#record').elements.qty.value==='1','decremento de quantidade');
  expect($('.record-actions').getBoundingClientRect().bottom<=innerHeight+2&&$('.record-actions').getBoundingClientRect().top>=0,'salvar e finalizar acessíveis');
  await click('[data-act=rmDelivery]');expect(!document.querySelector('.delivery-line'),'remover EPI adicional');
  expect($('#toast [data-act=undoRemoval]'),'desfazer remoção disponível');await click('#toast [data-act=undoRemoval]');expect(document.querySelector('.delivery-line'),'desfazer recupera EPI');
  await click('[data-act=rmDelivery]');
  $('#record').requestSubmit();for(let i=0;i<16;i++)await Promise.resolve();
  expect(!$('#formIssue').hidden&&!$('#basic').open,'validação inline sem pop-up');expect($('#record').elements.person.getAttribute('aria-invalid')==='true','campo indicado');
  page('Início');startForm('AGE');expect($('#reminderFields').hidden,'lembretes condicionais');
  $('#record').elements.due.value=today();$('#record').elements.due.dispatchEvent(new Event('input',{bubbles:true}));expect(!$('#reminderFields').hidden,'antecedência aparece com prazo');
  startForm('NC');expect($('#record').elements.state.type==='hidden'&&$('.nc-form-state').textContent.includes('Em aberto'),'situação não é alterada por seleção livre');expect($('#record').elements.assignee&&!$('#record').elements.due.required,'responsável disponível e prazo não inventado');
  page('Início');
  db.records.push(...[1,2].map(i=>({id:'C'+i,code:'COL-'+i,rev:1,t:'COL',f:{name:'Colaborador '+i,job:'Função',reg:'M'+i,date:today()},final:true,items:[],photos:[],signers:[]})));
  const original={id:'repeat-source',t:'EPI',code:'SST-EPI-1',rev:1,final:true,f:{person:'C1',item:'Óculos incolor',ca:'123',qty:'2',size:'M',stockMode:'direct',date:today()},delivery:[{item:'Luva de raspa',ca:'456',qty:'1',size:'G'}],items:[],photos:[],signers:[{id:'C1',name:'Colaborador 1',sig:'data:image/png;base64,AA=='}]};
  db.records.unshift(original);page('Início');expect($('.home-record[data-v="repeat-source"]'),'histórico recente na home');detail(original.id);
  await click('[data-act=repeatDelivery]');expect(draft.t==='EPI'&&formControl($('#record'),'item').value==='Óculos incolor'&&$('#record').elements.ca.value==='123'&&draft.delivery.length===1&&!draft.signers.length&&!$('#record').elements.person.value&&!draft.prev,'repetição independente sem assinatura: '+JSON.stringify({t:draft?.t,item:formControl($('#record'),'item')?.value,ca:$('#record')?.elements.ca?.value,delivery:draft?.delivery?.length,signers:draft?.signers?.length,person:$('#record')?.elements.person?.value,prev:draft?.prev}));
  expect($('.primary-delivery').classList.contains('collapsed')&&$('.primary-delivery .item-summary').textContent.includes('123'),'resumo do EPI com CA');await click('.primary-delivery .item-summary');expect(!$('.primary-delivery').classList.contains('collapsed'),'reabrir edição do EPI');
  formControl($('#record'),'item').value='Máscara de solda';formControl($('#record'),'item').dispatchEvent(new Event('change',{bubbles:true}));expect(!$('#record').elements.ca.value,'novo EPI não herda CA');page('Início');
  await act('new','DDS');fits('biblioteca DDS');expect($('#ddsResults').textContent.includes('93 tema(s)'),'93 temas');
 $('#ddsGroup').value='height';$('#ddsGroup').dispatchEvent(new Event('change'));expect($('#ddsResults').textContent.includes('16 tema(s)'),'altura');
 $('#ddsSearch').value='ancoragem';$('#ddsSearch').dispatchEvent(new Event('input'));expect(document.querySelectorAll('.dds-card').length>0,'busca DDS');
 await click('.dds-card');fits('leitura DDS');expect(document.querySelectorAll('#ddsReader .dds-section').length>=11,'seções extensas');
  expect(document.querySelectorAll('#ddsReader .dds-figure').length>=2,'ilustrações ao longo da leitura');
  expect(parseFloat(getComputedStyle($('#ddsReader .dds-section p')).fontSize)>=19,'fonte legível');
  expect($('.dds-reader').textContent.includes('Exemplo prático'),'texto completo');
  await click('[data-act=ddsPresent]');expect($('#ddsPresentation').open&&$('#ddsPresentation .dds-section')&&$('#ddsPresentation .dds-figure')&&!$('#ddsPresentation .dds-reading-tools'),'apresentação completa sem menus');
  fits('apresentação');nativeBack();expect(!$('#ddsPresentation').open&&$('#ddsReader'),'retorno à leitura');
  const jpegArt=await ddsImageJpeg('g12');expect(jpegArt.startsWith('data:image/jpeg'),'ilustração offline decodificada');
  const realPersist=persist;persist=async next=>{db=next};
  await click('[data-act=ddsFont][data-v="23"]');expect(parseFloat(getComputedStyle($('#ddsReader .dds-section p')).fontSize)===23,'ajuste da fonte');fits('DDS fonte grande');persist=realPersist;
 await click('[data-act=ddsUse]');expect(draft.ddsTopic&&$('#record').elements.body.value.includes('INTRODUÇÃO')&&$('#record').elements.body.value.split(/\s+/).length>=500,'tema transferido');fits('registro DDS');
 expect($('#teamPick'),'seleção múltipla DDS');$('#teamPick').closest('details').open=true;
  document.querySelectorAll('#teamPick input').forEach(x=>x.checked=true);
  await click('[data-act=addTeam]');expect(draft.signers.length===2,'dois participantes adicionados');fits('DDS');
  working={draft:{t:'DDS',f:{title:'Teste de recuperação'},items:[],signers:[],photos:[],alerts:[]},at:new Date().toISOString()};
  page('Início');expect($('.recovery-card'),'recuperação visível');await click('[data-act=resumeWorking]');expect($('#record').elements.title.value==='Teste de recuperação','rascunho recuperado');working=null;
  page('Conta');
  db.prefs={motion:false,blur:false};applyPreferences();
  expect(document.documentElement.dataset.motion==='off'&&document.documentElement.dataset.blur==='off','preferências aplicadas');
  db.prefs={theme:'light'};applyPreferences();
  expect(document.documentElement.dataset.theme==='light','tema claro global');
  for(const theme of ['dark','light']){
   db.prefs={theme};applyPreferences();
   for(const section of ['Início','Agenda','Equipe','Registros','Conta','Ferramentas']){
    page(section);fits(section+' '+theme);
    expect(getComputedStyle(document.documentElement).colorScheme.includes(theme),'esquema '+theme);
    if(section==='Conta')expect($('#preferences [name=theme]').value===theme,'seletor de tema');
   }
  }
  page('Ferramentas');const originalPersist=persist;persist=async next=>{db=next};
  await click('nav [data-act=fgRootOpen]');expect($('#fieldGuide').open,'guia na navegação');expect($('#fieldGuide .field-shortcuts')&&$('#fieldGuide [data-act=fgGlossary]'),'consulta por atividade e glossário');fits('guia');await click('#fieldGuide [data-act=fgGlossary]');expect($('#glossarySearch'),'glossário aberto');await click('#fieldGuide [data-act=fgBack]');
  $('#fieldSearch').value='solda em altura';$('#fieldSearch').dispatchEvent(new Event('input'));expect($('#fieldResults [data-act=fgQuick]')?.dataset.v==='weld'&&$('#fieldResults [data-v=height]'),'busca composta: solda e altura');$('#fieldSearch').value='lixadeira';$('#fieldSearch').dispatchEvent(new Event('input'));expect($('#fieldResults').textContent.includes('Quando interromper')&&$('#fieldResults').textContent.includes('Corte e lixamento'),'consulta imediata');
  await click('#fieldGuide [data-act=fgFavorite]');expect(fieldStudy().favorites.includes('grinder'),'favorito');
  await click('#fieldGuide [data-act=fgLesson]');expect(fieldStudy().last==='grinder'&&$('#fieldBody').textContent.includes('Limites da competência'),'aula e histórico');$('#fieldBody').scrollTop=240;fieldRememberPosition();const savedY=fieldStudy().positions.grinder;expect(savedY>0,'posição de leitura registrada');await click('#fieldGuide [data-act=fgBack]');await click('#fieldGuide [data-act=fgLesson]');expect(Math.abs($('#fieldBody').scrollTop-savedY)<3,'retoma ponto de leitura');
  await click('#fieldGuide [data-act=fgComplete]');expect(fieldStudy().completed.includes('grinder'),'conclusão');
  await click('#fieldGuide [data-act=fgTheme]');expect($('#fieldGuide').dataset.theme==='dark'&&document.documentElement.dataset.theme==='light','tema de leitura escuro isolado');
  await click('#fieldGuide [data-act=fgTab][data-v=norms]');await click('#fieldGuide [data-act=fgNorm][data-v="10"]');expect($('#fieldBody').textContent.includes('31/05/2027'),'versão e transição NR10');await click('#fieldGuide [data-act=fgBack]');expect($('#fieldGuide [data-act=fgNorm][data-v="10"]'),'botão voltar da NR');
  await click('#fieldGuide [data-act=fgTab][data-v=lessons]');await click('#fieldGuide [data-act=fgTab][data-v=quiz]');await click('#fieldGuide [data-act=fgQuiz][data-v=v-grinder]');expect($('#fieldGuide .field-scene svg'),'exercício ilustrado');await click('#fieldGuide [data-act=fgAnswer][data-v="0"]');expect(fieldStudy().quiz['v-grinder'].correct===1&&$('#fieldBody').textContent.includes('Resposta correta'),'feedback de exercício');
  fits('guia escuro');nativeBack();expect($('#fieldGuide').open&&$('#fieldBody').textContent.includes('Decisões em campo'),'voltar da simulação');await click('#fieldGuide [data-act=fgClose]');expect(!$('#fieldGuide').open&&document.querySelector('[data-act=fgRootOpen]'),'retorno às ferramentas');
  // Exercise real modal actions across all stages, without using permanent user data.
  const savedRecords=db.records;
  const inspected={id:'ui-asset',code:'UI-INS-1',rev:1,t:'INS',final:true,f:{date:today(),time:'08:00',site:'Obra A',owner:'Teste',equipment:'Esmerilhadeira',tag:'EQ-01',result:'Com não conformidades'},items:[{text:'Proteção',status:'Não conforme',note:'Revisar',action:'Corrigir'}],photos:[],signers:[]};
  const deviation={id:'ui-nc',code:'UI-NC-1',rev:1,t:'NC',final:true,f:{date:today(),time:'08:00',site:'Obra A',owner:'Teste',title:'Desvio de proteção',body:'Proteção',action:'',due:'',state:'Em aberto',sourceId:inspected.id,sourceCode:inspected.code},items:[],photos:[],signers:[],alerts:[]};
  db.records=[deviation,inspected,...savedRecords];page('Início');
  expect($('.priority-block').textContent.includes('Desvio de proteção'),'desvio priorizado');
  await click('.priority-block [data-act=detail]');expect(current.id===deviation.id,'acesso direto ao desvio');
  detail(deviation.id);await click('[data-act=followMenu]');expect($('[data-act=ncAdvance]')&&$('[data-act=detail][data-v=ui-asset]'),'vínculo da inspeção e ação');closeSheet();
  expect($('[data-act=actQuick]'),'atalho de atuação');await click('[data-act=recordOptions]');expect($('#sheet [data-act=evidencePackage]'),'pacote no menu contextual');closeSheet();
  const rapid=async(follow,values)=>{const pending=actQuick(current.id,follow);for(const [k,v] of Object.entries(values))$('#basic [name='+k+']').value=v;$('#basic [data-modal=ok]').click();await pending;fits('registro rápido')};
  await rapid(false,{body:'Orientação comunicada',contact:'Encarregado',channel:'Presencial'});expect(linkedActs(current).length===1&&linkedActs(current)[0].f.commState==='Aguardando retorno','comunicação sem retorno');
  await rapid(true,{body:'Nova cobrança',contact:'Encarregado',channel:'Telefone'});expect(linkedActs(current).length===2,'nova cobrança preserva primeira');expect(document.querySelectorAll('.event-row').length>=2,'eventos na linha do tempo');
  const stage=async(data,ret=false)=>{const pending=ncAdvance(current.id,ret);for(const [k,v] of Object.entries(data))$('#basic [name='+k+']').value=v;$('#basic [data-modal=ok]').click();await pending;fits('etapa do desvio')};
  await stage({action:'Corrigir proteção',assignee:'Manutenção',due:shift(today(),-1)});expect(ncStage(current)==='Em correção'&&routineGroups().late.some(x=>x.code===deviation.code),'etapa em correção e vencido');
  await stage({correction:'Proteção corrigida'});expect(ncStage(current)==='Aguardando verificação','etapa aguardando');
  await stage({close:'Verificação realizada no local'});expect(ncStage(current)==='Resolvido'&&!$('[data-act=ncAdvance]')&&linkedActs(current).length===2&&!routineGroups().late.some(x=>x.code===deviation.code),'encerramento verificado sem perda de histórico');diaryPage();expect($('#actResults').textContent.includes('Comunicação')&&$('#actResults').textContent.includes('Cobrança'),'diário integrado');fits('diário');
  equipmentHistory(inspected.id);expect($('[data-act=assetNew]')&&document.querySelector('main').textContent.includes('EQ-01'),'histórico por identificação');
  page('Registros');$('#search').value='Desvio';$('#search').dispatchEvent(new Event('input',{bubbles:true}));$('#kind').value='NC';$('#kind').dispatchEvent(new Event('input',{bubbles:true}));await click('#results [data-act=detail]');await backPage();expect($('#search').value==='Desvio'&&$('#kind').value==='NC','retorno preserva busca e filtro');
  // Actual archive/restore/purge actions with isolated records.
  const toArchive={id:'archive-ui',code:'UI-DOC-1',rev:1,t:'DOC',final:true,f:{date:today(),title:'Registro para arquivar'},items:[],photos:[],signers:[],alerts:[]};
  const toErase={...toArchive,id:'erase-ui',code:'UI-DOC-2',final:false};
  toArchive.hash=await digest(JSON.stringify(toArchive));toErase.hash=await digest(JSON.stringify(toErase));db.records.unshift(toArchive,toErase);
  detail(toArchive.id);await click('[data-act=recordOptions]');expect($('#sheet [data-act=trashRecord]'),'arquivamento contextual');closeSheet();
  const archive=moveToTrash(toArchive.id);$('#basic [data-modal=ok]').click();await archive;expect(isTrashed(toArchive)&&await checkHash(toArchive),'arquivado sem alteração');await click('#toast [data-act=restoreTrash]');expect(!isTrashed(toArchive)&&await checkHash(toArchive),'desfazer arquivamento');
  const trash=moveToTrash(toErase.id);$('#basic [data-modal=ok]').click();await trash;trashPage();expect($('[data-act=eraseDraft][data-v=erase-ui]'),'exclusão definitiva somente de rascunho');
  const erase=eraseDraft(toErase.id);$('#basic [data-modal=ok]').click();await erase;expect(!get(toErase.id)&&db.erasedCodes.includes(toErase.code),'rascunho excluído');
  db.records=savedRecords;db.trash=[];db.erasedCodes=[];
  persist=originalPersist;
  page('Ferramentas');expect(!document.querySelector('[data-act=new][data-v=PT]'),'PT não aparece nas ferramentas');
  page('Registros');expect(!Array.from($('#kind').options).some(x=>x.value==='PT'),'PT sem registro antigo não aparece no filtro');
  for(const t of creatableTypes()){startForm(t);fits(t)}
  page('Conta');uid='cleanup-test';const realAccount=account,realUnseal=unseal,realDerive=derive;
  persist=async (next,clear)=>{db=next;if(clear)working=null};
  working={draft:{t:'DDS',id:'auto-test',f:{title:'Automático'},signers:[],items:[]}};
  const remaining=db.records.length;await click('[data-act=cleanup]');fits('limpeza');
  const selected=document.querySelectorAll('#cleanList input');selected[0].click();selected[1].click();
  await click('[data-act=deleteSelection]');await click('#basic [data-modal=cancel]');expect(db.records.length===remaining&&working,'cancelar multiseleção');
  await click('[data-act=deleteSelection]');await click('#basic [data-modal=ok]');expect(db.records.length===remaining-1&&!working,'limpeza seletiva');
  account=async()=>({salt:'mock'});derive=async v=>v;unseal=async(p,v)=>{if(v!=='mock')throw Error()};
  const reset=resetLocal();$('#basic input').value='mock';$('#basic [data-modal=ok]').click();await reset;
  expect(!db.records.length&&db.name==='Teste'&&$('#guide').open,'recomeçar com tutorial');
  account=realAccount;derive=realDerive;unseal=realUnseal;persist=originalPersist;
  document.body.textContent='UI_PASS'
 }catch(e){document.body.textContent='UI_FAIL '+e.stack}
})()
