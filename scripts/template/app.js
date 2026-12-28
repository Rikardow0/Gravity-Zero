'use strict';
const $=s=>document.querySelector(s);
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const pad=n=>String(n).padStart(2,'0');
const key=(d=new Date())=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const hm=(d=new Date())=>pad(d.getHours())+':'+pad(d.getMinutes());
const mins=t=>{const p=t.split(':');return +p[0]*60+ +p[1]};
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,5);
const hrsOf=e=>e.bed&&e.wake?((mins(e.wake)-mins(e.bed)+1440)%1440)/60:0;
const fmt=(d,o)=>d.toLocaleDateString('es',o);

/* Sanitización estricta: cero emojis en interfaz incluso con datos previos en localStorage */
const EMOJI_RE=/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{FE0E}\u{FE0F}\u{200D}\u{20E3}]/gu;
const SIG_MAP=[
 [/\u2582\u2584\u2586\u2588\s*\(4\s*-\s*Crítico\)/gi,'N4 · Crítico'],
 [/\u2582\u2584\u2586\s*\(3\s*-\s*Alto\)/gi,'N3 · Alto'],
 [/\u2582\u2584\s*\(2\s*-\s*Medio\)/gi,'N2 · Medio'],
 [/\u2582\s*\(1\s*-\s*Bajo\)/gi,'N1 · Bajo'],
 [/\u2605{4}\s*\(A\s*-\s*Primaria\/Verificada\)/gi,'Nivel A · Primaria/Verificada'],
 [/\u2605{3}\u2606\s*\(B\s*-\s*Medio Riguroso\)/gi,'Nivel B · Medio Riguroso'],
 [/\u2605{2}\u2606{2}\s*\(C\s*-\s*Contrastar sesgo\)/gi,'Nivel C · Contrastar sesgo'],
 [/\u2605\u2606{3}\s*\(D\s*-\s*Opinión\/Ruido\)/gi,'Nivel D · Opinión/Ruido'],
 [/\u25AA{4}\s*\(4\s*-\s*Ley propia\)/gi,'4/4 · Ley propia'],
 [/\u25AA{3}\u25AB\s*\(3\s*-\s*Sólida\)/gi,'3/4 · Sólida'],
 [/\u25AA{2}\u25AB{2}\s*\(2\s*-\s*En prueba\)/gi,'2/4 · En prueba'],
 [/\u25AA\u25AB{3}\s*\(1\s*-\s*Hipótesis\)/gi,'1/4 · Hipótesis']
];
function clean(v){
 if(v==null)return '';
 let s=String(v);
 for(let i=0;i<SIG_MAP.length;i++)s=s.replace(SIG_MAP[i][0],SIG_MAP[i][1]);
 return s.replace(EMOJI_RE,'').replace(/[\u2582\u2584\u2586\u2588\u2605\u2606\u25AA\u25AB]/g,'').replace(/\s{2,}/g,' ').trim();
}
function cleanDeep(o){
 if(typeof o==='string')return clean(o);
 if(Array.isArray(o))return o.map(cleanDeep);
 if(o&&typeof o==='object'){
  const r={};
  Object.keys(o).forEach(k=>{r[k]=cleanDeep(o[k])});
  return r;
 }
 return o;
}
function stTone(raw){
 const s=clean(raw).toLowerCase();
 if(!s)return 'idle';
 if(/completad|dominad|consolidad|cumplid|validad|inmunizad|aplicad|escuchad|vist|exacto|cubierto|lista|listo|\bok\b/.test(s))return 'done';
 if(/leyendo|activ|entrenamiento|digest|prueba|calibrando|subi|programad|nuevo|implementando|escuchando/.test(s))return 'active';
 if(/ajustar|justo|reprogramad|pendiente|espera|control/.test(s))return 'warn';
 if(/pausad|descartad|abandonad|sobrecargad|no cumplido|refutad|virus/.test(s))return 'danger';
 return 'idle';
}
const stBadge=raw=>{const t=clean(raw)||'Por Empezar';return `<span class="st-txt st-${stTone(t)}">${esc(t)}</span>`};

/* Iconografía SVG de trazo fino (stroke-width 1.5) */
const svg=(d,sz=16)=>`<svg width="${sz}" height="${sz}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${d}</svg>`;
const IC={
 panel:svg('<rect x="3" y="3" width="7" height="9" rx="1"/><rect x="14" y="3" width="7" height="5" rx="1"/><rect x="14" y="12" width="7" height="9" rx="1"/><rect x="3" y="16" width="7" height="5" rx="1"/>',17),
 db:svg('<ellipse cx="12" cy="5" rx="9" ry="3"/><path d="M3 5v14c0 1.66 4 3 9 3s9-1.34 9-3V5"/><path d="M3 12c0 1.66 4 3 9 3s9-1.34 9-3"/>',17),
 plan:svg('<rect x="3" y="4" width="18" height="18" rx="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/>',17),
 today:svg('<circle cx="12" cy="12" r="9"/><polyline points="12 7 12 12 15 15"/>',17),
 rut:svg('<polyline points="17 1 21 5 17 9"/><path d="M3 11V9a4 4 0 0 1 4-4h14"/><polyline points="7 23 3 19 7 15"/><path d="M21 13v2a4 4 0 0 1-4 4H3"/>',17),
 his:svg('<line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/>',17),
 lib:svg('<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>',17),
 lyr:svg('<path d="M12 20h9"/><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"/>',17),
 chev:svg('<polyline points="6 9 12 15 18 9"/>',15),
 plus:svg('<line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/>',15),
 x:svg('<line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>',14),
 check:svg('<polyline points="20 6 9 17 4 12"/>',14),
 star:svg('<polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>',15),
 starOn:svg('<polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" fill="currentColor"/>',15),
 sliders:svg('<line x1="4" y1="21" x2="4" y2="14"/><line x1="4" y1="10" x2="4" y2="3"/><line x1="12" y1="21" x2="12" y2="12"/><line x1="12" y1="8" x2="12" y2="3"/><line x1="20" y1="21" x2="20" y2="16"/><line x1="20" y1="12" x2="20" y2="3"/><line x1="1" y1="14" x2="7" y2="14"/><line x1="9" y1="8" x2="15" y2="8"/><line x1="17" y1="16" x2="23" y2="16"/>',15),
 search:svg('<circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>',15),
 target:svg('<circle cx="12" cy="12" r="10"/><circle cx="12" cy="12" r="6"/><circle cx="12" cy="12" r="2"/>',15),
 layers:svg('<polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/>',15),
 cpu:svg('<rect x="4" y="4" width="16" height="16" rx="2"/><rect x="9" y="9" width="6" height="6"/><line x1="9" y1="1" x2="9" y2="4"/><line x1="15" y1="1" x2="15" y2="4"/><line x1="9" y1="20" x2="9" y2="23"/><line x1="15" y1="20" x2="15" y2="23"/><line x1="20" y1="9" x2="23" y2="9"/><line x1="20" y1="14" x2="23" y2="14"/><line x1="1" y1="9" x2="4" y2="9"/><line x1="1" y1="14" x2="4" y2="14"/>',15),
 file:svg('<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/>',15),
 activity:svg('<polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>',15),
 compass:svg('<circle cx="12" cy="12" r="10"/><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"/>',15),
 moon:svg('<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>',14),
 left:svg('<polyline points="15 18 9 12 15 6"/>',15),
 right:svg('<polyline points="9 18 15 12 9 6"/>',15),
 img:svg('<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/>',15),
 menu:svg('<line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/>',17),
 arrowRight:svg('<line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/>',15),
 arrowLeft:svg('<line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/>',15),
 edit:svg('<path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/>',14),
 fx:svg('<path d="M9 19c1.5 0 2.2-1 2.6-3.2L13 8.2C13.4 6 14.2 5 15.8 5c.7 0 1.2.2 1.6.5"/><line x1="9" y1="11" x2="16" y2="11"/>',14),
 users:svg('<path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/>',16),
 logout:svg('<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/>',16),
 shield:svg('<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/>',16),
 cloud:svg('<path d="M18 10h-1.26A8 8 0 1 0 9 20h9a5 5 0 0 0 0-10z"/>',16),
 dumbbell:svg('<path d="M6.5 6.5h2v11h-2z"/><path d="M15.5 6.5h2v11h-2z"/><path d="M3.5 9h3v6h-3z"/><path d="M17.5 9h3v6h-3z"/><line x1="8.5" y1="12" x2="15.5" y2="12"/>',17),
 spark:svg('<path d="M12 3l1.9 5.1L19 10l-5.1 1.9L12 17l-1.9-5.1L5 10l5.1-1.9L12 3z"/><path d="M19 3v4"/><path d="M21 5h-4"/><path d="M5 17v4"/><path d="M7 19H3"/>',15),
 bell:svg('<path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/>',16),
 bellOff:svg('<path d="M13.73 21a2 2 0 0 1-3.46 0"/><path d="M18.63 13A17.89 17.89 0 0 1 18 8"/><path d="M6.26 6.26A5.86 5.86 0 0 0 6 8c0 7-3 9-3 9h14"/><path d="M18 8a6 6 0 0 0-9.33-5"/><line x1="1" y1="1" x2="23" y2="23"/>',16),
 download:svg('<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/>',15),
 smartphone:svg('<rect x="5" y="2" width="14" height="20" rx="2" ry="2"/><line x1="12" y1="18" x2="12.01" y2="18"/>',15)
};
const BOOK_SVG_LG='<img class="gz-logo" src="./assets/brand/logo-256.png" width="44" height="44" alt="">';
const GOOGLE_SVG='<svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.54-.2-2.27H12v4.3h6.45a5.52 5.52 0 0 1-2.39 3.62v3h3.87c2.26-2.08 3.56-5.15 3.56-8.65z"/><path fill="#34A853" d="M12 24c3.24 0 5.96-1.07 7.95-2.91l-3.87-3c-1.07.72-2.45 1.15-4.08 1.15-3.14 0-5.8-2.12-6.75-4.97H1.25v3.1A12 12 0 0 0 12 24z"/><path fill="#FBBC05" d="M5.25 14.27a7.2 7.2 0 0 1 0-4.54v-3.1H1.25a12 12 0 0 0 0 10.74l4-3.1z"/><path fill="#EA4335" d="M12 4.76c1.76 0 3.34.61 4.59 1.8l3.44-3.44C17.95 1.19 15.23 0 12 0A12 12 0 0 0 1.25 6.63l4 3.1c.95-2.85 3.61-4.97 6.75-4.97z"/></svg>';

/* Clústeres Semánticos (Ley de Hick) */
/* Navegación de Gravity Zero: todo gira alrededor del entrenamiento */
const NAV_CLUSTERS=[
 {
  id:'ent',
  label:'Entrenamiento',
  items:[
   {id:'trn',tab:'trn',mv:'',label:'Plan y sesión de hoy',icon:'dumbbell'},
   {id:'ex',tab:'ex',mv:'',label:'Circuito A / B / C / D',icon:'activity'}
  ]
 },
 {
  id:'seg',
  label:'Seguimiento',
  items:[
   {id:'his',tab:'his',mv:'',label:'Historial',icon:'his'}
  ]
 }
];

const DN=['D','L','M','X','J','V','S'],WK=[1,2,3,4,5,6,0];
const dflt=()=>({core:{
 hab:[],con:[],
 rut:[{id:'r2',n:'Ejercicio',t:'18:00',d:[1,3,5],ex:1}],
 pend:0},days:{}});

let S=dflt(),col=null,today=key(),tt;
const ui={
 tab:'trn',mv:'',sbCol:false,sbOpen:false,
 rc:'',rl:15,mt:'libros',edit:false,rd:[0,1,2,3,4,5,6],ly:null,cf:'',
 rn:'',rt:'08:00',xo:null,xe:false,td:'',ts:'',tf:'',tl:30,tc:false,to:'',
 datOpen:'',datGrp:'',datSort:{k:'',dir:1},datRow:'',
 vo:null,ve:false,ro:null,re:false,q:'',fg:'',fs:'',ff:'',lim:30,mm:'',
 pk:'',pq:'',pl:'',modal:null,openAcc:{},
 libHideDone:false,xHideDone:false,
 trv:'hoy',trd:null,trgF:'',trgId:'',trEdDay:null,trEdP:'',
 trHideDone:false,trHideGoalsDone:false,trCompact:false,trBaseDismissed:false,
 stDays:[1,3,5],refEdit:null,refView:null,
 ntfDays:[1,2,3,4,5,6,0],ntfDraftTitle:'',ntfDraftBody:'',ntfDraftTime:'09:00',ntfDraftTab:'trn'
};
const aiFill={
 busy:false,
 fileName:'',
 fileSize:0,
 fileBase64:'',
 rawText:'',
 target:'entrenamiento',
 instructions:'',
 err:'',
 meta:null,
 result:null,
 sel:{entrenamiento:true}
};
const dirty={core:false,days:{}},alerted={},last={};

/* __NOTIF_CORE_PLACEHOLDER__ */


function ensureSeed(){
 const C=S.core;
 EXP();TRN();
 if(!C.imgs)C.imgs={};
 if(!C.cleanV1){
  const imgs=C.imgs;
  S.core=cleanDeep(S.core);
  S.core.imgs=imgs;
  S.core.cleanV1=1;
  mark(1);
 }
}

function syncToday(){const k=key();if(k!==today){today=k;D(today)}return today}
const GA_ORIGIN='NoMuchedumbre';
const gaQueue=[],gaThrottle={};
function trackGaEvent(name,params){
 try{
  const p=Object.assign({origen:GA_ORIGIN},params||{});
  const sig=name+':'+(p.modulo||'')+':'+(p.accion||'');
  const now=Date.now();
  if(gaThrottle[sig]&&now-gaThrottle[sig]<1200)return;
  gaThrottle[sig]=now;
  if(bridge&&typeof bridge.trackEvent==='function'){bridge.trackEvent(name,p)}
  else if(gaQueue.length<25){gaQueue.push([name,p])}
 }catch(e){}
}
function trackGrimorioLog(msg){
 const txt=String(msg||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').trim();
 if(!txt)return;
 if(/\b(elimino|borro|quito)\b/.test(txt)&&!/\b(creo|creado|creada|anadio|anadido|anadida|agrego|agregado|actualizo|edito|modifico|guardo)\b/.test(txt))return;
 let modulo='general';
 if(/^entrenamiento\b|^ejercicio\b/.test(txt))modulo='entrenamiento';
 else if(/^libros\b|^audiolibros\b|^series\b|^mangas\b|^anime\b|^biblioteca\b/.test(txt))modulo='biblioteca';
 else if(/^rutina|^habito|^consumo/.test(txt))modulo='rutinas_habitos';
 else if(/^letra|^estudio/.test(txt))modulo='estudio_lirico';
 else if(/^investigacion/.test(txt))modulo='investigacion';
 else if(/^base de datos|^datos\b|^tabla|^fila|^columna/.test(txt))modulo='base_datos';
 else if(/^planeacion|^mes\b|^hito|^panel\b/.test(txt))modulo='planeacion';
 else if(/^rol ia|^asistente ia/.test(txt))modulo='asistente_ia';
 else if(/^perfil/.test(txt))modulo='perfiles';
 const isCreate=/\b(creo|creado|creada|anadio|anadido|anadida|agrego|agregado|agregada|nuevo|nueva|registro|importo|duplico|sello|sellada)\b/.test(txt);
 trackGaEvent(isCreate?'elemento_creado':'elemento_modificado',{modulo,accion:isCreate?'crear':'modificar',origen:GA_ORIGIN});
}
function lg(s,once){
 const tk=syncToday(),e=D(tk),a=e.lg||(e.lg=[]),cs=clean(s),nowTs=Date.now();
 if(cs&&!(once&&a.some(x=>x.s===cs))){a.push({t:nowTs,s:cs});if(a.length>300)a.shift()}
 e.edits=(e.edits||0)+1;e.updatedAt=nowTs;
 if(cs)trackGrimorioLog(cs);
 mark(0,tk);
}

const D=k=>S.days[k]||(S.days[k]={bed:'',wake:'',h:{},c:{},r:{},p:{},l:{},lg:[],edits:0,updatedAt:0});

/* ==================== ACCESO GOOGLE Y PERFILES AISLADOS ==================== */
const ACCENTS={
 violet:['Rojo carpa','#E5535D'],
 blue:['Azul lona','#60A5FA'],
 emerald:['Verde','#34D399'],
 amber:['Dorado','#F6C35A']
};
const AUTH_MODE_KEY='gz:authMode';
const LOCAL_PROFILES_KEY='gz:local:profiles';
const LOCAL_ACTIVE_KEY='gz:local:activeProfile';

const authSt={
 enabled:document.body.hasAttribute('data-auth'),
 status:'loading', /* 'loading' | 'signedOut' | 'local' | 'signedIn' */
 stage:'Verificando sesión de Google…',
 cloudReady:false,
 busy:false,
 slow:false,
 switching:false,
 linkingFromLocal:false,
 domain:null,
 checkingDomain:false,
 user:null,
 pendingUid:'',
 profiles:[],
 activeProfileId:'',
 editingId:'',
 err:''
};
let bridge=null,authSeq=0,authSlowTimer=null,authInitTimer=null,cloudRetryInFlight=false;

function isUnlocked(){
 return !authSt.enabled||authSt.status==='signedIn'||authSt.status==='local';
}
function clearAuthSlow(){
 clearTimeout(authSlowTimer);
 authSlowTimer=null;
 authSt.slow=false;
}
function armAuthSlow(delayMs=3800){
 clearTimeout(authSlowTimer);
 authSt.slow=false;
 authSlowTimer=setTimeout(()=>{
  if(authSt.status==='loading'||authSt.busy){
   authSt.slow=true;
   renderAuthGate();
  }
 },delayMs);
}

function defaultLocalProfiles(){
 return [{id:'principal',ownerId:'local',name:'Principal',tagline:'Guardado en este navegador',accent:'violet'}];
}
function loadLocalProfiles(){
 try{
  const raw=JSON.parse(localStorage.getItem(LOCAL_PROFILES_KEY)||'null');
  if(Array.isArray(raw)&&raw.length){
   return raw.filter(p=>p&&p.id&&p.name).map(p=>({
    id:String(p.id),
    ownerId:'local',
    name:clean(String(p.name)).slice(0,60)||'Principal',
    tagline:clean(String(p.tagline||'')).slice(0,140),
    accent:ACCENTS[p.accent]?p.accent:'violet'
   }));
  }
 }catch(e){}
 return defaultLocalProfiles();
}
function saveLocalProfiles(list,activeId){
 try{
  localStorage.setItem(LOCAL_PROFILES_KEY,JSON.stringify(list));
  if(activeId)localStorage.setItem(LOCAL_ACTIVE_KEY,activeId);
 }catch(e){}
}
function makeLocalProfileId(name){
 const slug=clean(name).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'').slice(0,32);
 return (slug||'perfil')+'-'+uid().slice(-5);
}

