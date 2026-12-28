// Dados fictícios exclusivamente para captura de interface em CI.
animateIn=()=>{};
db={name:'Rafael',email:'demo@example.org',cfg:{brand:'',site:'',prefix:'SST'},templates:{},records:[]};
const sample=(title,due,state,i,t='AGE')=>({id:String(i),code:'SST-'+t+'-'+padCount(i),rev:1,t,f:{date:today(),time:'08:00',due,state,title},final:true,items:[],photos:[],signers:[]});
db.records=[sample('Treinamento NR-35',shift(today(),-2),'Pendente',1),sample('ASO periódico',today(),'Pendente',2),sample('Integração',shift(today(),5),'Pendente',3),sample('Treinamento NR-06',shift(today(),20),'Pendente',4),sample('Integração concluída',today(),'Concluído',5)];
alreadyShown.add(uid+today());
page('Início');
if(location.search==='?1'){working={draft:{t:'DDS',f:{title:'Registro de DDS'},items:[],signers:[],photos:[],alerts:[]},at:new Date().toISOString()};page('Início')}
if(location.search==='?2')dueCenter('all');
if(location.search==='?3'){
 startForm('EPI');$('#record').elements.item.value='Óculos incolor';$('#record').elements.ca.value='';$('#record').elements.qty.value='2';draft.delivery=[{item:'Luva de raspa',ca:'',size:'',qty:'1'}];drawDelivery();catalogPreview();setWorkStatus('Rascunho protegido automaticamente');$('#productPreview').scrollIntoView()
}
if(location.search==='?4'){page('Conta');$('#reminderPrefs').closest('details').open=true;$('#reminderPrefs').scrollIntoView({block:'center'})}
