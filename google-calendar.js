"use strict";
/* Google OAuth token authorization: the access token stays in memory. */
window.PlannerGoogle=(()=>{
 const CLIENT_ID=String(window.PLANNER_CONFIG?.googleClientId||"");
 const OWNED="https://www.googleapis.com/auth/calendar.events.owned";
 const READ="https://www.googleapis.com/auth/calendar.events.readonly";
 const LIST="https://www.googleapis.com/auth/calendar.calendarlist.readonly";
 const SCOPE=[OWNED,READ,LIST].join(" ");
 const BASE="https://www.googleapis.com/calendar/v3";
 const CAL_PREF=(window.PlannerAuth?.storageKey?.("personal-planner-google-visible-calendars-v2")||"personal-planner-google-visible-calendars-v2"),CAL_ACCOUNT=(window.PlannerAuth?.storageKey?.("personal-planner-google-account-v2")||"personal-planner-google-account-v2");
 const LEGACY_CONSENT=(window.PlannerAuth?.storageKey?.("personal-planner-google-consent-v1")||"personal-planner-google-consent-v1");
 const CACHE_KEY=(window.PlannerAuth?.storageKey?.("personal-planner-google-events-v1")||"personal-planner-google-events-v1"), CONSENT_KEY=(window.PlannerAuth?.storageKey?.("personal-planner-google-consent-v2")||"personal-planner-google-consent-v2"),TODAY_CACHE_KEY=(window.PlannerAuth?.storageKey?.("personal-planner-google-today-v1")||"personal-planner-google-today-v1");
 let token="", expires=0, tokenClient=null, connecting=false, loading=false, saving=false, queuedRefresh=false, error="", cache=null, todayCache=null, lastAttempt=0, requestedKey="", generation=0, gisState="idle", draft=null, grants={owned:false,read:false,list:false}, calendars=[], account="", calendarPrefs={}, listLoaded=0, warning="", loadedCount=0;
 const validRange=(c)=>c&&typeof c.from==="string"&&typeof c.to==="string"&&Number.isFinite(c.updated)&&Array.isArray(c.events);
 try{const c=JSON.parse(localStorage.getItem(CACHE_KEY)||"null");if(validRange(c))cache=c;const t=JSON.parse(localStorage.getItem(TODAY_CACHE_KEY)||"null");if(validRange(t))todayCache=t;account=localStorage.getItem(CAL_ACCOUNT)||"";calendarPrefs=JSON.parse(localStorage.getItem(CAL_PREF)||"{}")||{}}catch{}
 const connected=()=>!!token&&Date.now()<expires-15000;
 function refreshUI(){if(["today","calendar","settings"].includes(view))render();if($("googleDialog")?.open)updateDialogConnection()}
 function loadGIS(){if(window.google?.accounts?.oauth2){gisState="ready";return}if(gisState==="loading")return;gisState="loading";const s=document.createElement("script");s.src="https://accounts.google.com/gsi/client";s.async=true;s.defer=true;s.onload=()=>{gisState=window.google?.accounts?.oauth2?"ready":"error"};s.onerror=()=>{gisState="error";s.remove()};document.head.appendChild(s)}
 function showError(msg){error=msg;refreshUI();toast(msg)}
 function hasConsent(){try{return localStorage.getItem(CONSENT_KEY)==="yes"||localStorage.getItem(LEGACY_CONSENT)==="yes"}catch{return false}}
 function fullConsent(){try{return localStorage.getItem(CONSENT_KEY)==="yes"}catch{return false}}
 function grant(r,scope){if(typeof google.accounts.oauth2.hasGrantedAllScopes==="function")return google.accounts.oauth2.hasGrantedAllScopes(r,scope);return String(r.scope||"").split(/\s+/).includes(scope)}
 const canWrite=()=>connected()&&grants.owned;
 function connect(force=false,chooseAccount=false){
  if(!CLIENT_ID.endsWith(".apps.googleusercontent.com")){showError("Falta configurar el identificador público de Google Calendar. Configúralo en config.js.");return}
  if(connecting||(!force&&connected()))return;
  if(!window.google?.accounts?.oauth2){loadGIS();showError(gisState==="error"?"No se ha podido cargar el acceso de Google. Comprueba tu conexión.":"Google se está cargando. Pulsa Conectar de nuevo en unos segundos.");return}
  connecting=true;error="";refreshUI();
  try{
   tokenClient=google.accounts.oauth2.initTokenClient({
    client_id:CLIENT_ID,scope:SCOPE,include_granted_scopes:false,...(!chooseAccount?{login_hint:account||window.PlannerAuth?.email()||undefined}:{}),
    callback:r=>{
     connecting=false;
     if(r.error||!r.access_token){showError(r.error==="access_denied"?"No se concedió acceso a Google Calendar.":"Google no pudo completar la conexión. Comprueba la configuración del cliente.");return}
     const next={owned:grant(r,OWNED),read:grant(r,READ),list:grant(r,LIST)};
     if(!next.owned&&!next.read){showError("Falta el permiso para leer eventos de Google Calendar.");return}
     grants=next;token=r.access_token;expires=Date.now()+Number(r.expires_in||3600)*1000;generation++;loading=false;queuedRefresh=false;listLoaded=0;calendars=[];loadedCount=0;error="";warning="";
     try{if(next.owned&&next.read&&next.list)localStorage.setItem(CONSENT_KEY,"yes");else localStorage.removeItem(CONSENT_KEY)}catch{}
     toast("Google Calendar conectado");refresh(true);
    },
    error_callback:r=>{connecting=false;showError(r?.type==="popup_failed_to_open"?"Google no pudo abrir la ventana. Permite ventanas emergentes y vuelve a intentarlo.":r?.type==="popup_closed"?"Se cerró la ventana de Google. Puedes intentarlo de nuevo.":"No se pudo completar la conexión de Google.")}
   });
   tokenClient.requestAccessToken({prompt:chooseAccount?"select_account consent":(!fullConsent()||force)?"consent":""});
  }catch{connecting=false;showError("No se pudo iniciar la autorización de Google.")}
 }
 function disconnect(){
  if(!confirm("¿Desconectar Google Calendar y borrar las citas que se han guardado en este dispositivo? No se eliminará ningún evento de Google."))return;
  const old=token;token="";expires=0;generation++;connecting=false;loading=false;cache=null;todayCache=null;calendars=[];account="";listLoaded=0;loadedCount=0;warning="";grants={owned:false,read:false,list:false};error="";lastAttempt=0;requestedKey="";
  try{localStorage.removeItem(CACHE_KEY);localStorage.removeItem(TODAY_CACHE_KEY);localStorage.removeItem(CONSENT_KEY);localStorage.removeItem(LEGACY_CONSENT);localStorage.removeItem(CAL_ACCOUNT)}catch{}
  if(old&&window.google?.accounts?.oauth2?.revoke)try{google.accounts.oauth2.revoke(old,()=>{})}catch{}
  refreshUI();toast("Google Calendar desconectado en este dispositivo");
 }
 function expired(){token="";expires=0;generation++;loading=false;error="La sesión de Google ha caducado. Conecta de nuevo para actualizar.";refreshUI()}
 function apiError(status){const e=new Error(status===401?"Debes volver a conectar Google.":status===403?"Google no ha permitido esta operación. Comprueba los permisos y que Calendar API esté habilitada.":status===404?"La cita ya no está disponible en Google Calendar.":status===412?"La cita se modificó en Google. Actualiza antes de editar de nuevo.":status===429?"Google ha limitado temporalmente las consultas. Inténtalo más tarde.":"No se pudo consultar Google Calendar.");e.status=status;return e}
 async function api(endpoint="",options={},calendarId="primary",list=false){
  if(!connected()){if(token)expired();throw apiError(401)}
  const authGeneration=generation,controller=new AbortController(),timeout=setTimeout(()=>controller.abort(),15000);
  try{
   const response=await fetch(BASE+(list?"/users/me/calendarList":"/calendars/"+encodeURIComponent(calendarId)+"/events")+endpoint,{...options,signal:controller.signal,headers:{Authorization:"Bearer "+token,Accept:"application/json",...(options.body?{"Content-Type":"application/json"}:{}),...(options.headers||{})}});
   if(authGeneration!==generation)throw new Error("La conexión cambió durante la operación.");
   if(!response.ok){if(response.status===401)expired();throw apiError(response.status)}
   return response.status===204?null:await response.json();
  }finally{clearTimeout(timeout)}
 }
 function safeLink(link){try{const u=new URL(link);return u.protocol==="https:"&&["calendar.google.com","www.google.com"].includes(u.hostname)?u.href:""}catch{return""}}
 function eventStart(e){return e.start?.date|| (e.start?.dateTime&&!isNaN(Date.parse(e.start.dateTime))?dayKey(new Date(e.start.dateTime)):"")}
 function eventEnd(e){if(e.end?.date)return addDays(e.end.date,-1);if(e.end?.dateTime&&!isNaN(Date.parse(e.end.dateTime)))return dayKey(new Date(Date.parse(e.end.dateTime)-1));return eventStart(e)}
 function occurs(e,d){const a=eventStart(e),b=eventEnd(e);return !!a&&a<=d&&(b>=d||a===d)}
 function localTime(dt){if(!dt||isNaN(Date.parse(dt)))return"";const t=new Date(dt);return String(t.getHours()).padStart(2,"0")+":"+String(t.getMinutes()).padStart(2,"0")}
 function displayTime(e,d){if(e.start?.date)return "Todo el día";const start=eventStart(e),end=eventEnd(e);if(start!==end){if(d===start)return "Desde "+localTime(e.start.dateTime);if(d===end)return "Hasta "+localTime(e.end.dateTime);return "En curso"}const a=localTime(e.start?.dateTime),b=localTime(e.end?.dateTime);return a+(b?" – "+b:"")}
 function daySource(d){const options=[cache,todayCache].filter(c=>validRange(c)&&c.from<=d&&c.to>d).sort((a,b)=>b.updated-a.updated);return options[0]||null}
 function itemsFor(d){return (daySource(d)?.events||[]).filter(e=>occurs(e,d)).sort((a,b)=>(a.start.date||a.start.dateTime||"").localeCompare(b.start.date||b.start.dateTime||""))}
 function eventKey(e){return (e.calendarId||"primary")+"|"+e.id}
 function eventCard(e,d,showDate=false){return '<button class="gcal-event" data-gcal-event="'+esc(eventKey(e))+'"><span class="gcal-event-bar"></span><span class="gcal-event-copy"><strong>'+esc(e.summary||"(Sin título)")+'</strong><span>'+esc((showDate?fmt(d)+" · ":"")+displayTime(e,d))+'</span></span><span class="gcal-event-source" title="'+esc(e.calendarName||"Google")+'">'+esc(e.calendarName||"Google")+'</span>'+icon("edit")+'</button>'}
 function bounds(){if(view==="calendar"&&calendarMode==="week"){const {start,end}=weekRange();return {from:start,to:addDays(end,1)}}if(view==="calendar"){const a=new Date(month),offset=(a.getDay()+6)%7;a.setDate(a.getDate()-offset);const from=dayKey(a);const selectedDate=selected;return {from:selectedDate<from?selectedDate:from,to:selectedDate>=addDays(from,42)?addDays(selectedDate,1):addDays(from,42)}}return {from:today(),to:addDays(today(),8)}}
 function covers(b){return validRange(cache)&&cache.from<=b.from&&cache.to>=b.to}
 function statusLine(){if(connecting)return "Autorizando acceso…";if(loading)return "Actualizando citas…";if(error)return error;if(!connected()){const latest=view==="today"?daySource(today()):cache;return (cache||todayCache||hasConsent())?"Sin conexión"+(latest?" · última consulta: "+fmtSync(latest.updated):""):"Sin conectar con Google"}return cache?(warning||!grants.read||!grants.list?"Consulta parcial":"Actualizado")+" · "+fmtSync(cache.updated)+(loadedCount?" · "+loadedCount+(loadedCount===1?" calendario":" calendarios"):""):"Conectado · preparando tus citas"}
 function connectionNotice(){if(connecting||loading)return "";if(!connected())return '<div class="gcal-notice" role="status">'+icon("info")+'<div><strong>Las citas no se están actualizando</strong><p>'+(hasConsent()||cache||todayCache?"Pulsa Reconectar para consultar las citas actuales. Si ves alguna cita aquí, procede de la última consulta.":"Pulsa Conectar para ver las citas de tu calendario de Google.")+'</p></div></div>';if(error)return '<div class="gcal-notice" role="status">'+icon("info")+'<div><strong>Última consulta no completada</strong><p>Pulsa actualizar para comprobar las citas actuales.</p></div></div>';if(!grants.list||!grants.read)return '<div class="gcal-notice" role="status">'+icon("info")+'<div><strong>Solo se puede consultar el calendario principal</strong><p>Autoriza la lectura de tus otros calendarios para ver las citas compartidas.</p><button class="text-btn" data-gcal-action="permissions">Autorizar todos los calendarios</button></div></div>';if(warning)return '<div class="gcal-notice" role="status">'+icon("info")+'<div><strong>Consulta parcial</strong><p>'+esc(warning)+'</p><button class="text-btn" data-gcal-action="refresh">Volver a consultar</button></div></div>';return ""}
 function emptyDay(d){if(loading)return "Consultando las citas…";if(!connected())return "No se puede confirmar si tienes citas nuevas. Conecta Google.";if(error||warning||!daySource(d))return "No se ha podido confirmar la agenda de este día. Actualiza Google Calendar.";if(!grants.read||!grants.list)return "No hay citas cargadas del calendario principal. Autoriza los demás calendarios.";return "No hay citas en este día según la última consulta."}
 const fmtSync=n=>new Intl.DateTimeFormat("es-ES",{day:"numeric",month:"short",hour:"2-digit",minute:"2-digit"}).format(new Date(n));
 function actions(){return '<div class="gcal-actions">'+(connected()?'<button class="gcal-new" data-gcal-action="new">'+icon("plus")+' Cita</button><button class="gcal-refresh" data-gcal-action="refresh" aria-label="Actualizar Google Calendar" '+(loading?'disabled':'')+'>'+icon("refresh")+'</button>':'<button class="gcal-connect" data-gcal-action="connect" '+(connecting?'disabled':'')+'>'+(connecting?"Conectando…":(cache||todayCache||hasConsent())?"Reconectar":"Conectar")+'</button>')+'</div>'}
 function header(){return '<div class="gcal-header"><span class="gcal-logo"><span>31</span></span><div class="gcal-heading"><h2>Google Calendar</h2><p class="'+(error||(!connected()&&!connecting)?"gcal-error":"")+'">'+esc(statusLine())+'</p></div>'+actions()+'</div>'}
 function homePanel(){const now=today(),todayEvents=itemsFor(now),days=Array.from({length:7},(_,i)=>addDays(now,i+1)),seen=new Set(),upcoming=[];for(const d of days)for(const e of itemsFor(d))if(eventStart(e)===d&&!seen.has(eventKey(e))){seen.add(eventKey(e));upcoming.push(e)}return '<section class="gcal-panel gcal-home">'+header()+connectionNotice()+(connected()&&grants.list?'<button class="text-btn gcal-calendar-shortcut" data-nav="settings">Elegir calendarios</button>':"")+'<h3>Citas de hoy</h3>'+(todayEvents.length?'<div class="gcal-list">'+todayEvents.map(e=>eventCard(e,now)).join("")+'</div>':'<p class="gcal-empty">'+esc(emptyDay(now))+'</p>')+(upcoming.length?'<h3>Próximas citas</h3><div class="gcal-list">'+upcoming.slice(0,5).map(e=>eventCard(e,eventStart(e),true)).join("")+'</div>'+(upcoming.length>5?'<button class="text-btn" data-nav="calendar">Ver todas en calendario</button>':""):"")+'</section>'}
 function dayPanel(d){let events=itemsFor(d);return '<section class="gcal-panel">'+header()+connectionNotice()+'<h3>Citas de '+esc(fmt(d,{weekday:"long",day:"numeric"}))+'</h3>'+(events.length?'<div class="gcal-list">'+events.map(e=>eventCard(e,d)).join("")+'</div>':'<p class="gcal-empty">'+esc(emptyDay(d))+'</p>')+'</section>'}
 function calendarSelected(c){if(c.primary)return true;const k=(account||"")+"|"+c.id;return Object.hasOwn(calendarPrefs,k)?!!calendarPrefs[k]:true}
 function calendarChoices(){if(!calendars.length)return "";return '<div class="gcal-calendar-choices"><h3>Calendarios visibles</h3><p class="gcal-description">Todos los calendarios no ocultos se incluyen inicialmente. Desmarca los que no quieras ver; el principal siempre está incluido.</p>'+calendars.map(c=>'<label class="gcal-choice"><input type="checkbox" data-gcal-calendar="'+esc(c.id)+'" '+(calendarSelected(c)?"checked":"")+' '+(c.primary?"disabled":"")+'><span class="gcal-color" style="background:'+(/^(#[0-9a-f]{6})$/i.test(c.color||"")?c.color:"#7596d0")+'"></span><span class="gcal-choice-text">'+esc(c.name)+(c.primary?' <small>Principal</small>':'')+'</span></label>').join("")+'</div>'}
 function settingsPanel(){return '<section class="gcal-panel gcal-settings">'+header()+connectionNotice()+(account?'<p class="gcal-account">Cuenta de Google: <strong>'+esc(account)+'</strong></p>':"")+'<p class="gcal-description">Consulta las citas de tus calendarios personales y compartidos. Las nuevas citas y avisos se crean en el calendario principal. La conexión es temporal y puede caducar; no se guarda ninguna contraseña ni token de acceso.</p>'+(connected()?calendarChoices():"")+'<div class="gcal-settings-actions">'+(connected()||hasConsent()?'<button class="secondary" data-gcal-action="change-account">Cambiar cuenta de Google</button>':"")+(connected()||cache||todayCache||hasConsent()?'<button class="secondary" data-gcal-action="disconnect">Desconectar en este dispositivo</button>':"")+'</div></section>'}
 async function fetchCalendarList(force=false){
  if(!grants.list)return [{id:"primary",name:"Principal",primary:true,selected:true,role:"owner"}];
  if(calendars.length&&Date.now()-listLoaded<5*60*1000&&!force)return calendars;
  const p=new URLSearchParams({maxResults:"250",showHidden:"false",showDeleted:"false",minAccessRole:"reader",fields:"nextPageToken,items(id,summary,summaryOverride,selected,primary,accessRole,backgroundColor,hidden)"}),out=[];let page=null,count=0;
  do{if(page)p.set("pageToken",page);const r=await api("?"+p.toString(),{},"primary",true);for(const c of r.items||[])if(c.id&&!c.hidden)out.push({id:c.id,name:c.summaryOverride||c.summary||"Calendario",selected:c.selected!==false,primary:c.primary===true,role:c.accessRole,color:c.backgroundColor||""});page=r.nextPageToken;count++}while(page&&count<8);
  if(page)throw Error("La lista de calendarios es demasiado grande.");
  const primary=out.find(c=>c.primary);
  if(primary){if(account&&account!==primary.id){cache=null;todayCache=null;try{localStorage.removeItem(CACHE_KEY);localStorage.removeItem(TODAY_CACHE_KEY)}catch{}}account=primary.id;try{localStorage.setItem(CAL_ACCOUNT,account)}catch{}}
  if(!primary)out.unshift({id:"primary",name:"Principal",primary:true,selected:true,role:"owner",color:""});
  calendars=out.sort((a,b)=>Number(b.primary)-Number(a.primary)||a.name.localeCompare(b.name));listLoaded=Date.now();return calendars
 }
 async function fetchEvents(c,b){
  const p=new URLSearchParams({timeMin:new Date(b.from+"T00:00:00").toISOString(),timeMax:new Date(b.to+"T00:00:00").toISOString(),singleEvents:"true",orderBy:"startTime",showDeleted:"false",maxResults:"250",timeZone:Intl.DateTimeFormat().resolvedOptions().timeZone,fields:"nextPageToken,items(id,iCalUID,summary,start,end,status,htmlLink,eventType,recurringEventId)"});
  const all=[];let page=null,count=0;do{if(page)p.set("pageToken",page);const r=await api("?"+p.toString(),{},c.primary?"primary":c.id);for(const e of r.items||[])if(e.id&&e.start&&e.status!=="cancelled")all.push({id:e.id,iCalUID:e.iCalUID||"",summary:e.summary||"(Sin título)",start:e.start,end:e.end,htmlLink:safeLink(e.htmlLink),eventType:e.eventType,recurringEventId:e.recurringEventId,calendarId:c.primary?"primary":c.id,calendarName:c.name,primary:c.primary});page=r.nextPageToken;count++}while(page&&count<12);if(page)throw Error("Hay demasiadas citas en "+c.name+".");return all
 }
 function dedup(all){const seen=new Set();return all.filter(e=>{const date=e.start.date||(Number.isFinite(Date.parse(e.start.dateTime))?new Date(e.start.dateTime).toISOString():e.start.dateTime||"");const key=e.iCalUID?e.iCalUID+"|"+date:eventKey(e);if(seen.has(key))return false;seen.add(key);return true})}
 async function refresh(force=false){
  if(!connected())return;if(loading){if(force)queuedRefresh=true;return;}
  const b=bounds(),key=b.from+":"+b.to;if(!force&&covers(b)&&Date.now()-cache.updated<60*1000&&!error)return;
  if(!force&&requestedKey===key&&Date.now()-lastAttempt<30000)return;
  loading=true;error="";lastAttempt=Date.now();requestedKey=key;const g=generation;refreshUI();
  try{
   warning="";let available;try{available=await fetchCalendarList(force)}catch(e){if(e.status===401)throw e;warning="No se pudo consultar la lista de calendarios; solo se ha leído el principal.";available=[{id:"primary",name:"Principal",primary:true,selected:true,role:"owner"}]}
   if(g!==generation)return;
   const targets=available.filter(c=>c.primary||(grants.list&&grants.read&&calendarSelected(c))),all=[],failures=[];let success=0;
   // Small batches keep quotas and UI latency reasonable.
   for(let i=0;i<targets.length;i+=4){const batch=targets.slice(i,i+4),results=await Promise.allSettled(batch.map(c=>fetchEvents(c,b)));for(let j=0;j<results.length;j++){const result=results[j],c=batch[j];if(result.status==="fulfilled"){success++;all.push(...result.value)}else{if(result.reason?.status===401)throw result.reason;failures.push(c.name)}}}
   if(g!==generation)return;
   if(!success)throw Error("No se pudieron leer las citas de Google. Comprueba los permisos y vuelve a actualizar.");
   loadedCount=success;
   if(failures.length)warning+=(warning?" ":"")+"No se pudieron leer "+failures.join(", ")+".";
   cache={...b,updated:Date.now(),events:dedup(all),account,calendarCount:success,partial:!!warning};if(b.from<=today()&&b.to>today())todayCache=cache;try{localStorage.setItem(CACHE_KEY,JSON.stringify(cache));if(todayCache)localStorage.setItem(TODAY_CACHE_KEY,JSON.stringify(todayCache))}catch{}error="";
  }catch(e){if(g===generation)error=e.name==="AbortError"?"La consulta tardó demasiado. Vuelve a intentarlo.":e.message||"No se pudo actualizar Google Calendar."}
  finally{if(g===generation){loading=false;refreshUI();if(queuedRefresh){queuedRefresh=false;refresh(true)}else if(connected()&&["today","calendar"].includes(view)&&requestedKey!==bounds().from+":"+bounds().to)refresh()}}
 }
 function ensureFresh(){if(["today","calendar"].includes(view)&&connected())refresh()}
 function randomId(){return "mp"+Array.from(crypto.getRandomValues(new Uint8Array(16)),b=>b.toString(16).padStart(2,"0")).join("")}
 function canEdit(e){return e.organizer?.self===true&&!e.locked&&!e.recurringEventId&&!e.recurrence?.length&&(!e.eventType||e.eventType==="default")&&!e.attendees?.length&&!e.attendeesOmitted&&eventStart(e)===eventEnd(e)}
 function updateDialogConnection(){const btn=$("gcalSave");if(!btn)return;btn.textContent=saving?"Guardando…":!connected()?"Conectar Google":!canWrite()?"Autorizar creación de citas":draft?.existing?"Guardar cambios en Google":"Guardar cita en Google";btn.disabled=saving||connecting;const close=$("googleDialog")?.querySelector(".close");if(close)close.disabled=saving;$("gcalConnectionHint").textContent=connected()?(draft?.reminder?"El aviso lo enviará Google Calendar si tiene las notificaciones habilitadas.":"La cita se guardará en tu calendario principal de Google."):"Conecta Google primero. No se guardará nada hasta que confirmes la cita."}
 function openDraft(input={},opts={}){
  draft={existing:opts.event||null,nonce:randomId(),fromTask:!!opts.fromTask,reminder:!!opts.reminder};
  $("googleDialogTitle").textContent=opts.event?"Editar cita de Google":opts.reminder?"Crear aviso en Google Calendar":"Nueva cita de Google";
  $("gcalTitle").value=input.title||"";$("gcalDate").value=input.date||today();$("gcalTime").value=input.time||"";$("gcalDuration").value=input.duration||60;$("gcalReminder").value=opts.event?"keep":opts.reminder?"30":"default";$("gcalNotes").value=input.notes||"";
  $("gcalRecurrence").value=input.repeat==="daily"?"daily":input.repeat==="weekly"?"weekly":"none";$("gcalRecurrenceField").classList.toggle("hidden",!!opts.event);$("gcalReminderKeep").disabled=!opts.event;
  $("gcalStatus").textContent=opts.reminder?"La tarea ya está guardada. Google Calendar creará una cita independiente con el aviso elegido. Activa las notificaciones de Google Calendar en el iPhone.":opts.fromTask?"Se creará una cita independiente en Google Calendar; no se creará ni eliminará una tarea local.":"";
  const l=$("gcalOpenExternal"),link=safeLink(opts.event?.htmlLink);l.hidden=!link;if(link)l.href=link;
  $("gcalDurationField").classList.toggle("hidden",!$("gcalTime").value);updateDialogConnection();$("googleDialog").showModal();
 }
 async function viewEvent(key){
  const cached=cache?.events.find(e=>eventKey(e)===key)||todayCache?.events.find(e=>eventKey(e)===key);if(!cached)return;
  if(!connected()){const url=safeLink(cached.htmlLink);if(url)window.open(url,"_blank","noopener");else toast("Conecta Google para ver esta cita.");return}
  try{
   const full=await api("/"+encodeURIComponent(cached.id),{},cached.calendarId||"primary");
   if((cached.calendarId&&cached.calendarId!=="primary")||!canWrite()||!canEdit(full)){const url=safeLink(full.htmlLink)||safeLink(cached.htmlLink);if(url){$("gcalReadTitle").textContent=full.summary||"(Sin título)";$("gcalReadDetail").textContent=fmt(eventStart(full),{weekday:"long",day:"numeric",month:"long"})+" · "+displayTime(full,eventStart(full));$("gcalReadExternal").href=url;$("googleReadDialog").showModal()}else toast("Edita este tipo de cita directamente en Google Calendar.");return;}
   const mins=full.start?.dateTime?Math.round((Date.parse(full.end.dateTime)-Date.parse(full.start.dateTime))/60000):60;
   openDraft({title:full.summary||"",date:eventStart(full),time:localTime(full.start?.dateTime),duration:mins,notes:full.description||""},{event:full})
  }catch(e){showError(e.message||"No se ha podido abrir la cita.")}
 }
 function taskToEvent(){let title=trim($("title").value),date=$("date").value,time=$("time").value,notes=$("notes").value,repeat=$("repeat").value;if(!title){$("title").focus();return}if(!date){$("formNote").textContent="Añade una fecha para crear una cita de Google Calendar.";$("date").focus();return}const prior=!!editing;$("taskDialog").close();openDraft({title,date,time,notes,repeat},{fromTask:prior})}
 function buildBody(){
  let title=trim($("gcalTitle").value),date=$("gcalDate").value,time=$("gcalTime").value,duration=Number($("gcalDuration").value),reminder=$("gcalReminder").value;
  if(!title||!validDate(date))throw new Error("Escribe un título y una fecha válidos.");
  let start,end;if(time){if(!/^([01]\d|2[0-3]):[0-5]\d$/.test(time)||!Number.isInteger(duration)||duration<1||duration>1440)throw new Error("La duración debe estar entre 1 y 1440 minutos.");const t=new Date(date+"T"+time+":00");if(isNaN(t))throw new Error("Elige una hora válida.");const zone=Intl.DateTimeFormat().resolvedOptions().timeZone;start={dateTime:t.toISOString(),timeZone:zone};end={dateTime:new Date(t.getTime()+duration*60000).toISOString(),timeZone:zone}}else{start={date};end={date:addDays(date,1)}}
  const body={summary:title,description:trim($("gcalNotes").value),start,end};
  if(reminder==="default")body.reminders={useDefault:true};else if(reminder!=="keep"){body.reminders={useDefault:false,overrides:[{method:"popup",minutes:Number(reminder)}]}}
  if(!draft.existing){body.id=draft.nonce;body.extendedProperties={private:{plannerNonce:draft.nonce}};let repeat=$("gcalRecurrence").value;if(repeat==="daily")body.recurrence=["RRULE:FREQ=DAILY"];if(repeat==="weekly")body.recurrence=["RRULE:FREQ=WEEKLY"]}
  return body;
 }
 async function saveEvent(e){
  e.preventDefault();if(saving||!draft)return;
  if(!connected()){connect();return}if(!canWrite()){connect(true);return}
  let body;try{body=buildBody()}catch(e){$("gcalStatus").textContent=e.message;return}
  saving=true;updateDialogConnection();$("gcalStatus").textContent="Guardando en Google…";const existing=draft.existing,nonce=draft.nonce;
  try{
   if(existing){await api("/"+encodeURIComponent(existing.id)+"?sendUpdates=none",{method:"PATCH",headers:existing.etag?{"If-Match":existing.etag}:{},body:JSON.stringify(body)})}
   else{try{await api("?sendUpdates=none",{method:"POST",body:JSON.stringify(body)})}catch(e){if(e.status!==409)throw e;const prior=await api("/"+encodeURIComponent(nonce));if(prior.extendedProperties?.private?.plannerNonce!==nonce)throw new Error("No se pudo confirmar la cita. Compruébala en Google antes de volver a crearla.")}}
   $("googleDialog").close();toast(existing?"Cita actualizada en Google":"Cita guardada en Google Calendar");if(view==="calendar")selected=body.start.date||dayKey(new Date(body.start.dateTime));if(view==="calendar"){month=fromKey(selected);month.setDate(1)}refresh(true);
  }catch(e){$("gcalStatus").textContent=(e.name==="AbortError"?"No hemos podido confirmar el guardado. Puedes pulsar de nuevo: se usará el mismo identificador para evitar duplicados.":e.message||"No se ha podido guardar la cita.")}finally{saving=false;updateDialogConnection()}
 }
 function init(){
  loadGIS();
  document.addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;const a=b.dataset.gcalAction;if(a==="connect")connect();if(a==="permissions")connect(true);if(a==="change-account")connect(true,true);if(a==="refresh")refresh(true);if(a==="disconnect")disconnect();if(a==="new")openDraft({date:view==="calendar"?selected:today()});if(b.dataset.gcalEvent)viewEvent(b.dataset.gcalEvent)});
  document.addEventListener("change",e=>{const id=e.target.dataset?.gcalCalendar;if(!id)return;const c=calendars.find(x=>x.id===id);if(!c||c.primary)return;calendarPrefs[(account||"")+"|"+id]=!!e.target.checked;try{localStorage.setItem(CAL_PREF,JSON.stringify(calendarPrefs))}catch{}lastAttempt=0;requestedKey="";refresh(true)});
  $("taskToGoogle").addEventListener("click",taskToEvent);
  $("gcalForm").addEventListener("submit",saveEvent);
  $("gcalTime").addEventListener("input",()=>$("gcalDurationField").classList.toggle("hidden",!$("gcalTime").value));
  $("googleDialog").addEventListener("cancel",e=>{if(saving)e.preventDefault()});
  const resume=()=>{if(document.hidden)return;if(token&&!connected()){expired();return}if(connected()&&["today","calendar"].includes(view)){if(Date.now()-lastAttempt>20000)refresh(true);else ensureFresh()}};
  window.addEventListener("focus",resume);
  window.addEventListener("online",resume);
  document.addEventListener("visibilitychange",resume);
  setInterval(()=>{if(!document.hidden){if(token&&!connected())expired();else ensureFresh()}},30000);
  render();
 }
 function summaryToday(){return itemsFor(today()).map(e=>e.summary+" "+displayTime(e,today()))}
 return {init,homePanel,dayPanel,settingsPanel,hasEvent:d=>itemsFor(d).length>0,ensureFresh,summaryToday,connected,weekItems:d=>itemsFor(d).map(e=>eventCard(e,d)).join(""),weekStatus:()=>header()+connectionNotice(),openTaskReminder:t=>openDraft({title:t.title,date:t.date,time:t.time,notes:t.notes,repeat:t.repeat},{fromTask:true,reminder:true})};
})();
