const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),vm=require('node:vm'),path=require('node:path');
const dir=path.join(__dirname,'../experience-lab/demos');
function app(name,values={},storage=new Map(),env={},expose=''){
 const nodes=new Map();
 function el(tag){let value='',content='';return {tag,children:[],dataset:{},disabled:false,hidden:false,checked:false,style:{},classList:{add(){},toggle(){}},
 get value(){return value},set value(v){value=String(v)},get textContent(){return content},set textContent(v){content=String(v);this.children=[]},
 append(...xs){this.children.push(...xs)},replaceChildren(...xs){this.children=xs;content=''},setAttribute(){},focus(){},select(){},click(){},addEventListener(k,f){this['on'+k]=f}}}
 const $=id=>{if(!nodes.has(id))nodes.set(id,el(id));return nodes.get(id)};
 for(const [k,v] of Object.entries(values))typeof v==='object'?Object.assign($(k),v):$(k).value=v;
 const doc={getElementById:$,createElement:tag=>Object.assign(el(tag),tag==="canvas"?{getContext:()=>env.canvasContext}:{}),addEventListener(){}};const math=Object.create(Math);math.random=()=>.9999;
 const context={document:doc,window:{addEventListener(){}},Math:math,localStorage:{getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,v)},confirm:()=>true,requestAnimationFrame:()=>1,...env};
 let source=fs.readFileSync(path.join(dir,name+'.js'),'utf8');if(expose)source=source.replace(/\}\)\(\);?$/,';'+expose+'})();');
 vm.runInNewContext(source,context);return {$,storage,context};
}
function answerQuiz(a,count){for(let i=0;i<8;i++){const correct=i%3;const btn=a.$('answers').children.find(b=>Number(b.dataset.index)===(i<count?correct:(correct+1)%3));btn.onclick();a.$('next').onclick()}}
test('DP-091 lower score in stale tab does not overwrite best',()=>{
 const data=new Map(),a=app('digital-quiz',{},data),b=app('digital-quiz',{},data);
 answerQuiz(a,8);answerQuiz(b,3);assert.equal(data.get('dp091-quiz-best-v1'),'800');
});
function contest(storage){
 let now=0,tick;const math=Object.create(Math);let n=0;math.random=()=>((n++)%16)/16;
 const a=app('skill-contest',{name:'Demo'},storage,{Math:math,performance:{now:()=>now},setInterval:f=>{tick=f;return 1},clearInterval(){}});
 return {...a,finish:()=>{now=30000;tick()}};
}
test('DP-092 deadline records hits, stopped trial is not saved',()=>{
 const data=new Map(),a=contest(data);a.$('start').onclick();a.$('arena').children[0].onclick();a.finish();assert.equal(JSON.parse(data.get('dp092-contest-v1'))[0].score,10);
 a.$('start').onclick();a.$('stop').onclick();assert.equal(JSON.parse(data.get('dp092-contest-v1')).length,1);
});
test('DP-093 stale training save preserves completed lesson',()=>{
 const data=new Map(),a=app('staff-training',{},data),b=app('staff-training',{},data);
 a.$('answers').children[1].onclick();b.$('answers').children[0].onclick();
 assert.deepEqual(JSON.parse(data.get('dp093-training-v1')).done,[0]);
});
test('DP-094 stale loyalty purchase does not erase ledger',()=>{
 const data=new Map(),a=app('loyalty-club',{amount:200},data),b=app('loyalty-club',{amount:100},data);
 a.$('purchase').onsubmit({preventDefault(){}});b.$('purchase').onsubmit({preventDefault(){}});
 assert.equal(JSON.parse(data.get('dp094-loyalty-v1'))[0].points,200);
});
test('DP-095 stale study session does not erase mastery',()=>{
 const data=new Map(),a=app('learning-lab',{},data),b=app('learning-lab',{},data);
 a.$('choices').children[0].onclick();b.$('choices').children[1].onclick();assert.equal(JSON.parse(data.get('dp095-learning-v1'))[0],1);
});
test('DP-096 rotation changes output dimensions and reset restores sample',()=>{
 const g={createLinearGradient:()=>({addColorStop(){}}),fillRect(){},beginPath(){},arc(){},fill(){},moveTo(){},lineTo(){},save(){},restore(){},translate(){},rotate(){},scale(){},drawImage(){}};
 const canvas={getContext:()=>g};const a=app('photo-studio',{canvas,brightness:100,contrast:100,saturation:100},new Map(),{canvasContext:g});assert.equal(a.$('size').textContent,'800 × 500 px');a.$('rotate').onclick();assert.equal(a.$('size').textContent,'500 × 800 px');a.$('reset').onclick();assert.equal(a.$('size').textContent,'800 × 500 px');
});

test('DP-097 late playback promise does not overwrite stopped selection status',async()=>{
 let resolve;const v={pause(){},removeAttribute(){},load(){},duration:10,videoWidth:100,videoHeight:100,currentTime:0,play:()=>new Promise(r=>resolve=r)};
 const a=app('video-studio',{video:v,file:{files:[{type:'video/mp4',size:10,name:'demo.mp4'}]}},new Map(),{URL:{createObjectURL:()=>'blob:demo',revokeObjectURL(){}}});
 a.$('file').onchange();a.$('video').onloadedmetadata();const pending=a.$('preview').onclick();a.$('stop').onclick();resolve();await pending;assert.notEqual(a.$('status').textContent,'Prehrávam výber.');
});
test('DP-098 pause captures actual timeline position before changing settings',()=>{
 let anim;const a=app('animation-studio',{duration:2,x:80,y:-30,angle:90,scale:1.2,ease:'ease-in-out',shape:{animate:()=>anim={currentTime:0,playState:'paused',pause(){this.playState='paused'},play(){this.playState='running'},cancel(){}}}});
 a.$('play').onclick();anim.currentTime=900;a.$('pause').onclick();assert.equal(a.$('time').textContent,'45 %');a.$('x').value=50;a.$('x').oninput();assert.equal(anim.currentTime,900);
});
test('DP-099 QR byte-mode pad sequence always starts EC then 11',()=>{
 const g={fillRect(){}};const a=app('qr-studio',{qr:{getContext:()=>g},value:'A'},new Map(),{},'globalThis.words=encode("A");');
 assert.deepEqual(Array.from(a.context.words.slice(0,7)),[0x40,0x14,0x10,0xec,0x11,0xec,0x11]);
});
const docKey='dp100-doc-v1';
test('DP-100 stale draft save preserves newer document',()=>{
 const data=new Map(),a=app('document-studio',{},data),b=app('document-studio',{},data);
 a.$('body').value='nový obsah';a.$('save').onclick();b.$('body').value='starý koncept';b.$('save').onclick();assert.equal(JSON.parse(data.get(docKey)).body,'nový obsah');
});

test('DP-092 stale leaderboard must not erase a result from another tab',()=>{
 const data=new Map(),a=contest(data),b=contest(data);a.$('start').onclick();a.$('arena').children[0].onclick();a.finish();const expected=data.get('dp092-contest-v1');b.$('start').onclick();b.finish();assert.equal(data.get('dp092-contest-v1'),expected);
});
