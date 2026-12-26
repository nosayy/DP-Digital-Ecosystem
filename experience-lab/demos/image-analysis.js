(()=>{"use strict";const $=id=>document.getElementById(id),canvas=$("canvas"),ctx=canvas.getContext("2d");let token=0,pending=null;function release(){if(pending!==null){URL.revokeObjectURL(pending);pending=null}}function clear(message){canvas.width=320;canvas.height=200;if(ctx)ctx.clearRect(0,0,320,200);$("dimensions").textContent=$("brightness").textContent="";$("palette").replaceChildren();$("status").textContent=message}function analyze(w,h){const data=ctx.getImageData(0,0,canvas.width,canvas.height).data,counts=new Map();let lum=0,n=0;for(let i=0;i<data.length;i+=4){if(data[i+3]<128)continue;const [r,g,b]=[data[i],data[i+1],data[i+2]],key=[r,g,b].map(v=>Math.min(255,Math.round(v/32)*32)).join(",");counts.set(key,(counts.get(key)||0)+1);lum+=.2126*r+.7152*g+.0722*b;n++}$("dimensions").textContent=w+" × "+h+" px";$("brightness").textContent=n?"Priemerný jas: "+Math.round(lum/n/255*100)+" %":"Bez nepriehľadných pixelov";$("palette").replaceChildren();for(const [key,count] of [...counts].sort((a,b)=>b[1]-a[1]).slice(0,5)){const box=document.createElement("div"),swatch=document.createElement("div");swatch.style.cssText="height:42px;background:rgb("+key+")";box.append(swatch,document.createTextNode("RGB "+key+" · "+Math.round(count/n*100)+" %"));$("palette").append(box)}}function reset(){token++;release();if(!ctx){clear("Analýza obrazu nie je dostupná.");return;}canvas.width=320;canvas.height=200;["#b5ff00","#151b19","#59796b","#e0e7d8"].forEach((c,i)=>{ctx.fillStyle=c;ctx.fillRect(i*80,0,80,200)});analyze(320,200);$("file").value="";$("status").textContent="Demo paleta."}$("file").onchange=()=>{
  const f=$("file").files[0],id=++token;
  release();
  if(!ctx){clear("Analýza obrazu nie je dostupná.");return}
  if(!f){clear("Vyberte demo obrázok.");return}
  if(!["image/png","image/jpeg","image/webp"].includes(f.type)||f.size>5*1024*1024||f.size===0){clear("Nepodporovaný typ alebo veľkosť.");return}
  clear("Obrázok sa načítava…");
  try{
    const url=URL.createObjectURL(f);pending=url;
    const img=new Image();
    const done=()=>{if(pending===url)release()};
    img.onload=()=>{
      try{
        if(id!==token)return;
        const w=img.naturalWidth||img.width,h=img.naturalHeight||img.height;
        if(!w||!h||w*h>40000000){clear("Obrázok má nepodporované rozmery (max. 40 Mpx).");return}
        const scale=Math.min(1,640/Math.max(w,h));
        canvas.width=Math.max(1,Math.round(w*scale));canvas.height=Math.max(1,Math.round(h*scale));
        ctx.drawImage(img,0,0,canvas.width,canvas.height);analyze(w,h);
        $("status").textContent="Analyzované lokálne. Paleta a jas sú približné.";
      }catch{if(id===token)clear("Obrázok sa nepodarilo analyzovať.")}
      finally{done()}
    };
    img.onerror=()=>{done();if(id===token)clear("Obrázok sa nepodarilo načítať.")};
    img.src=url;
  }catch{release();clear("Obrázok sa nepodarilo načítať.")}
};
$("reset").onclick=reset;reset();})();