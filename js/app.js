(function(){
"use strict";
const T = window.TRIP, PASS = window.PASSPORT;
const {TRAVELERS,WHOK,WHONAME,P,NEAR,HI,BG,OPTBG,WX,DAYWX,WXDAY,FLIGHTS,SEATS,DAYS,OPTROUTES,DEFOPT,HOTELS,OPERA,POLLS,EX,EXDAY,EXCAT,BUDGET,INFO,CAL,ZONES} = T;
const ALLK = T.ORDER;
const CITYHEX = Object.fromEntries(Object.entries(T.CITY).map(([k,v])=>[k,v.hex]).concat(ZONES.map(z=>[z[0],z[2]])));
const dNum = d=>CAL[d]?CAL[d][1]:d, dMon = d=>CAL[d]?CAL[d][2]:"";
const dLabel = d=>dNum(d)+" de "+dMon(d);

/* ---------- utilidades ---------- */
const $ = s=>document.querySelector(s);
const esc = s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const ls = {get(k,d){try{const v=localStorage.getItem("ny27."+k);return v==null?d:JSON.parse(v)}catch(e){return d}}, set(k,v){try{localStorage.setItem("ny27."+k,JSON.stringify(v))}catch(e){} try{ window.NUBE&&NUBE.mirror(k,v); }catch(e){}}};
const fmtE = n=>"US$ "+Math.round(n).toLocaleString("es-MX");
const km = (a,b)=>{const r=Math.PI/180,dLa=(b[0]-a[0])*r,dLo=(b[1]-a[1])*r;const h=Math.sin(dLa/2)**2+Math.cos(a[0]*r)*Math.cos(b[0]*r)*Math.sin(dLo/2)**2;return 12742*Math.asin(Math.sqrt(h));};
const gmGo = (lat,lon)=>"https://www.google.com/maps/dir/?api=1&travelmode=transit&destination="+lat+","+lon;
const gmSearch = (lat,lon,q)=>"https://www.google.com/maps/search/?api=1&query="+encodeURIComponent(q?q:lat+","+lon);
const gmDir = (pts,mode)=>{ const e=encodeURIComponent; if(pts.length<2) return gmSearch(pts[0][0],pts[0][1]); return "https://www.google.com/maps/dir/?api=1&travelmode="+mode+"&origin="+e(pts[0].join(","))+"&destination="+e(pts[pts.length-1].join(","))+(pts.length>2?"&waypoints="+e(pts.slice(1,-1).slice(0,9).map(p=>p.join(",")).join("|")):""); };
function toast(t){ const d=document.createElement("div"); d.className="toast"; d.textContent=t; document.body.appendChild(d); setTimeout(()=>d.remove(),2600); }
const FLAGS={at:["Austria",["#C8102E","#FFFFFF","#C8102E"]],hu:["Hungría",["#CE2939","#FFFFFF","#477050"]],sk:["Eslovaquia",["#FFFFFF","#0B4EA2","#EE1C25"]],nl:["Países Bajos",["#AE1C28","#FFFFFF","#21468B"]],mx:["México",["#006847","#FFFFFF","#CE1126"],1],us:["Estados Unidos",["#B22234","#FFFFFF","#3C3B6E"]]};
function flag(c,w,h){ const F=FLAGS[c]; if(!F&&c!=="gb") return ""; let r, name=F?F[0]:"Reino Unido";
  if(c==="us"){ r='<rect width="30" height="20" fill="#fff"/>'+[0,2,4,6,8,10,12].map(i=>'<rect y="'+(i*20/13)+'" width="30" height="'+(20/13)+'" fill="#B22234"/>').join("")+'<rect width="13" height="'+(140/13)+'" fill="#3C3B6E"/><g fill="#fff">'+[[2,2],[5.5,2],[9,2],[3.7,4.3],[7.3,4.3],[2,6.6],[5.5,6.6],[9,6.6],[3.7,8.9],[7.3,8.9]].map(([x,y])=>'<circle cx="'+x+'" cy="'+y+'" r=".7"/>').join("")+'</g>'; }
  else if(c==="gb"){ r='<rect width="30" height="20" fill="#012169"/><path d="M0 0L30 20M30 0L0 20" stroke="#fff" stroke-width="4"/><path d="M0 0L30 20M30 0L0 20" stroke="#C8102E" stroke-width="1.6"/><path d="M15 0v20M0 10h30" stroke="#fff" stroke-width="6.6"/><path d="M15 0v20M0 10h30" stroke="#C8102E" stroke-width="4"/>'; }
  else { const [a,b,d]=F[1], v=F[2];
    r=v?'<rect width="10" height="20" fill="'+a+'"/><rect x="10" width="10" height="20" fill="'+b+'"/><rect x="20" width="10" height="20" fill="'+d+'"/>':'<rect width="30" height="6.67" fill="'+a+'"/><rect y="6.67" width="30" height="6.67" fill="'+b+'"/><rect y="13.33" width="30" height="6.67" fill="'+d+'"/>';
    if(c==="mx") r+='<ellipse cx="15" cy="10" rx="2.6" ry="2.9" fill="#8a5a2b"/><path d="M11.8 11.6q3.2 3 6.4 0" fill="none" stroke="#3f7d3a" stroke-width="1.1"/>';
    if(c==="sk") r+='<path d="M5 5h8v6.2c0 3-2 4.6-4 5.3c-2-.7-4-2.3-4-5.3z" fill="#EE1C25" stroke="#fff" stroke-width=".9"/><path d="M9 6.6v8M7.2 8.6h3.6M6.6 10.8h4.8" stroke="#fff" stroke-width="1"/><path d="M5.6 13.4q1.7-1.9 3.4-.4q1.7-1.5 3.4.4q-1.2 2.3-3.4 2.9q-2.2-.6-3.4-2.9z" fill="#0B4EA2"/>'; }
  const id="fg"+c+w;
  return '<svg class="flag" viewBox="0 0 30 20" width="'+w+'" height="'+h+'" role="img" aria-label="'+name+'"><defs><clipPath id="'+id+'"><rect width="30" height="20" rx="3.5"/></clipPath><linearGradient id="'+id+'g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".28"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".18"/></linearGradient></defs><g clip-path="url(#'+id+')">'+r+'<rect width="30" height="20" fill="url(#'+id+'g)"/></g><rect x=".5" y=".5" width="29" height="19" rx="3.2" fill="none" stroke="rgba(255,255,255,.55)" stroke-width="1"/></svg>'; }
const PHOTO={};
const avBg=k=>PHOTO[k]?'background:'+TRAVELERS[k].color+' url('+PHOTO[k]+') center/cover;color:transparent':'background:'+TRAVELERS[k].color;
function avatar(k,size){ const t=TRAVELERS[k]; return '<span class="av" style="'+avBg(k)+';'+(size?'width:'+size+'px;height:'+size+'px':'')+'">'+t.name[0]+'</span>'; }

/* ---------- estado ---------- */
let me = ls.get("me",null), curDay = (()=>{ const iso=new Date().toLocaleDateString("en-CA",{timeZone:"America/New_York"}); const k=Object.keys(CAL).find(k=>CAL[k][0]===iso); return k?+k:DAYS[0].d; })();
let sel = null;
let votes = ls.get("votes",{});           // {traveler:{pollId:value}}  — local hasta conectar la base compartida
let got = ls.get("got",{});               // {placeId: timestamp}
let demo = ls.get("demo",false);
let walk = ls.get("walk",{});              // {fecha:{km:0}}
let pos = null, watchId = null, lastPt = null;

/* ---------- fondo ---------- */
let bgFront = $("#bgA"), bgBack = $("#bgB"), bgCur = "";
function setBg(name){ if(!name||name===bgCur) return; bgCur=name; bgBack.style.backgroundImage='url("img/'+name+'.webp")';
  bgBack.classList.add("on"); bgFront.classList.remove("on"); [bgFront,bgBack]=[bgBack,bgFront]; }

/* ---------- sesión (la entrada es por invitación, ver nube.js) ---------- */
function welcome(){ sheet('<h2>'+(me?esc(TRAVELERS[me].name):'Tu sesión')+'</h2><p>Entraste con tu invitación personal. Lo que hagas en la app se comparte con los otros dos viajeros y con Polar, como dice el aviso que aceptaste.</p><div class="row"><button type="button" class="chip pri" id="tourBtn">Ver el recorrido de la app</button><button type="button" class="chip" id="outBtn">Cerrar sesión en este teléfono</button></div>');
  $("#outBtn").addEventListener("click",()=>{ if(window.NUBE) NUBE.salir(); }); $("#tourBtn").addEventListener("click",()=>{ closeSheet(); tour(true); }); }
function enter(k){ me=k; ls.set("me",k); $("#welcome").hidden=true; sel=null; header(); renderAll(); }
function header(){ if(!me) return; const t=TRAVELERS[me]; $("#meAv").textContent=t.name[0]; $("#meAv").setAttribute("style",avBg(me)); $("#meName").textContent=t.name; }
$("#meBtn").addEventListener("click",welcome);

/* ---------- ruteo ---------- */
const TABS=["plan","mapa","pasaporte","explorar","viaje"];
function route(){
  let h=(location.hash||"").slice(1); if(!TABS.includes(h)) h="plan";
  TABS.forEach(t=>$("#s-"+t).hidden=t!==h);
  document.querySelectorAll("nav.bar a").forEach(a=>a.getAttribute("href")==="#"+h?a.setAttribute("aria-current","page"):a.removeAttribute("aria-current"));
  ({plan:renderPlan,mapa:renderMapa,pasaporte:renderPass,explorar:renderEx,viaje:renderViaje})[h]();
  window.scrollTo(0,0); const ap=document.querySelector(".app"); if(ap) ap.scrollTop=0;
}
window.addEventListener("hashchange",()=>{ route(); try{ window.NUBE&&NUBE.ev("pantalla",(location.hash||"#plan").slice(1)); }catch(e){} });
function renderAll(){ route(); }

/* ---------- votos (locales por ahora) ---------- */
function allVotes(){ return Object.entries(votes).map(([k,v])=>Object.assign({traveler:k},v)); }
function tally(p){ const c={}; p.options.forEach(([id])=>c[id]=0); allVotes().forEach(v=>{ const x=v[p.id]; if(p.type==="single"){ if(x) c[x]++; } else (x||[]).forEach(y=>c[y]=(c[y]||0)+1); }); return c; }
function leading(pid){ const p=POLLS.find(x=>x.id===pid); if(!p) return null; const c=tally(p); let b=null,n=0; p.options.forEach(([id,l])=>{ if(c[id]>n){n=c[id];b={id,label:l,n};} }); return b; }
function dayChoice(d){ if(!d.poll) return null; const l=leading(d.poll); return l?l.id:DEFOPT[d.poll]; }

/* ---------- filtros del plan ---------- */
function selSet(){ return sel || new Set(me?[me]:ALLK); }
function visible(s){ const S=selSet(); return (WHOK[s.who]||ALLK).some(k=>S.has(k)); }
function dayStops(d){ let st=d.stops.filter(visible); if(d.poll){ const ch=dayChoice(d); st=st.filter(s=>s.opt===ch); } return st; }
function dayCost(d){ let s=0, any=false; dayStops(d).forEach(x=>{ if(typeof x.c==="number"){ s+=x.c; any=true; } }); return any?s:null; }
function dayBg(d){ if(d.poll){ const ch=dayChoice(d); return OPTBG[ch]||BG[d.d]; } return BG[d.d]; }

/* ---------- datos en vivo ---------- */
const WXCODE = c=>c===0?"Despejado":c<=2?"Parcialmente nublado":c===3?"Nublado":c<=48?"Niebla":c<=57?"Llovizna":c<=67?"Lluvia":c<=77?"Nieve":c<=82?"Chubascos":c<=86?"Nieve":"Tormenta";
const wxCache = {};
async function liveWx(key){
  if(wxCache[key]) return wxCache[key]; const w=WX[key];
  try{ const r=await fetch("https://api.open-meteo.com/v1/forecast?latitude="+w.lat+"&longitude="+w.lon+"&current=temperature_2m,weather_code&daily=temperature_2m_max,temperature_2m_min,weather_code,precipitation_probability_max&timezone=auto&forecast_days=16");
    const j=await r.json(); wxCache[key]=j; return j; }catch(e){ return null; }
}
let fx=null;
async function liveFx(){ if(fx) return fx;
  try{ const r=await fetch("https://api.frankfurter.app/latest?from=USD&to=MXN"); if(!r.ok) throw 0; fx=(await r.json()).rates; }
  catch(e){ try{ const r=await fetch("https://open.er-api.com/v6/latest/USD"); const j=await r.json(); fx=j&&j.rates?{MXN:j.rates.MXN}:null; }catch(e2){ fx=null; } }
  return fx; }
function tripDate(d){ return CAL[d][0]; }
async function fillWx(el, d){
  const key=DAYWX[d.d], w=WX[key], j=await liveWx(key); if(!el.isConnected) return;
  let fore=""; if(j&&j.daily){ const i=j.daily.time.indexOf(tripDate(d.d)); if(i>=0) fore='<div class="sub">Pronóstico: '+Math.round(j.daily.temperature_2m_max[i])+'° / '+Math.round(j.daily.temperature_2m_min[i])+'° · '+WXCODE(j.daily.weather_code[i])+'</div>'; }
  const now = j&&j.current ? '<div class="sub" style="margin-top:6px"><span class="live">Ahora en '+w.name+': '+Math.round(j.current.temperature_2m)+'° · '+WXCODE(j.current.weather_code)+'</span></div>' : '';
  el.innerHTML='<div class="lab">Clima · '+w.name+'</div><div class="big">'+w.avg[0]+'°<span style="font-size:18px;color:var(--muted)"> / '+w.avg[1]+'°</span></div>'+(fore||'<div class="sub">'+esc(w.avgLabel||'Promedio')+'</div>')+now;
}
let fxAmt=ls.get("fxamt",20);
async function fillFx(el){ let r=await liveFx(); if(!el.isConnected) return; const live=!!r;
  if(r) ls.set("fxlast",{r,t:Date.now()}); else { const c=ls.get("fxlast",null); r=c?c.r:{MXN:18.5}; }
  const fmt=n=>n.toLocaleString("es-MX",{minimumFractionDigits:2,maximumFractionDigits:2});
  el.innerHTML='<div class="lab">Convertidor de dólares a pesos</div><div class="fxrow"><span class="fxcur">US$</span><input id="fxIn" type="text" inputmode="decimal" value="'+fxAmt+'" aria-label="Cantidad en dólares"></div>'+
    '<div class="fxres"><span class="big" id="fxOut"></span><span class="sub">pesos mexicanos</span></div><div class="fxquick" id="fxQuick"></div>'+
    '<div class="sub" style="margin-top:6px">1 US$ = '+r.MXN.toFixed(2)+' MXN'+(live?' · <span class="live">Tipo de cambio de hoy</span>':' · último tipo de cambio guardado')+' · Con propina del 18 %: <b id="fxTip"></b></div>';
  const inp=el.querySelector("#fxIn"), out=el.querySelector("#fxOut"), qk=el.querySelector("#fxQuick"), tip=el.querySelector("#fxTip");
  const calc=()=>{ const a=parseFloat(String(inp.value).replace(/\s/g,"").replace(",","."))||0; fxAmt=inp.value; ls.set("fxamt",inp.value);
    out.textContent="$ "+fmt(a*r.MXN); tip.textContent="US$ "+fmt(a*1.18)+" = $ "+fmt(a*1.18*r.MXN);
    qk.innerHTML=[5,10,20,50,100].map(v=>'<button type="button" class="fxq" data-v="'+v+'"><b>US$ '+v+'</b><span>$ '+fmt(v*r.MXN)+'</span></button>').join("");
    qk.querySelectorAll(".fxq").forEach(b=>b.onclick=()=>{ inp.value=b.dataset.v; calc(); }); };
  inp.addEventListener("input",calc); calc(); }
function countdown(){ const ms=new Date(T.START)-new Date(); if(ms>0){ const d=Math.ceil(ms/864e5); return '<div class="lab">Faltan</div><div class="big">'+d+'</div><div class="sub">días para despegar · Viva VB 100</div>'; }
  const end=new Date(T.END); if(new Date()<end){ return '<div class="lab">Día del viaje</div><div class="big">'+(Math.floor(-ms/864e5)+1)+' / '+DAYS.length+'</div><div class="sub">¡Disfrútenlo!</div>'; }
  return '<div class="lab">Viaje</div><div class="mid">Terminado</div><div class="sub">Que regresen las fotos.</div>'; }

/* ---------- pasos (GPS mientras la app está abierta) ---------- */
const today = ()=>new Date().toISOString().slice(0,10);
function walkToday(){ return walk[today()]||{km:0,manual:0}; }
function stepsToday(){ const w=walkToday(); return w.manual?w.manual:Math.round(w.km*1312); }
function kcal(steps){ return Math.round(steps*0.042); }
const GOAL=12000;
function stepsTile(){ const s=stepsToday(), pct=Math.min(100,Math.round(s/GOAL*100));
  return '<div class="lab">Reto del día · '+GOAL.toLocaleString("es-MX")+' pasos</div><div class="big">'+s.toLocaleString("es-MX")+'</div><div class="sub">≈ '+kcal(s)+' kcal · '+(walkToday().km||0).toFixed(1)+' km con la app abierta</div><div class="prog"><i style="width:'+pct+'%"></i></div><div class="row"><button type="button" class="chip '+(watchId!=null?'':'pri')+'" data-act="gps">'+(watchId!=null?'<span class="live">Explorando</span>':'Iniciar exploración')+'</button><button type="button" class="chip" data-act="steps">Anotar pasos del celular</button></div>'; }
function startGps(){
  if(!("geolocation" in navigator)){ toast("Este teléfono no comparte ubicación"); return; }
  if(watchId!=null){ navigator.geolocation.clearWatch(watchId); watchId=null; toast("Exploración en pausa"); refreshLive(); return; }
  watchId=navigator.geolocation.watchPosition(p=>{
    pos=[p.coords.latitude,p.coords.longitude];
    if(p.coords.accuracy<=35){ if(lastPt){ const d=km(lastPt,pos); if(d>0.006&&d<0.4){ const w=walkToday(); w.km=(w.km||0)+d; walk[today()]=w; ls.set("walk",walk); } } lastPt=pos; }
    checkNearby(); refreshLive();
  },e=>{ toast(e.code===1?"Permite la ubicación para sumar pasos y sellos":"No se pudo leer la ubicación"); watchId=null; refreshLive(); },{enableHighAccuracy:true,maximumAge:5000,timeout:20000});
  toast("Exploración activa: suma pasos y busca sellos cerca");
  refreshLive();
}
function stepsSheet(){
  sheet('<h2>Tus pasos de hoy</h2><p>Abre Salud (iPhone) o Fit (Android), copia los pasos de hoy y escríbelos aquí. Así el reto cuenta todo el día, aunque la app haya estado cerrada.</p><input id="stIn" inputmode="numeric" pattern="[0-9]*" placeholder="Por ejemplo 14 250" style="width:100%;padding:14px;border-radius:14px;border:1px solid var(--line);background:rgba(255,255,255,.06);font-size:20px;margin:8px 0"><div class="row"><button type="button" class="chip pri" id="stOk">Guardar</button></div>');
  $("#stOk").addEventListener("click",()=>{ const n=parseInt(($("#stIn").value||"").replace(/\D/g,""),10); if(n>0){ const w=walkToday(); w.manual=n; walk[today()]=w; ls.set("walk",walk); closeSheet(); toast("Pasos guardados"); refreshLive(); } });
}
function refreshLive(){ document.querySelectorAll("[data-live=steps]").forEach(el=>{ el.innerHTML=stepsTile(); bindActs(el); }); document.querySelectorAll("[data-live=explore]").forEach(el=>{ el.innerHTML=exploreTile(); bindActs(el); }); if(!$("#s-pasaporte").hidden) renderPass(); if(map.big&&!$("#s-mapa").hidden) drawMe(map.big); }
function bindActs(root){ root.querySelectorAll("[data-act=gps]").forEach(b=>b.addEventListener("click",startGps)); root.querySelectorAll("[data-act=steps]").forEach(b=>b.addEventListener("click",stepsSheet)); }

/* ---------- pasaporte ---------- */
const PMAP = Object.fromEntries(PASS.map(x=>[x.id,x]));
const RAR = {1:"Común",2:"Raro",3:"Legendario"};
function placeLL(id){ return P[id]?[P[id][1],P[id][2]]:null; }
function distTo(id){ if(!pos) return null; const ll=placeLL(id); return ll?km(pos,ll)*1000:null; }
function inRange(id){ const d=distTo(id), s=PMAP[id]; return d!=null&&s&&d<=s.r; }
let nearAnnounced = {};
function checkNearby(){ PASS.forEach(s=>{ if(!got[s.id]&&inRange(s.id)&&!nearAnnounced[s.id]){ nearAnnounced[s.id]=1; toast("¡Hay un sello cerca: "+P[s.id][0]+"!"); if(navigator.vibrate) navigator.vibrate([60,40,60]); } }); }
function initials(id){ return P[id][0].replace(/^(La |El |Los |Las )/,"").split(/\s+/).filter(w=>w.length>2).slice(0,2).map(w=>w[0]).join("").toUpperCase(); }
function catchStamp(id){ got[id]=Date.now(); ls.set("got",got); try{ window.NUBE&&NUBE.ev("sello",id); }catch(e){} }
function renderPass(){
  setBg("hero");
  const n=Object.keys(got).filter(k=>PMAP[k]).length, tot=PASS.length, leg=PASS.filter(s=>s.rar===3&&got[s.id]).length;
  const groups={}; PASS.forEach(s=>{ (groups[s.city]=groups[s.city]||[]).push(s); });
  let h='<h2 class="sec">Pasaporte</h2><div class="grid">'+
    '<div class="tile w2"><div class="lab">Colección</div><div class="big">'+n+' <span style="font-size:18px;color:var(--muted)">de '+tot+' sellos</span></div><div class="prog"><i style="width:'+Math.round(n/tot*100)+'%"></i></div><div class="sub" style="margin-top:8px">'+leg+' legendarios · Llega a cada lugar, abre la cámara y atrapa su sello. Cada uno trae su historia.</div></div>'+
    '<div class="tile w2" data-live="steps">'+stepsTile()+'</div>'+
    '<div class="tile w2" id="brGal"></div>'+
    '<div class="tile w2"><label style="display:flex;align-items:center;justify-content:space-between;gap:10px;font-size:14px;font-weight:600"><span>Modo demostración<small class="sub" style="display:block;font-weight:400">Permite atrapar sellos sin estar en el lugar, para probar antes del viaje</small></span><input type="checkbox" id="demo" '+(demo?"checked":"")+' style="width:22px;height:22px;accent-color:#ffd27a"></label></div></div>';
  Object.entries(groups).forEach(([city,list])=>{ h+='<div class="citytitle">'+esc(city)+'</div><div class="stamps">'+list.map(s=>{ const has=!!got[s.id], near=!has&&inRange(s.id);
    return '<button type="button" class="stamp r'+s.rar+(has?'':' lock')+(near?' near':'')+'" data-s="'+s.id+'"><span class="rar">'+RAR[s.rar].toUpperCase()+'</span><span class="disc">'+initials(s.id)+'</span><b>'+esc(has?P[s.id][0]:P[s.id][0])+'</b></button>'; }).join("")+'</div>'; });
  const el=$("#s-pasaporte"); el.innerHTML=h; bindActs(el); breelGallery($("#brGal"));
  $("#demo").addEventListener("change",e=>{ demo=e.target.checked; ls.set("demo",demo); });
  el.querySelectorAll("[data-s]").forEach(b=>b.addEventListener("click",()=>stampSheet(b.dataset.s)));
}
function stampSheet(id){
  const s=PMAP[id], has=!!got[id], d=distTo(id);
  const dist = d==null?'Activa la exploración para saber qué tan lejos estás.':(d<=s.r?'<b style="color:var(--ok)">Estás aquí.</b> Ya puedes atraparlo.':'Estás a '+(d>1000?(d/1000).toFixed(1)+' km':Math.round(d)+' m')+'. Acércate a menos de '+s.r+' m.');
  sheet('<div class="lab" style="color:var(--r'+s.rar+')">'+RAR[s.rar]+' · '+esc(s.city)+'</div><h2>'+esc(P[id][0])+'</h2>'+(has?'<p class="story">'+esc(s.story)+'</p><p class="sub">Atrapado el '+new Date(got[id]).toLocaleDateString("es-MX",{day:"numeric",month:"long"})+'</p>':'<p>La historia de este lugar se desbloquea cuando atrapes su sello.</p><p class="sub">'+dist+'</p>')+
    '<div class="row"><button type="button" class="chip pri" id="goAr">'+(has?'Verlo en realidad aumentada':'Abrir cámara y atraparlo')+'</button>'+(has?'<button type="button" class="chip" id="hear">Escuchar la historia</button><button type="button" class="chip" id="hearMz">Que Frankie me la cuente</button>':'')+'<a class="chip" target="_blank" rel="noopener" href="'+gmSearch(P[id][1],P[id][2],P[id][0])+'">Cómo llegar</a></div>');
  $("#goAr").addEventListener("click",()=>{ closeSheet(); openAr(id); });
  if(has) $("#hear").addEventListener("click",()=>speak(s.story));
  if(has) $("#hearMz").addEventListener("click",()=>{ closeSheet(); openFrankie("Estoy en "+P[id][0]+" (clave "+id+"). Cuéntame su historia."); });
}
function speak(text){ try{ speechSynthesis.cancel(); const u=new SpeechSynthesisUtterance(text); u.lang="es-MX"; const v=speechSynthesis.getVoices().find(v=>/^es(-|_)(MX|US|419)/i.test(v.lang))||speechSynthesis.getVoices().find(v=>/^es/i.test(v.lang)); if(v) u.voice=v; u.rate=.98; speechSynthesis.speak(u); }catch(e){ toast("Este teléfono no puede leer en voz alta"); } }
let arStream=null;
async function openAr(id){
  const s=PMAP[id], has=!!got[id], can=has||demo||inRange(id);
  const layer=$("#layer"); layer.innerHTML='<div class="ar r'+s.rar+'"><video id="arv" playsinline muted autoplay></video><div class="fallback" id="arf" style="background-image:url(img/'+(BG[Object.keys(BG).find(k=>DAYS.find(d=>d.d==k&&d.stops.some(x=>x.p===id)))]||"hero")+'.webp)" hidden></div><div class="burst" id="burst"></div>'+
    '<div class="hud"><div class="tile"><div class="lab" style="color:var(--r'+s.rar+')">'+RAR[s.rar]+'</div><b>'+esc(P[id][0])+'</b></div><button type="button" class="chip" id="arX" aria-label="Cerrar">Cerrar</button></div>'+
    '<div class="floater" id="coin"><div class="halo"></div><div class="coin"><div><span>'+esc(P[id][0])+'</span><small>'+esc(s.city)+' · 2027</small></div></div></div>'+
    '<div class="bar"><div class="msg" id="arMsg">'+(has?'Ya es tuyo. Toca para escuchar su historia.':can?'Toca el sello para atraparlo.':'Todavía estás lejos. Acércate para atraparlo.')+'</div>'+(has?'<button type="button" class="chip pri" id="arHear">Escuchar la historia</button>':can?'<button type="button" class="chip pri" id="arCatch">Atrapar sello</button>':'')+'</div></div>';
  try{ arStream=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:"environment"}},audio:false}); $("#arv").srcObject=arStream; }
  catch(e){ $("#arv").hidden=true; $("#arf").hidden=false; }
  const doCatch=()=>{ if(got[id]) { speak(s.story); return; } catchStamp(id); burst(); $("#arMsg").textContent="¡Atrapado! "+P[id][0]+" ya está en tu pasaporte."; const b=$("#arCatch"); if(b){ b.textContent="Escuchar la historia"; b.id="arHear"; b.onclick=()=>speak(s.story); } if(navigator.vibrate) navigator.vibrate([80,60,160]); setTimeout(()=>speak(s.story),900); const bb=$("#arMsg"); if(bb&&!$("#arMz")) bb.insertAdjacentHTML("afterend",'<button type="button" class="chip" id="arMz">Que Frankie me la cuente</button>'); const mzb=$("#arMz"); if(mzb) mzb.onclick=()=>{ try{ speechSynthesis.cancel(); }catch(e){} closeAr(); openFrankie("Acabo de llegar a "+P[id][0]+" (clave "+id+") y atrapé su sello. Cuéntame su historia."); }; };
  $("#arX").addEventListener("click",closeAr);
  if($("#arCatch")) $("#arCatch").addEventListener("click",doCatch);
  if($("#arHear")) $("#arHear").addEventListener("click",()=>speak(s.story));
  $("#coin").addEventListener("click",()=>{ if(got[id]) speak(s.story); else if(can) doCatch(); else toast("Acércate más al lugar"); });
}
function burst(){ const b=$("#burst"); if(!b) return; b.innerHTML=Array.from({length:28},(_,i)=>{ const a=i/28*Math.PI*2, r=120+Math.random()*120; return '<i style="--dx:'+Math.cos(a)*r+'px;--dy:'+Math.sin(a)*r+'px;background:'+["#ffd27a","#5fe0c2","#b9a7ff","#fff"][i%4]+'"></i>'; }).join(""); }
function closeAr(){ try{ speechSynthesis.cancel(); }catch(e){} if(arStream){ arStream.getTracks().forEach(t=>t.stop()); arStream=null; } $("#layer").innerHTML=""; if(!$("#s-pasaporte").hidden) renderPass(); if(!$("#s-plan").hidden) renderPlan(); }

