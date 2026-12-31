// Fixtures used only to render screenshots in the isolated UI test.
animateIn=()=>{};
db={name:'Rafael',email:'demo@example.org',cfg:{brand:'',site:'',prefix:'SST'},templates:{},records:[]};
const sample=(title,due,state,i,t='AGE')=>({id:String(i),code:'SST-'+t+'-'+padCount(i),rev:1,t,f:{date:today(),time:'08:00',due,state,title},final:true,items:[],photos:[],signers:[]});
db.records=[sample('Proteção da esmerilhadeira',today(),'Em aberto',1,'NC'),sample('Treinamento NR-35',shift(today(),-2),'Pendente',2),sample('ASO periódico',today(),'Pendente',3),sample('Integração',shift(today(),5),'Pendente',4),{...sample('Colaborador de exemplo','','',5,'COL'),f:{date:today(),name:'Colaborador de exemplo',job:'Caldeireiro'}}];
db.prefs={theme:'dark'};applyPreferences();alreadyShown.add(uid+today());page('Início');
if(location.search==='?2'){startForm('INS');const f=$('#record').elements;f.equipment.value='Esmerilhadeira';f.equipment.dispatchEvent(new Event('change'));f.tag.value='EQ-014';beginInspection();chooseStatus(0)}
if(location.search==='?3'){startForm('EPI');const f=$('#record').elements;f.person.value='5';f.person.dispatchEvent(new Event('change'));formControl($('#record'),'item').value='Óculos incolor';formControl($('#record'),'item').dispatchEvent(new Event('change'));f.qty.value='2';draft.delivery=[{item:'Luva de raspa',ca:'',size:'',qty:'1'}];drawDelivery();drawPrimaryDeliveryArt();setWorkStatus('Rascunho protegido automaticamente')}
if(location.search==='?4')openFieldGuide('',true);
