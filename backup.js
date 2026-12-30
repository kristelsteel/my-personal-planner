"use strict";
window.PlannerBackup=(()=>{
 // Portable, account-independent backup. Metadata and every attached file are
 // authenticated & encrypted in the browser. No plaintext or key goes to a server.
 const ENCODER=new TextEncoder(),DECODER=new TextDecoder("utf-8",{fatal:true});
 const MAGIC=ENCODER.encode("MYPLANNER-BACKUP-1\n"),SALT_SIZE=16,IV_SIZE=12,TAG_SIZE=16;
 const HEADER_SIZE=MAGIC.length+SALT_SIZE+4,ITERATIONS=600000;
 const MB=1024*1024,MAX_FILE=35*MB,MAX_META=16*MB,MAX_TOTAL=512*MB;
 const MIME={
  pdf:"application/pdf",png:"image/png",jpg:"image/jpeg",jpeg:"image/jpeg",webp:"image/webp",gif:"image/gif",heic:"image/heic",heif:"image/heif",
  doc:"application/msword",docx:"application/vnd.openxmlformats-officedocument.wordprocessingml.document",odt:"application/vnd.oasis.opendocument.text",txt:"text/plain",rtf:"application/rtf",xls:"application/vnd.ms-excel",xlsx:"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",ppt:"application/vnd.ms-powerpoint",pptx:"application/vnd.openxmlformats-officedocument.presentationml.presentation"
 };
 const isObject=x=>!!x&&typeof x==="object"&&!Array.isArray(x);
 const copy=x=>JSON.parse(JSON.stringify(x));
 let busy=false,backupURL="",exportBlob=null,exportName="",pendingImport=null;
 function passwordOkay(p){return typeof p==="string"&&p.length>=12&&p.length<=256}
 function fileMetadata(r){
  if(!isObject(r)||typeof r.month!=="string"||!validDate(r.month+"-01")||typeof r.name!=="string"||!r.name.trim()||r.name.length>180||!Number.isSafeInteger(r.size)||r.size<1||r.size>MAX_FILE||!Number.isFinite(r.updated))throw Error("Hay una rutina con datos no válidos.");
  let ext=r.name.toLowerCase().split(".").pop(),kind=ext==="pdf"||r.type==="application/pdf"?"pdf":/^(png|jpe?g|webp|gif|heic|heif)$/.test(ext)?"image":"document";
  let type=kind==="pdf"?"application/pdf":MIME[ext];
  if(!type||kind!==r.kind||type!==r.type)throw Error("Hay una rutina con un tipo de archivo no compatible.");
  return {month:r.month,name:r.name,type,size:r.size,kind,updated:r.updated}
 }
 async function derive(password,salt){
  if(!globalThis.crypto?.subtle)throw Error("Abre el Planner en una conexión HTTPS para usar la copia cifrada.");
  const material=await crypto.subtle.importKey("raw",ENCODER.encode(password),"PBKDF2",false,["deriveKey"]);
  return crypto.subtle.deriveKey({name:"PBKDF2",salt,iterations:ITERATIONS,hash:"SHA-256"},material,{name:"AES-GCM",length:256},false,["encrypt","decrypt"])
 }
 function aad(part){return ENCODER.encode("my-personal-planner-backup-v1/"+part)}
 async function seal(key,raw,part){
  const iv=crypto.getRandomValues(new Uint8Array(IV_SIZE)),cipher=await crypto.subtle.encrypt({name:"AES-GCM",iv,additionalData:aad(part)},key,raw);
  return new Blob([iv,cipher])
 }
 async function unseal(key,partBlob,part){
  if(partBlob.size<IV_SIZE+TAG_SIZE)throw Error("Copia incompleta.");
  const iv=new Uint8Array(await partBlob.slice(0,IV_SIZE).arrayBuffer()),cipher=await partBlob.slice(IV_SIZE).arrayBuffer();
  try{return await crypto.subtle.decrypt({name:"AES-GCM",iv,additionalData:aad(part)},key,cipher)}catch{throw Error("La contraseña es incorrecta o la copia está dañada. No se ha importado nada.")}
 }
 function cleanManifest(raw){
  if(!isObject(raw)||raw.version!==1||typeof raw.created!=="string"||!Array.isArray(raw.tasks)||!Array.isArray(raw.shopping)||!isObject(raw.gym)||!isObject(raw.health)||!Array.isArray(raw.routines))throw Error("El formato de la copia no es compatible.");
  const ids=new Set(),taskRows=[],shopRows=[];
  for(const t of raw.tasks){if(!isObject(t)||typeof t.id!=="string"||!t.id||ids.has("t:"+t.id)||typeof t.title!=="string"||!t.title.trim())throw Error("Hay tareas no válidas en la copia.");ids.add("t:"+t.id);const row=normalizeTask({...t,category:Object.hasOwn(CATS,t.category)?t.category:"personal"});if(!row.title)throw Error("Hay una tarea sin título.");taskRows.push(row)}
  for(const t of raw.shopping){if(!isObject(t)||typeof t.id!=="string"||!t.id||ids.has("s:"+t.id)||typeof t.title!=="string"||!t.title.trim())throw Error("Hay productos no válidos en la copia.");ids.add("s:"+t.id);shopRows.push(normalizeShop(t))}
  const gym={},health={};
  for(const [d,m] of Object.entries(raw.gym)){if(!validDate(d)||!["yes","no"].includes(m))throw Error("Hay registros de gimnasio no válidos.");gym[d]=m}
  for(const [d,r] of Object.entries(raw.health)){if(!validDate(d))throw Error("Hay fechas de salud no válidas.");const valid=PlannerHealth.validateEntry(r);if(!valid)throw Error("Hay registros de salud no válidos.");health[d]=valid}
  const routines=raw.routines.map(fileMetadata),months=new Set();for(const r of routines){if(months.has(r.month))throw Error("Hay dos rutinas para el mismo mes.");months.add(r.month)}
  return {version:1,created:raw.created,tasks:taskRows,shopping:shopRows,gym,health,routines}
 }
 function count(m){return {tasks:m.tasks.length,shopping:m.shopping.length,gym:Object.keys(m.gym).length,health:Object.keys(m.health).length,routines:m.routines.length}}
 async function buildBackup(password){
  if(!passwordOkay(password))throw Error("Elige una contraseña de al menos 12 caracteres.");
  const files=(await PlannerGym.syncFiles()).sort((a,b)=>a.month.localeCompare(b.month));
  const manifest=cleanManifest({version:1,created:new Date().toISOString(),tasks:copy(tasks),shopping:copy(shopping),gym:PlannerGym.exportMarks(),health:PlannerHealth.exportEntries(),routines:files.map(fileMetadata)});
  const encoded=ENCODER.encode(JSON.stringify(manifest));if(encoded.byteLength>MAX_META)throw Error("Los registros superan el límite de esta copia.");
  const total=HEADER_SIZE+encoded.byteLength+IV_SIZE+TAG_SIZE+files.reduce((n,r)=>n+r.size+IV_SIZE+TAG_SIZE,0);
  if(total>MAX_TOTAL)throw Error("La copia supera 512 MB. Guarda las rutinas grandes por separado.");
  for(const r of files)if(!(r.blob instanceof Blob)||r.blob.size!==r.size)throw Error("No se pudo leer una rutina. Vuelve a abrir la agenda e inténtalo otra vez.");
  const salt=crypto.getRandomValues(new Uint8Array(SALT_SIZE)),key=await derive(password,salt),sealedMeta=await seal(key,encoded,"manifest");
  const header=new Uint8Array(HEADER_SIZE);header.set(MAGIC);header.set(salt,MAGIC.length);new DataView(header.buffer).setUint32(MAGIC.length+SALT_SIZE,sealedMeta.size);
  const parts=[header,sealedMeta];for(let i=0;i<files.length;i++)parts.push(await seal(key,await files[i].blob.arrayBuffer(),"routine/"+i));
  return {blob:new Blob(parts,{type:"application/octet-stream"}),summary:count(manifest)}
 }
 async function readBackup(file,password){
  if(!(file instanceof Blob)||file.size<HEADER_SIZE+IV_SIZE+TAG_SIZE||file.size>MAX_TOTAL)throw Error("El archivo no parece una copia válida (máximo 512 MB).");
  if(!passwordOkay(password))throw Error("Introduce la contraseña de la copia.");
  const header=new Uint8Array(await file.slice(0,HEADER_SIZE).arrayBuffer());
  if(!MAGIC.every((n,i)=>header[i]===n))throw Error("Selecciona un archivo .plannerbak del Planner.");
  const length=new DataView(header.buffer).getUint32(MAGIC.length+SALT_SIZE),salt=header.slice(MAGIC.length,MAGIC.length+SALT_SIZE);
  if(length<IV_SIZE+TAG_SIZE||length>MAX_META+IV_SIZE+TAG_SIZE||HEADER_SIZE+length>file.size)throw Error("La copia está incompleta o dañada.");
  const key=await derive(password,salt);
  let manifest;try{manifest=cleanManifest(JSON.parse(DECODER.decode(await unseal(key,file.slice(HEADER_SIZE,HEADER_SIZE+length),"manifest"))))}catch(e){if(e instanceof SyntaxError)throw Error("No se pudieron leer los datos de la copia.");throw e}
  let offset=HEADER_SIZE+length;const total=offset+manifest.routines.reduce((n,r)=>n+r.size+IV_SIZE+TAG_SIZE,0);
  if(total!==file.size)throw Error("El tamaño de la copia no coincide. No se ha importado nada.");
  const files=new Map();for(let i=0;i<manifest.routines.length;i++){const r=manifest.routines[i],end=offset+IV_SIZE+TAG_SIZE+r.size;const raw=await unseal(key,file.slice(offset,end),"routine/"+i);if(raw.byteLength!==r.size)throw Error("Una rutina está dañada.");files.set(r.month,{...r,blob:new Blob([raw],{type:r.type})});offset=end}
  return {manifest,files,summary:count(manifest)}
 }
 // Merge into the target; a backup never silently overwrites or deletes its current data.
 async function restoreBackup(data){
  const old={tasks:tasks,shopping:shopping,gym:PlannerGym.exportMarks(),health:PlannerHealth.exportEntries()};
  const previousFiles=new Map((await PlannerGym.syncFiles()).map(r=>[r.month,r]));
  const m=data.manifest,tMap=new Map(tasks.map(t=>[t.id,t])),sMap=new Map(shopping.map(t=>[t.id,t])),g={...old.gym},h={...old.health},allFiles=new Map(previousFiles);
  const added={tasks:0,shopping:0,gym:0,health:0,routines:0},kept={tasks:0,shopping:0,gym:0,health:0,routines:0};
  for(const t of m.tasks){if(!tMap.has(t.id)){tMap.set(t.id,t);added.tasks++}else kept.tasks++}
  for(const t of m.shopping){if(!sMap.has(t.id)){sMap.set(t.id,t);added.shopping++}else kept.shopping++}
  for(const [d,v] of Object.entries(m.gym)){if(!Object.hasOwn(g,d)){g[d]=v;added.gym++}else kept.gym++}
  for(const [d,v] of Object.entries(m.health)){if(!Object.hasOwn(h,d)){h[d]=v;added.health++}else kept.health++}
  for(const [month,r] of data.files){if(!allFiles.has(month)){allFiles.set(month,r);added.routines++}else kept.routines++}
  try{
   tasks=Array.from(tMap.values());shopping=Array.from(sMap.values());
   if(!save()||!saveShop()||!PlannerGym.replaceMarks(g)||!PlannerHealth.replaceEntries(h))throw Error("No hay espacio suficiente para restaurar los registros.");
   if(added.routines)await PlannerGym.applySyncFiles(allFiles);
  }catch(e){
   tasks=old.tasks;shopping=old.shopping;const rolledBack=[save(),saveShop(),PlannerGym.replaceMarks(old.gym),PlannerHealth.replaceEntries(old.health)].every(Boolean);
   if(!rolledBack)throw Error("No se pudo terminar la restauración. Conserva la copia original y libera espacio antes de reintentar.");
   throw Error("No se pudo restaurar la copia. Los registros anteriores se han conservado; libera espacio y vuelve a intentarlo.")
  }
  return {added,kept}
 }
 function panel(){return '<section class="sync-panel backup-panel"><div class="sync-head"><span class="section-icon backup-icon">'+icon("lock")+'</span><div><h2>Copia integral y traslado</h2><p>Guarda toda tu agenda en un archivo cifrado</p></div></div><p class="sync-text">Incluye tareas, compra, asistencia al gimnasio, diario de salud y todos los archivos de rutinas. Puedes restaurarla en otro dispositivo o en una agenda nueva.</p><div class="sync-actions"><button class="primary" data-backup-export>'+icon("download")+' Crear copia cifrada</button><button class="secondary" data-backup-import>'+icon("upload")+' Restaurar copia</button></div><p class="sync-small">'+icon("lock")+' Sin credenciales de Google ni códigos de vinculación. La contraseña no se guarda.</p></section>'}
 function modal(title,body){$("backupDialogTitle").textContent=title;$("backupDialogBody").innerHTML=body;if(!$("backupDialog").open)$("backupDialog").showModal()}
 const stateLine='<p id="backupStatus" class="backup-status" role="status" aria-live="polite"></p>';
 function setStatus(s,error=false){const el=$("backupStatus");if(el){el.textContent=s;el.classList.toggle("backup-error",error)}}
 function setBusy(v){busy=v;const el=$("backupDialog");if(el)el.querySelectorAll("button,input").forEach(x=>x.disabled=v)}
 function summaryHtml(s){return '<ul class="backup-counts"><li><strong>'+s.tasks+'</strong> tareas</li><li><strong>'+s.shopping+'</strong> productos</li><li><strong>'+s.gym+'</strong> días de gimnasio</li><li><strong>'+s.health+'</strong> registros de salud</li><li><strong>'+s.routines+'</strong> rutinas adjuntas</li></ul>'}
 function clearExport(){if(backupURL)URL.revokeObjectURL(backupURL);backupURL="";exportBlob=null;exportName="";pendingImport=null}
 function openExport(){
  if(busy)return;clearExport();
  modal("Crear copia cifrada",'<p class="muted">La copia se prepara en este dispositivo. Elige una contraseña única (al menos 12 caracteres) y guárdala en un lugar seguro: sin ella no podrás abrir el archivo.</p><form id="backupExportForm"><div class="field"><label for="backupPassword">Contraseña de la copia</label><input id="backupPassword" type="password" minlength="12" maxlength="256" autocomplete="new-password" required></div><div class="field"><label for="backupConfirm">Repite la contraseña</label><input id="backupConfirm" type="password" minlength="12" maxlength="256" autocomplete="new-password" required></div><label class="backup-option"><input id="backupLocalOnly" type="checkbox"> Crear la copia solo con los datos de este dispositivo (sin sincronizar antes)</label>'+stateLine+'<button class="primary full" type="submit">Preparar copia privada</button></form>')
 }
 function openImport(){
  if(busy)return;clearExport();
  modal("Restaurar copia cifrada",'<p class="muted">Selecciona tu archivo .plannerbak e introduce la contraseña que elegiste al crearlo. Los registros existentes se conservan; no se borrará nada.</p><form id="backupImportForm"><div class="field"><label for="backupFile">Archivo de la copia</label><input id="backupFile" type="file" accept=".plannerbak,application/octet-stream" required></div><div class="field"><label for="backupImportPassword">Contraseña de la copia</label><input id="backupImportPassword" type="password" maxlength="256" autocomplete="off" required></div>'+stateLine+'<button class="primary full" type="submit">Comprobar archivo</button></form>')
 }
 async function exportFromForm(){
  if(busy)return;const password=$("backupPassword").value,confirmPassword=$("backupConfirm").value,localOnly=$("backupLocalOnly").checked;
  if(password!==confirmPassword){setStatus("Las contraseñas no coinciden.",true);return}if(!passwordOkay(password)){setStatus("Usa al menos 12 caracteres.",true);return}
  setStatus("Reuniendo datos y cifrando archivos…");setBusy(true);
  try{const result=await PlannerSync.withBackupLock(()=>buildBackup(password),{syncFirst:!localOnly});exportBlob=result.blob;exportName="my-planner-"+today()+".plannerbak";backupURL=URL.createObjectURL(exportBlob);
   modal("Copia privada preparada",'<p class="muted">Esta copia contiene:</p>'+summaryHtml(result.summary)+'<p class="form-note">Guárdala en Archivos de tu iPhone o en una carpeta segura. No compartas la contraseña junto al archivo.</p><button class="primary full" data-backup-save>'+icon("download")+' Guardar en Archivos / compartir</button><a id="backupDownload" class="secondary backup-download" href="'+esc(backupURL)+'" download="'+esc(exportName)+'">Descargar archivo</a>'+stateLine+'<p class="form-note">Comprueba que el archivo se haya guardado antes de cerrar.</p>')
  }catch(e){setStatus(e.message||"No se pudo crear la copia.",true)}finally{setBusy(false)}
 }
 async function prepareImport(){
  if(busy)return;const file=$("backupFile").files?.[0],password=$("backupImportPassword").value;if(!file){setStatus("Selecciona el archivo de la copia.",true);return}
  setStatus("Descifrando y verificando la copia…");setBusy(true);
  try{pendingImport=await readBackup(file,password);modal("Copia verificada",'<p class="muted">Se han comprobado el archivo y sus rutinas. Al restaurar se añadirán estos datos, conservando los que ya existan:</p>'+summaryHtml(pendingImport.summary)+stateLine+'<button class="primary full" data-backup-restore>Restaurar en esta agenda</button>')}
  catch(e){pendingImport=null;setStatus(e.message||"No se pudo abrir la copia.",true)}finally{setBusy(false)}
 }
 async function applyImport(){
  if(busy||!pendingImport)return;setStatus("Guardando tus registros y rutinas…");setBusy(true);
  try{const result=await PlannerSync.withBackupLock(()=>restoreBackup(pendingImport),{syncFirst:true});const existing=Object.values(result.kept).reduce((a,b)=>a+b,0);pendingImport=null;render();modal("Copia restaurada",'<p class="muted">Se han añadido a esta agenda:</p>'+summaryHtml(result.added)+(existing?'<p class="form-note">'+existing+' registros ya existentes se han conservado sin sobrescribirlos.</p>':'')+'<p class="form-note">Si estás trasladando el Planner, conéctalo a Google Calendar y crea una nueva sincronización privada desde Ajustes.</p><button class="primary full close" type="button">Entendido</button>');toast("Copia restaurada")}
  catch(e){setStatus(e.message||"No se pudo restaurar la copia.",true)}finally{setBusy(false)}
 }
 async function shareBackup(){
  if(!exportBlob)return;const file=new File([exportBlob],exportName,{type:"application/octet-stream"});
  if(navigator.share&&(!navigator.canShare||navigator.canShare({files:[file]}))){try{await navigator.share({files:[file],title:"Copia privada del Planner"});setStatus("Comprueba dónde has guardado el archivo.");return}catch(e){if(e.name==="AbortError")return}}
  $("backupDownload")?.click()
 }
 function init(){
  document.addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;const d=b.dataset;
   if("backupExport" in d)openExport();if("backupImport" in d)openImport();if("backupSave" in d)shareBackup();if("backupRestore" in d)applyImport()
  });
  document.addEventListener("submit",e=>{if(e.target.id==="backupExportForm"){e.preventDefault();exportFromForm()}if(e.target.id==="backupImportForm"){e.preventDefault();prepareImport()}});
  $("backupDialog").addEventListener("cancel",e=>{if(busy)e.preventDefault()});
  $("backupDialog").addEventListener("close",()=>{clearExport();$("backupDialogBody").replaceChildren()})
 }
 return {init,panel,buildBackup,readBackup,restoreBackup};
})();
