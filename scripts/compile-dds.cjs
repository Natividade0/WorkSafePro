// Rebuild the offline editorial extension deterministically. Stable IDs remain in ddsdata.js.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const dir='app/src/main/assets/';
vm.runInThisContext(fs.readFileSync(dir+'ddsdata.js','utf8'));
const rows=fs.readFileSync('scripts/dds-editorial.tsv','utf8').split(/\r?\n/).filter(v=>v&&!v.startsWith('#'));
const data={};
for(const row of rows){
 const [id,why,signals,decision,avoid,...excess]=row.split('|');
 assert(!excess.length&&id&&why&&signals&&decision&&avoid,row);
 assert(!Object.hasOwn(data,id),'duplicate '+id);
 data[id]={why,signals:signals.split(';'),decision,avoid:avoid.split(';')};
 assert(data[id].signals.length===3&&data[id].avoid.length===3,id);
}
assert.equal(rows.length,300);
assert.deepEqual(Object.keys(data),ddsTopics.map(t=>t.id));
fs.writeFileSync(dir+'ddsdetail.js',"'use strict';\n// Generated from scripts/dds-editorial.tsv.\nconst ddsDetail = {\n"+Object.entries(data).map(([k,v])=>JSON.stringify(k)+':'+JSON.stringify(v)).join(',\n')+'\n};\n');
console.log('300 complementos editoriais com IDs estáveis.');
