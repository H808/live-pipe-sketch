(()=>{'use strict';
const VERSION='2.1';
// ===================== helpers =====================
const $=i=>document.getElementById(i);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const uid=()=>Math.random().toString(36).slice(2,9);
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const add=(p,v,s=1)=>[p[0]+v[0]*s,p[1]+v[1]*s];
const dist=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
const C=Math.cos(Math.PI/6);
const DIRS={N:[C,-.5],E:[C,.5],S:[-C,.5],W:[-C,-.5],U:[0,-1],D:[0,1]};
const OPP={N:'S',S:'N',E:'W',W:'E',U:'D',D:'U'};
const HZ=['N','E','S','W'];
const CARD=['North','East','South','West'];
const AXNAME={N:'up-right',E:'down-right',S:'down-left',W:'up-left'};
const axisOf=d=>d==='N'||d==='S'?'NS':d==='E'||d==='W'?'EW':'UD';
const isH=d=>d!=='U'&&d!=='D';
const IC={
 undo:'M8 6L3 11l5 5M3 11h11a6 6 0 016 6v1',redo:'M16 6l5 5-5 5M21 11H10a6 6 0 00-6 6v1',
 list:'M9 6h11M9 12h11M9 18h11M4.5 6h.01M4.5 12h.01M4.5 18h.01',exp:'M12 15V4M8 8l4-4 4 4M5 13v6h14v-6',
 more:'M5 12h.01M12 12h.01M19 12h.01',plus:'M12 5v14M5 12h14',minus:'M5 12h14',fit:'M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5',
 pipe:'M4 17l8-4.5V4',valve:'M4 7l16 10V7L4 17z',flange:'M3 12h6M15 12h6M10 5v14M14 5v14',red:'M5 5l14 4v6L5 19z',
 dots:'M6 6h.01M12 6h.01M18 6h.01M6 12h.01M12 12h.01M18 12h.01M6 18h.01M12 18h.01M18 18h.01',
 grid4:'M5 5h5v5H5zM14 5h5v5h-5zM5 14h5v5H5zM14 14h5v5h-5z',
 pen:'M4 20l4-1L19 8l-3-3L5 16l-1 4zM14 7l3 3',text:'M5 7V5h14v2M12 5v14M9 19h6',erase:'M4 20h16M7 16l8-10 5 4-8 10H8z',
 x:'M6 6l12 12M18 6L6 18',trash:'M5 7h14M10 7V4h4v3M7 7l1 13h8l1-13',flip:'M4 8h13l-3-3M20 16H7l3 3',
 turn:'M20 11a8 8 0 10-2.3 5.7M20 5v6h-6',cam:'M4 8h3l2-3h6l2 3h3v11H4zM12 17a4 4 0 100-8 4 4 0 000 8z',
 gear:'M12 15.5a3.5 3.5 0 100-7 3.5 3.5 0 000 7zM4 12h2M18 12h2M12 4v2M12 18v2M6.3 6.3l1.5 1.5M16.2 16.2l1.5 1.5M6.3 17.7l1.5-1.5M16.2 7.8l1.5-1.5',
 check:'M5 12l5 5 9-10',help:'M9.5 9a2.5 2.5 0 115 0c0 2-2.5 2-2.5 4M12 17h.01M12 21a9 9 0 100-18 9 9 0 000 18z',
 line:'M4 6h16M4 12h10M4 18h7',file:'M7 3h7l5 5v13H7zM14 3v5h5',sheet:'M4 5h16v14H4zM4 15h16M14 15v4',
 compass:'M12 21a9 9 0 100-18 9 9 0 000 18zM15.5 8.5l-2 5-5 2 2-5z',photo:'M4 5h16v14H4zM4 15l4-4 4 4 3-3 5 5M15.5 9.5h.01',
 pin:'M12 21s6-5.5 6-10a6 6 0 10-12 0c0 4.5 6 10 6 10zM12 13a2 2 0 100-4 2 2 0 000 4z',share:'M12 15V4M8 8l4-4 4 4M6 12H5v8h14v-8h-1',
 print:'M7 8V4h10v4M7 17H5V9h14v8h-2M7 14h10v6H7z',table:'M4 5h16v14H4zM4 10h16M10 5v14',cube:'M12 3l8 4.5v9L12 21l-8-4.5v-9zM12 12l8-4.5M12 12v9M12 12L4 7.5',
 copy:'M9 9h11v11H9zM5 15H4V4h11v1',laser:'M3 12h9M15 12h.01M18 9l3-1M18 12h3M18 15l3 1',down:'M12 4v11M8 11l4 4 4-4M5 20h14'
};
const icon=(k,c)=>`<svg class="i${c?' '+c:''}" viewBox="0 0 24 24" aria-hidden="true"><path d="${IC[k]}"/></svg>`;
function today(){const d=new Date();return d.toLocaleDateString(undefined,{month:'short',day:'numeric'})+' '+d.toLocaleTimeString([], {hour:'numeric',minute:'2-digit'})}
function dateStr(){const d=new Date();return String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')+'-'+d.getFullYear()}

// ===================== fittings catalog =====================
const FIT={
 gate:{n:'Gate valve',f:'valve',bom:'VALVE, GATE',cat:'valve'},
 globe:{n:'Globe valve',f:'valve',bom:'VALVE, GLOBE',cat:'valve'},
 ball:{n:'Ball valve',f:'valve',bom:'VALVE, BALL',cat:'valve'},
 check:{n:'Check valve',f:'valve',bom:'VALVE, CHECK',cat:'valve'},
 bfly:{n:'Butterfly valve',f:'valve',bom:'VALVE, BUTTERFLY',cat:'valve'},
 plug:{n:'Plug valve',f:'valve',bom:'VALVE, PLUG',cat:'valve'},
 ctrl:{n:'Control valve',f:'valve',bom:'VALVE, CONTROL',cat:'valve'},
 relief:{n:'Relief valve',f:'valve',bom:'VALVE, RELIEF',cat:'valve'},
 flange:{n:'Flange set',f:'flange',bom:'FLANGE',cat:'flange'},
 blind:{n:'Blind flange',f:'flange',bom:'FLANGE, BLIND',cat:'flange'},
 orifice:{n:'Orifice flanges',f:'flange',bom:'FLANGE, ORIFICE',cat:'flange'},
 specblind:{n:'Spectacle blind',f:'flange',bom:'SPECTACLE BLIND',cat:'flange'},
 redc:{n:'Reducer, concentric',f:'red',bom:'REDUCER, CONCENTRIC',cat:'fitting'},
 rede:{n:'Reducer, eccentric',f:'red',bom:'REDUCER, ECCENTRIC',cat:'fitting'},
 cap:{n:'Cap',f:'more',bom:'CAP',cat:'fitting'},
 union:{n:'Union',f:'more',bom:'UNION',cat:'fitting'},
 coupling:{n:'Coupling',f:'more',bom:'COUPLING',cat:'fitting'},
 strainer:{n:'Y strainer',f:'more',bom:'STRAINER, Y',cat:'valve'},
 support:{n:'Pipe support',f:'more',bom:'PIPE SUPPORT',cat:'support'},
 inst:{n:'Instrument',f:'more',bom:'INSTRUMENT CONNECTION',cat:'inst'},
 fw:{n:'Field weld',f:'more',bom:null},
 flow:{n:'Flow arrow',f:'more',bom:null}
};
const FAM={valve:'Valves',flange:'Flanges',red:'Reducers',more:'Other parts'};
const SIZES=['1/2"','3/4"','1"','1-1/2"','2"','3"','4"','6"','8"','10"','12"'];
function normSize(s){s=String(s||'').trim().toUpperCase().slice(0,16);if(!s)return'';if(/^[\d\s\/.\-X]+$/.test(s)&&!/"$/.test(s))s=s.replace(/\s*X\s*/g,'" x ')+'"';return s}

// ===================== store =====================
const KEY='lps.v2',OLD='lps.v1';
const DEF={theme:'light',hand:'right',sound:true,weld:true,grid:true,lw:3.5,fs:15,sym:12,dims:true,balloons:true,finger:false};
const DEFFAM={valve:'gate',flange:'flange',red:'redc',more:'cap'};
let store={cur:null,unit:'ftin',sk:{},tray:[],set:{...DEF},fam:{...DEFFAM}};
const okId=x=>typeof x==='string'&&/^[\w-]{1,24}$/.test(x);
const str=(x,n)=>String(x==null?'':x).slice(0,n||60);
function upgrade(sk){sk.v=2;if(!okId(sk.id))sk.id=uid();sk.name=str(sk.name||'Sketch',60);sk.north=(sk.north|0)%4;
 sk.nodes=(Array.isArray(sk.nodes)?sk.nodes:[]).filter(okId);if(!sk.nodes.length)sk.nodes=['n0'];
 sk.legs=(Array.isArray(sk.legs)?sk.legs:[]).filter(g=>g&&okId(g.id)&&sk.nodes.includes(g.a)&&sk.nodes.includes(g.b)&&DIRS[g.dir]);
 for(const g of sk.legs){g.len=g.len==null||isNaN(+g.len)?null:+g.len;g.size=str(g.size,16);g.tag=str(g.tag,30);g.src=str(g.src,8);if(g.raw!=null)g.raw=str(g.raw,40)}
 sk.fits=(Array.isArray(sk.fits)?sk.fits:[]).filter(f=>f&&okId(f.id)&&sk.legs.some(g=>g.id===f.leg));
 for(const f of sk.fits){f.t=clamp(+f.t||.5,0,1);f.size=str(f.size,16);f.tag=str(f.tag,24);f.rot=(f.rot|0)%4}
 sk.notes=(Array.isArray(sk.notes)?sk.notes:[]).filter(t=>t&&okId(t.id)&&isFinite(t.x)&&isFinite(t.y));for(const t of sk.notes)t.text=str(t.text,80);
 sk.ink=(Array.isArray(sk.ink)?sk.ink:[]).filter(s=>s&&Array.isArray(s.pts)&&s.pts.every(p=>Array.isArray(p)&&isFinite(p[0])&&isFinite(p[1])));
 if(sk.ninfo&&typeof sk.ninfo==='object'){for(const k in sk.ninfo){const v=sk.ninfo[k];if(!sk.nodes.includes(k)||!v||typeof v!=='object')delete sk.ninfo[k];else sk.ninfo[k]={t:str(v.t,8).replace(/\W/g,''),el:str(v.el,20)}}}else sk.ninfo={};
 for(const k of['line','title'])if(sk[k]&&typeof sk[k]==='object')for(const f in sk[k])sk[k][f]=str(sk[k][f],f==='notes'?300:60);sk.line=sk.line||{size:'',spec:'',no:'',service:''};
 sk.title=Object.assign({job:'',drawn:'',date:'',rev:'0',sheet:'1 OF 1',notes:''},sk.title||{});
 if(!sk.nodes.includes(sk.cursor))sk.cursor=sk.nodes[0];
 for(const f of sk.fits){if(f.type==='valve')f.type='gate';if(f.type==='red')f.type='redc';if(!FIT[f.type])f.type='coupling';f.flip=!!f.flip}
 return sk}
function blank(name,from){const b=upgrade({id:uid(),name,updated:Date.now(),nodes:['n0'],legs:[],fits:[],cursor:'n0'});
 if(from){b.line={...from.line};b.north=from.north;b.title.job=from.title.job;b.title.drawn=from.title.drawn}return b}
(function load(){
 try{const s=JSON.parse(localStorage.getItem(KEY)||'null');
  if(s&&s.sk){store=Object.assign(store,s);store.set={...DEF,...(s.set||{})};store.fam={...DEFFAM,...(s.fam||{})};store.tray=Array.isArray(s.tray)?s.tray:[]}
  else{const o=JSON.parse(localStorage.getItem(OLD)||'null');if(o&&o.sk){for(const id in o.sk)store.sk[id]=JSON.parse(JSON.stringify(o.sk[id]));store.unit=o.unit||'ftin';store.cur=o.cur}}
 }catch(e){}
 for(const id in store.sk)upgrade(store.sk[id]);
 for(const k in store.fam)if(!FIT[store.fam[k]])store.fam[k]=DEFFAM[k];
 if(!store.cur||!store.sk[store.cur]){const b=blank('Sketch '+today());store.sk[b.id]=b;store.cur=b.id}
})();
let S=store.sk[store.cur];
let undoS=[],redoS=[];
let tool='pipe',fitType='gate',sel=null,view={x:0,y:0,k:1},sview={x:0,y:0,k:1},mode='draw',traySel=null,lastP={},saved=true;
function save(){try{localStorage.setItem(KEY,JSON.stringify(store));saved=true}catch(e){saved=false}}
function persist(){store.sk[S.id]=S;save();queueDb(S)}
function commit(){S.updated=Date.now();persist();render()}
function snap(){undoS.push(JSON.stringify(S));if(undoS.length>80)undoS.shift();redoS=[]}
function restore(j){S=JSON.parse(j);store.sk[S.id]=S;if(sel&&!findSel())sel=null}
function undo(){if(!undoS.length)return;redoS.push(JSON.stringify(S));restore(undoS.pop());commit()}
function redo(){if(!redoS.length)return;undoS.push(JSON.stringify(S));restore(redoS.pop());commit()}

// ---------- save to Claude when the page runs inside Claude ----------
let db=null,dbT=null,dbQ=new Map(),dbState='';
function queueDb(sk){if(!db)return;dbQ.set(sk.id,sk);clearTimeout(dbT);dbT=setTimeout(flushDb,1500)}
async function flushDb(){if(!db||!dbQ.size)return;const items=[...dbQ.values()];dbQ.clear();
 for(const sk of items){try{await db.doc('sketches2/'+sk.id).set({name:sk.name,updated:sk.updated,data:JSON.stringify(sk)});dbState='saved'}catch(e){dbQ.set(sk.id,sk);dbState='offline';clearTimeout(dbT);dbT=setTimeout(flushDb,15000)}}
 if(drawerOpen&&tab==='sk')pane()}
(async()=>{try{const c=window.claude;if(!c||!c.use)return;db=await c.use('db');if(!db)return;
 const q=await db.collection('sketches2').get();let changed=false;
 for(const d of q.docs){const v=d.data();let sk;try{sk=upgrade(JSON.parse(v.data))}catch(e){continue}
  const mine=store.sk[sk.id];
  if(!mine||(sk.updated||0)>(mine.updated||0)){store.sk[sk.id]=sk;changed=true}
  else if((mine.updated||0)>(sk.updated||0))queueDb(mine)}
 for(const id in store.sk)if(!q.docs.some(d=>d.id===id))queueDb(store.sk[id]);
 dbState='saved';
 if(changed){S=store.sk[store.cur]||S;save();render()}
}catch(e){dbState='offline'}})();

// ---------- photos (kept in the browser database of this device) ----------
let idb=null,memPhotos=[];
function idbOpen(){return new Promise((res,rej)=>{try{const r=indexedDB.open('lps',1);r.onupgradeneeded=()=>{const s=r.result.createObjectStore('photos',{keyPath:'id'});s.createIndex('sk','sk')};r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)}catch(e){rej(e)}})}
async function idbReady(){if(idb)return idb;try{idb=await idbOpen()}catch(e){idb=null}return idb}
function tx(mode,fn){return new Promise((res,rej)=>{const t=idb.transaction('photos',mode);const st=t.objectStore('photos');const r=fn(st);t.oncomplete=()=>res(r&&r.result);t.onerror=()=>rej(t.error)})}
async function photosOf(skid){if(await idbReady()){try{return await tx('readonly',st=>st.index('sk').getAll(skid))||[]}catch(e){}}return memPhotos.filter(p=>p.sk===skid)}
async function photoPut(p){if(await idbReady()){try{await tx('readwrite',st=>st.put(p));return}catch(e){}}memPhotos=memPhotos.filter(x=>x.id!==p.id);memPhotos.push(p)}
async function photoDel(id){if(await idbReady()){try{await tx('readwrite',st=>st.delete(id));return}catch(e){}}memPhotos=memPhotos.filter(x=>x.id!==id)}
function shrink(file){return new Promise((res,rej)=>{const url=URL.createObjectURL(file);const im=new Image();
 im.onload=()=>{const m=1600,k=Math.min(1,m/Math.max(im.naturalWidth,im.naturalHeight));const c=document.createElement('canvas');c.width=Math.round(im.naturalWidth*k);c.height=Math.round(im.naturalHeight*k);
  c.getContext('2d').drawImage(im,0,0,c.width,c.height);URL.revokeObjectURL(url);res(c.toDataURL('image/jpeg',.82))};
 im.onerror=()=>{URL.revokeObjectURL(url);rej(new Error('That file is not a picture'))};im.src=url})}

// ===================== units =====================
function fmt(inch,u){u=u||store.unit;if(inch==null)return'?';const r=Math.round(inch);if(u==='in')return r+'"';const f=Math.floor(r/12),i=r-f*12;return f+"'-"+i+'"'}
function parseTyped(s){s=s.trim();if(!s)return null;let m=s.match(/^(\d+(?:\.\d+)?)'\s*(\d+(?:\.\d+)?)?"?$/);if(m)return(+m[1])*12+(+(m[2]||0));m=s.match(/^(\d+(?:\.\d+)?)"?$/);if(m)return+m[1];return null}
const UNIT={in:1,inch:1,ft:12,m:39.3701,cm:.393701,mm:.0393701};
function parseLaser(line){
 const m=line.match(/^([A-Z]{2}):(.+)$/);if(!m)return null;const code=m[1],rest=m[2];
 let v=null,u='';
 let a=rest.match(/^(-?[\d.]+):([a-zA-Z]+)$/);
 if(a&&UNIT[a[2].toLowerCase()]!=null){v=+a[1]*UNIT[a[2].toLowerCase()];u=a[2]}
 else{a=rest.match(/^(-?\d+)'\s*(\d+(?:\.\d+)?)?/);if(a){v=(+a[1])*12+(+(a[2]||0));u='ft-in'}}
 if(v==null||isNaN(v))return{code,raw:line};
 return{code,len:v,unit:u,raw:line}}
const srcName=s=>s==='DI'?'Direct shot':s==='SP'?'3D shot':s==='typed'?'Typed':'';
const srcShort=s=>s==='DI'?'Direct':s==='SP'?'3D':s==='typed'?'Typed':'';

// ===================== model =====================
function dname(d){if(d==='U')return'Up';if(d==='D')return'Down';return CARD[(HZ.indexOf(d)+(S.north||0))%4]}
function northAxis(){return HZ[(4-(S.north||0))%4]}
const legById=id=>S.legs.find(g=>g.id===id);
const fitById=id=>S.fits.find(f=>f.id===id);
function findSel(){if(!sel)return null;if(sel.k==='leg')return legById(sel.id);if(sel.k==='fit')return fitById(sel.id);if(sel.k==='node')return S.nodes.includes(sel.id)?sel.id:null;if(sel.k==='note')return S.notes.find(n=>n.id===sel.id);return null}
const effSize=g=>g.size||S.line.size||'';
const disp=L=>L==null?70:28+14*Math.sqrt(Math.max(L,0));
function layout(){const P={[S.nodes[0]]:[0,0]};let todo=[...S.legs],guard=0;
 while(todo.length&&guard++<500){const rest=[];for(const g of todo){if(P[g.a]){const d=DIRS[g.dir],l=disp(g.len);P[g.b]=[P[g.a][0]+d[0]*l,P[g.a][1]+d[1]*l]}else rest.push(g)}if(rest.length===todo.length)break;todo=rest}
 return P}
function nodeLegs(n){const r=[];for(const g of S.legs){if(g.a===n)r.push({g,d:g.dir,o:g.b});else if(g.b===n)r.push({g,d:OPP[g.dir],o:g.a})}return r}
function nodeKind(n){const L=nodeLegs(n),k=L.length;let kind;
 if(k===0)kind='start';else if(k===1)kind=n===S.nodes[0]?'start':'end';
 else if(k===2)kind=axisOf(L[0].d)===axisOf(L[1].d)?'straight':'elbow';
 else if(k===3)kind='tee';else kind='cross';
 return{kind,L}}
function nodeTitle(n){const{kind}=nodeKind(n);const t=(S.ninfo[n]||{}).t;
 if(kind==='elbow')return t==='sr'?'Elbow 90°, short radius':t==='miter'?'Miter 90°':t==='bend'?'Pipe bend 90°':'Elbow 90°, long radius';
 if(kind==='tee')return t==='olet'?'Olet branch':t==='stub'?'Stub-in branch':'Tee';
 return{cross:'Cross',start:'Start point',end:'Open end',straight:'Joint'}[kind]}
function fitPos(f,P){const g=legById(f.leg);if(!g||!P[g.a]||!P[g.b])return null;const a=P[g.a],b=P[g.b];return[a[0]+(b[0]-a[0])*f.t,a[1]+(b[1]-a[1])*f.t]}
function basis(g,f){const u=DIRS[g.dir],r=f.rot||0;let c;
 if(f.type==='support')c=isH(g.dir)?DIRS.D:(r%2?DIRS.N:DIRS.E);
 else{c=isH(g.dir)?(r%2?(axisOf(g.dir)==='NS'?DIRS.E:DIRS.N):DIRS.U):(r%2?DIRS.N:DIRS.E);if(r>=2)c=[-c[0],-c[1]]}
 return[u,c]}
function toWorld(px,py){return[(px-view.x)/view.k,(py-view.y)/view.k]}
function segDist(p,a,b){const dx=b[0]-a[0],dy=b[1]-a[1],L2=dx*dx+dy*dy||1;let t=((p[0]-a[0])*dx+(p[1]-a[1])*dy)/L2;t=clamp(t,0,1);const x=a[0]+t*dx,y=a[1]+t*dy;return[Math.hypot(p[0]-x,p[1]-y),t]}
function hitNode(w,P,tol){let best=null,bd=tol;for(const n of S.nodes){const p=P[n];if(!p)continue;const d=dist(w,p);if(d<bd){bd=d;best=n}}return best}
function hitLeg(w,P,tol){let best=null,bd=tol,bt=0;for(const g of S.legs){if(!P[g.a]||!P[g.b])continue;const[d,t]=segDist(w,P[g.a],P[g.b]);if(d<bd){bd=d;best=g;bt=t}}return best?{g:best,t:bt}:null}
function hitFit(w,P,tol){let best=null,bd=tol;for(const f of S.fits){const p=fitPos(f,P);if(!p)continue;const d=dist(w,p);if(d<bd){bd=d;best=f}}return best}
function hitNote(w){for(const t of S.notes){const wd=Math.max(30,t.text.length*store.set.fs*.56);if(w[0]>=t.x-8&&w[0]<=t.x+wd+8&&Math.abs(w[1]-t.y)<store.set.fs)return t}return null}
function hitInk(w,tol){for(const s of S.ink)for(const p of s.pts)if(Math.hypot(p[0]-w[0],p[1]-w[1])<tol)return s;return null}
function snapDir(dx,dy){const L=Math.hypot(dx,dy)||1;let best='E',bv=-2;for(const k in DIRS){const v=(dx*DIRS[k][0]+dy*DIRS[k][1])/L;if(v>bv){bv=v;best=k}}return best}

function splitLeg(g,t){
 t=clamp(t,.05,.95);
 const m='n'+uid();S.nodes.push(m);
 const d1=g.len==null?null:Math.max(1,Math.round(g.len*t));
 const g2={id:uid(),a:m,b:g.b,dir:g.dir,len:g.len==null?null:Math.max(1,g.len-d1),src:g.src,size:g.size,tag:''};
 g.b=m;g.len=d1;
 S.legs.splice(S.legs.indexOf(g)+1,0,g2);
 for(const f of S.fits)if(f.leg===g.id){if(f.t>t){f.leg=g2.id;f.t=(f.t-t)/(1-t)}else f.t=f.t/t}
 return m}
function nextShot(){return store.tray.find(s=>s.id===traySel)||store.tray[0]||null}
function useShot(g){const s=nextShot();if(!s)return false;g.len=s.len;g.src=s.src;g.raw=s.raw;store.tray=store.tray.filter(x=>x!==s);traySel=null;return true}
function addLeg(from,dir){
 snap();
 const b='n'+uid();S.nodes.push(b);
 const prev=nodeLegs(from)[0];
 const g={id:uid(),a:from,b,dir,len:null,src:'',size:prev?prev.g.size:'',tag:''};
 useShot(g);
 S.legs.push(g);S.cursor=b;sel={k:'leg',id:g.id};commit();return g}
function delLeg(g){snap();const a=g.a,b=g.b;S.legs=S.legs.filter(x=>x!==g);S.fits=S.fits.filter(f=>f.leg!==g.id);
 for(const x of S.legs){if(x.a===b)x.a=a;if(x.b===b)x.b=a}
 S.nodes=S.nodes.filter(n=>n!==b);delete S.ninfo[b];if(S.cursor===b)S.cursor=a;sel=null;commit();toast('Pipe removed. The rest moved back.',true)}

// 3D position of each node from real lengths, for the check and the parts list
function real3(){const V={N:[0,1,0],E:[1,0,0],S:[0,-1,0],W:[-1,0,0],Up:[0,0,1],Do:[0,0,-1]};const R={[S.nodes[0]]:{p:[0,0,0],unk:false}};let todo=[...S.legs],guard=0;
 while(todo.length&&guard++<500){const rest=[];for(const g of todo){const A=R[g.a];if(A){const nm=dname(g.dir);const v=V[nm.slice(0,2)]||V[nm[0]];const L=g.len||0;R[g.b]={p:[A.p[0]+v[0]*L,A.p[1]+v[1]*L,A.p[2]+v[2]*L],unk:A.unk||g.len==null}}else rest.push(g)}if(rest.length===todo.length)break;todo=rest}
 return R}
function netText(){const R=real3();const c=R[S.cursor];if(!c||!S.legs.length)return'';const[x,y,z]=c.p;const parts=[];
 if(Math.round(y))parts.push(fmt(Math.abs(y))+(y>0?' North':' South'));if(Math.round(x))parts.push(fmt(Math.abs(x))+(x>0?' East':' West'));if(Math.round(z))parts.push(fmt(Math.abs(z))+(z>0?' Up':' Down'));
 return(parts.join(', ')||'0"')+(c.unk?' (some pipes have no length)':'')}

function bom(){const rows=new Map();
 const put=(ord,desc,size,qty,ref,isLen)=>{const key=ord+'|'+desc+'|'+size;let r=rows.get(key);if(!r){r={ord,desc,size,qty:0,isLen:!!isLen,refs:[],miss:0};rows.set(key,r)}r.qty+=qty;if(ref)r.refs.push(ref);return r};
 const spec=S.line.spec?', '+S.line.spec.toUpperCase():'';
 for(const g of S.legs){const r=put(1,'PIPE'+spec,effSize(g),g.len||0,{k:'leg',id:g.id},true);if(g.len==null)r.miss++}
 for(const n of S.nodes){const{kind,L}=nodeKind(n);const t=(S.ninfo[n]||{}).t;
  if(kind==='elbow')put(2,t==='sr'?'ELBOW 90° SR':t==='miter'?'MITER 90°':t==='bend'?'PIPE BEND 90°':'ELBOW 90° LR',effSize(L[0].g),1,{k:'node',id:n});
  else if(kind==='tee'){const ss=[...new Set(L.map(x=>effSize(x.g)))].filter(Boolean);put(2,t==='olet'?'OLET':t==='stub'?'STUB-IN':(ss.length>1?'TEE, REDUCING':'TEE'),ss.join(' x '),1,{k:'node',id:n})}
  else if(kind==='cross')put(2,'CROSS',effSize(L[0].g),1,{k:'node',id:n})}
 for(const f of S.fits){const F=FIT[f.type];if(!F||!F.bom)continue;const g=legById(f.leg);const sz=f.size||(g?effSize(g):'');const ref={k:'fit',id:f.id};
  if(f.type==='flange'){put(3,'FLANGE',sz,2,ref);put(4,'GASKET',sz,1);put(5,'BOLT SET',sz,1)}
  else if(f.type==='orifice'){put(3,'FLANGE, ORIFICE',sz,2,ref);put(4,'GASKET',sz,2);put(5,'BOLT SET',sz,1);put(8,'ORIFICE PLATE',sz,1)}
  else if(f.type==='specblind'){put(3,'SPECTACLE BLIND',sz,1,ref);put(4,'GASKET',sz,1)}
  else put({fitting:2,flange:3,valve:6,support:7,inst:8}[F.cat]||9,F.bom,sz,1,ref)}
 const out=[...rows.values()].sort((a,b)=>a.ord-b.ord||a.desc.localeCompare(b.desc)||a.size.localeCompare(b.size,undefined,{numeric:true}));
 out.forEach((r,i)=>{r.item=i+1;r.q=r.isLen?fmt(r.qty,'ftin')+(r.miss?' + '+r.miss+' ?':''):String(r.qty)});return out}
