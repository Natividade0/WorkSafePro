// Node 22+, no network. Test the same scripts delivered in the APK.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict'),z=require('node:zlib')
const root='app/src/main/assets/'
global.window=global;global.scrollTo=()=>{}
global.indexedDB={open(){return {}}}
global.document={addEventListener(){},querySelector(k){return nodes[k]??={elements:{equipment:{},person:{}},value:"",addEventListener(){},querySelectorAll:()=>[]}}}
const nodes={}
global.localStorage={getItem:()=>''}
global.require=require
vm.runInThisContext(z.gunzipSync(fs.readFileSync(root+'vendor.js.gz')).toString())
for (const file of ['vault','forms','reports','app'])vm.runInThisContext(fs.readFileSync(root+file+'.js','utf8'),{filename:file})
async function test(){
 const salt=b64(random(16)),k=await derive('teste-local-123',salt)
 const pack=await seal({nome:'Ensaio'},k,salt)
 assert.equal((await unseal(pack,k)).nome,'Ensaio')
 await assert.rejects(()=>unseal(pack,random(32)))
 assert.equal(shift('2027-01-01',-1),'2026-12-31')
 const cfg={company:'JMV Serviços Industriais Ltda.',brand:'JMV Soluções Industriais',address:'Matão, SP',color:'#304e79',cnpj:'15.568.755/0001-64',prefix:'SST'}
 db={name:'Teste',email:'teste@example.org',templates:{},records:[],cfg}
 for(const tab of ['Início','Ferramentas','Equipe','Registros','Conta','Agenda'])page(tab)
 for(const t in types)startForm(t)
 const f={date:'2026-12-23',time:'08:00',owner:'Equipe de teste',site:'Exemplo',title:'Demonstração • registro de presença',body:'Demonstração de formulário para validação. Não utilizar como registro de trabalho.',duration:'10'}
 const r={t:'DDS',f,cfg,code:'SST-DDS-00001',rev:1,issued:'23/12/2026, 08:05:00',items:[],signers:Array.from({length:23},(_,i)=>({name:'Participante de exemplo '+(i+1),job:'Exemplo',reg:'000'+i})),photos:[]}
 r.hash=await digest(JSON.stringify(r))
 assert(await checkHash(r))
 f.owner='Mudança';assert(!await checkHash(r));f.owner='Equipe de teste'
 db.records=[{id:'a',t:'EST',f:{item:'Luva',qty:10,ca:'1',movement:'Entrada'},final:true},{id:'b',t:'EPI',f:{item:'Luva',qty:3,ca:'1'},final:true},{id:'c',t:'EPI',f:{item:'Luva',qty:2,ca:'1'},prev:'b',final:false}]
 assert.equal(Object.values(stock())[0].total,7);db.records[2].final=true;assert.equal(Object.values(stock())[0].total,8)
 if(process.env.LOGO){
  jpeg=async()=>fs.readFileSync(process.env.LOGO)
  let data;sendFile=(name,v)=>{data=v}
  await report([r]);assert((await PDFLib.PDFDocument.load(data)).getPageCount()>=3)
  notice=()=>{};await verify(new Blob([data]));fs.writeFileSync('/tmp/demo.pdf',data)
  data[25]^=1;await assert.rejects(()=>verify(new Blob([data])))
 }
 console.log('OK')
}
test().catch(e=>{console.error(e);process.exitCode=1})
