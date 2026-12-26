const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const dir=path.join(__dirname,'../experience-lab/demos');
function app(name,values={},env={}){
 const nodes=new Map();
 function el(tag){return {tag,children:[],textContent:'',value:'',valueAsNumber:NaN,style:{},attributes:{},disabled:false,append(...x){this.children.push(...x)},replaceChildren(...x){this.children=x},reset(){},focus(){},checkValidity(){return true},setAttribute(k,v){this.attributes[k]=String(v)},get firstChild(){return {remove:()=>this.children.shift()}}}}
 const $=id=>{if(!nodes.has(id))nodes.set(id,el(id));return nodes.get(id)};
 for(const [k,v] of Object.entries(values)){ $(k).value=String(v); if(typeof v==='number')$(k).valueAsNumber=v}
 if(env.ctx)$('canvas').getContext=()=>env.ctx;
 vm.runInNewContext(fs.readFileSync(path.join(dir,name+'.js'),'utf8'),{document:{getElementById:$,createElement:el,createElementNS:(_,t)=>el(t),createTextNode:s=>({textContent:s})},...env});
 return {$,submit:()=>$('form').onsubmit({preventDefault(){}})};
}
test('DP-061 rule matching and fallback',()=>{
 const a=app('chatbot',{message:'Koľko stojí web?'});a.submit();assert.match(a.$('chat').children[1].textContent,/350/);
 a.$('message').value='Neznáma otázka';a.submit();assert.match(a.$('chat').children[3].textContent,/nepokrývajú/);
 a.$('reset').onclick();assert.equal(a.$('chat').children.length,1);
});
test('DP-062 grouped Slovak amount extracted in full',()=>{
 const a=app('document-analysis',{source:'Rozpočet 1 250,50 EUR. Kontakt demo@example.invalid.'});assert.match(a.$('money').textContent,/1 250,50 EUR/);
});
test('DP-062 empty input removes prior extraction',()=>{
 const a=app('document-analysis',{source:'650 EUR. Kontakt demo@example.invalid.'});a.$('source').value=' ';a.$('source').oninput?.();a.submit();
 assert.doesNotMatch(a.$('money').textContent,/650/);assert.doesNotMatch(a.$('emails').textContent,/example.invalid/);
});
test('DP-063 stopped/old utterance cannot overwrite active status',()=>{
 const utterances=[],voice={localService:true,lang:'sk-SK'};
 const synth={getVoices:()=>[voice],addEventListener(){},speak:u=>utterances.push(u),cancel(){}};
 function U(text){this.text=text}
 const a=app('voice-assistant',{message:'Demo',rate:1},{window:{speechSynthesis:synth,SpeechSynthesisUtterance:U,addEventListener(){}},speechSynthesis:synth,SpeechSynthesisUtterance:U});
 a.$('speak').onclick();a.$('stop').onclick();assert.match(a.$('status').textContent,/zastavené/i);
 a.$('speak').onclick();utterances[0].onerror();assert.match(a.$('status').textContent,/prebieha/i);
 utterances[1].onend();assert.match(a.$('status').textContent,/dokončené/i);
});
test('DP-063 refuses remote voice',()=>{
 const synth={getVoices:()=>[{localService:false,lang:'sk-SK'}],addEventListener(){},cancel(){},speak(){throw Error('must not speak')}};
 function U(){}
 const a=app('voice-assistant',{message:'Demo',rate:1},{window:{speechSynthesis:synth,SpeechSynthesisUtterance:U,addEventListener(){}},speechSynthesis:synth,SpeechSynthesisUtterance:U});
 assert.equal(a.$('speak').disabled,true);a.$('speak').onclick();
});
function imageApp(){
 const images=[],revoked=[];
 const ctx={fillRect(){},clearRect(){},drawImage(){},getImageData(){return {data:new Uint8ClampedArray([10,20,30,255])}}};
 function Image(){images.push(this)}
 const a=app('image-analysis',{}, {ctx,Image,URL:{createObjectURL:()=> 'blob:demo'+images.length,revokeObjectURL:u=>revoked.push(u)}});
 return {...a,images,revoked};
}
test('DP-064 invalid selection clears previous analysis',()=>{
 const a=imageApp();a.$('file').files=[{type:'text/plain',size:10}];a.$('file').onchange();
 assert.equal(a.$('palette').children.length,0);assert.equal(a.$('dimensions').textContent,'');
});
test('DP-064 new file clears old values, ignores stale image and releases URL',()=>{
 const a=imageApp();a.$('file').files=[{type:'image/png',size:10}];a.$('file').onchange();
 assert.equal(a.$('palette').children.length,0);assert.match(a.$('status').textContent,/načít/i);
 a.$('reset').onclick();a.images[0].width=10;a.images[0].height=20;a.images[0].onload();
 assert.equal(a.$('dimensions').textContent,'320 × 200 px');assert.equal(a.revoked.length,1);
});
test('DP-065 budget update drops unaffordable suggestions',()=>{
 const a=app('service-advisor',{budget:500,goal:'sales'});assert.equal(a.$('results').children.length,4);
 a.$('budget').value='100';a.$('budget').valueAsNumber=100;a.$('budget').oninput?.();
 assert.equal(a.$('results').children.length,0);
});
test('DP-066 furniture controls and reset',()=>{
 const a=app('furniture-preview',{type:'table',color:'#abcdef',x:200,y:250,scale:1});assert.equal(a.$('shape').children.length,3);a.$('reset').onclick();assert.equal(a.$('shape').children.length,6);
});
test('DP-067 navigation wraps rooms',()=>{
 const a=app('virtual-tour');a.$('prev').onclick();assert.equal(a.$('room').textContent,'Lounge');a.$('next').onclick();assert.equal(a.$('room').textContent,'Recepcia');
});
test('DP-068 product scale updates illustration',()=>{
 const a=app('product-preview',{color:'#abcdef',position:320,scale:1});a.$('scale').value='1.5';a.$('scale').oninput();assert.match(a.$('size').textContent,/45 cm/);
});
test('DP-069 selection cannot duplicate product',()=>{
 const a=app('virtual-showroom');a.$('save').onclick();a.$('save').onclick();assert.equal(a.$('selection').children.length,1);a.$('clear').onclick();assert.equal(a.$('selection').children.length,0);
});
test('DP-070 slide navigation clamps at bounds',()=>{
 const a=app('interactive-presentation');for(let i=0;i<6;i++)a.$('next').onclick();assert.equal(a.$('counter').textContent,'4 / 4');assert.equal(a.$('next').disabled,true);a.$('reset').onclick();assert.equal(a.$('counter').textContent,'1 / 4');
});
