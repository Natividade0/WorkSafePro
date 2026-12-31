function titleOf(r){
 const f=r.f;return f.title||f.name||(f.item?f.item+(r.delivery?.length?' + '+r.delivery.length+' EPI(s)':''):'')||(f.equipment?f.equipment+' • '+f.tag:'')||f.category||f.month||types[r.t]
}
function entries(r){
 const list=Object.entries(r.f).filter(([k,v])=>v&&labels[k]&&!(r.t==='NC'&&k==='state')).map(([k,v])=>[k==='title'&&r.t==='DDS'?'Tema do DDS':k==='date'?'Data do fato':k==='time'?'Horário do fato':labels[k],['due','date','start','stageDate'].includes(k)?fmt(v):fieldValue(k,v)]);
 if(r.t==='NC')list.push(['Situação do desvio',statusLabel(r)]);
 list.push(['Lançamento / revisão (relógio local)',recordedLabel(r)]);
 return list
}
function checkHash(r){let {hash,...content}=r;return digest(JSON.stringify(content)).then(x=>x===hash)}
function pdfSegment(value,length=52){
 return String(value||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-zA-Z0-9_-]+/g,'-').replace(/^-+|-+$/g,'').slice(0,length)
}
function reportFileName(records,context={},stamp=Date.now()){
 const r=records[0];
 // Avoid collaborator names in filenames: readable type, date, identifier and revision.
 const base=context.daily?'SST-Diario-'+pdfSegment(context.daily):records.length===1?
  [pdfSegment(types[r.t]),pdfSegment(r.f.date),pdfSegment(r.code,36),'R'+r.rev].filter(Boolean).join('-'):'SST-Documentos-'+today()+'-'+records.length;
 return base+'-'+stamp+'.pdf'
}
async function report(records,action,context={}){
 const {PDFDocument,StandardFonts,rgb}=PDFLib;
 const pdf=await PDFDocument.create(),plain=await pdf.embedFont(StandardFonts.Helvetica),bold=await pdf.embedFont(StandardFonts.HelveticaBold);
 pdf.setTitle(context.daily?'Relatório diário de atividades • SST Campo':records.length===1?types[records[0].t]:'Central de documentos • SST Campo');
 const embedded=new Map();
 async function picture(data){
  if(!embedded.has(data))embedded.set(data,await (data.startsWith('data:image/png')?pdf.embedPng(data):pdf.embedJpg(data)));
  return embedded.get(data)
 }
 const ink=rgb(.075,.125,.2),muted=rgb(.28,.34,.42),pale=rgb(.94,.96,.98),white=rgb(1,1,1);
 let pg,y,pageNo=0;const logos=new Map(),annexes=[],annexNames=new Map();
 const clean=s=>String(s).replace(/\t/g,'    ').replace(/[^\x20-\x7e\xa0-\xff•—–“”’…]/gu,'?');
 function box(x,top,w,h,color){pg.drawRectangle({x,y:842-top-h,width:w,height:h,color})}
 function line(s,x,top,size=10,font=plain,color=ink){pg.drawText(clean(s),{x,y:842-top-size,size,font,color})}
 function wrap(s,width,size=10,font=plain){
  let result=[];
  for(let para of String(s).split(/\r?\n/)){
   let row='';
   for(let word of clean(para).split(' ')){
    if(font.widthOfTextAtSize(row+' '+word,size)>width&&row){result.push(row);row=''}
    if(font.widthOfTextAtSize(word,size)<=width)row+=word;else for(let char of word){if(font.widthOfTextAtSize(row+char,size)>width){result.push(row);row=''}row+=char}
    row+=(row?' ':'')
   }
   result.push(row.trim())
  }
  return result
 }
 function fit(s,x,top,w,size=10,font=plain,color=ink){
  const a=wrap(s,w,size,font);line(a.length>1?a[0].slice(0,-2)+'…':a[0],x,top,size,font,color)
 }
 if(context.daily||records.length>1){
  const heading=context.daily?'Relatório diário de atividades':'Índice de documentos';
  let index=0;
  function overviewPage(){
   pg=pdf.addPage([595,842]);index++;
   box(0,0,595,8,rgb(.13,.31,.53));
   line('SST CAMPO    /    REGISTRO PROFISSIONAL PESSOAL',36,35,10,bold,muted);
   line(heading,36,66,24,bold);
   line((context.daily?'Data: '+fmt(context.daily):'Documentos selecionados')+'    •    '+records.length+' registro(s)',36,102,11,plain,muted);
   box(36,135,523,25,pale);['REGISTRO','TIPO / ASSUNTO','SITUAÇÃO'].forEach((v,i)=>line(v,[44,185,470][i],142,9,bold,muted));
   y=167;line('Índice '+index+'    •    Gerado em '+new Date().toLocaleString('pt-BR'),36,800,8,plain,muted)
  }
  overviewPage();
  for(const r of records){
   const title=wrap(types[r.t]+' • '+titleOf(r),270,10),h=Math.min(6,title.length)*14+18;
   if(y+h>770)overviewPage();
   fit(r.code+' / R'+r.rev,44,y+4,135,9,bold);title.slice(0,6).forEach((v,i)=>line(v,185,y+4+i*14,10));fit(r.final?statusLabel(r):'Rascunho',470,y+4,83,8,bold,muted);
   y+=h;box(36,y-5,523,.6,pale)
  }
 }
 for(const r of records){
  if(!await checkHash(r))throw Error('O registro não passou na verificação de integridade.');
  const cfg=r.cfg,accent=rgb(...cfg.color.slice(1).match(/../g).map(n=>parseInt(n,16)/255)),logoKey=cfg.logo||'jmv.webp';
  if(!logos.has(logoKey))logos.set(logoKey,await pdf.embedJpg(await jpeg(logoKey)));const logo=logos.get(logoKey);
  const qr=new QRCode(6,1);qr.addData(r.code+' / '+r.rev+' / '+r.hash);qr.make();
  const pages=[];
  function place(img,x,y,w,h){
   let scale=Math.min(w/img.width,h/img.height),width=img.width*scale,height=img.height*scale;
   pg.drawImage(img,{x:x+(w-width)/2,y:842-y-(h+height)/2,width,height})
  }
  function next(){
   pg=pdf.addPage([595,842]);pages.push(pg);pageNo++;
   box(0,0,595,7,accent);place(logo,36,27,114,40);
   fit(cfg.company,164,25,280,12,bold);line('CNPJ  '+cfg.cnpj,164,43,9,plain,muted);fit(cfg.address,164,57,284,8,plain,muted);
   fit(r.code,452,26,110,10,bold,accent);line('REV. '+String(r.rev).padStart(2,'0'),452,43,9,bold,muted);
   line(r.final?'FINALIZADO':'RASCUNHO',452,57,8,bold,r.final?accent:rgb(.68,.18,.1));
   box(36,83,523,1,pale);line('REGISTRO PROFISSIONAL PESSOAL  /  '+cfg.brand.toUpperCase().slice(0,35),36,97,8,bold,accent);
   line(types[r.t],36,112,21,bold);
   box(36,752,523,1,accent);
   line('EMISSÃO   '+r.issued+'    •    '+r.code+'    /    REV. '+r.rev,36,765,8,bold,accent);
   line('SHA-256 LOCAL — NÃO CERTIFICA AUTORIA OU DATA',36,780,7,bold,muted);line(r.hash,36,792,8,plain,muted);
   const unit=48/qr.moduleCount;
   for(let i=0;i<qr.moduleCount;i++)for(let j=0;j<qr.moduleCount;j++)if(qr.isDark(i,j))box(507+j*unit,764+i*unit,unit+.015,unit+.015,ink);
   y=152
  }
  function space(h){if(y+h>735)next()}
  function band(s){space(62);box(36,y,523,23,accent);line(s,45,y+6,9,bold,white);y+=29}
  function field(label,val){
   let rows=wrap(val,366);
   while(rows.length){space(32);let lines=rows.splice(0,Math.max(1,Math.floor((732-y-12)/14))),height=lines.length*14+12;
    box(36,y,139,height,pale);fit(label,44,y+6,125,9,bold,muted);
    lines.forEach((v,i)=>line(v,185,y+5+i*14));y+=height;box(36,y,523,.6,pale);label='Continuação'
   }
  }
  next();band('01    /    IDENTIFICAÇÃO E REGISTRO');field('Natureza','Registro pessoal do TST. Não implica ciência ou aprovação da empresa. Assinatura desenhada, horários locais e hashes não certificam autoria, data ou veracidade.');
  entries(r).filter(([k])=>(r.t!=='EPI'||!deliveryFields.map(x=>labels[x]).includes(k))&&(r.t!=='DDS'||k!==labels.body)).forEach(([k,v])=>field(k,v));y+=16;
  if(r.t==='DDS'&&r.f.body){
   band('CONTEÚDO    /    DIÁLOGO DE SEGURANÇA');
   const topic=r.ddsEdition===2&&ddsFind(r.ddsTopic);
   const illustrated=topic&&r.f.title===topic.title&&r.f.body===ddsBody(topic)&&typeof Image!=='undefined'&&typeof document.createElement==='function';
   const figPlan=illustrated?ddsPdfFigures(topic):{};
   let section=0;
   async function drawSectionFigures(n){
    const refs=figPlan[n]||[];if(!refs.length)return;
    try{
     const images=await Promise.all(refs.map(async code=>({code,image:await pdf.embedJpg(await ddsImageJpeg(code))})));
     for(let i=0;i<images.length;i+=2){
      const row=images.slice(i,i+2);space(154);
      row.forEach(({code,image},j)=>{const x=36+j*265;box(x,y,258,123,pale);place(image,x+4,y+4,250,115);fit(ddsRef(code).name,x+5,y+126,249,9,bold,muted)});
      y+=145
     }
     space(19);line('Ilustrações conceituais de apoio; não constituem evidência do DDS.',40,y,9,plain,muted);y+=18
    }catch(e){space(20);line('Ilustração local indisponível; conteúdo mantido.',40,y,9,plain,muted);y+=18}
   }
   for(const paragraph of r.f.body.split(/\r?\n/)){
    if(!paragraph.trim()){y+=5;continue}
    const heading=/^\d+\.\s/.test(paragraph)&&paragraph===paragraph.toUpperCase();
    if(heading){await drawSectionFigures(section);section=Number(paragraph.match(/^\d+/)[0]);space(53);y+=4}
    const font=heading?bold:plain,size=heading?12:11.5;
    for(const text of wrap(paragraph,503,size,font)){space(20);line(text,45,y,size,font,heading?accent:ink);y+=17}
   }
   await drawSectionFigures(section);y+=8;
  }
  if(r.t==='EPI'){
   band('ENTREGA    /    EQUIPAMENTOS DE PROTEÇÃO INDIVIDUAL');
   deliveryLines(r).forEach((l,i)=>field('EPI '+String(i+1).padStart(2,'0'),[l.item,'CA '+l.ca,'Quantidade: '+l.qty,(l.size?'Tamanho / modelo: '+l.size:'')].filter(Boolean).join('\n')))
  }
  if(r.metrics){
   band('INDICADORES    /    REGISTROS FINALIZADOS');
   let max=Math.max(1,...r.metrics.map(x=>x[1]));
   for(let [k,v] of r.metrics){space(28);line(k,44,y+4,10,bold);box(230,y+6,275,8,pale);if(v)box(230,y+6,v/max*275,8,accent);line(v,520,y+3);y+=26}
  }
  if(r.items.length){
   band('INSPEÇÃO    /    ITENS VERIFICADOS');
   r.items.forEach((a,i)=>field(String(i+1).padStart(2,'0')+'   '+(a.status||'Pendente'),a.text+(a.note?'\nObservação: '+a.note:'')+(a.action?'\nAção corretiva: '+a.action:'')))
  }
  if(r.signers.length){
   space(112);band('PARTICIPAÇÃO    /    '+r.signers.length+' PESSOA(S)');
   if(['DDS','EPI'].includes(r.t)){line(r.t==='DDS'?'Declaro que participei do diálogo de segurança registrado neste documento.':'Confirmo o recebimento dos EPIs e quantidades registrados neste documento.',40,y,10);y+=24}
   function head(){box(36,y,523,21,pale);['NOME','FUNÇÃO','MATRÍCULA','ASSINATURA'].forEach((s,i)=>line(s,[42,223,344,438][i],y+6,8,bold,muted));y+=21}
   head();
   for(const s of r.signers){
    let cols=[wrap(s.name,173,9),wrap(s.job,113,9),wrap(s.reg,80,9)],height=Math.max(55,Math.max(...cols.map(a=>a.length))*12+16);
    if(height>540)throw Error('Revise os dados do participante.');
    if(y+height>735){next();head()}
    cols.forEach((col,i)=>col.forEach((v,j)=>line(v,[42,223,344][i],y+10+12*j,9)));
    if(s.sig)place(await picture(s.sig),433,y+3,113,48);else line('Pendente',440,y+12,9);
    y+=height;box(36,y,523,1,pale)
   }
  }
  if(r.photos.length){
   y+=15;space(r.photos[0].pdf?65:298);band('EVIDÊNCIAS    /    FOTOS E ANEXOS');
   for(const [i,p] of r.photos.entries()){
    let attachedName='';
    if(!p.pdf){space(265);box(36,y,523,220,pale);place(await picture(p.data),40,y+4,515,212);y+=223}else{const raw=bytes(p.data),sha=await digest(raw);attachedName=annexNames.get(sha)||'';if(!attachedName){attachedName=pdfSegment(r.code)+'-R'+r.rev+'-Anexo-'+(i+1)+'.pdf';await pdf.attach(raw,attachedName,{mimeType:'application/pdf',description:'Anexo original recebido: '+String(p.name||'PDF')});annexes.push({raw,name:attachedName});annexNames.set(sha,attachedName)}}
    field((p.pdf?'Anexo ':'Foto ')+(i+1),[p.pdf?p.name+' (arquivo incorporado: '+attachedName+'; cópia visual ao final quando legível)':'',p.caption,'Inclusão em '+p.at].filter(Boolean).join('\n'));y+=10
   }
  }
  space(110);y+=10;band('RESPONSÁVEL PELO REGISTRO');
  if(r.signature)place(await picture(r.signature),37,y,113,48);else fit('Sem assinatura',37,y+20,118,8,plain,muted);
  fit(r.f.owner,165,y+7,380,11,bold);fit(cfg.registry||'Registro interno',165,y+25,370,9,plain,muted);
  pages.forEach((p,i)=>{pg=p;line('Página '+(i+1)+' de '+pages.length+'    •    '+(r.final?'Controle documental':'RASCUNHO • NÃO FINALIZADO'),36,807,8,bold,muted)})
 }
 // Append a readable representation when possible. The embedded bytes are
 // preserved even for PDFs whose pages cannot be copied (e.g. encrypted).
 for(const a of annexes){
  try{const source=await PDFDocument.load(a.raw);const pages=await pdf.copyPages(source,source.getPageIndices());
   pg=pdf.addPage([595,842]);line('ANEXO INCORPORADO — CÓPIA PARA LEITURA',36,40,14,bold);fit(a.name,36,68,520,10);line('Arquivo original disponível no PDF e no pacote ZIP.',36,90,10);for(const p of pages)pdf.addPage(p)
  }catch(e){pg=pdf.addPage([595,842]);line('ANEXO INCORPORADO',36,40,14,bold);fit(a.name,36,68,520,10);line('Não foi possível renderizar as páginas; os bytes originais estão incorporados.',36,90,9)}
 }
 let raw=await pdf.save(),hash=await digest(raw),trailer=enc.encode('\n%SST:'+hash+'\n'),output=new Uint8Array(raw.length+trailer.length);
 output.set(raw);output.set(trailer,raw.length);
 if(action==='bytes')return output;sendFile(reportFileName(records,context),output,action)
}
async function verify(file){
 const raw=new Uint8Array(await file.arrayBuffer()),last=dec.decode(raw.slice(-71));
 if(last!=='\n%SST:'+await digest(raw.slice(0,-71))+'\n')throw Error('PDF alterado ou incompatível.');
 notice('Conteúdo consistente com o resumo do arquivo. Não certifica autoria.')
}
