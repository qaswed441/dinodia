/* DinoDía · sonidos sintetizados con WebAudio (sin archivos externos). Solo en index: en modo mini (registro/ver) no suena ni pinta botón. */
(function(){
"use strict";const SIM=(typeof window!=="undefined"&&window.SIM===true)||new URLSearchParams(location.search).get("sim")==="1";if(SIM)window.SIM=true;
if(window.JEDI_MINI)return;
const CLAVE=SIM?"dinodia_sim_sonidos":"dinodia_sonidos";
let activado=true;try{activado=localStorage.getItem(CLAVE)!=="0";}catch(e){}
let ctx=null,maestro=null,gesto=false;
const ult={dino:-1,jedi:-1};
function marcarGesto(){gesto=true;if(ctx&&ctx.state==="suspended")ctx.resume();}
document.addEventListener("pointerdown",marcarGesto,true);
document.addEventListener("keydown",marcarGesto,true);
function audio(){
  if(!activado||!gesto)return null;
  try{
    if(!ctx){const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return null;ctx=new AC();maestro=ctx.createGain();maestro.gain.value=0.55;maestro.connect(ctx.destination);}
    if(ctx.state==="suspended")ctx.resume();
    return ctx;
  }catch(e){return null;}
}
function envolvente(t,dur,vol){
  const g=ctx.createGain();g.gain.setValueAtTime(0.0001,t);
  g.gain.exponentialRampToValueAtTime(Math.max(vol,0.0002),t+Math.min(0.04,dur/4));
  g.gain.exponentialRampToValueAtTime(0.0001,t+dur);g.connect(maestro);return g;
}
function tono(o){
  const t=ctx.currentTime+(o.retraso||0),dur=o.dur||0.4;
  const osc=ctx.createOscillator();osc.type=o.tipo||"sine";
  osc.frequency.setValueAtTime(o.f0,t);
  if(o.f1)osc.frequency.exponentialRampToValueAtTime(Math.max(o.f1,1),t+dur);
  let nodo=osc;
  if(o.filtro){const f=ctx.createBiquadFilter();f.type=o.filtroTipo||"lowpass";f.frequency.setValueAtTime(o.filtro,t);if(o.filtro1)f.frequency.exponentialRampToValueAtTime(o.filtro1,t+dur);f.Q.value=o.q||0.8;osc.connect(f);nodo=f;}
  const g=envolvente(t,dur,o.vol||0.12);nodo.connect(g);
  if(o.temblor){const lfo=ctx.createOscillator(),lg=ctx.createGain();lfo.frequency.value=o.temblor;lg.gain.value=(o.vol||0.12)*0.55;lfo.connect(lg);lg.connect(g.gain);lfo.start(t);lfo.stop(t+dur+0.05);}
  if(o.vibrato){const lfo=ctx.createOscillator(),lg=ctx.createGain();lfo.frequency.value=o.vibrato;lg.gain.value=o.f0*0.04;lfo.connect(lg);lg.connect(osc.frequency);lfo.start(t);lfo.stop(t+dur+0.05);}
  osc.start(t);osc.stop(t+dur+0.05);
}
function ruido(o){
  const t=ctx.currentTime+(o.retraso||0),dur=o.dur||0.4;
  const len=Math.max(1,Math.floor(ctx.sampleRate*dur)),buf=ctx.createBuffer(1,len,ctx.sampleRate),d=buf.getChannelData(0);
  for(let i=0;i<len;i++)d[i]=(Math.random()*2-1)*(1-i/len);
  const src=ctx.createBufferSource();src.buffer=buf;
  const f=ctx.createBiquadFilter();f.type=o.filtroTipo||"lowpass";f.frequency.setValueAtTime(o.filtro||500,t);
  if(o.filtro1)f.frequency.exponentialRampToValueAtTime(o.filtro1,t+dur);f.Q.value=o.q||0.7;
  const g=envolvente(t,dur,o.vol||0.08);src.connect(f);f.connect(g);src.start(t);
}
function elegir(lista,clave){
  let i=Math.floor(Math.random()*lista.length);
  if(lista.length>1&&i===ult[clave])i=(i+1)%lista.length;
  ult[clave]=i;return lista[i];
}
const dinos=[
  function(){tono({tipo:"sawtooth",f0:95,f1:52,dur:0.95,vol:0.20,filtro:420,filtro1:180,temblor:17});ruido({dur:0.8,vol:0.07,filtro:320,filtro1:120});},
  function(){[0,0.16,0.32].forEach(r=>tono({tipo:"square",f0:145,f1:88,dur:0.15,vol:0.10,filtro:650,retraso:r,temblor:24}));},
  function(){tono({tipo:"sine",f0:680,f1:1120,dur:0.18,vol:0.10});tono({tipo:"sine",f0:820,f1:1280,dur:0.22,vol:0.10,retraso:0.20});},
  function(){tono({tipo:"sine",f0:74,f1:38,dur:0.28,vol:0.24});ruido({dur:0.18,vol:0.10,filtro:240});tono({tipo:"sawtooth",f0:120,f1:70,dur:0.45,vol:0.15,filtro:500,retraso:0.22,temblor:19});},
  function(){tono({tipo:"sawtooth",f0:215,f1:330,dur:0.55,vol:0.10,filtroTipo:"bandpass",filtro:750,filtro1:1150,q:2.2,vibrato:6});tono({tipo:"sawtooth",f0:330,f1:255,dur:0.35,vol:0.08,filtroTipo:"bandpass",filtro:1050,filtro1:700,q:2.2,retraso:0.5,vibrato:6});}
];
const jedis=[
  function(){tono({tipo:"sawtooth",f0:58,f1:185,dur:0.55,vol:0.13,filtro:1400,filtro1:2600});tono({tipo:"sine",f0:92,dur:0.85,vol:0.07,retraso:0.12});tono({tipo:"sine",f0:184,dur:0.85,vol:0.045,retraso:0.12});ruido({dur:0.4,vol:0.035,filtroTipo:"bandpass",filtro:900,filtro1:2400,q:3});},
  function(){tono({tipo:"sawtooth",f0:105,f1:165,dur:0.38,vol:0.10,filtro:1100,vibrato:9});tono({tipo:"sawtooth",f0:165,f1:92,dur:0.42,vol:0.10,filtro:900,retraso:0.36,vibrato:9});},
  function(){[880,1318,987,1567,1174].forEach((f,i)=>tono({tipo:"square",f0:f,dur:0.09,vol:0.055,retraso:i*0.11}));},
  function(){tono({tipo:"sawtooth",f0:170,f1:64,dur:0.35,vol:0.10,filtro:1800,filtro1:500});tono({tipo:"sawtooth",f0:64,f1:178,dur:0.45,vol:0.11,filtro:700,filtro1:2200,retraso:0.38});tono({tipo:"sine",f0:96,dur:0.6,vol:0.06,retraso:0.55});}
];
function campanitas(retraso){
  [523.25,659.25,783.99,1046.5].forEach((f,i)=>{
    tono({tipo:"triangle",f0:f,dur:0.55,vol:0.11,retraso:retraso+i*0.13});
    tono({tipo:"sine",f0:f*2,dur:0.35,vol:0.035,retraso:retraso+i*0.13});
  });
}
function dino(celebracion){
  if(!audio())return;
  try{
    if(celebracion){dinos[0]();campanitas(0.35);tono({tipo:"sine",f0:392,f1:587,dur:0.5,vol:0.07,retraso:0.2});}
    else elegir(dinos,"dino")();
  }catch(e){}
}
function jedi(){if(!audio())return;try{elegir(jedis,"jedi")();}catch(e){}}
function fanfarria(){if(!audio())return;try{jedis[0]();campanitas(0.45);}catch(e){}}
function pintarBoton(){
  const ra=document.querySelector(".racha");if(!ra||document.getElementById("btnSonidos"))return;
  const b=document.createElement("button");b.id="btnSonidos";b.type="button";b.className="btncal";
  b.style.cssText="margin:10px auto 0;display:block";
  const rotulo=()=>{b.textContent=activado?"🔊 Sonidos":"🔇 Sin sonidos";b.setAttribute("aria-pressed",activado?"true":"false");};
  rotulo();
  b.onclick=()=>{activado=!activado;try{localStorage.setItem(CLAVE,activado?"1":"0");}catch(e){}rotulo();if(activado)dino(false);};
  ra.after(b);
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",pintarBoton);else pintarBoton();
window.SONIDOS={dino,jedi,fanfarria};
})();
