(()=>{
  "use strict";
  const $=id=>document.getElementById(id);
  let state=0,limit=1,request=null,dirty=true;
  const draft=()=>({name:$("name").value.trim(),amount:$("amount").valueAsNumber});
  function render(){
    $("progress").max=limit;
    $("progress").value=request?Math.max(0,state):0;
    $("state").textContent=!request?"Žiadna platná požiadavka":dirty?"Zmenený formulár – založte novú požiadavku":state<0?"Zamietnuté":state===limit?"Schválené":state===0?"Čaká na vedúceho":"Čaká na financie";
    $("approve").disabled=$("reject").disabled=!request||dirty||state<0||state===limit;
  }
  function log(s){const li=document.createElement("li");li.textContent=s;$("log").append(li)}
  function invalidate(){
    if(!request)return;
    const current=draft();
    dirty=current.name!==request.name||current.amount!==request.amount||!$("form").checkValidity();
    render();
  }
  function start(){
    const next=draft();
    if(!$("form").checkValidity()||!next.name||!Number.isFinite(next.amount)||next.amount<1||next.amount>100000){
      dirty=true;
      $("status").textContent="Zadajte platnú demo požiadavku a sumu.";
      render();
      return;
    }
    request=next;dirty=false;state=0;limit=next.amount>=500?2:1;
    $("nameout").textContent=next.name;
    $("amountout").textContent=next.amount.toFixed(2)+" EUR";
    $("log").replaceChildren();
    log("Požiadavka vytvorená – simulácia");
    $("status").textContent="Schvaľovanie je iba simulované.";
    render();
  }
  $("form").onsubmit=e=>{e.preventDefault();start()};
  $("form").oninput=$("form").onchange=invalidate;
  const canAct=()=>{invalidate();return request&&!dirty&&state>=0&&state<limit};
  $("approve").onclick=()=>{if(canAct()){log(state===0?"Vedúci schválil":"Financie schválili");state++;render()}};
  $("reject").onclick=()=>{if(canAct()){state=-1;log("Požiadavka zamietnutá");render()}};
  start();
})();
