// Somente para capturas em perfil descartável. Não é incluído no APK.
animateIn=()=>{};
db={name:'Rafael',email:'demo@example.org',cfg:{brand:'',site:'',prefix:'SST'},templates:{},records:[]};
const sample=(title,date,time,i)=>({id:String(i),code:'T-'+i,rev:1,t:'AGE',f:{time,date,due:date,dueTime:time,state:i<8?'Concluído':'Pendente',title},final:true,items:[],photos:[],signers:[]})
db.records=Array.from({length:11},(_,i)=>sample(i===8?'Treinamento NR-35':i===9?'ASO periódico':'Inspeção de equipamento',today(),i===8?'08:00':'10:30',i))
if(location.search==='?1'){
 db.records[9].f.due=shift(today(),1);
 db.records[10].f.due='';db.records[10].final=false
}
alreadyShown.add(uid+today())
page('Início');
if(location.search==='?2'){db.records[8].f.title='NR-35';db.records[8].f.due=shift(today(),1);db.records[8].alerts=[1];db.records[9].f.state=db.records[10].f.state='Concluído';openCreate()}
if(location.search==='?3'){
 startForm('INS');let form=$('#record');form.elements.equipment.selectedIndex=1;form.elements.equipment.onchange();form.elements.tag.value='EQ-014';draft.items=Array.from({length:10},()=>({text:'A proteção do disco está instalada e firme?',status:'Conforme',note:''}));beginInspection();inspectionIndex=3;paintInspection(1)
}
if(location.search==='?4'){db.records=db.records.filter(r=>r.id==='8'||r.id==='10');
 db.records[1].t='INS';
 for(const n of [3,5,9,18,25]){
  const date=today().slice(0,8)+padCount(n);
  const event=sample('Exemplo',date,'10:30',n+11);
  if(n===3||n===18)event.f.state='Concluído';
  db.records.push(event)
 }
 page('Agenda')}

if(location.search==='?1')catalogPage('equipment');
if(location.search==='?2'){closeSheet();catalogPage('epi')}
if(location.search==='?3'){exitInspection();backPage()}
if(location.search==='?4')page('Conta')