function curProfile(){
 return authSt.profiles.find(p=>p.id===authSt.activeProfileId)||authSt.profiles[0]||null;
}
function userInitials(name,email){
 const src=clean(name||email||'G').trim();
 const parts=src.split(/\s+/).filter(Boolean);
 if(parts.length>=2)return (parts[0][0]+parts[1][0]).toUpperCase();
 return src.slice(0,2).toUpperCase()||'G';
}
function storageKey(){
 const pid=authSt.activeProfileId||'principal';
 if(!authSt.enabled)return 'gz';
 if(authSt.status==='signedIn'&&authSt.user)return 'gz:'+authSt.user.uid+':'+pid;
 if(authSt.status==='local')return 'gz:local:'+pid;
 return 'gz';
}
function profileScope(){
 if(authSt.status==='signedIn'&&authSt.user&&authSt.activeProfileId){
  return authSt.user.uid+':'+authSt.activeProfileId;
 }
 return 'local:'+(authSt.activeProfileId||'principal');
}
function renderDomainNoticeHtml(){
 if(!(authSt.domain&&authSt.domain.checked&&!authSt.domain.authorized))return '';
 return `<div class="auth-domain-box" role="alert">
  <div class="auth-domain-title">Dominio pendiente de autorizar en Firebase</div>
  <p class="auth-domain-desc">Google bloquea la ventana emergente con <em>“The requested action is invalid”</em> porque este dominio aún no está en la lista permitida:</p>
  <div class="auth-domain-host">
   <code>${esc(authSt.domain.hostname)}</code>
   <button type="button" class="auth-domain-copy" data-a="authCopyHost">Copiar dominio</button>
  </div>
  <ol class="auth-domain-steps">
   <li>Abre Firebase Console en <strong>Authentication → Settings → Authorized domains</strong>.</li>
   <li>Pulsa <strong>Add domain</strong> y pega <code>${esc(authSt.domain.hostname)}</code>.</li>
   <li>Vuelve aquí y pulsa <strong>Reverificar dominio</strong>.</li>
  </ol>
  <div class="auth-domain-actions">
   <a class="auth-domain-link" href="${esc(authSt.domain.consoleUrl)}" target="_blank" rel="noopener noreferrer">Abrir Firebase Auth</a>
   <button type="button" class="auth-cancel-btn" data-a="authRecheckDomain"${authSt.checkingDomain?' disabled':''}>${authSt.checkingDomain?'Verificando…':'Reverificar dominio'}</button>
  </div>
 </div>`;
}

function renderAuthGate(){
 const gate=$('#authGate'),shell=$('#shell');
 if(!gate)return;
 if(isUnlocked()){
  clearAuthSlow();
  clearTimeout(authInitTimer);
  document.body.dataset.auth=authSt.status;
  gate.classList.remove('open');
  gate.innerHTML='';
  if(shell){shell.removeAttribute('aria-hidden');shell.inert=false}
  return;
 }
 document.body.dataset.auth=authSt.status;
 if(shell){shell.setAttribute('aria-hidden','true');shell.inert=true}
 gate.classList.add('open');
 const isLoading=authSt.status==='loading';
 const showCancel=authSt.slow&&(isLoading||authSt.busy);
 const domBox=renderDomainNoticeHtml();
 gate.innerHTML=`<div class="auth-card">
  <div class="auth-head">
   <span class="brand-mark auth-logo" aria-hidden="true">${BOOK_SVG_LG}</span>
   <div>
    <h1 class="auth-title">Gravity Zero</h1>
    <p class="auth-sub">Sincroniza con Google o guarda localmente en este navegador</p>
   </div>
  </div>
  <p class="auth-copy">Enlaza tu cuenta de Google para sincronizar tus perfiles en PC y celular, o continúa sin cuenta guardando todo directamente en este navegador.</p>
  <div class="auth-feats">
   <div class="auth-feat">${IC.users}<span>Múltiples perfiles independientes en la nube o en tu navegador</span></div>
   <div class="auth-feat">${IC.cloud}<span>Con Google: respaldo y sincronización automática en tiempo real</span></div>
   <div class="auth-feat">${IC.shield}<span>Sin cuenta: acceso inmediato con guardado local persistente</span></div>
  </div>
  ${domBox}
  ${!domBox&&authSt.err?`<div class="auth-err" role="alert">${esc(authSt.err)}</div>`:''}
  ${isLoading?`<div class="auth-loading" role="status"><span class="auth-spin" aria-hidden="true"></span><span>${esc(authSt.stage||'Verificando sesión de Google…')}</span></div>`:`<button type="button" class="google-btn" data-a="authSignIn"${authSt.busy?' disabled':''}>${GOOGLE_SVG}<span>${authSt.busy?'Conectando con Google…':'Continuar con Google'}</span></button>`}
  ${showCancel?`<div class="auth-cancel-row"><button type="button" class="auth-cancel-btn" data-a="authCancel">Cancelar y reintentar</button></div>`:''}
  <div class="auth-or"><span>o bien</span></div>
  <button type="button" class="local-btn" data-a="authLocal">Continuar sin cuenta (guardar en este navegador)</button>
  <p class="auth-note">Podrás enlazar tu cuenta de Google en cualquier momento desde el menú de perfiles sin perder tus datos locales.</p>
 </div>`;
}

function renderProfileWidget(){
 const box=$('#sbProf'),mobBtn=$('#mobProfBtn');
 if(!authSt.enabled||!isUnlocked()){
  if(box)box.innerHTML='';
  if(mobBtn)mobBtn.hidden=true;
  return;
 }
 const pr=curProfile();
 const accColor=(ACCENTS[pr&&pr.accent]||ACCENTS.violet)[1];
 if(authSt.status==='signedIn'&&authSt.user){
  const u=authSt.user;
  const ini=userInitials(u.displayName,u.email);
  const av=u.photoUrl?`<img src="${esc(u.photoUrl)}" alt="" referrerpolicy="no-referrer" onerror="this.style.display='none';this.nextElementSibling.style.display='grid'"><span style="display:none">${esc(ini)}</span>`:`<span>${esc(ini)}</span>`;
  const subTxt=authSt.cloudReady?u.email:'Modo local · pendiente de sincronizar';
  if(box){
   box.innerHTML=`<div class="prof-card">
    <button type="button" class="prof-main" data-a="openModal" data-m="profiles" title="Cambiar o gestionar perfiles (${esc(pr?pr.name:'Principal')})">
     <span class="prof-av" aria-hidden="true">${av}<i class="prof-dot" style="background:${accColor}"></i></span>
     <span class="prof-meta">
      <span class="prof-name">${esc(pr?clean(pr.name):'Principal')}</span>
      <span class="prof-mail">${esc(subTxt)}</span>
     </span>
    </button>
    <button type="button" class="ib prof-out" data-a="authSignOut" aria-label="Cerrar sesión de Google" title="Cerrar sesión">${IC.logout}</button>
   </div>`;
  }
  if(mobBtn){
   mobBtn.hidden=false;
   mobBtn.setAttribute('aria-label','Perfil activo: '+(pr?clean(pr.name):'Principal')+'. Toca para gestionar perfiles');
   mobBtn.innerHTML=`<span class="mob-prof-ini">${esc(ini)}</span><i class="prof-dot" style="background:${accColor}"></i>`;
  }
  return;
 }
 /* Modo navegador (sin cuenta de Google) */
 const locIni=userInitials(pr?pr.name:'Local','L');
 if(box){
  box.innerHTML=`<div class="prof-card prof-card-local">
   <button type="button" class="prof-main" data-a="openModal" data-m="profiles" title="Perfiles locales y enlace con Google">
    <span class="prof-av" aria-hidden="true"><span>${esc(locIni)}</span><i class="prof-dot" style="background:${accColor}"></i></span>
    <span class="prof-meta">
     <span class="prof-name">${esc(pr?clean(pr.name):'Principal')}</span>
     <span class="prof-mail">Modo navegador</span>
    </span>
   </button>
   <button type="button" class="prof-link-btn" data-a="authLinkGoogle" title="Enlazar cuenta de Google"${authSt.busy?' disabled':''}>${authSt.busy?'…':'Google'}</button>
  </div>`;
 }
 if(mobBtn){
  mobBtn.hidden=false;
  mobBtn.setAttribute('aria-label','Modo navegador ('+(pr?clean(pr.name):'Principal')+'). Toca para gestionar perfiles o enlazar Google');
  mobBtn.innerHTML=`<span class="mob-prof-ini">${esc(locIni)}</span><i class="prof-dot" style="background:${accColor}"></i>`;
 }
}

/* Persistencia inmediata por día + respaldo local y nube (Firestore por perfil) */
function saveLocal(){
 if(!isUnlocked())return;
 try{localStorage.setItem(storageKey(),JSON.stringify(S))}catch(e){}
}
function mark(core,k){
 if(!isUnlocked())return;
 const tk=k||syncToday(),e=D(tk);
 e.updatedAt=Date.now();
 if(core)dirty.core=true;
 dirty.days[tk]=true;
 saveLocal();
 clearTimeout(mark.t);mark.t=setTimeout(flush,650);
}
async function flush(){
 if(!isUnlocked())return;
 saveLocal();
 if(authSt.enabled&&authSt.status==='signedIn'&&!authSt.cloudReady){
  void AuthFlow.retryCloudSync();
  return;
 }
 if(!authSt.enabled||authSt.status!=='signedIn'||!authSt.cloudReady||!bridge||!authSt.user||!authSt.activeProfileId)return;
 const uidVal=authSt.user.uid,pid=authSt.activeProfileId,sc=profileScope();
 try{
  if(dirty.core){
   dirty.core=false;
   const {imgs:omitImgs,...rest}=S.core;
   const parts={core:rest};
   for(const k of Object.keys(parts)){
    const sig=JSON.stringify(parts[k]);
    const lk=sc+':'+k;
    if(last[lk]!==sig){
     last[lk]=sig;
     await bridge.saveProfileSection(uidVal,pid,k,parts[k]);
    }
   }
  }
  const dayKeys=Object.keys(dirty.days);
  for(const dk of dayKeys){
   delete dirty.days[dk];
   const payload=S.days[dk];
   if(!payload)continue;
   const sig=JSON.stringify(payload);
   const lk=sc+':d:'+dk;
   if(last[lk]!==sig){
    last[lk]=sig;
    await bridge.saveProfileDay(uidVal,pid,dk,payload);
   }
  }
 }catch(e){
  console.warn('Sync warning:',e);
  if(bridge&&e&&String(e.message||'').toLowerCase().includes('quota')){
   toast('Cuota de Firestore alcanzada; tus cambios se mantienen guardados localmente');
  }
 }
}

/* Migración de lectura única: datos locales previos de Grimorio (nunca se reescriben) */
function readLegacyGrimorio(suffix){
 try{return readStoredState(suffix?'grimorio:'+suffix:'grimorio')}catch(e){return null}
}
function readStoredState(k){
 try{
  const raw=localStorage.getItem(k);
  if(!raw)return null;
  const parsed=JSON.parse(raw);
  if(parsed&&parsed.core&&parsed.days)return parsed;
 }catch(e){}
 return null;
}

function activateLocalProfile(profileId){
 authSt.activeProfileId=profileId;
 saveLocalProfiles(authSt.profiles,profileId);
 dirty.core=false;
 Object.keys(dirty.days).forEach(k=>{delete dirty.days[k]});
 ui.datOpen='';ui.xo=ui.vo=ui.ro=null;ui.ly=null;

 let loaded=readStoredState('gz:local:'+profileId);
 if(!loaded&&profileId==='principal'){
  loaded=readStoredState('gz')||readLegacyGrimorio('local:principal')||readLegacyGrimorio('');
 }
 S=loaded||dflt();
 D(today);
 ensureSeed();
 saveLocal();
}

async function activateProfile(profileId,opts){
 if(authSt.status==='local'){
  activateLocalProfile(profileId);
  return;
 }
 if(!bridge||!authSt.user)return;
 const localOnly=!!(opts&&opts.localOnly);
 const uidVal=authSt.user.uid;
 authSt.activeProfileId=profileId;
 dirty.core=false;
 Object.keys(dirty.days).forEach(k=>{delete dirty.days[k]});
 ui.datOpen='';ui.xo=ui.vo=ui.ro=null;ui.ly=null;

 let remote={hasRemoteData:false,sections:{},days:{}};
 if(!localOnly){
  try{
   remote=await bridge.loadProfileData(uidVal,profileId);
  }catch(err){
   if(bridge.isRecoverableFirestoreError&&bridge.isRecoverableFirestoreError(err)){
    console.warn('Cloud profile load fallback to local cache:',err);
   }else{
    throw err;
   }
  }
 }
 const localParsed=readStoredState(storageKey());

 if(remote.hasRemoteData){
  const n=dflt();
  const sec=remote.sections||{};
  if(sec.core&&typeof sec.core==='object')Object.assign(n.core,sec.core);
  if(localParsed&&localParsed.core&&localParsed.core.imgs){
   n.core.imgs=localParsed.core.imgs;
  }
  Object.keys(remote.days||{}).forEach(dk=>{n.days[dk]=remote.days[dk]});
  S=n;
  D(today);
  ensureSeed();
  const hydratedCloud=typeof trnHydrateAllCycles==='function'?trnHydrateAllCycles():0;
  const sc=profileScope();
  const {imgs:omitImgs,...rest}=S.core;
  const parts={core:rest};
  Object.keys(parts).forEach(k=>{last[sc+':'+k]=JSON.stringify(parts[k])});
  Object.keys(S.days).forEach(dk=>{last[sc+':d:'+dk]=JSON.stringify(S.days[dk])});
  dirty.core=hydratedCloud>0;
  if(hydratedCloud>0)delete last[sc+':core'];
  Object.keys(dirty.days).forEach(k=>{delete dirty.days[k]});
  saveLocal();
  if(hydratedCloud>0&&!localOnly&&authSt.cloudReady){
   setTimeout(()=>{void flush()},400);
  }
 }else{
  let migrated=localParsed;
  if(!migrated&&profileId==='principal'){
   migrated=readLegacyGrimorio('local:principal')||readLegacyGrimorio('');
  }
  S=migrated||dflt();
  D(today);
  ensureSeed();
  if(typeof trnHydrateAllCycles==='function')trnHydrateAllCycles();
  saveLocal();
  if(!localOnly&&authSt.cloudReady){
   dirty.core=true;
   Object.keys(S.days).forEach(dk=>{dirty.days[dk]=true});
   setTimeout(()=>{void flush()},250);
  }
 }
}

