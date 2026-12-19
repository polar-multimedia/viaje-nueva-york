/* Swing de bienvenida: suena suave una vez al abrir la app (al primer toque), con botón para silenciar. */
(function(){
  var KEY="ny27.swingOff", VOL=0.28, a=new Audio("audio/swing.mp3?v=20261219104419"), played=false, fadeT=null;
  a.preload="auto"; a.volume=VOL;
  function off(){ try{ return localStorage.getItem(KEY)==="1"; }catch(e){ return false; } }
  function setOff(v){ try{ localStorage.setItem(KEY, v?"1":"0"); }catch(e){} }
  var b=document.createElement("button");
  b.type="button"; b.className="swingBtn"; b.setAttribute("aria-label","Música de bienvenida");
  function paint(){ var on=!a.paused; b.innerHTML=on?'<svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor"><path d="M4 9v6h4l5 4V5L8 9H4zm12.5 3a4.5 4.5 0 0 0-2.5-4v8a4.5 4.5 0 0 0 2.5-4z"/></svg>':'<svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor"><path d="M4 9v6h4l5 4V5L8 9H4zm15.6 3 2.2-2.2-1.4-1.4-2.2 2.2-2.2-2.2-1.4 1.4 2.2 2.2-2.2 2.2 1.4 1.4 2.2-2.2 2.2 2.2 1.4-1.4z"/></svg>'; b.classList.toggle("on",on); }
  function play(){ clearInterval(fadeT); a.volume=VOL; var p=a.play(); if(p&&p.catch) p.catch(function(){}); }
  function fadeOut(){ clearInterval(fadeT); fadeT=setInterval(function(){ if(a.volume>0.03){ a.volume=Math.max(0,a.volume-0.03); } else { clearInterval(fadeT); a.pause(); a.volume=VOL; paint(); } },60); }
  a.addEventListener("play",paint); a.addEventListener("pause",paint); a.addEventListener("ended",function(){ a.currentTime=0; paint(); });
  b.onclick=function(ev){ ev.stopPropagation(); played=true; if(!a.paused){ fadeOut(); setOff(true); } else { setOff(false); a.currentTime=0; play(); } };
  function appOpen(){ var w=document.getElementById("welcome"); return w && w.hidden; }
  document.addEventListener("pointerdown",function(ev){
    if(played||off()||!appOpen()) return;
    if(ev.target.closest && ev.target.closest("#mzNav")) { played=true; return; }
    played=true; play();
  },true);
  document.addEventListener("click",function(ev){ if(ev.target.closest && ev.target.closest("#mzNav") && !a.paused) fadeOut(); },true);
  function mount(){ var me=document.getElementById("meBtn"); if(!me) return; me.parentNode.insertBefore(b,me); paint(); }
  if(document.readyState==="loading") document.addEventListener("DOMContentLoaded",mount); else mount();
})();
