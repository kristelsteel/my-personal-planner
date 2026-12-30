"use strict";
window.PlannerAuth=(()=>{
 const cfg=window.PLANNER_CONFIG||{},rawUrl=String(cfg.supabaseUrl||"").replace(/\/+$/,""),apiKey=String(cfg.supabasePublishableKey||"");
 const idPattern=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
 // Refuse secret/service-role keys before initiating any requests.
 function publicKey(key){if(/^sb_publishable_[A-Za-z0-9_-]+$/.test(key))return true;try{const p=key.split(".");return p.length===3&&JSON.parse(atob(p[1].replace(/-/g,"+").replace(/_/g,"/"))).role==="anon"}catch{return false}}
 const configured=/^https:\/\/[a-z0-9-]+\.supabase\.co$/.test(rawUrl)&&publicKey(apiKey);
 const SESSION_KEY="personal-planner-auth-v1:"+rawUrl,LOCAL_OWNER_KEY="personal-planner-local-owner-v1:"+rawUrl;
 let session=null,refreshing=null,booting=false,allowed=false,loaded=false;
 const el=id=>document.getElementById(id);
 function getStored(){try{const x=JSON.parse(localStorage.getItem(SESSION_KEY)||"null");return validSession(x)?x:null}catch{return null}}
 function validSession(s){return !!s&&typeof s.access_token==="string"&&typeof s.refresh_token==="string"&&idPattern.test(s.user?.id||"")&&Number.isFinite(s.expires_at)}
 session=configured?getStored():null;
 function saveSession(raw){
  const exp=Number(raw.expires_at)||Math.floor(Date.now()/1000)+(Number(raw.expires_in)||3600);
  const next={access_token:raw.access_token,refresh_token:raw.refresh_token,expires_at:exp,user:{id:raw.user?.id||session?.user?.id,email:raw.user?.email||session?.user?.email||""}};
  if(!validSession(next))throw Error("La sesión de Supabase no es válida.");
  if(session&&session.user.id!==next.user.id)throw Error("La sesión cambió de cuenta.");
  session=next;localStorage.setItem(SESSION_KEY,JSON.stringify(next));return next
 }
 async function request(path,options={},token=""){
  if(!configured)throw Error("Completa la configuración de Supabase antes de entrar.");
  if(!/^\/(auth|rest|storage)\/v1\//.test(path))throw Error("Ruta no válida.");
  const h=new Headers(options.headers||{});h.set("apikey",apiKey);if(token)h.set("Authorization","Bearer "+token);else h.delete("Authorization");
  const ac=new AbortController(),timer=setTimeout(()=>ac.abort(),path.startsWith("/storage/v1/")?180000:45000);
  try{return await fetch(rawUrl+path,{...options,headers:h,signal:ac.signal,cache:"no-store",redirect:"error",credentials:"omit"})}finally{clearTimeout(timer)}
 }
 async function tokenRequest(type,body){
  const res=await request("/auth/v1/token?grant_type="+type,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(body)});
  if(!res.ok){const err=Error(type==="password"?"Revisa tu correo y contraseña.":"La sesión ha caducado. Vuelve a iniciar sesión.");err.status=res.status;throw err}
  return res.json()
 }
 function storedOwner(){try{return localStorage.getItem(LOCAL_OWNER_KEY)||""}catch{return ""}}
 function rememberOwner(uid){const old=storedOwner();if(old&&old!==uid)throw Error("Este navegador contiene una agenda de otra cuenta. Usa un perfil o dispositivo distinto para no mezclar los datos.");localStorage.setItem(LOCAL_OWNER_KEY,uid)}
 async function checkAllowed(token){
  const res=await request("/rest/v1/rpc/planner_is_allowed",{method:"POST",headers:{"Content-Type":"application/json"},body:"{}"},token);
  if(!res.ok){const err=Error("No se pudo verificar el acceso. Comprueba que se haya ejecutado el SQL de configuración.");err.status=res.status;throw err}
  if(await res.json()!==true)throw Error("Este usuario no está autorizado para acceder al Planner.");
  return true
 }
 async function refresh(force=false){
  if(refreshing)return refreshing;if(!session)throw Error("Inicia sesión.");
  if(!force&&session.expires_at>Date.now()/1000+60)return session;
  const prior=session.refresh_token,uid=session.user.id;
  const run=async()=>{
   const candidate=getStored();if(candidate&&candidate.user.id===uid&&candidate.refresh_token!==prior&&candidate.expires_at>Date.now()/1000+30){session=candidate;return session}
   try{return saveSession(await tokenRequest("refresh_token",{refresh_token:session.refresh_token}))}
   catch(e){if(e.status===400||e.status===401){session=null;allowed=false;localStorage.removeItem(SESSION_KEY);if(loaded)setTimeout(()=>location.reload(),0)}throw e}
  };
  refreshing=(navigator.locks?.request?navigator.locks.request(SESSION_KEY,{mode:"exclusive"},run):run()).finally(()=>refreshing=null);
  return refreshing
 }
 async function authorizedFetch(path,opts={}){
  if(!session||!allowed)throw Error("Inicia sesión en tu Planner.");
  await refresh();
  let r=await request(path,opts,session.access_token);
  if(r.status===401){await refresh(true);r=await request(path,opts,session.access_token)}
  return r
 }
 function show(message,error=false){const e=el("authStatus");if(e){e.textContent=message;e.classList.toggle("auth-error",error)}}
 function locked(message){
  document.body.classList.add("planner-locked");el("authGate").hidden=false;
  el("authForm").hidden=!configured;el("authSetup").hidden=configured;show(message||"");
 }
 async function loadApp(){
  if(loaded)return;loaded=true;
  const paths=["./supabase-sync.js","./google-calendar.js","./gym.js","./health.js","./sync.js","./backup.js","./app.js"];
  try{for(const path of paths)await new Promise((resolve,reject)=>{const s=document.createElement("script");s.src=path;s.async=false;s.onload=resolve;s.onerror=()=>reject(Error("No se pudo cargar el Planner. Recarga la página."));document.head.appendChild(s)});
   document.body.classList.remove("planner-locked");el("authGate").hidden=true;
  }catch(e){locked(e.message);loaded=false;throw e}
 }
 async function signIn(email,password){
  if(booting)return;booting=true;el("authSubmit").disabled=true;show("Verificando acceso…");
  try{
   session=null;const raw=await tokenRequest("password",{email,password});const uid=raw.user?.id;
   if(!idPattern.test(uid||""))throw Error("Supabase devolvió un usuario no válido.");
   await checkAllowed(raw.access_token);rememberOwner(uid);saveSession(raw);allowed=true;el("authPassword").value="";await loadApp()
  }catch(e){session=null;allowed=false;localStorage.removeItem(SESSION_KEY);show(e.message||"No se pudo entrar.",true)}
  finally{booting=false;el("authSubmit").disabled=false}
 }
 async function signOut(){
  if(!confirm("¿Cerrar sesión? Tus datos locales se conservan en este dispositivo. Asegúrate de haber sincronizado o creado una copia."))return;
  try{if(session&&navigator.onLine)await request("/auth/v1/logout?scope=local",{method:"POST"},session.access_token)}catch{}
  session=null;allowed=false;localStorage.removeItem(SESSION_KEY);location.reload()
 }
 async function init(){
  locked(configured?"":"Falta configurar la URL y la clave pública de Supabase.");
  el("authForm").addEventListener("submit",e=>{e.preventDefault();signIn(el("authEmail").value.trim(),el("authPassword").value)});
  document.addEventListener("click",e=>{const b=e.target.closest("button");if(b&&"authSignout" in b.dataset)signOut()});
  window.addEventListener("storage",e=>{if(e.key===SESSION_KEY){if(!e.newValue){session=null;allowed=false;if(loaded)location.reload()}else{const next=getStored();if(next&&session?.user.id===next.user.id)session=next}}});
  if(!configured)return;
  if(session){
   el("authEmail").value=session.user.email||"";show("Abriendo tu agenda…");
   try{
    if(navigator.onLine){await refresh();await checkAllowed(session.access_token);rememberOwner(session.user.id)}
    else if(storedOwner()!==session.user.id)throw Error("Necesitas conexión para verificar el primer acceso.");
    allowed=true;await loadApp()
   }catch(e){session=null;allowed=false;localStorage.removeItem(SESSION_KEY);locked(e.message||"Vuelve a iniciar sesión.")}
  }
  window.addEventListener("online",async()=>{if(!loaded||!session)return;try{await refresh();await checkAllowed(session.access_token)}catch{session=null;allowed=false;localStorage.removeItem(SESSION_KEY);location.reload()}});
 }
 return {init,authorizedFetch,storageKey:name=>"planner:"+rawUrl+":"+(session?.user?.id||"locked")+":"+name,userId:()=>session?.user?.id||"",email:()=>session?.user?.email||"",signOut,configured:()=>configured};
})();
if("serviceWorker" in navigator)navigator.serviceWorker.register("./sw.js").catch(()=>{});
window.PlannerAuth.init();