/* ==================== FLUJO ORGANIZADO DE AUTENTICACIÓN Y ENLACE GOOGLE ==================== */
const AuthFlow={
 init(api){
  if(bridge)return;
  bridge=api;
  void AuthFlow.verifyDomain(false);
  clearTimeout(authInitTimer);
  authInitTimer=setTimeout(()=>{
   if(authSt.status==='loading'&&!authSt.user){
    clearAuthSlow();
    if(AuthFlow.prefersLocal()){
     AuthFlow.enterLocalMode(true);
    }else{
     authSt.status='signedOut';
     authSt.busy=false;
     renderAuthGate();
    }
   }
  },6000);
  api.subscribeAuth(user=>{void AuthFlow.handleGoogleUser(user)});
 },

 prefersLocal(){
  try{return localStorage.getItem(AUTH_MODE_KEY)==='local'}catch(e){return false}
 },

 async verifyDomain(forceRefresh){
  if(!bridge||typeof bridge.checkAuthorizedDomain!=='function')return null;
  authSt.checkingDomain=true;
  if(forceRefresh){
   if(!isUnlocked())renderAuthGate();
   if(ui.modal==='profiles')renderModal();
  }
  try{
   const res=await bridge.checkAuthorizedDomain(!!forceRefresh);
   authSt.domain=res;
   if(res&&res.authorized&&authSt.err&&authSt.err.includes('autorizado')){
    authSt.err='';
   }
   return res;
  }finally{
   authSt.checkingDomain=false;
   if(!isUnlocked())renderAuthGate();
   if(ui.modal==='profiles')renderModal();
  }
 },

 enterLocalMode(silent){
  authSeq++;
  clearAuthSlow();
  clearTimeout(authInitTimer);
  authSt.busy=false;
  authSt.linkingFromLocal=false;
  authSt.cloudReady=false;
  authSt.err='';
  authSt.stage='';
  authSt.user=null;
  authSt.pendingUid='';
  authSt.editingId='';
  authSt.status='local';
  try{localStorage.setItem(AUTH_MODE_KEY,'local')}catch(e){}
  const list=loadLocalProfiles();
  let savedActive='principal';
  try{savedActive=localStorage.getItem(LOCAL_ACTIVE_KEY)||list[0].id}catch(e){}
  if(!list.some(p=>p.id===savedActive))savedActive=list[0].id;
  authSt.profiles=list;
  activateLocalProfile(savedActive);
  closeModal();
  renderAuthGate();
  render();
  tick();
  if(!silent)toast('Modo navegador activo · tus datos se guardan localmente');
 },

 showAuthGate(){
  clearTimeout(mark.t);
  saveLocal();
  try{localStorage.removeItem(AUTH_MODE_KEY)}catch(e){}
  authSeq++;
  clearAuthSlow();
  authSt.busy=false;
  authSt.linkingFromLocal=false;
  authSt.cloudReady=false;
  authSt.status='signedOut';
  authSt.stage='';
  authSt.user=null;
  authSt.pendingUid='';
  authSt.editingId='';
  closeModal();
  renderAuthGate();
  renderProfileWidget();
 },

 async startGoogleSignIn(fromLocal){
  if(authSt.busy)return;
  if(!bridge){
   const msg='El módulo de acceso de Google aún se está cargando. Espera un momento o recarga la página.';
   if(fromLocal)toast(msg);
   else{authSt.err=msg;renderAuthGate()}
   return;
  }
  if(authSt.domain&&authSt.domain.checked&&!authSt.domain.authorized){
   const refreshed=await AuthFlow.verifyDomain(true);
   if(refreshed&&refreshed.checked&&!refreshed.authorized){
    if(fromLocal){
     ui.modal='profiles';renderModal();
    }
    toast('Agrega '+refreshed.hostname+' en Firebase Auth → Authorized domains para enlazar Google');
    return;
   }
   toast('Dominio autorizado. Pulsa de nuevo para abrir la ventana de Google.');
   return;
  }
  const seq=authSeq;
  authSt.busy=true;
  authSt.err='';
  authSt.linkingFromLocal=!!fromLocal;
  if(!fromLocal){
   armAuthSlow(4000);
   renderAuthGate();
  }else{
   renderProfileWidget();
   if(ui.modal==='profiles')renderModal();
  }
  try{
   const signedUser=await bridge.signInGoogle();
   authSt.busy=false;
   if(seq!==authSeq)return;
   const targetUser=signedUser||(bridge.getCurrentUser&&bridge.getCurrentUser())||null;
   if(targetUser&&authSt.status!=='signedIn'){
    void AuthFlow.handleGoogleUser(targetUser);
   }else if(!targetUser&&authSt.status!=='signedIn'){
    clearAuthSlow();
    authSt.linkingFromLocal=false;
    if(fromLocal){
     renderProfileWidget();
     if(ui.modal==='profiles')renderModal();
    }else{
     renderAuthGate();
    }
   }
  }catch(err){
   clearAuthSlow();
   authSt.busy=false;
   const msg=bridge.formatAuthError(err);
   if(authSt.status!=='signedIn'){
    if(fromLocal){
     authSt.linkingFromLocal=false;
     renderProfileWidget();
     if(ui.modal==='profiles')renderModal();
     toast(msg);
    }else{
     authSt.status='signedOut';
     authSt.err=msg;
     renderAuthGate();
    }
   }
  }
 },

 async handleGoogleUser(user){
  clearTimeout(authInitTimer);
  if(user&&((authSt.status==='signedIn'&&authSt.user&&authSt.user.uid===user.uid)||(authSt.status==='loading'&&authSt.pendingUid===user.uid))){
   clearAuthSlow();
   authSt.busy=false;
   authSt.linkingFromLocal=false;
   return;
  }
  const seq=++authSeq;
  const wasLocal=authSt.status==='local'||authSt.linkingFromLocal;
  if(!user){
   clearAuthSlow();
   authSt.busy=false;
   authSt.linkingFromLocal=false;
   authSt.cloudReady=false;
   authSt.pendingUid='';
   if(AuthFlow.prefersLocal()){
    AuthFlow.enterLocalMode(true);
    return;
   }
   authSt.status='signedOut';
   authSt.stage='';
   authSt.user=null;
   authSt.profiles=[];
   authSt.activeProfileId='';
   authSt.editingId='';
   S=dflt();
   closeModal();
   renderAuthGate();
   renderProfileWidget();
   return;
  }
  if(wasLocal)saveLocal();
  authSt.pendingUid=user.uid;
  authSt.status='loading';
  authSt.stage='Verificando cuenta y perfiles de Google…';
  authSt.err='';
  armAuthSlow(3800);
  renderAuthGate();
  try{
   let res;
   let localFallback=false;
   try{
    res=await bridge.bootstrapUserAndProfiles(user);
   }catch(err){
    if(bridge.isRecoverableFirestoreError&&bridge.isRecoverableFirestoreError(err)&&bridge.bootstrapLocalFallback){
     console.warn('Firestore bootstrap fallback:',err);
     res=bridge.bootstrapLocalFallback(user);
     localFallback=true;
    }else{
     throw err;
    }
   }
   if(seq!==authSeq)return;
   try{localStorage.removeItem(AUTH_MODE_KEY)}catch(e){}
   authSt.user=res.user;
   authSt.profiles=res.profiles;
   authSt.activeProfileId=res.activeProfileId;
   authSt.cloudReady=!localFallback;
   authSt.stage='Cargando tus datos y perfiles…';
   renderAuthGate();
   authSt.status='signedIn';
   authSt.busy=false;
   authSt.linkingFromLocal=false;
   await activateProfile(res.activeProfileId,{localOnly:localFallback});
   if(seq!==authSeq)return;
   authSt.pendingUid='';
   clearAuthSlow();
   closeModal();
   renderAuthGate();
   render();
   tick();
   if(localFallback){
    toast('Google verificado en modo local; sincronizará con la nube al reconectar');
   }else if(wasLocal){
    toast('Cuenta de Google enlazada: '+res.user.email);
   }
  }catch(err){
   if(seq!==authSeq)return;
   console.error(err);
   clearAuthSlow();
   const msg=bridge.formatAuthError(err);
   authSt.busy=false;
   authSt.linkingFromLocal=false;
   authSt.cloudReady=false;
   authSt.pendingUid='';
   if(wasLocal){
    AuthFlow.enterLocalMode(true);
    toast(msg);
   }else{
    authSt.err=msg;
    authSt.status='signedOut';
    authSt.stage='';
    renderAuthGate();
   }
  }
 },

 async retryCloudSync(){
  if(cloudRetryInFlight||!bridge||authSt.status!=='signedIn'||authSt.cloudReady)return;
  const curUser=bridge.getCurrentUser&&bridge.getCurrentUser();
  if(!curUser)return;
  cloudRetryInFlight=true;
  try{
   const res=await bridge.bootstrapUserAndProfiles(curUser);
   authSt.profiles=res.profiles;
   authSt.cloudReady=true;
   dirty.core=true;
   Object.keys(S.days).forEach(dk=>{dirty.days[dk]=true});
   renderProfileWidget();
   await flush();
   toast('Sincronización con la nube restablecida');
  }catch(e){
   console.warn('Cloud retry deferred:',e);
  }finally{
   cloudRetryInFlight=false;
  }
 },

 cancelPending(){
  const returnToLocal=authSt.linkingFromLocal||AuthFlow.prefersLocal();
  authSeq++;
  clearAuthSlow();
  clearTimeout(authInitTimer);
  authSt.busy=false;
  authSt.linkingFromLocal=false;
  authSt.pendingUid='';
  if(returnToLocal){
   AuthFlow.enterLocalMode(true);
   toast('Conexión con Google cancelada; sigues en modo navegador');
   return;
  }
  authSt.status='signedOut';
  authSt.stage='';
  authSt.err='Conexión cancelada. Si la ventana de Google quedó abierta en segundo plano, ciérrala y vuelve a pulsar Continuar con Google.';
  renderAuthGate();
 },

 async signOut(){
  clearTimeout(mark.t);
  try{
   await flush();
   try{localStorage.removeItem(AUTH_MODE_KEY)}catch(e){}
   if(bridge&&authSt.status==='signedIn'){
    await bridge.signOutGoogle();
   }
   if(authSt.status!=='signedOut'){
    AuthFlow.showAuthGate();
   }
   toast('Sesión cerrada');
  }catch(err){
   toast(bridge?bridge.formatAuthError(err):'No se pudo cerrar sesión');
  }
 }
};

function connectFirebaseBridge(api){
 AuthFlow.init(api);
 if(api&&typeof api.trackEvent==='function'){
  while(gaQueue.length){
   const item=gaQueue.shift();
   if(item)try{api.trackEvent(item[0],item[1])}catch(e){}
  }
 }
}
window.__gzOnBridgeReady=connectFirebaseBridge;
window.addEventListener('online',()=>{if(authSt.status==='signedIn'&&!authSt.cloudReady)void AuthFlow.retryCloudSync()});

if(!authSt.enabled){
 try{const o=readLegacyGrimorio('')||JSON.parse(localStorage.getItem('gz'));if(o&&o.core&&o.days)S=o}catch(e){}
}

/* Utilidades lunares (sin emojis) y métrica lírica */
/* Helper de Acordeón con persistencia de estado abierto */
const acc=(id,icon,title,stat,body,desc='')=>`<details class="acc" data-acc="${esc(id)}"${ui.openAcc[id]?' open':''}><summary><span class="acc-l">${icon?`<span class="acc-ico">${IC[icon]||''}</span>`:''}<span class="acc-t">${esc(title)}</span>${desc?`<span class="acc-desc">${esc(desc)}</span>`:''}</span><span class="acc-r">${stat?`<span class="acc-stat">${esc(stat)}</span>`:''}<span class="chev">${IC.chev}</span></span></summary><div class="acc-body">${body}</div></details>`;
const subAcc=(id,title,stat,body)=>`<details class="sub-acc" data-acc="${esc(id)}"${ui.openAcc[id]?' open':''}><summary><span>${esc(title)}</span><span class="acc-r">${stat?`<span class="acc-stat">${esc(stat)}</span>`:''}<span class="chev">${IC.chev}</span></span></summary><div class="sub-body">${body}</div></details>`;

/* Navegación Lateral y Breadcrumbs */
const has=e=>!!e&&(Object.keys(e.ex||{}).some(k=>e.ex[k].fin||Object.keys(e.ex[k].c||{}).some(i=>e.ex[k].c[i]))||(e.trn&&((e.trn.ck&&Object.values(e.trn.ck).some(Boolean))||(e.trn.note||'').trim()))||(e.lg||[]).length>0);
function activeNavKey(){return ui.tab}
function renderNav(){
 const ak=activeNavKey();
 $('#sbNav').innerHTML=NAV_CLUSTERS.map(cl=>`<div class="sb-grp"><div class="sb-grp-lbl">${esc(cl.label)}</div>${cl.items.map(it=>`<button type="button" class="sb-btn${ak===it.id?' on':''}" data-a="nav" data-tab="${it.tab}" data-mv="${it.mv}" title="${esc(it.label)}">${IC[it.icon]}<span class="sb-lbl">${esc(it.label)}</span></button>`).join('')}</div>`).join('');
 let clName='Entrenamiento',itName='Plan y sesión de hoy';
 NAV_CLUSTERS.forEach(cl=>cl.items.forEach(it=>{if(it.id===ak){clName=cl.label;itName=it.label}}));
 $('#crumb').innerHTML=`<span class="crumb-cl">${esc(clName)}</span><span class="crumb-sep" aria-hidden="true">/</span><span class="crumb-cur">${esc(itName)}</span>`;
 let cta='';
 if(ak==='trn')cta=`<button type="button" class="btn" data-a="openModal" data-m="addTrnGoal">${IC.plus}<span>Nuevo objetivo</span></button>`;
 $('#topCta').innerHTML=cta;
 const mn=$('#mobNav');
 if(mn){
  const mobItems=NAV_CLUSTERS.reduce((a,cl)=>a.concat(cl.items),[]).map(it=>({id:it.id,tab:it.tab,mv:it.mv,label:({trn:'Entreno',ex:'Circuito',his:'Historial'})[it.id]||it.label,icon:it.icon}));
  mn.innerHTML=`<div class="mob-pill">${mobItems.map(it=>`<button type="button" class="mob-tab${ak===it.id?' on':''}" data-a="nav" data-tab="${it.tab}" data-mv="${it.mv}" aria-current="${ak===it.id?'page':'false'}">${IC[it.icon]}<span>${it.label}</span></button>`).join('')}<button type="button" class="mob-tab" data-a="sbOpen" aria-label="Más opciones">${IC.menu}<span>Más</span></button></div>`;
 }
}

/* ==================== VISTAS ==================== */
const V={};

/* 1. OPERACIÓN DIARIA: HOY */
function resolveAnyMedia(media){
 if(typeof trnResolveMedia==='function')return trnResolveMedia(media);
 const raw=String(media||'').trim();
 if(!raw)return '';
 if(raw.startsWith('local-img:'))return (S&&S.core&&S.core.imgs&&S.core.imgs[raw.slice(10)])||'';
 if(raw.startsWith('./')||raw.startsWith('/')||raw.startsWith('https://')||raw.startsWith('http://')||raw.startsWith('data:image/'))return raw;
 return '';
}

/* 3. OPERACIÓN DIARIA: RUTINAS, EJERCICIO Y MÉTODOS DE INVESTIGACIÓN */
const LET=['A','B','C','D'];
const EXD={
 A:[['Empuje tren superior (3 × 10)','Core básico (3 × 15)'],['Movilidad articular (5 min)']],
 B:[['Tracción o espalda (3 × 10)','Estabilidad central (3 × 30 s)'],['Estiramiento tren superior (5 min)']],
 C:[['Tren inferior básico (3 × 12)','Zancadas o estabilidad (3 × 10)'],['Movilidad de cadera (5 min)']],
 D:[['Circuito metabólico ligero (10 min)','Core complementario (2 × 15)'],['Flexibilidad general (8 min)']]
};
const EXP=()=>S.core.ex||(S.core.ex={next:0,plan:LET.reduce((o,L)=>{o[L]={l:EXD[L][0].map((t,i)=>({id:L+'l'+i,t})),r:EXD[L][1].map((t,i)=>({id:L+'r'+i,t}))};return o},{})});
const EX=L=>{const e=D(today);e.ex=e.ex||{};return e.ex[L]||(e.ex[L]={c:{},fin:0})};
const rEx=()=>{let r=S.core.rut.find(x=>x.ex);if(!r){r=S.core.rut.find(x=>/ejercicio/i.test(x.n));if(r)r.ex=1}return r};

const cfgMeta=r=>[r.t?r.t:'',r.dur?r.dur+' min':'',r.rp?r.rp+(r.sr?' × '+r.sr+' series':' rep'):''].filter(Boolean);
const cfgHTML=r=>`<label class="field"><span class="field-lbl">Nombre</span><input data-i="rcf" data-id="${r.id}" data-p="n" value="${esc(clean(r.n))}"></label>
<div class="grid-2"><label class="field"><span class="field-lbl">Hora</span><input type="time" data-i="rcf" data-id="${r.id}" data-p="t" value="${r.t||''}"></label><label class="field"><span class="field-lbl">Tiempo previsto (min)</span><input type="number" min="0" data-i="rcf" data-id="${r.id}" data-p="dur" value="${r.dur||''}" placeholder="30"></label></div>
<div class="seg">${WK.map(d=>`<button type="button" class="sg${r.d.includes(d)?' on':''}" data-a="rdy" data-id="${r.id}" data-d="${d}">${DN[d]}</button>`).join('')}</div>
<label class="row" style="margin-bottom:10px"><input type="checkbox" data-c="rtg" data-id="${r.id}" data-p="rp"${r.rp?' checked':''}><span>Repeticiones (opcional)</span></label>
${r.rp?`<div class="row" style="margin-bottom:10px"><input type="number" min="1" class="num-inp" data-i="rcf" data-id="${r.id}" data-p="rp" value="${r.rp}"><span class="mu">repeticiones</span></div>
<label class="row" style="margin-bottom:10px"><input type="checkbox" data-c="rtg" data-id="${r.id}" data-p="sr"${r.sr?' checked':''}><span>Series</span></label>
${r.sr?`<div class="row"><input type="number" min="1" class="num-inp" data-i="rcf" data-id="${r.id}" data-p="sr" value="${r.sr}"><span class="mu">series</span></div>`:''}`:''}`;

