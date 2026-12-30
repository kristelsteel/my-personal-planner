"use strict";
window.PlannerTransport=(()=>{
 const HEX=/^[0-9a-f]{64}$/,REV=/^"[0-9a-f-]{36}"$/i,MAX_STATE=8*1024*1024,MAX_FILE=36*1024*1024;
 const BUCKET="planner-private-files";
 const response=(status,body=null,headers={})=>new Response(body,{status,headers});
 const json=(status,msg)=>response(status,JSON.stringify({message:msg}),{"Content-Type":"application/json"});
 const b64=raw=>{const b=new Uint8Array(raw.buffer||raw,raw.byteOffset||0,raw.byteLength);let text="";for(let i=0;i<b.length;i+=32768)text+=String.fromCharCode(...b.subarray(i,i+32768));return btoa(text)};
 const unb64=s=>{const binary=atob(s),b=new Uint8Array(binary.length);for(let i=0;i<b.length;i++)b[i]=binary.charCodeAt(i);return b};
 const validBytes=b=>b instanceof Uint8Array||b instanceof ArrayBuffer;
 async function errStatus(r){let status=r.status;try{const e=await r.clone().json(),code=String(e.statusCode||e.code||"");if(code==="404"||code==="NoSuchKey"||/not found/i.test(e.message||""))status=404;if(code==="409"||code==="23505"||/already exists|duplicate/i.test(e.message||""))status=409;if(code==="413")status=413}catch{}return status}
 async function state(c,opts){
  const uid=PlannerAuth.userId(),query="?owner_id=eq."+uid+"&vault_id=eq."+c.id,method=opts.method||"GET";
  if(method==="GET"){
   const r=await PlannerAuth.authorizedFetch("/rest/v1/planner_vault_states"+query+"&select=cipher,revision");
   if(!r.ok)return json(r.status,"No se pudo consultar la agenda");
   const rows=await r.json();if(!Array.isArray(rows)||!rows.length)return json(404,"No hay agenda sincronizada");
   const row=rows[0];if(typeof row.cipher!=="string"||row.cipher.length>11184900||!REV.test('"'+row.revision+'"'))return json(500,"Estado no válido");
   return response(200,unb64(row.cipher),{"ETag":'"'+row.revision+'"',"Content-Type":"application/octet-stream"})
  }
  if(method!=="PUT")return json(405,"Método no permitido");
  if(!validBytes(opts.body)||opts.body.byteLength<29||opts.body.byteLength>MAX_STATE)return json(413,"Copia demasiado grande");
  const revision=crypto.randomUUID(),cipher=b64(opts.body),headers={"Content-Type":"application/json",Prefer:"return=representation"};
  if(opts.headers?.["If-None-Match"]==="*"){
   const r=await PlannerAuth.authorizedFetch("/rest/v1/planner_vault_states",{method:"POST",headers,body:JSON.stringify({owner_id:uid,vault_id:c.id,cipher,revision})});
   if(!r.ok)return json(await errStatus(r)===409?412:r.status,"No se pudo crear");
   return response(204,null,{"ETag":'"'+revision+'"'})
  }
  const match=opts.headers?.["If-Match"];if(!REV.test(match||""))return json(428,"Falta revisión");
  const r=await PlannerAuth.authorizedFetch("/rest/v1/planner_vault_states"+query+"&revision=eq."+match.slice(1,-1),{method:"PATCH",headers,body:JSON.stringify({cipher,revision,updated_at:new Date().toISOString()})});
  if(!r.ok)return json(r.status,"No se pudo actualizar");
  const rows=await r.json();return rows.length===1?response(204,null,{"ETag":'"'+revision+'"'}):json(412,"Cambios simultáneos")
 }
 async function file(c,digest,opts){
  const uid=PlannerAuth.userId(),path=BUCKET+"/"+uid+"/"+c.id+"/"+digest,method=opts.method||"GET";
  if(method==="HEAD"||method==="GET"){
   const r=await PlannerAuth.authorizedFetch("/storage/v1/object/authenticated/"+path,{method});
   if(r.ok)return r;
   // Storage returns 400 for a missing object or inaccessible path. Neither exposes content.
   const status=await errStatus(r);return json(status===400&&method==="HEAD"?404:status,"No se pudo leer la rutina.")
  }
  if(method!=="PUT"||opts.headers?.["If-None-Match"]!=="*")return json(405,"Método no permitido");
  if(!validBytes(opts.body)||opts.body.byteLength<29||opts.body.byteLength>MAX_FILE)return json(413,"Rutina demasiado grande");
  const r=await PlannerAuth.authorizedFetch("/storage/v1/object/"+path,{method:"POST",headers:{"Content-Type":"application/octet-stream","cache-control":"no-store","x-upsert":"false"},body:opts.body});
  if(r.ok)return response(204);const status=await errStatus(r);return json(status===409?412:status,"No se pudo guardar la rutina")
 }
 async function request(c,part,opts={}){
  if(!HEX.test(c.id)||!PlannerAuth.userId())return json(401,"Inicia sesión");
  if(part==="state")return state(c,opts);
  const m=/^file\/([0-9a-f]{64})$/.exec(part);if(!m)return json(404,"Ruta no válida");
  return file(c,m[1],opts)
 }
 return {request};
})();
