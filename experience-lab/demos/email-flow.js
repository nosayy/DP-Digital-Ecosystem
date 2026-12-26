(()=>{
  "use strict";
  const $=id=>document.getElementById(id);
  const templates=new Map([
    ["Nový dopyt",["Potvrdenie dopytu","Ďakujeme za váš dopyt. Pripravíme návrh."]],
    ["Follow-up",["Pripomenutie ponuky","Chceli by sme sa informovať, či máte otázky k ponuke."]],
    ["Dokončená zákazka",["Dokončenie zákazky","Vaša demo zákazka bola dokončená."]]
  ]);
  function render(log){
    const name=$("client").value.trim(),template=templates.get($("trigger").value);
    const valid=name&&template&&$("form").checkValidity();
    $("copy").disabled=!valid;
    if(!valid){
      $("subject").textContent=$("message").textContent="";
      $("status").textContent="Doplňte platného demo klienta a spúšťač.";
      return false;
    }
    const [subject,body]=template;
    $("subject").textContent=subject;
    $("message").textContent="Dobrý deň, "+name+",\n\n"+body+"\n\nDP Demo";
    $("status").textContent="Aktuálny náhľad – správa nebola odoslaná.";
    if(log){
      const li=document.createElement("li");
      li.textContent=new Date().toLocaleTimeString("sk-SK")+" – "+subject+" (neodoslané)";
      $("log").prepend(li);
      if($("log").children.length>20)$("log").lastChild.remove();
    }
    return true;
  }
  $("form").onsubmit=e=>{e.preventDefault();render(true)};
  $("form").oninput=$("form").onchange=()=>render(false);
  $("copy").onclick=async()=>{
    if(!render(false))return;
    try{
      await navigator.clipboard.writeText($("subject").textContent+"\n"+$("message").textContent);
      $("status").textContent="Skopírované.";
    }catch{$("status").textContent="Kopírovanie nedostupné."}
  };
  render(false);
})();