const EX_ROT_META={
 A:{cat:'push',lbl:'Empuje / Base'},
 B:{cat:'pull',lbl:'Tracción / Control'},
 C:{cat:'core',lbl:'Tren inferior'},
 D:{cat:'mob',lbl:'Metabólico / Flex'}
};
function exSplitSpec(raw){
 const s=clean(raw||'').trim();
 const m=/^(.*?)\s*\(([^()]+)\)\s*$/.exec(s);
 if(m&&/\d/.test(m[2]))return {name:m[1].trim(),spec:m[2].trim()};
 return {name:s,spec:''};
}
function xHome(){
 const X=EXP(),L=LET[X.next],st=EX(L),all=X.plan[L].l.concat(X.plan[L].r),n=all.filter(x=>st.c[x.id]).length,fin=LET.filter(l=>EX(l).fin);
 const tiles=LET.map(l=>{
  const m=EX_ROT_META[l]||{cat:'push',lbl:'Rutina'};
  const p=X.plan[l],tot=p.l.length+p.r.length,dn=p.l.concat(p.r).filter(x=>EX(l).c[x.id]).length;
  return `<button type="button" class="ex-rot-tile${l===L?' on':''}" style="--cat-color:var(--cat-${m.cat})" data-a="xopen" data-l="${l}"><strong>Día ${l} · ${m.lbl}</strong><span>${EX(l).fin?'Completado':dn+'/'+tot+' ejercicios'}</span></button>`;
 }).join('');
 const body=`<div class="row" style="justify-content:space-between;margin-bottom:4px"><div><div style="font-weight:600">${fin.length?'Hoy completado: Día '+fin.join(', '):'Rotación actual: Día '+L}</div><div class="mono sec" style="font-size:12px;margin-top:2px">${fin.length?'Próxima sesión: Día '+L:n+'/'+all.length+' ejercicios marcados'}</div></div><button type="button" class="btn" data-a="xopen" data-l="${L}">Abrir Día ${L}</button></div>
 <div class="ex-rot-strip">${tiles}</div>`;
 return acc('rut-ex','activity','Ejercicio · Rotación A / B / C / D',fin.length?'Día '+fin.join(', ')+' listo':'Toca Día '+L,body);
}
function xView(L){
 const X=EXP(),rx=rEx(),P=X.plan[L],st=EX(L),all=P.l.concat(P.r),n=all.filter(x=>st.c[x.id]).length,full=all.length>0&&n===all.length,ed=ui.xe;
 const rotM=EX_ROT_META[L]||{cat:'push',lbl:'Base'};
 const pct=all.length?Math.round((n/all.length)*100):0;
 const col=(s,tt,catKey,catLbl)=>`<section class="trn-bento-card trn-cat-${catKey}">
  <div class="trn-blk-hd" style="margin-bottom:12px;padding-bottom:10px">
   <div>
    <span class="trn-cat-tag"><i class="trn-cat-swatch" aria-hidden="true"></i>${catLbl}</span>
    <h3 class="trn-blk-title" style="font-size:15px">${tt}</h3>
   </div>
   <span class="mono sec" style="font-size:12px">${P[s].filter(x=>st.c[x.id]).length}/${P[s].length}</span>
  </div>
  <div class="trn-ex-list">${P[s].map((x,i)=>{
   if(ed)return `<div class="row-nowrap" style="margin-bottom:4px"><input data-i="xe" data-l="${L}" data-s="${s}" data-n="${i}" value="${esc(clean(x.t))}"><button type="button" class="ib" data-a="refImgEdit" data-scope="ex" data-l="${L}" data-s="${s}" data-n="${i}" aria-label="Imagen de referencia">${IC.img}</button><button type="button" class="ib" data-a="xdel" data-l="${L}" data-s="${s}" data-n="${i}" aria-label="Quitar ejercicio">${IC.x}</button></div>`;
   const sp=exSplitSpec(x.t);
   const on=!!st.c[x.id];
   if(ui.xHideDone&&on)return '';
   const imgSrc=resolveAnyMedia(x.img);
   return `<div class="trn-spec-row${on?' is-done':''}${imgSrc?' has-media':''}">
    <button type="button" class="ck-btn${on?' on':''}" data-a="xck" data-l="${L}" data-id="${x.id}" aria-label="Marcar ${esc(clean(x.t))}">${IC.check}</button>
    ${imgSrc?`<button type="button" class="ref-thumb is-ex" data-a="refImgView" data-scope="ex" data-l="${L}" data-s="${s}" data-n="${i}" aria-label="Ver imagen de ${esc(sp.name)}"><img src="${esc(imgSrc)}" alt="Referencia de ${esc(sp.name)}" loading="lazy"><span class="trn-media-zoom">Ver</span></button>`:''}
    <div class="trn-spec-body"><div class="trn-ex-title">${esc(sp.name)}</div></div>
    <div class="trn-spec-side">
     ${sp.spec?`<div class="trn-spec-metrics"><div class="trn-spec-cell is-primary"><span class="trn-spec-lbl">Objetivo</span><span class="trn-spec-val">${esc(sp.spec)}</span></div></div>`:''}
     <button type="button" class="trn-ex-edit-btn" data-a="refImgEdit" data-scope="ex" data-l="${L}" data-s="${s}" data-n="${i}" title="Imagen de referencia" aria-label="Imagen para ${esc(sp.name)}">${IC.img}</button>
    </div>
   </div>`;
  }).join('')||(ui.xHideDone?'<div class="trn-block-empty"><span>Ejercicios completados ocultos.</span><button type="button" class="btn-s" data-a="xHideDone">Mostrar</button></div>':'')}</div>
  ${ed?`<button type="button" class="btn-s" data-a="xadd" data-l="${L}" data-s="${s}" style="margin-top:10px">${IC.plus}<span>Añadir ejercicio</span></button>`:''}
 </section>`;
 return `<div class="seg"><button type="button" class="btn-s" data-a="xback">${IC.left}<span>Rutinas</span></button>${LET.map(l=>`<button type="button" class="sg${l===L?' on':''}" data-a="xopen" data-l="${l}">Día ${l}</button>`).join('')}</div>
 <section class="trn-bento-card trn-cat-${rotM.cat}" style="margin-bottom:14px">
  <div class="trn-blk-hd" style="margin-bottom:10px;padding-bottom:10px">
   <div>
    <span class="trn-cat-tag"><i class="trn-cat-swatch" aria-hidden="true"></i>${rotM.lbl}</span>
    <h2 class="trn-blk-title">Ejercicio · Día ${L}</h2>
    ${rx&&!ed?`<div class="meta-line mono" style="margin-top:4px">${cfgMeta(rx).join(' · ')||'Sin configuración horaria'}</div>`:''}
   </div>
   <div class="row-nowrap"><span class="mono" style="font-size:13px;font-weight:600;color:var(--cat-color)">${n}/${all.length} (${pct}%)</span><button type="button" class="btn-s${ui.xHideDone?' on':''}" data-a="xHideDone">${ui.xHideDone?'Mostrar completados':'Ocultar completados'}</button><button type="button" class="btn-s${ed?' on':''}" data-a="xed">${ed?'Listo':'Editar'}</button></div>
  </div>
  <div class="trn-bento-bar" style="margin-bottom:${ed?'14px':'2px'}"><i style="width:${pct}%"></i></div>
  ${rx&&ed?cfgHTML(rx):''}
 </section>
 <div class="ex-bento-grid" style="margin-bottom:14px">${col('l','Ejercicios base',rotM.cat,rotM.lbl)}${col('r','Complemento / técnica','mob','Movilidad y cierre')}</div>
 ${st.fin?`<div class="trn-bento-card trn-cat-mob"><div class="row" style="justify-content:space-between"><div><strong class="st-done">Día ${L} terminado</strong><div class="mono sec" style="font-size:12px;margin-top:2px">Próxima sesión: Día ${LET[X.next]}</div></div><button type="button" class="btn-s" data-a="xre">Reabrir</button></div></div>`:`<button type="button" class="btn" data-a="xfin" data-l="${L}"${full?'':' disabled'} style="width:100%">Terminar Día ${L}</button>`}`;
}
const conf=(k,t)=>{if(ui.cf!==k){ui.cf=k;const o=t.innerHTML;t.textContent='¿Confirmar?';setTimeout(()=>{ui.cf='';if(t.isConnected)t.innerHTML=o},2500);return false}ui.cf='';return true};
function packImg(file,cb){const r=new FileReader();r.onload=()=>{const im=new Image();im.onload=()=>{const s=Math.min(1,720/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=Math.round(im.width*s);c.height=Math.round(im.height*s);c.getContext('2d').drawImage(im,0,0,c.width,c.height);cb(c.toDataURL('image/jpeg',0.68))};im.src=r.result};r.readAsDataURL(file)}
/* __TRAINING_PLACEHOLDER__ */

/* CIRCUITO A / B / C / D */
V.ex=()=>{
 if(ui.xo)return xView(ui.xo);
 return `<div class="page-hd"><div><h1>Circuito A / B / C / D</h1><p>Rotación de sesiones de ejercicio: abre un día, marca lo completado y cierra la sesión.</p></div></div>${xHome()}`;
};

/* HISTORIAL (solo actividad deportiva) */
V.his=()=>{
 const ks=Object.keys(S.days).filter(k=>k===today||has(S.days[k])).sort().reverse(),WD=['D','L','M','X','J','V','S'];
 const trnCount=e=>e.trn&&e.trn.ck?Object.values(e.trn.ck).filter(Boolean).length:0;
 const nmv=e=>Math.max((e.lg||[]).length,trnCount(e)+Object.keys(e.ex||{}).filter(k=>e.ex[k].fin).length);
 const wk=[];for(let i=6;i>=0;i--){const d=new Date();d.setDate(d.getDate()-i);const k=key(d);wk.push([WD[d.getDay()],S.days[k]?nmv(S.days[k]):0,k===today])}
 const mx=Math.max(1,...wk.map(w=>w[1]));
 const sesiones=ks.filter(k=>trnCount(S.days[k])>0||Object.keys(S.days[k].ex||{}).some(L=>S.days[k].ex[L].fin)).length;
 const row=(l,a)=>a.length?`<div class="fd-row"><span class="field-lbl">${l}</span><div style="margin-top:4px;font-size:13px">${a.map(x=>esc(clean(x))).join(', ')}</div></div>`:'';
 const items=ks.map(k=>{
  const e=S.days[k],q=k.split('-').map(Number);
  const exf=Object.keys(e.ex||{}).filter(L=>e.ex[L].fin).map(L=>'Día '+L+' terminado'),exp=Object.keys(e.ex||{}).filter(L=>!e.ex[L].fin&&Object.keys(e.ex[L].c||{}).some(i=>e.ex[L].c[i])).map(L=>'Día '+L+' en curso');
  const trnDone=trnCount(e);
  const trnList=[];if(trnDone)trnList.push(trnDone+' bloques/ejercicios completados');if(e.trn&&e.trn.note&&e.trn.note.trim())trnList.push('Nota: '+e.trn.note.trim());
  const lgs=(e.lg||[]).slice().reverse().slice(0,80).map(x=>`<div class="row-nowrap" style="gap:10px;font-size:12px;padding:4px 0;border-top:1px solid var(--border)"><span class="mono mu" style="min-width:44px">${hm(new Date(x.t))}</span><span>${esc(clean(x.s))}</span></div>`).join('');
  const summary=[trnDone?trnDone+' entr':'',exf.length?exf.length+' circ':'',(e.lg||[]).length?(e.lg||[]).length+' mov':'',e.updatedAt?'guardado '+hm(new Date(e.updatedAt)):''].filter(Boolean).join(' · ')||'Sin actividad';
  const dtStr=fmt(new Date(q[0],q[1]-1,q[2]),{weekday:'long',day:'numeric',month:'long'});
  const body=`${row('Plan de entrenamiento',trnList)}${row('Circuito',exf.concat(exp))}${lgs?subAcc('his-lg-'+k,'Movimientos del día',(e.lg||[]).length+' eventos',lgs):''}`;
  return acc('his-'+k,'',dtStr.charAt(0).toUpperCase()+dtStr.slice(1),summary,body||'<p class="empty">Sin movimientos registrados.</p>');
 }).join('');
 return `<div class="page-hd"><div><h1>Historial</h1><p>Trazabilidad cronológica de tus sesiones y cargas recientes.</p></div></div>
 <div class="kpi-strip cols-2">
  <div class="kpi"><span class="kpi-lbl">Días con registro</span><span class="kpi-val">${ks.length}</span><span class="kpi-sub">Histórico acumulado</span></div>
  <div class="kpi"><span class="kpi-lbl">Sesiones entrenadas</span><span class="kpi-val">${sesiones}</span><span class="kpi-sub">Días con ejercicio completado</span></div>
 </div>
 <section class="card">
  <div class="card-hd"><h2>Actividad de los últimos 7 días</h2><span class="mono mu" style="font-size:12px">Movimientos por jornada</span></div>
  <div class="wk">${wk.map(w=>`<div class="wk-col"><span class="wk-n">${w[1]}</span><div class="wk-bar${w[2]?' today':''}" style="height:${8+Math.round(w[1]/mx*76)}px"></div><span class="wk-d">${w[0]}</span></div>`).join('')}</div>
 </section>
 ${items}`;
};

/* ==================== MODALES (REVELACIÓN PROGRESIVA) ==================== */
function openModal(type){ui.modal=type;renderModal();$('#modalBg').classList.add('open');const f=$('#modalBox input:not([type="checkbox"]), #modalBox textarea');if(f&&type!=='notifications')setTimeout(()=>f.focus(),40)}
function closeModal(){ui.modal=null;ui.pk='';$('#modalBg').classList.remove('open');const box=$('#modalBox');box.classList.remove('modal-wide');box.innerHTML=''}

function renderModal(){
 const m=ui.modal,box=$('#modalBox');if(!m){box.classList.remove('modal-wide');box.innerHTML='';return}
 box.classList.toggle('modal-wide',m==='notifications'||m==='aiFill');
 const hd=t=>`<div class="modal-hd"><h3 id="modalTitle">${esc(t)}</h3><button type="button" class="ib" data-a="closeModal" aria-label="Cerrar modal">${IC.x}</button></div>`;
 if(m==='profiles'){
  const isLocalMode=authSt.status==='local';
  const u=authSt.user;
  if(!isLocalMode&&!u){closeModal();return}
  const accOpts=cur=>Object.keys(ACCENTS).map(k=>`<option value="${k}"${cur===k?' selected':''}>${ACCENTS[k][0]}</option>`).join('');
  const list=authSt.profiles.map(p=>{
   const isOn=p.id===authSt.activeProfileId;
   const isEd=authSt.editingId===p.id;
   const dotColor=(ACCENTS[p.accent]||ACCENTS.violet)[1];
   if(isEd){
    return `<div class="prof-item on">
     <div class="grow" style="display:grid;gap:8px">
      <div class="grid-2">
       <label class="field" style="margin:0"><span class="field-lbl">Nombre</span><input id="epName" maxlength="60" value="${esc(clean(p.name))}"></label>
       <label class="field" style="margin:0"><span class="field-lbl">Acento</span><select id="epAcc">${accOpts(p.accent)}</select></label>
      </div>
      <label class="field" style="margin:0"><span class="field-lbl">Descripción breve</span><input id="epTag" maxlength="140" value="${esc(clean(p.tagline))}" placeholder="Objetivo o contexto de este perfil"></label>
      <div class="row" style="justify-content:flex-end">
       <button type="button" class="btn-s" data-a="profEditCancel">Cancelar</button>
       <button type="button" class="btn" data-a="profSave" data-id="${esc(p.id)}"${authSt.switching?' disabled':''}>Guardar</button>
      </div>
     </div>
    </div>`;
   }
   return `<div class="prof-item${isOn?' on':''}">
    <div class="row-nowrap grow" style="min-width:0">
     <span class="prof-swatch" style="background:${dotColor}" aria-hidden="true"></span>
     <div class="grow" style="min-width:0">
      <div class="prof-it-name">${esc(clean(p.name))}${isOn?' <span class="st-txt st-active">Activo</span>':''}</div>
      ${p.tagline?`<div class="prof-it-tag">${esc(clean(p.tagline))}</div>`:''}
     </div>
    </div>
    <div class="row-nowrap" style="gap:6px">
     ${isOn?'':`<button type="button" class="btn-s" data-a="profSwitch" data-id="${esc(p.id)}"${authSt.switching?' disabled':''}>Usar</button>`}
     <button type="button" class="ib" data-a="profEdit" data-id="${esc(p.id)}" aria-label="Editar perfil ${esc(clean(p.name))}">${IC.edit}</button>
     ${authSt.profiles.length>1?`<button type="button" class="ib" data-a="profDel" data-id="${esc(p.id)}" aria-label="Eliminar perfil ${esc(clean(p.name))}">${IC.x}</button>`:''}
    </div>
   </div>`;
  }).join('');
  let acctBlock='';
  if(isLocalMode){
   const domBox=renderDomainNoticeHtml();
   acctBlock=`<div class="prof-modal-acct prof-modal-local">
    <span class="prof-av" aria-hidden="true"><span>L</span></span>
    <div class="grow" style="min-width:0">
     <div style="font-weight:600">Modo navegador (sin cuenta)</div>
     <div class="mono mu" style="font-size:11px">Tus cambios se guardan localmente en este dispositivo</div>
    </div>
    <button type="button" class="btn-s" data-a="authShowGate">Pantalla de acceso</button>
   </div>
   ${domBox}
   <button type="button" class="google-btn" data-a="authLinkGoogle"${authSt.busy?' disabled':''}>${GOOGLE_SVG}<span>${authSt.busy?'Conectando con Google…':'Enlazar cuenta de Google'}</span></button>`;
  }else{
   const ini=userInitials(u.displayName,u.email);
   const av=u.photoUrl?`<img src="${esc(u.photoUrl)}" alt="" referrerpolicy="no-referrer" onerror="this.style.display='none';this.nextElementSibling.style.display='grid'"><span style="display:none">${esc(ini)}</span>`:`<span>${esc(ini)}</span>`;
   acctBlock=`<div class="prof-modal-acct">
    <span class="prof-av" aria-hidden="true">${av}</span>
    <div class="grow" style="min-width:0">
     <div style="font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(clean(u.displayName))}</div>
     <div class="mono mu" style="font-size:11px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${esc(u.email)}</div>
    </div>
    <button type="button" class="btn-s danger" data-a="authSignOut">${IC.logout}<span>Cerrar sesión</span></button>
   </div>
   ${!authSt.cloudReady?`<div class="auth-domain-box"><div class="auth-domain-title">Sincronización en la nube pendiente</div><p class="auth-domain-desc">Tus datos están guardados localmente en este navegador. Puedes reintentar la conexión con Firestore ahora.</p><div class="auth-domain-actions"><button type="button" class="auth-cancel-btn" data-a="authRetryCloud">Reintentar sincronización</button></div></div>`:''}`;
  }
  box.innerHTML=`${hd(isLocalMode?'Perfiles locales y enlace Google':'Perfiles de tu cuenta Google')}<div class="modal-bd">
   ${acctBlock}
   <div class="field-lbl" style="margin-top:2px">${isLocalMode?'Tus perfiles en este navegador':'Tus perfiles aislados'} (${authSt.profiles.length})</div>
   <div class="prof-list">${list}</div>
   <div class="fx-builder" style="margin-top:4px">
    <div class="field-lbl" style="margin-bottom:8px">Crear nuevo perfil</div>
    <div class="grid-2" style="margin-bottom:8px">
     <input id="npName" maxlength="60" placeholder="Ej. Trabajo, Estudio, Creativo">
     <select id="npAcc" aria-label="Color de acento">${accOpts('violet')}</select>
    </div>
    <div class="row-nowrap">
     <input id="npTag" maxlength="140" placeholder="Descripción opcional del perfil">
     <button type="button" class="btn" data-a="profAdd"${authSt.switching?' disabled':''}>${IC.plus}<span>Crear</span></button>
    </div>
   </div>
  </div><div class="modal-ft"><button type="button" class="btn" data-a="closeModal">Listo</button></div>`;
 }else if(m==='addTrnGoal'||m==='editTrnGoal'||m==='cfgTrn'||m==='editTrnItem'||m==='viewTrnMedia'||m==='setupTrn'){
  box.innerHTML=renderTrnModal(m,hd);
 }else if(m==='editRefImg'||m==='viewRefImg'){
  box.innerHTML=renderRefImgModal(m,hd);
 }else if(m==='aiFill'){
  box.innerHTML=renderAiFillModal(hd);
 }else if(m==='notifications'){
  box.innerHTML=renderNotifModal(hd);
 }
}

/* ==================== SISTEMA DE NOTIFICACIONES (PC + CELULAR / PWA) ==================== */
function NTF(){
 if(!S.core.notif||typeof S.core.notif!=='object'){
  S.core.notif=GravityZeroNotifCore.createDefaultNotifConfig();
 }else{
  S.core.notif=GravityZeroNotifCore.normalizeNotifConfig(S.core.notif);
 }
 return S.core.notif;
}

const NotifSys=(()=>{
 let swReg=null;
 let pwaPrompt=null;
 let delayedTimer=null;
 let banners=[];

 function isStandalone(){
  try{
   return window.matchMedia('(display-mode: standalone)').matches||window.navigator.standalone===true;
  }catch(_){return false}
 }
 function isIos(){
  try{
   const ua=navigator.userAgent||'';
   return /iPad|iPhone|iPod/i.test(ua)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
  }catch(_){return false}
 }
 function supportsOsNotif(){
  return typeof window!=='undefined'&&'Notification' in window;
 }
 function perm(){
  if(!supportsOsNotif())return 'unsupported';
  try{return Notification.permission||'default'}catch(_){return 'unsupported'}
 }

 function firedStorageKey(tk){return 'gz_notif_fired_'+(tk||today)}
 function loadFired(tk){
  try{
   const raw=localStorage.getItem(firedStorageKey(tk));
   return raw?JSON.parse(raw):{};
  }catch(_){return {}}
 }
 function saveFired(tk,map){
  try{localStorage.setItem(firedStorageKey(tk),JSON.stringify(map))}catch(_){}
 }

 function initSw(){
  if(!('serviceWorker' in navigator))return;
  if(location.protocol!=='https:'&&location.protocol!=='http:')return;
  navigator.serviceWorker.register('./sw.js').then(reg=>{
   swReg=reg;
   syncBell();
  }).catch(()=>{});
  navigator.serviceWorker.addEventListener('message',ev=>{
   const msg=ev&&ev.data;
   if(msg&&msg.type==='NOTIF_NAV'&&msg.tab){
    goTab(msg.tab);
   }
  });
 }

 function initInstallPrompt(){
  window.addEventListener('beforeinstallprompt',e=>{
   e.preventDefault();
   pwaPrompt=e;
   if(ui.modal==='notifications')renderModal();
  });
  window.addEventListener('appinstalled',()=>{
   pwaPrompt=null;
   toast('Gravity Zero instalado en este dispositivo');
   if(ui.modal==='notifications')renderModal();
  });
 }

 function handleHashTab(){
  try{
   const m=/tab=([a-z]+)/i.exec(location.hash||'');
   if(m&&m[1]){
    goTab(m[1]);
   }
  }catch(_){}
 }

 function goTab(tab){
  const valid=['trn','ex','his'];
  if(!valid.includes(tab))return;
  ui.tab=tab;
  if(isUnlocked()){render()}
 }

 function buildContext(){
  const tk=today;
  const wd=new Date().getDay();
  const e=D(tk);
  const c=S.core;
  let training={isRestDay:true,hasMorning:false,hasNight:false,morningDone:false,nightDone:false};
  try{
   if(typeof curTrn==='function'&&typeof trnDayBlocks==='function'&&typeof trnDayLog==='function'){
    const cy=curTrn();
    if(cy&&Array.isArray(cy.weekPlan)&&cy.weekPlan.length){
     const curWk=typeof trnCurWeek==='function'?trnCurWeek(cy):1;
     const {wp,blocks}=trnDayBlocks(cy,wd,curWk);
     const log=trnDayLog(tk);
     const mBlk=blocks[0],nBlk=blocks[1];
     const mHas=!!(mBlk&&(mBlk.items.length||mBlk.summary));
     const nHas=!!(nBlk&&(nBlk.items.length||nBlk.summary));
     const mDone=!!(mBlk&&mBlk.items.length>0&&mBlk.items.every(it=>log.ck&&log.ck[it.key]));
     const nDone=!!(nBlk&&nBlk.items.length>0&&nBlk.items.every(it=>log.ck&&log.ck[it.key]));
     training={
      isRestDay:!!(wp&&wp.rest),
      hasMorning:mHas,
      hasNight:nHas,
      morningTitle:mBlk?clean(mBlk.summary):'',
      nightTitle:nBlk?clean(nBlk.summary):'',
      morningDone:mDone,
      nightDone:nDone
     };
    }
   }
  }catch(_){}
  return {
   todayKey:tk,
   weekday:wd,
   routines:(c.rut||[]).map(r=>({id:r.id,n:clean(r.n),t:r.t,d:Array.isArray(r.d)?r.d:[]})),
   doneRoutineIds:e.r||{},
   training,
   /* Gravity Zero no gestiona hábitos ni sueño: los canales quedan inertes */
   pendingHabitsCount:0,
   hasBedTime:true
  };
 }

 function playChime(){
  try{
   const AC=window.AudioContext||window.webkitAudioContext;
   if(!AC)return;
   const ctx=new AC();
   const now=ctx.currentTime;
   [587.33,880].forEach((freq,i)=>{
    const osc=ctx.createOscillator();
    const gain=ctx.createGain();
    osc.type='sine';
    osc.frequency.setValueAtTime(freq,now+i*0.13);
    gain.gain.setValueAtTime(0.001,now+i*0.13);
    gain.gain.exponentialRampToValueAtTime(0.08,now+i*0.13+0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001,now+i*0.13+0.34);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now+i*0.13);
    osc.stop(now+i*0.13+0.36);
   });
   setTimeout(()=>{try{ctx.close()}catch(_){}},700);
  }catch(_){}
 }

 function renderBanners(){
  const host=$('#notifBannerHost');
  if(!host)return;
  const tabLabels={trn:'Entrenamiento',ex:'Circuito',his:'Historial'};
  host.innerHTML=banners.map(b=>`<div class="notif-card" data-testid="notif-banner" role="alert">
   <div class="notif-card-hd">
    <div class="notif-card-title">
     <span class="notif-card-ico" aria-hidden="true">${IC.bell}</span>
     <span>${esc(clean(b.title))}</span>
    </div>
    <button type="button" class="ib" data-a="ntfDismiss" data-id="${esc(b.id)}" aria-label="Cerrar alerta">${IC.x}</button>
   </div>
   ${b.body?`<p class="notif-card-body">${esc(clean(b.body))}</p>`:''}
   <div class="notif-card-ft">
    <span class="notif-card-meta">${esc(b.time||hm())} · ${esc(tabLabels[b.tab]||'Gravity Zero')}</span>
    <button type="button" class="btn-s" data-a="ntfJump" data-id="${esc(b.id)}" data-tab="${esc(b.tab||'trn')}">Abrir</button>
   </div>
  </div>`).join('');
 }

 function dismissBanner(id){
  banners=banners.filter(b=>b.id!==id);
  renderBanners();
 }

 function showBanner(item){
  const id='nb_'+uid();
  banners=[{id,title:item.title,body:item.body,time:item.time||hm(),tab:item.tab||'trn'},...banners].slice(0,3);
  renderBanners();
  setTimeout(()=>dismissBanner(id),12000);
 }

 async function showOsNotification(item,cfg){
  if(perm()!=='granted')return false;
  const payload={
   title:clean(item.title)||'Gravity Zero',
   body:clean(item.body)||'',
   tag:item.tag||'gz-alert',
   tab:item.tab||'trn',
   silent:!cfg.sound,
   vibrate:cfg.vibrate?[120,60,140]:[]
  };
  try{
   let reg=swReg;
   if(!reg&&'serviceWorker' in navigator){
    reg=await Promise.race([
     navigator.serviceWorker.ready,
     new Promise(r=>setTimeout(()=>r(null),600))
    ]);
    if(reg)swReg=reg;
   }
   if(reg&&typeof reg.showNotification==='function'){
    const opts={
     body:payload.body,
     icon:'./pwa-192x192.png',
     badge:'./pwa-192x192.png',
     tag:payload.tag,
     renotify:true,
     silent:payload.silent,
     data:{tab:payload.tab,url:'./#tab='+encodeURIComponent(payload.tab)}
    };
    if(payload.vibrate.length)opts.vibrate=payload.vibrate;
    await reg.showNotification(payload.title,opts);
    return true;
   }
  }catch(_){}
  try{
   const n=new Notification(payload.title,{
    body:payload.body,
    icon:'./pwa-192x192.png',
    tag:payload.tag,
    silent:payload.silent
   });
   n.onclick=()=>{window.focus();goTab(payload.tab);n.close()};
   return true;
  }catch(_){return false}
 }

 async function dispatch(item){
  const cfg=NTF();
  showBanner(item);
  if(cfg.sound)playChime();
  if(cfg.vibrate&&navigator.vibrate){try{navigator.vibrate([120,60,140])}catch(_){}}
  await showOsNotification(item,cfg);
 }

 async function requestPermission(){
  if(!supportsOsNotif()){
   toast(isIos()&&!isStandalone()
    ?'En iPhone/iPad primero añade Gravity Zero a la pantalla de inicio para activar alertas.'
    :'Este navegador no admite notificaciones del sistema; verás avisos dentro de Gravity Zero.');
   if(ui.modal==='notifications')renderModal();
   return;
  }
  try{
   const res=await Notification.requestPermission();
   syncBell();
   if(ui.modal==='notifications')renderModal();
   if(res==='granted'){
    toast('Notificaciones activadas en este dispositivo');
    await dispatch({
     title:'Gravity Zero conectado',
     body:'Las notificaciones ya están listas en este dispositivo.',
     time:hm(),
     tab:ui.tab||'trn',
     tag:'gz-welcome'
    });
   }else if(res==='denied'){
    toast('Permiso bloqueado. Actívalo desde el candado o ajustes del navegador.');
   }
  }catch(_){
   toast('No se pudo solicitar el permiso de notificaciones.');
  }
 }

 async function installApp(){
  if(!pwaPrompt)return;
  try{
   pwaPrompt.prompt();
   const choice=await pwaPrompt.userChoice;
   if(choice&&choice.outcome==='accepted'){
    toast('Instalando Gravity Zero en tu dispositivo…');
   }
   pwaPrompt=null;
   if(ui.modal==='notifications')renderModal();
  }catch(_){}
 }

 function testNow(){
  dispatch({
   title:'Prueba de notificación · Gravity Zero',
   body:'Así recibirás tus alertas configuradas en PC y celular.',
   time:hm(),
   tab:ui.tab||'trn',
   tag:'gz-test-'+Date.now()
  });
 }

 function testDelayed(ms=5000){
  clearTimeout(delayedTimer);
  const secs=Math.round(ms/1000);
  toast('Notificación programada en '+secs+' segundos. Puedes minimizar la ventana para probarla.');
  delayedTimer=setTimeout(()=>{
   dispatch({
    title:'Alerta programada · Gravity Zero',
    body:'Notificación enviada tras '+secs+' segundos para verificar avisos en segundo plano.',
    time:hm(),
    tab:'trn',
    tag:'gz-test-delay-'+Date.now()
   });
  },ms);
 }

 function evaluate(nowDate){
  if(!isUnlocked())return;
  const cfg=NTF();
  syncBell();
  if(!cfg.enabled)return;
  const ctx=buildContext();
  const fired=loadFired(ctx.todayKey);
  const due=GravityZeroNotifCore.evaluateDueNotifications(cfg,ctx,nowDate||new Date(),fired,2);
  if(!due.length)return;
  due.forEach(item=>{
   fired[item.key]=true;
   dispatch(item);
  });
  saveFired(ctx.todayKey,fired);
 }

 function syncBell(){
  const btn=$('#notifBellBtn');
  if(!btn)return;
  const cfg=S&&S.core?NTF():null;
  const on=!!(cfg&&cfg.enabled);
  const granted=perm()==='granted';
  btn.classList.toggle('is-on',on);
  btn.classList.toggle('is-ready',on&&granted);
  btn.title=on
   ?(granted?'Notificaciones activas en PC/celular':'Notificaciones activas en pantalla (pulsa para activar en el dispositivo)')
   :'Notificaciones pausadas';
 }

 function canInstall(){return !!pwaPrompt&&!isStandalone()}

 initSw();
 initInstallPrompt();
 handleHashTab();
 window.addEventListener('hashchange',handleHashTab);

 return {
  perm,
  isStandalone,
  isIos,
  canInstall,
  supportsOsNotif,
  buildContext,
  requestPermission,
  installApp,
  testNow,
  testDelayed,
  dismissBanner,
  goTab,
  evaluate,
  syncBell,
  handleHashTab
 };
})();

