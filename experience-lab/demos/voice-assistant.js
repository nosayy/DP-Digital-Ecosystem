(()=>{
  "use strict";
  const $=id=>document.getElementById(id),supported="speechSynthesis" in window&&"SpeechSynthesisUtterance" in window;
  if(!supported){
    $("speak").disabled=$("stop").disabled=true;
    $("status").textContent="Prehliadač nepodporuje syntézu reči.";
    return;
  }
  let generation=0,active=false;
  const localVoice=()=>speechSynthesis.getVoices().find(v=>v.localService&&/^sk(?:-|$)/i.test(v.lang));
  function check(){
    const voice=localVoice();
    $("speak").disabled=!voice||!$("message").value.trim();
    $("stop").disabled=!active;
    if(!active)$("status").textContent=voice?"Lokálny slovenský hlas pripravený.":"Lokálny slovenský hlas nie je dostupný.";
  }
  function stop(message){
    generation++;
    active=false;
    speechSynthesis.cancel();
    $("stop").disabled=true;
    $("status").textContent=message;
  }
  speechSynthesis.addEventListener("voiceschanged",check);
  $("message").oninput=check;
  $("speak").onclick=()=>{
    const text=$("message").value.trim(),voice=localVoice(),rate=Number($("rate").value);
    if(!text||text.length>500||!voice||!Number.isFinite(rate)||rate<.5||rate>1.5)return;
    const run=++generation;
    active=false;
    speechSynthesis.cancel();
    try{
      const u=new SpeechSynthesisUtterance(text);
      u.voice=voice;u.lang=voice.lang;u.rate=rate;
      const finish=message=>{
        if(run!==generation)return;
        active=false;$("stop").disabled=true;$("status").textContent=message;
      };
      u.onend=()=>finish("Čítanie dokončené.");
      u.onerror=()=>finish("Čítanie sa nepodarilo alebo bolo zastavené.");
      active=true;$("stop").disabled=false;$("status").textContent="Čítanie prebieha.";
      speechSynthesis.speak(u);
    }catch{
      active=false;$("stop").disabled=true;$("status").textContent="Čítanie sa nepodarilo.";
    }
  };
  $("stop").onclick=()=>stop("Čítanie zastavené.");
  window.addEventListener("pagehide",()=>stop("Čítanie zastavené."));
  check();
})();
