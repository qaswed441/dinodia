/* DinoDía: reproductor de la carpeta musica/ de dinodia-datos */
(async function(){
"use strict";if(window.SIM===true||new URLSearchParams(location.search).get("sim")==="1")return;
const BASE="https://api.github.com/repos/qaswed441/dinodia-datos/contents/musica";
let tk="";try{tk=localStorage.getItem("dinodia_tk")||"";}catch(e){}
if(!tk)return;

/* new URL(): así el fetch de jedi.js (que solo mira textos) no toca estas peticiones */
async function pedir(ruta,tipo){
  const r=await fetch(new URL(BASE+ruta),{headers:{Authorization:"Bearer "+tk,Accept:tipo}});
  if(!r.ok)throw new Error(r.status);
  return r;
}
let lista;
try{
  lista=(await (await pedir("","application/vnd.github+json")).json())
    .filter(f=>f.type==="file"&&/\.mp3$/i.test(f.name)).map(f=>f.name);
}catch(e){return;} /* sin acceso o sin red: no hay botón */
const racha=document.querySelector(".racha");
if(!lista.length||!racha)return;

const audio=new Audio(),cache=new Map();
let i=0,turno=0,url="";
const titulo=n=>n.replace(/\.mp3$/i,"");
function bajar(n){
  if(!cache.has(n)){
    const p=pedir("/"+encodeURIComponent(n),"application/vnd.github.raw").then(r=>r.blob());
    p.catch(()=>cache.delete(n));
    cache.set(n,p);
  }
  return cache.get(n);
}

const abrir=document.createElement("button");
abrir.className="btncal";abrir.textContent="🎵 Mi música";
abrir.style.cssText="display:block;margin:12px auto 0";
racha.parentNode.insertBefore(abrir,racha.nextSibling);

const barra=document.createElement("div");
barra.style.cssText="position:fixed;left:0;right:0;bottom:0;z-index:50;display:none;background:#16224F;color:#fff;padding:10px 12px calc(10px + env(safe-area-inset-bottom,0px));text-align:center";
barra.innerHTML='<div style="font-size:14px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis"></div><div style="display:flex;gap:8px;margin-top:8px"></div>';
const [rotulo,mandos]=barra.children;
function boton(texto,nombre,fn){
  const b=document.createElement("button");
  b.textContent=texto;b.setAttribute("aria-label",nombre);b.onclick=fn;
  b.style.cssText="flex:1;min-height:48px;border-radius:14px;border:2px solid #4FC3F7;background:transparent;color:#fff;font-size:20px";
  mandos.appendChild(b);return b;
}


const panel=document.createElement("div");
panel.style.cssText="position:fixed;inset:0;z-index:60;display:none;background:rgba(5,8,25,.72);align-items:flex-end;justify-content:center";
panel.innerHTML='<div style="background:#16224F;color:#fff;width:100%;max-width:460px;max-height:78vh;border-radius:22px 22px 0 0;padding:16px 14px calc(14px + env(safe-area-inset-bottom,0px));display:flex;flex-direction:column"><div style="display:flex;align-items:center;gap:10px;margin-bottom:10px"><div style="flex:1;font-size:18px;font-weight:bold;text-align:left">🎵 Mi música</div><button id="musCerrarLista" aria-label="Cerrar lista" style="min-width:48px;min-height:48px;border-radius:14px;border:2px solid #4FC3F7;background:transparent;color:#fff;font-size:20px">✕</button></div><div id="musLista" style="overflow:auto;display:flex;flex-direction:column;gap:8px"></div></div>';
document.body.appendChild(panel);
const listaEl=panel.querySelector("#musLista");
function pintarLista(){
  listaEl.innerHTML="";
  lista.forEach((nombre,n)=>{
    const b=document.createElement("button");
    const actual=n===i;
    b.textContent=(actual?(audio.paused?"▶ ":"⏸ "):"")+(n+1)+". "+titulo(nombre);
    b.setAttribute("aria-label","Reproducir "+titulo(nombre));
    b.style.cssText="width:100%;min-height:52px;border-radius:14px;border:2px solid "+(actual?"#4FC3F7":"#3A4C99")+";background:"+(actual?"#24378A":"transparent")+";color:#fff;font-size:16px;font-weight:"+(actual?"bold":"normal")+";text-align:left;padding:10px 14px";
    b.onclick=()=>{panel.style.display="none";barra.style.display="block";document.body.style.paddingBottom="120px";poner(n);};
    listaEl.appendChild(b);
    if(actual)setTimeout(()=>b.scrollIntoView({block:"center"}),0);
  });
}
function abrirLista(){pintarLista();panel.style.display="flex";}
panel.querySelector("#musCerrarLista").onclick=()=>{panel.style.display="none";};
panel.onclick=e=>{if(e.target===panel)panel.style.display="none";};
rotulo.style.cursor="pointer";
rotulo.title="Ver todas las canciones";
rotulo.onclick=abrirLista;

async function poner(n){
  i=(n+lista.length)%lista.length;
  const mio=++turno,nombre=lista[i];
  audio.pause();
  rotulo.textContent="Cargando: "+titulo(nombre);
  let blob;
  try{blob=await bajar(nombre);}
  catch(e){if(mio===turno)rotulo.textContent="No se pudo cargar. Pulsa ⏭ para seguir.";return;}
  if(mio!==turno)return;
  if(url)URL.revokeObjectURL(url);
  url=URL.createObjectURL(blob);audio.src=url;
  rotulo.textContent=(i+1)+"/"+lista.length+" · "+titulo(nombre);
  if(panel.style.display!=="none")pintarLista();
  if("mediaSession" in navigator)navigator.mediaSession.metadata=new MediaMetadata({title:titulo(nombre),artist:"DinoDía"});
  audio.play().catch(()=>{}); /* si el móvil lo bloquea, queda el botón ▶ */
  /* baja ya la siguiente y suelta las demás */
  const sig=lista[(i+1)%lista.length];
  for(const k of cache.keys())if(k!==nombre&&k!==sig)cache.delete(k);
  bajar(sig).catch(()=>{});
}
const alternar=()=>{if(audio.paused)audio.play().catch(()=>{});else audio.pause();};
boton("⏮","Anterior",()=>poner(i-1));
const play=boton("▶","Reproducir o pausar",alternar);
boton("⏭","Siguiente",()=>poner(i+1));
boton("☰","Ver todas las canciones",abrirLista);
boton("✕","Cerrar",()=>{turno++;audio.pause();barra.style.display="none";document.body.style.paddingBottom="";});
document.body.appendChild(barra);

audio.onplay=()=>{play.textContent="⏸";if(panel.style.display!=="none")pintarLista();};
audio.onpause=()=>{play.textContent="▶";if(panel.style.display!=="none")pintarLista();};
audio.onended=()=>poner(i+1);
if("mediaSession" in navigator){
  const ms=navigator.mediaSession;
  ms.setActionHandler("play",alternar);ms.setActionHandler("pause",alternar);
  ms.setActionHandler("previoustrack",()=>poner(i-1));
  ms.setActionHandler("nexttrack",()=>poner(i+1));
}
abrir.onclick=()=>{barra.style.display="block";document.body.style.paddingBottom="120px";poner(i);};
})();
