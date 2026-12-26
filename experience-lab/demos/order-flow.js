(()=>{
  "use strict";
  const $=id=>document.getElementById(id);
  function clear(message){
    $("steps").replaceChildren();
    $("progress").value=0;
    $("remaining").textContent="";
    $("status").textContent=message;
  }
  $("form").oninput=$("form").onchange=()=>clear("Vstupy sa zmenili. Spustite novú simuláciu.");
  $("form").onsubmit=e=>{
    e.preventDefault();
    clear("");
    const name=$("order").value.trim(),qty=$("qty").valueAsNumber,stock=$("stock").valueAsNumber;
    if(!$("form").checkValidity()||!name||!Number.isInteger(qty)||qty<1||qty>1000||!Number.isInteger(stock)||stock<0||stock>1000){
      $("status").textContent="Neplatné vstupy objednávky.";
      return;
    }
    const step=s=>{const li=document.createElement("li");li.textContent=s;$("steps").append(li);$("progress").value++};
    step("Prijatá: "+name);
    step("Validácia údajov úspešná");
    if(qty>stock){
      $("status").textContent="Pozastavené: nedostatočný sklad.";
      $("remaining").textContent="Sklad nezmenený: "+stock;
      return;
    }
    step("Simulovaná rezervácia "+qty+" ks");
    step("Pripravené potvrdenie (neodoslané)");
    $("remaining").textContent="Simulovaný zostatok: "+(stock-qty)+" ks";
    $("status").textContent="Simulácia dokončená. Skutočný sklad sa nemení.";
  };
})();
