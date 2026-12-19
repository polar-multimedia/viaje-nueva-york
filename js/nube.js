/* Nube del viaje a Nueva York · Firebase (proyecto PolarAdminHub, rama /nyc).
   Desde el 19 dic 2026 la app está abierta (decisión de Roberto): cada quien elige su nombre
   y entra; la llave del contenido va en este archivo. La nube solo sincroniza a quien sigue
   con sesión de miembro (Miriam) y al equipo de Polar.
   La apiKey de Firebase es un identificador público; la seguridad está en las reglas. */
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getAuth, onAuthStateChanged, sendSignInLinkToEmail, isSignInWithEmailLink, signInWithEmailLink, signOut, signInAnonymously } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import { getDatabase, ref, get, set, update, push, onValue, serverTimestamp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-database.js";

const cfg = { apiKey:"AIzaSyBJ46GKEF_mO2OCIMpLuaL5EICcTbQmBCc", authDomain:"polaradminhub.firebaseapp.com", databaseURL:"https://polaradminhub-default-rtdb.firebaseio.com", projectId:"polaradminhub", appId:"1:945654038172:web:e3320a02691b3eba5d7759" };
const ROOT = "nyc", VER = "20261219114257";
const app = initializeApp(cfg, "nyc"), auth = getAuth(app), db = getDatabase(app);
const R = p => ref(db, p ? ROOT+"/"+p : ROOT);
const CONSENT_V = 1;
const BASE = location.origin + location.pathname;
const qs = new URLSearchParams(location.search);
const LS = { get:k=>{ try{ return localStorage.getItem("ny27.nube."+k); }catch(e){ return null; } }, set:(k,v)=>{ try{ v==null?localStorage.removeItem("ny27.nube."+k):localStorage.setItem("ny27.nube."+k,v); }catch(e){} } };
const esc = s => String(s==null?"":s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const NAMES = {gus:"Gustavo", miri:"Miriam", cami:"Camila"};
const OPENKEY = "JzyyGquih9f7CVyNboU826AVhRBSnwL3GDNAjea+j1g=";

let who = null;
const N = window.NUBE = { on:false, get who(){ return who; } };

/* ---------- espejo de datos locales ---------- */
N.mirror = (k, v) => { if(!N.on) return;
  if(k==="votes"){ const mine = v && v[who]; set(R("shared/"+who+"/votes"), mine||null).catch(()=>{}); return; }
  if(["got","walk","brmeta"].includes(k)) set(R("shared/"+who+"/"+k), v||null).catch(()=>{}); };
N.ev = (t, d) => { if(!N.on) return; push(R("events/"+who), { t, d: d==null?null:(typeof d==="object"?d:String(d).slice(0,600)), ts: serverTimestamp(), tab: (location.hash||"#plan").slice(1) }).catch(()=>{}); };
N.photo = async (id, blob) => { if(!N.on||!blob) return;
  try{ const bm = await createImageBitmap(blob); let w=bm.width, h=bm.height; const s=Math.min(1, 900/Math.max(w,h)); w=Math.round(w*s); h=Math.round(h*s);
    const c=document.createElement("canvas"); c.width=w; c.height=h; c.getContext("2d").drawImage(bm,0,0,w,h);
    let q=.72, d=c.toDataURL("image/jpeg",q); while(d.length>120000&&q>.35){ q-=.08; d=c.toDataURL("image/jpeg",q); }
    await set(R("photos/"+who+"/"+id), { d, ts: serverTimestamp() }); }catch(e){} };
N.groupPhotos = async () => { const out=[]; if(!N.on) return out; const s=await get(R("shared")); const all=s.val()||{};
  for(const [k,v] of Object.entries(all)) for(const id of Object.keys((v&&v.brmeta)||{})) out.push({ who:k, id, meta:v.brmeta[id] });
  out.sort((a,b)=>(b.meta.ts||0)-(a.meta.ts||0)); return out; };
N.photoData = async (k, id) => { const s=await get(R("photos/"+k+"/"+id)); return s.exists()? s.val().d : null; };
N.salir = () => { LS.set("who",null); (auth.currentUser?signOut(auth):Promise.resolve()).catch(()=>{}).then(()=>{ location.href=BASE; }); };

function listenVotes(){ onValue(R("shared"), s => { const all=s.val()||{}, out={};
  for(const [k,v] of Object.entries(all)) if(v&&v.votes) out[k]=v.votes;
  if(window.__app) window.__app.mergeVotes(out); }, ()=>{}); }

/* ---------- pantallas ---------- */
const W = () => document.getElementById("welcome");
function screen(html){ const w=W(); w.hidden=false; w.innerHTML='<div class="nb"><div class="nyhero" aria-hidden="true"></div>'+html+'</div>'; return w; }
const STANDALONE = !!(navigator.standalone || matchMedia("(display-mode: standalone)").matches);
function locked(){
  const w=screen('<h1>Nueva York</h1><p>Esta app es privada: solo entran Gustavo, Miriam y Camila.</p>'+
    '<p><b>¿Ya aceptaste tu invitación?</b> Escribe tu correo y te mandamos un enlace para entrar en este teléfono.</p>'+
    '<label class="nbf"><span>Tu correo</span><input type="email" id="nbMail" autocomplete="email" inputmode="email" placeholder="tu@correo.com"></label>'+
    '<button type="button" class="chip pri nbgo" id="nbGo" disabled>Enviarme el enlace</button>'+
    '<p class="nbsmall">¿Todavía no entras nunca? Abre el enlace de tu invitación personal.</p><p class="nbsmall" id="nbMsg"></p>');
  const mail=w.querySelector("#nbMail"), go=w.querySelector("#nbGo"), msg=w.querySelector("#nbMsg");
  mail.oninput=()=>{ go.disabled=!/\S+@\S+\.\S+/.test(mail.value); };
  go.onclick=async()=>{ go.disabled=true; msg.textContent="Enviando…"; const em=mail.value.trim();
    try{ await sendSignInLinkToEmail(auth, em, { url: BASE, handleCodeInApp:true }); LS.set("email",em); sentScreen(em, null); }
    catch(e){ msg.textContent="No se pudo enviar: "+(e.code||e.message)+". Intenta de nuevo."; go.disabled=false; } };
}
function consentHtml(){ return '<div class="nbconsent"><b>Qué se guarda y quién lo ve</b><ul>'+
  '<li>Tus votos, sellos del pasaporte y pasos del día. Los ven los tres viajeros y el equipo de Polar.</li>'+
  '<li>Las fotos de tus B-Reels, comprimidas. Las ven los tres viajeros y Polar.</li>'+
  '<li>Cómo usas la app: qué pantallas abres y lo que le preguntas a Frankie y al intérprete. Solo lo ve Polar, para mejorar la experiencia.</li>'+
  '<li>Tu correo, solo para darte acceso.</li></ul>'+
  '<p>Se guarda en Firebase (Google) y se borra al terminar el proyecto. Puedes pedirle a Polar que borre tus datos cuando quieras.</p></div>'; }
async function inviteFlow(tok){
  screen('<p class="nbsmall">Abriendo tu invitación…</p>');
  let inv=null; try{ inv=(await get(R("invites/"+tok))).val(); }catch(e){}
  if(!inv||!inv.who||!NAMES[inv.who]){ screen('<h1>Invitación no válida</h1><p>Este enlace ya no funciona. Pídele a Polar uno nuevo.</p>'); return; }
  const w=screen('<h1>Hola, '+esc(NAMES[inv.who])+'</h1><p>Esta es tu invitación personal a <b>Nueva York</b>, del 28 de diciembre al 2 de enero.</p>'+consentHtml()+
    '<label class="nbck"><input type="checkbox" id="nbOk"> <span>Acepto que se guarden estos datos como se describe arriba.</span></label>'+
    '<label class="nbf"><span>Tu correo</span><input type="email" id="nbMail" autocomplete="email" inputmode="email" placeholder="tu@correo.com"></label>'+
    '<button type="button" class="chip pri nbgo" id="nbGo" disabled>Enviarme el enlace de acceso</button><p class="nbsmall" id="nbMsg"></p>');
  const ok=w.querySelector("#nbOk"), mail=w.querySelector("#nbMail"), go=w.querySelector("#nbGo"), msg=w.querySelector("#nbMsg");
  const chk=()=>{ go.disabled=!(ok.checked && /\S+@\S+\.\S+/.test(mail.value)); }; ok.onchange=chk; mail.oninput=chk;
  go.onclick=async()=>{ go.disabled=true; msg.textContent="Enviando…"; const em=mail.value.trim();
    try{ await sendSignInLinkToEmail(auth, em, { url: BASE+"?inv="+encodeURIComponent(tok), handleCodeInApp:true });
      LS.set("email",em); LS.set("inv",tok); LS.set("consent",String(Date.now())); sentScreen(em, tok);
    }catch(e){ msg.textContent="No se pudo enviar: "+(e.code||e.message)+". Intenta de nuevo."; go.disabled=false; } };
}
function sentScreen(em, tok){
  const paste='<p>Mantén presionado el botón del correo, toca <b>Copiar enlace</b> y pégalo aquí:</p><input type="url" id="nbLink" placeholder="Pega el enlace"><button type="button" class="chip pri" id="nbPaste">Entrar</button>';
  const w=screen('<h1>Revisa tu correo</h1><p>Te mandamos un enlace a <b>'+esc(em)+'</b>.</p>'+
    (STANDALONE ? '<div class="nbhelp">'+paste+'</div>' : '<p>Ábrelo en este mismo teléfono para entrar.</p><details class="nbhelp"><summary>¿Abriste la app desde el ícono de inicio?</summary>'+paste+'</details>')+
    '<p class="nbsmall">¿No llegó? Revisa la carpeta de spam o <button type="button" class="nblink" id="nbBack">vuelve a enviarlo</button>.</p><p class="nbsmall" id="nbMsg"></p>');
  w.querySelector("#nbBack").onclick=()=> tok ? inviteFlow(tok) : locked();
  w.querySelector("#nbPaste").onclick=async()=>{ await finishLink(w.querySelector("#nbLink").value.trim()); };
}
async function finishLink(link){
  const msg=document.getElementById("nbMsg"); if(!isSignInWithEmailLink(auth, link)){ if(msg) msg.textContent="Ese enlace no es válido."; return false; }
  let em=LS.get("email"); if(!em){ em=prompt("Para confirmar, escribe el correo al que llegó el enlace:"); if(!em) return false; }
  try{ await signInWithEmailLink(auth, em, link); LS.set("email",null);
    const u=new URL(link); const tok=u.searchParams.get("inv") || (new URL(u.searchParams.get("continueUrl")||BASE).searchParams.get("inv")) || LS.get("inv");
    if(tok) LS.set("pending",tok); return true;
  }catch(e){ if(msg) msg.textContent="No se pudo entrar: "+(e.code||e.message); else screen('<h1>No se pudo entrar</h1><p>El enlace ya se usó o caducó. Abre tu invitación otra vez para pedir uno nuevo.</p>'); return false; }
}
async function claim(user){
  const tok=LS.get("pending"); if(!tok) return null; LS.set("pending",null);
  const inv=(await get(R("invites/"+tok))).val(); if(!inv||!inv.who) return null;
  const upd={}; upd["members/"+user.uid]={ who:inv.who, token:tok, email:user.email||"", consent:{ v:CONSENT_V, ts:Number(LS.get("consent"))||Date.now() }, since: serverTimestamp() }; upd["claims/"+inv.who]=user.uid;
  await update(R(""), upd); return inv.who;
}

/* ---------- abrir el contenido cifrado y arrancar la app ---------- */
const b64 = s => Uint8Array.from(atob(s), c=>c.charCodeAt(0));
function loadScript(src){ return new Promise((res,rej)=>{ const s=document.createElement("script"); s.src=src; s.onload=res; s.onerror=rej; document.body.appendChild(s); }); }
async function openTrip(){
  let k=null; if(N.on||auth.currentUser){ try{ k=(await get(R("key"))).val(); }catch(e){} } if(!k) k=OPENKEY;
  const key=await crypto.subtle.importKey("raw", b64(k), "AES-GCM", false, ["decrypt"]);
  const buf=new Uint8Array(await (await fetch("enc/trip.bin?v="+VER)).arrayBuffer());
  const plain=await crypto.subtle.decrypt({name:"AES-GCM", iv:buf.slice(0,12)}, key, buf.slice(12));
  const url=URL.createObjectURL(new Blob([plain],{type:"text/javascript"}));
  await loadScript(url); URL.revokeObjectURL(url);
  for(const f of ["traductor","frankie","app"]) await loadScript("js/"+f+".js?v="+VER);
}
async function activate(k){ who=k; window.__NYWHO=k; LS.set("who",k);
  const bt=document.getElementById("nbBoot"); if(bt) bt.textContent="Abriendo el viaje…";
  try{ if(!window.TRIP) await openTrip(); }catch(e){ console.warn(e); screen('<h1>No se pudo abrir</h1><p>Revisa tu internet y vuelve a abrir la app.</p>'); return; }
  N.on=true; W().hidden=true;
  try{ for(const key of ["got","walk","brmeta"]){ const v=JSON.parse(localStorage.getItem("ny27."+key)||"null"); if(v) N.mirror(key,v); }
    const votes=JSON.parse(localStorage.getItem("ny27.votes")||"null"); if(votes) N.mirror("votes",votes); }catch(e){}
  listenVotes(); N.ev("abrir", { ua: navigator.userAgent.slice(0,120), standalone: !!(navigator.standalone||matchMedia("(display-mode: standalone)").matches) });
  if(qs.has("inv")||qs.has("apiKey")||qs.has("oobCode")) history.replaceState(null,"",BASE+location.hash);
}

function pickScreen(){
  const w=screen('<h1>Nueva York</h1><p>28 de diciembre al 2 de enero</p><p><b>¿Quién eres?</b></p><div class="nbpick">'+
    Object.entries(NAMES).map(([k,n])=>'<button type="button" class="nbwho" data-k="'+k+'"><span>'+n[0]+'</span>'+n+'</button>').join("")+'</div>'+
    '<p class="nbsmall">La app recuerda tu nombre en este teléfono. Puedes cambiarlo después tocando tu nombre arriba.</p>');
  w.querySelectorAll(".nbwho").forEach(b=>b.onclick=()=>openAs(b.dataset.k));
}
async function openAs(k){ N.on=false; who=k; window.__NYWHO=k; LS.set("who",k);
  // identidad anónima del teléfono para sincronizar con la nube
  try{ const u=auth.currentUser||(await signInAnonymously(auth)).user;
    if(u&&u.isAnonymous){ await set(R("members/"+u.uid), { who:k, anon:true, since: serverTimestamp() }); N.on=true; } }catch(e){ console.warn("nube anónima",e); }
  const bt=document.getElementById("nbBoot"); screen('<p class="nbsmall">Abriendo el viaje…</p>');
  try{ if(!window.TRIP) await openTrip(); }catch(e){ console.warn(e); screen('<h1>No se pudo abrir</h1><p>Revisa tu internet y vuelve a abrir la app.</p>'); return; }
  W().hidden=true; if(window.__app&&window.__app.enterCloud) window.__app.enterCloud(k);
  if(N.on){ try{ for(const key of ["got","walk","brmeta"]){ const v=JSON.parse(localStorage.getItem("ny27."+key)||"null"); if(v) N.mirror(key,v); }
      const votes=JSON.parse(localStorage.getItem("ny27.votes")||"null"); if(votes) N.mirror("votes",votes); }catch(e){}
    listenVotes(); N.ev("abrir", { ua: navigator.userAgent.slice(0,120), standalone: !!(navigator.standalone||matchMedia("(display-mode: standalone)").matches), modo:"abierto" }); }
  if(qs.has("inv")||qs.has("quien")||qs.has("apiKey")||qs.has("oobCode")) history.replaceState(null,"",BASE+location.hash);
}
(async()=>{
  if(isSignInWithEmailLink(auth, location.href)){ try{ await finishLink(location.href); }catch(e){} }
  let booted=false;
  onAuthStateChanged(auth, async user => { if(booted) return; booted=true;
    if(user&&!user.isAnonymous){ let k=null;
      try{ const m=(await get(R("members/"+user.uid))).val(); k = m&&m.who; if(!k) k=await claim(user); }catch(e){ console.warn("nube",e); }
      if(k){ activate(k); return; }
      if(user.emailVerified && String(user.email||"").endsWith("@polarmultimedia.com")){ activate(LS.get("who")||"gus"); return; }
    }
    const Q={gustavo:"gus",gus:"gus",miriam:"miri",miri:"miri",camila:"cami",cami:"cami"}, q=(qs.get("quien")||"").toLowerCase();
    if(Q[q]){ openAs(Q[q]); return; }
    const tok=qs.get("inv"); if(tok){ try{ const inv=(await get(R("invites/"+tok))).val(); if(inv&&NAMES[inv.who]){ openAs(inv.who); return; } }catch(e){} }
    const k=LS.get("who"); if(k&&NAMES[k]) openAs(k); else pickScreen();
  });
})();
