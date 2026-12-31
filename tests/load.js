// Run against both the unchanged baseline and current assets in fresh Chrome profiles.
(async()=>{
 const check=(value,msg)=>{if(!value)throw Error(msg)};
 const output=[];
 try{
  const modern=typeof readLocal==='function';
  const canvas=document.createElement('canvas');canvas.width=512;canvas.height=384;
  const ctx=canvas.getContext('2d'),pixels=ctx.createImageData(512,384);
  for(let i=0;i<pixels.data.length;i+=4)pixels.data.set([i%251,i%173,i%83,255],i);
  ctx.putImageData(pixels,0,0);
  const pictures=Array.from({length:6},(_,i)=>{
   ctx.fillText('Teste '+i,10,32);
   const data=canvas.toDataURL('image/jpeg',.87);
   return {data,original:data.split(',')[1],originalType:'image/jpeg',caption:'Teste '+i,at:today()}
  });
  for(const n of [300,1000,2000]){
   const email=n+'@example.org';
   uid=await digest(email);key=random(32);salt=b64(random(16));
   db={name:'Teste',email,cfg:initialConfig(),templates:{},records:[],prefs:{motion:false,tips:false}};
   for(let i=0;i<n;i++){
    const r={id:'r'+i,code:'SST-'+i,t:'AGE',final:true,rev:1,cfg:db.cfg,f:{title:(i%2?'Solda':'Inspeção')+' '+i,date:today(),time:'09:00'},items:[],photos:i<6?[pictures[i]]:[],signers:[]};
    r.hash=await digest(JSON.stringify(r));db.records.push(r)
   }
   const legacy=await seal(db,key,salt);
   await account(uid,legacy);
   const source=JSON.stringify(db.records);
   db=modern?(await readLocal(uid,legacy,key)).data:await unseal(legacy,key);
   await persist(db,false,true);
   const times={open:[],search:[],save:[],load:[],edit:[]};
   const initial=db.records[7];
   let nodes;
   for(let j=0;j<6;j++){
    let t=performance.now();
    page('Registros');void document.body.offsetHeight;
    times.open.push(performance.now()-t);nodes=document.querySelectorAll('*').length;
    $('#search').value='solda';t=performance.now();refresh();void document.body.offsetHeight;
    times.search.push(performance.now()-t);check(results.length===n/2,'busca');
    t=performance.now();await persist({...db,updated:String(j)},false,true);
    times.save.push(performance.now()-t);
    const edit={...initial,f:{...initial.f,title:initial.f.title+' edição '+j}};
    delete edit.hash;edit.hash=await digest(JSON.stringify(edit));
    const next={...db,records:db.records.map((r,i)=>i===7?(j%2?initial:edit):r)};
    t=performance.now();await persist(next,false,true);times.edit.push(performance.now()-t);
    t=performance.now();
    const pack=await account(uid);
    const read=modern?(await readLocal(uid,pack,key)).data:await unseal(pack,key);
    times.load.push(performance.now()-t);check(read.records[7].hash===next.records[7].hash,'reabrir histórico')
   }
   const median=a=>a.slice(1).sort((a,b)=>a-b)[2].toFixed(2);
   if(modern){
    check(nodes<1000,'DOM sem limite');
    turnPage('history:1');await navigateAction('detail',$('#results [data-act=detail]').dataset.v);await backPage();
    check($('#results [data-list]').dataset.index==='1'&&$('#search').value==='solda','retorno');
    await switchTab('Agenda');await switchTab('Registros');
    check($('#results [data-list]').dataset.index==='1'&&$('#search').value==='solda','abas');
    cleanupPage();
    $('#cleanList input').click();turnPage('clean0:1');$('#cleanList input').click();turnPage('clean0:0');
    check($('#cleanList input').checked&&cleanKeys.size===2,'seleção paginada');
    const current=await account(uid);
    const copy=await readLocal(uid,current,key);
    check(source===JSON.stringify(copy.data.records),'migração');
    const w={at:new Date().toISOString(),draft:{t:'DDS',items:[],signers:[],f:{title:'Auto'},photos:pictures.slice(0,2),alerts:[]}};
    await account(workKey(uid),await seal(w,key,salt));
    const originalAdd=IDBObjectStore.prototype.add;
    IDBObjectStore.prototype.add=function(){throw Error('Falha simulada')};
    let failed=false;
    try{await persist({...db,records:[{...db.records[0]},...db.records.slice(1)]},true,true)}
    catch(e){failed=e.message==='Falha simulada'}
    finally{IDBObjectStore.prototype.add=originalAdd}
    check(failed&&JSON.stringify((await readLocal(uid,await account(uid),key)).data.records)===source,'rollback');
    check(JSON.stringify(await unseal(await account(workKey(uid)),key))===JSON.stringify(w),'rascunho');
    const backup=await secureBackup(),restored=await unseal(backup,key);
    await validateBackup(restored);check(JSON.stringify(restored.records)===source,'backup');
    const changed={...db.records[7],f:{...db.records[7].f,title:'Correção'}};
    delete changed.hash;changed.hash=await digest(JSON.stringify(changed));
    await persist({...db,records:db.records.map((r,i)=>i===7?changed:r)},true,true);
    check(!(await account(workKey(uid))),'rascunho após confirmação');
    const edited=await readLocal(uid,await account(uid),key);
    check(JSON.stringify(edited.data.records)===JSON.stringify(db.records),'edição');
    check(edited.pages.pages[0].token===copy.pages.pages[0].token,'reescreveu evidência');
    await storePair(uid,backup,null);
    check(JSON.stringify((await readLocal(uid,await account(uid),key)).data.records)===source,'restauração');
   }
   output.push([n,nodes,...Object.values(times).map(median)])
  }
  await fetch('/result',{method:'POST',body:JSON.stringify(output)})
 }catch(e){await fetch('/result',{method:'POST',body:'FAIL '+e.stack})}
})();
