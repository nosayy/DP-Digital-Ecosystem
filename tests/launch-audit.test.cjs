const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const root=path.resolve(__dirname,'..');
const base='experience-lab/demos/';
function client(saved){
 const nodes=new Map();
 function el(){return {children:[],textContent:'',value:'',append(...x){this.children.push(...x)},replaceChildren(){this.children=[]},reset(){},focus(){},checkValidity(){return true}}}
 const $=id=>{if(!nodes.has(id))nodes.set(id,el());return nodes.get(id)};
 let stored;
 vm.runInNewContext(fs.readFileSync(path.join(root,base,'clients.js'),'utf8'),{document:{getElementById:$,createElement:el},localStorage:{getItem:()=>JSON.stringify(saved),setItem:(_,v)=>{stored=JSON.parse(v)}},confirm:()=>true});
 return {$,stored:()=>stored};
}
const row=(id,name)=>({id,name,service:'Web',state:'Rokovanie',amount:100});
test('CRM duplicate IDs do not delete two customers',()=>{
 const c=client([row('a','First'),row('a','Second'),row('recovered-1','Third')]);
 assert.equal(c.$('list').children.length,3); assert.match(c.$('status').textContent,/opravené/);
 c.$('list').children[0].children[3].onclick();
 assert.deepEqual(c.stored().map(x=>x.name),['Second','Third']);
 assert.equal(new Set(c.stored().map(x=>x.id)).size,2);
});
test('CRM empty ID becomes editable without losing rows',()=>{
 const c=client([row('','Empty'),row('x','Other')]);
 c.$('list').children[0].children[2].onclick();
 c.$('name').value='Edited';c.$('service').value='Web';c.$('state').value='Rokovanie';c.$('amount').valueAsNumber=1;
 c.$('form').onsubmit({preventDefault(){}});
 assert.deepEqual(c.stored().map(x=>x.name),['Edited','Other']);
});
for(const p of ['offline-suite-sw.js','tasks/sw.js','stock/sw.js','service/sw.js']){
 test(p+' precaches complete stylesheet dependency',async()=>{
  const handlers={};let listed=[],response;
  const href='https://example.test/'+base+p;
  const cached={match:async()=>({offline:true}),addAll:async a=>{listed=a}};
  vm.runInNewContext(fs.readFileSync(path.join(root,base,p),'utf8'),{URL,self:{location:{href},addEventListener:(name,fn)=>handlers[name]=fn,skipWaiting:()=>Promise.resolve(),clients:{claim:()=>Promise.resolve()}},caches:{open:async()=>cached,keys:async()=>[]},fetch:async()=>{throw Error('offline')},Response});
  handlers.install({waitUntil:p=>response=p});await response;
  const tokenUrl='https://example.test/design-system/tokens.css';
  assert.ok(listed.includes(tokenUrl));assert.ok(listed.includes('https://example.test/design-system/components.css'));
  for(const u of listed)assert.ok(fs.existsSync(path.join(root,new URL(u).pathname)),u);
  handlers.fetch({request:{method:'GET',url:tokenUrl},respondWith:p=>response=p});assert.deepEqual(await response,{offline:true});
 });
}
