// Node 22+, no network. Test the same scripts delivered in the APK.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),z=require('node:zlib')
const root='app/src/main/assets/'
global.window=global;global.scrollTo=()=>{}
global.indexedDB={open(){return {}}}
global.document={documentElement:{dataset:{}},addEventListener(){},querySelector(k){return nodes[k]??={elements:{equipment:{},person:{},item:{}},value:"",addEventListener(){},querySelectorAll:()=>[]}}}
const nodes={}
global.localStorage={getItem:()=>'',setItem(){},removeItem(){}}
global.require=require
vm.runInThisContext(z.gunzipSync(fs.readFileSync(root+'vendor.js.gz')).toString())
for (const file of ['vault','forms','reports','interface','inspection','catalog','dialogs','agenda','flow','work','ddsdata','ddsdetail','ddsread','ddsvisual','dds','guide','fielddata','fieldguide','routine','acting','evidence','workspace','app'])vm.runInThisContext(fs.readFileSync(root+file+'.js','utf8'),{filename:file})
async function test(){
 const testSalt=b64(random(16)),k=await derive('teste-local-123',testSalt)
 const pack=await seal({nome:'Ensaio'},k,testSalt)
 assert.equal((await unseal(pack,k)).nome,'Ensaio')
 await assert.rejects(()=>unseal(pack,random(32)))
 assert.equal(shift('2027-01-01',-1),'2026-12-31')
 const cfg={company:'JMV Serviços Industriais Ltda.',brand:'JMV Soluções Industriais',address:'Matão, SP',color:'#304e79',cnpj:'15.568.755/0001-64',prefix:'SST'}
 db={name:'Teste',email:'teste@example.org',templates:{},records:[],cfg}
 applyPreferences();assert.equal(document.documentElement.dataset.theme,'dark');db.prefs={theme:'light'};applyPreferences();assert.equal(document.documentElement.dataset.theme,'light');db.prefs={};applyPreferences();
 assert.equal(formControl({elements:{item:()=>{},namedItem:()=>({value:'EPI'})}},'item').value,'EPI');
 assert.equal(fieldLessons.length,19);assert.equal(fieldNorms.length,18);assert.equal(fieldQuizItems.length,30);
 assert.equal(new Set(fieldLessons.map(x=>x.id)).size,19);assert.equal(new Set(fieldQuizItems.map(x=>x.id)).size,30);
 assert(fieldLessons.every(l=>l.intro.length>100&&l.risks.length>=3&&l.prevention.length>=3&&l.inspection.length>=3&&l.limit&&l.stop&&l.orient&&l.ppe&&l.consequences&&l.correct&&l.incorrect&&ddsRef(l.artCode)&&l.nrs.every(n=>fieldNorm(n))));
 assert(fieldQuizItems.every(q=>q.choices.length===3&&q.answer>=0&&q.answer<q.choices.length&&q.feedback&&fieldById(q.lesson)));
 assert(fieldNorms.every(n=>n.url.startsWith('https://www.gov.br/')&&n.version&&n.requirements&&n.example));
 assert(fieldNorm(10).version.includes('31/05/2027'));assert(fieldNorm(26).version.includes('2.770/2022'));
 assert.equal(fieldSearch('lixadeira')[0].id,'grinder');assert.equal(fieldSearch('troca de disco')[0].id,'grinder');assert.equal(fieldSearch('solda em altura')[0].id,'weld');assert(fieldSearch('solda em altura').some(l=>l.id==='height'));assert(fieldSearch('NR-35').some(l=>l.id==='height'));
 assert.equal(fieldContext('Lixadeira / esmerilhadeira'),'grinder');assert.equal(fieldContext('Máquina de solda'),'weld');assert.equal(fieldContext('Andaime'),'scaffold');
 assert(fieldVisualCases.every(q=>fieldScene(q.scene).includes('<svg')&&fieldScene(q.scene,true).includes('<svg')&&fieldScene(q.scene,true)!==fieldScene(q.scene)));
 assert(validFieldStudy(fieldDefault()));assert(!validFieldStudy({...fieldDefault(),quiz:{x:{attempts:1,correct:2}}}));
 assert(dayCases.length===16&&dayCases.every(x=>x.ids.every(fieldById)&&caseSteps(x).includes('Depois')));
 assert.equal(new Set(studyTracks.flatMap(t=>t[1].split(' '))).size,19);
 db.fieldPlans={[today()]:['high','lift']};assert(dayWarnings(planAt(today())).length>=3);await validateBackup(db);
 assert.deepEqual((await unseal(await seal(db,k,testSalt),k)).fieldPlans,db.fieldPlans);delete db.fieldPlans;
 assert(!validPlans({'2026-02-31':['lift']}));assert(!validPlans({[today()]:['invalid']}));
 const study={...fieldDefault(),favorites:['height'],completed:['grinder'],last:'height',history:[{id:'height',at:new Date().toISOString()}],quiz:{'q-height':{attempts:1,correct:1}},theme:'dark'};
 db.fieldStudy=study;await validateBackup(db);assert.deepEqual((await unseal(await seal(db,k,testSalt),k)).fieldStudy,study);delete db.fieldStudy;
 console.log('Guia de Campo: conteúdos, referências, pesquisa, exercícios e histórico OK');
 assert.equal(guideChapters.length,11);assert.equal(new Set(guideChapters.map(c=>c.id)).size,11);assert(guideChapters.every(c=>c.steps.length>=4&&c.example));
 const guideNow=10*GUIDE_DAY,guideDone={intro:'complete',introAt:guideNow,lastTipAt:0,seenTips:[]};
 assert.equal(selectUsageTip('home',guideDone,guideNow+GUIDE_DAY-1),null);
 const tip=selectUsageTip('home',guideDone,guideNow+GUIDE_DAY);assert(tip&&tip.id==='home-shortcuts');
 const seen={...guideDone,lastTipAt:guideNow+GUIDE_DAY,seenTips:[tip.id]};
 assert.equal(selectUsageTip('team',seen,seen.lastTipAt+GUIDE_GAP-1),null);
 assert.equal(selectUsageTip('team',seen,seen.lastTipAt+GUIDE_GAP,false),null);
 assert.equal(selectUsageTip('team',seen,seen.lastTipAt+GUIDE_GAP).id,'team-link');
 assert.notEqual(selectUsageTip('home',seen,seen.lastTipAt+GUIDE_GAP)?.id,tip.id);
 assert.equal(selectUsageTip('home',{...seen,seenTips:guideTips.map(t=>t.id)},seen.lastTipAt+GUIDE_GAP),null);
 assert(guideTips.every(t=>guideChapters.some(c=>c.id===t.chapter)));
 uid='guide-account-a';writeGuideState({...guideDone,step:2});assert.equal(guideState().intro,'complete');uid='guide-account-b';assert.equal(guideState().intro,'');uid=undefined;
 assert.equal(ddsTopics.length,300);assert.equal(new Set(ddsTopics.map(t=>t.id)).size,300);
 assert.equal(new Set(ddsTopics.map(t=>normalized(t.title))).size,300);
 assert.equal(ddsTopics.filter(t=>t.group==='height').length,40);
 assert.equal(new Set(ddsTopics.filter(t=>t.month).map(t=>t.month)).size,12);
 assert.equal(Object.keys(ddsDetail).length,300);
 for(const [g,map] of Object.entries(ddsVisualMap))assert.equal(map.split(' ').length,ddsTopics.filter(t=>t.group===g).length,g);
 const counts=ddsTopics.map(t=>ddsWordCount(t));
 assert(counts.every(n=>n>=500&&n<=1000));
 assert(ddsTopics.filter(t=>t.group==='height').every(t=>ddsWordCount(t)>=700));
 assert(ddsTopics.every(t=>ddsParts(t).length>=11&&ddsFigures(t).every(c=>{const r=ddsRef(c);return r&&fs.existsSync(root+r.file)})));
 assert(ddsBody(ddsTopics.find(t=>t.id==='height-01')).includes('EFEITO PÊNDULO'));
 assert(ddsTopics.every(t=>Object.entries(ddsPdfFigures(t)).every(([n,refs])=>ddsParts(t).some(([h])=>h.startsWith(n+'.'))&&refs.every(c=>ddsRef(c)))));
 console.log('DDS: '+counts.length+' artigos, '+Math.min(...counts)+'–'+Math.max(...counts)+' palavras, '+counts.reduce((a,b)=>a+b,0)+' palavras totais.');

 assert.equal(ddsMatches({q:'',group:'height',month:'',status:'unused'}).length,16);
 assert.equal(ddsCore.length,93);assert.equal(ddsCoreIds.size,93);assert.equal(new Set(ddsCore.filter(t=>t.month).map(t=>t.month)).size,12);assert(ddsFind('cal-01')&&!ddsAll().some(t=>t.id==='cal-01'));
 const chosen=ddsTopics.find(t=>t.group==='height');
 db.records=[{t:'DDS',id:'d',ddsTopic:chosen.id,f:{title:chosen.title},final:false}];
 assert.equal(ddsUsed(chosen).length,0);db.records[0].final=true;assert.equal(ddsUsed(chosen).length,1);
 db.records=[];db.ddsCustom=[];db.prefs={ddsFav:[chosen.id]};assert(ddsFavorite(chosen));await validateBackup(db);
 db.ddsCustom=[{id:'invalid'}];await assert.rejects(()=>validateBackup(db));db.ddsCustom=[];
 for(const tab of ['Início','Ferramentas','Equipe','Registros','Conta','Agenda'])page(tab)
 for(const t of creatableTypes())startForm(t)
 assert(!creatableTypes().includes('PT'));assert(!recordTypes().some(([t])=>t==='PT'));assert.throws(()=>startForm('PT'));
 const f={date:'2026-12-23',time:'08:00',owner:'Equipe de teste',site:'Exemplo',title:'Demonstração • registro de presença',body:'Demonstração de formulário para validação. Não utilizar como registro de trabalho.',duration:'10'}
 const r={t:'DDS',f,cfg,code:'SST-DDS-00001',rev:1,issued:'23/12/2026, 08:05:00',items:[],signers:Array.from({length:23},(_,i)=>({name:'Participante de exemplo '+(i+1),job:'Exemplo',reg:'000'+i})),photos:[]}
 r.hash=await digest(JSON.stringify(r))
 assert(await checkHash(r))
 f.owner='Mudança';assert(!await checkHash(r));f.owner='Equipe de teste'
 db.records=[{id:'a',t:'EST',f:{item:'Luva',qty:10,ca:'1',movement:'Entrada'},final:true},{id:'b',t:'EPI',f:{item:'Luva',qty:3,ca:'1'},final:true},{id:'c',t:'EPI',f:{item:'Luva',qty:2,ca:'1'},prev:'b',final:false}]
 assert.equal(Object.values(stock())[0].total,7);db.records[2].final=true;assert.equal(Object.values(stock())[0].total,8)
 if(process.env.LOGO){
  jpeg=async()=>fs.readFileSync(process.env.LOGO)
  let data;sendFile=(name,v)=>{data=v}
  await report([r]);assert((await PDFLib.PDFDocument.load(data)).getPageCount()>=3)
  notice=()=>{};await verify(new Blob([data]));fs.writeFileSync('/tmp/demo.pdf',data)
  data[25]^=1;await assert.rejects(()=>verify(new Blob([data])));
  const topic=ddsTopics.find(x=>x.id==='height-01'),long={...r,ddsTopic:topic.id,ddsEdition:2,f:{...r.f,title:topic.title,body:ddsBody(topic)}};
  delete long.hash;long.hash=await digest(JSON.stringify(long));
  await report([long]);assert((await PDFLib.PDFDocument.load(data)).getPageCount()>=4);
  await verify(new Blob([data]));fs.writeFileSync('/tmp/dds-long.pdf',data);

 }
 console.log('OK')
 const captured=[]
 global.FormData=class extends Map{constructor(form){super(Object.entries(form.fields))}}
 ask=async()=>true
 const originalPersist=persist;persist=async (next,finishDraft)=>{db=next;if(finishDraft)await clearWorking()}
 db.records=[]
 function fill(fields){nodes['#record'].fields={date:'2026-12-23',owner:'Teste',time:'09:00',...fields}}
 startForm('COL');fill({reg:'8',name:'Exemplo',job:'Teste'});await saveRecord(true)
 const worker=db.records[0]
 startForm('AGE');fill({title:'NR-35',due:'2027-01-20',person:worker.id,state:'Pendente'});await saveRecord(true)
 assert.equal(pending().length,1)
 startForm('EST');fill({movement:'Entrada',item:'Luva',ca:'1',qty:'4'});await saveRecord(true)
 startForm('EPI');fill({person:worker.id,item:'Luva',ca:'1',qty:'2',stockMode:'stock'})
 await assert.rejects(()=>saveRecord(true))
 const img='data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+/aT8AAAAASUVORK5CYII='
 draft.signers=[{name:'Exemplo',id:worker.id,reg:'8',job:'Teste',sig:img}];draft.signature=img
 await saveRecord(true);assert.equal(Object.values(stock())[0].total,2)
 startForm('DDS');fill({title:'Teste',duration:'15',body:'Exemplo'});draft.signers=db.records[0].signers;draft.signature=img
 await saveRecord(true)
 const dds=db.records[0]
 startForm('DDS',dds);fill({...dds.f,revision:'Corrigir texto'});await saveRecord(false)
 assert.equal(active('DDS').length,1)
 startForm('DDS',db.records[0]);fill(db.records[0].f);draft.signers=dds.signers;draft.signature=img
 await saveRecord(true);assert.equal(active('DDS').length,1);assert.equal(active('DDS')[0].rev,2)
 const snapshot=await unseal(await seal(db,k,testSalt),k)
 await validateBackup(snapshot)
 assert.equal(snapshot.records.length,6)
 snapshot.catalog={equipment:{'Máquina especial':{photo:img}},epi:{'EPI extra':{photo:''}}};await validateBackup(snapshot);db=snapshot;assert(catalogList('equipment').includes('Máquina especial'));assert(productArt('equipment','Máquina especial').includes(img));snapshot.catalog.epi['EPI extra'].photo='https://invalid';await assert.rejects(()=>validateBackup(snapshot));snapshot.catalog.epi['EPI extra'].photo=''
 if(process.env.LOGO){const blob=fs.readFileSync(process.env.LOGO);jpeg=async()=>blob;sendFile=(name,v)=>captured.push(v);await report(snapshot.records);assert(captured[0].length>5000)}
 console.log('Fluxos de campo, backup e revisões OK')
 // Multiple PPE delivery: same CA aggregated, second line validated.
 startForm('EST');fill({movement:'Entrada',item:'Óculos',ca:'2',qty:'4'});await saveRecord(true)
 startForm('EPI');fill({person:worker.id,item:'Luva',ca:'1',qty:'1',stockMode:'stock'});
 draft.delivery=[{item:'Óculos',ca:'2',size:'Único',qty:'2'}];draft.signers=[{name:'Exemplo',id:worker.id,reg:'8',job:'Teste',sig:img}];draft.signature=img;
 await saveRecord(true);const multi=db.records[0];assert.equal(stock()['luva • 1'].total,1);assert.equal(stock()['óculos • 2'].total,2);
 assert.throws(()=>validateMovements('EPI',{item:'Óculos',ca:'2',qty:'2'},[{item:'Óculos',ca:'2',qty:'1'}]));
 if(process.env.LOGO){await report([multi],'save',{daily:today()});assert((await PDFLib.PDFDocument.load(captured.at(-1))).getPageCount()>=2)}
 // Direct delivery does not require inventory; recipient signature is still mandatory.
 startForm('EPI');fill({person:worker.id,item:'Capacete de segurança',ca:'123',qty:'1',stockMode:'direct'});
 draft.delivery=[{item:'Óculos incolor',ca:'456',size:'',qty:'2'}];
 draft.signers=[{name:'Exemplo',id:worker.id,reg:'8',job:'Teste',sig:img}];
 await saveRecord(true);assert.equal(db.records[0].f.stockMode,'direct');assert(!stock()['capacete de segurança • 123']);assert(!stock()['óculos incolor • 456']);
 const copied=repeatDeliveryData(db.records[0]);assert.deepEqual(copied.first,{item:'Capacete de segurança',ca:'123',size:'',qty:'1'});assert.equal(copied.extra[0].ca,'456');assert(!('person' in copied)&&!('signature' in copied));copied.extra[0].qty='99';assert.equal(db.records[0].delivery[0].qty,'2');
 assert(recentFieldRecords().includes(db.records[0]));
 assert.deepEqual(caSuggestions('Capacete de segurança'),['123']);assert(caSuggestions('Óculos incolor').includes('456'));
 assert(duplicateWarning('EPI',{item:'Óculos',ca:'2',size:'M'},null,null,[{item:'Óculos',ca:'2',size:'M'}]));
 assert.equal(duplicateWarning('EPI',{item:'Óculos',ca:'2',size:'M'},null,null,[{item:'Óculos',ca:'2',size:'G'}]),'');
 assert.throws(()=>validateMovements('EPI',{item:'Capacete',ca:'',qty:'1',stockMode:'direct'},[]));
 // An inspection with deviations generates a linked pending action; revisions don't duplicate an open action.
 startForm('INS');fill({equipment:'Esmerilhadeira',tag:'EQ1'});draft.items=[{text:'Proteção',status:'Não conforme',note:'Revisar',action:'Encaminhar para avaliação'}];await saveRecord(true);
 const issue=db.records[0],inspection=db.records[1];assert.equal(issue.t,'NC');assert.equal(issue.f.sourceCode,inspection.code);assert.equal(issue.f.due,'');assert(issue.f.action.includes('Encaminhar para avaliação'));assert(dueGroups().unscheduled.includes(issue));assert.equal(await derivedIssue(inspection,db.records),null);assert(equipmentTags('Esmerilhadeira','').includes('EQ1'));
 assert(/^[a-zA-Z0-9_-]+\.pdf$/.test(reportFileName([inspection],{},123)));
 assert.equal(originInspection(issue).id,inspection.id);assert(assetRecords(inspection).includes(inspection));assert.equal(assetIdentity({...inspection,f:{...inspection.f,site:'Outra unidade'}})===assetIdentity(inspection),false);
 assert(routineGroups().deviations.includes(issue));assert(!routineGroups().unscheduled.includes(issue));
 await assert.rejects(()=>transitionNC(issue,'Resolvido',{close:'Não verificado'}));
 await assert.rejects(()=>transitionNC(issue,'Em correção',{action:'Corrigir',assignee:'',due:today()}));
 const firstAct=await saveAct({kind:'Comunicação',body:'Solicitei correção',contact:'Encarregado',channel:'Presencial',commState:'Aguardando retorno',date:shift(today(),-1),time:'09:30'},issue);
 assert.equal(firstAct.f.commState,'Aguardando retorno');assert(firstAct.recordedAt);assert.equal(firstAct.signers.length,0);
 await assert.rejects(()=>saveAct({kind:'Cobrança',body:'Retorno',contact:'Encarregado',channel:'WhatsApp / mensagem',commState:'Confirmação documentada',reply:'Confirmado'},issue));
 const correcting=await transitionNC(issue,'Em correção',{action:'Corrigir proteção',assignee:'Manutenção',due:shift(today(),-1)});
 assert(routineGroups().late.includes(correcting));assert(routine().tasks.includes(correcting));assert.equal(routineGroups().late.filter(x=>x.code===issue.code).length,1);
 const testPDF=await PDFLib.PDFDocument.create();testPDF.addPage().drawText('Comprovante de teste isolado');const originalPDF=await testPDF.save();
 const testPhoto=bytes('/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAMCAgMCAgMDAgMDAwMDBAcFBAQEBAkGBwUHCgkLCwoJCgoMDREODAwQDAoKDhQPEBESExMTCw4UFhQSFhESExL/2wBDAQMDAwQEBAgFBQgSDAoMEhISEhISEhISEhISEhISEhISEhISEhISEhISEhISEhISEhISEhISEhISEhISEhISEhL/wAARCAAMAAwDASIAAhEBAxEB/8QAHwAAAQUBAQEBAQEAAAAAAAAAAAECAwQFBgcICQoL/8QAtRAAAgEDAwIEAwUFBAQAAAF9AQIDAAQRBRIhMUEGE1FhByJxFDKBkaEII0KxwRVS0fAkM2JyggkKFhcYGRolJicoKSo0NTY3ODk6Q0RFRkdISUpTVFVWV1hZWmNkZWZnaGlqc3R1dnd4eXqDhIWGh4iJipKTlJWWl5iZmqKjpKWmp6ipqrKztLW2t7i5usLDxMXGx8jJytLT1NXW19jZ2uHi4+Tl5ufo6erx8vP09fb3+Pn6/8QAHwEAAwEBAQEBAQEBAQAAAAAAAAECAwQFBgcICQoL/8QAtREAAgECBAQDBAcFBAQAAQJ3AAECAxEEBSExBhJBUQdhcRMiMoEIFEKRobHBCSMzUvAVYnLRChYkNOEl8RcYGRomJygpKjU2Nzg5OkNERUZHSElKU1RVVldYWVpjZGVmZ2hpanN0dXZ3eHl6goOEhYaHiImKkpOUlZaXmJmaoqOkpaanqKmqsrO0tba3uLm6wsPExcbHyMnK0tPU1dbX2Nna4uPk5ebn6Onq8vP09fb3+Pn6/9oADAMBAAIRAxEAPwD5vooor9VPz8//2Q==');
 const proof=await fileEvidence(new File([originalPDF],'comprovante.pdf',{type:'application/pdf'}),'Comprovante',true);
 const oldJpeg=jpeg;jpeg=async()=> 'data:image/jpeg;base64,'+b64(testPhoto);
 const photo=await fileEvidence(new File([testPhoto],'foto.jpg',{type:'image/jpeg'}),'Foto original');
 assert.deepEqual(bytes(photo.original),testPhoto);
 const follow=await saveAct({kind:'Cobrança',body:'Reiterei solicitação',contact:'Encarregado',channel:'WhatsApp / mensagem',commState:'Confirmação documentada',reply:'Retorno informado e comprovante anexado'},correcting,[proof,photo]);
 assert.equal(linkedActs(correcting).length,2);assert.equal(firstAct.f.commState,'Aguardando retorno');assert.equal(follow.f.linkedId,correcting.id);
 jpeg=oldJpeg;
 assert.equal(ncStage(correcting),'Em correção');assert.equal(correcting.prev,issue.id);assert(await checkHash(issue));assert(await checkHash(correcting));
 const verifying=await transitionNC(correcting,'Aguardando verificação',{correction:'Proteção substituída'});
 await assert.rejects(()=>transitionNC(verifying,'Resolvido',{close:''}));
 const returned=await transitionNC(verifying,'Em correção',{correction:'Ajuste ainda pendente'});
 const rechecked=await transitionNC(returned,'Aguardando verificação',{correction:'Ajuste realizado'});
 const resolved=await transitionNC(rechecked,'Resolvido',{close:'Correção verificada no local'});
 assert.equal(ncStage(resolved),'Resolvido');assert.equal(resolved.f.verifiedBy,db.name);assert.equal(originInspection(resolved).id,inspection.id);assert(!openDeviations().some(x=>x.code===issue.code));assert(!pending().some(x=>x.code===issue.code));assert(await checkHash(resolved));assert.equal(await derivedIssue(inspection,db.records),null);
 await validateBackup(await unseal(await seal(db,k,testSalt),k));assert(relatedPeople(worker).some(x=>x.t==='EPI'));
 assert.equal(linkedActs(resolved).length,2);assert(!routineGroups().late.some(x=>x.code===issue.code));
 assert(entries(resolved).some(([k,v])=>k==='Situação do desvio'&&v==='Resolvido'));
 assert(packageRecords(resolved).some(x=>x.id===inspection.id));assert(packageRecords(resolved).some(x=>x.id===firstAct.id));
 const storedJpeg=jpeg;jpeg=async()=>testPhoto;
 const bundle=await buildEvidencePackage(resolved);
 assert(bundle.manifest.records.some(x=>x.id===follow.id));assert(bundle.manifest.records.some(x=>x.id===issue.id));
 const proofEntry=bundle.manifest.records.find(x=>x.id===follow.id).evidence[0];assert.equal(proofEntry.sha256,await digest(originalPDF));assert.deepEqual(bundle.files.find(x=>x.name===proofEntry.path).data,originalPDF);
 const imageEntry=bundle.manifest.records.find(x=>x.id===follow.id).evidence[1];assert.deepEqual(bundle.files.find(x=>x.name===imageEntry.path).data,testPhoto);
 const reportFile=bundle.files.find(x=>x.name==='relatorio-e-historico.pdf').data;await verify(new Blob([reportFile]));
 const doc=await PDFLib.PDFDocument.load(reportFile);assert(doc.catalog.has(PDFLib.PDFName.of('Names')),'PDF attachment tree');const N=PDFLib.PDFName.of;const names=doc.catalog.lookup(N('Names')).lookup(N('EmbeddedFiles')).lookup(N('Names'));const spec=doc.context.lookup(names.get(1)),stream=spec.lookup(N('EF')).lookup(N('F'));assert.deepEqual(PDFLib.decodePDFRawStream(stream).decode(),originalPDF,'PDF embedded bytes equal original');assert(doc.getPageCount()>=bundle.manifest.records.length+2);
 // Parse actual ZIP local entries independently and verify their CRC and manifest hashes.
 const parts=zipStore(bundle.files,true);
 assert.deepEqual(new Uint8Array(await new Blob(parts).arrayBuffer()),bundle.zip);
 const viewZip=new DataView(bundle.zip.buffer);let atZip=0,nZip=0;
 while(viewZip.getUint32(atZip,true)===0x04034b50){const len=viewZip.getUint32(atZip+18,true),n=viewZip.getUint16(atZip+26,true),extra=viewZip.getUint16(atZip+28,true),name=dec.decode(bundle.zip.subarray(atZip+30,atZip+30+n)),start=atZip+30+n+extra,raw=bundle.zip.subarray(start,start+len);assert.equal(crc32(raw),viewZip.getUint32(atZip+14,true));const expected=bundle.files.find(x=>x.name===name);assert.deepEqual(raw,expected.data);atZip=start+len;nZip++}
 assert.equal(nZip,bundle.files.length);assert.equal(viewZip.getUint32(atZip,true),0x02014b50);const checkedZip=await verifyEvidenceZip(new Blob([bundle.zip]));assert.equal(checkedZip.root.id,resolved.id);const tampered=bundle.zip.slice();tampered[100]^=1;await assert.rejects(()=>verifyEvidenceZip(new Blob([tampered])));
 for(const item of bundle.manifest.files)assert.equal(await digest(bundle.files.find(x=>x.name===item.path).data),item.sha256);
 const restored=await unseal(await seal(db,k,testSalt),k);await validateBackup(restored);assert.deepEqual(restored.records.find(x=>x.id===follow.id).photos,[proof,photo]);assert(await checkHash(restored.records.find(x=>x.id===firstAct.id)));
 if(process.env.TEST_ZIP)fs.writeFileSync(process.env.TEST_ZIP,bundle.zip);
 jpeg=storedJpeg;console.log('Atuação pessoal, PDFs com anexo real, ZIP íntegro, originais e restauração OK');
 
 
 // Real dates / recurring alerts + fast completion with history.
 startForm('AGE');fill({title:'ASO',due:shift(today(),-1),state:'Pendente'});await saveRecord(true);
 const late=db.records[0];assert(dueGroups().late.includes(late));assert(reminderDates().has('after:'+late.f.due));
 await completeDue(late);assert(!pending().includes(late));assert(dueGroups().done.some(x=>x.code===late.code));
 assert(!reminderDates().has('after:'+late.f.due));
 // Checkpoint is sealed independently, recoverable, included in manual backup, removable.
 const memory=new Map();account=async(id,value)=>value?memory.set(id,value):memory.get(id);removeAccount=async id=>memory.delete(id);
 uid='test-account';key=k;salt=testSalt;startForm('DDS');fill({title:'Rascunho recuperável',body:'Texto'});draft.photos=[];await flushCheckpoint();
 const encrypted=memory.get(workKey(uid));assert(encrypted.data&&!JSON.stringify(encrypted).includes('recuperável'));
 assert.equal((await unseal(encrypted,k)).draft.f.title,'Rascunho recuperável');assert(validWork(working));
 draft=null;working=null;await loadWorking();assert.equal(working.draft.f.title,'Rascunho recuperável');
 const saved=await unseal(await secureBackup(),k);assert.equal(saved.working.draft.f.title,'Rascunho recuperável');await validateBackup(saved);
 await clearWorking();assert(!memory.has(workKey(uid)));assert.equal(working,null);
 // Legacy PT remains readable, exportable and validates in old backups.
 working={at:new Date().toISOString(),draft:{t:'PT',id:'legacy-pt',f:{title:'PT anterior',date:today(),owner:'Teste'},items:[],signers:[],photos:[],alerts:[]}};
 assert(validWork(working));await archiveRetiredWorking();
 const legacy=get('legacy-pt');assert(legacy&&!legacy.final&&await checkHash(legacy));assert(recordTypes().some(([t])=>t==='PT'));
 await validateBackup(db);assert.throws(()=>startForm('PT',legacy,true));assert.equal(working,null);
 detail(legacy.id);assert(!nodes.main.innerHTML.includes('data-act="edit"'));const savedShowSheet=showSheet;let opts='';showSheet=(title,body)=>{opts=body};recordOptions(legacy);showSheet=savedShowSheet;assert(opts.includes('data-act="preview"'));
 if(process.env.LOGO){await report([legacy]);assert(captured.at(-1).length>1000)}
 // Save and clear the autosave within one transaction. Simulate transaction failure.
 // Node mock has no IndexedDB. The real paged adapter runs in tests/load.js.
 writeLocal=async(next,finish)=>{const p=await seal(next,key,salt);if(finish)await storePair(uid,p,null);else await account(uid,p)};
 persist=originalPersist;
 let fail=false;storePair=async(id,p,w)=>{if(fail)throw Error('disco indisponível');memory.set(id,p);if(w)memory.set(workKey(id),w);else memory.delete(workKey(id))};
 startForm('DDS');fill({title:'Antes',body:'Texto',duration:'10'});await flushCheckpoint();
 fill({title:'Última edição',body:'Texto',duration:'10'});const last=await unseal(await secureBackup(),k);assert.equal(last.working.draft.f.title,'Última edição');
 const prior=memory.get(workKey(uid)),oldCount=db.records.length;
 fail=true;await assert.rejects(()=>saveRecord(false),/disco indisponível/);assert(draft&&working);assert.equal(memory.get(workKey(uid)),prior);assert.equal(db.records.length,oldCount);
 fail=false;await saveRecord(false);assert.equal(working,null);assert(!memory.has(workKey(uid)));assert.equal((await unseal(memory.get(uid),k)).records[0].f.title,'Última edição');
 console.log('Prazos, múltiplos EPIs, sugestões locais, recuperação atômica e PT legado OK')
 // Drive the actual restore action through authenticate and enter, using the isolated memory store.
 const backup=await secureBackup(),beforeRestore=await unseal(backup,k),file=new File([JSON.stringify(backup)],'teste.sst');
 applyPreferences=()=>{};startSessionHome=()=>{};ask=async()=>true;
 const form={fields:{file,pass:'senha-incorreta'}};
 await assert.rejects(()=>authenticate('restore',form));
 form.fields.pass='teste-local-123';
 await authenticate('restore',form);
 assert.equal(uid,await digest(beforeRestore.email));
 assert.deepEqual(db.records,beforeRestore.records);
 assert.equal(ncStage(get(resolved.id)),'Resolvido');assert.equal(linkedActs(get(resolved.id)).length,2);
 assert.deepEqual(get(follow.id).photos,[proof,photo]);
 assert(await checkHash(get(firstAct.id)));
 console.log('Ação real de restauração: senha incorreta rejeitada; histórico, anexos e evidências recuperados no armazenamento isolado.');
 // Trash metadata never mutates evidence, hashes or finalized revisions.
 const standalone={t:'DDS',id:'trash-final',code:'SST-DDS-90000',rev:1,final:true,f:{title:'Arquivo pessoal de teste',date:today()},items:[],photos:[],signers:[],alerts:[],cfg};
 standalone.hash=await digest(JSON.stringify(standalone));
 const deletable={...standalone,id:'trash-draft',code:'SST-DDS-90001',final:false};delete deletable.hash;deletable.hash=await digest(JSON.stringify(deletable));
 db.records.unshift(standalone,deletable);assert.equal(trashTargets(standalone).length,1);assert.equal(trashTargets(deletable).length,1);
 assert.equal(trashTargets(get(resolved.id)).length,0);
 const stamp=new Date().toISOString();db.trash=[{id:standalone.id,group:standalone.id,at:stamp},{id:deletable.id,group:deletable.id,at:stamp}];
 assert(validTrash(db));assert(!latest().some(r=>r.id===standalone.id));assert(await checkHash(standalone));assert(await checkHash(deletable));await validateBackup(db);
 const trashBackup=await unseal(await secureBackup(),key);assert.deepEqual(trashBackup.trash,db.trash);assert(validTrash(trashBackup));
 db.trash=db.trash.filter(x=>x.id!==standalone.id);assert(latest().some(r=>r.id===standalone.id));assert(await checkHash(standalone));
 db.records=db.records.filter(r=>r.id!==deletable.id);db.trash=[];db.erasedCodes=[deletable.code];assert(validTrash(db));assert.notEqual(nextRecordCode('DDS'),deletable.code);
 assert(!validTrash({...db,trash:[{id:'missing',group:'missing',at:stamp}]}));
 const sampleCleanup={records:[standalone,deletable],trash:[]};
 assert.deepEqual(afterDeletion(sampleCleanup,new Set([deletable.id])).records,[standalone]);
 assert.throws(()=>afterDeletion(sampleCleanup,new Set([standalone.id]),{...deletable,prev:standalone.id}));
 assert.throws(()=>afterDeletion({records:[standalone,{...deletable,prev:standalone.id}]},new Set([standalone.id])));
 assert.equal(sampleCleanup.records.length,2);
 console.log('Lixeira: arquivamento reversível, vínculos preservados, backup e integridade OK');
 
}
test().catch(e=>{console.error(e);process.exitCode=1})
