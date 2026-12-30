"use strict";
const $=id=>document.getElementById(id);
const ICONS={
 star:'<path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2L12 17.3l-5.6 2.9 1.1-6.2L3 9.6l6.2-.9z"/>',
 inbox:'<rect x="3.5" y="6" width="17" height="14" rx="3"/><path d="M3.5 13h5l1.5 2h4l1.5-2h5M8 3.5h8"/>',
 bell:'<path d="M5 10a7 7 0 0 1 14 0v5l2 3H3l2-3zM10 21h4"/>',
 cloud:'<path d="M6 17a4 4 0 0 1 0-8 6 6 0 0 1 11-2 5 5 0 0 1 1 10z"/>',

 health:'<path d="M12 20.5 4.7 13a5 5 0 0 1 7.3-6.8A5 5 0 0 1 19.3 13Z"/><path d="M6.5 12h3l1.5-2.7 2 5.2 1.5-2.5H18"/>',
 drop:'<path d="M12 3.2c3.2 4.8 6.5 7.8 6.5 11.6a6.5 6.5 0 1 1-13 0c0-3.8 3.3-6.8 6.5-11.6Z"/><path d="M8.8 15.3c.1 1.6 1.2 2.7 2.7 3"/>',
 leaf:'<path d="M5 19C4 10 9 5 20 4c0 11-5 16-14 15M5 20c4-5 7-8 12-11"/>',
 lock:'<rect x="5.8" y="10.5" width="12.4" height="10" rx="3"/><path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5M12 15v2"/>',

 dumbbell:'<rect x="4.1" y="5.4" width="4.8" height="13.2" rx="2"/><rect x="15.1" y="5.4" width="4.8" height="13.2" rx="2"/><path d="M9 10.5h6M9 13.5h6M2 9v6M22 9v6"/>',
 cart:'<path d="M4.5 8.5h15l1.5 11a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 19.5zM8 9V7a4 4 0 0 1 8 0v2"/><path d="M9.5 13.5c1.7 2 3.3 2 5 0"/>',
 pin:'<path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0z"/><circle cx="12" cy="10" r="2.5"/>',

 home:'<path d="M3.3 10.6 12 3.5l8.7 7.1M5.5 9.5v9a2 2 0 0 0 2 2h3v-6h3v6h3a2 2 0 0 0 2-2v-9"/><path d="M17.5 4.5h3v3"/>',
 calendar:'<rect x="3.6" y="5.7" width="16.8" height="15" rx="3.6"/><path d="M8 3.5v4.4m8-4.4v4.4M3.8 11h16.4"/><circle cx="8.2" cy="15.4" r=".8" fill="currentColor" stroke="none"/><circle cx="12" cy="15.4" r=".8" fill="currentColor" stroke="none"/><circle cx="15.8" cy="15.4" r=".8" fill="currentColor" stroke="none"/>',
 tasks:'<rect x="5" y="4.5" width="14" height="16.5" rx="3"/><rect x="9" y="2.5" width="6" height="4.3" rx="1.5" fill="white"/><path d="m8 11 1.5 1.5 2.8-3M13.5 11h2.5M8.3 16.4h7.5"/>',
 settings:'<path d="M5 5v14M12 5v14M19 5v14"/><circle cx="5" cy="9" r="2.5" fill="white"/><circle cx="12" cy="15" r="2.5" fill="white"/><circle cx="19" cy="10" r="2.5" fill="white"/>',
 mic:'<rect x="9" y="2" width="6" height="12" rx="3"/><path d="M5 11v1a7 7 0 0 0 14 0v-1M12 19v3m-4 0h8"/>',
 volume:'<path d="M3 9v6h4l5 4V5L7 9zM16 9a4 4 0 0 1 0 6m3-9a8 8 0 0 1 0 12"/>',
 plus:'<path d="M12 5v14M5 12h14"/>',x:'<path d="m6 6 12 12M18 6 6 18"/>',check:'<path d="m5 12 4 4L19 6"/>',edit:'<path d="m13 5 6 6M4 20l5-1 11-11a2 2 0 0 0-5-5L4 14z"/>',left:'<path d="m15 6-6 6 6 6"/>',right:'<path d="m9 6 6 6-6 6"/>',search:'<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/>',phone:'<rect x="6" y="2" width="12" height="20" rx="3"/><path d="M10 19h4"/>',download:'<path d="M12 3v12m-5-5 5 5 5-5M4 17v4h16v-4"/>',upload:'<path d="M12 16V4m-5 5 5-5 5 5M4 17v4h16v-4"/>',clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',box:'<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 11h6l2 3h2l2-3h6"/>',info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v5m0-8h.01"/>',refresh:'<path d="M20 8a8 8 0 1 0 1 7M20 3v5h-5"/>'
};
const icon=n=>'<svg class="ico" viewBox="0 0 24 24" aria-hidden="true">'+(ICONS[n]||ICONS.info)+'</svg>';
document.querySelectorAll('[data-icon]').forEach(e=>e.innerHTML=icon(e.dataset.icon));
const CATS={
 instituto:{label:"Instituto",bg:"#e9f1ff",color:"#3265b1"},
 oposiciones:{label:"Oposiciones",bg:"#eee7ff",color:"#754ab7"},
 familia:{label:"Familia",bg:"#fce8ee",color:"#b94b75"},
 gimnasio:{label:"Gimnasio",bg:"#e0f6ed",color:"#277b60"},
 personal:{label:"Personal",bg:"#fff0dc",color:"#a07029"}
};
const NAV=[["today","home","Hoy"],["calendar","calendar","Calendario"],["tasks","tasks","Tareas"],["shopping","cart","Compra"],["health","health","Salud"],["settings","settings","Ajustes"]];
const KEY=(window.PlannerAuth?.storageKey?.("personal-planner-v1")||"personal-planner-v1"),SHOP_KEY=(window.PlannerAuth?.storageKey?.("personal-planner-shopping-v1")||"personal-planner-shopping-v1"),WEATHER_KEY=(window.PlannerAuth?.storageKey?.("personal-planner-weather-v1")||"personal-planner-weather-v1"),WEATHER_PERMISSION=(window.PlannerAuth?.storageKey?.("personal-planner-weather-enabled")||"personal-planner-weather-enabled");
const dayKey=d=>{const x=new Date(d);return [x.getFullYear(),String(x.getMonth()+1).padStart(2,"0"),String(x.getDate()).padStart(2,"0")].join("-")};
const fromKey=d=>new Date(d+"T12:00:00");
const addDays=(d,n)=>{let x=typeof d==="string"?fromKey(d):new Date(d);x.setDate(x.getDate()+n);return dayKey(x)};
const today=()=>dayKey(new Date());
const fmt=(d,opts={weekday:"short",day:"numeric",month:"short"})=>new Intl.DateTimeFormat("es-ES",opts).format(typeof d==="string"?fromKey(d):d);
const trim=s=>String(s??"").trim();
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const clean=s=>String(s??"").normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase();
const validDate=d=>/^\d{4}-\d{2}-\d{2}$/.test(d||"")&&!isNaN(fromKey(d))&&dayKey(fromKey(d))===d;
const uid=()=>globalThis.crypto?.randomUUID?.()||Date.now()+"-"+Math.random().toString(36).slice(2);
let tasks=[],storageOkay=true;
function normalizeTask(t){return {id:typeof t.id==="string"?t.id:uid(),title:trim(t.title).slice(0,200),date:validDate(t.date)?t.date:"",time:/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(t.time||"")?t.time:"",category:CATS[t.category]?t.category:"personal",priority:t.priority==="high"?"high":"normal",repeat:["daily","weekly"].includes(t.repeat)?t.repeat:"none",notes:trim(t.notes).slice(0,2000),done:!!t.done,created:Number(t.created)||Date.now(),parent:typeof t.parent==="string"?t.parent:null}}
try{const raw=JSON.parse(localStorage.getItem(KEY)||"[]");if(Array.isArray(raw))tasks=raw.map(normalizeTask).filter(t=>t.title)}catch(e){storageOkay=false}
let shopping=[],weatherModel=null,weatherEnabled=false,weatherStatus="idle",weatherError="",weatherLastAttempt=0,voiceMode="task";
function normalizeShop(t){return {id:typeof t.id==="string"?t.id:uid(),title:trim(t.title).slice(0,120),done:!!t.done,created:Number(t.created)||Date.now()}}
try{const list=JSON.parse(localStorage.getItem(SHOP_KEY)||"[]");if(Array.isArray(list))shopping=list.filter(x=>x&&typeof x==="object").map(normalizeShop).filter(t=>t.title);weatherEnabled=localStorage.getItem(WEATHER_PERMISSION)==="yes";if(weatherEnabled){const cached=JSON.parse(localStorage.getItem(WEATHER_KEY)||"null");if(cached&&Number.isFinite(cached.temp)&&Number.isFinite(cached.fetched))weatherModel=cached}}catch{}
function saveShop(){try{localStorage.setItem(SHOP_KEY,JSON.stringify(shopping));return true}catch{toast("No se pudo guardar la lista de compra.");return false}}
function parseShopping(input){
 let value=trim(input).replace(/^(?:recu[eé]rdame|ap[uú]ntame|apunta|an[oó]tame|anota|a[ñn]ade(?:me)?|agrega(?:me)?|mete|pon|incluye)\s*/i,"")
 .replace(/\b(?:a|en)\s+(?:la|mi)\s+lista\s+de\s+(?:la\s+)?compra\b/gi," ")
 .replace(/\b(?:a|en)\s+(?:la|mi)\s+compra\b/gi," ")
 .replace(/^\s*(?:lista\s+de\s+(?:la\s+)?compra|tengo que comprar|necesito comprar|hay que comprar|me faltan?|nos faltan?|necesito|comprar|compra)\s*[:,-]?\s*/i,"")
 .replace(/^\s*(?:que|esto)\s+/i,"")
 .replace(/\s+(?:a|en)\s+la\s+lista\s*$/i,"");
 return value.split(/[,;\n]+|\s+(?:y|e)\s+/i).map(x=>trim(x.replace(/^[\s:.,-]+|[\s:.,-]+$/g,""))).filter(Boolean).map(x=>x[0].toUpperCase()+x.slice(1)).slice(0,30)
}
function addShopping(input){const names=parseShopping(input);if(!names.length){toast("Escribe o dicta un producto.");return false}let added=0;for(const name of names){const existing=shopping.find(t=>clean(t.title)===clean(name));if(existing){if(existing.done){existing.done=false;existing.created=Date.now();added++}continue}shopping.push(normalizeShop({title:name}));added++}const ok=saveShop();render();if(ok)toast(added===0?"Ya está en tu lista":added===1?"Producto añadido":added+" productos añadidos");return ok}
function shopItem(t){return '<article class="shopping-item '+(t.done?'done':'')+'"><button class="task-check" data-shop-toggle="'+esc(t.id)+'" aria-label="'+(t.done?'Marcar por comprar':'Marcar comprado')+'">'+(t.done?icon("check"):"")+'</button><button class="shopping-name" data-shop-edit="'+esc(t.id)+'" aria-label="Editar '+esc(t.title)+'">'+esc(t.title)+'</button><button class="edit-icon" data-shop-delete="'+esc(t.id)+'" aria-label="Quitar '+esc(t.title)+'">'+icon("x")+'</button></article>'}
function shoppingForm(){return '<form class="shopping-form" id="shoppingForm"><input id="shoppingInput" type="text" maxlength="500" placeholder="Ej. leche, pan, huevos" aria-label="Añadir productos" autocomplete="off"><button type="submit" class="shopping-add" aria-label="Añadir a la compra">'+icon("plus")+'</button></form>'}
function shoppingPreview(){const pending=shopping.filter(t=>!t.done);return '<section class="shopping-card"><div class="shopping-head"><div class="shopping-head-icon">'+icon("cart")+'</div><div class="shopping-head-title"><h2>Lista de la compra</h2><p>'+pending.length+(pending.length===1?" producto pendiente":" productos pendientes")+'</p></div><button class="text-btn" data-nav="shopping">Abrir lista</button></div>'+shoppingForm()+(pending.length?'<div class="shopping-preview">'+pending.slice(0,2).map(shopItem).join("")+'</div>':"")+'</section>'}
function renderShopping(){const pending=shopping.filter(t=>!t.done),done=shopping.filter(t=>t.done),total=shopping.length;return '<div class="shopping-summary">'+icon("cart")+'<div style="flex:1">'+pending.length+(pending.length===1?" producto por comprar":" productos por comprar")+'<div class="shopping-progress"><div style="width:'+(total?done.length/total*100:0)+'%"></div></div></div><button class="secondary" data-shop-voice aria-label="Dictar productos">'+icon("mic")+'</button></div>'+shoppingForm()+section("Por comprar",pending.length?'<div class="shopping-list">'+pending.map(shopItem).join("")+'</div>':empty("Añade un producto cuando te acuerdes. El dictado también funciona aquí.","cart"))+(done.length?'<div class="shop-done-head"><h2>Comprado · '+done.length+'</h2><button class="text-btn" data-shop-clear>Quitar comprados</button></div><div class="shopping-list">'+done.map(shopItem).join("")+'</div>':"")}
// A shuffled, device-local cycle keeps every landscape unique until the next round.
const HERO_BACKGROUNDS=Array.from({length:13},(_,i)=>"hero-"+String(i+1).padStart(2,"0")+".webp");
const HERO_ROTATION_KEY=(window.PlannerAuth?.storageKey?.("personal-planner-hero-rotation-v1")||"personal-planner-hero-rotation-v1");
let heroLast="",heroRemaining=[],heroWasHidden=false,heroChangeAt=0;
try{
 const state=JSON.parse(localStorage.getItem(HERO_ROTATION_KEY)||"null");
 if(state&&HERO_BACKGROUNDS.includes(state.last)){
   heroLast=state.last;
   if(Array.isArray(state.remaining))heroRemaining=[...new Set(state.remaining)].filter(name=>HERO_BACKGROUNDS.includes(name)&&name!==heroLast)
 }
}catch{}
function rotateHero(){
 if(!heroRemaining.length){
  heroRemaining=HERO_BACKGROUNDS.slice();
  for(let i=heroRemaining.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[heroRemaining[i],heroRemaining[j]]=[heroRemaining[j],heroRemaining[i]]}
  // Do not repeat the last image across the boundary between two rounds.
  if(heroRemaining[0]===heroLast)[heroRemaining[0],heroRemaining[1]]=[heroRemaining[1],heroRemaining[0]]
 }
 heroLast=heroRemaining.shift();heroChangeAt=Date.now();
 try{localStorage.setItem(HERO_ROTATION_KEY,JSON.stringify({last:heroLast,remaining:heroRemaining}))}catch{}
 $("dayHero")?.style?.setProperty("--hero-image",'url("./'+heroLast+'")');
 return heroLast
}
function resumeHero(){
 if(!heroWasHidden)return;heroWasHidden=false;
 // A return can emit both pageshow and visibilitychange; select only once.
 if(Date.now()-heroChangeAt>=500)rotateHero()
}
function weatherDesc(code,isDay){if(code===0)return [isDay?"☀️":"🌙","Despejado"];if(code===1||code===2)return [isDay?"🌤️":"☁️","Parcialmente nuboso"];if(code===3)return ["☁️","Nublado"];if(code===45||code===48)return ["🌫️","Niebla"];if(code>=51&&code<=57)return ["🌦️","Llovizna"];if(code>=61&&code<=67)return ["🌧️","Lluvia"];if(code>=71&&code<=77)return ["❄️","Nieve"];if(code>=80&&code<=82)return ["🌦️","Chubascos"];if(code===85||code===86)return ["❄️","Chubascos de nieve"];if(code>=95)return ["⛈️","Tormenta"];return ["🌡️","Tiempo local"]}
function renderWeather(){
 const el=$("weatherPanel");if(!el)return;
 const w=weatherModel,busy=weatherStatus==="loading",retry=weatherStatus==="error";
 if(w&&weatherEnabled){
  const [symbol,desc]=weatherDesc(w.code,w.isDay),stale=retry||Date.now()-w.fetched>60*60*1000;
  const detail="Última consulta: "+new Intl.DateTimeFormat("es-ES",{day:"numeric",month:"short",hour:"2-digit",minute:"2-digit"}).format(new Date(w.fetched));
  const temp=Math.round(w.temp)+"°C";
  el.innerHTML='<div class="weather-compact"><button type="button" class="weather-reading" data-weather="refresh" '+(busy?'disabled':'')+' aria-label="'+esc((busy?"Consultando. ":"Actualizar tiempo. ")+temp+", "+desc+(stale?". "+detail:""))+'" title="'+esc(stale?detail:"Actualizar temperatura")+'"><span class="weather-metric"><span class="weather-symbol" aria-hidden="true">'+symbol+'</span><span class="weather-temp">'+temp+'</span><span class="weather-refresh" aria-hidden="true">'+icon("refresh")+'</span></span><span class="weather-desc">'+esc(busy?"Consultando…":desc)+'</span></button><div class="weather-meta"><a class="weather-attribution" href="https://open-meteo.com/" target="_blank" rel="noopener">Open-Meteo</a>'+(stale?'<span class="weather-stale" title="'+esc(detail)+'">· Sin actualizar</span>':"")+'</div></div>';
 }else{
  const action=busy?"Consultando…":retry?"Reintentar":"Activar tiempo";
  el.innerHTML='<div class="weather-compact weather-empty"><button type="button" class="weather-button" data-weather="refresh" '+(busy?'disabled':'')+' aria-label="'+esc(!weatherEnabled&&!retry?"Activar tiempo por ubicación aproximada":action)+'">'+icon(weatherEnabled||retry?"refresh":"pin")+'<span>'+action+'</span></button>'+(retry?'<small>'+esc(weatherError||"Tiempo no disponible")+'</small>':"")+'</div>';
 }
}
function setWeatherEnabled(value){weatherEnabled=value;try{localStorage.setItem(WEATHER_PERMISSION,value?"yes":"no");if(!value)localStorage.removeItem(WEATHER_KEY)}catch{}if(!value){weatherModel=null;weatherStatus="idle";weatherError=""}renderWeather()}
async function refreshWeather(manual=false){
 if(weatherStatus==="loading")return;if(!manual&&(!weatherEnabled||Date.now()-weatherLastAttempt<15*60*1000))return;weatherLastAttempt=Date.now();
 if(!navigator.geolocation){weatherStatus="error";weatherError="Tu navegador no permite utilizar la ubicación.";renderWeather();return}
 weatherStatus="loading";renderWeather();
 try{const pos=await new Promise((resolve,reject)=>navigator.geolocation.getCurrentPosition(resolve,reject,{enableHighAccuracy:false,timeout:12000,maximumAge:300000}));
  setWeatherEnabled(true);
  const params=new URLSearchParams({latitude:pos.coords.latitude.toFixed(2),longitude:pos.coords.longitude.toFixed(2),current:"temperature_2m,weather_code,is_day",temperature_unit:"celsius",timezone:"auto",forecast_days:"1"});
  const ctrl=new AbortController(),timer=setTimeout(()=>ctrl.abort(),12000);let response;
  try{response=await fetch("https://api.open-meteo.com/v1/forecast?"+params,{signal:ctrl.signal})}finally{clearTimeout(timer)}
  if(!response.ok)throw Error("weather");const json=await response.json(),c=json.current;if(!c||!Number.isFinite(c.temperature_2m))throw Error("weather");
  weatherModel={temp:c.temperature_2m,code:c.weather_code,isDay:c.is_day===1,fetched:Date.now()};weatherStatus="ready";weatherError="";try{localStorage.setItem(WEATHER_KEY,JSON.stringify(weatherModel))}catch{}renderWeather();
 }catch(e){if(e?.code===1){setWeatherEnabled(false);weatherError="Permite la ubicación en los ajustes de Safari y vuelve a intentarlo."}else if(e?.code===2||e?.code===3){weatherError="No se ha podido obtener tu ubicación. Inténtalo otra vez."}else weatherError="No se ha podido consultar el tiempo. Revisa tu conexión.";weatherStatus="error";renderWeather()}
}
function save(){try{localStorage.setItem(KEY,JSON.stringify(tasks));return true}catch(e){storageOkay=false;toast("No se pudo guardar en el dispositivo. Exporta una copia.") ;return false}}
let calendarMode="month";
let view="today",catFilter="all",taskFilter="pending",query="",selected=today(),month=fromKey(today());month.setDate(1);
let editing=null,toastTimer,recognition=null,listening=false;
function toast(message){$("toast").textContent=message;$("toast").classList.add("show");clearTimeout(toastTimer);toastTimer=setTimeout(()=>$("toast").classList.remove("show"),3300)}
function navRender(){const html=NAV.map(([id,n,label])=>'<button data-nav="'+id+'" class="'+(view===id?"active":"")+'" '+(view===id?'aria-current="page"':'')+'>'+'<span class="nav-icon nav-icon-'+id+'">'+icon(n)+'</span><span class="nav-label">'+label+'</span></button>').join("");$("desktopNav").innerHTML=html;$("mobileNav").innerHTML=html}
function switchView(id){if(!NAV.some(n=>n[0]===id))return;view=id;catFilter="all";render();window.scrollTo({top:0,behavior:"instant"})}
function taskSort(a,b){return Number(a.done)-Number(b.done)||((a.date||"9999")+(a.time||"99:99")).localeCompare((b.date||"9999")+(b.time||"99:99"))||(b.priority==="high")-(a.priority==="high")||a.created-b.created}
function filtered(items){return items.filter(t=>catFilter==="all"||t.category===catFilter).sort(taskSort)}
function catPills(){return '<div class="pills" aria-label="Filtrar por categoría">'+[["all","Todas"],...Object.entries(CATS).map(([k,v])=>[k,v.label])].map(([k,l])=>'<button class="pill '+(catFilter===k?"active":"")+'" data-cat="'+k+'">'+esc(l)+'</button>').join("")+'</div>'}
function empty(text,ico="box"){return '<div class="empty">'+icon(ico)+'<p>'+esc(text)+'</p></div>'}
function taskCard(t,quick=false){
 const c=CATS[t.category],urgent=t.priority==="high",late=!t.done&&t.date&&t.date<today(),id=esc(t.id);
 return '<article class="task '+(t.done?"done":"")+(urgent&&!t.done?" task-priority":"")+(quick&&!t.done?" task-with-quick":"")+'"><button class="task-check" data-toggle="'+id+'" aria-label="'+(t.done?"Marcar pendiente":"Completar tarea")+'">'+(t.done?icon("check"):"")+'</button><button class="task-info" data-edit="'+id+'" aria-label="Editar '+esc(t.title)+'"><span class="task-title">'+esc(t.title)+'</span><span class="task-meta"><span class="tag" style="background:'+c.bg+';color:'+c.color+'">'+c.label+'</span>'+(t.date?'<span>'+esc(fmt(t.date))+'</span>':'<span>Sin fecha</span>')+(t.time?'<span>'+esc(t.time)+'</span>':"")+(urgent?'<span class="important">Importante</span>':"")+(late?'<span class="task-overdue">Atrasada</span>':"")+(t.repeat!=="none"?'<span>↻ '+(t.repeat==="daily"?"Diaria":"Semanal")+'</span>':"")+'</span>'+(t.notes?'<p class="task-note">'+esc(t.notes)+'</p>':"")+'</button><div class="task-tools">'+(!t.done?'<button class="priority-toggle '+(urgent?'is-priority':'')+'" data-priority-task="'+id+'" aria-pressed="'+urgent+'" title="'+(urgent?'Quitar prioridad':'Marcar importante')+'" aria-label="'+(urgent?'Quitar prioridad a ':'Marcar importante: ')+esc(t.title)+'">'+icon("star")+'</button>':"")+'<button class="edit-icon" data-edit="'+id+'" aria-label="Editar tarea">'+icon("edit")+'</button></div>'+(quick&&!t.done?'<div class="task-quick"><span>'+(!t.date?'Programar':'Mover a')+'</span><button data-move-task="'+id+'" data-move-date="'+today()+'">Hoy</button><button data-move-task="'+id+'" data-move-date="'+addDays(today(),1)+'">Mañana</button></div>':"")+'</article>'
}
function list(items,emptyText="No hay tareas en esta sección.",quick=false){const arr=filtered(items);return arr.length?'<div class="task-list">'+arr.map(t=>taskCard(t,quick===true||(quick==="overdue"&&t.date<today()))).join("")+'</div>':empty(emptyText)}
function section(label,content,action=""){return '<div class="section-title"><h2>'+esc(label)+'</h2>'+action+'</div>'+content}
function captureInbox(value){
 const title=trim(value).slice(0,200);if(!title)return false;
 const task=normalizeTask({title,date:"",category:catFilter==="all"?"personal":catFilter});tasks.push(task);
 if(!save()){tasks=tasks.filter(t=>t.id!==task.id);return false}
 // Clear before render so an automatic refresh cannot restore the submitted text.
 if($("inboxInput"))$("inboxInput").value="";render();toast("Guardado en la bandeja de entrada");return true
}
function togglePriority(id){
 const t=tasks.find(x=>x.id===id&&!x.done);if(!t)return;
 const before=t.priority;t.priority=before==="high"?"normal":"high";
 if(!save()){t.priority=before;return}render();toast(t.priority==="high"?"Marcada como importante":"Prioridad normal")
}
function moveTask(id,date){
 const t=tasks.find(x=>x.id===id&&!x.done);if(!t||!validDate(date))return;
 const before=t.date;t.date=date;
 if(!save()){t.date=before;return}render();toast(date===today()?"Tarea movida a hoy":date===addDays(today(),1)?"Tarea movida a mañana":"Fecha actualizada")
}
function inboxForm(){
 return '<form id="inboxForm" class="inbox-form"><input id="inboxInput" maxlength="200" placeholder="Apunta algo para después…" aria-label="Añadir a la bandeja de entrada" autocomplete="off" required><button type="submit" class="inbox-add" aria-label="Guardar sin fecha">'+icon("plus")+'</button></form>'
}
function inboxPanel(items){
 const pending=filtered(items);
 return '<section class="inbox-panel"><div class="inbox-head"><div class="section-icon inbox-icon">'+icon("inbox")+'</div><div><h2>Bandeja de entrada</h2><p>'+pending.length+(pending.length===1?" tarea sin fecha":" tareas sin fecha")+'</p></div></div>'+inboxForm()+(pending.length?list(pending,"",true):'<p class="inbox-hint">Guarda lo que se te ocurra y decide más tarde cuándo hacerlo.</p>')+'</section>'
}
function renderToday(){
 const d=today(),nowTasks=tasks.filter(t=>t.date===d),done=nowTasks.filter(t=>t.done).length,total=nowTasks.length,overdue=tasks.filter(t=>!t.done&&t.date&&t.date<d),later=tasks.filter(t=>!t.done&&t.date>d&&t.date<=addDays(d,7)),inbox=tasks.filter(t=>!t.done&&!t.date);
 const priorities=filtered([...nowTasks,...overdue].filter(t=>!t.done&&t.priority==="high")),priorityIds=new Set(priorities.map(t=>t.id)),otherToday=nowTasks.filter(t=>!priorityIds.has(t.id)),otherOverdue=overdue.filter(t=>!priorityIds.has(t.id));
 const add='<button class="text-btn" data-new="'+d+'">Añadir</button>';
 return '<div class="overview"><div class="progress-ring" style="--progress:'+(total?done/total*100:0)+'%"><div>'+done+'/'+total+'</div></div><div class="overview-copy"><h2>'+(!total?"Un nuevo día":done===total?"¡Todo hecho por hoy!":"Tu día de un vistazo")+'</h2><p>'+(!total?"Añade lo que necesites hacer.":(total-done)+' '+(total-done===1?"tarea pendiente":"tareas pendientes")+' hoy.')+'</p></div></div>'+
 '<div class="today-filters">'+catPills()+'</div>'+
 (priorities.length?'<div class="focus-heading"><div class="section-icon focus-icon">'+icon("star")+'</div><h2>Prioridades de hoy</h2>'+(priorities.some(t=>t.date===d)&&!filtered(otherToday).length?add:"")+'</div>'+list(priorities,"","overdue"):"")+
 (filtered(otherToday).length||!priorities.some(t=>t.date===d)?section(priorities.some(t=>t.date===d)?"Otras tareas de hoy":"Hoy",list(otherToday,"No tienes otras tareas para hoy."),add):"")+
 PlannerGoogle.homePanel()+
 (filtered(otherOverdue).length?section("Pendientes de otros días",list(otherOverdue,"",true)):"")+
 inboxPanel(inbox)+
 PlannerGym.homePanel()+PlannerHealth.homePanel()+shoppingPreview()+section("Próximos 7 días",list(later,"No hay tareas próximas."),'<button class="text-btn" data-open-week>Ver semana</button>')
}
function weekStart(d=selected){return addDays(d,-(fromKey(d).getDay()+6)%7)}
function weekRange(){const start=weekStart(),end=addDays(start,6);return {start,end}}
function calendarSwitch(){return '<div class="calendar-switch"><div class="calendar-segment" aria-label="Tipo de vista"><button data-cal-mode="month" aria-pressed="'+(calendarMode==="month")+'" class="'+(calendarMode==="month"?"active":"")+'">'+icon("calendar")+' Mes</button><button data-cal-mode="week" aria-pressed="'+(calendarMode==="week")+'" class="'+(calendarMode==="week"?"active":"")+'">'+icon("tasks")+' Semana</button></div><button class="text-btn" data-cal-today>Hoy</button></div>'}
function renderWeek(){const {start,end}=weekRange(),days=Array.from({length:7},(_,i)=>addDays(start,i)),pending=tasks.filter(t=>!t.done&&t.date>=start&&t.date<=end).length;return '<div class="week-head"><button class="icon-btn" data-week="-1" aria-label="Semana anterior">'+icon("left")+'</button><div><h2>'+esc(fmt(start,{day:"numeric",month:"short"})+" – "+fmt(end,{day:"numeric",month:"short",year:"numeric"}))+'</h2><p>'+pending+' '+(pending===1?"tarea pendiente":"tareas pendientes")+'</p></div><button class="icon-btn" data-week="1" aria-label="Semana siguiente">'+icon("right")+'</button></div><div class="week-google">'+PlannerGoogle.weekStatus()+'</div><div class="week-list">'+days.map(d=>{const local=tasks.filter(t=>t.date===d).sort(taskSort),items=PlannerGoogle.weekItems(d);return '<section class="week-day '+(d===today()?"current":"")+'"><div class="week-day-head"><div class="week-date"><strong>'+fromKey(d).getDate()+'</strong><span>'+esc(fmt(d,{weekday:"short"}))+'</span></div><div class="week-day-info"><h3>'+esc(fmt(d,{weekday:"long"}))+'</h3><span>'+esc(fmt(d,{day:"numeric",month:"long"}))+'</span></div><div class="week-day-badges">'+(PlannerGym.status(d)==="yes"?'<span class="week-gym" title="Entrené">'+icon("dumbbell")+'</span>':"")+(PlannerHealth.statusLabel(d)?'<span class="week-health" title="Registro de salud">'+icon("health")+'</span>':"")+'</div><button class="icon-btn week-add" data-new="'+d+'" aria-label="Añadir tarea el '+esc(fmt(d))+'">'+icon("plus")+'</button><button class="icon-btn week-detail" data-week-detail="'+d+'" aria-label="Abrir día '+esc(fmt(d))+'">'+icon("right")+'</button></div>'+(local.length||items?'<div class="week-items">'+local.map(t=>taskCard(t)).join("")+items+'</div>':'<p class="week-empty">Sin tareas ni citas cargadas</p>')+'</section>'}).join("")+'</div>'}
function renderCalendar(){if(calendarMode==="week")return calendarSwitch()+renderWeek();return calendarSwitch()+renderMonth()}
function renderMonth(){
 let start=new Date(month),offset=(start.getDay()+6)%7;start.setDate(start.getDate()-offset);
 let days=Array.from({length:42},(_,i)=>{let d=addDays(start,i),dt=fromKey(d), cls="day"+(dt.getMonth()!==month.getMonth()?" other":"")+(d===today()?" today":"")+(d===selected?" selected":"")+(PlannerGym.status(d)==="yes"?" gym-trained":PlannerGym.status(d)==="no"?" gym-not-trained":"");return '<button class="'+cls+'" data-day="'+d+'" aria-label="'+esc(fmt(d,{weekday:"long",day:"numeric",month:"long",year:"numeric"})+PlannerGym.statusLabel(d)+PlannerHealth.statusLabel(d))+'" aria-pressed="'+(d===selected)+'">'+dt.getDate()+(tasks.some(t=>t.date===d&&!t.done)?'<span class="day-dot"></span>':'')+(PlannerGoogle.hasEvent(d)?'<span class="gcal-dot"></span>':'')+PlannerGym.dayBadge(d)+PlannerHealth.dayBadge(d)+'</button>'}).join("");
 return '<div class="calendar"><div class="calendar-head"><button class="icon-btn" data-month="-1" aria-label="Mes anterior">'+icon("left")+'</button><h2>'+esc(fmt(month,{month:"long",year:"numeric"}))+'</h2><button class="icon-btn" data-month="1" aria-label="Mes siguiente">'+icon("right")+'</button></div><div class="calendar-grid">'+["L","M","X","J","V","S","D"].map(x=>'<div class="dow">'+x+'</div>').join("")+days+'</div><div class="calendar-legend"><span><i></i>Tareas</span><span><i class="google"></i>Google Calendar</span><span><i class="gym-legend-trained">✓</i>Entrené</span><span><i class="gym-legend-no">–</i>No fui</span><span><i class="health-legend-dot"></i>Salud</span></div></div>'+
 PlannerHealth.calendarPanel(selected)+PlannerGym.calendarPanel(selected,dayKey(month).slice(0,7))+section(fmt(selected,{weekday:"long",day:"numeric",month:"long"}),list(tasks.filter(t=>t.date===selected),"No hay tareas para este día."),'<button class="text-btn" data-new="'+selected+'">Añadir</button>')+PlannerGoogle.dayPanel(selected)
}
function matchingTasks(){
 const q=clean(query);
 return tasks.filter(t=>(taskFilter==="all"||(taskFilter==="inbox"?!t.done&&!t.date:taskFilter==="priority"?!t.done&&t.priority==="high":t.done===(taskFilter==="done")))&&(!q||clean(t.title+" "+t.notes+" "+CATS[t.category].label).includes(q)))
}
function renderTasks(){
 const items=matchingTasks();
 return '<div class="search">'+icon("search")+'<input id="taskSearch" type="search" placeholder="Buscar tareas" value="'+esc(query)+'" aria-label="Buscar tareas"></div><div class="pills">'+[["pending","Pendientes"],["all","Todas"],["priority","Importantes"],["inbox","Sin fecha"],["done","Completadas"]].map(([k,l])=>'<button class="pill '+(taskFilter===k?"active":"")+'" data-filter="'+k+'">'+l+'</button>').join("")+'</div>'+catPills()+
 (taskFilter==="inbox"?inboxForm():"")+'<div class="section-title"><h2>Tareas</h2><span class="count">'+filtered(items).length+' resultados</span></div><div id="searchResults">'+list(items,"No hay tareas que coincidan.",taskFilter==="inbox")+'</div>'
}
function renderSettings(){
 return '<div class="settings">'+PlannerBackup.panel()+PlannerSync.panel()+PlannerGoogle.settingsPanel()+'<section class="sync-panel"><div class="sync-head"><span class="section-icon sync-icon">'+icon("lock")+'</span><div><h2>Cuenta privada</h2><p>Acceso con Supabase · independiente de ChatGPT</p></div></div><button class="secondary" data-auth-signout>Cerrar sesión</button></section>'+[
 ["install","phone","Instalar en iPhone","Añade la agenda a tu pantalla de inicio."],
 ["export","download","Exportar JSON básico (sin cifrar)","Solo tareas, compra y asistencia al gimnasio. Para trasladar todo de forma privada, usa Copia integral."],
 ["import","upload","Importar JSON antiguo","Recupera una copia básica anterior; no borra los datos actuales."],
 ["weather","pin",weatherEnabled?"Desactivar tiempo por ubicación":"Activar tiempo por ubicación",weatherEnabled?"Deja de consultar el tiempo automáticamente.":"Consulta el tiempo con tu ubicación aproximada mediante Open-Meteo."],
 ["info","info","Almacenamiento y recordatorios","Las tareas, la compra, el registro y las rutinas del gimnasio y el diario de salud se guardan en este dispositivo y, si vinculas la agenda, en la nube cifrada. Las citas de Google se guardan en tu cuenta de Calendar; los avisos dependen de la configuración de Google Calendar e iPhone."]
 ].map(([id,ico,title,desc])=>'<button class="settings-item" data-setting="'+id+'">'+icon(ico)+'<div><strong>'+title+'</strong><p>'+desc+'</p></div></button>').join("")+'</div>'
}
function render(){const inboxDraft=$("inboxInput")?.value||"",inboxFocused=document.activeElement?.id==="inboxInput";const shoppingDraft=$("shoppingInput")?.value||"";const shoppingFocused=document.activeElement?.id==="shoppingInput";navRender();const now=new Date();$("dateText").textContent=fmt(now,{weekday:"long",day:"numeric",month:"long"});$("pageTitle").textContent={today:"Mi agenda",calendar:"Calendario",tasks:"Mis tareas",shopping:"Lista de la compra",health:"Salud",settings:"Ajustes"}[view];$("dayHero").classList.toggle("hidden",view!=="today");document.querySelector(".topbar").classList.toggle("hidden",view==="today");document.querySelector(".voice-card").classList.toggle("hidden",view==="health");$("readSummary").classList.toggle("hidden",view==="health");$("heroDay").textContent=fmt(now,{weekday:"long"});$("heroDate").textContent=fmt(now,{day:"numeric",month:"short",year:"numeric"});$("view").innerHTML={today:renderToday,calendar:renderCalendar,tasks:renderTasks,shopping:renderShopping,health:PlannerHealth.renderPage,settings:renderSettings}[view]();$("addBtn").setAttribute("aria-label",view==="shopping"?"Añadir producto":view==="health"?"Registrar salud":"Añadir tarea");renderWeather();if($("shoppingInput")&&shoppingDraft){$("shoppingInput").value=shoppingDraft;if(shoppingFocused)$("shoppingInput").focus()}if($("inboxInput")&&inboxDraft){$("inboxInput").value=inboxDraft;if(inboxFocused)$("inboxInput").focus()}PlannerGoogle.ensureFresh();PlannerGym.ensure();PlannerSync.queue()}
function openTask(t=null,d=undefined){editing=t?.id||null;$("formTitle").textContent=t?"Editar tarea":"Nueva tarea";$("title").value=t?.title||"";$("date").value=t?.date??(d===undefined?(view==="calendar"?selected:today()):d);$("time").value=t?.time||"";$("category").value=t?.category||"personal";$("priority").value=t?.priority||"normal";$("repeat").value=t?.repeat||"none";$("notes").value=t?.notes||"";$("deleteTask").classList.toggle("hidden",!editing);$("icsTask").classList.toggle("hidden",!editing);$("formNote").textContent=t?.suggested?"He interpretado tu mensaje. Revisa la fecha, hora y categoría antes de guardar.":"";$("taskDialog").showModal()}
$("category").innerHTML=Object.entries(CATS).map(([k,c])=>'<option value="'+k+'">'+c.label+'</option>').join("");
$("taskForm").addEventListener("submit",e=>{e.preventDefault();const wantsReminder=e.submitter?.id==="saveTaskReminder";const title=trim($("title").value),date=$("date").value,time=$("time").value,repeat=$("repeat").value;if(!title){$("title").focus();return}if(!date&&(time||repeat!=="none"||wantsReminder)){$("formNote").textContent="Añade una fecha si quieres asignar una hora o repetir la tarea.";return}const old=tasks.find(t=>t.id===editing);const task=normalizeTask({...old,id:editing||uid(),title,date,time,category:$("category").value,priority:$("priority").value,repeat,notes:$("notes").value});if(old)tasks=tasks.map(t=>t.id===editing?task:t);else tasks.push(task);const ok=save();$("taskDialog").close();if(ok)toast(old?"Tarea actualizada":"Tarea guardada");render();if(ok&&wantsReminder)PlannerGoogle.openTaskReminder(task)});
$("deleteTask").addEventListener("click",()=>{if(editing&&confirm("¿Eliminar esta tarea?")){tasks=tasks.filter(t=>t.id!==editing);const ok=save();$("taskDialog").close();render();if(ok)toast("Tarea eliminada")}});
function toggle(id){const t=tasks.find(x=>x.id===id);if(!t)return;t.done=!t.done;if(t.done&&t.repeat!=="none"&&t.date){const days=t.repeat==="daily"?1:7;let date=addDays(t.date,days);while(date<today())date=addDays(date,days);if(!tasks.some(x=>x.parent===t.id)){tasks.push({...t,id:uid(),parent:t.id,date,done:false,created:Date.now()})}}else if(!t.done){tasks=tasks.filter(x=>!(x.parent===t.id&&!x.done))}const ok=save();render();if(ok)toast(t.done?"Tarea completada":"Tarea pendiente")}
function downloadFile(name,type,content){const a=document.createElement("a"),url=URL.createObjectURL(new Blob([content],{type}));a.href=url;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),2000)}
const icsEscape=s=>String(s).replace(/\\/g,"\\\\").replace(/\r?\n/g,"\\n").replace(/,/g,"\\,").replace(/;/g,"\\;");
function exportCalendar(t){if(!t.date){toast("Añade una fecha antes de exportar.");return}let d=t.date.replace(/-/g,""),start=t.time?("DTSTART:"+d+"T"+t.time.replace(":","")+"00"):"DTSTART;VALUE=DATE:"+d;let end=t.time?"":"DTEND;VALUE=DATE:"+addDays(t.date,1).replace(/-/g,"");let lines=["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//My Personal Planner//ES","CALSCALE:GREGORIAN","BEGIN:VEVENT","UID:"+t.id+"@my-planner","DTSTAMP:"+new Date().toISOString().replace(/[-:]|\.\d{3}/g,""),start,end,"SUMMARY:"+icsEscape(t.title),"DESCRIPTION:"+icsEscape(t.notes||CATS[t.category].label),t.repeat==="daily"?"RRULE:FREQ=DAILY":t.repeat==="weekly"?"RRULE:FREQ=WEEKLY":"","END:VEVENT","END:VCALENDAR"].filter(Boolean);downloadFile("recordatorio.ics","text/calendar;charset=utf-8",lines.join("\r\n")+"\r\n");toast("Archivo de calendario preparado")}
$("icsTask").addEventListener("click",()=>{const t=tasks.find(t=>t.id===editing);if(t)exportCalendar(t)});
function setting(s){if(s==="install")$("installDialog").showModal();if(s==="export")downloadFile("my-planner-"+today()+".json","application/json",JSON.stringify({version:3,tasks,shopping,gym:PlannerGym.exportMarks()},null,2));if(s==="import")$("importFile").click();if(s==="weather"){if(weatherEnabled){setWeatherEnabled(false);render();toast("Ubicación meteorológica desactivada")}else{switchView("today");refreshWeather(true)}}if(s==="info")toast("Puedes vincular una copia cifrada en Ajustes o exportar copias de seguridad.")}
$("importFile").addEventListener("change",async e=>{try{const json=JSON.parse(await e.target.files[0].text());if(!Array.isArray(json.tasks))throw Error();const imported=json.tasks.filter(t=>t&&typeof t==="object").map(normalizeTask).filter(t=>t.title);const map=new Map(tasks.map(t=>[t.id,t]));for(const t of imported)if(!map.has(t.id))map.set(t.id,t);tasks=Array.from(map.values());let shopOk=true;if(Array.isArray(json.shopping)){const shopMap=new Map(shopping.map(t=>[t.id,t]));for(const t of json.shopping.filter(t=>t&&typeof t==="object").map(normalizeShop).filter(t=>t.title))if(!shopMap.has(t.id))shopMap.set(t.id,t);shopping=Array.from(shopMap.values());shopOk=saveShop()}const ok=save()&&shopOk&&PlannerGym.importMarks(json.gym);render();if(ok)toast("Copia importada") }catch{toast("No se ha podido leer esta copia")}finally{e.target.value=""}});
$("view").addEventListener("input",e=>{if(e.target.id!=="taskSearch")return;query=e.target.value;const items=matchingTasks();$("searchResults").innerHTML=list(items,"No hay tareas que coincidan.",taskFilter==="inbox");document.querySelector(".count").textContent=filtered(items).length+" resultados"});
document.addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;const d=b.dataset;if(d.nav)switchView(d.nav);if(d.cat){catFilter=d.cat;render()}if(d.filter){taskFilter=d.filter;render()}if(d.toggle)toggle(d.toggle);if(d.priorityTask)togglePriority(d.priorityTask);if(d.moveTask)moveTask(d.moveTask,d.moveDate);if(d.edit){const t=tasks.find(t=>t.id===d.edit);if(t)openTask(t)}if(d.new)openTask(null,d.new);if("openWeek" in d){calendarMode="week";selected=today();month=fromKey(selected);month.setDate(1);switchView("calendar")}if(d.calMode){calendarMode=d.calMode;render()}if("calToday" in d){selected=today();month=fromKey(selected);month.setDate(1);render()}if(d.week){selected=addDays(selected,Number(d.week)*7);month=fromKey(selected);month.setDate(1);render()}if(d.weekDetail){selected=d.weekDetail;month=fromKey(selected);month.setDate(1);calendarMode="month";render();document.querySelector(".health-quick")?.scrollIntoView({block:"start",behavior:"smooth"})}if(d.day){selected=d.day;month=fromKey(selected);month.setDate(1);render()}if(d.month){month.setMonth(month.getMonth()+Number(d.month));selected=dayKey(month);render()}if(d.setting)setting(d.setting);if(d.weather)refreshWeather(true);if("shopVoice" in d)openVoice("shopping");if(d.shopToggle){const t=shopping.find(t=>t.id===d.shopToggle);if(t){t.done=!t.done;saveShop();render()}}if(d.shopEdit){const t=shopping.find(t=>t.id===d.shopEdit);if(t){const text=prompt("Editar producto",t.title);if(text!==null&&trim(text)){t.title=trim(text).slice(0,120);saveShop();render()}}}if(d.shopDelete){shopping=shopping.filter(t=>t.id!==d.shopDelete);saveShop();render();toast("Producto eliminado")}if("shopClear" in d&&confirm("¿Quitar de la lista todos los productos comprados?")){shopping=shopping.filter(t=>!t.done);saveShop();render()}if(b.classList.contains("close")){const dialog=b.closest("dialog");if(dialog?.open)dialog.close()}});
$("view").addEventListener("submit",e=>{if(e.target.id==="inboxForm"){e.preventDefault();if(captureInbox($("inboxInput").value))$("inboxInput")?.focus();return}if(e.target.id!=="shoppingForm")return;e.preventDefault();const input=$("shoppingInput"),value=input.value;input.value="";if(addShopping(value))$("shoppingInput")?.focus();else if($("shoppingInput"))$("shoppingInput").value=value});
$("addBtn").addEventListener("click",()=>{if(view==="shopping"){$("shoppingInput")?.focus()}else if(view==="health")PlannerHealth.open(today());else openTask()});$("installSide").addEventListener("click",()=>setting("install"));
function interpret(message,base=today()){
 const orig=trim(message).replace(/[.!?]+$/,""),s=clean(orig);let date="",time="",repeat="none",priority=/\b(urgente|importante|prioritario|prioritaria)\b/.test(s)?"high":"normal";let remove=[];
 const match=(re,handler)=>{let m=re.exec(s);if(m){handler(m);remove.push([m.index,m.index+m[0].length]);return true}return false};
 const wk=["domingo","lunes","martes","miercoles","jueves","viernes","sabado"],mo=["enero","febrero","marzo","abril","mayo","junio","julio","agosto","septiembre","octubre","noviembre","diciembre"];
 function nextWeekday(name){let idx=wk.indexOf(name),cur=fromKey(base).getDay();return addDays(base,(idx-cur+7)%7||7)}
 match(/\b(cada dia|todos los dias|diariamente)\b/,()=>{repeat="daily";date=base});
 match(/\b(cada semana|semanalmente)\b/,()=>{repeat="weekly";date=base});
 match(/\b(?:cada|todos los|todas las)\s+(lunes|martes|miercoles|jueves|viernes|sabados?|domingos?)\b/,m=>{repeat="weekly";date=nextWeekday(m[1]==="sabados"?"sabado":m[1]==="domingos"?"domingo":m[1])});
 const numbers={una:1,uno:1,dos:2,tres:3,cuatro:4,cinco:5,seis:6,siete:7,ocho:8,nueve:9,diez:10,once:11,doce:12,trece:13,catorce:14,quince:15,dieciseis:16,diecisiete:17,dieciocho:18,diecinueve:19,veinte:20};
 const num=x=>numbers[x]??Number(x);
 if(!match(/\bpasado manana\b/,()=>date=addDays(base,2))&&!match(/(?<!de la )\bmanana\b/,()=>date=addDays(base,1))&&!match(/\bhoy\b/,()=>date=base)&&!match(/\bdentro de (\d+|uno|dos|tres|cuatro|cinco|seis|siete) dias?\b/,m=>date=addDays(base,num(m[1])))){
   if(!match(/\b(?:el\s+)?(\d{1,2})\s+de\s+(enero|febrero|marzo|abril|mayo|junio|julio|agosto|septiembre|octubre|noviembre|diciembre)(?:\s+de\s+(\d{4}))?\b/,m=>{let y=Number(m[3])||fromKey(base).getFullYear(),d=y+"-"+String(mo.indexOf(m[2])+1).padStart(2,"0")+"-"+m[1].padStart(2,"0");if(!m[3]&&d<base)d=(y+1)+d.slice(4);if(validDate(d))date=d})&&!match(/\b(\d{1,2})[/-](\d{1,2})(?:[/-](\d{2,4}))?\b/,m=>{let y=m[3]?Number(m[3])+(m[3].length===2?2000:0):fromKey(base).getFullYear(),d=y+"-"+m[2].padStart(2,"0")+"-"+m[1].padStart(2,"0");if(!m[3]&&d<base)d=(y+1)+d.slice(4);if(validDate(d))date=d})){
      if(repeat!=="weekly"||!date)match(/\b(?:el\s+|este\s+|proximo\s+)?(lunes|martes|miercoles|jueves|viernes|sabado|domingo)\b/,m=>date=nextWeekday(m[1]));
   }
 }
 match(/\b(?:a la(?:s)?\s+)(\d{1,2}|una|uno|dos|tres|cuatro|cinco|seis|siete|ocho|nueve|diez|once|doce|trece|catorce|quince|dieciseis|diecisiete|dieciocho|diecinueve|veinte)(?::(\d{2})|\s+y\s+(media|cuarto))?(?:\s+de la\s+(manana|tarde|noche))?\b/,m=>{let h=num(m[1]),min=m[2]?+m[2]:m[3]==="media"?30:m[3]==="cuarto"?15:0;if((m[4]==="tarde"||m[4]==="noche")&&h<12)h+=12;if(m[4]==="manana"&&h===12)h=0;if(h<24&&min<60)time=String(h).padStart(2,"0")+":"+String(min).padStart(2,"0")});
 if(!time)match(/\b([01]?\d|2[0-3]):([0-5]\d)\b/,m=>time=m[1].padStart(2,"0")+":"+m[2]);
 if(time&&!date)date=base;
 let category="personal";if(/\b(oposiciones|tema|topic|estudiar|simulacro|temario|repasar)\b/.test(s))category="oposiciones";else if(/\b(gimnasio|entrenar|entrenamiento|pesas|cardio)\b/.test(s))category="gimnasio";else if(/\b(hijos|ninos|familia|pediatra|colegio)\b/.test(s))category="familia";else if(/\b(examen|examenes|corregir|instituto|clase|clases|bachillerato|eso|alumnos|reunion|tutoria|aules|pdc)\b/.test(s))category="instituto";
 let chars=Array.from(orig); // Spanish accent normalization preserves ordinary character positions.
 for(const [a,b] of remove)for(let i=a;i<b;i++)chars[i]=" ";
 let title=chars.join("").replace(/^\s*(?:recu[eé]rdame|ap[uú]ntame|apunta|an[oó]tame|anota|recordar|tengo que|necesito)\s*(?:que\s+)?/i,"").replace(/^\s*(?:que|debo|tengo que)\s+/i,"").replace(/\s+/g," ").replace(/^[\s,.:;]+|[\s,.:;]+$/g,"");
 if(title)title=title[0].toUpperCase()+title.slice(1);else title=orig;
 return {title,date,time,category,priority,repeat,notes:"",suggested:true};
}
function openVoice(mode=view==="shopping"?"shopping":"task"){voiceMode=mode;$("transcript").value="";$("micStatus").textContent="Pulsa para hablar";$("voiceTitle").textContent=mode==="shopping"?"Dicta tu compra":"Dicta tu recordatorio";$("transcript").placeholder=mode==="shopping"?"Leche, huevos y pan":"Recuérdame mañana a las 10 llamar al banco";$("interpret").textContent=mode==="shopping"?"Añadir a la compra":"Preparar tarea";$("voiceShop").classList.toggle("hidden",mode==="shopping");$("voiceDialog").showModal()}
$("voiceBtn").addEventListener("click",()=>openVoice());
$("startMic").addEventListener("click",()=>{if(listening){recognition?.stop();return}const Speech=window.SpeechRecognition||window.webkitSpeechRecognition;if(!Speech){$("micStatus").textContent="Usa el micrófono del teclado para dictar.";$("transcript").focus();return}try{recognition=new Speech();recognition.lang="es-ES";recognition.interimResults=true;recognition.continuous=false;recognition.onstart=()=>{listening=true;$("startMic").classList.add("listening");$("micStatus").textContent="Escuchando…"};recognition.onresult=e=>{$("transcript").value=Array.from(e.results).map(r=>r[0].transcript).join(" ")};recognition.onerror=e=>{$("micStatus").textContent="No se ha podido activar el micrófono. Dicta con el teclado."};recognition.onend=()=>{listening=false;$("startMic").classList.remove("listening");if($("micStatus").textContent==="Escuchando…")$("micStatus").textContent="Revisa el texto"};recognition.start()}catch{$("micStatus").textContent="Dicta usando el micrófono del teclado.";$("transcript").focus()}});
$("voiceDialog").addEventListener("close",()=>{if(listening)recognition?.stop()});
function voiceToShopping(){const text=trim($("transcript").value);if(!text){$("transcript").focus();return}if(addShopping(text)){$("voiceDialog").close();if(view!=="shopping")switchView("shopping")}}
$("voiceShop").addEventListener("click",voiceToShopping);
$("interpret").addEventListener("click",()=>{const text=trim($("transcript").value);if(!text){$("transcript").focus();return}if(voiceMode==="shopping"||/\blista\s+de\s+(?:la\s+)?compra\b|\b(?:anade|apunta|agrega|pon|mete)\b.*\b(?:a|en)\s+la\s+compra\b|^\s*(?:me|nos)\s+faltan?\b/.test(clean(text))){voiceToShopping();return}let t=interpret(text);$("voiceDialog").close();openTask(t);$("formTitle").textContent="Revisar recordatorio"});
$("readSummary").addEventListener("click",()=>{const pending=tasks.filter(t=>!t.done&&t.date===today());let text=pending.length?"Hoy tienes "+pending.length+" tareas pendientes. "+pending.map(t=>t.title+(t.time?" a las "+t.time:"")).join(". "):"Hoy no tienes tareas pendientes.";const appointments=PlannerGoogle.summaryToday();if(appointments.length)text+=". Según la última consulta de Google Calendar, tienes estas citas: "+appointments.join(". ");if(!("speechSynthesis" in window)){toast(text);return}try{speechSynthesis.cancel();let u=new SpeechSynthesisUtterance(text);u.lang="es-ES";speechSynthesis.speak(u)}catch{toast(text)}});
$("heroRead").addEventListener("click",()=>$("readSummary").click());
rotateHero();PlannerHealth.init();PlannerGoogle.init();PlannerGym.init();PlannerSync.init();PlannerBackup.init();if(!storageOkay)toast("No se pudo acceder al almacenamiento local.");if(weatherEnabled)refreshWeather();
window.addEventListener("focus",()=>{if(view==="today")render();if(weatherEnabled)refreshWeather()});
document.addEventListener("visibilitychange",()=>{if(document.hidden){heroWasHidden=true;return}resumeHero();if(view==="today")render();if(weatherEnabled)refreshWeather()});
window.addEventListener("pagehide",()=>{heroWasHidden=true});
window.addEventListener("pageshow",e=>{if(e.persisted&&!document.hidden)resumeHero()});
if("serviceWorker" in navigator){navigator.serviceWorker.register("./sw.js").catch(()=>{})}
