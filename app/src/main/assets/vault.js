'use strict';
const enc=new TextEncoder(),dec=new TextDecoder(),sub=crypto.subtle,random=n=>crypto.getRandomValues(new Uint8Array(n));
function bytes(s){const raw=atob(s),out=new Uint8Array(raw.length);for(let i=0;i<raw.length;i++)out[i]=raw.charCodeAt(i);return out}
function b64(v){let a=new Uint8Array(v),s='';for(let i=0;i<a.length;i+=32768)s+=String.fromCharCode(...a.subarray(i,i+32768));return btoa(s)}
async function digest(v){return [...new Uint8Array(await sub.digest('SHA-256',typeof v==='string'?enc.encode(v):v))].map(x=>x.toString(16).padStart(2,'0')).join('')}
const importAES=k=>sub.importKey('raw',k,'AES-GCM',false,['encrypt','decrypt']);
async function derive(pass,salt){
 const base=await sub.importKey('raw',enc.encode(pass),'PBKDF2',false,['deriveBits']);
 return new Uint8Array(await sub.deriveBits({name:'PBKDF2',hash:'SHA-256',iterations:600000,salt:bytes(salt)},base,256))
}
async function seal(obj,key,salt){
 const iv=random(12);
 return {format:'SST1',salt,iv:b64(iv),data:b64(await sub.encrypt({name:'AES-GCM',iv},await importAES(key),enc.encode(JSON.stringify(obj))))}
}
async function unseal(pack,key){
 if(!pack||!['SST1','SST2'].includes(pack.format))throw Error('Formato incompatível.');
 try{return JSON.parse(dec.decode(await sub.decrypt({name:'AES-GCM',iv:bytes(pack.iv)},await importAES(key),bytes(pack.data))))}
 catch{throw Error('Senha incorreta ou arquivo inválido.')}
}
const storage=new Promise((resolve,reject)=>{
 const r=indexedDB.open('campo',1);r.onupgradeneeded=()=>r.result.createObjectStore('accounts');
 r.onsuccess=()=>resolve(r.result);r.onerror=()=>reject(r.error)
});
async function account(id,data){
 const tx=(await storage).transaction('accounts',data?'readwrite':'readonly'),table=tx.objectStore('accounts');
 const q=data?table.put(data,id):table.get(id);
 return new Promise((resolve,reject)=>{tx.oncomplete=()=>resolve(q.result);tx.onabort=()=>reject(Error('Falha ao salvar. Confira o espaço disponível.'))})
}
async function removeAccount(id){
 const tx=(await storage).transaction('accounts','readwrite');tx.objectStore('accounts').delete(id);
 return new Promise((resolve,reject)=>{tx.oncomplete=resolve;tx.onabort=()=>reject(Error('Falha ao atualizar cópia local.'))})
}
async function storePair(id,pack,workPack){
 const tx=(await storage).transaction('accounts','readwrite'),table=tx.objectStore('accounts');
 table.delete(pageRange(id));table.put(pack,id);if(workPack)table.put(workPack,workKey(id));else table.delete(workKey(id));
 return new Promise((resolve,reject)=>{tx.oncomplete=resolve;tx.onabort=()=>reject(Error('Não foi possível atualizar a conta e o rascunho.'))})
}
let db,key,salt,uid;
// Local pages are immutable encrypted envelopes. Only the encrypted root lists
// their order. SST1 backups remain self-contained, including the recovery copy.
let localPages=null;
const pageRange=id=>IDBKeyRange.bound([id],[id,[]]);
function transactionDone(tx){
 return new Promise((resolve,reject)=>{
  tx.oncomplete=()=>resolve();
  tx.onabort=()=>reject(Error('Falha ao gravar. A versão anterior foi mantida.'))
 })
}
async function readLocal(id,pack,k){
 const root=await unseal(pack,k);
 if(pack.format!=='SST2'){
  if(!Array.isArray(root.records))throw Error('Conta local incompleta.');
  return {data:root,pages:null}
 }
 const {blocks,...data}=root;
 if(!Array.isArray(blocks)||new Set(blocks).size!==blocks.length)throw Error('Índice local inválido.');
 const pages=[],store=await storage;
 data.records=[];
 // Bounded reads prevent retaining a second encrypted copy of every image.
 for(let i=0;i<blocks.length;i+=4){
  const tx=store.transaction('accounts'),done=transactionDone(tx);
  const requests=blocks.slice(i,i+4).map(token=>tx.objectStore('accounts').get([id,token]));
  await done;
  for(const q of requests){
   const block=await unseal(q.result,k);
   if(block.token!==blocks[pages.length]||block.owner!==id||!Array.isArray(block.rows))throw Error('Bloco local inválido.');
   pages.push(block);data.records.push(...block.rows)
  }
 }
 return {data,pages:{id,k,pages}}
}
async function writeLocal(next,finish){
 const id=uid,k=key,s=salt;
 const previous=localPages?.id===id&&localPages.k===k?localPages.pages:[];
 const lookup=new Map(previous.map(b=>[b.rows[0],b])),unused=new Set(previous);
 const pages=[],writes=[],records=next.records;
 // Forms replace records on edit. Match by object identity, never just id.
 const match=i=>{
  const b=lookup.get(records[i]);
  return b&&unused.has(b)&&b.rows.every((r,j)=>records[i+j]===r)?b:null
 };
 for(let i=0;i<records.length;){
  const old=match(i);
  if(old){pages.push(old);unused.delete(old);i+=old.rows.length;continue}
  const rows=[records[i++]];
  while(i<records.length&&rows.length<48&&!rows.at(-1).photos?.length&&!records[i].photos?.length){
   const nextPage=match(i);
   if(nextPage&&(nextPage.rows.length+rows.length>48||nextPage.rows.length>=32))break;
   rows.push(records[i++])
  }
  const token=b64(random(18)),block={token,owner:id,rows};
  pages.push(block);writes.push([token,await seal(block,k,s)])
 }
 const {records:ignored,...meta}=next;
 const pack=await seal({...meta,blocks:pages.map(b=>b.token)},k,s);
 pack.format='SST2';
 const tx=(await storage).transaction('accounts','readwrite'),table=tx.objectStore('accounts'),done=transactionDone(tx);
 try{
  if(!previous.length)table.delete(pageRange(id));
  for(const b of unused)table.delete([id,b.token]);
  for(const [token,value] of writes)table.add(value,[id,token]);
  table.put(pack,id);
  if(finish)table.delete(workKey(id))
 }catch(e){tx.abort();await done.catch(()=>{});throw e}
 await done;
 localPages={id,k,pages}
}

