(function(){
"use strict";
var $=function(s,c){return (c||document).querySelector(s)};
var $$=function(s,c){return Array.prototype.slice.call((c||document).querySelectorAll(s))};

/* Mobile drawer */
var menuBtn=$("#menuBtn"), nav=$("#mainNav");
if(menuBtn&&nav){
  menuBtn.addEventListener("click",function(){
    var open=nav.classList.toggle("open");
    menuBtn.setAttribute("aria-expanded",open?"true":"false");
    menuBtn.innerHTML=open?'<i class="ti ti-x" aria-hidden="true"></i>':'<i class="ti ti-menu-2" aria-hidden="true"></i>';
  });
  $$("a",nav).forEach(function(a){a.addEventListener("click",function(){nav.classList.remove("open");menuBtn.setAttribute("aria-expanded","false")})});
}

/* Tabs */
$$(".tab-btn").forEach(function(btn){
  btn.addEventListener("click",function(){
    $$(".tab-btn").forEach(function(b){b.classList.remove("active");b.setAttribute("aria-selected","false")});
    btn.classList.add("active");btn.setAttribute("aria-selected","true");
    $$(".tab-panel").forEach(function(p){p.classList.remove("active")});
    var panel=document.getElementById("tab-"+btn.getAttribute("data-tab"));
    if(panel)panel.classList.add("active");
  });
});

/* FAQ accordion */
$$(".faq-item").forEach(function(item){
  var btn=$(".faq-q",item), panel=$(".faq-a",item);
  btn.addEventListener("click",function(){
    var isOpen=btn.getAttribute("aria-expanded")==="true";
    $$(".faq-item").forEach(function(it){$(".faq-q",it).setAttribute("aria-expanded","false");$(".faq-a",it).classList.remove("open")});
    if(!isOpen){btn.setAttribute("aria-expanded","true");panel.classList.add("open")}
  });
});

/* Review deck (card-swap fallback/enhancement) */
var deck=$("#reviewDeck"), cards=$$(".rb-swap-card",deck||document), idx=0, counter=$("#deckCounter"), timer=null;
function showCard(i){
  if(!cards.length)return;
  idx=((i%cards.length)+cards.length)%cards.length;
  cards.forEach(function(c,j){c.classList.toggle("active",j===idx)});
  if(counter)counter.textContent=(idx+1)+" / "+cards.length;
}
function startDeck(){ stopDeck(); timer=setInterval(function(){showCard(idx+1)},5200); }
function stopDeck(){ if(timer)clearInterval(timer); }
if(cards.length){
  showCard(0); startDeck();
  var prev=$("#deckPrev"), next=$("#deckNext");
  if(prev)prev.addEventListener("click",function(){showCard(idx-1);startDeck()});
  if(next)next.addEventListener("click",function(){showCard(idx+1);startDeck()});
  deck.addEventListener("mouseenter",stopDeck);
  deck.addEventListener("mouseleave",startDeck);
  deck.addEventListener("touchstart",stopDeck,{passive:true});
}

/* 3-step widget */
var state={objetivo:"Comprar",bairro:"Vila Guarani",tipo:"Apartamento",faixa:"R$ 2.500 a R$ 5.000/mês"};
var step=1;
var summaryText=$("#summaryText"), estimateText=$("#estimateText"), waBtn=$("#waDispatch");
var stepLabel=$("#widgetStep"), progressBar=$("#progressBar"), prevBtn=$("#prevBtn"), nextBtn=$("#nextBtn");

function groupValue(name){ var el=document.querySelector('.pills[data-group="'+name+'"] .pill.active'); return el?el.getAttribute("data-value"):state[name]||""; }
function estimateFor(){
  var fin=$("#finCheck")&&$("#finCheck").checked, cond=$("#condCheck")&&$("#condCheck").checked;
  var extras=[];
  if(fin)extras.push("aceita financiamento");
  if(cond)extras.push("preferência por condomínio fechado");
  var extraTxt=extras.length?(" Filtros: "+extras.join(", ")+"."):"";
  if(state.objetivo==="Alugar"||state.faixa.indexOf("/mês")>-1){
    return "Faixa de referência na região: "+state.faixa.replace("/mês","/mês")+" para locação em "+state.bairro+". Em "+state.tipo.toLowerCase()+"s na Zona Sul, valores variam por condomínio e metragem."+extraTxt;
  }
  if(state.objetivo==="Vender / anunciar"){
    return "Para vender ou anunciar em "+state.bairro+", avaliamos seu "+state.tipo.toLowerCase()+" sem compromisso e propomos valor e estratégia de divulgação."+extraTxt;
  }
  if(state.objetivo==="Financiar"){
    return "Para financiamento em "+state.bairro+", orientamos documentos e simulação junto a bancos parceiros para "+state.tipo.toLowerCase()+"s."+extraTxt;
  }
  return "Para compra em "+state.bairro+", buscamos "+state.tipo.toLowerCase()+"s compatíveis e avaliamos financiamento se fizer sentido."+extraTxt;
}
function syncSummary(){
  state.objetivo=groupValue("objetivo"); state.bairro=groupValue("bairro"); state.tipo=groupValue("tipo"); state.faixa=groupValue("faixa");
  var name=($("#nomeField")||{}).value||"";
  if(summaryText)summaryText.textContent=state.objetivo+" · "+state.bairro+" · "+state.tipo+" · "+state.faixa;
  if(estimateText)estimateText.textContent=estimateFor();
  var cond=$("#condCheck")&&$("#condCheck").checked?"Sim":"Não";
  var fin=$("#finCheck")&&$("#finCheck").checked?"Sim":"Não";
  var extras=[];
  if(fin==="Sim")extras.push("com opção de financiamento/permuta");
  if(cond==="Sim")extras.push("em condomínio fechado");
  var msg="Olá! "+(name?"Meu nome é "+name+", vim":"Vim")+" pelo site da City SP Imóveis. Tenho interesse em "+state.objetivo.toLowerCase()+" um imóvel ("+state.tipo+") na região de "+state.bairro+", na faixa de "+state.faixa+(extras.length?", "+extras.join(" e "):"")+". Vocês têm opções disponíveis?";
  if(waBtn)waBtn.href="https://wa.me/5511940009810?text="+encodeURIComponent(msg);
}
function showStep(n){
  step=Math.max(1,Math.min(3,n));
  $$(".w-step").forEach(function(el){el.classList.toggle("active",parseInt(el.getAttribute("data-step"),10)===step)});
  if(stepLabel)stepLabel.textContent="Passo "+step+" de 3";
  if(progressBar)progressBar.style.width=(step/3*100)+"%";
  if(prevBtn)prevBtn.disabled=(step===1);
  if(nextBtn){ nextBtn.textContent=(step===3?"Revisar resumo":"Continuar"); nextBtn.style.display=(step===3?"none":""); }
  syncSummary();
}
$$(".pills").forEach(function(group){
  $$(".pill",group).forEach(function(pill){
    pill.addEventListener("click",function(){
      $$(".pill",group).forEach(function(p){p.classList.remove("active")});
      pill.classList.add("active"); syncSummary();
    });
  });
});
["finCheck","condCheck"].forEach(function(id){var el=document.getElementById(id); if(el)el.addEventListener("change",syncSummary)});
var nomeField=$("#nomeField"); if(nomeField)nomeField.addEventListener("input",syncSummary);
if(prevBtn)prevBtn.addEventListener("click",function(){showStep(step-1)});
if(nextBtn)nextBtn.addEventListener("click",function(){showStep(step+1)});
showStep(1);
})();