/* ---------- boletos (vienen dentro del contenido cifrado) ---------- */
function tixSheet(k){ const t=window.TICKETS&&TICKETS[k]; if(!t) return;
  sheet('<div class="lab">Boletos</div><h2>'+esc(t.title)+'</h2>'+(t.note?'<p>'+esc(t.note)+'</p>':'')+(t.facts?'<div class="facts">'+t.facts.map(([a,b])=>'<b>'+esc(a)+'</b><span>'+esc(b)+'</span>').join("")+'</div>':'')+
    (t.imgs&&t.imgs.length?'<div class="tix">'+t.imgs.map(i=>'<figure><img src="'+i.src+'" alt="'+esc(i.cap)+'"><figcaption>'+esc(i.cap)+'</figcaption></figure>').join("")+'</div><p class="tixbright">Sube el brillo de la pantalla al máximo antes de que escaneen el código.</p>':''));
  try{ window.NUBE&&NUBE.ev("boleto",k); }catch(e){} }
function tixTile(){ if(!window.TICKETS) return ""; const ks=Object.keys(TICKETS); if(!ks.length) return "";
  return '<div class="tile w2"><div class="lab">Boletos y reservas</div>'+ks.map(k=>'<button type="button" class="chip" style="margin:8px 8px 0 0" data-tix="'+k+'">'+esc(TICKETS[k].title)+'</button>').join("")+'</div>'; }

/* ---------- hoja inferior ---------- */
function sheet(html){ $("#layer").innerHTML='<div class="sheet-bg" id="sbg"><div class="sheet" role="dialog" aria-modal="true"><button type="button" class="x" id="sx" aria-label="Cerrar">×</button>'+html+'</div></div>';
  $("#sx").addEventListener("click",closeSheet); $("#sbg").addEventListener("click",e=>{ if(e.target.id==="sbg") closeSheet(); }); }
function closeSheet(){ try{ trStop(); }catch(e){} $("#layer").innerHTML=""; }
document.addEventListener("keydown",e=>{ if(e.key==="Escape"){ if(document.querySelector(".ar")) closeAr(); else closeSheet(); } });

/* ---------- mapas (Leaflet + calles reales) ---------- */
const map = {};
const TILE = "https://tile.openstreetmap.org/{z}/{x}/{y}.png";
const ATTR = '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>';
function makeMap(el, opts){ if(!window.L) { el.innerHTML='<div class="sub" style="padding:14px">El mapa necesita conexión a internet.</div>'; return null; }
  const m=L.map(el,Object.assign({zoomControl:false,attributionControl:true},opts||{})); L.tileLayer(TILE,{attribution:ATTR,maxZoom:19}).addTo(m); return m; }
function pinIcon(n,col,lock){ return L.divIcon({className:"",html:'<div class="pin'+(lock?' lock':'')+'" style="background:'+col+'">'+n+'</div>',iconSize:[28,28],iconAnchor:[14,14]}); }
let meMarker={};
function drawMe(m){ if(!m||!pos) return; const k=m._leaflet_id; if(meMarker[k]) meMarker[k].setLatLng(pos); else meMarker[k]=L.marker(pos,{icon:L.divIcon({className:"",html:'<div class="me-dot"></div>',iconSize:[16,16],iconAnchor:[8,8]}),zIndexOffset:1000}).addTo(m); }
function dayPts(d){ const st=dayStops(d).filter(s=>s.p); const seq=[]; st.forEach(s=>{ if(seq[seq.length-1]!==s.p) seq.push(s.p); }); if(d.route&&!d.poll) return d.route; if(d.poll){ const r=OPTROUTES[dayChoice(d)]; if(r) return r; } return seq; }


/* ---------- widget de clima: los lugares de ese día ---------- */
function wxPlaces(d){ return WXDAY[d.d]||[DAYWX[d.d]]; }
function wxIcon(c,size){ const z=size||26, k=c===0?"sun":c<=2?"part":c===3||c<=48?"cloud":c<=67||(c>=80&&c<=82)?"rain":c<=77||(c>=85&&c<=86)?"snow":"storm";
  const sun='<circle cx="12" cy="12" r="4.2" fill="#ffd27a"/><g stroke="#ffd27a" stroke-width="1.8" stroke-linecap="round"><path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M5.3 18.7l1.6-1.6M17.1 6.9l1.6-1.6"/></g>';
  const cl='<path d="M7.5 18.5h9a4 4 0 0 0 .4-8 5.5 5.5 0 0 0-10.4 1.6A3.3 3.3 0 0 0 7.5 18.5z" fill="#dfe6f5"/>';
  const g={sun, part:'<g transform="translate(-3 -3) scale(.8)">'+sun+'</g><g transform="translate(2 2) scale(.85)">'+cl+'</g>', cloud:cl,
    rain:cl+'<g stroke="#7fb2ff" stroke-width="1.8" stroke-linecap="round"><path d="M9 20.5l-1 2M13 20.5l-1 2M17 20.5l-1 2"/></g>',
    snow:cl+'<g fill="#fff"><circle cx="9" cy="21.5" r="1"/><circle cx="13" cy="22" r="1"/><circle cx="17" cy="21.5" r="1"/></g>',
    storm:cl+'<path d="M12.5 18l-2 3.5h2.4l-1.4 3" stroke="#ffd27a" stroke-width="1.8" fill="none" stroke-linecap="round" stroke-linejoin="round"/>'}[k];
  return '<svg width="'+z+'" height="'+z+'" viewBox="0 0 24 25" aria-hidden="true">'+g+'</svg>'; }
