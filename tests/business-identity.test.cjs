const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const dir=path.join(__dirname,'../experience-lab/demos');
function app(name,data){
 const nodes=new Map();
 function el(tag){return {tag,children:[],textContent:'',value:'',checked:false,style:{},append(...x){this.children.push(...x)},replaceChildren(){this.children=[]},reset(){},focus(){},checkValidity(){return true},setAttribute(){}}}
 const $=id=>{if(!nodes.has(id))nodes.set(id,el(id));return nodes.get(id)};
 if(name==='projects')$('filter').value='all';
 let stored;
 vm.runInNewContext(fs.readFileSync(path.join(dir,name+'.js'),'utf8'),{document:{getElementById:$,createElement:el},localStorage:{getItem:()=>JSON.stringify(data),setItem:(_,v)=>{stored=JSON.parse(v)}},confirm:()=>true,crypto:{randomUUID:()=> 'new-id'}});
 return {$,stored:()=>stored};
}
const find=(el,text)=>el.children.find(x=>x.textContent===text);
test('pipeline move affects only selected deal',()=>{
 const x=app('pipeline',[{id:'a',name:'First',job:'Web',amount:100,stage:0},{id:'a',name:'Second',job:'Web',amount:200,stage:0}]);
 const lane=x.$('board').children[0],option=lane.children[2].children.find(e=>e.tag==='select');
 option.value='1';option.onchange();
 assert.deepEqual(x.stored().map(y=>y.stage),[1,0]);
});
test('contacts delete affects only selected contact',()=>{
 const row=name=>({id:'a',name,company:'Demo',email:'',phone:'',category:'Klient',note:'',favorite:false});
 const x=app('contacts',[row('First'),row('Second')]);
 find(x.$('list').children[0],'Odstrániť').onclick();
 assert.deepEqual(x.stored().map(y=>y.name),['Second']);
});
test('projects duplicate task IDs remove only one task, project IDs remain unique',()=>{
 const row=(name,tasks)=>({id:'a',name,client:'Demo',due:'2027-01-05',amount:100,priority:'Normálna',tasks});
 const x=app('projects',[row('First',[{id:'t',name:'Task 1',done:false},{id:'t',name:'Task 2',done:false}]),row('Second',[])]);
 const card=x.$('projects').children[0],task=card.children.find(e=>e.className==='task');
 find(task,'×').onclick();
 assert.deepEqual(x.stored()[0].tasks.map(t=>t.name),['Task 2']);
 assert.equal(new Set(x.stored().map(y=>y.id)).size,2);
 find(x.$('projects').children[0],'Odstrániť projekt').onclick();
 assert.deepEqual(x.stored().map(y=>y.name),['Second']);
});
const fixtures={
 communication:{client:'Demo',channel:'E-mail',message:'Test',due:'2027-01-05'},
 inventory:{name:'Demo',sku:'TEST',qty:'4',min:'1'},
 assets:{name:'Demo',code:'X',location:'Sklad',due:'2027-01-05'},
 attendance:{name:'Demo',due:'2027-01-05',hours:'480'},
 tasks:{name:'Demo',owner:'Demo',due:'2027-01-05',priority:'Normálna'},
 production:{name:'Demo',qty:'4',min:'10'}
};
for(const [name,fields] of Object.entries(fixtures)){
 test(name+' edits only the chosen duplicate ID and preserves empty ID',()=>{
  const keys=Object.keys(fields),primary=keys[0];
  const rows=[{...fields,id:'a',done:false},{...fields,id:'a',done:false,[primary]:'Second'},{...fields,id:'',done:false,[primary]:'Third'},{...fields,id:'recovered-1',done:false,[primary]:'Fourth'}];
  if(name==='inventory')rows.forEach((v,i)=>v.sku='SKU-'+i);
  const x=app(name,rows);
  find(x.$('list').children[1],'Upraviť').onclick();
  x.$(primary).value='Edited'; x.$('form').onsubmit({preventDefault(){}});
  assert.deepEqual(x.stored().map(y=>y[primary]),['Demo','Edited','Third','Fourth']);
  assert.equal(new Set(x.stored().map(y=>y.id)).size,4);
  assert.ok(x.stored().every(y=>y.id.trim()));
 });
}