function renderNotifModal(hd){
 const cfg=NTF();
 const p=NotifSys.perm();
 const standalone=NotifSys.isStandalone();
 const ios=NotifSys.isIos();
 const canInst=NotifSys.canInstall();
 const ctx=NotifSys.buildContext();
 const upcoming=GravityZeroNotifCore.getUpcomingNotifications(cfg,ctx,new Date());

 const statusCls=p==='granted'?'is-granted':(p==='denied'?'is-denied':'');
 let statusTitle='Permiso pendiente en este dispositivo';
 let statusDesc='Activa el permiso para recibir ventanas emergentes en PC y celular incluso cuando Gravity Zero esté en segundo plano.';
 if(p==='granted'){
  statusTitle='Notificaciones del sistema activas';
  statusDesc='Este dispositivo recibirá alertas nativas del navegador/sistema además del aviso visual en pantalla.';
 }else if(p==='denied'){
  statusTitle='Notificaciones bloqueadas en este navegador';
  statusDesc='Puedes habilitarlas en el icono de candado/ajustes de la barra de dirección. Mientras tanto recibirás alertas dentro de Gravity Zero.';
 }else if(p==='unsupported'){
  statusTitle=ios&&!standalone?'Instala Gravity Zero en iPhone/iPad para alertas':'Modo avisos en pantalla';
  statusDesc=ios&&!standalone
   ?'En iOS, las notificaciones del celular se activan al pulsar Compartir y elegir "Añadir a pantalla de inicio".'
   :'Este navegador no soporta avisos nativos del sistema; recibirás todas tus alertas dentro de la app.';
 }

 const pwaBanner=!standalone&&(canInst||ios)?`<div class="notif-pwa-card">
  <div class="notif-pwa-copy">
   <strong>${canInst?'Instala Gravity Zero en tu PC o celular':'Usa Gravity Zero como app en tu iPhone/iPad'}</strong>
   <span>${canInst
    ?'Al instalarla como app tendrás icono en pantalla de inicio y mejor entrega de notificaciones en el celular.'
    :'Toca el botón Compartir de Safari y selecciona "Añadir a pantalla de inicio" para habilitar notificaciones en iOS.'}</span>
  </div>
  ${canInst?`<button type="button" class="btn" data-a="ntfInstall">${IC.download}<span>Instalar app</span></button>`:`<span class="notif-up-tag">${IC.smartphone}</span>`}
 </div>`:'';

 const sw=(k,checked,extra='')=>`<label class="notif-switch"><input type="checkbox" data-c="${k}" ${extra}${checked?' checked':''}><span class="notif-switch-track"></span></label>`;

 const leadOpts=[0,5,10,15,30].map(m=>`<option value="${m}"${cfg.leadMinutes===m?' selected':''}>${m===0?'A la hora exacta':m+' min antes'}</option>`).join('');
 const tabOpts=[['trn','Entrenamiento'],['ex','Circuito A / B / C / D'],['his','Historial']].map(z=>`<option value="${z[0]}"${ui.ntfDraftTab===z[0]?' selected':''}>${z[1]}</option>`).join('');
 const dayChips=WK.map(d=>`<button type="button" class="sg${ui.ntfDays.includes(d)?' on':''}" data-a="ntfDay" data-d="${d}">${DN[d]}</button>`).join('');

 const chLbl={rutinas:'Rutina',entrenamiento:'Entreno',custom:'Personal'};

 const customListHtml=cfg.custom.length
  ?cfg.custom.map(c=>{
   const daysTxt=c.days.length===7?'Todos los días':WK.filter(d=>c.days.includes(d)).map(d=>DN[d]).join(' ');
   return `<div class="notif-custom-item${c.enabled?'':' is-off'}" data-testid="notif-custom-item">
    <div class="grow" style="min-width:0">
     <div class="notif-row-title">${esc(clean(c.title))}</div>
     ${c.body?`<div class="notif-row-sub">${esc(clean(c.body))}</div>`:''}
     <div class="notif-custom-meta">
      <span class="notif-time-tag">${esc(c.time)}</span>
      <span>${esc(daysTxt)}</span>
     </div>
    </div>
    <div class="row-nowrap">
     ${sw('ntfCustomToggle',c.enabled,`data-id="${esc(c.id)}"`)}
     <button type="button" class="ib" data-a="ntfCustomDel" data-id="${esc(c.id)}" aria-label="Eliminar recordatorio">${IC.x}</button>
    </div>
   </div>`;
  }).join('')
  :'<p class="mu" style="margin:0;font-size:12px">Aún no tienes recordatorios personalizados. Crea uno abajo para cualquier horario o día.</p>';

 const upcomingHtml=!cfg.enabled
  ?'<p class="mu" style="margin:0;font-size:12px">Las notificaciones están pausadas globalmente.</p>'
  :(upcoming.length
   ?`<div class="notif-upcoming-list">${upcoming.map(u=>`<div class="notif-up-row${u.passed?' is-passed':''}${u.silenced?' is-silenced':''}">
     <div class="notif-up-left">
      <span class="notif-time-tag">${esc(u.time)}</span>
      <span class="notif-up-title">${esc(clean(u.title))}</span>
     </div>
     <span class="notif-up-tag">${u.silenced?'Silenciada':(u.passed?'Pasada':(chLbl[u.channel]||'Alerta'))}</span>
    </div>`).join('')}</div>`
   :'<p class="mu" style="margin:0;font-size:12px">No quedan alertas pendientes para el resto de hoy.</p>');

 return `${hd('Centro de Notificaciones · PC y Celular')}
 <div class="modal-bd" data-testid="notif-modal-body">
  <div class="notif-status-card ${statusCls}">
   <div class="notif-status-top">
    <div class="grow">
     <div class="notif-status-badge"><span class="notif-status-dot" aria-hidden="true"></span><span>${esc(statusTitle)}</span></div>
     <p class="notif-status-desc">${esc(statusDesc)}</p>
    </div>
   </div>
   <div class="notif-actions">
    ${p==='default'?`<button type="button" class="btn" data-a="ntfPerm" data-testid="ntf-perm-btn">${IC.bell}<span>Activar en este dispositivo</span></button>`:(p==='denied'?`<button type="button" class="btn-s" data-a="ntfPerm" data-testid="ntf-perm-btn">${IC.bell}<span>Reintentar permiso</span></button>`:'')}
    <button type="button" class="btn-s" data-a="ntfTestNow" data-testid="ntf-test-now">Probar ahora</button>
    <button type="button" class="btn-s" data-a="ntfTestDelay" data-testid="ntf-test-delay">Probar en 5 s</button>
   </div>
  </div>

  ${pwaBanner}

  <div class="notif-sec">
   <div class="notif-sec-hd"><h4>Ajustes generales</h4><span>Sincronizados con tu cuenta</span></div>
   <div class="notif-row">
    <div class="notif-row-info">
     <div class="notif-row-title">Notificaciones activas</div>
     <div class="notif-row-sub">Activa o pausa todas las alertas automáticas en PC y celular.</div>
    </div>
    <div class="notif-row-ctrl">${sw('ntfEnabled',cfg.enabled,'data-testid="ntf-master-toggle"')}</div>
   </div>
   <div class="notif-row">
    <div class="notif-row-info">
     <div class="notif-row-title">Antelación del aviso</div>
     <div class="notif-row-sub">Cuánto tiempo antes avisar para tus rutinas y bloques de entrenamiento.</div>
    </div>
    <div class="notif-row-ctrl">
     <select data-c="ntfLead" data-testid="ntf-lead-select" style="width:154px">${leadOpts}</select>
    </div>
   </div>
   <div class="notif-row">
    <div class="notif-row-info">
     <div class="notif-row-title">Sonido suave y vibración</div>
     <div class="notif-row-sub">Tono discreto en PC/celular y vibración háptica en dispositivos móviles.</div>
    </div>
    <div class="notif-row-ctrl">
     <label class="notif-time-chip"><span>Sonido</span>${sw('ntfSound',cfg.sound)}</label>
     <label class="notif-time-chip"><span>Vibrar</span>${sw('ntfVibrate',cfg.vibrate)}</label>
    </div>
   </div>
   <div class="notif-row">
    <div class="notif-row-info">
     <div class="notif-row-title">Modo silencio</div>
     <div class="notif-row-sub">Evita cualquier notificación dentro de esta franja horaria.</div>
    </div>
    <div class="notif-row-ctrl">
     <div class="notif-time-pair">
      <label class="notif-time-chip"><span>De</span><input type="time" data-c="ntfTime" data-f="quietStart" value="${esc(cfg.quietStart)}"></label>
      <label class="notif-time-chip"><span>a</span><input type="time" data-c="ntfTime" data-f="quietEnd" value="${esc(cfg.quietEnd)}"></label>
     </div>
     ${sw('ntfQuiet',cfg.quietEnabled,'data-testid="ntf-quiet-toggle"')}
    </div>
   </div>
  </div>

  <div class="notif-sec">
   <div class="notif-sec-hd"><h4>Alertas por módulo</h4><span>Elige qué avisos recibir</span></div>
   <div class="notif-row">
    <div class="notif-row-info">
     <div class="notif-row-title">Rutinas programadas</div>
     <div class="notif-row-sub">Usa la hora y días configurados en cada rutina si aún no la marcas hecha.</div>
    </div>
    <div class="notif-row-ctrl">${sw('ntfCh',cfg.channels.rutinas,'data-ch="rutinas" data-testid="ntf-ch-rutinas"')}</div>
   </div>
   <div class="notif-row">
    <div class="notif-row-info">
     <div class="notif-row-title">Entrenamiento</div>
     <div class="notif-row-sub">Avisa en días activos si tu bloque de mañana o noche sigue pendiente.</div>
    </div>
    <div class="notif-row-ctrl">
     <div class="notif-time-pair">
      <label class="notif-time-chip"><span>Mañana</span><input type="time" data-c="ntfTime" data-f="trainMorning" value="${esc(cfg.trainMorning)}"></label>
      <label class="notif-time-chip"><span>Noche</span><input type="time" data-c="ntfTime" data-f="trainNight" value="${esc(cfg.trainNight)}"></label>
     </div>
     ${sw('ntfCh',cfg.channels.entrenamiento,'data-ch="entrenamiento" data-testid="ntf-ch-entrenamiento"')}
    </div>
   </div>
  </div>

  <div class="notif-sec">
   <div class="notif-sec-hd"><h4>Recordatorios personalizados</h4><span>${cfg.custom.length} configurados</span></div>
   ${customListHtml}
   <div class="notif-custom-form">
    <div class="field-lbl" style="margin:0">Añadir nuevo recordatorio</div>
    <div class="notif-custom-grid">
     <input id="ntfTitle" data-i="ntfDraft" data-f="ntfDraftTitle" value="${esc(ui.ntfDraftTitle)}" maxlength="80" placeholder="Título (ej. Hidratación, Revisar pendientes)">
     <input id="ntfTime" type="time" data-c="ntfDraft" data-f="ntfDraftTime" value="${esc(ui.ntfDraftTime)}">
    </div>
    <div class="notif-custom-grid-2">
     <input id="ntfBody" data-i="ntfDraft" data-f="ntfDraftBody" value="${esc(ui.ntfDraftBody)}" maxlength="180" placeholder="Mensaje opcional del aviso">
     <select id="ntfTab" data-c="ntfDraft" data-f="ntfDraftTab" aria-label="Módulo al abrir">${tabOpts}</select>
    </div>
    <div class="row" style="justify-content:space-between;align-items:center;gap:8px">
     <div class="seg" style="margin:0">${dayChips}</div>
     <button type="button" class="btn" data-a="ntfCustomAdd" data-testid="ntf-custom-add">${IC.plus}<span>Añadir</span></button>
    </div>
   </div>
  </div>

  <div class="notif-sec">
   <div class="notif-sec-hd"><h4>Próximas alertas de hoy</h4><span>Orden cronológico</span></div>
   ${upcomingHtml}
  </div>
 </div>
 <div class="modal-ft">
  <button type="button" class="btn" data-a="closeModal">Listo</button>
 </div>`;
}