function wxWidget(d){ const pl=wxPlaces(d);
  return '<details class="tile w2 wxw fold" id="wxWidget"><summary><span class="lab">Clima</span><span class="fsum">'+esc(pl.map(k=>WX[k].name).join(" · "))+'</span></summary><div id="wxBody" class="wxplaces">'+pl.map(k=>'<div class="wxp" data-wxk="'+k+'"><div class="sub">'+esc(WX[k].name)+'…</div></div>').join("")+'</div><p class="sub" style="margin:8px 0 0" id="wxNote"></p></details>'; }
async function fillWxWidget(d){ const box=$("#wxBody"); if(!box) return; const date=tripDate(d.d); let any=false;
  await Promise.all(wxPlaces(d).map(async k=>{ const w=WX[k], j=await liveWx(k), el=box.querySelector('[data-wxk="'+k+'"]'); if(!el||!el.isConnected) return;
    const i=j&&j.daily?j.daily.time.indexOf(date):-1, D=j&&j.daily;
    if(i>=0){ any=true; const c=D.weather_code[i], pr=D.precipitation_probability_max?D.precipitation_probability_max[i]:null;
      el.innerHTML=wxIcon(c,44)+'<div class="wxpn"><b>'+esc(w.name)+'</b><span>'+WXCODE(c)+(pr!=null?' · lluvia '+pr+'%':'')+'</span></div><div class="wxpt"><b>'+Math.round(D.temperature_2m_max[i])+'°</b><em>'+Math.round(D.temperature_2m_min[i])+'°</em></div>'; }
    else { el.innerHTML='<div class="wxpi">'+(j&&j.current?wxIcon(j.current.weather_code,44):wxIcon(2,44))+'</div><div class="wxpn"><b>'+esc(w.name)+'</b><span>'+esc(w.avgLabel||'Típico')+(j&&j.current?' · <span class="live">hoy '+Math.round(j.current.temperature_2m)+'°</span>':'')+'</span></div><div class="wxpt"><b>'+w.avg[0]+'°</b><em>'+w.avg[1]+'°</em></div>'; } }));
  const fs=document.querySelector('#wxWidget .fsum'), first=box.querySelector('.wxpt b'); if(fs&&first) fs.textContent=wxPlaces(d).map(k=>WX[k].name).join(' · ')+' · '+first.textContent;
  const n=$("#wxNote"); if(n&&n.isConnected) n.textContent=any?'Pronóstico de Open-Meteo para ese día.':'El pronóstico de ese día aparece 16 días antes; mientras, el clima típico de la temporada.'; }
function bindWxWidget(root,d){ fillWxWidget(d); }

/* ---------- PLAN ---------- */
function renderPlan(){
  const d=DAYS.find(x=>x.d===curDay); setBg(dayBg(d));
  const S=selSet(), stops=dayStops(d), dc=dayCost(d), cityHex=CITYHEX[d.city];
  let h='<div class="days" role="group" aria-label="Días">'+DAYS.map(x=>'<button type="button" class="dp" data-d="'+x.d+'" aria-pressed="'+(x.d===curDay)+'"><span>'+x.w+'</span><b>'+dNum(x.d)+'</b><div class="fl">'+(x.flags||[]).map(c=>flag(c,21,14)).join("")+'</div></button>').join("")+'</div>';
  h+='<div class="grid">';
  if(d.theme==="liberty"){ h+='<div class="tile w2 hero libhero"><img src="img/liberty.webp" alt=""><div class="libtx"><div class="meta">'+(d.flags||[]).map(c=>flag(c,33,22)).join("")+'<span>'+d.w+' '+dLabel(d.d)+'</span></div><h1>'+esc(d.title)+'</h1></div></div>'; if(d.guide) h+='<div class="tile w2 libguide"><div class="lab">Así va la visita</div><ol>'+d.guide.map((g,i)=>'<li><span class="lgn">'+(i+1)+'</span><div><b>'+esc(g[0])+' · '+esc(g[1])+'</b><small>'+esc(g[2])+'</small></div></li>').join("")+'</ol></div>'; } else if(d.stops.some(x=>x.show)){ h+='<div class="tile w2 hero marquee"><div class="mq"><img src="img/marquee.webp" alt=""><div class="mqt"><span>'+esc(d.title)+'</span></div></div><div class="meta">'+(d.flags||[]).map(c=>flag(c,33,22)).join("")+'<span class="ctag" style="background:'+cityHex+'">'+esc(d.cityName)+'</span><span>'+d.w+' '+dLabel(d.d)+'</span></div></div>'; } else h+='<div class="tile w2 hero"><div class="meta">'+(d.flags||[]).map(c=>flag(c,33,22)).join("")+'<span class="ctag" style="background:'+cityHex+'">'+esc(d.cityName)+'</span><span>'+d.w+' '+dLabel(d.d)+'</span></div><h1>'+esc(d.title)+'</h1></div>';

  h+='<div class="tile w2" data-live="explore">'+exploreTile()+'</div>';
  h+=checkinTile(true);
  h+='<div class="tile w2"><div class="who" role="group" aria-label="Ver el plan de"><span class="lab" style="margin-right:4px">Plan de</span>'+ALLK.map(k=>'<button type="button" class="wb" data-k="'+k+'" aria-pressed="'+S.has(k)+'" style="'+avBg(k)+'" aria-label="'+TRAVELERS[k].name+'" title="'+TRAVELERS[k].name+'">'+TRAVELERS[k].name[0]+'</button>').join("")+'<button type="button" class="wb all" data-k="*" aria-pressed="'+(S.size===4)+'">Todos</button></div></div>';
  h+='<div class="tl w2">'+(stops.length?stops.map(s=>stopTile(s,d)).join(""):'<div class="tile w2"><div class="sub">Nada para esta selección este día.</div></div>')+'</div>';
  h+=breelTile(d);
  { const np=dayPts(d).filter(id=>P[id]).length; h+='<details class="tile w2 fold" id="mapFold"><summary><span class="lab">Mapa del día</span><span class="fsum">'+np+' parada'+(np===1?'':'s')+(dc!=null?' · ≈ '+fmtE(dc)+' por persona':'')+'</span></summary><div class="mini" id="miniMap"></div><div class="row" id="dayLinks"></div></details>'; }
  h+=wxWidget(d);
  h+='<div class="tile w2">'+countdown()+'</div>';
  h+='<div class="tile w2" data-live="steps">'+stepsTile()+'</div>';
  if(d.poll){ const l=leading(d.poll), ch=dayChoice(d), lab=(POLLS.find(p=>p.id===d.poll).options.find(o=>o[0]===ch)||[])[1];
    h+='<div class="tile w2"><div class="lab">Excursión a elegir</div><div class="mid">'+(l?'Va ganando: '+esc(l.label):'Propuesta: '+esc(lab))+'</div><div class="sub">'+(l?l.n+' voto'+(l.n>1?'s':''):'Todavía nadie vota')+'</div><div class="row"><a class="chip pri" href="#votar">Votar</a></div></div>'; }
  h+='<div class="tile w2" id="fxTile"><div class="lab">Convertidor a pesos</div><div class="sub">Cargando…</div></div>';
  h+='<div class="tile"><div class="lab">En vivo</div><div class="row" style="flex-direction:column;align-items:stretch">'+liveLinks(d)+'</div></div>';
  h+='</div>';
  const el=$("#s-plan"); el.innerHTML=h; brBind(el); bindCheckin(el, renderPlan); bindWxWidget(el,d);
  el.querySelectorAll(".dp").forEach(b=>b.addEventListener("click",()=>{ curDay=+b.dataset.d; renderPlan(); }));
  el.querySelectorAll(".wb").forEach(b=>b.addEventListener("click",()=>{ const k=b.dataset.k; let S2=new Set(selSet()); if(k==="*") S2=S2.size===ALLK.length&&me?new Set([me]):new Set(ALLK); else if(S2.has(k)){ if(S2.size>1) S2.delete(k); } else S2.add(k); sel=S2; renderPlan(); }));
  el.querySelectorAll("[data-stamp]").forEach(b=>b.addEventListener("click",e=>{ e.preventDefault(); stampSheet(b.dataset.stamp); }));
  el.querySelectorAll("[data-tix]").forEach(b=>b.addEventListener("click",e=>{ e.preventDefault(); tixSheet(b.dataset.tix); }));
  bindActs(el);
  const pill=el.querySelector('.dp[aria-pressed="true"]'); if(pill) pill.scrollIntoView({block:"nearest",inline:"center"});
  fillFx($("#fxTile"));
  const mf=$("#mapFold"); mf.addEventListener("toggle",()=>{ if(mf.open&&!map.mini) dayMap(d); });
  if(map.mini){ map.mini.remove(); map.mini=null; }
}
function dayMap(d){
  const ids=dayPts(d), pts=ids.map(placeLL).filter(Boolean);
  const links=$("#dayLinks"); if(pts.length){ const mode=d.city==="reg"?"driving":"walking"; links.innerHTML='<a class="chip pri" target="_blank" rel="noopener" href="'+gmDir(pts,mode)+'">'+(mode==="driving"?"Ruta con tráfico en vivo":"Ruta a pie en Google Maps")+'</a>'; } else links.innerHTML='<span class="sub">Día de vuelo: consulta el estado en la pestaña Viaje.</span>';
  if(map.mini){ map.mini.remove(); map.mini=null; }
  const mm=$("#miniMap"); if(!pts.length){ mm.style.display="none"; return; }
  const m=makeMap(mm,{dragging:!L.Browser.mobile,scrollWheelZoom:false}); if(!m) return; map.mini=m;
  ids.forEach((id,i)=>{ if(!P[id]) return; L.marker(placeLL(id),{icon:pinIcon(i+1,CITYHEX[d.city])}).addTo(m).bindPopup('<b>'+esc(P[id][0])+'</b>'); });
  if(pts.length>1) L.polyline(pts,{color:CITYHEX[d.city],weight:4,opacity:.9,dashArray:d.city==="reg"?null:"2 8",lineCap:"round"}).addTo(m);
  m.fitBounds(L.latLngBounds(pts).pad(.25),{maxZoom:15}); drawMe(m);
}
function stopColor(s){ if(s.fl) return "#4aa8ff"; if(s.show) return "#ffc629"; const food=["joes","ellens","lostacos","hotdog","katz","mustang"], sights=["moma","met","summit","liberty","battery","ellis","rockefeller","empire","fifth","timessq"]; if(food.includes(s.p)) return "#ff8a3d"; if(sights.includes(s.p)) return "#b78cff"; if(s.p==="sheraton") return "#6ef0c8"; return "#ff5ca8"; }
function stopTile(s,d){
  const stamp=s.p&&PMAP[s.p], has=stamp&&got[s.p];
  const meta = s.fl ? (me&&SEATS[me]&&SEATS[me][s.fl]?'Tu asiento '+SEATS[me][s.fl]:FLIGHTS[s.fl].rows[1][1]) : (s.cl||(s.f&&s.f[0]?s.f[0][1]:s.desc||''));
  let b='';
  if(s.who!=="all") b+='<p><span class="who-tag">'+esc(WHONAME[s.who]||s.who)+'</span></p>';
  if(s.p&&HI[s.p]) b+='<ul class="hl">'+HI[s.p].map(x=>'<li>'+esc(x)+'</li>').join("")+'</ul>';
  if(s.desc) b+='<p>'+esc(s.desc)+'</p>';
  if(s.show) b+='<div class="bill"><div class="billHead"><span>'+esc(s.show.tag||'Función')+'</span><span>'+esc(s.t)+'</span></div><h4>'+esc(s.name)+'</h4><p>'+esc(s.show.syn)+'</p>'+((s.show.dur||s.show.age)?'<div class="billMeta">'+(s.show.dur?'<span>'+esc(s.show.dur)+'</span>':'')+(s.show.age?'<span>'+esc(s.show.age)+'</span>':'')+'</div>':'')+'</div>';
  if(s.fl){ const F=FLIGHTS[s.fl]; b+='<div class="facts">'+F.rows.map(([k,v])=>'<b>'+k+'</b><span>'+esc(v)+'</span>').join("")+'</div>'+(ALLK.some(k=>(SEATS[k]||{})[s.fl])?'<table class="tbl">'+ALLK.map(k=>'<tr class="'+(k===me?'me':'')+'"><td>'+TRAVELERS[k].name+'</td><td>'+((SEATS[k]||{})[s.fl]||'Sin asignar')+'</td></tr>').join("")+'</table>':'<p class="sub">Viva asigna los asientos al hacer el check-in.</p>')+'<div class="row"><a class="chip pri" href="#viaje">Hacer check-in</a><a class="chip" target="_blank" rel="noopener" href="https://www.flightradar24.com/data/flights/'+s.fl.toLowerCase()+'"><span class="live">¿Va a tiempo?</span></a></div>'; }
  if(s.tix) b+=(window.TICKETS&&TICKETS[s.p]?'<div class="row"><button type="button" class="chip pri" data-tix="'+s.p+'">Ver boletos</button></div>':'<p class="sub">Los boletos todavía no están cargados en la app.</p>');
  if(s.cl) b+='<span class="price">'+esc(s.cl)+'</span>';
  if(s.f) b+='<div class="facts">'+s.f.map(([k,v])=>'<b>'+esc(k)+'</b><span>'+esc(v)+'</span>').join("")+'</div>';
  if(s.p&&NEAR[s.p]) b+='<div class="facts"><b>Transporte</b><span>'+esc(NEAR[s.p])+'</span></div>';
  b+='<div class="row">'+(s.p?'<a class="chip go" target="_blank" rel="noopener" href="'+gmGo(P[s.p][1],P[s.p][2])+'">Cómo llego desde aquí</a>':'')+(s.link?'<a class="chip pri" target="_blank" rel="noopener" href="'+esc(s.link[0])+'">'+esc(s.link[1])+'</a>':'')+(stamp?'<button type="button" class="chip" data-stamp="'+s.p+'">'+(has?'Sello atrapado':'Sello por atrapar')+'</button>':'')+'</div>';
  return '<details style="--sc:'+stopColor(s)+'" class="tile w2 stop'+(s.show?' showstop':'')+(d&&d.theme==="liberty"&&["battery","liberty","ellis"].includes(s.p)?' libstop':'')+'"><summary><span class="tm">'+esc(s.t)+(s.pend?'<br><span class="pend" style="font-size:11px">por confirmar</span>':'')+'</span><span class="nm">'+(s.who!=="all"?'<span class="whoS">'+(WHOK[s.who]||[]).map(k=>'<i style="'+avBg(k)+'">'+TRAVELERS[k].name[0]+'</i>').join("")+'<em>Solo '+esc(WHONAME[s.who]||'')+'</em></span>':'')+'<b>'+esc(s.name)+'</b><small>'+esc(meta)+'</small></span>'+(stamp?'<span class="seal'+(has?' got':'')+'" title="'+(has?'Sello atrapado':'Sello por atrapar')+'">'+(has?'★':'')+'</span>':'')+'</summary><div class="body">'+b+'</div></details>';
}
function liveLinks(d){ const L2=[["https://new.mta.info/","Metro de Nueva York"],["https://www.google.com/maps/@40.758,-73.9855,13z/data=!5m1!1e1","Tráfico en Manhattan"]];
  if(d.stops.some(s=>s.fl)) L2.push(["https://www.flightradar24.com/","Vuelos en vivo"]);
  return L2.map(([u,t])=>'<a class="chip" target="_blank" rel="noopener" href="'+u+'"><span class="live">'+t+'</span></a>').join(""); }

