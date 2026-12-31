'use strict';
const catalogEquipment={'Esmerilhadeira':'grinder','Lixadeira / esmerilhadeira':'grinder','Máquina de solda':0,'Oxicorte':1,'Furadeira / parafusadeira':2,'Extensão elétrica':3,'Escada':4,'Andaime':5,'Cinturão e talabarte':'harness','Talha':6,'Acessórios de içamento':7,'Compressor':8,'Ferramentas manuais':9,'Extintor':10,'Área de caldeiraria':11,'Personalizado':'INS'};
const catalogPpe=['EPI',12,12,13,14,16,15,17,18,19,19,19,19,19,20,21,21,22,22,23,23,'harness',24,24];
const catalogList=kind=>[...new Set([...(kind==='equipment'?Object.keys(checks).concat(Object.keys(db.templates)):epi.concat(Object.values(stock()).map(o=>o.name))),...Object.keys(db.catalog?.[kind]||{})])];
function productArt(kind,name){
 const photo=db?.catalog?.[kind]?.[name]?.photo;
 if(photo)return '<img class="product-image" alt="" src="'+html(photo)+'">';
 const photoCells=kind==='equipment'?{'Esmerilhadeira':0,'Lixadeira / esmerilhadeira':0,'Máquina de solda':3}:{'Óculos incolor':1,'Luva de raspa':2,'Luva de soldador':2};
 const cell=photoCells[name];
 if(Number.isInteger(cell))return '<i role="img" aria-label="Imagem ilustrativa de referência" class="product-image field-product-photo" style="--px:'+cell%2*100+'%;--py:'+Math.floor(cell/2)*100+'%"></i>';
 const key=kind==='equipment'?catalogEquipment[name]:catalogPpe[epi.indexOf(name)];
 if(typeof key!=='number')return art(key||(kind==='equipment'?'INS':'EPI'));
 return '<i aria-hidden="true" class="product-image catalog-art" style="--x:'+key%5*25+'%;--y:'+Math.floor(key/5)*25+'%"></i>'
}
let catalogKind='equipment',catalogForForm=false;
function catalogPage(kind='equipment',forForm=false){
 catalogKind=kind;catalogForForm=forForm;
 const content='<div class="segmented">'+button('Equipamentos','catalog','equipment',kind==='equipment'?'selected':'')+button('EPIs','catalog','epi',kind==='epi'?'selected':'')+'</div>'+button(art('DOC')+' Guia de Campo','fgOpen',kind==='epi'?'ppe':'','field-context wide')+'<input id="catalogSearch" type="search" placeholder="Buscar no catálogo" aria-label="Buscar no catálogo"><div class="bar catalog-tools"><small>Ilustrações de referência</small>'+button(icon('plus')+' Personalizar','customProduct','','light')+'</div><div id="catalogResults"></div>';
 if(forForm){showSheet(kind==='equipment'?'Selecionar equipamento':'Selecionar EPI',content);$('#sheet .segmented').hidden=true}
 else{view='catalog';tab='Ferramentas';render(brandHeader()+pageTitle('Catálogos')+'<p>Selecione um item para iniciar um registro ou personalizar sua imagem.</p>'+content)}
 $('#catalogSearch').oninput=drawCatalog;drawCatalog()
}
function drawCatalog(){
 const q=$('#catalogSearch').value.trim().toLowerCase(),list=catalogList(catalogKind).filter(n=>n.toLowerCase().includes(q));
 $('#catalogResults').innerHTML='<div class="catalog-grid">'+list.map(n=>button(productArt(catalogKind,n)+'<b>'+html(n)+'</b>','selectProduct',n,'catalog-card')).join('')+'</div>'+(list.length?'':empty('Nenhum item encontrado.'))
}
function catalogPreview(){
 const el=$('#productPreview');if(!el)return;
 const kind=draft.t==='INS'?'equipment':'epi',name=formControl($('#record'),kind==='equipment'?'equipment':'item').value;
 el.innerHTML=button(productArt(kind,name)+'<span><b>'+html(name||'Escolher no catálogo')+'</b><small>Ver itens ilustrados</small></span>'+icon('arrow'),'pickProduct',kind,'product-preview')+(name?button(art('DOC')+' Orientação de campo','fgOpen',fieldContext(name),'field-context wide'):'')
}
async function editProduct(name=''){
 const kind=catalogKind,original=name;
 const data=await glassDialog({title:name?'Personalizar item':'Novo item',message:kind==='equipment'?'Equipamento ou área de inspeção':'Equipamento de proteção individual',image:kind==='equipment'?'INS':'EPI',inputs:[{name:'name',label:'Nome',value:name,required:true,readonly:!!name},{name:'photo',label:'Foto própria (opcional)',type:'file'}],actions:[['cancel','Cancelar'],['save','Salvar','primary']]});
 if(!data)return;
 const n=data.name.trim();if(!n||n.length>100||['__proto__','constructor','prototype'].includes(n))throw Error('Informe um nome válido de até 100 caracteres.');
 if(!original&&catalogList(kind).includes(n))throw Error('Este item já existe. Selecione-o para editar.');
 let photo=db.catalog?.[kind]?.[n]?.photo||'';
 if(data.photo?.size){if(data.photo.size>15000000)throw Error('Limite de 15 MB.');const url=URL.createObjectURL(data.photo);try{photo=await jpeg(url)}finally{URL.revokeObjectURL(url)}}
 await persist({...db,catalog:{...db.catalog,[kind]:{...db.catalog?.[kind],[n]:{photo}}}});
 if(catalogForForm){if(kind==='equipment'){const el=$('#record').elements.equipment;if(![...el.options].some(o=>o.value===n))el.add(new Option(n,n))}else{const el=formControl($('#record'),'item');if(el&&!Array.from(el.options).some(o=>o.value===n))el.add(new Option(n,n));if(draft.t==='EPI')drawDelivery()}catalogPreview();catalogPage(kind,true)}
 else catalogPage(kind);
 notice('Catálogo atualizado.')
}
async function selectProduct(name){
 if(catalogForForm){
  const field=formControl($('#record'),catalogKind==='equipment'?'equipment':'item');if(![...field.options].some(o=>o.value===name))field.add(new Option(name,name));field.value=name;field.dispatchEvent(new Event('input',{bubbles:true}));field.dispatchEvent(new Event('change',{bubbles:true}));catalogPreview();return
 }
 const choice=await glassDialog({title:name,visual:productArt(catalogKind,name),message:'Ilustração de referência. Confira o modelo e as condições reais antes de utilizar.',actions:[['cancel','Fechar'],['custom','Personalizar'],['guide','Orientação'],['use',catalogKind==='equipment'?'Inspecionar':'Entregar EPI','primary']]});
 if(choice==='custom')return editProduct(name);
 if(choice==='guide')return openFieldGuide(fieldContext(name));
 if(choice==='use'){if(!await allowNewForm())return;view='form';startForm(catalogKind==='equipment'?'INS':'EPI');const el=formControl($('#record'),catalogKind==='equipment'?'equipment':'item');if(![...el.options].some(o=>o.value===name))el.add(new Option(name,name));el.value=name;el.dispatchEvent(new Event('change',{bubbles:true}));catalogPreview()}
}
