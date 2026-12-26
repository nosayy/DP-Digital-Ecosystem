const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const dir=path.join(__dirname,'../experience-lab/demos');
function app(name,values={}){
 const nodes=new Map(),events={}; let printed=0,copied=[];
 function el(tag){return {tag,children:[],textContent:'',value:'',valueAsNumber:NaN,style:{},disabled:false,append(...x){this.children.push(...x)},prepend(x){this.children.unshift(x)},replaceChildren(){this.children=[]},checkValidity(){return true},focus(){},setAttribute(){},addEventListener(k,f){this['on'+k]=f}}}
 const $=id=>{if(!nodes.has(id))nodes.set(id,el(id));return nodes.get(id)};
 for(const [k,v] of Object.entries(values)){ $(k).value=String(v); if(typeof v==='number')$(k).valueAsNumber=v; }
 vm.runInNewContext(fs.readFileSync(path.join(dir,name+'.js'),'utf8'),{document:{getElementById:$,createElement:el},window:{print(){printed++},addEventListener(k,f){events[k]=f}},navigator:{clipboard:{writeText:async v=>{copied.push(v)}}}});
 return {$,printed:()=>printed,copied,events,submit:()=>$('form').onsubmit({preventDefault(){}}),input:()=>$('form').oninput?.(),change:()=>$('form').onchange?.()};
}
test('DP-051 invalid quote clears previous customer and price, blocks print',()=>{
 const a=app('documents',{client:'First',service:'Web',qty:2,price:12.34});
 assert.equal(a.$('who').textContent,'First');
 a.$('client').value='  ';a.input();
 assert.doesNotMatch(a.$('who').textContent,/First/);assert.equal(a.$('total').textContent,'');
 a.$('print').onclick();assert.equal(a.printed(),0);
});
test('DP-051 valid edited quantities update preview and print',()=>{
 const a=app('documents',{client:'First',service:'Web',qty:2,price:12.34});
 a.$('qty').value='3';a.$('qty').valueAsNumber=3;a.input();
 assert.match(a.$('what').textContent,/3/);assert.match(a.$('total').textContent,/37,02/);
 a.$('print').onclick();assert.equal(a.printed(),1);
});
test('DP-052 copy uses current client and does not create simulated sends',async()=>{
 const a=app('email-flow',{client:'First',trigger:'Nový dopyt'});
 a.$('client').value='Second';a.$('trigger').value='Follow-up';
 await a.$('copy').onclick();
 assert.match(a.copied[0],/Second/);assert.match(a.copied[0],/Pripomenutie/);assert.equal(a.$('log').children.length,0);
});
test('DP-052 invalid client does not copy stale email',async()=>{
 const a=app('email-flow',{client:'First',trigger:'Nový dopyt'});
 a.$('client').value=' ';a.input();
 assert.equal(a.$('message').textContent,'');await a.$('copy').onclick();assert.equal(a.copied.length,0);
});
test('DP-053 changed order invalidates old result and insufficient stock is non-mutating',()=>{
 const a=app('order-flow',{order:'DEMO-1',qty:3,stock:12});a.submit();
 assert.equal(a.$('progress').value,4);assert.match(a.$('remaining').textContent,/9/);
 a.$('qty').value='15';a.$('qty').valueAsNumber=15;a.input();
 assert.equal(a.$('progress').value,0);assert.equal(a.$('remaining').textContent,'');
 a.submit();assert.equal(a.$('progress').value,2);assert.match(a.$('remaining').textContent,/12/);
});
test('DP-054 edited draft cannot approve old request; new amount requires two steps',()=>{
 const a=app('approvals',{name:'First',amount:499});
 a.$('name').value='Second';a.$('amount').value='500';a.$('amount').valueAsNumber=500;a.input();
 assert.equal(a.$('approve').disabled,true);a.$('approve').onclick();
 assert.equal(a.$('log').children.length,1);
 a.submit();assert.equal(a.$('nameout').textContent,'Second');a.$('approve').onclick();
 assert.match(a.$('state').textContent,/financie/);a.$('approve').onclick();assert.equal(a.$('state').textContent,'Schválené');
});
const num=s=>Number(s.replace(/[^\d,.-]/g,'').replace(',','.'));
test('DP-055 report Q1 profit and Q2 profit',()=>{
 const a=app('reports',{period:'0'});assert.equal(num(a.$('total').textContent),8700);
 a.$('period').value='1';a.$('period').onchange();assert.equal(num(a.$('total').textContent),17000);
});
test('DP-056 revenue filters and month selection',()=>{
 const a=app('revenue',{period:'0',segment:'web'});assert.equal(num(a.$('total').textContent),39700);
 a.$('period').value='1';a.$('period').onchange();assert.equal(num(a.$('total').textContent),63200);
 a.$('chart').children[0].onclick();assert.match(a.$('detail').textContent,/Júl/);
});
for(const [name,expected] of [['costs',42100],['production-dashboard',94.2],['traffic',87900],['profitability',25700]]){
 test(name+' total and filter reset',()=>{
  const a=app(name,{period:'all'});assert.equal(num(a.$('total').textContent),expected);
  a.$('chart').children[5].onclick();a.$('period').value='0';a.$('period').onchange();assert.equal(a.$('chart').children.length,3);assert.equal(a.$('detail').textContent,'Vyberte mesiac.');
 });
}
