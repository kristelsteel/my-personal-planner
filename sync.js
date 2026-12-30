"use strict";
window.PlannerSync=(()=>{
 const CODE_KEY=(window.PlannerAuth?.storageKey?.("personal-planner-sync-code-v1")||"personal-planner-sync-code-v1"),BASE_KEY=(window.PlannerAuth?.storageKey?.("personal-planner-sync-baseline-v1")||"personal-planner-sync-baseline-v1");
 let pairing=false,code="",base=null,ctx=null,running=false,ready=false,timer=null,last=0,status="idle",message="",joinMode=false,queued=false,epoch=0,backupLock=false;
 const encoder=new TextEncoder(),decoder=new TextDecoder(),sleep=ms=>new Promise(r=>setTimeout(r,ms));
 const HEX=/^[0-9a-f]{64}$/;
 const hex=b=>Array.from(new Uint8Array(b),n=>n.toString(16).padStart(2,"0")).join("");
 const bytes=s=>Uint8Array.from(s.match(/../g)||[],x=>parseInt(x,16));
 const sha=async data=>hex(await crypto.subtle.digest("SHA-256",typeof data==="string"?encoder.encode(data):data));
 const canon=x=>JSON.stringify(x===undefined?null:x);
 const same=(a,b)=>canon(a)===canon(b);
 const sorted=m=>Object.fromEntries(Object.keys(m).sort().map(k=>[k,m[k]]));
 const mapEqual=(a,b)=>same(sorted(a),sorted(b));
 function normalizeCode(v){return String(v||"").trim().toLowerCase().replace(/^mp1[- ]*/,"").replace(/[\s-]/g,"")}
 function makeCode(){return hex(crypto.getRandomValues(new Uint8Array(32)))}
 function displayCode(v){return "MP1-"+v.match(/.{1,8}/g).join("-").toUpperCase()}
 async function context(secret){const raw=bytes(secret),proof=await sha(new Uint8Array([...raw,...encoder.encode("planner/auth/v1")])),id=await sha(proof),keyMaterial=await crypto.subtle.importKey("raw",raw,"HKDF",false,["deriveKey"]),key=await crypto.subtle.deriveKey({name:"HKDF",hash:"SHA-256",salt:encoder.encode("my-personal-planner-sync-v1"),info:encoder.encode("private-vault")},keyMaterial,{name:"AES-GCM",length:256},false,["encrypt","decrypt"]);return {id,proof,key}}
 async function enc(c,b,kind){const iv=crypto.getRandomValues(new Uint8Array(12)),cipher=await crypto.subtle.encrypt({name:"AES-GCM",iv,additionalData:encoder.encode(c.id+":"+kind)},c.key,b);const result=new Uint8Array(12+cipher.byteLength);result.set(iv);result.set(new Uint8Array(cipher),12);return result}
 async function dec(c,b,kind){const arr=new Uint8Array(b);if(arr.length<29)throw Error("La copia cifrada no es válida.");return crypto.subtle.decrypt({name:"AES-GCM",iv:arr.slice(0,12),additionalData:encoder.encode(c.id+":"+kind)},c.key,arr.slice(12))}
 function setStatus(s,m=""){status=s;message=m;const el=$("syncStatus");if(el)el.textContent=statusText();const err=$("syncError");if(err){err.textContent=message;err.hidden=!message}const button=$("syncNow");if(button)button.disabled=running}
 function statusText(){return !code?"Sin vincular":status==="syncing"?"Sincronizando…":status==="error"?"No se ha podido sincronizar":last?"Última sincronización: "+fmt(new Date(last),{hour:"2-digit",minute:"2-digit",day:"numeric",month:"short"}):"Pendiente de sincronizar"}
 async function request(c,part,opts={}){return PlannerTransport.request(c,part,opts)}
 function responseError(r){return Error(r.status===401?"Inicia sesión en tu Planner para sincronizar.":r.status===403?"No se ha podido autenticar el código.":r.status===413?"La copia es demasiado grande.":r.status===503?"El almacenamiento en la nube no está disponible todavía.":"No se pudo acceder a la nube (HTTP "+r.status+").")}
 async function readCloud(c){const r=await request(c,"state");if(r.status===404)return {records:{},etag:null,exists:false};if(!r.ok)throw responseError(r);let data;try{data=JSON.parse(decoder.decode(await dec(c,await r.arrayBuffer(),"state")))}catch{throw Error("No se ha podido descifrar la copia. Comprueba el código de vinculación.")}if(data.version!==1||!data.records||typeof data.records!=="object"||Array.isArray(data.records))throw Error("La copia tiene un formato incompatible.");return {records:data.records,etag:r.headers.get("etag"),exists:true}}
 function localData(){
  const records={};
  for(const t of tasks)records["task:"+t.id]=t;
  for(const t of shopping)records["shop:"+t.id]=t;
  for(const [d,m] of Object.entries(PlannerGym.exportMarks()))records["gym:"+d]=m;
  for(const [d,r] of Object.entries(PlannerHealth.exportEntries()))records["health:"+d]=r;return JSON.parse(JSON.stringify(sorted(records)))}
 async function snapshot(){
  const records=localData(),localFiles=new Map();
  for(const r of await PlannerGym.syncFiles()){
   if(!(r.blob instanceof Blob))continue;
   const meta={month:r.month,name:r.name,type:r.type,size:r.size,kind:r.kind,updated:r.updated};
   // A per-file random identifier is not available on older attachments; use a stable digest of metadata and file bytes.
   const cacheKey=JSON.stringify(meta);let id=fileHashes.get(cacheKey);
   if(!id){id=await sha(new Uint8Array(await r.blob.arrayBuffer()));fileHashes.set(cacheKey,id)}
   records["file:"+r.month]={...meta,id};localFiles.set(r.month,{...r,id});
  }
  return {records:JSON.parse(JSON.stringify(sorted(records))),localFiles};
 }
 const fileHashes=new Map();
 function merge(remote,local,baseline){
  const next={...remote};
  for(const k of Object.keys({...local,...(baseline||{})})){
   const current=local[k],previous=baseline?.[k];
   if(baseline===null){if(current!==undefined&&next[k]===undefined)next[k]=current;continue}
   if(!same(current,previous)){if(current===undefined)delete next[k];else next[k]=current}
  }
  return sorted(next)
 }
 async function uploadFile(c,record,local){if(!local||local.id!==record.id)throw Error("No se localizó una rutina para sincronizar.");const part="file/"+record.id;const head=await request(c,part,{method:"HEAD"});if(head.ok)return;if(head.status!==404)throw responseError(head);const ciphertext=await enc(c,await local.blob.arrayBuffer(),part);const r=await request(c,part,{method:"PUT",headers:{"If-None-Match":"*"},body:ciphertext});if(!r.ok&&r.status!==412)throw responseError(r)}
 async function filesFor(c,records,localFiles){const desired=new Map();for(const [k,r] of Object.entries(records)){if(!k.startsWith("file:"))continue;if(!r||!HEX.test(r.id)||!/^\d{4}-\d{2}$/.test(r.month)||k!=="file:"+r.month||r.size>35*1024*1024)throw Error("La rutina guardada no es válida.");const local=localFiles.get(r.month);if(local&&local.id===r.id){desired.set(r.month,{month:r.month,name:r.name,type:r.type,kind:r.kind,size:r.size,updated:r.updated,blob:local.blob});continue}const part="file/"+r.id,res=await request(c,part);if(!res.ok)throw responseError(res);const raw=await dec(c,await res.arrayBuffer(),part);if(raw.byteLength!==r.size||await sha(raw)!==r.id)throw Error("No se pudo verificar el archivo de la rutina.");desired.set(r.month,{month:r.month,name:r.name,type:r.type,kind:r.kind,size:r.size,updated:r.updated,blob:new Blob([raw],{type:r.type})})}return desired}
 function applyRecords(records){
  const t=[],s=[],g={},h={};for(const [k,v] of Object.entries(records)){
   if(k.startsWith("task:")&&v&&typeof v==="object"){const normalized=normalizeTask(v);if(normalized.title&&k==="task:"+normalized.id)t.push(normalized)}
   else if(k.startsWith("shop:")&&v&&typeof v==="object"){const normalized=normalizeShop(v);if(normalized.title&&k==="shop:"+normalized.id)s.push(normalized)}
   else if(k.startsWith("gym:")&&validDate(k.slice(4))&&["yes","no"].includes(v))g[k.slice(4)]=v;
   else if(k.startsWith("health:")&&validDate(k.slice(7)))h[k.slice(7)]=v;
  }
  const oldTasks=tasks,oldShop=shopping;tasks=t;shopping=s;
  if(!save()){tasks=oldTasks;throw Error("No hay espacio para guardar las tareas en este dispositivo.")}
  if(!saveShop()){shopping=oldShop;throw Error("No hay espacio para guardar la compra.")}
  if(!PlannerGym.replaceMarks(g)||!PlannerHealth.replaceEntries(h))throw Error("No se pudo guardar el registro en este dispositivo.");
 }
 async function run(force=false,forBackup=false){
  if((backupLock&&!forBackup)||!code||!ready||!navigator.onLine)return;if(running){queued=true;return}
  if(!force&&Date.now()-last<12000)return;running=true;queued=false;const currentEpoch=epoch;setStatus("syncing");try{
   const c=ctx||(ctx=await context(code));let attempts=0;
   while(attempts++<4){
    const local=await snapshot(),cloud=await readCloud(c);
    if(!cloud.exists&&base!==null)throw Error("La copia en la nube no está disponible. Conserva tus datos locales.");
    const merged=merge(cloud.records,local.records,base);
    if(!cloud.exists||!mapEqual(merged,cloud.records)){
     for(const [k,r] of Object.entries(merged))if(k.startsWith("file:")&&!same(r,cloud.records[k]))await uploadFile(c,r,local.localFiles.get(r.month));
     const ciphertext=await enc(c,encoder.encode(JSON.stringify({version:1,records:merged})),"state");
     const res=await request(c,"state",{method:"PUT",headers:cloud.exists?{"If-Match":cloud.etag}:{"If-None-Match":"*"},body:ciphertext});
     if(res.status===412){await sleep(250*attempts);continue}
     if(!res.ok)throw responseError(res);
    }
    const filesChanged=!mapEqual(Object.fromEntries(Object.entries(local.records).filter(([k])=>k.startsWith("file:"))),Object.fromEntries(Object.entries(merged).filter(([k])=>k.startsWith("file:"))));
    const desired=filesChanged?await filesFor(c,merged,local.localFiles):null;
    const fresh=await snapshot();
    if(epoch!==currentEpoch||!code)return;
    if(!mapEqual(fresh.records,local.records)){queued=true;continue}
    if(desired)await PlannerGym.applySyncFiles(desired);
    const nonFiles=m=>Object.fromEntries(Object.entries(m).filter(([k])=>!k.startsWith("file:")));const live=localData(),original=nonFiles(local.records);let effective=merged;if(!mapEqual(live,original)){effective=merge(merged,live,original);queued=true}if(!mapEqual(live,nonFiles(effective)))applyRecords(effective);
    const applied=await snapshot();base=merged;
    // Keep an exact baseline of the saved records, not a local editing event during a network operation.
    localStorage.setItem(BASE_KEY,JSON.stringify(base));
    if(!mapEqual(applied.records,merged))queued=true;
    last=Date.now();setStatus("ok");if(!mapEqual(local.records,merged)&&!document.querySelector("dialog[open]"))render();return;
   }
   throw Error("Hay cambios simultáneos. Volveremos a intentarlo sin borrar tus datos.");
  }catch(e){if(epoch===currentEpoch)setStatus("error",e.message||"No se pudo sincronizar.")}finally{running=false;if(epoch===currentEpoch){setStatus(status,message);if(queued){queued=false;clearTimeout(timer);timer=setTimeout(()=>run(true),1200)}}}
 }
 function queue(){if(backupLock||!ready||!code||running)return;clearTimeout(timer);timer=setTimeout(()=>run(false),700)}
 function panel(){return '<section class="sync-panel"><div class="sync-head"><span class="section-icon sync-icon">'+icon("cloud")+'</span><div><h2>Sincronización privada</h2><p id="syncStatus">'+encode(statusText())+'</p></div></div><p class="sync-text">Tareas, compra, gimnasio, rutinas y diario de salud. Entra con tu cuenta privada del Planner y vincula tus dispositivos usando el mismo código cifrado. No depende de ChatGPT.</p><p id="syncError" class="sync-error" '+(!message?'hidden':'')+'>'+encode(message)+'</p>'+(code?'<div class="sync-actions"><button class="primary" id="syncNow" '+(running?'disabled':'')+'>'+icon("refresh")+' Sincronizar ahora</button><button class="secondary" data-sync-show>Ver código</button><button class="text-btn" data-sync-unlink>Desvincular</button></div>':'<div class="sync-actions"><button class="primary" data-sync-create>Crear agenda sincronizada</button><button class="secondary" data-sync-join>Vincular con código</button></div>')+'<p class="sync-small">'+icon("lock")+' Cifrado en el dispositivo. Guarda el código en un sitio seguro: sin él no se puede recuperar la copia.</p></section>'}
 const encode=s=>esc(s);
 function modal(title,body){$("syncDialogTitle").textContent=title;$("syncDialogBody").innerHTML=body;if(!$("syncDialog").open)$("syncDialog").showModal()}
 function showCode(){if(!code)return;modal("Tu código privado",'<p class="muted">En tu otro dispositivo, abre esta agenda, ve a Ajustes y pulsa Vincular con código. No compartas este código con otras personas: da acceso a toda tu agenda, incluido el diario de salud.</p><div class="sync-code">'+encode(displayCode(code))+'</div><button class="primary full" data-sync-copy>Copiar código</button><p class="form-note">Guárdalo también en un lugar seguro. Si pierdes todos los dispositivos y el código, no será posible recuperar la copia.</p>')}
 function joinDialog(){modal("Vincular otro dispositivo",'<p class="muted">Pega el código de la agenda sincronizada del otro dispositivo. Los datos locales únicos se añadirán; si un registro ya existe, se conservará la copia compartida.</p><form id="syncJoinForm"><div class="field"><label for="syncCodeInput">Código privado</label><textarea id="syncCodeInput" rows="3" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="MP1-…"></textarea></div><p id="syncJoinError" class="sync-error"></p><button class="primary full" type="submit">Vincular y sincronizar</button></form>')}
 async function create(){if(code||running||pairing)return;pairing=true;status="syncing";const secret=makeCode();try{const c=await context(secret),cloud=await readCloud(c);if(cloud.exists)throw Error("Vuelve a generar el código.");code=secret;ctx=c;base=null;localStorage.setItem(CODE_KEY,code);localStorage.removeItem(BASE_KEY);epoch++;render();await run(true);if(status==="ok"){showCode();toast("Agenda sincronizada")}else toast("No se ha completado la primera sincronización. Prueba de nuevo.")}catch(e){setStatus("error",e.message)}finally{pairing=false}}
 async function join(input){const secret=normalizeCode(input);const error=$("syncJoinError");if(!HEX.test(secret)){error.textContent="El código no tiene el formato correcto.";return}const button=$("syncJoinForm").querySelector("button");button.disabled=true;error.textContent="Comprobando código…";try{const c=await context(secret),cloud=await readCloud(c);if(!cloud.exists)throw Error("No existe una agenda sincronizada con ese código. Comprueba que se haya creado en el primer dispositivo.");localStorage.setItem(CODE_KEY,secret);localStorage.removeItem(BASE_KEY);code=secret;ctx=c;base=null;epoch++;$("syncDialog").close();render();await run(true);if(status==="ok")toast("Dispositivo vinculado")}catch(e){error.textContent=e.message;button.disabled=false}}
 function unlink(){if(running){toast("Espera a que termine la sincronización.");return}if(!confirm("¿Desvincular este dispositivo? Mantendrás tus datos locales y la copia cifrada seguirá disponible con el código."))return;epoch++;code="";ctx=null;base=null;last=0;message="";status="idle";localStorage.removeItem(CODE_KEY);localStorage.removeItem(BASE_KEY);render();toast("Dispositivo desvinculado")}
 function init(){try{const c=localStorage.getItem(CODE_KEY);if(HEX.test(c||"")){code=c;const stored=localStorage.getItem(BASE_KEY);base=stored?JSON.parse(stored):null}}catch{}ready=true;document.addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;const d=b.dataset;if("syncCreate" in d)create();if("syncJoin" in d)joinDialog();if("syncShow" in d)showCode();if("syncUnlink" in d)unlink();if(b.id==="syncNow")run(true);if("syncCopy" in d){navigator.clipboard?navigator.clipboard.writeText(displayCode(code)).then(()=>toast("Código copiado")).catch(()=>toast("Selecciona y copia el código.")):toast("Selecciona y copia el código.")}});document.addEventListener("submit",e=>{if(e.target.id==="syncJoinForm"){e.preventDefault();join($("syncCodeInput").value)}});window.addEventListener("online",()=>run(true));window.addEventListener("focus",()=>run(true));document.addEventListener("visibilitychange",()=>{if(!document.hidden)run(true)});setInterval(()=>{if(!document.hidden)run(false)},20000);if(code)run(true)}
 // Hold cloud writes while a portable backup is gathered or restored.
 async function withBackupLock(action,{syncFirst=false}={}){
  if(backupLock||pairing)throw Error("Espera a que termine la operación en curso.");
  backupLock=true;clearTimeout(timer);
  try{
   const waitUntil=Date.now()+45000;
   while(running){if(Date.now()>waitUntil)throw Error("La sincronización aún no ha terminado. Inténtalo otra vez.");await sleep(150)}
   if(syncFirst&&code){
    if(!navigator.onLine)throw Error("No hay conexión. Conéctate a internet para reunir todos los datos sincronizados.");
    await run(true,true);
    if(status!=="ok")throw Error("No se pudo completar la sincronización antes de crear la copia. "+(message||"Inténtalo de nuevo."));
   }
   return await action()
  }finally{backupLock=false;queue()}
 }
 return {init,panel,queue,withBackupLock};
})();
