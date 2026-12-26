const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const dir=path.join(__dirname,'../experience-lab/demos');
const configs=[
 {name:'hotel',key:'dp086-hotel-v1',values:{guests:2},date:'arrival',slot:'room'},
 {name:'salon',key:'dp087-salon-v1',values:{},date:'date',slot:'slot'},
 {name:'garage',key:'dp088-garage-v1',values:{vehicle:'Demo vozidlo'},date:'date',slot:'slot'},
 {name:'restaurant',key:'dp089-restaurant-v1',values:{guests:2,duration:90},date:'date',slot:'table'},
 {name:'service',key:'dp090-booking-v1',values:{mode:'online',filter:'all'},date:'date',slot:'slot'}
];
let seq=0;
class FixedDate extends Date {constructor(...a){super(...(a.length?a:['2026-12-28T07:00:00']))}}
const queues=new WeakMap();
function app(c,storage=new Map(),fail=false,locked=false){
 const nodes=new Map();
 function el(tag){let value='',content='';return {tag,children:[],disabled:false,checked:false,
 get value(){return value},set value(v){value=String(v)},
 get textContent(){return content},set textContent(v){content=String(v);this.children=[]},
 append(...xs){for(const x of xs){if(x.tag==='option'&&!this.children.length)this.value=x.value;this.children.push(x)}},
 replaceChildren(...xs){this.children=[];content='';this.value='';this.append(...xs)},
 setAttribute(){},addEventListener(k,f){this['on'+k]=f}}}
 const $=id=>{if(!nodes.has(id))nodes.set(id,el(id));return nodes.get(id)};
 for(const [k,v] of Object.entries(c.values))$(k).value=v;
 vm.runInNewContext(fs.readFileSync(path.join(dir,c.name+'-booking.js'),'utf8'),{document:{getElementById:$,createElement:el},Date:FixedDate,
 navigator:locked?{locks:{request:(key,fn)=>{const prev=queues.get(storage)||Promise.resolve();const next=prev.then(fn);queues.set(storage,next.catch(()=>{}));return next}}}:undefined,
 localStorage:{getItem:k=>storage.get(k)??null,setItem:(k,v)=>{if(fail)throw Error('quota');storage.set(k,v)}},crypto:{randomUUID:()=>String(++seq)},confirm:()=>true});
 return {$,submit:()=>$('form').onsubmit({preventDefault(){}}),records:()=>JSON.parse(storage.get(c.key)||'[]'),storage};
}
for(const c of configs){
 test(c.name+' stale tab cannot overwrite another tab booking',async()=>{
  const data=new Map(),a=app(c,data),b=app(c,data);
  assert.equal(a.$('book').disabled,false);assert.equal(b.$('book').disabled,false);
  await a.submit();const original=data.get(c.key);assert.equal(a.records().length,1);
  await b.submit();assert.equal(data.get(c.key),original);assert.match(b.$('status').textContent,/obnov|zmenil/i);
 });
 test(c.name+' persistence and same-resource overlap prevention',async()=>{
  const a=app(c),slot=a.$(c.slot).value;await a.submit();assert.equal(a.records().length,1);
  const loaded=app(c,a.storage);assert.equal(loaded.records().length,1);
  assert.ok(!loaded.$(c.slot).children.some(e=>e.value===slot));
  const row=loaded.$('list').children[0];assert.ok(row);await row.children.at(-1).onclick();assert.equal(loaded.records().length,0);
  assert.ok(loaded.$(c.slot).children.some(e=>e.value===slot));
 });
 test(c.name+' corrupt storage is preserved and write errors do not claim success',async()=>{
  const data=new Map([[c.key,'not JSON']]),a=app(c,data);assert.equal(a.$('book').disabled,true);await a.submit();assert.equal(data.get(c.key),'not JSON');
  const b=app(c,new Map(),true);await b.submit();assert.equal(b.records().length,0);assert.match(b.$('status').textContent,/zlyhalo/i);
 });
}

for(const c of configs){
 test(c.name+' serialized simultaneous tab submissions preserve first booking',async()=>{
  const data=new Map(),a=app(c,data,false,true),b=app(c,data,false,true);
  await Promise.all([a.submit(),b.submit()]);
  assert.equal(a.records().length,1);assert.match(a.$('status').textContent,/uložen/i);
  assert.match(b.$('status').textContent,/obnov/i);assert.equal(b.$('book').disabled,true);
 });
}
test('garage state change from stale tab cannot erase a newly added job',async()=>{
 const c=configs[2],data=new Map(),a=app(c,data);await a.submit();
 const stale=app(c,data);a.$('vehicle').value='Druhé demo vozidlo';await a.submit();
 const expected=data.get(c.key),state=stale.$('list').children[0].children[2];
 state.value='Hotové';await state.onchange();assert.equal(data.get(c.key),expected);assert.match(stale.$('status').textContent,/obnov/i);
});
test('service reschedule from stale tab cannot erase a newly added booking',async()=>{
 const c=configs[4],data=new Map(),a=app(c,data);await a.submit();
 const stale=app(c,data);stale.$('list').children[0].children[2].onclick();await a.submit();
 const expected=data.get(c.key);stale.$('slot').value='600';await stale.submit();
 assert.equal(data.get(c.key),expected);assert.match(stale.$('status').textContent,/obnov/i);
});
