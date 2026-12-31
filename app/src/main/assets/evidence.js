'use strict';
// ZIP (store, UTF-8) implemented locally; no network, external archive service,
// or extra dependency. Every file is hashed and listed by its record/revision.
const crcTable=Uint32Array.from({length:256},(_,n)=>{for(let i=0;i<8;i++)n=n&1?0xedb88320^(n>>>1):n>>>1;return n>>>0});
function crc32(data){let c=0xffffffff;for(const b of data)c=crcTable[(c^b)&255]^(c>>>8);return (c^0xffffffff)>>>0}
function zipStore(files,partsOnly=false){
 const local=[],central=[];let offset=0,centralSize=0;
 if(files.length>65535)throw Error('Pacote muito grande. Exporte registros separadamente.');
 for(const {name,data} of files){
  const n=enc.encode(name),crc=crc32(data),h=new Uint8Array(30+n.length),v=new DataView(h.buffer);
  v.setUint32(0,0x04034b50,true);v.setUint16(4,20,true);v.setUint16(6,0x800,true);v.setUint16(12,33,true);v.setUint32(14,crc,true);v.setUint32(18,data.length,true);v.setUint32(22,data.length,true);v.setUint16(26,n.length,true);h.set(n,30);
  const c=new Uint8Array(46+n.length),cv=new DataView(c.buffer);
  cv.setUint32(0,0x02014b50,true);cv.setUint16(4,20,true);cv.setUint16(6,20,true);cv.setUint16(8,0x800,true);cv.setUint16(14,33,true);cv.setUint32(16,crc,true);cv.setUint32(20,data.length,true);cv.setUint32(24,data.length,true);cv.setUint16(28,n.length,true);cv.setUint32(42,offset,true);c.set(n,46);
  local.push(h,data);central.push(c);offset+=h.length+data.length;centralSize+=c.length;
 }
 const total=offset+centralSize+22;if(total>180*1024*1024)throw Error('O pacote excede 180 MB. Exporte evidências por registro para evitar falta de memória.');
 const end=new Uint8Array(22),ev=new DataView(end.buffer);ev.setUint32(0,0x06054b50,true);ev.setUint16(8,files.length,true);ev.setUint16(10,files.length,true);ev.setUint32(12,centralSize,true);ev.setUint32(16,offset,true);
 if(partsOnly)return [...local,...central,end];
 const result=new Uint8Array(total);let at=0;for(const part of [...local,...central,end]){result.set(part,at);at+=part.length}return result
}
function evidenceBytes(p){
 if(p.pdf)return {data:bytes(p.data),ext:'pdf',kind:'Anexo PDF preservado'};
 if(p.original){
  const data=bytes(p.original),type=String(p.originalType||'').toLowerCase(),ext=({'image/jpeg':'jpg','image/png':'png','image/webp':'webp','image/gif':'gif','image/heic':'heic','image/heif':'heif','image/bmp':'bmp','image/avif':'avif'})[type]||'bin';
  return {data,ext,kind:'Arquivo recebido, bytes preservados'}
 }
 return {data:bytes(p.data.split(',')[1]),ext:p.data.startsWith('data:image/png')?'png':'jpg',kind:'Imagem disponível na versão antiga (redimensionada, original não guardado)'}
}
function packageRecords(root){
 const map=new Map(),add=r=>{for(const x of recordFamily(r))map.set(x.id,x)};
 add(root);
 if(root.t==='DIA'&&root.f.linkedId)add(get(root.f.linkedId));
 // An inspection package includes its deviations; a deviation package includes
 // the origin inspection, not other unrelated deviations from that inspection.
 const initial=[...map.values()];
 for(const r of initial){if(r.t==='NC'){const src=originInspection(r);if(src)add(src)}if(r.t==='INS'&&root.t==='INS')for(const nc of relatedDeviations(r))add(nc)}
 for(const r of [...map.values()])if(['INS','NC'].includes(r.t)){
  const ids=new Set(recordFamily(r).map(x=>x.id));
  for(const x of db.records)if(x.t==='DIA'&&ids.has(x.f.linkedId))add(x)
 }
 return [...map.values()].sort((a,b)=>factOrder(a).localeCompare(factOrder(b)))
}
async function buildEvidencePackage(root,partsOnly=false){
 if(!root)throw Error('Abra um registro.');
 const records=packageRecords(root),files=[],manifest={format:'SST Campo Evidências 1',generatedAt:new Date().toISOString(),clock:'Relógio do dispositivo; sem certificação de data ou autoria.',purpose:'Registro profissional pessoal. Não implica ciência, concordância ou aprovação da empresa.',root:{id:root.id,code:root.code,rev:root.rev},tst:db.name,registry:db.cfg.registry||'',records:[],files:[]},known=new Map();
 let budget=0;
 for(const r of records){
  if(!await checkHash(r))throw Error('Registro '+r.code+' não passou na verificação de integridade.');
  const item={id:r.id,code:r.code,rev:r.rev,previous:r.prev||null,type:r.t,factDate:r.f.date,factTime:r.f.time||'',stageDate:r.f.stageDate||'',stageTime:r.f.stageTime||'',launched:r.recordedAt||r.issued||null,launchedLocal:r.issued||null,final:r.final,status:statusLabel(r),recordHash:r.hash,owner:r.f.owner||'',registry:r.cfg.registry||'',evidence:[]};
  for(const [i,p] of r.photos.entries()){
   if(!validEvidence(p))throw Error('Evidência inválida em '+r.code+'.');
   const e=evidenceBytes(p),sha=await digest(e.data),key=sha;
   let path=known.get(key);
   if(!path){path='evidencias/'+String(known.size+1).padStart(4,'0')+'-'+sha.slice(0,12)+'.'+e.ext;budget+=e.data.length;if(budget>120*1024*1024)throw Error('Evidências acima de 120 MB; exporte em partes para evitar falta de memória.');known.set(key,path);files.push({name:path,data:e.data})}
   item.evidence.push({index:i+1,path,sha256:sha,name:p.name||'',caption:p.caption||'',added:p.at||'',kind:e.kind})
  }
  manifest.records.push(item)
 }
 const pdf=await report(records,'bytes',{evidencePackage:true});
 files.unshift({name:'relatorio-e-historico.pdf',data:pdf});
 const note=enc.encode('SST Campo — pacote pessoal de evidências\n\nO PDF contém o histórico e os anexos PDF incorporados. A pasta evidencias contém os arquivos recebidos ou a imagem disponível nas versões antigas, referenciados no manifesto.\nOs resumos SHA-256 permitem comparar bytes; não demonstram autoria, data certificada, envio, aprovação, veracidade ou isenção de responsabilidade. O ZIP não é cifrado. Guarde-o em local protegido e compartilhe somente o necessário.\nDatas e horas são informações locais ou declaradas pelo TST.\n');
 files.push({name:'LEIA-ME.txt',data:note});
 for(const f of files)manifest.files.push({path:f.name,bytes:f.data.length,sha256:await digest(f.data)});
 const json=enc.encode(JSON.stringify(manifest,null,2));files.push({name:'manifesto.json',data:json});
 files.push({name:'manifesto.sha256.txt',data:enc.encode(await digest(json)+'  manifesto.json\n')});
 return {zip:zipStore(files,partsOnly),manifest,files}
}
async function evidencePackage(id){
 const r=get(id);if(!r)return;
 if(!await ask('Exportar pacote completo?','Inclui relatório, revisões e evidências vinculadas. O ZIP não é criptografado; escolha um local protegido. O backup da conta continua criptografado.','Gerar ZIP','DOC'))return;
 const {zip}=await buildEvidencePackage(r,true);sendFile('SST-Evidencias-'+pdfSegment(r.code)+'-'+Date.now()+'.zip',zip)
}

