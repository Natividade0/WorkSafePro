'use strict';
// Um registro em edição por conta. A cópia de recuperação é criptografada
// separadamente, sem transformar um formulário incompleto em registro oficial.
let working=null,workTimer,workWrites=Promise.resolve(),lastWorkText='',workGeneration=0,committingDraft=false;
const workKey=id=>id+':working';
const canCheckpoint=()=>!!(db&&uid&&key&&salt);
function snapshotForm(){
 const form=$('#record');
 if(!draft||!form)return null;
 return JSON.parse(JSON.stringify({...draft,f:{...Object.fromEntries(Object.entries(draft.f).filter(([k])=>['sourceCode','sourceId','completedAt','correction','verifiedBy','close',...activityKeys].includes(k))),...Object.fromEntries(new FormData(form))},alerts:Array.from(form.querySelectorAll('[data-day]:checked'),x=>Number(x.dataset.day))}))
}
function setWorkStatus(text){
 const el=$('#workStatus');if(el)el.textContent=text
}
function queueCheckpoint(immediate=false){
 if(committingDraft||!canCheckpoint()||!draft||!$('#record'))return;
 setWorkStatus('Salvando automaticamente…');
 clearTimeout(workTimer);if(immediate){flushCheckpoint().catch(()=>{});return}workTimer=setTimeout(()=>flushCheckpoint().catch(()=>{}),220)
}
async function flushCheckpoint(){
 clearTimeout(workTimer);
 if(committingDraft||!canCheckpoint()||!draft||!$('#record'))return workWrites;
 const data=snapshotForm(),serialized=JSON.stringify(data);
 if(serialized===lastWorkText){await workWrites;setWorkStatus('Rascunho protegido automaticamente');return}
 const id=uid,k=key,s=salt,generation=workGeneration;
 const next={draft:data,at:new Date().toISOString()};
 lastWorkText=serialized;
 const write=workWrites.catch(()=>{}).then(async()=>{
  if(generation!==workGeneration)return;
  await account(workKey(id),await seal(next,k,s));
  if(generation===workGeneration){working=next;setWorkStatus('Rascunho protegido automaticamente')}
 });
 workWrites=write;
 try{await write}catch(e){if(generation===workGeneration){lastWorkText='';setWorkStatus('Não foi possível salvar automaticamente. Use Salvar rascunho.')}throw e}
}
async function clearWorking(){
 clearTimeout(workTimer);workGeneration++;lastWorkText='';
 await workWrites.catch(()=>{});
 if(canCheckpoint())await removeAccount(workKey(uid));
 working=null
}
function validWork(w){
 if(!w||typeof w.at!=='string'||!w.draft||!Object.hasOwn(types,w.draft.t))return false;
 const r=w.draft,img=v=>typeof v==='string'&&/^data:image\/(png|jpeg);base64,[A-Za-z0-9+/=]+$/.test(v);
 return !!r.f&&Object.values(r.f).every(v=>typeof v==='string')&&Array.isArray(r.items)&&Array.isArray(r.signers)&&Array.isArray(r.photos)&&Array.isArray(r.alerts)&&(!r.signature||img(r.signature))&&r.signers.every(s=>!s.sig||img(s.sig))&&r.photos.every(validEvidence)&&(!r.delivery||Array.isArray(r.delivery)&&r.delivery.every(isDeliveryLine))
}
async function loadWorking(){
 working=null;lastWorkText='';workGeneration++;
 const p=await account(workKey(uid));
 if(!p)return;
 try{
  const w=await unseal(p,key);
  if(!validWork(w))throw Error('Rascunho inválido');
  if(w.draft.id&&(get(w.draft.id)?.final||get(w.draft.id)&&isTrashed(get(w.draft.id)))){await removeAccount(workKey(uid));return}
  if(w.draft.prev&&!get(w.draft.prev)){await removeAccount(workKey(uid));return}
  working=w
 }catch(e){notice('A cópia automática não pôde ser recuperada. Os registros salvos estão disponíveis.')}
}
// Preserve a previously autosaved PT as a read-only draft, without recreating its form.
async function archiveRetiredWorking(show=false){
 if(!working||canCreateType(working.draft.t))return;
 const d=working.draft,existing=get(d.id),now=new Date().toLocaleString('pt-BR');
 if(existing?.final){await clearWorking();if(show)detail(existing.id);return}
 const r={...d,final:false,id:d.id||crypto.randomUUID(),cfg:d.cfg||{...db.cfg},issued:d.issued||now,code:d.code||nextRecordCode(d.t),rev:d.prev?(get(d.prev)?.rev||0)+1:d.rev||1};
 delete r.hash;r.hash=await digest(JSON.stringify(r));
 await persist({...db,updated:now,records:[r,...db.records.filter(x=>x.id!==r.id)]},true);
 if(show)detail(r.id);
}
function resumeWorking(){
 if(!working)return;
 if(!canCreateType(working.draft.t))return archiveRetiredWorking(true);
 const w=working;
 view='form';startForm(w.draft.t,w.draft,true);lastWorkText=JSON.stringify(w.draft);setWorkStatus('Rascunho recuperado');if(w.draft.t==='INS'&&w.draft.inspectionOpen&&w.draft.items.length&&w.draft.f.equipment&&w.draft.f.tag)beginInspection()
}
async function allowNewForm(){
 if(draft&&$('#record'))await flushCheckpoint();
 if(!working)return true;
 if(!canCreateType(working.draft.t)){await archiveRetiredWorking();return true}
 // Move the current recoverable draft into the ordinary history before making a new one.
 await resumeWorking();
 await saveRecord(false);
 return true
}
function recoveryCard(){
 if(!working)return '';
 const r=working.draft,n=r.items.filter(i=>i.status).length;
 return button('<span>'+icon(r.t)+' '+(canCreateType(r.t)?'Continuar rascunho':'Guardar rascunho antigo')+(r.t==='INS'&&r.items.length?' · '+n+' de '+r.items.length:'')+'</span><b>'+html(titleOf(r))+'</b>'+icon('arrow'),'resumeWorking','','recovery-card')+button(icon('trash')+' Descartar edição automática','discardRecovery','','delete-visible')
}
async function secureBackup(){
 // Inclui a cópia em edição, se houver, sem alterar o banco de registros.
 if(draft&&$('#record')&&!committingDraft)await flushCheckpoint();else await workWrites.catch(()=>{});
 const data={...db,fieldStudy:fieldStudy()};return seal(working?{...data,working}:data,key,salt)
}
function nativePause(){flushCheckpoint().catch(()=>{})}
async function nativeLock(){
 try{await flushCheckpoint()}catch(e){}
 if(window.Device?.locked)Device.locked();else location.reload()
}
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden')nativePause()});
