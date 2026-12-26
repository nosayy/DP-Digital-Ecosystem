const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const dir=path.join(__dirname,'../experience-lab/demos');
function app(name,values={},env={}){
 const nodes=new Map();
 function el(tag){return {tag,children:[],textContent:'',value:'',valueAsNumber:NaN,style:{},attributes:{},disabled:false,append(...x){this.children.push(...x)},replaceChildren(...x){this.children=x},focus(){},checkValidity(){return true},setAttribute(k,v){this.attributes[k]=String(v)},addEventListener(k,f){this['on'+k]=f}}}
 const $=id=>{if(!nodes.has(id))nodes.set(id,el(id));return nodes.get(id)};
 for(const [k,v] of Object.entries(values)){ $(k).value=String(v); if(typeof v==='number')$(k).valueAsNumber=v}
 vm.runInNewContext(fs.readFileSync(path.join(dir,name+'.js'),'utf8'),{document:{getElementById:$,createElement:el,createElementNS:(_,t)=>el(t),createTextNode:s=>({textContent:s})},...env});
 return {$,submit:()=>$('form').onsubmit({preventDefault(){}})};
}
const num=s=>Number(s.replace(/[^\d,.-]/g,'').replace(',','.'));
test('DP-071 failed furniture placement leaves grid size unchanged',()=>{
 const a=app('floorplan-editor',{w:6,h:4,x:1,y:1,type:'desk'});
 a.submit();assert.equal(a.$('list').children.length,1);
 a.$('w').valueAsNumber=8;a.$('h').valueAsNumber=5;a.submit();
 assert.equal(a.$('list').children.length,1);assert.match(a.$('area').textContent,/24 m²/);
});
test('DP-072 grid cost, undo and reset',()=>{
 const a=app('garden-editor',{type:'tree'});assert.match(a.$('cost').textContent,/288 €/);
 a.$('garden').children[0].onclick();assert.match(a.$('cost').textContent,/345 €/);
 a.$('undo').onclick();assert.match(a.$('cost').textContent,/288 €/);
 a.$('garden').children[1].onclick();a.$('reset').onclick();assert.equal(a.$('undo').disabled,true);
});
test('DP-073 layers cap and undo',()=>{
 const a=app('graphic-editor',{shape:'rect',x:300,y:180,color:'#b5ff00'});
 for(let i=0;i<55;i++)a.$('add').onclick();assert.equal(a.$('art').children.length,50);assert.equal(a.$('add').disabled,true);
 a.$('undo').onclick();assert.equal(a.$('art').children.length,49);assert.equal(a.$('add').disabled,false);
});
test('DP-074 largest cube fits all rotations within SVG bounds, volume correct',()=>{
 const a=app('3d-editor',{w:180,h:180,d:180,angle:45,material:'#b5ff00'});
 for(let i=0;i<=360;i+=15){a.$('angle').value=String(i);a.$('angle').oninput();for(const poly of a.$('art').children)for(const p of poly.attributes.points.split(' ')){const [x,y]=p.split(',').map(Number);assert.ok(x>=10&&x<=590&&y>=10&&y<=350, 'rotation '+i+' clipped '+p)}}
 assert.match(a.$('status').textContent,/5832\.0 litrov/);
});
test('DP-075 live text is not assigned as HTML; section toggle updates preview',()=>{
 const a=app('web-editor',{heading:'<script>demo</script>',description:'<b>text</b>',color:'#b5ff00'});let root=a.$('preview').children[0];
 assert.equal(root.children[0].textContent,'<script>demo</script>');assert.equal(root.children.length,2);
 a.$('services').checked=true;a.$('services').oninput();assert.equal(a.$('preview').children[0].children.length,4);
});
test('DP-076 energy conservation and no-sun edge case',()=>{
 const a=app('energy-simulation',{power:5,use:15,sun:4});const vals=()=>a.$('results').children.map(x=>num(x.children[0].textContent));assert.deepEqual(vals(),[16,15,0,1]);a.$('sun').value='0';a.$('sun').oninput();assert.deepEqual(vals(),[0,15,15,0]);
});
test('DP-077 tank overflow and dry-tank balance (base model only)',()=>{
 const a=app('water-simulation',{capacity:500,inflow:50,outflow:0,time:120});const vals=()=>a.$('results').children.map(x=>num(x.children[0].textContent));assert.deepEqual(vals(),[500,0,5625,0]);
 a.$('inflow').value='0';a.$('outflow').value='50';a.$('outflow').oninput();assert.deepEqual(vals(),[0,500,0,5875]);
});
test('DP-078 gear ratio and torque efficiency',()=>{
 const a=app('gear-simulation',{driver:20,driven:40,rpm:600,torque:20});const vals=()=>a.$('results').children.map(x=>num(x.children[0].textContent.split(': ').slice(1).join(': ').replace(': 1','')));assert.deepEqual(vals(),[2,300,38]);
});
test('DP-079 production capacity and full downtime',()=>{
 const a=app('production-simulation',{hours:8,down:30,cut:40,assembly:60,pack:30,reject:3,target:400});const vals=()=>a.$('metrics').children.map(x=>num(x.children[0].textContent));assert.deepEqual(vals(),[450,436,14,36,450]);
 a.$('hours').value='1';a.$('down').value='120';a.$('down').oninput();assert.deepEqual(vals(),[0,0,0,-400,0]);
});
function physics(phase){
 const frames=new Map();let seq=0,now=0;
 const a=app('physics-simulation',{speed:20,angle:45,gravity:9.81,phase},{requestAnimationFrame:f=>{frames.set(++seq,f);return seq},cancelAnimationFrame:id=>frames.delete(id),performance:{now:()=>now},matchMedia:()=>({matches:false})});
 return {...a,tick:t=>{now=t;const jobs=[...frames];frames.clear();for(const [,f]of jobs)f(t)}};
}
test('DP-080 playing from scrubbed phase continues instead of jumping to start',()=>{
 const a=physics(50);a.$('play').onclick();a.tick(100);assert.ok(Number(a.$('phase').value)>50);
 a.$('play').onclick();const paused=Number(a.$('phase').value);a.$('play').onclick();a.tick(200);assert.ok(Number(a.$('phase').value)>paused);
});
test('DP-080 analytical range and time, zero speed stops flight',()=>{
 const a=physics(0);const vals=()=>a.$('metrics').children.filter(e=>e.tag==='dd').map(x=>num(x.textContent));assert.deepEqual(vals().slice(0,3),[40.77,10.19,2.88]);a.$('speed').value='0';a.$('speed').oninput();assert.equal(a.$('play').disabled,true);
});