const today=(date=new Date())=>[date.getFullYear(),String(date.getMonth()+1).padStart(2,'0'),String(date.getDate()).padStart(2,'0')].join('-');
function shift(value,n){let date=new Date(value+'T12:00:00');date.setDate(date.getDate()+n);return today(date)}
function sendFile(name,data,action='save'){
 const parts=Array.isArray(data)?data:[data];
 if(!window.Device){
  const a=document.createElement('a');a.href=URL.createObjectURL(new Blob(parts,{type:name.endsWith('.pdf')?'application/pdf':name.endsWith('.zip')?'application/zip':'application/octet-stream'}));a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),30000);return
 }
 let first=true;
 for(const part of parts)for(let i=0;i<part.length;i+=98304){
  if(!Device.chunk(name,b64(part.subarray(i,i+98304)),first))throw Error('Não foi possível preparar o arquivo.');
  first=false
 }
 if(!Device.finish(action,uid))throw Error('Falha na exportação. Verifique o espaço e o acesso à pasta.')
}
const lastBackup=()=>localStorage.getItem('backup'+uid)||'';
function saved(name){if(name.endsWith('.sst')){localStorage.setItem('backup'+uid,today());if(db)schedule()}notice('Arquivo salvo.')}
function schedule(){
 if(!window.Device)return;
 const dates=reminderDates();
 if(!localStorage.getItem('first'+uid))localStorage.setItem('first'+uid,today());dates.add('after:'+shift(lastBackup()||localStorage.getItem('first'+uid),7));
 Device.dates(uid,[...dates].join(','))
}
async function automatic(pack){
 if(window.Device?.hasFolder(uid)&&lastBackup()!==today()){
  sendFile('SST-'+Date.now()+'.sst',enc.encode(JSON.stringify(working||!pack||pack.format!=='SST1'?await secureBackup():pack)),'auto');saved('auto.sst')
 }
}
async function persist(next=db,finishDraft=false,skipAuto=false){
 // Atomically store the record and clear its recovery copy. If the transaction
 // fails, the previous database and encrypted recovery copy stay untouched.
 if(finishDraft){committingDraft=true;clearTimeout(workTimer);await workWrites.catch(()=>{});}
 let pack;
 try{
  await writeLocal(next,finishDraft);
  if(db?.records!==next.records&&typeof searchSource!=='undefined'){searchSource=null;results=[]}
  db=next;
  if(finishDraft){working=null;lastWorkText='';workGeneration++}
  try{if(!skipAuto)await automatic(pack);schedule()}catch(e){notice('Dados locais salvos. '+e.message)}
 }catch(e){if(finishDraft)lastWorkText='';throw e}
 finally{if(finishDraft)committingDraft=false}
}
async function folderReady(id){if(id===uid){localStorage.removeItem('backup'+uid);await persist();page('Conta')}}
async function enter(id,k,p){
 const {data,pages}=await readLocal(id,p,k);if(await digest(data.email)!==id)throw Error('Conta inválida.');
 localPages=pages;uid=id;key=k;salt=p.salt;db=data;await loadWorking();applyPreferences();startSessionHome();
 try{await automatic(p);schedule()}catch(e){notice(e.message)}
}
async function unlocked(value,remember=typeof sessionRememberBio!=='undefined'&&sessionRememberBio){
 try{const [id,k]=value.split(':');if(!db){await enter(id,bytes(k),await account(id));if(remember)rememberAccess(true)}}catch{window.Device?.forgetSession?.();notice('Use sua senha para entrar.')}
}
function rememberAccess(enabled){
 if(!window.Device?.remember)return;
 if(!enabled){Device.forgetSession();return;}
 if(!Device.remember(uid,b64(key)))notice('Sessão salva apenas enquanto o aplicativo estiver aberto. Confira o bloqueio de tela do Android.');
}
async function restoreAccess(){
 const value=window.Device?.restoreSession?.();
 if(value&&!db)await unlocked(value,false)
}

