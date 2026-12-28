'use strict';
// Um registro em edição por conta. A cópia de recuperação é criptografada
// separadamente, sem transformar um formulário incompleto em registro oficial.
let working=null,workTimer,workWrites=Promise.resolve(),lastWorkText='',workGeneration=0;
const workKey=id=>id+':working';
const canCheckpoint=()=>!!(db&&uid&&key&&salt);
function snapshotForm(){
 const form=$('#record');
 if(!draft||!form)return null;
 return JSON.parse(JSON.stringify({...draft,f:{...Object.fromEntries(Object.entries(draft.f).filter(([k])=>['sourceCode','completedAt'].includes(k))),...Object.fromEntries(new FormData(form))},alerts:Array.from(form.querySelectorAll('[data-day]:checked'),x=>Number(x.dataset.day))}))
}
function setWorkStatus(text){
 const el=$('#workStatus');if(el)el.textContent=text
}
function queueCheckpoint(){
 if(!canCheckpoint()||!draft||!$('#record'))return;
 setWorkStatus('Salvando automaticamente…');
 clearTimeout(workTimer);workTimer=setTimeout(()=>flushCheckpoint().catch(()=>{}),450)
}
async function flushCheckpoint(){
 clearTimeout(workTimer);
 if(!canCheckpoint()||!draft||!$('#record'))return workWrites;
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
 return !!r.f&&Object.values(r.f).every(v=>typeof v==='string')&&Array.isArray(r.items)&&Array.isArray(r.signers)&&Array.isArray(r.photos)&&Array.isArray(r.alerts)&&(!r.signature||img(r.signature))&&r.signers.every(s=>!s.sig||img(s.sig))&&r.photos.every(p=>p.pdf?typeof p.data==='string'&&/^[A-Za-z0-9+/=]+$/.test(p.data):img(p.data))&&(!r.delivery||Array.isArray(r.delivery)&&r.delivery.every(isDeliveryLine))
}
async function loadWorking(){
 working=null;lastWorkText='';workGeneration++;
 const p=await account(workKey(uid));
 if(!p)return;
 try{
  const w=await unseal(p,key);
  if(!validWork(w))throw Error('Rascunho inválido');
  if(w.draft.id&&get(w.draft.id)?.final){await removeAccount(workKey(uid));return}
  if(w.draft.prev&&!get(w.draft.prev)){await removeAccount(workKey(uid));return}
  working=w
 }catch(e){notice('A cópia automática não pôde ser recuperada. Os registros salvos estão disponíveis.')}
}
function resumeWorking(){
 if(!working)return;
 const w=working;
 view='form';startForm(w.draft.t,w.draft,true);lastWorkText=JSON.stringify(w.draft);setWorkStatus('Rascunho recuperado')
}
async function allowNewForm(){
 if(!working)return true;
 const choice=await glassDialog({title:'Rascunho em andamento',message:'Existe uma ficha recuperável. Retome a edição para finalizar ou salvar, ou descarte somente as alterações automáticas.',image:'DOC',actions:[['cancel','Cancelar'],['discard','Descartar cópia','danger-button'],['resume','Retomar ficha','primary']]});
 if(choice==='resume'){resumeWorking();return false}
 if(choice==='discard'){await clearWorking();return true}
 return false
}
function recoveryCard(){
 if(!working)return '';
 return button(art('DOC')+'<span><b>Continuar rascunho</b><small>'+html(titleOf(working.draft))+' · '+new Date(working.at).toLocaleString('pt-BR')+'</small></span>'+icon('arrow'),'resumeWorking','','row recovery-card')
}
async function secureBackup(){
 // Inclui a cópia em edição, se houver, sem alterar o banco de registros.
 await workWrites.catch(()=>{});
 return seal(working?{...db,working}:db,key,salt)
}
function nativePause(){flushCheckpoint().catch(()=>{})}
async function nativeLock(){
 try{await flushCheckpoint()}catch(e){}
 if(window.Device?.locked)Device.locked();else location.reload()
}
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden')nativePause()});