/* ---------- MAPA ---------- */
let mapZone=ZONES[0][0], mapDay=null;
function renderMapa(){
  setBg((EX[mapZone]&&EX[mapZone].bg)||"d29");
  const daysHere=DAYS.filter(d=>dayStops(d).some(s=>s.p&&P[s.p][3]===mapZone));
  const el=$("#s-mapa");
  el.innerHTML='<h2 class="sec">Mapa</h2><div class="seg">'+ZONES.map(([k,l])=>'<button type="button" class="chip" data-z="'+k+'" aria-pressed="'+(mapZone===k)+'"><span class="dot" style="background:'+CITYHEX[k]+'"></span>'+l+'</button>').join("")+'</div>'+
   '<div class="seg"><button type="button" class="chip" data-md="" aria-pressed="'+(mapDay===null)+'">Todos los días</button>'+daysHere.map(d=>'<button type="button" class="chip" data-md="'+d.d+'" aria-pressed="'+(mapDay===d.d)+'">'+d.w+' '+dNum(d.d)+'</button>').join("")+'</div>'+
   '<div class="bigmap" id="bigMap"></div><div class="grid" style="margin-top:10px"><div class="tile w2" id="mapList"></div><div class="tile w2" data-live="steps">'+stepsTile()+'</div></div>';
  el.querySelectorAll("[data-z]").forEach(b=>b.addEventListener("click",()=>{ mapZone=b.dataset.z; mapDay=null; renderMapa(); }));
  el.querySelectorAll("[data-md]").forEach(b=>b.addEventListener("click",()=>{ mapDay=b.dataset.md?+b.dataset.md:null; renderMapa(); }));
  bindActs(el);
  if(map.big){ map.big.remove(); map.big=null; meMarker={}; }
  const m=makeMap($("#bigMap")); if(!m) return; map.big=m; L.control.zoom({position:"topright"}).addTo(m);
  const ids=[]; const list=[];
  const days = mapDay!=null?DAYS.filter(d=>d.d===mapDay):DAYS;
  days.forEach(d=>{ const seq=dayPts(d).filter(id=>P[id]&&P[id][3]===mapZone||mapZone==="reg"&&P[id]); 
    if(seq.length>1) L.polyline(seq.map(placeLL),{color:CITYHEX[mapZone],weight:4,opacity:mapDay!=null?.95:.55,dashArray:mapZone==="reg"?null:"2 8",lineCap:"round"}).addTo(m);
    seq.forEach(id=>{ if(!ids.includes(id)){ ids.push(id); list.push([id,d]); } }); });
  if(false) HOTELS.forEach(hh=>L.marker([hh.lat,hh.lon],{icon:L.divIcon({className:"",html:'<div class="pin" style="background:#fff">H</div>',iconSize:[28,28],iconAnchor:[14,14]})}).addTo(m).bindPopup('<b>'+esc(hh.name)+'</b><br>'+esc(hh.area)+'<br><a target="_blank" rel="noopener" href="'+gmSearch(hh.lat,hh.lon,hh.name)+'">Google Maps</a>'));
  ids.forEach((id,i)=>{ const has=got[id]; L.marker(placeLL(id),{icon:pinIcon(mapDay!=null?i+1:(has?"★":""),CITYHEX[mapZone],PMAP[id]&&!has&&mapDay==null)}).addTo(m)
    .bindPopup('<b>'+esc(P[id][0])+'</b>'+(PMAP[id]?'<br>'+(has?'Sello atrapado':'Sello por atrapar'):'')+'<br><a target="_blank" rel="noopener" href="'+gmSearch(P[id][1],P[id][2],P[id][0])+'">Abrir en Google Maps</a>'); });
  const pts=ids.map(placeLL); if(pts.length) m.fitBounds(L.latLngBounds(pts).pad(.15),{maxZoom:15}); else m.setView([40.758,-73.9855],13);
  drawMe(m);
  $("#mapList").innerHTML='<div class="lab">'+(mapDay!=null?'Paradas en orden':'Lugares del plan')+'</div>'+(ids.length?'<table class="tbl">'+list.map(([id,d],i)=>'<tr><td>'+(mapDay!=null?(i+1)+'. ':'')+esc(P[id][0])+'<small>'+d.w+' '+dNum(d.d)+'</small></td><td><a class="chip" target="_blank" rel="noopener" href="'+gmSearch(P[id][1],P[id][2],P[id][0])+'">Ir</a></td></tr>').join("")+'</table>':'<div class="sub">Sin paradas para esta selección.</div>')+(pts.length>1?'<div class="row"><a class="chip pri" target="_blank" rel="noopener" href="'+gmDir(pts,mapZone==="reg"?"driving":"walking")+'">Abrir la ruta en Google Maps</a></div>':'');
}

/* ---------- EXPLORAR ---------- */
let exCity=ZONES[0][0], exFilter="all", exRoute=null, exPicked=false;
function exZone(d){ return exPicked?exCity:(EXDAY[d.d]||ZONES[0][0]); }
function exAll(c){ const E=EX[c]; const a=E.items.map(([n,name,cat,la,lo,why,near,web])=>({n:String(n),name,cat,la,lo,why,near,web}));
  let r=0; E.food.forEach(([type,list])=>list.forEach(([name,addr,la,lo,note,k])=>{ r++; a.push({n:"R"+r,name,cat:"food",type,addr,la,lo,why:note,k}); })); return a; }
function renderEx(){
  const d=DAYS.find(x=>x.d===curDay), z=exZone(d); if(z!==exCity){ exCity=z; exRoute=null; exFilter="all"; }
  const E=EX[exCity]; setBg(E.bg||dayBg(d));
  const all=exAll(exCity), rt=E.routes.find(r=>r.id===exRoute);
  const shown=all.filter(o=>exFilter==="all"||o.cat===exFilter), cats=Object.keys(EXCAT).filter(k=>all.some(o=>o.cat===k));
  let h='<div class="days" role="group" aria-label="Días">'+DAYS.map(x=>'<button type="button" class="dp" data-d="'+x.d+'" aria-pressed="'+(x.d===curDay)+'"><span>'+x.w+'</span><b>'+dNum(x.d)+'</b><div class="fl">'+(x.flags||[]).map(c=>flag(c,21,14)).join("")+'</div></button>').join("")+'</div>';
  h+='<h2 class="sec">Explorar · '+esc(E.name)+'</h2><p class="sub" style="margin:-6px 0 12px">'+d.w+' '+dLabel(d.d)+' · '+esc(d.title)+'</p><div class="seg">'+ZONES.map(([k,l,c])=>'<button type="button" class="chip" data-zx="'+k+'" aria-pressed="'+(exCity===k)+'"><span class="dot" style="background:'+c+'"></span>'+l+'</button>').join("")+'</div>';
  h+='<div class="grid"><div class="tile w2"><div class="lab">Cómo moverse</div><p style="margin:6px 0">'+esc(E.transit.rec)+'</p><table class="tbl">'+E.transit.rows.map(([k,v])=>'<tr><td>'+k+'</td><td>'+v+'</td></tr>').join("")+'</table>'+((E.transit.buy||E.transit.live)?'<div class="row">'+(E.transit.buy?'<a class="chip pri" target="_blank" rel="noopener" href="'+E.transit.buy[0]+'">'+E.transit.buy[1]+'</a>':'')+(E.transit.live?'<a class="chip" target="_blank" rel="noopener" href="'+E.transit.live[0]+'"><span class="live">'+E.transit.live[1]+'</span></a>':'')+'</div>':'')+'</div>';
  if(E.guru){ const G=E.guru;
  h+='<div class="tile w2"><div class="lab">Free tours a pie · GuruWalk</div><p style="margin:6px 0">Reservas gratis y al final le das al guía lo que te parezca justo. '+G[2]+'.</p><div class="row"><a class="chip pri" target="_blank" rel="noopener" href="'+G[1]+'">Ver tour en español</a><a class="chip" target="_blank" rel="noopener" href="'+G[0]+'">Todos los tours en '+E.name+'</a></div></div>'; }
  h+='<div class="tile w2"><div class="lab">'+(E.routes.length?'Rutas a pie':'Mapa')+'</div><div class="seg" style="margin:8px -15px 0;padding:0 15px'+(E.routes.length?'':';display:none')+'"><button type="button" class="chip" data-r="" aria-pressed="'+(!rt)+'">Todos los lugares</button>'+E.routes.map(r=>'<button type="button" class="chip" data-r="'+r.id+'" aria-pressed="'+(exRoute===r.id)+'">'+esc(r.name)+'</button>').join("")+'</div><div class="mini" id="exMap" style="height:240px"></div><div id="exRouteInfo"></div></div>';
  h+='<div class="tile w2"><div class="seg" style="margin:0 -15px;padding:0 15px"><button type="button" class="chip" data-f="all" aria-pressed="'+(exFilter==="all")+'">Todo</button>'+cats.map(k=>[k,EXCAT[k]]).map(([k,[l,c]])=>'<button type="button" class="chip" data-f="'+k+'" aria-pressed="'+(exFilter===k)+'"><span class="dot" style="background:'+c+'"></span>'+l+'</button>').join("")+'</div></div>';
  h+=shown.map(o=>'<div class="tile w2"><div class="ex"><span class="n" style="background:'+EXCAT[o.cat][1]+'">'+o.n+'</span><div style="min-width:0"><h3>'+esc(o.name)+'</h3><span class="sub">'+(o.cat==="food"?esc(o.type)+' · '+esc(o.addr):esc(EXCAT[o.cat][0]))+(o.k?' · '+esc(o.k):'')+'</span><p>'+esc(o.why)+'</p>'+(o.near?'<div class="facts"><b>Transporte</b><span>'+esc(o.near)+'</span></div>':'')+'<div class="row"><a class="chip" target="_blank" rel="noopener" href="'+gmSearch(o.la,o.lo,o.name+(o.addr?', '+o.addr:'')+', '+E.name)+'">Google Maps</a>'+(o.web?'<a class="chip pri" target="_blank" rel="noopener" href="'+o.web+'">Sitio oficial</a>':'')+'</div></div></div></div>').join("");
  h+='</div>';
  const el=$("#s-explorar"); el.innerHTML=h;
  el.querySelectorAll(".dp").forEach(b=>b.addEventListener("click",()=>{ curDay=+b.dataset.d; exPicked=false; renderEx(); }));
  el.querySelectorAll("[data-r]").forEach(b=>b.addEventListener("click",()=>{ exRoute=b.dataset.r||null; renderEx(); }));
  el.querySelectorAll("[data-zx]").forEach(b=>b.addEventListener("click",()=>{ exPicked=true; exCity=b.dataset.zx; exRoute=null; exFilter="all"; renderEx(); }));
  el.querySelectorAll("[data-f]").forEach(b=>b.addEventListener("click",()=>{ exFilter=b.dataset.f; renderEx(); }));
  if(map.ex){ map.ex.remove(); map.ex=null; }
  const m=makeMap($("#exMap"),{scrollWheelZoom:false}); if(!m) return; map.ex=m;
  if(rt){ const seq=[{name:rt.start[0],la:rt.start[1],lo:rt.start[2],n:"★",cat:"start"}].concat(rt.stops.map(s=>all.find(o=>o.n===String(s))).filter(Boolean)); const pts=seq.map(o=>[o.la,o.lo]);
    L.polyline(pts,{color:"#ffd27a",weight:4,dashArray:"2 8",lineCap:"round"}).addTo(m);
    seq.forEach(o=>L.marker([o.la,o.lo],{icon:pinIcon(o.n,o.cat==="start"?"#fff":EXCAT[o.cat][1])}).addTo(m).bindPopup('<b>'+esc(o.name)+'</b>'));
    m.fitBounds(L.latLngBounds(pts).pad(.2)); let tot=0; for(let i=1;i<pts.length;i++) tot+=km(pts[i-1],pts[i])*1.3;
    $("#exRouteInfo").innerHTML='<p style="margin:8px 0 0"><b>'+esc(rt.name)+'</b> · '+tot.toFixed(1)+' km · unos '+Math.round(tot/4.8*60)+' min caminando, sin contar visitas (≈ '+Math.round(tot*1312).toLocaleString("es-MX")+' pasos)</p><p class="sub">'+esc(rt.tip)+'</p><div class="row"><a class="chip pri" target="_blank" rel="noopener" href="'+gmDir(pts,"walking")+'">Abrir la ruta a pie en Google Maps</a></div>';
  } else { shown.forEach(o=>L.marker([o.la,o.lo],{icon:pinIcon(o.n,EXCAT[o.cat][1])}).addTo(m).bindPopup('<b>'+esc(o.name)+'</b><br><a target="_blank" rel="noopener" href="'+gmSearch(o.la,o.lo,o.name+', '+E.name)+'">Google Maps</a>')); if(shown.length) m.fitBounds(L.latLngBounds(shown.map(o=>[o.la,o.lo])).pad(.1)); }
  drawMe(m);
}

/* ---------- VOTAR ---------- */
function renderVotes(){
  setBg("d31");
  const mine=(me&&votes[me])||{}, n=Math.max(1,Object.keys(votes).length);
  let h='<h2 class="sec">Votaciones</h2><div class="grid"><div class="tile w2 solid"><div class="sub">Los votos se comparten entre los tres en tiempo real.</div></div>';
  POLLS.forEach(p=>{ const c=tally(p);
    h+='<fieldset class="tile w2" style="margin:0"><legend class="lab" style="float:left;width:100%;padding:0">'+esc(p.q)+'</legend>'+(p.sub?'<div class="sub" style="clear:both">'+esc(p.sub)+'</div>':'')+p.options.map(([id,l])=>{ const on=p.type==="single"?mine[p.id]===id:(mine[p.id]||[]).includes(id);
      const who=Object.entries(votes).filter(([k,v])=>p.type==="single"?v[p.id]===id:(v[p.id]||[]).includes(id)).map(([k])=>TRAVELERS[k].name);
      const extra=p.id==="opera"&&OPERA.find(o=>o[0]===id)?OPERA.find(o=>o[0]===id)[2]:p.id==="hotel"?(h=>h?h.area+' · '+h.price+' · '+h.park:'')(HOTELS.find(x=>x.id===id)):'';
      return '<label class="opt'+(on?' on':'')+'"><input type="'+(p.type==="single"?"radio":"checkbox")+'" name="'+p.id+'" value="'+id+'"'+(on?" checked":"")+'><span style="font-weight:600">'+esc(l)+'</span>'+(extra?'<small>'+esc(extra)+'</small>':'')+'<span class="meter"><i style="width:'+Math.round((c[id]||0)/n*100)+'%"></i></span><small>'+(who.length?esc(who.join(", ")):"Sin votos")+'</small></label>'; }).join("")+'</fieldset>'; });
  h+='</div>';
  const el=$("#s-votar"); el.innerHTML=h;
  el.querySelectorAll("fieldset input").forEach(i=>i.addEventListener("change",e=>{ if(!me){ welcome(); return; } const p=POLLS.find(x=>x.id===e.target.name); const v=votes[me]||{};
    v[p.id]=p.type==="single"?e.target.value:[...el.querySelectorAll('input[name="'+p.id+'"]:checked')].map(x=>x.value); votes[me]=v; ls.set("votes",votes); renderVotes(); }));
}

/* ---------- VIAJE ---------- */
/* ---------- recorrido animado de bienvenida (primera vez) ---------- */
const TOUR=[
  {ico:'<svg viewBox="0 0 24 24"><path d="M4 21V9l4-3v15M10 21V4l5 3v14M17 21v-9l3 2v7M2 21h20"/></svg>', t:n=>'Hola, '+n, d:"Esta es su app para Nueva York. En 20 segundos les contamos qué hay en cada sección."},
  {ico:'<svg viewBox="0 0 24 24"><rect x="3" y="4" width="18" height="17" rx="4"/><path d="M3 9h18M8 2v4M16 2v4"/></svg>', tab:"plan", t:()=>"Plan", d:"Su día, hora por hora: a dónde van, cómo llegan y cuánto cuesta. Con G, M y C ven el plan de cada quien."},
  {ico:'<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/></svg>', t:()=>"Iniciar exploración", d:"Arriba del Plan. Activa la ubicación: cuenta sus pasos y les avisa con una vibración cuando hay un sello cerca."},
  {ico:'<svg viewBox="0 0 24 24"><rect x="5" y="2.5" width="14" height="19" rx="2.5"/><circle cx="12" cy="10" r="3.2"/><path d="M8.5 17h7"/></svg>', tab:"pasaporte", t:()=>"Sellos", d:"Hay sellos escondidos en la ciudad. Al llegar, los atrapan con la cámara y escuchan la historia del lugar."},
  {ico:'<svg viewBox="0 0 24 24"><circle cx="12" cy="11" r="7"/><path d="M5 11h14M12 4v14" opacity=".35"/><path d="M9 21h6"/></svg>', frankie:true, t:()=>"Frankie", d:"Su concierge, en el botón del centro. Tóquenlo y pregúntenle lo que sea, en voz alta."},
  {ico:'<svg viewBox="0 0 24 24"><path d="M9 4 3 6v14l6-2 6 2 6-2V4l-6 2-6-2z"/><path d="M9 4v14M15 6v14"/></svg>', tab:"mapa", t:()=>"Mapa y Explorar", d:"El mapa del día y los mejores lugares cerca para comer, pasear y comprar."},
  {ico:'<svg viewBox="0 0 24 24"><path d="M2 16l20-8-6 12-3-5-5 3z"/></svg>', tab:"viaje", t:()=>"Viaje", d:"Vuelos y check-in, hotel, traslado y todos sus boletos."},
  {ico:'<svg viewBox="0 0 24 24"><path d="M4 5h9M8.5 3v2M6 5c1 3 3.5 5.5 6 6.5M11 5c-1 3.5-3.5 6-6.5 7.5M13 21l4-10 4 10M14.5 17.5h5"/></svg>', t:()=>"El intérprete", d:"El botón redondo de la esquina traduce lo que digan al inglés, y al revés."},
  {ico:'<svg viewBox="0 0 24 24"><path d="M12 3l2.6 5.6 6.1.7-4.5 4.2 1.2 6L12 16.6 6.6 19.5l1.2-6L3.3 9.3l6.1-.7z"/></svg>', t:()=>"¡A disfrutar!", d:"Pueden volver a ver este recorrido cuando quieran, tocando su nombre arriba a la derecha.", last:true}
];
let tourI=0, tourT=null;
function tour(force){
  if(!force && ls.get("tour",0)) return;
  tourI=0; const ov=document.createElement("div"); ov.className="tour"; ov.id="tour";
  ov.innerHTML='<div class="tourBars">'+TOUR.map(()=>'<i><b></b></i>').join("")+'</div><button type="button" class="tourSkip" id="tourSkip">Saltar</button><div class="tourCard" id="tourCard"></div><div class="tourNav"><button type="button" class="chip" id="tourPrev">Atrás</button><button type="button" class="chip pri" id="tourNext">Siguiente</button></div>';
  document.body.appendChild(ov);
  $("#tourSkip").onclick=endTour; $("#tourNext").onclick=()=>tourGo(tourI+1); $("#tourPrev").onclick=()=>tourGo(tourI-1);
  ov.addEventListener("click",e=>{ if(e.target===ov||e.target.closest(".tourCard")) tourGo(tourI+1); });
  requestAnimationFrame(()=>ov.classList.add("in")); tourGo(0);
}
function tourGo(i){
  if(i>=TOUR.length){ endTour(); return; } if(i<0) i=0; tourI=i; clearTimeout(tourT);
  const s=TOUR[i], name=me&&TRAVELERS[me]?TRAVELERS[me].name:"";
  document.querySelectorAll(".tourBars i").forEach((b,k)=>{ b.className=k<i?"done":k===i?"now":""; });
  const c=$("#tourCard"); c.classList.remove("show"); void c.offsetWidth;
  c.innerHTML='<div class="tourIco">'+s.ico+'</div><h2>'+esc(s.t(name))+'</h2><p>'+esc(s.d)+'</p>';
  c.classList.add("show");
  $("#tourPrev").style.visibility=i?"visible":"hidden"; $("#tourNext").textContent=s.last?"Empezar":"Siguiente";
  document.querySelectorAll("nav.bar a, #mzNav").forEach(a=>a.classList.remove("tourHi"));
  if(s.tab){ const a=document.querySelector('nav.bar a[href="#'+s.tab+'"]'); if(a) a.classList.add("tourHi"); }
  if(s.frankie) $("#mzNav").classList.add("tourHi");
  if(!s.last) tourT=setTimeout(()=>tourGo(tourI+1), 4200);
}
function endTour(){ clearTimeout(tourT); ls.set("tour",1); document.querySelectorAll(".tourHi").forEach(a=>a.classList.remove("tourHi")); const ov=$("#tour"); if(!ov) return; ov.classList.remove("in"); setTimeout(()=>ov.remove(),350); try{ window.NUBE&&NUBE.ev("recorrido",tourI); }catch(e){} }