async function authenticate(mode,form){
 const data=new FormData(form),pass=data.get('pass'),email=data.get('email')?.trim().toLowerCase();
 if(mode==='restore'){
  const p=JSON.parse(await data.get('file').text()),k=await derive(pass,p.salt),d=await unseal(p,k);
  if(p.format!=='SST1')throw Error('Use um backup completo.');await validateBackup(d);
  const id=await digest(d.email),existing=await account(id);
  if(existing){
   const current=await localPassword();
   if(!current)return;
   await unseal(existing,await derive(current,existing.salt))
  }
  if(!await ask('Restaurar backup','Conta: '+d.email+'\nÚltima alteração em '+(d.updated||'—')+'\n'+d.records.length+' registros, incluindo revisões.'+(existing?'\nIsso substituirá os dados locais da conta.':''),'Restaurar','DOC'))return;
  window.Device?.forgetSession?.();window.Device?.disable(id);const work=d.working;delete d.working;const clean=await seal(d,k,p.salt);await storePair(id,clean,work?await seal(work,k,p.salt):null);localStorage.removeItem('backup'+id);localStorage.removeItem(id+':field-navigation');await enter(id,k,clean);rememberAccess(data.has('remember'));return
 }
 const id=await digest(email),p=await account(id);
 if(mode==='register'){
  if(p)throw Error('Essa conta já existe neste aparelho.');
  if(!data.get('name').trim()||pass!==data.get('repeat'))throw Error('Confira o nome e a confirmação de senha.');
  uid=id;salt=b64(random(16));key=await derive(pass,salt);working=null;
  await persist({email,name:data.get('name').trim(),cfg:initialConfig(),records:[],templates:{},updated:new Date().toLocaleString('pt-BR')});applyPreferences();startSessionHome()
 }else{
  if(!p)throw Error('Conta não encontrada neste aparelho.');
  await enter(id,await derive(pass,p.salt),p)
 }
 rememberAccess(data.has('remember'));
}
async function changePass(form){
 const data=new FormData(form),pass=data.get('pass');
 if(pass!==data.get('repeat'))throw Error('Senhas diferentes.');
 await unseal(await account(uid),await derive(data.get('old'),salt));
 const s=b64(random(16)),k=await derive(pass,s),p=await seal(db,k,s);
 await workWrites.catch(()=>{});await storePair(uid,p,working?await seal(working,k,s):null);localPages=null;key=k;salt=s;window.Device?.forgetSession?.();window.Device?.disable(uid);
 localStorage.removeItem('backup'+uid);page('Conta');notice('Senha alterada. Reative a biometria e gere outro backup.')
}
async function validateBackup(d){
 const image=v=>!v||/^data:image\/(png|jpeg);base64,[A-Za-z0-9+/=]+$/.test(v);
 if(!d.cfg||!image(d.cfg.logo)||typeof d.email!=='string'||!d.name||!Array.isArray(d.records)||!d.templates)throw Error('Dados de backup inválidos.');
 if(d.catalog){for(const kind of ['equipment','epi'])for(const [name,entry] of Object.entries(d.catalog[kind]||{})){if(!name||name.length>100||['__proto__','constructor','prototype'].includes(name)||!entry||!image(entry.photo))throw Error('Catálogo inválido no backup.')}}
 if(d.ddsCustom&&(!Array.isArray(d.ddsCustom)||!d.ddsCustom.every(validDdsCustom)||new Set(d.ddsCustom.map(t=>t.id)).size!==d.ddsCustom.length))throw Error('Temas pessoais inválidos no backup.');
 if(d.prefs?.ddsFav&&(!Array.isArray(d.prefs.ddsFav)||!d.prefs.ddsFav.every(x=>typeof x==='string'&&x.length<=80)))throw Error('Favoritos inválidos no backup.');
 if(d.deviationTypes!==undefined&&(!Array.isArray(d.deviationTypes)||!d.deviationTypes.every(x=>typeof x==='string'&&x.trim()&&x.length<=120)))throw Error('Tipos de desvio inválidos.');
 if(!validPlans(d.fieldPlans))throw Error('Planejamento inválido no backup.');
 if(!validTrash(d))throw Error('Lixeira inválida no backup.');
 if(d.fieldStudy&&!validFieldStudy(d.fieldStudy))throw Error('Histórico de estudos inválido no backup.');
 if(d.working&&!validWork(d.working))throw Error('Rascunho de recuperação inválido.');
 for(const r of d.records){
  if(!Object.hasOwn(types,r.t)||!r.f||!r.cfg||!image(r.cfg.logo)||!image(r.signature)||!r.signers.every(s=>image(s.sig))||!r.photos.every(validEvidence)||(r.delivery&&(!Array.isArray(r.delivery)||!r.delivery.every(isDeliveryLine)))||!await checkHash(r))throw Error('Registro inválido no backup.');
 }
}
async function localPassword(){
 const result=await glassDialog({title:'Validar conta local',message:'Informe a senha atual para autorizar a substituição dos dados.',image:'settings',inputs:[{name:'password',label:'Senha atual',type:'password',required:true}],actions:[['cancel','Cancelar'],['ok','Conferir','primary']]});
 return result?.password
}

function initialConfig(){return {brand:'JMV Soluções Industriais',company:'JMV Serviços Industriais Ltda.',cnpj:'15.568.755/0001-64',address:'Av. Vinte e Oito de Agosto, 2100 • Matão, SP',color:'#304e79',prefix:'SST',site:'',registry:''}}