/* ==================== ASISTENTE IA (EXCEL -> GRIMORIO) ==================== */
function aiCountPlan(plan){
 if(!plan)return {trn:0,total:0};
 const tr=plan.training||{};
 const trn=(tr.goals||[]).length+(tr.protocols||[]).length+(tr.weekPlan||[]).length+(tr.cycleName?1:0);
 return {trn,total:trn};
}

function renderAiFillModal(hd){
 const af=aiFill,res=af.result,cnt=aiCountPlan(res);
 const hasInput=!!(af.fileBase64||(af.rawText&&af.rawText.trim()));
 const hasSelected=!!(res&&cnt.trn>0&&af.sel.entrenamiento);
 const targetOpts=[
  ['entrenamiento','Entrenamiento (Objetivos, Semana, Protocolos, Nutrición)']
 ];

 let prevHtml='';
 if(af.busy){
  prevHtml=`<div class="ai-busy-bar" data-testid="ai-busy"><span class="auth-spin" aria-hidden="true"></span><span>Analizando estructura de columnas y rellenando campos con IA…</span></div>`;
 }else if(res){
  const sheetNames=af.meta&&Array.isArray(af.meta.sheets)?af.meta.sheets.map(s=>s.name).filter(Boolean):[];
  const metaTxt=af.meta?`${af.meta.sheetCount} ${af.meta.sheetCount===1?'hoja':'hojas'} · ${af.meta.totalRows} filas detectadas`+(sheetNames.length?' ('+sheetNames.join(', ')+')':''):'';
  const secCards=[];
  if(cnt.trn>0){
   const tr=res.training||{};
   const parts=[];
   if(tr.cycleName)parts.push(`<li>Plan: <strong>${esc(clean(tr.cycleName))}</strong></li>`);
   (tr.goals||[]).slice(0,3).forEach(g=>parts.push(`<li>Objetivo: <strong>${esc(clean(g.title))}</strong> (Meta ${g.target} ${esc(clean(g.unit))})</li>`));
   (tr.protocols||[]).slice(0,3).forEach(p=>parts.push(`<li>Protocolo: <strong>${esc(clean(p.title))}</strong> (${(p.items||[]).length} ejercicios)</li>`));
   if((tr.weekPlan||[]).length)parts.push(`<li>Horario semanal: ${(tr.weekPlan||[]).length} días configurados</li>`);
   secCards.push(`<div class="ai-sec-card"><div class="ai-sec-hd"><label><input type="checkbox" data-c="aiSec" data-k="entrenamiento"${af.sel.entrenamiento?' checked':''}><span>Entrenamiento</span></label><span class="mono sec" style="font-size:11px">${cnt.trn} elementos</span></div><ul class="ai-sample">${parts.join('')}</ul></div>`);
  }
  prevHtml=`<div class="ai-preview" data-testid="ai-preview">
   <div class="ai-sum"><div>${esc(clean(res.summary||'Análisis completado.'))}</div>${metaTxt?`<div class="ai-sum-meta mono">${esc(metaTxt)}</div>`:''}</div>
   ${secCards.length?secCards.join(''):'<p class="empty">No se detectaron registros importables. Incluye encabezados de columna claros o escribe una instrucción adicional.</p>'}
  </div>`;
 }

 return `${hd('Asistente IA · Importar Excel')}
 <div class="modal-bd">
  <p class="sec" style="margin:0 0 12px;font-size:13px">Sube un archivo de Excel/CSV o pega una tabla copiada de tu hoja de cálculo. La IA interpretará columnas y filas para rellenar automáticamente tu plan de entrenamiento en Gravity Zero.</p>
  <label class="field">
   <span class="field-lbl">Destino sugerido</span>
   <select id="aiTarget" data-c="aiTarget" aria-label="Destino de importación IA">
    ${targetOpts.map(o=>`<option value="${o[0]}"${af.target===o[0]?' selected':''}>${o[1]}</option>`).join('')}
   </select>
  </label>
  <div class="ai-drop">
   <input type="file" id="aiFile" accept=".xlsx,.csv,.tsv,.txt" data-c="aiFilePick">
   <label class="ai-drop-info grow" for="aiFile" style="cursor:pointer">
    <span class="ai-drop-ico">${IC.file}</span>
    <span class="ai-drop-txt">
     <strong>${af.fileName?esc(af.fileName):'Seleccionar archivo Excel o CSV'}</strong>
     <span>${af.fileName?(Math.max(1,Math.round(af.fileSize/1024))+' KB · listo para analizar'):'Formatos admitidos: .xlsx, .csv, .tsv (máx. 5 MB)'}</span>
    </span>
   </label>
   ${af.fileName?`<button type="button" class="btn-s" data-a="aiClearFile">Quitar</button>`:`<label class="btn-s" for="aiFile" style="cursor:pointer">Elegir archivo</label>`}
  </div>
  <label class="field">
   <span class="field-lbl">O pega aquí una tabla desde Excel / Google Sheets</span>
   <textarea id="aiRawText" class="sm" data-i="aiRawText" placeholder="Ejemplo: Día, Ejercicio, Series, Repeticiones, Descanso&#10;Lunes, Sentadilla, 4, 10, 90 s">${esc(af.rawText)}</textarea>
  </label>
  <label class="field" style="margin-bottom:0">
   <span class="field-lbl">Instrucciones opcionales para la IA</span>
   <input id="aiNotes" data-i="aiNotes" value="${esc(af.instructions)}" placeholder="Ej. Importar la rutina de fuerza y mi tabla de calorías">
  </label>
  ${af.err?`<div class="auth-err" style="margin-top:12px" role="alert">${esc(clean(af.err))}</div>`:''}
  ${prevHtml}
 </div>
 <div class="modal-ft">
  <button type="button" class="btn-s" data-a="closeModal"${af.busy?' disabled':''}>Cerrar</button>
  <button type="button" class="${hasSelected?'btn-s':'btn'}" data-a="aiAnalyze" data-testid="ai-analyze-btn"${af.busy||!hasInput?' disabled':''}>${IC.spark}<span>${af.busy?'Analizando…':(res?'Volver a analizar':'Analizar con IA')}</span></button>
  ${hasSelected?`<button type="button" class="btn" data-a="aiApply" data-testid="ai-apply-btn">${IC.check}<span>Aplicar a Gravity Zero</span></button>`:''}
 </div>`;
}

function safeImportKey(raw,existing){
 let k=clean(raw||'tabla').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-z0-9]+/g,'_').replace(/^_+|_+$/g,'').slice(0,28)||'tabla';
 if(k==='__proto__'||k==='constructor'||k==='prototype')k='tabla_ia';
 if(!existing||!existing[k])return k;
 let n=2;
 while(existing[k+'_'+n])n++;
 return k+'_'+n;
}

function applyAiImportToState(plan,sel){
 const C=S.core;
 const stats={tables:0,rows:0,bib:0,trn:0,hab:0};
 let goTab='',goMv='',openCid='';



 if(sel.entrenamiento&&plan.training){
  const tr=plan.training;
  const cy=curTrn();
  if(tr.cycleName){cy.name=clean(tr.cycleName);stats.trn++;}
  if(tr.subtitle){cy.subtitle=clean(tr.subtitle);}
  (tr.goals||[]).forEach(g=>{
   const title=clean(g.title);
   if(!title)return;
   const exists=cy.goals.find(x=>clean(x.title).toLowerCase()===title.toLowerCase());
   if(exists){
    exists.cur=Number(g.cur)||exists.cur;
    exists.target=Number(g.target)||exists.target;
    if(g.notes)exists.notes=clean(g.notes);
   }else{
    cy.goals.push({
     id:'g_'+uid(),
     title,
     cat:clean(g.cat||'Fuerza'),
     base:Number(g.base)||0,
     cur:Number(g.cur)||0,
     target:Number(g.target)||1,
     unit:clean(g.unit||'rep'),
     dir:g.dir==='down'?'down':'up',
     horizon:clean(g.horizon||'Ciclo 12 sem'),
     status:clean(g.status||'En curso'),
     notes:clean(g.notes||'')
    });
   }
   stats.trn++;
  });
  (tr.protocols||[]).forEach(p=>{
   const title=clean(p.title||p.name);
   if(!title)return;
   const pid='p_'+uid();
   cy.protocols[pid]={
    id:pid,
    cat:clean(p.cat||'Entrenamiento'),
    title,
    meta:clean(p.meta||'Personalizado'),
    zones:clean(p.zones||''),
    items:(p.items||[]).map((it,idx)=>({
     id:pid+'_'+(idx+1),
     n:clean(it.n||it.name),
     rx:clean(it.rx||it.sets||'3 × 10'),
     rest:clean(it.rest||'60 s'),
     cue:clean(it.cue||'')
    }))
   };
   stats.trn++;
  });
  (tr.weekPlan||[]).forEach(wd=>{
   const dayObj=cy.weekPlan.find(x=>x.d===wd.d);
   if(dayObj){
    if(wd.morning!==undefined)dayObj.morning=clean(wd.morning);
    if(wd.night!==undefined)dayObj.night=clean(wd.night);
    if(wd.sleep!==undefined)dayObj.sleep=clean(wd.sleep);
    if(wd.nutType)dayObj.nutType=wd.nutType;
    if(typeof wd.rest==='boolean')dayObj.rest=wd.rest;
    stats.trn++;
   }
  });
  if(stats.trn&&!goTab){goTab='trn';ui.trv='obj';}
 }


 const msgParts=[];
 if(stats.trn)msgParts.push(stats.trn+' en Entrenamiento');
 const summary=msgParts.length?msgParts.join(' · '):'sin cambios nuevos';
 lg('Asistente IA importó: '+summary);
 mark(1,today);
 flush();
 closeModal();
 if(goTab){ui.tab=goTab;if(goMv)ui.mv=goMv;}
 render();
 toast('Importación IA aplicada: '+summary);
}