/* ---------- tarjeta de exploración (inicio) ---------- */
function nearestStamp(){ if(!pos) return null; let best=null; PASS.forEach(s=>{ if(got[s.id]) return; const d=distTo(s.id); if(d!=null&&(!best||d<best.d)) best={id:s.id,d}; }); return best; }
function exploreTile(){
  const on=watchId!=null, n=PASS.filter(s=>got[s.id]).length, near=on?nearestStamp():null;
  const fmtD=d=>d>1000?(d/1000).toFixed(1)+' km':Math.round(d)+' m';
  return '<div class="xpl'+(on?' on':'')+'"><div class="xplTop"><div class="xplIco" aria-hidden="true"><svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/></svg></div><div><div class="lab">Exploración</div><b>'+(on?'Explorando Nueva York':'Sal a cazar sellos')+'</b></div><span class="xplN">'+n+'/'+PASS.length+'</span></div>'+
    (on?'<p>'+(near?(PMAP[near.id]&&near.d<=PMAP[near.id].r?'<b>Ya estás en '+esc(P[near.id][0])+'.</b> Abre Sellos y atrápalo con la cámara.':'Sello más cercano: <b>'+esc(P[near.id][0])+'</b>, a '+fmtD(near.d)+'.'):'Buscando tu ubicación…')+' Te avisamos con una vibración cuando estés cerca.</p>'
       :'<p>Usa tu ubicación para <b>contar tus pasos</b> y <b>avisarte cuando haya un sello cerca</b>. Al llegar, lo atrapas con la cámara. Tu ubicación no se guarda.</p>')+
    '<div class="row"><button type="button" class="xplBtn" data-act="gps">'+(on?'<span class="live">Explorando</span> · Pausar':'Iniciar exploración')+'</button>'+(on?'<a class="chip" href="#pasaporte">Ver sellos</a>':'')+'</div></div>';
}

/* ---------- check-in de Viva ---------- */
const CHECKIN = [
  {k:"VB100", label:"Ida · VB 100", open:"2026-12-27T07:25:00-06:00", close:"2026-12-28T06:15:00-06:00", openTxt:"domingo 27 a las 7:25 (hora de México)", note:"Su tarifa abre el check-in 24 horas antes."},
  {k:"VB101", label:"Regreso · VB 101", open:"2026-12-30T14:00:00-05:00", close:"2027-01-02T12:50:00-05:00", openTxt:"miércoles 30 a las 14:00 (hora de Nueva York)", note:"Su tarifa abre el check-in 72 horas antes."}
];
function flCode(k){ const F=FLIGHTS[k]; const r=F&&F.rows.find(x=>/Reservaci/.test(x[0])); return r?r[1]:""; }
function checkinState(c, now){ const o=new Date(c.open), cl=new Date(c.close); return now<o?"pronto":now<=cl?"abierto":"cerrado"; }
function checkinTile(onlyOpen){
  const now=new Date(); let any=false;
  const rows=CHECKIN.map(c=>{ const st=checkinState(c,now); if(onlyOpen&&st!=="abierto") return ""; any=true; let done=false; try{ done=localStorage.getItem("ny27.ci."+c.k)==="1"; }catch(e){}
    const badge = done?'<span class="cibadge ok">Hecho</span>':st==="abierto"?'<span class="cibadge open">Ya pueden hacerlo</span>':st==="pronto"?'<span class="cibadge">Se abre el '+esc(c.openTxt)+'</span>':'<span class="cibadge">Cerrado</span>';
    return '<div class="ciRow"><div class="ciHead"><b>'+esc(c.label)+'</b>'+badge+'</div>'+(st==="cerrado"?'':'<div class="sub">'+esc(c.note)+(st!=="pronto"?' Cierra 70 minutos antes del vuelo.':'')+'</div>'+
      '<div class="row"><a class="chip pri" target="_blank" rel="noopener" href="https://www.vivaaerobus.com/es-mx">Ir a Viva</a><button type="button" class="chip" data-copy="'+esc(flCode(c.k))+'">Copiar clave '+esc(flCode(c.k))+'</button>'+(st!=="pronto"?'<button type="button" class="chip" data-cidone="'+c.k+'">'+(done?'Desmarcar':'Ya lo hice')+'</button>':'')+'</div>')+'</div>'; }).join("");
  if(onlyOpen&&!any) return "";
  return '<div class="tile w2 citile"><div class="lab">Check-in de los vuelos</div><div class="sub">En la página o la app de Viva toquen <b>Haz check-in</b> y escriban la clave de reservación y el correo con el que se compró el viaje. Si no lo saben, Viva da la opción <b>No tengo el correo electrónico</b>. Al terminar, guarden el pase de abordar de cada uno en el teléfono.</div>'+rows+'</div>';
}
function bindCheckin(el, again){
  el.querySelectorAll("[data-copy]").forEach(b=>b.addEventListener("click",()=>{ const t=b.dataset.copy; try{ navigator.clipboard.writeText(t); b.textContent="Clave copiada"; }catch(e){} }));
  el.querySelectorAll("[data-cidone]").forEach(b=>b.addEventListener("click",()=>{ const k="ny27.ci."+b.dataset.cidone; try{ localStorage.setItem(k, localStorage.getItem(k)==="1"?"0":"1"); }catch(e){} again(); }));
}
function renderViaje(){
  setBg("d33");
  let act=0; const S=new Set(me?[me]:ALLK);
  DAYS.forEach(d=>{ d.stops.forEach(s=>{ if(typeof s.c!=="number") return; if(!(WHOK[s.who]||ALLK).some(k=>S.has(k))) return; act+=s.c; }); });
  const rows=[["Entradas y comidas del plan",(me?"Tu plan, "+TRAVELERS[me].name:"El plan de los tres"),act,act]].concat(BUDGET);
  const lo=rows.reduce((a,r)=>a+r[2],0), hi=rows.reduce((a,r)=>a+r[3],0);
  let h='<h2 class="sec">Viaje</h2><div class="grid">';
  h+=checkinTile(false);
  h+='<div class="tile w2"><div class="lab">Vuelos Viva Aerobus · los tres juntos</div>'+Object.entries(FLIGHTS).map(([k,F])=>'<div style="margin-top:12px"><b>'+esc(F.title)+'</b><div class="facts">'+F.rows.map(([a,b])=>'<b>'+esc(a)+'</b><span>'+esc(b)+'</span>').join("")+'</div></div>').join("")+'</div>';
  h+='<div class="tile w2"><div class="lab">Hotel</div><div class="mid">Sheraton New York Times Square</div><div class="sub">811 Seventh Avenue, en la calle 53 · dos habitaciones del 28 de diciembre al 2 de enero</div><div class="facts"><b>Entrada</b><span>Desde las 16:00</span><b>Salida</b><span>Sábado 2 · 11:00</span>'+(T.ROOMS||[]).map(function(r,i){return '<b>Hab. '+(i+1)+'</b><span>'+r+'</span>';}).join('')+'<b>En el hotel</b><span>≈ 40 USD por noche por habitación, más impuestos. Desayuno bufé 35–40 USD.</span></div><div class="row"><a class="chip" target="_blank" rel="noopener" href="'+gmSearch(40.7632,-73.9818,"Sheraton New York Times Square")+'">Cómo llegar</a><a class="chip" href="tel:+12125811000">Llamar al hotel</a></div></div>';
  h+='<div class="tile w2"><div class="lab">¿Cuánto cuesta?</div><div class="big" style="font-size:28px">'+fmtE(lo)+' – '+fmtE(hi)+'</div><div class="sub">Por persona, sin vuelos ni hotel</div><table class="tbl" style="margin-top:8px">'+rows.map(r=>'<tr><td>'+esc(r[0])+'<small>'+esc(r[1])+'</small></td><td>'+(r[2]===r[3]?fmtE(r[2]):fmtE(r[2])+' – '+fmtE(r[3]))+'</td></tr>').join("")+'</table></div>';
  h+=tixTile();
  h+=INFO.map(([t,l])=>'<div class="tile w2"><div class="lab">'+esc(t)+'</div><ul class="plain">'+l.map(x=>'<li>'+esc(x)+'</li>').join("")+'</ul></div>').join("");
  h+='<div class="tile w2 solid"><div class="sub">Horarios y precios consultados en diciembre de 2026; pueden cambiar.</div></div></div>';
  $("#s-viaje").innerHTML=h;
  $("#s-viaje").querySelectorAll("[data-tix]").forEach(b=>b.addEventListener("click",()=>tixSheet(b.dataset.tix)));
  bindCheckin($("#s-viaje"), renderViaje);
}

/* ---------- B-Reel: dos cámaras, dos veces al día ---------- */
const BR = window.BREEL||[], BRWIN = 15*60e3, BRLATE = 6*3600e3;
let brMeta = ls.get("brmeta",{}), brCam = null, brTick = null, brShots = [], brCur = null, brNotified = ls.get("brnot",{});
const brId = b=>b.d+"-"+b.n+"-"+b.who;
const brAt = b=>new Date(CAL[b.d][0]+"T"+b.t.padStart(5,"0")+":00"+(b.tz||T.TZ));
function brMine(){ const S=new Set(me?[me]:ALLK); return BR.filter(b=>(WHOK[b.who]||ALLK).some(k=>S.has(k))); }
function brDemoId(){ const l=brMine().filter(b=>!brMeta[brId(b)]); return l.length?brId(l[0]):null; }
function brState(b){ const id=brId(b); if(brMeta[id]) return "done"; if(demo&&id===brDemoId()) return "open";
  const now=Date.now(), at=+brAt(b); if(now<at) return "soon"; if(now<at+BRWIN) return "open"; if(now<at+BRLATE) return "late"; return "missed"; }
function brLeft(b){ const ms=demo&&brId(b)===brDemoId()&&Date.now()<+brAt(b)?BRWIN:(+brAt(b)+BRWIN-Date.now()); const s=Math.max(0,Math.round(ms/1000)); return Math.floor(s/60)+":"+String(s%60).padStart(2,"0"); }
const brWhen = b=>parseInt(b.t,10)<14?"en la mañana":"en la tarde";
const brPlace = b=>b.p&&P[b.p]?P[b.p][0]:"Donde estén";
function brOpenNow(){ return brMine().find(b=>{ const s=brState(b); return s==="open"||s==="late"; }); }

function breelTile(d){
  const mine=brMine().filter(b=>b.d===d.d); if(!mine.length) return "";
  const rows=mine.map(b=>{ const s=brState(b), id=brId(b);
    const tag={done:brMeta[id]?'<span class="brtag ok">'+(brMeta[id].onTime?"A tiempo":"Tarde")+(brMeta[id].here?" · en el lugar":"")+'</span>':'',open:'<span class="brtag live">Abierto · quedan <b data-brleft="'+id+'">'+brLeft(b)+'</b></span>',late:'<span class="brtag">Llegó tarde, todavía cuenta</span>',missed:'<span class="brtag off">Se fue</span>',soon:'<span class="brtag">A una hora sorpresa '+brWhen(b)+'</span>'}[s];
    const btn=(s==="open"||s==="late")?'<button type="button" class="chip pri" data-br="'+id+'">Abrir las dos cámaras</button>':s==="done"?'<button type="button" class="chip" data-brv="'+id+'">Ver</button>':"";
    return '<div class="brrow'+(s==="open"?" hot":"")+'"><div style="min-width:0"><b>B-Reel '+b.n+'</b> · '+esc(s==="soon"?brPlace(b):b.hint)+((s==="open"||s==="late")&&b.shot?'<div class="brshot">Fotografíen: '+esc(b.shot)+'</div>':'')+'<div>'+tag+'</div></div>'+btn+'</div>'; }).join("");
  return '<div class="tile w2 brtile"><div class="lab">Reto B-Reel · dos cámaras</div><p class="sub" style="margin:4px 0 8px">Dos veces al día se abre por 15 minutos. Una foto con la cámara de atrás y otra de su cara, en el lugar donde deberían estar.</p>'+rows+("Notification" in window&&Notification.permission==="default"?'<div class="row"><button type="button" class="chip" data-brnot>Avisarme cuando se abra</button></div><p class="sub">El aviso llega mientras la app esté abierta o en segundo plano.</p>':'')+'</div>';
}
function brBind(root){ root.querySelectorAll("[data-brnot]").forEach(x=>x.addEventListener("click",async()=>{ try{ await Notification.requestPermission(); }catch(e){} refreshBr(); })); root.querySelectorAll("[data-br]").forEach(x=>x.addEventListener("click",()=>openBreel(x.dataset.br))); root.querySelectorAll("[data-brv]").forEach(x=>x.addEventListener("click",()=>viewBreel(x.dataset.brv))); }

/* almacenamiento de fotos en el teléfono (IndexedDB) */
function brDb(){ return new Promise((res,rej)=>{ const r=indexedDB.open("ny27",1); r.onupgradeneeded=()=>r.result.createObjectStore("br"); r.onsuccess=()=>res(r.result); r.onerror=()=>rej(r.error); }); }
async function brPut(id,blob){ const db=await brDb(); return new Promise((res,rej)=>{ const t=db.transaction("br","readwrite"); t.objectStore("br").put(blob,id); t.oncomplete=res; t.onerror=()=>rej(t.error); }); }
async function brGet(id){ const db=await brDb(); return new Promise(res=>{ const q=db.transaction("br").objectStore("br").get(id); q.onsuccess=()=>res(q.result||null); q.onerror=()=>res(null); }); }

async function brStart(face){ if(brCam){ brCam.getTracks().forEach(t=>t.stop()); brCam=null; }
  try{ brCam=await navigator.mediaDevices.getUserMedia({video:{facingMode:{ideal:face},width:{ideal:1440},height:{ideal:1920}},audio:false}); const v=$("#brv"); v.srcObject=brCam; v.classList.toggle("mirror",face==="user"); $("#brNoCam").hidden=true; v.hidden=false; }
  catch(e){ $("#brv").hidden=true; $("#brNoCam").hidden=false; } }
