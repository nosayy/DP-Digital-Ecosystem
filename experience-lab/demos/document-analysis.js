(()=>{
  "use strict";
  const $=id=>document.getElementById(id);
  const fields=["count","dates","money","emails","summary"];
  function clear(message){
    for(const id of fields)$(id).textContent="";
    $("status").textContent=message;
  }
  function render(){
    const s=$("source").value.trim();
    if(!s||s.length>20000){
      clear("Zadajte neprázdny demo text (najviac 20 000 znakov).");
      return;
    }
    const matches=re=>[...new Set(s.match(re)||[])].slice(0,30).join(", ")||"Nenájdené";
    $("count").textContent=s.split(/\s+/).length+" slov · "+s.length+" znakov";
    $("dates").textContent=matches(/\b\d{1,2}\.\d{1,2}\.\d{4}\b|\b\d{4}-\d{2}-\d{2}\b/g);
    $("money").textContent=matches(/(?<![\p{L}\d.,])[-−+]?(?:\d{1,3}(?:[ .\u00a0\u202f]\d{3})+|\d+)(?:[.,]\d{1,2})?\s*(?:EUR\b|€)(?![\p{L}\d])/giu);
    $("emails").textContent=matches(/[\w.+-]+@[\w.-]+\.[a-z]{2,}/gi);
    $("summary").textContent=s.split(/(?<=[.!?])\s+/).slice(0,2).join(" ").slice(0,500);
    $("status").textContent="Lokálna extrakcia vzorov, nie overenie platnosti ani AI analýza.";
  }
  $("source").oninput=()=>clear("Text sa zmenil. Spustite novú analýzu.");
  $("form").onsubmit=e=>{e.preventDefault();render()};
  render();
})();