// Verify only this app's own uncompressed ZIP format; never extract paths or
// execute contents. The result proves consistency, not a trusted timestamp.
async function verifyEvidenceZip(file){
 const raw=new Uint8Array(await file.arrayBuffer());
 if(raw.length<22||raw.length>180*1024*1024)throw Error('Pacote inválido ou muito grande.');
 const v=new DataView(raw.buffer),found=new Map();let at=0;
 while(at+30<=raw.length&&v.getUint32(at,true)===0x04034b50){
  const method=v.getUint16(at+8,true),flags=v.getUint16(at+6,true),crc=v.getUint32(at+14,true),size=v.getUint32(at+18,true),plain=v.getUint32(at+22,true),n=v.getUint16(at+26,true),x=v.getUint16(at+28,true),start=at+30+n+x,end=start+size;
  if(method!==0||flags!==0x800||size!==plain||!n||end>raw.length||found.size>=65535)throw Error('Estrutura de ZIP incompatível.');
  const name=dec.decode(raw.subarray(at+30,at+30+n)),data=raw.subarray(start,end);
  if(!/^(relatorio-e-historico\.pdf|LEIA-ME\.txt|manifesto\.json|manifesto\.sha256\.txt|evidencias\/[a-zA-Z0-9_.-]+)$/.test(name)||found.has(name)||crc32(data)!==crc)throw Error('Arquivo alterado ou inválido no ZIP.');
  found.set(name,{data,at,crc});at=end
 }
 // Cross-check central directory, order-independent, and final directory locator.
 const centralStart=at,centralNames=new Set();
 while(at+46<=raw.length&&v.getUint32(at,true)===0x02014b50){
  const n=v.getUint16(at+28,true),x=v.getUint16(at+30,true),comment=v.getUint16(at+32,true),end=at+46+n+x+comment;
  if(!n||end>raw.length)throw Error('Diretório do ZIP inválido.');
  const name=dec.decode(raw.subarray(at+46,at+46+n)),local=found.get(name);
  if(!local||centralNames.has(name)||v.getUint16(at+10,true)!==0||v.getUint16(at+8,true)!==0x800||v.getUint32(at+16,true)!==local.crc||v.getUint32(at+20,true)!==local.data.length||v.getUint32(at+24,true)!==local.data.length||v.getUint32(at+42,true)!==local.at)throw Error('Diretório do ZIP divergente.');
  centralNames.add(name);at=end
 }
 if(at+22!==raw.length||v.getUint32(at,true)!==0x06054b50||v.getUint16(at+8,true)!==found.size||v.getUint16(at+10,true)!==found.size||centralNames.size!==found.size||v.getUint32(at+12,true)!==at-centralStart||v.getUint32(at+16,true)!==centralStart)throw Error('Diretório incompleto ou alterado.');
 const json=found.get('manifesto.json')?.data,hash=found.get('manifesto.sha256.txt')?.data;
 if(!json||!hash||dec.decode(hash)!==await digest(json)+'  manifesto.json\n')throw Error('Manifesto alterado ou ausente.');
 const manifest=JSON.parse(dec.decode(json));
 if(manifest.format!=='SST Campo Evidências 1'||!Array.isArray(manifest.files)||manifest.files.length!==found.size-2)throw Error('Manifesto incompatível.');
 const checked=new Set();
 for(const item of manifest.files){const data=found.get(item.path)?.data;if(!data||checked.has(item.path)||item.path.startsWith('manifesto.')||data.length!==item.bytes||await digest(data)!==item.sha256)throw Error('Conteúdo não confere com o manifesto.');checked.add(item.path)}
 if(!checked.has('relatorio-e-historico.pdf')||!checked.has('LEIA-ME.txt'))throw Error('Relatório ou instruções ausentes.');
 notice('Arquivos conferem com o manifesto local. Não certifica autoria, data, envio ou veracidade.');return manifest
}