function brFrame(){ const v=$("#brv"), c=document.createElement("canvas"); c.width=v.videoWidth; c.height=v.videoHeight; const x=c.getContext("2d"); if(v.classList.contains("mirror")){ x.translate(c.width,0); x.scale(-1,1); } x.drawImage(v,0,0); return c; }
function brFileImg(f){ return new Promise(res=>{ const i=new Image(); i.onload=()=>res(i); i.src=URL.createObjectURL(f); }); }
function cover(x,img,X,Y,W,H){ const iw=img.width||img.videoWidth, ih=img.height||img.videoHeight, s=Math.max(W/iw,H/ih), w=iw*s, h=ih*s; x.drawImage(img,X+(W-w)/2,Y+(H-h)/2,w,h); }
function rr(x,X,Y,W,H,r){ x.beginPath(); x.moveTo(X+r,Y); x.arcTo(X+W,Y,X+W,Y+H,r); x.arcTo(X+W,Y+H,X,Y+H,r); x.arcTo(X,Y+H,X,Y,r); x.arcTo(X,Y,X+W,Y,r); x.closePath(); }
function brCompose(back,front,b,meta){ const c=document.createElement("canvas"); c.width=1080; c.height=1440; const x=c.getContext("2d");
  cover(x,back,0,0,1080,1440);
  const g=x.createLinearGradient(0,1080,0,1440); g.addColorStop(0,"rgba(0,0,0,0)"); g.addColorStop(1,"rgba(0,0,0,.75)"); x.fillStyle=g; x.fillRect(0,1080,1080,360);
  x.save(); rr(x,40,40,300,400,34); x.fillStyle="#000"; x.fill(); x.lineWidth=10; x.strokeStyle="#000"; x.stroke(); x.clip(); cover(x,front,40,40,300,400); x.restore();
  x.fillStyle="#fff"; x.font="700 58px Fraunces, Georgia, serif"; x.fillText(brPlace(b),56,1330);
  x.font="600 32px Outfit, system-ui, sans-serif"; x.fillStyle="rgba(255,255,255,.85)";
  x.fillText(TRAVELERS[me].name+" · "+dLabel(b.d)+" · "+new Date(meta.ts).toLocaleTimeString("es-MX",{hour:"2-digit",minute:"2-digit"})+(meta.onTime?" · a tiempo":" · tarde")+(meta.here?" · en el lugar":""),56,1388);
  return new Promise(res=>c.toBlob(res,"image/jpeg",.86)); }
function brHere(b){ return new Promise(res=>{ if(!b.p||!P[b.p]) return res(true); if(!("geolocation" in navigator)) return res(false);
  navigator.geolocation.getCurrentPosition(p=>{ pos=[p.coords.latitude,p.coords.longitude]; res(km(pos,[P[b.p][1],P[b.p][2]])*1000<=450); },()=>res(false),{enableHighAccuracy:true,timeout:8000,maximumAge:60000}); }); }

async function openBreel(id){
  const b=BR.find(x=>brId(x)===id); if(!b) return; brCur=b; brShots=[];
  const herePromise=brHere(b);
  $("#layer").innerHTML='<div class="ar brcam"><video id="brv" playsinline muted autoplay></video><div class="brnocam" id="brNoCam" hidden><p>No se pudo abrir la cámara aquí. Toma la foto con tu teléfono:</p><label class="chip pri">Elegir foto<input type="file" accept="image/*" id="brFile" hidden></label></div>'+
    '<div class="hud"><div class="tile"><div class="lab">B-Reel '+b.n+' · quedan <span data-brleft="'+id+'">'+brLeft(b)+'</span></div><b>'+esc(b.shot||b.hint)+'</b>'+(b.shot?'<div class="sub">'+esc(b.hint)+'</div>':'')+'</div><button type="button" class="chip" id="brX">Cerrar</button></div>'+
    '<div class="brthumb" id="brThumb" hidden></div>'+
    '<div class="bar"><div class="msg" id="brMsg">1 de 2 · La cámara de atrás: el lugar.</div><button type="button" class="shutter" id="brShot" aria-label="Tomar foto"></button></div></div>';
  $("#brX").addEventListener("click",closeBreel);
  const step=async img=>{ brShots.push(img);
    if(brShots.length===1){ const t=$("#brThumb"); t.hidden=false; t.innerHTML=""; const cv=img instanceof HTMLCanvasElement?img:(()=>{const c=document.createElement("canvas");c.width=img.width;c.height=img.height;c.getContext("2d").drawImage(img,0,0);return c;})(); t.appendChild(cv); $("#brMsg").textContent="2 de 2 · Ahora tu cara."; await brStart("user"); return; }
    $("#brMsg").textContent="Guardando…"; if(brCam){ brCam.getTracks().forEach(t=>t.stop()); brCam=null; }
    const at=+brAt(b), onTime=demo&&id===brDemoId()?true:Date.now()<=at+BRWIN, here=await herePromise, meta={ts:Date.now(),onTime,here};
    const blob=await brCompose(brShots[0],brShots[1],b,meta); try{ await brPut(id,blob); }catch(e){} try{ if(window.NUBE){ NUBE.photo(id,blob); NUBE.ev("breel",{id,onTime,here}); } }catch(e){}
    brMeta[id]=meta; ls.set("brmeta",brMeta); if(navigator.vibrate) navigator.vibrate([80,60,160]);
    closeBreel(); toast(onTime?"¡B-Reel a tiempo!":"B-Reel guardado"); viewBreel(id); };
  $("#brShot").addEventListener("click",()=>{ const v=$("#brv"); if(!v.hidden&&v.videoWidth) step(brFrame()); else $("#brFile").click(); });
  $("#brFile").addEventListener("change",async e=>{ const f=e.target.files[0]; e.target.value=""; if(f) step(await brFileImg(f)); });
  await brStart("environment");
}
function closeBreel(){ if(brCam){ brCam.getTracks().forEach(t=>t.stop()); brCam=null; } $("#layer").innerHTML=""; refreshBr(); }
async function viewBreel(id){ const b=BR.find(x=>brId(x)===id), m=brMeta[id]; const blob=await brGet(id);
  if(!blob){ sheet('<h2>B-Reel '+(b?b.n:"")+'</h2><p>La foto se guardó en otro teléfono o se borró de este navegador.</p>'); return; }
  const url=URL.createObjectURL(blob), name="breel-"+id+".jpg";
  sheet('<div class="lab">B-Reel '+b.n+' · '+dLabel(b.d)+'</div><h2>'+esc(brPlace(b))+'</h2><img src="'+url+'" alt="B-Reel en '+esc(brPlace(b))+'" style="width:100%;border-radius:18px;margin:6px 0 10px"><div class="row"><button type="button" class="chip pri" id="brShare">Compartir</button><a class="chip" href="'+url+'" download="'+name+'">Guardar en el teléfono</a></div>');
  $("#brShare").addEventListener("click",async()=>{ try{ const f=new File([blob],name,{type:"image/jpeg"}); if(navigator.canShare&&navigator.canShare({files:[f]})) await navigator.share({files:[f],title:"B-Reel · "+brPlace(b)}); else toast("Usa «Guardar en el teléfono» y compártelo por WhatsApp"); }catch(e){} }); }
async function breelGallery(el){ const done=brMine().filter(b=>brMeta[brId(b)]);
  el.innerHTML='<div class="lab">Mis B-Reels</div><div class="big">'+done.length+' <span style="font-size:18px;color:var(--muted)">de '+brMine().length+'</span></div><div class="sub">'+done.filter(b=>brMeta[brId(b)].onTime).length+' a tiempo · '+done.filter(b=>brMeta[brId(b)].here).length+' en el lugar</div><div class="brgal"></div>'+(window.NUBE&&NUBE.on?'<button type="button" class="chip" id="brGroup" style="margin-top:10px">Ver los B-Reels del grupo</button>':'');
  const g=el.querySelector(".brgal"); const gb=el.querySelector("#brGroup"); if(gb) gb.addEventListener("click",openGroupBreels);
  for(const b of done){ const blob=await brGet(brId(b)); if(!blob||!el.isConnected) continue; const im=document.createElement("button"); im.type="button"; im.className="brg"; im.style.backgroundImage='url("'+URL.createObjectURL(blob)+'")'; im.setAttribute("aria-label","B-Reel en "+brPlace(b)); im.addEventListener("click",()=>viewBreel(brId(b))); g.appendChild(im); } }

function refreshBr(){ if(!$("#s-plan").hidden) renderPlan(); if(!$("#s-pasaporte").hidden) renderPass(); }
let brKey="";
function brLoop(){ const b=brOpenNow(); const k=brMine().map(brState).join(); if(brKey&&k!==brKey) refreshBr(); brKey=k;
  document.querySelectorAll("[data-brleft]").forEach(el=>{ const x=BR.find(y=>brId(y)===el.dataset.brleft); if(x) el.textContent=brLeft(x); });
  let bn=$("#brBanner"); if(b&&brState(b)==="open"&&!$("#layer").innerHTML){ if(!bn){ bn=document.createElement("button"); bn.type="button"; bn.id="brBanner"; bn.className="brbanner"; document.body.appendChild(bn); }
      bn.innerHTML='<b>¡Es hora del B-Reel!</b><span>'+esc(b.shot||b.hint)+' · quedan '+brLeft(b)+'</span>'; bn.onclick=()=>{ bn.remove(); openBreel(brId(b)); };
      const id=brId(b); if(!brNotified[id]&&!demo){ brNotified[id]=1; ls.set("brnot",brNotified); if(navigator.vibrate) navigator.vibrate([200,100,200]); try{ if("Notification" in window&&Notification.permission==="granted") new Notification("¡Es hora del B-Reel!",{body:(b.shot||b.hint)+" · tienen 15 minutos"}); }catch(e){} }
  } else if(bn) bn.remove(); }
setInterval(brLoop,1000);


/* ---------- traductor: frases, conversación con voz y fotos de letreros ---------- */
const TR=window.TRAD; let trLang=null, trTab="conv", trRec=null, trTimer=null, trLog=[], trSpeakOn=true, trLive=false, trWorker=null;
const trDayLangs=()=>TR.day[curDay]||["de"];
function trVoiceFor(code){ return code==="es"?"es-MX":TR.langs[code].voice; }
function trSpeak(text,lang,done){ try{ speechSynthesis.cancel(); const u=new SpeechSynthesisUtterance(text); u.lang=lang; const v=speechSynthesis.getVoices().find(v=>v.lang.replace("_","-").toLowerCase()===lang.toLowerCase())||speechSynthesis.getVoices().find(v=>v.lang.toLowerCase().startsWith(lang.slice(0,2).toLowerCase())); if(v) u.voice=v; u.rate=.95; if(done) u.onend=done; speechSynthesis.speak(u); }catch(e){ if(done) done(); } }
async function trApi(q,from,to){ try{ const r=await fetch("https://api.mymemory.translated.net/get?q="+encodeURIComponent(q.slice(0,480))+"&langpair="+from+"|"+to); const j=await r.json(); return j&&j.responseData&&j.responseData.translatedText||null; }catch(e){ return null; } }
function trBig(text,lang){ $("#layer").insertAdjacentHTML("beforeend",'<div class="trbig" id="trBig" role="dialog" aria-modal="true"><p lang="'+lang+'">'+esc(text)+'</p><div class="row"><button type="button" class="chip pri" id="trBigHear">Escuchar</button><button type="button" class="chip" id="trBigX">Cerrar</button></div></div>');
  $("#trBigHear").addEventListener("click",()=>trSpeak(text,trVoiceFor(lang))); $("#trBigX").addEventListener("click",()=>$("#trBig").remove()); }
