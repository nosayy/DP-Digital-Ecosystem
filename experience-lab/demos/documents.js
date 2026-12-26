(()=>{
  "use strict";
  const $=id=>document.getElementById(id);
  const fmt=new Intl.NumberFormat("sk-SK",{style:"currency",currency:"EUR"});
  function render(){
    const client=$("client").value.trim(),service=$("service").value.trim();
    const qty=$("qty").valueAsNumber,price=$("price").valueAsNumber;
    const valid=$("form").checkValidity()&&client&&service&&Number.isInteger(qty)&&qty>=1&&qty<=1000&&Number.isFinite(price)&&price>=0&&price<=100000;
    $("print").disabled=!valid;
    if(!valid){
      $("who").textContent="Neplatné údaje – cenová ponuka nebola vytvorená.";
      $("what").textContent=$("total").textContent="";
      $("status").textContent="Doplňte platné údaje pre náhľad.";
      return false;
    }
    $("who").textContent=client;
    $("what").textContent=service+" × "+qty;
    $("total").textContent=fmt.format(Math.round(price*100)*qty/100);
    $("status").textContent="Náhľad je aktuálny.";
    return true;
  }
  $("form").onsubmit=e=>{e.preventDefault();render()};
  $("form").oninput=$("form").onchange=render;
  $("print").onclick=()=>{if(render())window.print()};
  window.addEventListener("beforeprint",render);
  render();
})();
