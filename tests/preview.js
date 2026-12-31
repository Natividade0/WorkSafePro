// Fixtures used only to render screenshots in the isolated UI test.
animateIn=()=>{};
db={name:'Rafael',email:'demo@example.org',cfg:{brand:'',site:'',prefix:'SST'},templates:{},records:[]};
const sample=(title,due,state,i,t='AGE')=>({id:String(i),code:'SST-'+t+'-'+padCount(i),rev:1,t,f:{date:today(),time:'08:00',due,state,title},final:true,items:[],photos:[],signers:[]});
db.records=[sample('Proteção da esmerilhadeira',today(),'Em aberto',1,'NC'),sample('Treinamento NR-35',shift(today(),-2),'Pendente',2),sample('ASO periódico',today(),'Pendente',3),sample('Integração',shift(today(),5),'Pendente',4),{...sample('Colaborador de exemplo','','',5,'COL'),f:{date:today(),name:'Colaborador de exemplo',job:'Caldeireiro'}}];
db.prefs={theme:'dark'};applyPreferences();alreadyShown.add(uid+today());page('Início');
if(location.search==='?2'){startForm('INS');const f=$('#record').elements;f.equipment.value='Esmerilhadeira';f.equipment.dispatchEvent(new Event('change'));f.tag.value='EQ-014';beginInspection();chooseStatus(0)}
if(location.search==='?3'){startForm('EPI');const f=$('#record').elements;f.person.value='5';f.person.dispatchEvent(new Event('change'));formControl($('#record'),'item').value='Óculos incolor';formControl($('#record'),'item').dispatchEvent(new Event('change'));f.ca.value='12345';f.qty.value='2';draft.delivery=[{item:'Luva de raspa',ca:'23456',size:'',qty:'1'}];drawDelivery();$('.primary-delivery .item-summary').click();drawPrimaryDeliveryArt();setWorkStatus('Rascunho protegido automaticamente')}
if(location.search==='?4'){fieldRememberConsult('grinder');openFieldGuide('',true)}
if(location.search==='?1'){working={draft:{t:'INS',f:{equipment:'Esmerilhadeira',tag:'EQ-014'},items:Array.from({length:8},(_,j)=>({status:j<4?'Conforme':''})),signers:[],photos:[],alerts:[]},at:new Date().toISOString()};page('Início')}
if(location.search==='?5'){Object.assign(db.records[0].f,{body:'Proteção do disco trincada.',action:'Equipamento retirado de uso.',assignee:'Manutenção'});db.records.push({...sample('Comunicação','','',9,'DIA'),f:{linkedId:'1',actKind:'Comunicação',date:today(),time:'08:18',contact:'Manutenção',body:'Troca solicitada',commState:'Aguardando retorno'}});detail('1')}
if(location.search==='?6')ddsHub(true)
if(location.search==='?7')page('Registros')
if(location.search==='?8')profileMenu()
if(Number(location.search.slice(1))>=9){
 db.fieldPlans={[today()]:['high','lift','belt']};openFieldGuide('',true);
 if(location.search==='?9'){planDate=today();fieldView='day'}
 if(location.search==='?10'){fieldView='lessons';fieldLessonId='grinder';chapter=2}
 if(location.search==='?11'){fieldView='quiz';fieldQuizId='v-levels'}
 if(location.search==='?12'){fieldView='quick';fieldLessonId='weld'}
 paintFieldGuide()
}