function trStop(){ try{ elStop(); }catch(e){} if(trRec){ try{ trRec.onend=null; trRec.stop(); }catch(e){} trRec=null; } trLive=false; }
function openTrad(){ trStop(); const dl=trDayLangs(); if(!trLang||!TR.langs[trLang]) trLang=dl[0]; const L1=TR.langs[trLang];
  const order=[...dl,"en",...Object.keys(TR.langs).filter(k=>!dl.includes(k)&&k!=="en")].filter((k,i,a)=>a.indexOf(k)===i);
  sheet('<div class="lab">Traductor · '+DAYS.find(x=>x.d===curDay).w+' '+dLabel(curDay)+'</div><h2>Español ⇄ '+L1.name+'</h2>'+
   '<div class="seg" style="margin:4px -4px 8px">'+order.map(k=>{ const l=TR.langs[k]; return '<button type="button" class="chip" data-tl="'+k+'" aria-pressed="'+(k===trLang)+'">'+flag(l.flag,21,14)+l.name+(dl.includes(k)?' <small class="hoy">hoy</small>':'')+'</button>'; }).join("")+'</div>'+
   '<div class="trtabs" role="tablist">'+[["conv","Conversación"],["foto","Foto de letrero"],["frases","Frases"]].map(([k,l])=>'<button type="button" role="tab" class="chip" data-tt="'+k+'" aria-pressed="'+(trTab===k)+'">'+l+'</button>').join("")+'</div><div id="trPane"></div>');
  document.querySelectorAll("[data-tl]").forEach(b=>b.addEventListener("click",()=>{ trLang=b.dataset.tl; trLog=[]; openTrad(); }));
  document.querySelectorAll("[data-tt]").forEach(b=>b.addEventListener("click",()=>{ trStop(); trTab=b.dataset.tt; openTrad(); }));
  $("#sx").addEventListener("click",trStop);
  ({conv:trConv,foto:trFoto,frases:trFrases})[trTab](L1);
}
/* Conversación con el intérprete de IA (agente de ElevenLabs con la voz de Polar) */
const EL_AGENT="agent_9801ma0pw91se29vkw85dcxhbrn9"; let elConv=null, elLib=null;
const LNAME={de:"alemán",hu:"húngaro",sk:"eslovaco",nl:"neerlandés",en:"inglés"};
async function elStop(){ if(elConv){ const c=elConv; elConv=null; try{ await c.endSession(); }catch(e){} } }
function trConv(L1){ const pane=$("#trPane"), d=DAYS.find(x=>x.d===curDay), place=(EX[exZone(d)]||{}).name||d.cityName;
  pane.innerHTML='<div class="trlog" id="trLog" aria-live="polite">'+(trLog.length?'':'<p class="sub">Toca el botón y hablen con naturalidad. Lo que diga en español lo dice en '+LNAME[trLang]+', y lo que le digan se lo dice en español. Todo queda escrito aquí.</p>')+'</div>'+
   '<div class="trnow" id="trNow"></div>'+
   '<div class="trtalk one"><button type="button" class="chip pri" id="elGo">'+(elConv?'Terminar intérprete':'Iniciar intérprete')+'<small>Español ⇄ '+L1.name+'</small></button></div>'+
   '<div class="row"><button type="button" class="chip" id="elMute" '+(elConv?'':'hidden')+'>Silenciar micrófono</button><button type="button" class="chip" id="trClear">Borrar</button></div>'+
   '<div class="trbox"><textarea id="trIn" rows="2" placeholder="O escribe aquí en español y toca Enter…"></textarea></div>';
  const logEl=$("#trLog"), now=$("#trNow"), go=$("#elGo"), mute=$("#elMute");
  const draw=()=>{ if(!trLog.length) return; logEl.innerHTML=trLog.map(m=>'<div class="msg2 '+(m.role==="user"?"tthem":"tme")+'"><small>'+(m.role==="user"?"Se escuchó":"Intérprete")+'</small><p class="'+(m.role==="user"?"":"tr")+'">'+esc(m.text)+'</p>'+(m.role!=="user"?'<button type="button" class="mini-b" data-big="'+esc(m.text)+'">En grande</button>':'')+'</div>').join(""); logEl.scrollTop=logEl.scrollHeight;
    logEl.querySelectorAll("[data-big]").forEach(b=>b.addEventListener("click",()=>trBig(b.dataset.big,trLang))); };
  draw();
  const start=async()=>{ go.disabled=true; now.textContent="Conectando con el intérprete…";
    try{ if(!elLib) elLib=await import("https://cdn.jsdelivr.net/npm/@elevenlabs/client@1.39.0/+esm");
      await navigator.mediaDevices.getUserMedia({audio:true});
      elConv=await elLib.Conversation.startSession({agentId:EL_AGENT, connectionType:"webrtc",
        dynamicVariables:{nombre:me?TRAVELERS[me].name:"viajero", lugar:place, idioma:LNAME[trLang]},
        onMessage:m=>{ if(!m||!m.message) return; try{ window.__mzPoke&&window.__mzPoke(); }catch(e){} try{ window.NUBE&&NUBE.ev("interprete",{rol:m.role,txt:String(m.message).slice(0,400)}); }catch(e){} trLog.push({role:m.role==="user"?"user":"agent",text:m.message}); if($("#trLog")) draw(); },
        onModeChange:m=>{ const n=$("#trNow"); if(n) n.textContent=m.mode==="speaking"?"Hablando…":"Escuchando…"; },
        onDisconnect:()=>{ elConv=null; const g=$("#elGo"); if(g){ g.firstChild.textContent="Iniciar intérprete"; $("#elMute").hidden=true; $("#trNow").textContent=""; } },
        onError:()=>{ const n=$("#trNow"); if(n) n.textContent="Hubo un problema con la conexión. Intenta de nuevo."; } });
      go.firstChild.textContent="Terminar intérprete"; mute.hidden=false; now.textContent="Escuchando…";
    }catch(e){ elConv=null; now.textContent=e&&e.name==="NotAllowedError"?"Permite el micrófono para usar el intérprete.":"No se pudo conectar. Revisa tu internet e intenta de nuevo."; }
    go.disabled=false; };
  go.addEventListener("click",async()=>{ if(elConv){ await elStop(); go.firstChild.textContent="Iniciar intérprete"; mute.hidden=true; now.textContent=""; } else start(); });
  let muted=false; mute.addEventListener("click",()=>{ muted=!muted; try{ elConv&&elConv.setMicMuted(muted); }catch(e){} mute.textContent=muted?"Activar micrófono":"Silenciar micrófono"; });
  $("#trClear").addEventListener("click",()=>{ trLog=[]; logEl.innerHTML=""; });
  const inp=$("#trIn"); inp.addEventListener("keydown",async e=>{ if(e.key!=="Enter"||e.shiftKey) return; e.preventDefault(); const q=inp.value.trim(); if(!q) return; inp.value="";
    if(elConv){ try{ elConv.sendUserMessage(q); }catch(err){} return; }
    trLog.push({role:"user",text:q}); draw(); const t=await trApi(q,"es",trLang); trLog.push({role:"agent",text:t||"(sin conexión para traducir)"}); draw(); if(t) trSpeak(t,trVoiceFor(trLang)); });
}
/* Foto de un letrero: lee el texto (OCR en el teléfono) y lo traduce */
function trLoadOcr(){ return window.Tesseract?Promise.resolve():new Promise((res,rej)=>{ const sc=document.createElement("script"); sc.src="https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/tesseract.min.js"; sc.onload=res; sc.onerror=rej; document.head.appendChild(sc); }); }
function trFoto(L1){ const pane=$("#trPane");
  pane.innerHTML='<p class="sub">Toma una foto de un letrero, un menú o un aviso en '+L1.name.toLowerCase()+'. La app lee el texto y lo traduce al español.</p><div class="row"><label class="chip pri">Tomar foto<input type="file" accept="image/*" capture="environment" id="trCam" hidden></label><label class="chip">Elegir de la galería<input type="file" accept="image/*" id="trGal" hidden></label></div><div id="trFotoOut"></div>';
  const go=async f=>{ if(!f) return; const out=$("#trFotoOut"), url=URL.createObjectURL(f);
    out.innerHTML='<img src="'+url+'" alt="Foto del letrero" class="trimg"><p class="sub" id="trOcrMsg">Leyendo el texto…</p>';
    try{ await trLoadOcr(); const w=await Tesseract.createWorker(TR.ocr[trLang],1,{logger:m=>{ const el=$("#trOcrMsg"); if(el&&m.status==="recognizing text") el.textContent="Leyendo el texto… "+Math.round(m.progress*100)+"%"; }});
      const {data}=await w.recognize(f); await w.terminate(); const txt=(data.text||"").replace(/\s+\n/g,"\n").trim(); if(!out.isConnected) return;
      if(!txt){ $("#trOcrMsg").textContent="No se alcanzó a leer texto. Acércate más o toma la foto de frente."; return; }
      $("#trOcrMsg").outerHTML='<div class="trout"><small class="sub">Dice ('+L1.name.toLowerCase()+'):</small><p lang="'+trLang+'" style="white-space:pre-wrap;margin:4px 0 10px">'+esc(txt)+'</p><small class="sub">En español:</small><p class="trres" id="trFotoEs">Traduciendo…</p><div class="row"><button type="button" class="chip" id="trFotoHear">Escuchar en español</button></div></div>';
      const es=await trApi(txt.replace(/\n+/g,". "),trLang,"es"); const el=$("#trFotoEs"); if(el){ el.textContent=es||"Sin conexión para traducir."; $("#trFotoHear").addEventListener("click",()=>trSpeak(el.textContent,"es-MX")); }
    }catch(e){ const m=$("#trOcrMsg"); if(m) m.textContent="No se pudo leer la foto. Revisa la conexión e intenta de nuevo."; } };
  $("#trCam").addEventListener("change",e=>go(e.target.files[0])); $("#trGal").addEventListener("change",e=>go(e.target.files[0]));
}
/* Frases listas: sin internet, con inglés de respaldo */
function trFrases(L1){ const pane=$("#trPane");
  pane.innerHTML='<p class="sub">Funcionan sin internet. Tócalas para oírlas y mostrarlas en grande.</p><div class="trph">'+TR.phrases.map(([es,t],i)=>'<button type="button" class="trp" data-ph="'+i+'"><b>'+esc(es)+'</b><span lang="'+trLang+'">'+esc(t[trLang])+'</span>'+(trLang!=="en"?'<em lang="en">'+esc(t.en)+'</em>':'')+'</button>').join("")+'</div><p class="sub">Emergencias en toda Europa: 112.</p>';
  pane.querySelectorAll("[data-ph]").forEach(b=>b.addEventListener("click",()=>{ const t=TR.phrases[+b.dataset.ph][1][trLang]; trSpeak(t,L1.voice); trBig(t,trLang); }));
}
(function(){ const b=document.createElement("button"); b.type="button"; b.className="trfab"; b.setAttribute("aria-label","Traductor"); b.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 5h10M8 3v2M5 5c1 4 4 7 7 8M11 5c-1 4-4 7-7 8"/><path d="M13 21l4-10 4 10M14.5 17.5h5"/></svg><span>Traducir</span>'; b.addEventListener("click",openTrad); document.body.appendChild(b); })();


/* ---------- Frankie: concierge con voz, holograma y widgets ---------- */
const MZ_AGENT=window.FRANKIE_AGENT||""; let mzConv=null, mzRaf=null, mzMuted=false;
function mzHoy(){ const t=new Date(), iso=t.toLocaleDateString("en-CA",{timeZone:"America/New_York"}), k=Object.keys(CAL).find(k=>CAL[k][0]===iso);
  if(k){ const d=DAYS.find(x=>x.d===+k); return d.w+" "+dLabel(d.d)+" (clave de día "+d.d+"), "+d.title+"; hora en Nueva York: "+t.toLocaleTimeString("es-MX",{timeZone:"America/New_York",hour:"2-digit",minute:"2-digit"}); }
  const d=DAYS.find(x=>x.d===curDay); return "antes del viaje (hoy es "+t.toLocaleDateString("es-MX",{day:"numeric",month:"long",year:"numeric"})+"); en la app está viendo el "+d.w+" "+dLabel(d.d)+" (clave de día "+d.d+")"; }
function mzVotos(){ return POLLS.map(p=>{ const l=leading(p.id); return p.q+": "+(l?l.label:"sin votos"); }).join("; "); }
function placeImg(id){ const k=Object.keys(BG).find(k=>DAYS.find(d=>d.d==k&&d.stops.some(x=>x.p===id))); return k?BG[k]:null; }
async function dayImages(d){ const imgs=[]; const bg=dayBg(d); if(bg) imgs.push({src:"img/"+bg+".webp",cap:d.title});
  const seen=new Set([bg]); dayStops(d).forEach(s=>{ const im=s.p&&placeImg(s.p); if(im&&!seen.has(im)){ seen.add(im); imgs.push({src:"img/"+im+".webp",cap:P[s.p][0]}); } });
  for(const b of BR.filter(b=>b.d===d.d&&brMeta[brId(b)])){ try{ const bl=await brGet(brId(b)); if(bl) imgs.push({src:URL.createObjectURL(bl),cap:"Tu B-Reel · "+brPlace(b)}); }catch(e){} }
  return imgs; }
function mzGallery(list,i){ i=i||0; const o=document.createElement("div"); o.className="mzgal"; o.innerHTML='<button type="button" class="chip mzgx">Cerrar</button><div class="mzgs">'+list.map(g=>'<figure><img src="'+g.src+'" alt=""><figcaption>'+esc(g.cap)+'</figcaption></figure>').join("")+'</div>';
  document.body.appendChild(o); o.querySelector(".mzgx").onclick=()=>o.remove(); const sc=o.querySelector(".mzgs"); requestAnimationFrame(()=>sc.scrollTo({left:sc.clientWidth*i})); }
function mzCard(tipo,clave){ clave=String(clave||"").trim(); let h="", title="", cls="";
  if(tipo==="dia"||tipo==="ruta"){ const d=DAYS.find(x=>x.d===parseInt(clave,10)); if(!d) return null;
    const st=dayStops(d), pts=dayPts(d).map(placeLL).filter(Boolean), dc=dayCost(d); title=d.w+" "+dNum(d.d)+" · "+d.cityName; cls="wd";
    h='<div class="wimg" style="background-image:url(img/'+dayBg(d)+'.webp)"><span class="ctag" style="background:'+CITYHEX[d.city]+'">'+esc(d.cityName)+'</span><div><small>'+d.w+' '+dLabel(d.d)+'</small><b>'+esc(d.title)+'</b></div></div>'+
      (tipo==="dia"?'<ol class="wtl">'+st.slice(0,8).map(s=>'<li><span>'+esc(s.t)+'</span><div><b>'+esc(s.name)+'</b>'+(s.who!=="all"?'<em>'+esc(WHONAME[s.who]||"")+'</em>':'')+(s.cl?'<small>'+esc(s.cl)+'</small>':'')+'</div></li>').join("")+'</ol>':'<p class="sub">'+pts.length+' paradas'+(dc!=null?' · ≈ '+fmtE(dc)+' por persona':'')+'</p>')+
      '<div class="row"><button type="button" class="chip" data-mzimg="'+d.d+'">Ver imágenes</button><button type="button" class="chip" data-mzday="'+d.d+'">Abrir el día</button>'+(pts.length?'<a class="chip pri" target="_blank" rel="noopener" href="'+gmDir(pts,d.city==="reg"?"driving":"walking")+'">Ruta en Maps</a>':'')+'</div>'; }
  else if(tipo==="lugar"){ const p=P[clave]; if(!p) return null; const st=PMAP[clave], dd=distTo(clave), im=placeImg(clave); title=p[0]; cls="wl";
    h=(im?'<div class="wimg" style="background-image:url(img/'+im+'.webp)">'+(st?'<span class="ctag r'+st.rar+'">Sello '+RAR[st.rar].toLowerCase()+(got[clave]?' · atrapado':'')+'</span>':'')+'<div><small>Lugar</small><b>'+esc(p[0])+'</b></div></div>':'<div class="lab">Lugar</div><b class="wt">'+esc(p[0])+'</b>')+
      (HI[clave]?'<ul class="wbul">'+HI[clave].slice(0,3).map(x=>'<li>'+esc(x)+'</li>').join("")+'</ul>':'')+(dd!=null?'<p class="wdist">'+(dd>1000?(dd/1000).toFixed(1)+' km':Math.round(dd)+' m')+' de ti</p>':'')+
      '<div class="row"><a class="chip pri" target="_blank" rel="noopener" href="'+gmSearch(p[1],p[2],p[0])+'">Cómo llegar</a>'+(im?'<button type="button" class="chip" data-mzpimg="'+clave+'">Ver imagen</button>':'')+(st?'<button type="button" class="chip" data-mzstamp="'+clave+'">Ver sello</button>':'')+'</div>'; }
  else if(tipo==="vuelo"){ const k=clave.toUpperCase().replace(/\s/g,""), f=FLIGHTS[k]; if(!f) return null; title=f.title.split(" · ")[0]; cls="wv";
    const [code,route]=f.title.split(" · "), [a,b]=(route||"").split(" → "), sale=(f.rows[0]||[])[1]||"", llega=(f.rows[1]||[])[1]||"", hr=x=>(x.match(/\d{1,2}:\d{2}/)||[""])[0];
    h='<div class="lab">Vuelo '+esc(code)+'</div><div class="wfl"><div><b>'+esc(hr(sale))+'</b><span>'+esc(a||"")+'</span></div><div class="wpath"><i></i><svg viewBox="0 0 24 24"><path d="M2 16l20-8-6 12-3-5-5 3z" fill="currentColor"/></svg></div><div><b>'+esc(hr(llega))+'</b><span>'+esc(b||"")+'</span></div></div>'+
      '<table class="tbl">'+f.rows.map(r=>'<tr><td>'+esc(r[0])+'</td><td>'+esc(r[1])+'</td></tr>').join("")+'</table>'+(me&&SEATS[me]&&SEATS[me][k]?'<div class="wseat">Tu asiento <b>'+SEATS[me][k]+'</b></div>':'')+
      '<div class="row"><a class="chip" target="_blank" rel="noopener" href="https://www.flightradar24.com/data/flights/'+k.toLowerCase()+'"><span class="live">Estado en vivo</span></a></div>'; }
  else if(tipo==="hotel"){ const ho={name:"Sheraton New York Times Square",area:"811 Seventh Avenue, Manhattan",note:"Del 28 de diciembre al 2 de enero. Entrada 16:00, salida 11:00.",lat:40.7632,lon:-73.9818,img:"d28"}; if(!ho) return null; title=ho.name; cls="wh";
    h='<div class="wimg" style="background-image:url(img/'+(ho.img||"libre")+'.webp)"><span class="ctag">Hotel</span><div><small>'+esc(ho.area)+'</small><b>'+esc(ho.name)+'</b></div></div><p>'+esc(ho.note)+'</p>'+(ho.price?'<p class="sub">'+esc(ho.price)+(ho.park?' · '+esc(ho.park):'')+'</p>':'')+'<div class="row"><a class="chip pri" target="_blank" rel="noopener" href="'+gmSearch(ho.lat,ho.lon,ho.name)+'">Cómo llegar</a></div>'; }
  else if(tipo==="clima"){ const [c,dn]=clave.split(":"); const w=WX[c]; if(!w) return null; const id="mzwx"+Math.random().toString(36).slice(2); title="Clima · "+w.name; cls="wc";
    h='<div class="lab">Clima · '+esc(w.name)+(dn&&CAL[dn]?' · '+dLabel(+dn):'')+'</div><div id="'+id+'" class="wwx">'+wxIcon(2,84)+'<div><b>'+w.avg[0]+'°</b><span>mín '+w.avg[1]+'° · '+esc(w.avgLabel||'típico')+'</span></div></div>';
    setTimeout(async()=>{ const j=await liveWx(c), el=document.getElementById(id); if(!el||!j||!j.daily) return; const i=dn?j.daily.time.indexOf(tripDate(+dn)):-1;
      if(i>=0) el.innerHTML=wxIcon(j.daily.weather_code[i],84)+'<div><b>'+Math.round(j.daily.temperature_2m_max[i])+'°</b><span>mín '+Math.round(j.daily.temperature_2m_min[i])+'° · '+WXCODE(j.daily.weather_code[i])+(j.daily.precipitation_probability_max?' · lluvia '+j.daily.precipitation_probability_max[i]+'%':'')+'</span></div>';
      else if(j.current) el.querySelector("span").innerHTML='mín '+w.avg[1]+'° · '+esc(w.avgLabel||'típico')+' · <span class="live">hoy '+Math.round(j.current.temperature_2m)+'°</span>'; },0); }
  else if(tipo==="votacion"){ const p=POLLS.find(x=>x.id===clave); if(!p) return null; const c=tally(p), mx=Math.max(1,...Object.values(c)); title="Votación"; cls="wp";
    h='<div class="lab">Votación</div><b class="wt">'+esc(p.q)+'</b><div class="wbars">'+p.options.map(([id,l])=>'<div><span>'+esc(l)+'</span><i style="width:'+Math.round((c[id]||0)/mx*100)+'%"></i><b>'+(c[id]||0)+'</b></div>').join("")+'</div><div class="row"><a class="chip pri" href="#votar" data-mzclose>Votar</a></div>'; }
  else if(tipo==="presupuesto"){ const mx=Math.max(...BUDGET.map(b=>b[3])); title="Presupuesto"; cls="wp";
    h='<div class="lab">Presupuesto por persona</div><div class="wbars">'+BUDGET.map(b=>'<div><span>'+esc(b[0])+'</span><i style="width:'+Math.round(b[3]/mx*100)+'%"></i><b>'+'US$ '+b[2]+'–'+b[3]+'</b></div>').join("")+'</div><p class="sub">Total ≈ '+BUDGET.reduce((a,b)=>a+b[2],0)+'–'+BUDGET.reduce((a,b)=>a+b[3],0)+' € por persona</p>'; }
  else if(tipo==="info"){ title="Datos útiles"; cls="wi"; h='<div class="lab">Datos útiles</div>'+INFO.map(([t,l])=>'<details><summary>'+esc(t)+'</summary><ul class="wbul">'+l.map(x=>'<li>'+esc(x)+'</li>').join("")+'</ul></details>').join(""); }
  return h?{title,html:'<div class="mzcard '+cls+'">'+h+'</div>'}:null; }
let mzHist=[];
function mzShow(i){ const stg=$("#mzStage"), hs=$("#mzHist"); if(!stg) return; const w=mzHist[i]; if(!w) return;
  stg.innerHTML=w.html; stg.scrollTop=0; document.querySelector(".mzov").classList.add("hasw");
  hs.innerHTML=mzHist.map((x,j)=>'<button type="button" class="mzh'+(j===i?' on':'')+'" data-h="'+j+'">'+esc(x.title)+'</button>').join(""); hs.querySelectorAll("[data-h]").forEach(b=>b.onclick=()=>mzShow(+b.dataset.h));
  const on=hs.querySelector(".on"); if(on) on.scrollIntoView({inline:"center",block:"nearest"});
  stg.querySelectorAll("[data-mzday]").forEach(b=>b.onclick=()=>{ curDay=+b.dataset.mzday; closeFrankie(); location.hash="plan"; renderPlan(); });
  stg.querySelectorAll("[data-mzstamp]").forEach(b=>b.onclick=()=>{ const k=b.dataset.mzstamp; closeFrankie(); stampSheet(k); });
  stg.querySelectorAll("[data-mzimg]").forEach(b=>b.onclick=async()=>{ const d=DAYS.find(x=>x.d===+b.dataset.mzimg); mzGallery(await dayImages(d)); });
  stg.querySelectorAll("[data-mzpimg]").forEach(b=>b.onclick=()=>{ const k=b.dataset.mzpimg; mzGallery([{src:"img/"+placeImg(k)+".webp",cap:P[k][0]}]); });
  stg.querySelectorAll("[data-mzclose]").forEach(b=>b.onclick=()=>closeFrankie()); }
function mzWidget(tipo,clave){ const w=mzCard(tipo,clave); if(!w) return; const k=tipo+":"+clave; const ex=mzHist.findIndex(x=>x.k===k); if(ex>=0){ mzShow(ex); return; } w.k=k; mzHist.push(w); mzShow(mzHist.length-1); }
window.__mzTest={mzWidget:(...a)=>mzWidget(...a),mzSub:(...a)=>mzSub(...a)};
/* subtítulos en pedazos */
let mzSubQ=[], mzSubT=null;
function mzChunks(txt){ const words=txt.replace(/\s+/g," ").trim().split(" "); const out=[]; let cur=[];
  words.forEach(w=>{ cur.push(w); if(cur.length>=10||(/[.!?;:]$/.test(w)&&cur.length>=4)){ out.push(cur.join(" ")); cur=[]; } }); if(cur.length) out.push(cur.join(" ")); return out; }
function mzSub(txt,who){ const el=$("#mzSub"); if(!el) return; if(who==="user"){ el.innerHTML='<small>Tú</small> '+esc(txt); return; }
  clearTimeout(mzSubT); mzSubQ=mzChunks(txt); const next=()=>{ const s=$("#mzSub"); if(!s||!mzSubQ.length) return; const c=mzSubQ.shift(); s.innerHTML='<span>'+esc(c)+'</span>'; mzSubT=setTimeout(next,Math.max(1600,c.split(" ").length*400)); }; next(); }
function mzAnim(){ const fig=document.querySelector(".mzholo"); if(!fig){ mzRaf=null; return; } let v=0; try{ if(mzConv) v=mzConv.getOutputVolume(); }catch(e){}
  window.__mzv=Math.min(1,v*2.2); fig.style.setProperty("--v",window.__mzv.toFixed(3)); mzRaf=requestAnimationFrame(mzAnim); }
async function mzStop(){ if(mzConv){ const c=mzConv; mzConv=null; try{ await c.endSession(); }catch(e){} } }
function closeFrankie(){ clearInterval(window.__mzIdle); mzStop(); clearTimeout(mzSubT); cancelAnimationFrame(mzRaf); mzRaf=null; const o=$("#mozart"); if(o) o.remove(); }
function openFrankie(intro){ closeFrankie();
  document.body.insertAdjacentHTML("beforeend",'<div id="mozart" class="mzov" role="dialog" aria-modal="true" aria-label="Frankie, tu concierge"><div class="mztop"><div><b>Frankie</b><small>Tu concierge de Nueva York</small></div><button type="button" class="chip" id="mzX">Cerrar</button></div>'+
   '<div class="mzholo idle"><div class="mzbeam"></div>'+window.MOZART_HOLO()+'<div class="mzscan"></div><div class="mzbase"></div></div>'+
   '<div class="mzstate" id="mzState">Listo para platicar</div><div class="mzstage" id="mzStage"><p class="mzhint">Tócale al botón amarillo y pregúntale en voz alta, o elige una pregunta.</p></div><div class="mzhist" id="mzHist"></div><div class="mzsub" id="mzSub" aria-live="polite"></div>'+
   '<div class="mzsug" id="mzSug">'+["¿Qué hacemos hoy?","¿Cómo llego a lo que sigue?","¿Dónde comemos cerca?","¿Qué clima va a hacer?"].map(q=>'<button type="button" class="mzq">'+q+'</button>').join("")+'</div>'+'<div class="mzbar"><button type="button" class="mzside" id="mzMute" hidden aria-pressed="false" aria-label="Silenciar mi micrófono"><svg viewBox="0 0 24 24"><path d="M3 3l18 18M9 9v2a3 3 0 0 0 5 2.2M15 10V6a3 3 0 0 0-5.7-1.3M5.5 11a6.5 6.5 0 0 0 10.8 4.9M18.5 11c0 .9-.2 1.7-.5 2.5M12 17.5V21M8.5 21h7"/></svg><span>Silenciar</span></button><div class="mzmain"><button type="button" class="mzmic" id="mzGo" aria-label="Hablar con Frankie"><svg viewBox="0 0 24 24"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21M8.5 21h7"/></svg></button><span id="mzGoL">Toca para hablar</span></div><button type="button" class="mzside" id="mzKb" aria-label="Escribirle"><svg viewBox="0 0 24 24"><rect x="2.5" y="6" width="19" height="12" rx="2.5"/><path d="M6 10h.01M9.5 10h.01M13 10h.01M16.5 10h.01M7 14h10"/></svg><span>Escribir</span></button></div><div class="mzinwrap" id="mzInW" hidden><input id="mzIn" placeholder="Escríbele a Frankie…" enterkeyhint="send"><button type="button" class="mzsend" id="mzSend">Enviar</button></div></div>');
  $("#mzX").addEventListener("click",closeFrankie);
  if(mzHist.length) mzShow(mzHist.length-1);
  window.__mzv=0; MZ_ORB.start(document.querySelector(".mzgl"),document.querySelector(".mzorb"),()=>window.__mzv||0,()=>document.querySelector(".mzholo.talk")?"talk":"idle");
  const holo=document.querySelector(".mzholo"), st=$("#mzState"), go=$("#mzGo"), log=$("#mzLog");
  const start=async(text)=>{ go.disabled=true; st.textContent="Conectando con Frankie…";
    try{ if(!elLib) elLib=await import("https://cdn.jsdelivr.net/npm/@elevenlabs/client@1.39.0/+esm");
      await navigator.mediaDevices.getUserMedia({audio:true});
      mzConv=await elLib.Conversation.startSession({agentId:MZ_AGENT, connectionType:"webrtc",
        dynamicVariables:{nombre:me?TRAVELERS[me].name:"viajero", grupo:"Gustavo, Miriam (su mamá) y Camila (su hermana)", hoy:mzHoy(), votos:mzVotos()},
        clientTools:{ mostrar_widget:({tipo,clave})=>{ mzWidget(tipo,clave); return "mostrado"; } },
        onMessage:m=>{ if(!m||!m.message) return; try{ if(m.role==="user"&&window.NUBE) NUBE.ev("mozart",String(m.message).slice(0,400)); }catch(e){} mzSub(m.message,m.role==="user"?"user":"agent"); },
        onModeChange:m=>{ holo.classList.toggle("talk",m.mode==="speaking"); holo.classList.remove("idle"); st.textContent=m.mode==="speaking"?"Frankie está hablando…":(mzMuted?"Micrófono en silencio · escríbele o actívalo":"Frankie te escucha…"); },
        onDisconnect:()=>{ mzConv=null; mzMuted=false; if(go.isConnected){ const mb=$("#mzMute"); mb.hidden=true; mb.setAttribute("aria-pressed","false"); mb.querySelector("span").textContent="Silenciar"; mb.classList.remove("on"); $("#mzGoL").textContent="Toca para hablar"; go.classList.remove("on"); holo.classList.add("idle"); holo.classList.remove("talk"); st.textContent="Toca para hablar con Frankie"; } },
        onError:()=>{ st.textContent="Se cayó la conexión. Intente otra vez."; } });
      $("#mzGoL").textContent="Toca para colgar"; go.classList.add("on"); $("#mzMute").hidden=false; st.textContent="Frankie te escucha…"; if(!mzRaf) mzAnim();
      if(text) setTimeout(()=>{ try{ mzConv&&mzConv.sendUserMessage(text); }catch(e){} },900);
    }catch(e){ mzConv=null; st.textContent=e&&e.name==="NotAllowedError"?"Permite el micrófono para hablar con Frankie.":"No se pudo conectar. Revisa tu internet."; }
    go.disabled=false; };
  go.addEventListener("click",()=>{ if(mzConv){ mzStop(); } else start(); });
  $("#mzMute").addEventListener("click",e=>{ mzMuted=!mzMuted; try{ mzConv&&mzConv.setMicMuted(mzMuted); }catch(err){} const b=e.currentTarget; b.setAttribute("aria-pressed",mzMuted); b.querySelector("span").textContent=mzMuted?"Activar":"Silenciar"; b.classList.toggle("on",mzMuted); holo.classList.toggle("muted",mzMuted); if(!holo.classList.contains("talk")) st.textContent=mzMuted?"Micrófono en silencio · escríbele o actívalo":"Frankie te escucha…"; });
  const ask=q=>{ try{ window.NUBE&&NUBE.ev("mozart",q.slice(0,400)); }catch(e){} if(mzConv){ try{ mzConv.sendUserMessage(q); }catch(err){} } else start(q); };
  document.querySelectorAll("#mzSug .mzq").forEach(b=>b.addEventListener("click",()=>ask(b.textContent)));
  $("#mzKb").addEventListener("click",()=>{ const w=$("#mzInW"); w.hidden=!w.hidden; if(!w.hidden) $("#mzIn").focus(); });
  $("#mzSend").addEventListener("click",()=>{ const i=$("#mzIn"), q=i.value.trim(); if(!q) return; i.value=""; ask(q); });
  $("#mzIn").addEventListener("keydown",e=>{ if(e.key!=="Enter") return; const q=e.target.value.trim(); if(!q) return; e.target.value=""; try{ window.NUBE&&NUBE.ev("mozart",q.slice(0,400)); }catch(e){} if(mzConv){ try{ mzConv.sendUserMessage(q); }catch(err){} } else start(q); });
  // se cierra solo: 25 s sin plática en llamada, o 40 s sin tocar nada fuera de llamada
  let lastAct=Date.now(); const poke=()=>{ lastAct=Date.now(); };
  const ov=$("#mozart"); ["pointerdown","keydown","input"].forEach(ev=>ov.addEventListener(ev,poke,true));
  window.__mzPoke=poke; clearInterval(window.__mzIdle);
  window.__mzIdle=setInterval(()=>{ if(!$("#mozart")){ clearInterval(window.__mzIdle); return; }
    if(document.querySelector(".mzholo.talk")) poke();
    const lim=mzConv?25000:40000, left=Math.ceil((lim-(Date.now()-lastAct))/1000);
    if(left<=0){ closeFrankie(); toast("Frankie se despidió. Tócalo cuando lo necesites."); return; }
    if(left<=5&&st) st.textContent="Frankie se despide en "+left+"…";
  },1000);
  if(intro) start(intro);
}
(function(){ const b=document.getElementById("mzNav"); if(!b) return; b.addEventListener("click",()=>openFrankie());
  const cv=b.querySelector("canvas"), x=cv.getContext("2d"), W=cv.width, c=W/2, R=W*.34, P=[]; for(let i=0;i<340;i++){ const y=1-2*(i+.5)/340, r=Math.sqrt(1-y*y), th=i*2.399963; P.push([Math.cos(th)*r,y,Math.sin(th)*r,Math.random()]); }
  const t0=performance.now(); (function fr(now){ const t=(now-t0)/1000; if(!document.hidden&&!document.querySelector(".mzov")){ x.clearRect(0,0,W,W); const a=t*.5, ca=Math.cos(a), sa=Math.sin(a), br=1+Math.sin(t*1.7)*.05; x.globalCompositeOperation="lighter";
    for(const q of P){ const X=q[0]*ca+q[2]*sa, Z=-q[0]*sa+q[2]*ca, Y=q[1]*.95-Z*.3, d=(Z+1)/2, pk=q[3]<.35; x.fillStyle=pk?"rgba(255,206,70,"+(.3+d*.7)+")":"rgba(110,240,200,"+(.2+d*.7)+")"; x.beginPath(); x.arc(c+X*R*br,c+Y*R*br,1+d*1.6,0,6.283); x.fill(); }
    x.globalCompositeOperation="source-over"; } requestAnimationFrame(fr); })(t0); })();

/* ---------- Minueto de bienvenida (sintetizado en el navegador) ---------- */
const MINUET=(()=>{ const N={D3:146.83,G3:196,A3:220,B3:246.94,C4:261.63,D4:293.66,E4:329.63,"F#4":369.99,G4:392,A4:440,B4:493.88,C5:523.25,D5:587.33,E5:659.25,"F#5":739.99,G5:783.99};
  const A=[["D5",1],["G4",.5],["A4",.5],["B4",.5],["C5",.5],["D5",1],["G4",1],["G4",1],["E5",1],["C5",.5],["D5",.5],["E5",.5],["F#5",.5],["G5",1],["G4",1],["G4",1],["C5",1],["D5",.5],["C5",.5],["B4",.5],["A4",.5],["B4",1],["C5",.5],["B4",.5],["A4",.5],["G4",.5]];
  const mel=[...A,["F#4",1],["G4",.5],["A4",.5],["B4",.5],["G4",.5],["A4",3],...A,["A4",1],["B4",.5],["A4",.5],["G4",.5],["F#4",.5],["G4",3]].map(([n,d])=>[N[n],d]);
  const bar=["G3","B3","C4","B3","A3","G3","D4","D3"], bass=[...bar,...bar.slice(0,6),"D4","G3"].map(n=>[N[n],3]);
  let ctx=null, playing=false, timers=[];
  function pluck(f,t,dur,vol,type){ const o=ctx.createOscillator(), g=ctx.createGain(), fl=ctx.createBiquadFilter(); o.type=type; o.frequency.value=f; fl.type="lowpass"; fl.frequency.value=2600;
    g.gain.setValueAtTime(0,t); g.gain.linearRampToValueAtTime(vol,t+.008); g.gain.exponentialRampToValueAtTime(.0008,t+Math.max(.25,dur*1.6)); o.connect(fl).connect(g).connect(ctx.destination); o.start(t); o.stop(t+dur*1.7+.05); }
  function once(t0){ const q=.5; let t=t0; mel.forEach(([f,d])=>{ pluck(f,t,d*q,.16,"sawtooth"); pluck(f*2,t,d*q,.03,"triangle"); t+=d*q; }); let tb=t0; bass.forEach(([f,d])=>{ pluck(f,tb,1.2,.12,"triangle"); tb+=d*q; }); return t-t0; }
  function loop(){ if(!playing) return; const len=once(ctx.currentTime+.05); timers.push(setTimeout(loop,(len+1.2)*1000)); }
  return { start(){ if(playing) return; try{ ctx=ctx||new (window.AudioContext||window.webkitAudioContext)(); ctx.resume(); playing=true; loop(); }catch(e){} },
    stop(){ playing=false; timers.forEach(clearTimeout); timers=[]; try{ ctx&&ctx.suspend(); }catch(e){} }, get on(){ return playing; } };
})();

/* ---------- puente con la nube ---------- */
async function openGroupBreels(){
  $("#layer").innerHTML='<div class="mzgal"><div class="mztop" style="padding:calc(env(safe-area-inset-top,0px) + 12px) 14px 8px"><div><b>B-Reels del grupo</b><small>Los tres viajeros</small></div><button type="button" class="chip mzgx">Cerrar</button></div><div class="grpgal" id="grpGal"><p class="sub" style="padding:14px">Cargando…</p></div></div>';
  $("#layer .mzgx").addEventListener("click",()=>{ $("#layer").innerHTML=""; });
  let list=[]; try{ list=await NUBE.groupPhotos(); }catch(e){}
  const g=$("#grpGal"); if(!g) return; if(!list.length){ g.innerHTML='<p class="sub" style="padding:14px">Todavía nadie ha subido B-Reels.</p>'; return; } g.innerHTML="";
  for(const it of list){ if(!TRAVELERS[it.who]) continue; const f=document.createElement("figure"); const b=BR.find(x=>brId(x)===it.id); f.innerHTML='<div class="grpimg"></div><figcaption>'+avatar(it.who,22)+' <b>'+esc(TRAVELERS[it.who].name)+'</b> · '+esc(b?brPlace(b):"")+(it.meta&&it.meta.onTime?' · a tiempo':'')+'</figcaption>'; g.appendChild(f);
    NUBE.photoData(it.who,it.id).then(d=>{ if(d) f.querySelector(".grpimg").style.backgroundImage='url("'+d+'")'; }).catch(()=>{}); } }
window.__app={
  enterCloud(k){ if(!TRAVELERS[k]) return; if(me!==k||!$("#welcome").hidden){ me=k; ls.set("me",k); $("#welcome").hidden=true; sel=null; header(); renderAll(); } },
  mergeVotes(o){ for(const [k,v] of Object.entries(o)) if(k!==me) votes[k]=v; if((location.hash||"").slice(1)==="votar") renderVotes(); }
};
window.avatar=avatar; window.TRAVELERS=TRAVELERS;

/* ---------- arranque ---------- */
try{ speechSynthesis.getVoices(); }catch(e){}
me=window.__NYWHO||me; if(!TRAVELERS[me]) me=ALLK[0]; header(); renderAll(); setTimeout(()=>tour(false), 700);
})();
