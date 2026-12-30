'use strict';
// Each cell is an original reference illustration, not an engineering diagram.
const ddsSheets={
 w:{file:'ddswork.webp',n:5,names:['Chapas armazenadas','Perfis e tubos','Aresta cortante','Metal aquecido','Traçagem','Bancada de trabalho','Cavalete','Estrutura metálica','Grampo de fixação','Flange e parafuso','Furadeira de bancada','Dobradeira','Calandra','Guilhotina','Serra de fita','Cavacos metálicos','Ferramenta de remoção de escória','Esmerilhadeira','Tubulação e flange','Apoios para tubos','Chave de torque','Chapa conformada','Perfil estrutural','Coletor de retalhos','Oficina industrial']},
 g:{file:'ddsgear.webp',n:5,names:['Fonte de soldagem','Máscara de solda','Captação de fumos','Cortina de soldagem','Cilindros de gases','Reguladores e mangueiras','Extintor','Projeção de fagulhas','Vestimenta para soldagem','Respirador','Andaime','Abertura com proteção','Cinturão paraquedista','Talabarte com absorvedor','Trava-quedas retrátil','Conector','Plataforma elevatória','Escada','Capacete e óculos','Calçado e luvas','Corrente de içamento','Cinta têxtil','Manilha e gancho','Talha','Empilhadeira']},
 h:{file:'ddshealth.webp',n:5,names:['Proteção auditiva','Saúde respiratória','Água e calor','Higiene e pele','Bancada e ergonomia','Carrinho de materiais','Sono e descanso','Acolhimento profissional','Acompanhamento da pressão','Cuidado com diabetes','Proteção da visão','Alimentação e pausas','Prevenção do tabagismo','Orientação sobre medicamentos','Vacinação','Acompanhamento ocupacional','Mãos e vibração','Proteção solar','Campanha de saúde das mamas','Campanha de saúde do homem','Controle de energia','Acesso a espaço confinado','Recursos de emergência','Saída de emergência','Circulação industrial']},
 a:{file:'ddsart.webp',n:4,names:['Estoque de materiais','Esmerilhadeira','Trabalho a quente','Movimentação de cargas','Plataforma com proteção','Cinturão de segurança','Conector e inspeção','Escada','Segregação em nível inferior','Condições meteorológicas','Plano de emergência','Plataforma elevatória','Acesso controlado','Bloqueio de energia','Movimentação manual','Diálogo de saúde']},
 c:{file:'catalog.webp',n:5,names:['Máquina de solda','Oxicorte','Furadeira','Extensão elétrica','Escada','Andaime','Talha','Acessórios de içamento','Compressor','Ferramentas manuais','Extintor','Oficina','Óculos','Protetor facial','Máscara de solda','Protetor auditivo tipo concha','Protetor auricular de inserção','Respirador PFF','Respirador semifacial','Luvas','Avental e mangote','Perneira','Calçado','Vestimenta','Talabarte']}
};
const ddsVisualMap={
 cal:'w0 w0 w1 w2 w3 w4 w8 w6 w7 w8 w9 w16 w10 w11 w12 w13 w14 w15 w16 w17 w9 w18 w19 w9 w20 w21 w22 w18 w23 w24 w24 w24 w22 w5 w7 w5 w22 w6 w22 w24',
 hot:'g1 g2 g2 g2 g3 g0 g0 g0 g0 g7 g6 g6 g7 g4 g4 g4 g5 g5 g5 g5 g5 g7 g3 g7 g8 g8 g2 g0 g7 g6',
 height:'g10 g10 g11 a6 g12 g11 g10 g11 g10 g10 g10 g10 g17 g17 g17 g16 g16 g16 g12 g12 g12 g12 g13 g15 g15 g13 g13 g13 g13 g13 g14 g14 g15 g12 a8 a9 a8 a10 a10 a9',
 tools:'w17 w17 w17 w17 w17 w17 w17 w17 c2 c2 c3 c3 c2 c8 c8 c8 c9 c9 w16 w16 c9 w11 w13 w13 c9 c9 w15 h16 h0 c9',
 lift:'g22 g22 g23 g22 g22 a3 g24 g22 g21 g20 g20 g22 g22 g23 g23 g22 a3 a3 a9 g24 g24 h5 g22 g24 g22',
 ppe:'g18 g18 g18 g18 c13 g1 h0 h0 c17 g9 g19 g19 g8 g19 g8 h3 g18 g19 a8 g11',
 usina:'w24 h20 w3 w18 h24 w23 h3 w24 w24 w24 a6 h0 w24 h21 h20 w24 h24 w18 w24 w24',
 behavior:'a6 a6 a6 a6 w24 a15 a6 a15 h24 c9 a6 h3 a6 a15 h6 h7 a8 w24',
 confined:'h21 h21 a12 a12 a10 h21 g2 h20 h21 a10 h21 a12',
 electric:'c3 h20 h20 h20 h20 h20 c3 h20 c3 h20 h20 g0 h20 h20 h22',
 emergency:'h23 g6 h22 h10 h22 h22 h22 h22 g22 h23 h22 h23 h22 h22 h23',
 health:'h0 h1 h2 h3 h4 h5 h6 h7 h8 h9 h10 h11 h12 h7 h13 h14 h14 h15 h16 h17',
 campaign:'h7 h7 h15 h15 w24 h24 h15 h14 h7 h7 h18 h19 h9 h15 h17'
};
const ddsRelatedArt={
 cal:'w24',hot:'g8',height:'a8',tools:'c9',lift:'g22',ppe:'g18',usina:'h24',behavior:'a6',confined:'a12',electric:'h20',emergency:'h22',health:'h7',campaign:'h7'
};
function ddsRef(code){
 const sheet=ddsSheets[code?.[0]],i=Number(code?.slice(1));if(!sheet||!Number.isInteger(i)||i<0||i>=sheet.n**2)return null;
 return {code,i,...sheet,name:sheet.names[i]};
}
function ddsFigures(t){
 const index=Number(t.id.split('-')[1])-1,map=ddsVisualMap[t.group]?.split(' '),ref=map?.[index]||'a15';
 let secondary=ddsRelatedArt[t.group]||'a15';
 if(t.group==='height'){
  secondary=t.art===5?'g13':t.art===6?'g15':t.art===7?'g17':t.art===9?'a9':t.art===10?'a10':t.art===11?'g16':'g11';
 }
 if(t.group==='ppe')secondary=t.id==='ppe-07'||t.id==='ppe-08'?'h0':'g18';
 if(ref===secondary)secondary=t.group==='health'||t.group==='campaign'?'h15':t.group==='electric'?'a13':t.group==='emergency'?'a10':t.group==='lift'?'a3':t.group==='height'?'a8':t.group==='confined'?'a12':'a6';
 return [ref,secondary];
}
function ddsPicture(code,cls=''){
 const r=ddsRef(code);if(!r)return '';
 const x=r.i%r.n*100/(r.n-1),y=Math.floor(r.i/r.n)*100/(r.n-1);
 return '<span class="dds-artwork '+cls+'" role="img" aria-label="'+html(r.name)+'" style="--sheet:url('+r.file+');--cells:'+(r.n*100)+'%;--x:'+x+'%;--y:'+y+'%"></span>';
}
function ddsFigure(code,caption){
 const r=ddsRef(code);if(!r)return '';
 return '<figure class="dds-figure">'+ddsPicture(code)+'<figcaption>'+html(caption||r.name+' — referência visual')+'</figcaption></figure>';
}
function ddsPendulum(){
 return '<figure class="dds-diagram"><svg viewBox="0 0 340 230" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Diagrama conceitual do efeito pêndulo"><rect width="340" height="230" rx="12" fill="#edf5fc"/><rect x="34" y="24" width="18" height="173" fill="#71869d"/><rect x="34" y="24" width="270" height="15" rx="2" fill="#71869d"/><circle cx="85" cy="40" r="6" fill="#1677dc"/><path d="M85 40 L239 113" fill="none" stroke="#1677dc" stroke-width="3"/><path d="M85 40 V210" stroke="#64748b" stroke-width="1.5" stroke-dasharray="5 5"/><path d="M239 113 Q209 205 85 210 M102 201 L85 210 L102 217" stroke="#dc4141" stroke-width="2.5" stroke-dasharray="6 4" fill="none"/><g transform="translate(239 113)" stroke="#244e79" stroke-width="4.5" stroke-linecap="round" fill="none"><circle cy="-19" r="8" fill="#244e79" stroke="none"/><path d="M0 -9 V13 M-12 1 L0 4 12 -1 M-10 30 L0 13 10 30"/></g><g transform="translate(85 194)" opacity=".6" stroke="#dc4141" stroke-width="4" stroke-linecap="round" fill="none"><circle cy="-19" r="7" fill="#dc4141" stroke="none"/><path d="M0 -10 V9 M-12 0 L0 2 12 0 M-9 24 L0 9 9 24"/></g><g font-family="sans-serif" font-size="11" font-weight="bold"><text x="85" y="16" text-anchor="middle" fill="#1677dc">Ancoragem</text><text x="191" y="208" fill="#c73535">Trajetória possível</text><text x="60" y="100" transform="rotate(-90 60 100)" fill="#475569">Estrutura</text></g></svg><figcaption>Movimento pendular — desenho conceitual, sem escala. A ancoragem real, o sistema e a trajetória devem ser avaliados tecnicamente.</figcaption></figure>';
}
function ddsClearance(){
 return '<figure class="dds-diagram"><svg viewBox="0 0 340 218" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Distância livre e obstáculo, diagrama conceitual"><rect width="340" height="218" rx="12" fill="#edf5fc"/><rect x="30" y="22" width="280" height="15" rx="2" fill="#71869d"/><circle cx="89" cy="40" r="6" fill="#1677dc"/><path d="M89 46 V87" stroke="#1677dc" stroke-width="3"/><g transform="translate(89 96)" stroke="#244e79" stroke-width="4.5" stroke-linecap="round" fill="none"><circle cy="-19" r="8" fill="#244e79" stroke="none"/><path d="M0 -9 V13 M-12 1 L0 4 12 -1 M-10 30 L0 13 10 30"/></g><rect x="28" y="166" width="284" height="18" fill="#dc7777"/><path d="M140 42 V160 M133 49 L140 42 147 49 M133 153 L140 160 147 153" fill="none" stroke="#c13c3c" stroke-width="2" stroke-dasharray="4 3"/><g font-family="sans-serif" font-size="11" fill="#334155"><text x="158" y="86">Espaço disponível</text><text x="158" y="102">≠ distância necessária</text><text x="172" y="199">Obstáculo inferior</text></g></svg><figcaption>Distância livre: a posição do obstáculo influencia a possibilidade de retenção sem colisão. Não utilize o desenho para calcular ou dimensionar o sistema.</figcaption></figure>';
}
function ddsFlow(t){
 const d=ddsDetail[t.id];if(!d)return '';
 const health=['health','campaign'].includes(t.group);
 return '<figure class="dds-flow-figure"><div class="dds-flow-node danger"><i>'+icon('NC')+'</i><div><b>'+ (health?'Situação para reconhecer':'Sinal de perigo')+'</b><p>'+html(d.signals[0])+'</p></div></div><span aria-hidden="true" class="dds-flow-arrow">↓</span><div class="dds-flow-node"><i>'+icon('DDS')+'</i><div><b>'+ (health?'Orientação ou apoio':'Verificação e comunicação')+'</b><p>'+html(t.actions[0])+'</p></div></div><span aria-hidden="true" class="dds-flow-arrow">↓</span><div class="dds-flow-node good"><i>'+icon('check')+'</i><div><b>'+ (health?'Iniciativa de cuidado':'Controle a confirmar')+'</b><p>'+html(t.actions[2])+'</p></div></div><figcaption>Mapa visual para discussão do tema; não é sequência operacional nem autorização.</figcaption></figure>';
}
function ddsInlineVisual(t,h){
 const [first,second]=ddsFigures(t);
 if(t.id==='height-01'){
  if(h.startsWith('3.'))return '<div class="dds-fig-grid">'+ddsFigure('g11','Abertura: a proteção física faz diferença')+ddsFigure('g12','Cinturão: inspecione suas fitas e costuras')+ddsFigure('g10','Andaime: proteções coletivas')+ddsFigure('a8','Nível inferior: queda de ferramentas')+'</div>';
  if(h.startsWith('4.'))return '<div class="dds-fig-grid">'+['g12','g13','g14','g15'].map(c=>ddsFigure(c)).join('')+'</div>';
  if(h.startsWith('5.'))return ddsPendulum();
  return '';
 }
 if(h.startsWith('3.'))return ddsFigure(first);
 if(h.startsWith('4.'))return ddsFigure(second);
 if(h.startsWith('5.')&&['height-28','height-29'].includes(t.id))return ddsClearance();
 if(h.startsWith('5.')&&['height-30','height-25','height-26','height-33'].includes(t.id))return ddsPendulum();
 if(h.startsWith('7.'))return ddsFlow(t);
 return '';
}
async function ddsImageJpeg(code){
 const r=ddsRef(code);if(!r)throw Error('Ilustração inválida.');
 const im=await imageOf(r.file),c=document.createElement('canvas');c.width=c.height=300;
 const ctx=c.getContext('2d');ctx.fillStyle='#fff';ctx.fillRect(0,0,300,300);
 ctx.drawImage(im,im.width*(r.i%r.n)/r.n,im.height*Math.floor(r.i/r.n)/r.n,im.width/r.n,im.height/r.n,0,0,300,300);
 return c.toDataURL('image/jpeg',.88)
}

// Match the same picture sections used in the reader; never append a generic gallery.
function ddsPdfFigures(t){
 if(t.id==='height-01')return {3:['g11','g12','g10','a8'],4:['g12','g13','g14','g15']};
 const [first,second]=ddsFigures(t);return {3:[first],4:[second]}
}