/* ==================== EXPORTACIÓN EXCEL (.XLSX NATIVO) ==================== */
const CRC32_T=(()=>{
 const t=new Uint32Array(256);
 for(let i=0;i<256;i++){let c=i;for(let k=0;k<8;k++)c=(c&1)?(0xedb88320^(c>>>1)):(c>>>1);t[i]=c>>>0}
 return t;
})();
function crc32(bytes){
 let c=0xffffffff;
 for(let i=0;i<bytes.length;i++)c=CRC32_T[(c^bytes[i])&0xff]^(c>>>8);
 return (c^0xffffffff)>>>0;
}
function xmlEsc(v){
 return String(v==null?'':v).replace(/[\x00-\x08\x0B\x0C\x0E-\x1F]/g,'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&apos;');
}
function colLetter(idx){
 let n=idx+1,o='';
 while(n>0){const r=(n-1)%26;o=String.fromCharCode(65+r)+o;n=Math.floor((n-1)/26)}
 return o;
}
function safeSheetName(raw,used){
 const base=(clean(raw||'Hoja').replace(/[\\/?*[\]:]/g,' ').replace(/^'+|'+$/g,'').replace(/\s{2,}/g,' ').trim()||'Hoja').slice(0,31).trim()||'Hoja';
 let c=base,n=2;
 while(used.has(c.toLowerCase())){const tag='_'+(n++);c=base.slice(0,Math.max(1,31-tag.length)).trim()+tag}
 used.add(c.toLowerCase());
 return c;
}
function buildSheetXml(sh){
 const all=[sh.headers].concat(sh.rows);
 const ws=sh.headers.map(h=>Math.min(48,Math.max(12,String(h).length+4)));
 sh.rows.slice(0,250).forEach(r=>{for(let c=0;c<sh.headers.length;c++){const l=String(r[c]==null?'':r[c]).length+3;if(l>ws[c])ws[c]=Math.min(48,l)}});
 const cols='<cols>'+ws.map((w,i)=>`<col min="${i+1}" max="${i+1}" width="${w}" customWidth="1"/>`).join('')+'</cols>';
 const rows=all.map((r,ri)=>{
  const rn=ri+1,hd=ri===0;
  const cells=r.map((v,ci)=>{
   const ref=colLetter(ci)+rn,sa=hd?' s="1"':'';
   if(typeof v==='number'&&Number.isFinite(v))return `<c r="${ref}"${sa}><v>${v}</v></c>`;
   if(typeof v==='boolean')return `<c r="${ref}" t="inlineStr"${sa}><is><t>${v?'Sí':'No'}</t></is></c>`;
   return `<c r="${ref}" t="inlineStr"${sa}><is><t xml:space="preserve">${xmlEsc(v==null?'':v)}</t></is></c>`;
  }).join('');
  return `<row r="${rn}"${hd?' ht="22" customHeight="1"':''}>${cells}</row>`;
 }).join('');
 return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">${cols}<sheetData>${rows}</sheetData></worksheet>`;
}
function buildXlsxBytes(sheetsIn){
 const enc=new TextEncoder(),used=new Set();
 const sheets=(sheetsIn.length?sheetsIn:[{name:'Datos',headers:['Sin datos'],rows:[]}]).map(s=>Object.assign({},s,{safe:safeSheetName(s.name,used)}));
 const files=[];
 const add=(name,text)=>files.push({name,data:enc.encode(text)});
 add('[Content_Types].xml',`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>${sheets.map((_,i)=>`<Override PartName="/xl/worksheets/sheet${i+1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`).join('')}</Types>`);
 add('_rels/.rels',`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>`);
 add('xl/workbook.xml',`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets>${sheets.map((s,i)=>`<sheet name="${xmlEsc(s.safe)}" sheetId="${i+1}" r:id="rId${i+1}"/>`).join('')}</sheets></workbook>`);
 add('xl/_rels/workbook.xml.rels',`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${sheets.map((_,i)=>`<Relationship Id="rId${i+1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet${i+1}.xml"/>`).join('')}<Relationship Id="rId${sheets.length+1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>`);
 add('xl/styles.xml',`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><color rgb="FFFFFFFF"/><name val="Calibri"/></font></fonts><fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FF2B234A"/><bgColor indexed="64"/></patternFill></fill></fills><borders count="1"><border><left/><right/><top/><bottom/><diagonal/></border></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="2"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="0" fontId="1" fillId="2" borderId="0" xfId="0" applyFont="1" applyFill="1"/></cellXfs></styleSheet>`);
 sheets.forEach((s,i)=>add(`xl/worksheets/sheet${i+1}.xml`,buildSheetXml(s)));

 const locals=[],centrals=[];
 let off=0;
 files.forEach(f=>{
  const nb=enc.encode(f.name),crc=crc32(f.data),sz=f.data.length;
  const lh=new Uint8Array(30+nb.length),lv=new DataView(lh.buffer);
  lv.setUint32(0,0x04034b50,true);lv.setUint16(4,20,true);lv.setUint16(6,0x0800,true);
  lv.setUint32(14,crc,true);lv.setUint32(18,sz,true);lv.setUint32(22,sz,true);lv.setUint16(26,nb.length,true);
  lh.set(nb,30);
  locals.push(lh,f.data);

  const ch=new Uint8Array(46+nb.length),cv=new DataView(ch.buffer);
  cv.setUint32(0,0x02014b50,true);cv.setUint16(4,20,true);cv.setUint16(6,20,true);cv.setUint16(8,0x0800,true);
  cv.setUint32(16,crc,true);cv.setUint32(20,sz,true);cv.setUint32(24,sz,true);cv.setUint16(28,nb.length,true);cv.setUint32(42,off,true);
  ch.set(nb,46);
  centrals.push(ch);
  off+=lh.length+sz;
 });
 const csz=centrals.reduce((s,p)=>s+p.length,0);
 const eocd=new Uint8Array(22),ev=new DataView(eocd.buffer);
 ev.setUint32(0,0x06054b50,true);ev.setUint16(8,files.length,true);ev.setUint16(10,files.length,true);
 ev.setUint32(12,csz,true);ev.setUint32(16,off,true);
 const out=new Uint8Array(off+csz+22);
 let pos=0;
 locals.forEach(p=>{out.set(p,pos);pos+=p.length});
 centrals.forEach(p=>{out.set(p,pos);pos+=p.length});
 out.set(eocd,pos);
 return out;
}

function collectExcelSheets(){
 const c=S.core,sheets=[];
 const allDays=Object.keys(S.days).filter(k=>k===today||has(S.days[k])).sort();

 /* 1. Resumen General */
 sheets.push({
  name:'Resumen_General',
  headers:['Indicador','Valor'],
  rows:[
   ['Fecha de exportación',syncToday()+' '+hm()],
   ['Días con registro',allDays.length],
   ['Rutinas programadas',c.rut.length]
  ]
 });

 /* 2. Registro diario de entrenamiento */
 const dayRows=allDays.map(k=>{
  const e=S.days[k];
  const trnDone=e.trn&&e.trn.ck?Object.values(e.trn.ck).filter(Boolean).length:0;
  const exf=Object.keys(e.ex||{}).filter(L=>e.ex[L].fin).map(L=>'Día '+L);
  return [
   k,trnDone,(e.trn&&e.trn.note)?clean(e.trn.note):'',exf.join('; '),
   (e.lg||[]).length,e.updatedAt?hm(new Date(e.updatedAt)):''
  ];
 });
 sheets.push({
  name:'Registro_Diario',
  headers:['Fecha','Bloques/ejercicios completados','Nota del día','Circuito terminado','Movimientos','Último guardado'],
  rows:dayRows
 });

 /* 3. Historial de cambios por día */
 const logRows=[];
 allDays.forEach(k=>{
  const e=S.days[k];
  (e.lg||[]).forEach(ev=>logRows.push([k,hm(new Date(ev.t)),clean(ev.s)]));
 });
 sheets.push({
  name:'Historial_Cambios',
  headers:['Fecha','Hora','Cambio registrado'],
  rows:logRows
 });

 /* 4. Circuito A / B / C / D */
 const rutRows=c.rut.map(r=>[
  'Rutina',clean(r.n),r.t||'',WK.filter(d=>r.d.includes(d)).map(d=>DN[d]).join(' '),
  r.dur||'',r.rp||'',r.sr||''
 ]);
 const Xex=EXP();
 LET.forEach(L=>{
  rutRows.push(['Ejercicio · Día '+L,'Base','','',Xex.plan[L].l.map(x=>clean(x.t)).join('; '),'','']);
  rutRows.push(['Ejercicio · Día '+L,'Complemento / técnica','','',Xex.plan[L].r.map(x=>clean(x.t)).join('; '),'','']);
 });
 sheets.push({
  name:'Rutinas_y_Circuito',
  headers:['Tipo','Nombre','Hora','Días','Duración / Enfoque','Repeticiones / Pasos','Series / N.º pasos'],
  rows:rutRows
 });

 /* 5. Plan de entrenamiento (objetivos, semana, protocolos, nutrición) */
 sheets.push(...collectTrainingExcelSheets());

 return sheets;
}

/* ==================== ACCIONES ==================== */
const A={
 nav(d){
  ui.tab=d.tab;if(d.mv)ui.mv=d.mv;if(d.mv==='dat')ui.datOpen='';ui.sbOpen=false;ui.xo=ui.vo=ui.ro=null;
  $('#shell').classList.remove('sb-open');
  render();
  const v=$('#v');v.classList.remove('in');void v.offsetWidth;v.classList.add('in');window.scrollTo(0,0);
 },
 sbToggle(){
  ui.sbCol=!ui.sbCol;
  $('#shell').classList.toggle('sb-col',ui.sbCol);
  const b=$('#sbToggleBot');
  if(b){
   const lbl=ui.sbCol?'Expandir menú lateral':'Colapsar menú lateral';
   b.setAttribute('aria-expanded',String(!ui.sbCol));
   b.setAttribute('aria-label',lbl);
   b.setAttribute('title',lbl);
  }
  const l=$('#sbToggleLbl');
  if(l)l.textContent=ui.sbCol?'Expandir menú':'Colapsar menú';
 },
 sbOpen(){ui.sbOpen=true;$('#shell').classList.add('sb-open')},
 sbClose(){ui.sbOpen=false;$('#shell').classList.remove('sb-open')},
 openModal(d){openModal(d.m)},
 closeModal(){closeModal()},
 exportHtml(){
  const clone=document.documentElement.cloneNode(true);
  clone.querySelectorAll('script[src*="/@vite"],script[type="module"],#authGate').forEach(s=>s.remove());
  const clBody=clone.querySelector('body');if(clBody)clBody.removeAttribute('data-auth');
  const clShell=clone.querySelector('#shell');if(clShell){clShell.removeAttribute('aria-hidden');clShell.removeAttribute('inert')}
  const clProf=clone.querySelector('#sbProf');if(clProf)clProf.innerHTML='';
  const out='<!doctype html>\n'+clone.outerHTML;
  const blob=new Blob([out],{type:'text/html;charset=utf-8'});
  const url=URL.createObjectURL(blob);
  const a=document.createElement('a');a.href=url;a.download='GravityZero.html';
  document.body.appendChild(a);a.click();a.remove();
  setTimeout(()=>URL.revokeObjectURL(url),1500);
  toast('Archivo HTML autocontenido descargado');
 },
 exportExcel(){
  const sheets=collectExcelSheets();
  const bytes=buildXlsxBytes(sheets);
  const blob=new Blob([bytes],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'});
  const url=URL.createObjectURL(blob);
  const a=document.createElement('a');
  a.href=url;a.download='GravityZero_Datos_'+syncToday()+'.xlsx';
  document.body.appendChild(a);a.click();a.remove();
  setTimeout(()=>URL.revokeObjectURL(url),2000);
  lg('Exportó libro de Excel ('+sheets.length+' hojas)');
  toast('Excel descargado ('+sheets.length+' hojas)');
 },
 rdy(d){const r=S.core.rut.find(x=>x.id===d.id),n=Number(d.d);if(!r)return;r.d=r.d.includes(n)?r.d.filter(x=>x!==n):r.d.concat(n);lg('Rutina '+clean(r.n)+': actualizó días activos',1);mark(1,today);render()},
 xopen(d){ui.xo=d.l;ui.xe=false;render();window.scrollTo(0,0)},
 xback(){ui.xo=null;ui.xe=false;render()},
 xed(){ui.xe=!ui.xe;render()},
 xHideDone(){ui.xHideDone=!ui.xHideDone;render()},
 xck(d){const s=EX(d.l);s.c[d.id]=!s.c[d.id];lg('Ejercicio Día '+d.l+': marcó avance',1);mark(0,today);render()},
 xfin(d){const s=EX(d.l);s.fin=Date.now();EXP().next=(LET.indexOf(d.l)+1)%4;lg('Ejercicio Día '+d.l+' terminado');mark(1,today);render();toast('Día '+d.l+' terminado. Próxima sesión: Día '+LET[EXP().next])},
 xre(){const L=ui.xo;EX(L).fin=0;EXP().next=LET.indexOf(L);lg('Reabrió el Día '+L);mark(1,today);render()},
 xadd(d){EXP().plan[d.l][d.s].push({id:uid(),t:'Nuevo ejercicio'});lg('Ejercicio Día '+d.l+': añadió ejercicio');mark(1,today);render()},
 xdel(d,t){if(!conf('xd'+d.l+d.s+d.n,t))return;EXP().plan[d.l][d.s].splice(+d.n,1);lg('Ejercicio Día '+d.l+': quitó ejercicio');mark(1,today);render()},
 refImgEdit(d){
  const target=resolveRefTarget(d);
  if(!target){toast('Elemento no encontrado');return}
  ui.refEdit={...d,media:target.get()||''};
  openModal('editRefImg');
 },
 refImgView(d){
  const target=resolveRefTarget(d);
  if(!target)return;
  ui.refView={...d};
  openModal('viewRefImg');
 },
 refImgClear(){
  if(!ui.refEdit)return;
  ui.refEdit.media='';
  syncRefImgStage('','Imagen eliminada. Pulsa Guardar para confirmar.');
 },
 refImgSave(){
  if(!ui.refEdit)return;
  const target=resolveRefTarget(ui.refEdit);
  if(!target){closeModal();return}
  const urlInp=($('#refImgUrl')?$('#refImgUrl').value:'').trim();
  let val=ui.refEdit.media||'';
  if(urlInp&&urlInp!==val&&!val.startsWith('data:')&&!val.startsWith('local-img:'))val=urlInp;
  target.set(val);
  trackGaEvent('elemento_modificado',{modulo:ui.refEdit.scope||'general',accion:'imagen_referencia',origen:GA_ORIGIN});
  mark(1,today);
  closeModal();
  render();
  toast(val?'Imagen de referencia guardada':'Imagen de referencia eliminada');
 },
 rdone(d){const e=D(today);e.r[d.id]=!e.r[d.id];const rr=S.core.rut.find(x=>x.id===d.id);lg('Rutina '+(e.r[d.id]?'completada: ':'desmarcada: ')+(rr?clean(rr.n):''));mark(0,today);$('#toast').classList.remove('on');render()},
 async authSignIn(){
  await AuthFlow.startGoogleSignIn(false);
 },
 async authLinkGoogle(){
  await AuthFlow.startGoogleSignIn(true);
 },
 authLocal(){
  AuthFlow.enterLocalMode(false);
 },
 authShowGate(){
  AuthFlow.showAuthGate();
 },
 authRetryCloud(){
  void AuthFlow.retryCloudSync();
 },
 authCopyHost(){
  const host=(authSt.domain&&authSt.domain.hostname)||window.location.hostname||'';
  if(!host)return;
  if(navigator.clipboard&&navigator.clipboard.writeText){
   navigator.clipboard.writeText(host).then(()=>toast('Dominio copiado: '+host)).catch(()=>toast('Copia este dominio: '+host));
  }else{
   toast('Copia este dominio: '+host);
  }
 },
 async authRecheckDomain(){
  if(!bridge||authSt.checkingDomain)return;
  const res=await AuthFlow.verifyDomain(true);
  if(res&&res.authorized){
   toast('Dominio verificado. Ya puedes iniciar sesión con Google.');
  }else if(res){
   toast('El dominio '+res.hostname+' aún no aparece en Authorized domains.');
  }
 },
 authCancel(){
  AuthFlow.cancelPending();
 },
 async authSignOut(){
  await AuthFlow.signOut();
 },
 async profSwitch(d){
  if(authSt.switching||d.id===authSt.activeProfileId)return;
  if(authSt.status==='local'){
   saveLocal();
   activateLocalProfile(d.id);
   authSt.editingId='';
   closeModal();render();
   const pr=curProfile();
   toast('Perfil local activo: '+(pr?clean(pr.name):d.id));
   return;
  }
  if(!bridge||!authSt.user)return;
  authSt.switching=true;renderModal();
  try{
   clearTimeout(mark.t);
   await flush();
   if(authSt.cloudReady)await bridge.setActiveProfile(authSt.user.uid,d.id);
   await activateProfile(d.id,{localOnly:!authSt.cloudReady});
   authSt.editingId='';
   closeModal();render();
   const pr=curProfile();
   toast('Perfil activo: '+(pr?clean(pr.name):d.id));
  }catch(err){
   toast(bridge.formatAuthError(err));
  }finally{
   authSt.switching=false;
   if(ui.modal==='profiles')renderModal();
  }
 },
 async profAdd(){
  if(authSt.switching)return;
  const nm=clean(($('#npName')?$('#npName').value:'').trim()).slice(0,60);
  const tag=clean(($('#npTag')?$('#npTag').value:'').trim()).slice(0,140);
  const accVal=$('#npAcc')?$('#npAcc').value:'violet';
  if(!nm){toast('Escribe un nombre para el perfil');return}
  if(authSt.status==='local'){
   saveLocal();
   const created={id:makeLocalProfileId(nm),ownerId:'local',name:nm,tagline:tag,accent:ACCENTS[accVal]?accVal:'violet'};
   authSt.profiles.push(created);
   activateLocalProfile(created.id);
   closeModal();render();
   toast('Perfil local creado: '+created.name);
   return;
  }
  if(!bridge||!authSt.user)return;
  authSt.switching=true;renderModal();
  try{
   clearTimeout(mark.t);
   await flush();
   const created=await bridge.createProfile(authSt.user.uid,{name:nm,tagline:tag,accent:accVal});
   authSt.profiles.push(created);
   await activateProfile(created.id);
   closeModal();render();
   toast('Perfil creado: '+clean(created.name));
  }catch(err){
   toast(bridge.formatAuthError(err));
  }finally{
   authSt.switching=false;
   if(ui.modal==='profiles')renderModal();
  }
 },
 profEdit(d){authSt.editingId=d.id;renderModal()},
 profEditCancel(){authSt.editingId='';renderModal()},
 async profSave(d){
  if(authSt.switching)return;
  const nm=clean(($('#epName')?$('#epName').value:'').trim()).slice(0,60);
  const tag=clean(($('#epTag')?$('#epTag').value:'').trim()).slice(0,140);
  const accVal=$('#epAcc')?$('#epAcc').value:'violet';
  if(!nm){toast('Escribe un nombre para el perfil');return}
  if(authSt.status==='local'){
   authSt.profiles=authSt.profiles.map(p=>p.id===d.id?Object.assign({},p,{name:nm,tagline:tag,accent:ACCENTS[accVal]?accVal:'violet'}):p);
   saveLocalProfiles(authSt.profiles,authSt.activeProfileId);
   authSt.editingId='';
   render();renderModal();
   toast('Perfil local actualizado');
   return;
  }
  if(!bridge||!authSt.user)return;
  authSt.switching=true;renderModal();
  try{
   const updated=await bridge.updateProfile(authSt.user.uid,d.id,{name:nm,tagline:tag,accent:accVal});
   authSt.profiles=authSt.profiles.map(p=>p.id===d.id?updated:p);
   authSt.editingId='';
   render();renderModal();
   toast('Perfil actualizado');
  }catch(err){
   toast(bridge.formatAuthError(err));
  }finally{
   authSt.switching=false;
   if(ui.modal==='profiles')renderModal();
  }
 },
 async profDel(d,t){
  if(authSt.switching)return;
  if(authSt.profiles.length<=1){toast('Debes conservar al menos un perfil');return}
  if(!conf('prof'+d.id,t))return;
  const remaining=authSt.profiles.filter(p=>p.id!==d.id);
  const fallback=remaining[0];
  if(authSt.status==='local'){
   try{localStorage.removeItem('gz:local:'+d.id)}catch(e){}
   authSt.profiles=remaining;
   if(authSt.editingId===d.id)authSt.editingId='';
   if(authSt.activeProfileId===d.id)activateLocalProfile(fallback.id);
   else saveLocalProfiles(authSt.profiles,authSt.activeProfileId);
   render();renderModal();
   toast('Perfil local eliminado');
   return;
  }
  if(!bridge||!authSt.user)return;
  authSt.switching=true;renderModal();
  try{
   clearTimeout(mark.t);
   if(d.id!==authSt.activeProfileId)await flush();
   await bridge.deleteProfile(authSt.user.uid,d.id,fallback.id);
   try{localStorage.removeItem('gz:'+authSt.user.uid+':'+d.id)}catch(e){}
   authSt.profiles=remaining;
   if(authSt.editingId===d.id)authSt.editingId='';
   if(authSt.activeProfileId===d.id){
    await activateProfile(fallback.id);
   }
   render();renderModal();
   toast('Perfil eliminado');
  }catch(err){
   toast(bridge.formatAuthError(err));
  }finally{
   authSt.switching=false;
   if(ui.modal==='profiles')renderModal();
  }
 },
 openAiFill(d){
  aiFill.target=(d&&d.target)||'entrenamiento';
  aiFill.err='';
  ui.sbOpen=false;
  $('#shell').classList.remove('sb-open');
  openModal('aiFill');
 },
 aiClearFile(){
  aiFill.fileName='';
  aiFill.fileSize=0;
  aiFill.fileBase64='';
  aiFill.err='';
  if(ui.modal==='aiFill')renderModal();
 },
 async aiAnalyze(){
  if(aiFill.busy)return;
  if(!aiFill.fileBase64&&!(aiFill.rawText&&aiFill.rawText.trim())){
   aiFill.err='Sube un archivo Excel/CSV o pega una tabla primero.';
   if(ui.modal==='aiFill')renderModal();
   return;
  }
  aiFill.busy=true;
  aiFill.err='';
  aiFill.result=null;
  aiFill.meta=null;
  if(ui.modal==='aiFill')renderModal();
  try{
   const existingTables=[];
   const resp=await fetch('/api/ai/analyze-excel',{
    method:'POST',
    headers:{'Content-Type':'application/json'},
    body:JSON.stringify({
     fileName:aiFill.fileName||undefined,
     fileBase64:aiFill.fileBase64||undefined,
     rawText:aiFill.rawText||undefined,
     target:aiFill.target||'entrenamiento',
     instructions:aiFill.instructions||undefined,
     existingTables
    })
   });
   const data=await resp.json().catch(()=>null);
   if(!resp.ok||!data||!data.ok){
    throw new Error((data&&data.error)||'No se pudo analizar la tabla con IA (error '+resp.status+').');
   }
   aiFill.result=data.plan;
   aiFill.meta=data.workbook||null;
   aiFill.sel={entrenamiento:true};
  }catch(err){
   const msg=err&&err.message?err.message:'No se pudo conectar con el servicio de IA.';
   aiFill.err=msg.includes('Failed to fetch')?'El servicio de IA no está disponible en modo archivo estático. Ábrelo desde la app en servidor.':msg;
  }finally{
   aiFill.busy=false;
   if(ui.modal==='aiFill'){
    renderModal();
    if(aiFill.result){
     const pv=$('[data-testid="ai-preview"]');
     if(pv&&pv.scrollIntoView)setTimeout(()=>pv.scrollIntoView({behavior:'smooth',block:'start'}),30);
    }
   }
  }
 },
 aiApply(){
  if(!aiFill.result)return;
  applyAiImportToState(aiFill.result,aiFill.sel);
  aiFill.result=null;
  aiFill.meta=null;
  aiFill.fileName='';
  aiFill.fileSize=0;
  aiFill.fileBase64='';
  aiFill.rawText='';
  aiFill.instructions='';
 },
 ntfPerm(){NotifSys.requestPermission()},
 ntfInstall(){NotifSys.installApp()},
 ntfTestNow(){NotifSys.testNow()},
 ntfTestDelay(){NotifSys.testDelayed(5000)},
 ntfDismiss(d){NotifSys.dismissBanner(d.id)},
 ntfJump(d){NotifSys.dismissBanner(d.id);NotifSys.goTab(d.tab||'trn')},
 ntfDay(d){
  const n=+d.d;
  ui.ntfDays=ui.ntfDays.includes(n)?ui.ntfDays.filter(x=>x!==n):[...ui.ntfDays,n];
  if(!ui.ntfDays.length)ui.ntfDays=[n];
  if(ui.modal==='notifications')renderModal();
 },
 ntfCustomAdd(){
  const title=clean((($('#ntfTitle')?$('#ntfTitle').value:ui.ntfDraftTitle)||'').trim());
  const body=clean((($('#ntfBody')?$('#ntfBody').value:ui.ntfDraftBody)||'').trim());
  const time=($('#ntfTime')?$('#ntfTime').value:ui.ntfDraftTime)||'09:00';
  const tab=($('#ntfTab')?$('#ntfTab').value:ui.ntfDraftTab)||'trn';
  if(!title){toast('Escribe un título para el recordatorio');return}
  const cfg=NTF();
  cfg.custom.push({
   id:'nc_'+uid(),
   title,
   body,
   time,
   days:ui.ntfDays.length?[...ui.ntfDays]:[1,2,3,4,5,6,0],
   tab,
   enabled:true
  });
  ui.ntfDraftTitle='';
  ui.ntfDraftBody='';
  lg('Notificaciones: creó recordatorio '+title);
  mark(1,today);
  NotifSys.syncBell();
  toast('Recordatorio añadido para las '+time);
  if(ui.modal==='notifications')renderModal();
 },
 ntfCustomDel(d){
  const cfg=NTF();
  const prev=cfg.custom.find(x=>x.id===d.id);
  cfg.custom=cfg.custom.filter(x=>x.id!==d.id);
  if(prev)lg('Notificaciones: eliminó recordatorio '+clean(prev.title));
  mark(1,today);
  NotifSys.syncBell();
  if(ui.modal==='notifications')renderModal();
 }
};

const C={
 aiTarget(v){aiFill.target=v||'entrenamiento'},
 aiSec(v,d,el){aiFill.sel[d.k]=!!el.checked;if(ui.modal==='aiFill')renderModal()},
 aiFilePick(v,d,el){
  const f=el.files&&el.files[0];
  if(!f)return;
  if(f.size>5*1024*1024){
   aiFill.err='El archivo supera el límite de 5 MB.';
   if(ui.modal==='aiFill')renderModal();
   return;
  }
  const reader=new FileReader();
  reader.onload=()=>{
   const res=String(reader.result||'');
   const idx=res.indexOf(',');
   aiFill.fileName=f.name;
   aiFill.fileSize=f.size;
   aiFill.fileBase64=idx>=0?res.slice(idx+1):res;
   aiFill.err='';
   aiFill.result=null;
   if(ui.modal==='aiFill')renderModal();
  };
  reader.onerror=()=>{
   aiFill.err='No se pudo leer el archivo seleccionado.';
   if(ui.modal==='aiFill')renderModal();
  };
  reader.readAsDataURL(f);
 },
 refImgFile(v,d,el){
  const f=el&&el.files&&el.files[0];
  if(!f||!ui.refEdit)return;
  if(!/^image\//i.test(f.type||'')){toast('Selecciona una imagen o GIF válido');el.value='';return}
  if(f.size>2.5*1024*1024){toast('El archivo supera 2.5 MB. Usa una imagen más ligera o pega su URL.');el.value='';return}
  const applyVal=dataUrl=>{
   if(!ui.refEdit)return;
   if(dataUrl.length<=145000){
    ui.refEdit.media=dataUrl;
    syncRefImgStage(dataUrl,'Imagen lista para guardar y sincronizar en tu cuenta.');
   }else{
    S.core.imgs=S.core.imgs||{};
    const imgKey='ref_'+Date.now().toString(36)+'_'+Math.random().toString(36).slice(2,5);
    S.core.imgs[imgKey]=dataUrl;
    ui.refEdit.media='local-img:'+imgKey;
    syncRefImgStage(ui.refEdit.media,'Imagen/GIF cargado con animación intacta (guardado localmente por su tamaño).');
   }
  };
  const keepAnimated=/image\/(gif|webp|svg\+xml)/i.test(f.type||'');
  if(keepAnimated){
   const r=new FileReader();
   r.onload=()=>{if(typeof r.result==='string')applyVal(r.result)};
   r.readAsDataURL(f);
  }else{
   const r=new FileReader();
   r.onload=()=>{
    const im=new Image();
    im.onload=()=>{
     const s=Math.min(1,680/Math.max(im.width||1,im.height||1));
     const c=document.createElement('canvas');
     c.width=Math.max(1,Math.round(im.width*s));
     c.height=Math.max(1,Math.round(im.height*s));
     c.getContext('2d').drawImage(im,0,0,c.width,c.height);
     applyVal(c.toDataURL('image/jpeg',0.78));
    };
    im.onerror=()=>{if(typeof r.result==='string')applyVal(r.result)};
    im.src=r.result;
   };
   r.readAsDataURL(f);
  }
  el.value='';
 },
 ntfEnabled(v,d,el){
  NTF().enabled=!!el.checked;
  lg('Notificaciones: '+(el.checked?'activadas':'pausadas'));
  mark(1,today);NotifSys.syncBell();
  if(ui.modal==='notifications')renderModal();
 },
 ntfLead(v){
  NTF().leadMinutes=Number(v)||0;
  lg('Notificaciones: antelación → '+v+' min');
  mark(1,today);
  if(ui.modal==='notifications')renderModal();
 },
 ntfSound(v,d,el){NTF().sound=!!el.checked;mark(1,today)},
 ntfVibrate(v,d,el){NTF().vibrate=!!el.checked;mark(1,today)},
 ntfQuiet(v,d,el){
  NTF().quietEnabled=!!el.checked;
  lg('Notificaciones: modo silencio '+(el.checked?'activo':'desactivado'));
  mark(1,today);
  if(ui.modal==='notifications')renderModal();
 },
 ntfTime(v,d){
  if(!v)return;
  const cfg=NTF();
  if(['quietStart','quietEnd','trainMorning','trainNight','habitsTime','sleepTime'].includes(d.f)){
   cfg[d.f]=v;
   lg('Notificaciones: actualizó horario '+d.f,1);
   mark(1,today);
   if(ui.modal==='notifications')renderModal();
  }
 },
 ntfCh(v,d,el){
  const cfg=NTF();
  if(d.ch&&Object.prototype.hasOwnProperty.call(cfg.channels,d.ch)){
   cfg.channels[d.ch]=!!el.checked;
   lg('Notificaciones: canal '+d.ch+' → '+(el.checked?'activo':'inactivo'));
   mark(1,today);
   if(ui.modal==='notifications')renderModal();
  }
 },
 ntfCustomToggle(v,d,el){
  const item=NTF().custom.find(x=>x.id===d.id);
  if(!item)return;
  item.enabled=!!el.checked;
  lg('Notificaciones: '+(el.checked?'activó':'pausó')+' '+clean(item.title));
  mark(1,today);
  if(ui.modal==='notifications')renderModal();
 },
 ntfDraft(v,d){if(d.f)ui[d.f]=v}
};

function resolveRefTarget(d){
 if(!d||!d.scope)return null;
 if(d.scope==='prot'){
  const pr=typeof curTrn==='function'&&curTrn().protocols.find(p=>p.id===d.pid);
  if(!pr)return null;
  return {title:clean(pr.title),sub:clean(pr.meta||pr.cat||'Protocolo'),get:()=>pr.media||'',set:v=>{pr.media=v}};
 }
 if(d.scope==='goal'){
  const g=typeof curTrn==='function'&&curTrn().goals.find(x=>x.id===d.id);
  if(!g)return null;
  return {title:clean(g.title),sub:clean(g.cat||'Objetivo'),get:()=>g.media||'',set:v=>{g.media=v}};
 }
 if(d.scope==='rut'){
  const r=S.core.rut.find(x=>x.id===d.id);
  if(!r)return null;
  return {title:clean(r.n),sub:'Rutina programada',get:()=>r.img||'',set:v=>{r.img=v}};
 }
 if(d.scope==='ex'){
  const arr=EXP().plan[d.l]&&EXP().plan[d.l][d.s];
  const x=arr&&arr[+d.n];
  if(!x)return null;
  return {title:clean(x.t),sub:'Ejercicio Día '+d.l,get:()=>x.img||'',set:v=>{x.img=v}};
 }
 return null;
}

function syncRefImgStage(mediaVal,noteTxt){
 const st=$('#refImgStage');
 const src=resolveAnyMedia(mediaVal);
 if(st){
  st.innerHTML=src?`<img src="${esc(src)}" alt="Vista previa de referencia">`:`<div class="trn-media-empty">Sin imagen de referencia. Sube una foto/GIF o pega un enlace abajo.</div>`;
 }
 const urlEl=$('#refImgUrl');
 if(urlEl&&document.activeElement!==urlEl){
  urlEl.value=(mediaVal&&!mediaVal.startsWith('data:')&&!mediaVal.startsWith('local-img:'))?mediaVal:'';
 }
 const note=$('#refImgNote');
 if(note&&noteTxt)note.textContent=noteTxt;
}

function renderRefImgModal(m,hd){
 if(m==='editRefImg'){
  const ed=ui.refEdit||{};
  const target=resolveRefTarget(ed);
  if(!target)return `${hd('Imagen de referencia')}<div class="modal-bd"><p class="empty">Elemento no encontrado.</p></div><div class="modal-ft"><button type="button" class="btn" data-a="closeModal">Cerrar</button></div>`;
  const curVal=ed.media!==undefined?ed.media:target.get();
  const src=resolveAnyMedia(curVal);
  const urlVal=(curVal&&!curVal.startsWith('data:')&&!curVal.startsWith('local-img:'))?curVal:'';
  return `${hd('Imagen de referencia')}<div class="modal-bd">
   <p class="sec" style="margin:0 0 10px;font-size:12.5px"><strong>${esc(target.title)}</strong>${target.sub?' · '+esc(target.sub):''}</p>
   <div id="refImgStage" class="trn-media-stage">
    ${src?`<img src="${esc(src)}" alt="Referencia de ${esc(target.title)}">`:`<div class="trn-media-empty">Sin imagen de referencia. Sube una foto/GIF o pega un enlace abajo.</div>`}
   </div>
   <div class="trn-media-tools">
    <label class="btn-s" style="cursor:pointer">${IC.img}<span>Subir imagen o GIF</span><input type="file" accept="image/gif,image/webp,image/png,image/jpeg,image/svg+xml" data-c="refImgFile" style="display:none"></label>
    <button type="button" class="btn-s danger" data-a="refImgClear">Quitar imagen</button>
   </div>
   <p id="refImgNote" class="trn-media-note">Admite imagen estática o GIF animado para reconocer este elemento al instante.</p>
   <label class="field" style="margin:10px 0 0"><span class="field-lbl">URL directa de imagen o GIF (opcional)</span><input id="refImgUrl" data-i="refImgUrl" value="${esc(urlVal)}" placeholder="https://..."></label>
  </div><div class="modal-ft">
   <button type="button" class="btn-s" data-a="closeModal">Cancelar</button>
   <button type="button" class="btn" data-a="refImgSave">Guardar imagen</button>
  </div>`;
 }
 const vw=ui.refView||{};
 const target=resolveRefTarget(vw);
 if(!target)return `${hd('Imagen de referencia')}<div class="modal-bd"><p class="empty">Elemento no encontrado.</p></div><div class="modal-ft"><button type="button" class="btn" data-a="closeModal">Cerrar</button></div>`;
 const src=resolveAnyMedia(target.get());
 const dataAttrs=Object.keys(vw).map(k=>`data-${k}="${esc(vw[k])}"`).join(' ');
 return `${hd(target.title)}<div class="modal-bd">
  ${target.sub?`<p class="sec" style="margin:0 0 10px;font-size:12.5px">${esc(target.sub)}</p>`:''}
  <div class="trn-media-stage is-viewer">
   ${src?`<img src="${esc(src)}" alt="Referencia de ${esc(target.title)}">`:`<div class="trn-media-empty">Sin imagen asignada.</div>`}
  </div>
 </div><div class="modal-ft">
  <button type="button" class="btn-s" data-a="refImgEdit" ${dataAttrs}>${IC.img}<span>Cambiar imagen</span></button>
  <button type="button" class="btn" data-a="closeModal">Listo</button>
 </div>`;
}

const I={
 refImgUrl(v){
  if(!ui.refEdit)return;
  const val=String(v||'').trim();
  ui.refEdit.media=val;
  syncRefImgStage(val,val?'Vista previa cargada desde URL.':'Sin imagen de referencia.');
 },
 rcf(v,d){const r=S.core.rut.find(x=>x.id===d.id);if(!r)return;if(d.p==='n'||d.p==='t')r[d.p]=v;else r[d.p]=Math.max(d.p==='dur'?0:1,parseInt(v)||0);lg('Rutina '+clean(r.n)+': actualizó configuración',1);mark(1,today)},
 xe(v,d){const x=EXP().plan[d.l][d.s][+d.n];if(x){x.t=v;lg('Ejercicio Día '+d.l+': editó rutina',1);mark(1,today)}},
 aiRawText(v){
  const had=!!(aiFill.rawText&&aiFill.rawText.trim());
  aiFill.rawText=v;
  const has=!!(v&&v.trim());
  const btn=$('[data-testid="ai-analyze-btn"]');
  if(btn&&!aiFill.busy)btn.disabled=!(aiFill.fileBase64||has);
  if(had!==has&&aiFill.err){aiFill.err=''}
 },
 aiNotes(v){aiFill.instructions=v},
 ntfDraft(v,d){if(d.f)ui[d.f]=v}
};
Object.assign(A,TRN_A);
Object.assign(C,TRN_C);
Object.assign(I,TRN_I);

/* Render, avisos y reloj */
function render(){
 const wd=new Date().getDay();
 let dn=0,tot=0;
 try{
  if(typeof curTrn==='function'&&typeof trnDayBlocks==='function'&&typeof trnDayStats==='function'){
   const cy=curTrn(),wk=trnCurWeek(cy),st=trnDayStats(cy,wd,wk,today);
   dn=st.done||0;tot=st.total||0;
  }
 }catch(e){}
 const p=tot?Math.round(dn/tot*100):0;
 setTimeout(()=>$('#ring').style.setProperty('--p',p),40);
 $('#pct').textContent=p+'%';
 $('#pctMeta').textContent=dn+'/'+tot;
 $('#dt').textContent=fmt(new Date(),{weekday:'long',day:'numeric',month:'long'});
 renderNav();
 renderProfileWidget();
 NotifSys.syncBell();
 const view=V[ui.tab]||V.trn;
 $('#v').innerHTML=view();
}
function toast(m,id){
 const t=$('#toast');
 t.innerHTML='<span>'+esc(clean(m))+'</span>'+(id?`<button type="button" class="btn" data-a="rdone" data-id="${id}">Hecho</button>`:'');
 t.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>t.classList.remove('on'),id?9000:3500);
}
function tick(){
 if(key()!==today){today=key();D(today);mark(0,today);render()}
 NotifSys.evaluate(new Date());
}

/* Animación interactiva del logo de libro */
let bkLast=0,bkTimer;
function pulseBookLogo(minGap=160){
 const now=Date.now();
 if(now-bkLast<minGap)return;
 bkLast=now;
 const marks=document.querySelectorAll('.brand-mark');
 marks.forEach(m=>{m.classList.remove('is-open');void m.offsetWidth;m.classList.add('is-open')});
 clearTimeout(bkTimer);
 bkTimer=setTimeout(()=>marks.forEach(m=>m.classList.remove('is-open')),600);
}

/* Eventos delegados */
document.addEventListener('click',e=>{
 if(e.target===$('#modalBg')){closeModal();pulseBookLogo();return}
 const t=e.target.closest('[data-a]');
 if(t&&A[t.dataset.a]){if(t.tagName==='A')e.preventDefault();A[t.dataset.a](t.dataset,t);pulseBookLogo();return}
 if(e.target.closest('button,summary,label'))pulseBookLogo();
});
document.addEventListener('change',e=>{const t=e.target.closest('[data-c]');if(t&&C[t.dataset.c]){C[t.dataset.c](t.value,t.dataset,t);pulseBookLogo()}});
document.addEventListener('input',e=>{const t=e.target.closest('[data-i]');if(t&&I[t.dataset.i]){I[t.dataset.i](t.value,t.dataset);pulseBookLogo(480)}});
document.addEventListener('toggle',e=>{
 const det=e.target;
 if(det&&det.dataset&&det.dataset.acc){ui.openAcc[det.dataset.acc]=det.open;pulseBookLogo()}
},true);
document.addEventListener('keydown',e=>{
 if(e.key==='Escape'&&ui.modal){closeModal();pulseBookLogo();return}
 if((e.key==='Enter'||e.key===' ')&&e.target&&e.target.closest&&e.target.closest('.ms-node[data-a]')){
  e.preventDefault();const nd=e.target.closest('.ms-node[data-a]');if(A[nd.dataset.a]){A[nd.dataset.a](nd.dataset,nd);pulseBookLogo()}return;
 }
});
document.addEventListener('visibilitychange',()=>{if(document.hidden){clearTimeout(mark.t);flush()}else tick()});
window.addEventListener('pagehide',()=>{clearTimeout(mark.t);flush()});
window.addEventListener('beforeunload',()=>{clearTimeout(mark.t);flush()});

/* Configuración automática PC / Móvil según tamaño de pantalla */
function syncViewportMode(){
 const isMob=window.matchMedia('(max-width: 900px)').matches;
 document.body.dataset.layout=isMob?'mobile':'desktop';
 if(!isMob&&ui.sbOpen){ui.sbOpen=false;$('#shell').classList.remove('sb-open')}
}
const mqMob=window.matchMedia('(max-width: 900px)');
if(mqMob.addEventListener)mqMob.addEventListener('change',syncViewportMode);
else window.addEventListener('resize',syncViewportMode);
syncViewportMode();

let fbFallbackTried=false;
function loadFallbackBridge(){
 if(bridge||fbFallbackTried)return;
 fbFallbackTried=true;
 const s=document.createElement('script');
 s.type='module';
 s.src='./firebase-bridge.bundle.js';
 s.onerror=()=>{
  if(!bridge&&authSt.status==='loading'){
   clearAuthSlow();
   authSt.status='signedOut';
   authSt.err='No se pudo cargar el módulo de acceso de Google. Verifica tu conexión o recarga la página.';
   renderAuthGate();
  }
 };
 document.body.appendChild(s);
}
window.__gzLoadFallbackBridge=loadFallbackBridge;

if(authSt.enabled){
 armAuthSlow(4200);
 renderAuthGate();
 if(window.__gzBridge){
  connectFirebaseBridge(window.__gzBridge);
 }else{
  setTimeout(()=>{if(!bridge)loadFallbackBridge()},4200);
  setTimeout(()=>{
   if(!bridge&&authSt.status==='loading'){
    clearAuthSlow();
    if(AuthFlow.prefersLocal()){
     AuthFlow.enterLocalMode(true);
    }else{
     authSt.status='signedOut';
     authSt.err='El módulo de acceso de Google tardó demasiado. Puedes reintentar o continuar sin cuenta guardando en este navegador.';
     renderAuthGate();
    }
   }
  },10000);
 }
 setInterval(()=>{if(isUnlocked())tick()},20000);
}else{
 ensureSeed();D(today);render();setInterval(tick,20000);tick();
}
