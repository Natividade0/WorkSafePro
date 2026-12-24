// Loaded only by the isolated test server. No test fixtures ship inside the APK.
(async()=>{
 const expect=(ok,why)=>{if(!ok)throw Error(why)};
 const fits=label=>expect(document.documentElement.scrollWidth<=innerWidth+1,label+' transbordou '+innerWidth);
 const click=async selector=>{
  const b=document.querySelector(selector);expect(b&&!b.disabled,'Botão indisponível '+selector);
  b.click();await Promise.resolve();await Promise.resolve()
 };
 try{
  expect(typeof page==='function'&&document.querySelector('#login'),'Login não carregou');
  fits('login');
  await click('[data-v=light]');
  expect(document.documentElement.dataset.theme==='light','tema claro');
  db={name:'Teste',email:'teste@example.org',cfg:{brand:'Organização de teste',site:'Obra',prefix:'SST'},templates:{},records:[]};
  page('Início');fits('início vazio');
  expect(routine().pct===0,'percentual sem registros');
  db.records=Array.from({length:12},(_,i)=>({id:String(i),code:'T-'+i,rev:1,t:'AGE',f:{date:today(),due:today(),state:i<8?'Concluído':'Pendente',title:'Integração '+i},final:true,items:[],photos:[],signers:[]}));
  page('Início');fits('início');
  expect($('.ring b').textContent==='67%'&&$('.daily-copy strong').textContent==='8 de 12','progresso');
  await click('.plus');expect($('#sheet').open,'menu fechado');
  expect(getComputedStyle($('#sheet'),'::backdrop').backdropFilter.includes('blur'),'desfoque');
  expect(document.querySelectorAll('#sheet .sheet-link').length===5,'atalhos');
  expect($('.drawer').scrollWidth<=$('.drawer').clientWidth+1,'largura menu');
  backPage();expect(!$('#sheet').open,'voltar');
  await click('.bell');expect($('#sheetTitle').textContent==='Notificações','avisos');
  await click('#sheet .close');
  await click('.avatar');await click('[data-v=dark]');
  expect(document.documentElement.dataset.theme==='dark','tema escuro');
  await click('nav [data-v="Início"]');await click('.plus');await click('#sheet [data-v=INS]');
  const form=$('#record');
  form.elements.equipment.selectedIndex=1;
  form.elements.equipment.dispatchEvent(new Event('change'));
  form.elements.tag.value='EQ-014';
  await click('[data-act=begin]');
  expect($('#inspection').open&&$('#inspection').scrollWidth<=$('#inspection').clientWidth+1,'inspeção');
  await click('.choice[data-v="1"]');
  expect(!$('#reason').hidden,'ação corretiva');
  $('#reason textarea').value='Teste';$('#reason textarea').dispatchEvent(new Event('input'));
  await click('[data-act=nextItem]');await click('[data-act=prevItem]');
  expect($('#reason textarea').value==='Teste','anotação perdida');
  for(let i=0;i<draft.items.length;i++){
   if(i)await click('.choice[data-v="0"]');
   await click('[data-act=nextItem]')
  }
  expect(!$('#inspection').open&&draft.items[0].status==='Não conforme'&&draft.items.every(i=>i.status),'itens');
  fits('ficha');
  for(const section of ['Agenda','Equipe','Registros','Conta','Ferramentas']){page(section);fits(section)}
  for(const t of Object.keys(types)){startForm(t);fits(t)}
  document.body.textContent='UI_PASS'
 }catch(e){document.body.textContent='UI_FAIL '+e.stack}
})()
