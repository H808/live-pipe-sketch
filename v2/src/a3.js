
// ===================== theme and view =====================
const PAL={light:{bg:'#FBFCFE',grid:'#E3E8EF',ink:'#0F1720',mute:'#4A5565',line:'#D3DAE3',card:'#FFFFFF',acc:'#1D4ED8',accs:'#DBE6FF',ok:'#15803D',bad:'#B42318',chip:'#EDF1F6'},
 dark:{bg:'#111418',grid:'#222933',ink:'#EEF1F5',mute:'#9AA4B2',line:'#2E3742',card:'#1A1F26',acc:'#3F72EA',accs:'#1E2B4D',ok:'#4ADE80',bad:'#F97066',chip:'#252C36'}};
function themeName(){const t=store.set.theme;return t==='auto'?(matchMedia('(prefers-color-scheme:dark)').matches?'dark':'light'):(t==='dark'?'dark':'light')}
const TH=()=>PAL[themeName()];
function applyTheme(){const p=TH(),r=document.documentElement;for(const k in p)r.style.setProperty('--'+k,p[k]);r.style.colorScheme=themeName();
 $('isop').setAttribute('stroke',p.grid);$('gridr').style.display=store.set.grid?'':'none';document.body.classList.toggle('lh',store.set.hand==='left');
 const m=document.querySelector('meta[name=theme-color]');if(m)m.content=p.bg}
const world=$('world'),cv=$('cv'),over=$('over'),stage=$('stage');
function drawStyle(){const T=TH(),s=store.set;return{ink:T.ink,paper:T.bg,acc:T.acc,mute:T.mute,lw:s.lw,fs:s.fs,k:s.sym,weld:s.weld,labels:'inline',er:10,tf:p=>p,sc:1,startMark:true,font:null}}
function render(){const T=TH(),P=layout();lastP=P;const G=svgG();
 if(sel){const o=findSel();if(!o)sel=null;
  else if(sel.k==='leg'){if(P[o.a]&&P[o.b])G.line(P[o.a],P[o.b],16,T.acc+'44')}
  else if(sel.k==='fit'){const p=fitPos(o,P);if(p)G.circle(p,store.set.sym*2.4,T.acc+'30',2,T.acc)}
  else if(sel.k==='node'){if(P[o])G.circle(P[o],16,T.acc+'30',2,T.acc)}
  else if(sel.k==='note'){const f=store.set.fs,wd=Math.max(30,o.text.length*f*.56);G.poly([[o.x-6,o.y-f],[o.x+wd+6,o.y-f],[o.x+wd+6,o.y+f],[o.x-6,o.y+f]],1,T.acc+'22',1.5,T.acc)}}
 drawModel(G,P,drawStyle());
 const c=P[S.cursor];if(c&&tool==='pipe')G.o.push(`<circle cx="${r1(c[0])}" cy="${r1(c[1])}" r="11" fill="none" stroke="${T.acc}" stroke-width="3"><animate attributeName="r" values="9;13;9" dur="1.6s" repeatCount="indefinite"/></circle>`);
 world.innerHTML=G.o.join('');over.innerHTML='';over.dataset.h='';applyView();
 renderTray();renderInsp();hint();renderTop();
 if(drawerOpen&&tab==='parts')pane();
 if(mode==='sheet')renderSheet()}
function applyView(){const t=`translate(${r1(view.x)} ${r1(view.y)}) scale(${view.k})`;world.setAttribute('transform',t);over.setAttribute('transform',t);$('iso').setAttribute('patternTransform',t)}
function fit(){const P=layout(),pts=Object.values(P),r=stage.getBoundingClientRect();
 const x0=Math.min(...pts.map(p=>p[0])),x1=Math.max(...pts.map(p=>p[0])),y0=Math.min(...pts.map(p=>p[1])),y1=Math.max(...pts.map(p=>p[1]));
 const w=Math.max(x1-x0,200),hh=Math.max(y1-y0,200),k=clamp(Math.min((r.width-260)/w,(r.height-280)/hh),.35,2.2);
 view.k=k;view.x=r.width/2-(x0+x1)/2*k;view.y=r.height/2-10-(y0+y1)/2*k;applyView()}
function keepVisible(){const c=layout()[S.cursor];if(!c)return;const r=stage.getBoundingClientRect(),sx=c[0]*view.k+view.x,sy=c[1]*view.k+view.y;
 let bad=sx<60||sy<60||sx>r.width-60||sy>r.height-60;
 if(!bad)for(const id of['tl','tr','dock','insp','tray','zoom']){const el=$(id);if(!el||el.hidden)continue;const b=el.getBoundingClientRect();if(!b.width)continue;
  if(sx>b.left-r.left-34&&sx<b.right-r.left+34&&sy>b.top-r.top-34&&sy<b.bottom-r.top+34){bad=true;break}}
 if(bad){view.x+=r.width/2-sx;view.y+=r.height/2-sy;applyView()}}
function zoomBy(f){const r=stage.getBoundingClientRect(),v=V(),p=[r.width/2,r.height/2],k=clamp(v.k*f,.15,5),wx=(p[0]-v.x)/v.k,wy=(p[1]-v.y)/v.k;v.k=k;v.x=p[0]-wx*k;v.y=p[1]-wy*k;applyV()}
const V=()=>mode==='sheet'?sview:view;
function applyV(){mode==='sheet'?applySheet():applyView()}
function renderSheet(){$('sheetbox').innerHTML=sheetSVG();applySheet()}
function applySheet(){$('sheetbox').style.transform=`translate(${r1(sview.x)}px,${r1(sview.y)}px) scale(${sview.k})`}
function fitSheet(){const r=stage.getBoundingClientRect(),k=Math.min((r.width-40)/SH.W,(r.height-124)/SH.H);sview.k=k;sview.x=(r.width-SH.W*k)/2;sview.y=84+(r.height-104-SH.H*k)/2;applySheet()}
function setMode(m){mode=m;document.body.classList.toggle('sheet',m==='sheet');$('sheetw').hidden=m!=='sheet';for(const b of $('mode').children)b.classList.toggle('on',b.dataset.m===m);closePops();render();if(m==='sheet')fitSheet()}

// ===================== top bar, tray, hint =====================
function renderTop(){$('nameb').textContent=S.name;$('undo').disabled=!undoS.length;$('redo').disabled=!redoS.length;
 $('stat').innerHTML=(saved?icon('check')+'<span>Saved'+(offlineReady?'. Works offline':'')+'. Not to scale.</span>':'<span>Not saved. Storage is full.</span>');
 $('northb').innerHTML=northIcon()}
function northIcon(){const v=DIRS[northAxis()],c=[12,12],a=add(c,v,-8),b=add(c,v,8),n=[-v[1],v[0]],h1=add(add(c,v,3),n,4),h2=add(add(c,v,3),n,-4);
 return`<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M${r1(a[0])} ${r1(a[1])}L${r1(b[0])} ${r1(b[1])}M${r1(h1[0])} ${r1(h1[1])}L${r1(b[0])} ${r1(b[1])}L${r1(h2[0])} ${r1(h2[1])}"/><text x="${v[0]>0?3:17}" y="22" font-size="9" font-weight="700" fill="currentColor" stroke="none">N</text></svg>`}
function renderTray(){const n=store.tray.length,w=S.legs.filter(g=>g.len==null).length,nx=nextShot();
 $('tlab').firstElementChild.textContent=n?'Shots waiting':'No shots yet';
 $('tsub').textContent=n?('Draw '+n+(n===1?' pipe':' pipes')):w?'Shoot the dashed pipe':'Shoot or type';
 $('chips').innerHTML=store.tray.map(s=>`<button class="chip${s===nx?' on':''}" data-shot="${s.id}" aria-label="Shot ${esc(fmt(s.len))}${s===nx?', next':''}"><b>${esc(fmt(s.len))}</b><span>${srcShort(s.src)}${s===nx?', next':''}</span>${s===nx?`<span class="cx" data-del="${s.id}" role="button" aria-label="Remove this shot">${icon('x')}</span>`:''}</button>`).join('')}
$('chips').addEventListener('click',e=>{const d=e.target.closest('[data-del]');if(d){store.tray=store.tray.filter(s=>s.id!==d.dataset.del);traySel=null;save();renderTray();renderInsp();hint();return}
 const b=e.target.closest('[data-shot]');if(b){traySel=b.dataset.shot;renderTray();renderInsp()}});
function flash(){const t=$('tray');t.classList.remove('flash');void t.offsetWidth;t.classList.add('flash')}
function hint(){let t='';const n=store.tray.length;
 if(mode!=='draw'||drawerOpen)t='';
 else if(tool==='pipe'){if(!S.legs.length)t=n?'Draw a line from the blue ring. Draw it the way the pipe goes.':'Shoot the laser. Then draw a line from the blue ring.';else if(n&&!sel)t='Draw a line for the next pipe. Start on a pipe to make a branch.'}
 else if(tool==='fit')t='Tap a pipe to add: '+FIT[fitType].n.toLowerCase();
 else if(tool==='erase')t='Tap a pipe, a part or a note to remove it';
 else if(tool==='text')t='Tap the place for the note';
 else if(tool==='pen')t='Write or draw by hand. Press harder for a thick line.';
 $('tip').textContent=t}
let tT;function toast(t,withUndo){$('tt').textContent=t;$('tu').hidden=!withUndo;$('toast').classList.toggle('plain',!withUndo);$('toast').classList.add('show');clearTimeout(tT);tT=setTimeout(()=>$('toast').classList.remove('show'),3800)}
$('tu').onclick=()=>{undo();$('toast').classList.remove('show')};

// ===================== sound =====================
let actx=null;
function beep(f,ms){if(!store.set.sound)return;try{const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return;actx=actx||new AC();if(actx.state==='suspended')actx.resume();
 const o=actx.createOscillator(),g=actx.createGain(),t=actx.currentTime,d=(ms||90)/1000;o.frequency.value=f||880;g.gain.setValueAtTime(.16,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g);g.connect(actx.destination);o.start(t);o.stop(t+d+.02)}catch(e){}}
addEventListener('pointerdown',()=>{try{const AC=window.AudioContext||window.webkitAudioContext;if(AC){actx=actx||new AC();actx.resume()}}catch(e){}},{once:true,capture:true});

// ===================== shots =====================
function takeShot(len,src,raw){
 if(pad){pdv=String(Math.round(len*10)/10);padSrc=src;padRaw=raw;padDraw();beep();return}
 const w=S.legs.find(g=>g.len==null);
 if(w){snap();w.len=len;w.src=src;w.raw=raw;sel={k:'leg',id:w.id};commit();toast('Shot put on the dashed pipe: '+fmt(len));beep(1175);flash();return}
 store.tray.push({id:uid(),len,src,raw});if(store.tray.length>12)store.tray.shift();save();renderTray();renderInsp();hint();beep();flash();
 const c=$('chips');c.scrollLeft=c.scrollWidth}

// ===================== tools dock and parts palette =====================
const DOCK=[['pipe','Pipe','pipe'],['valve','Valve','valve'],['flange','Flange','flange'],['red','Reducer','red'],['more','More','grid4'],['pen','Pen','pen'],['text','Note','text'],['erase','Erase','erase']];
function renderDock(){$('dock').innerHTML=DOCK.map(([k,l,ic])=>{const on=k===tool||(tool==='fit'&&FIT[fitType].f===k);return`<button data-tool="${k}"${on?' class="on"':''} aria-label="${l}" aria-pressed="${on}">${icon(ic)}<span>${l}</span></button>`}).join('')}
let lpT=null,lpFired=false,palMode=null;
$('dock').addEventListener('pointerdown',e=>{const b=e.target.closest('button');if(!b)return;lpFired=false;clearTimeout(lpT);if(FAM[b.dataset.tool])lpT=setTimeout(()=>{lpFired=true;pickFam(b.dataset.tool,true)},450)});
for(const t of['pointerup','pointerleave','pointercancel'])$('dock').addEventListener(t,()=>clearTimeout(lpT));
function pickFam(k,open){const was=tool==='fit'&&FIT[fitType].f===k;tool='fit';fitType=store.fam[k];sel=null;renderDock();render();if(open||was||k==='more')openPal(k);else closePal()}
$('dock').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(lpFired){lpFired=false;return}const k=b.dataset.tool;$('menu').hidden=true;$('npop').hidden=true;
 if(FAM[k])return pickFam(k,false);
 tool=k;closePal();sel=null;renderDock();render()});
function symPreview(t){const G=svgG(),T=TH(),st={ink:T.ink,paper:T.card,mute:T.mute,lw:3,fs:11,font:null};const y=t==='support'?14:t==='ctrl'||t==='inst'||t==='relief'||t==='specblind'||t==='orifice'?28:t==='strainer'?16:21;
 G.line([3,y],[53,y],2.6,T.ink);drawSym(G,t,[28,y],[1,0],t==='support'?[0,1]:[0,-1],t==='inst'?6.5:7.5,false,st,'');
 return`<svg viewBox="0 0 56 40" aria-hidden="true">${G.o.join('')}</svg>`}
function openPal(fam,changeId){palMode={fam,changeId};const el=$('pal'),cur=changeId?(fitById(changeId)||{}).type:(tool==='fit'?fitType:null);let h='';
 for(const f in FAM)h+=`<h4 id="pf_${f}">${FAM[f]}</h4><div class="pg">`+Object.keys(FIT).filter(t=>FIT[t].f===f).map(t=>`<button data-fit="${t}"${cur===t?' class="on"':''}>${symPreview(t)}<span>${FIT[t].n}</span></button>`).join('')+'</div>';
 el.innerHTML=h;el.hidden=false;const a=$('pf_'+fam);el.scrollTop=a?a.offsetTop-10:0}
function closePal(){$('pal').hidden=true;palMode=null}
$('pal').addEventListener('click',e=>{const b=e.target.closest('[data-fit]');if(!b)return;const t=b.dataset.fit;
 if(palMode&&palMode.changeId){const f=fitById(palMode.changeId);if(f){snap();f.type=t;commit()}}
 else{fitType=t;store.fam[FIT[t].f]=t;tool='fit';save();renderDock();hint()}
 closePal()});
function closePops(){$('menu').hidden=true;$('npop').hidden=true;closePal()}

// ===================== inspector (change anything later) =====================
let inspDir=false;
function renderInsp(){const el=$('insp'),o=findSel();if(!o||drawerOpen||mode!=='draw'){el.hidden=true;return}let h='';
 if(sel.k==='leg'){const i=S.legs.indexOf(o)+1,nx=nextShot();
  h=`<div class="ih"><span>Pipe ${i}, going ${dname(o.dir).toLowerCase()}</span><span>${srcName(o.src)}</span></div>
<button class="big${o.len==null?' q':''}" data-act="len" aria-label="Change the length">${esc(fmt(o.len))}<small>tap to change</small></button>
<div class="irow"><button class="ob" data-act="size">${effSize(o)?'Size '+esc(effSize(o)):'Set size'}</button><button class="ob" data-act="tag">${o.tag?esc(o.tag):'Add tag'}</button></div>
<div class="irow">${nx?`<button class="ob go" data-act="useshot">Use shot ${esc(fmt(nx.len))}</button>`:''}<button class="ob${inspDir?' on':''}" data-act="dir">Direction</button><button class="ob sq bad" data-act="del" aria-label="Delete this pipe">${icon('trash')}</button></div>
${inspDir?`<div class="dirg">${['N','E','S','W','U','D'].map(d=>`<button class="ob${o.dir===d?' on':''}" data-dir="${d}">${dname(d)}</button>`).join('')}</div>`:''}`}
 else if(sel.k==='fit'){const g=legById(o.leg),sz=o.size||(g?effSize(g):'');
  h=`<div class="ih"><span>${FIT[o.type].n}</span><span>on pipe ${S.legs.indexOf(g)+1}</span></div>
<div class="irow"><button class="ob" data-act="type">Change the type</button></div>
<div class="irow"><button class="ob" data-act="size">${sz?'Size '+esc(sz):'Set size'}</button><button class="ob" data-act="tag">${o.tag?esc(o.tag):'Add tag'}</button></div>
<div class="irow"><button class="ob" data-act="flip">${icon('flip')}Flip</button><button class="ob" data-act="rot">${icon('turn')}Turn</button><button class="ob sq bad" data-act="del" aria-label="Delete this part">${icon('trash')}</button></div>
<div class="muted">Drag the part to slide it on the pipe.</div>`}
 else if(sel.k==='node'){const{kind}=nodeKind(o),inf=S.ninfo[o]||{},t=inf.t||'';
  const opts=kind==='elbow'?[['','Long radius'],['sr','Short radius'],['miter','Miter'],['bend','Bend']]:kind==='tee'?[['','Tee'],['olet','Olet'],['stub','Stub-in']]:[];
  h=`<div class="ih"><span>${nodeTitle(o)}</span><span>${S.cursor===o?'next pipe starts here':''}</span></div>
${opts.length?`<div class="irow">${opts.map(([v,l])=>`<button class="ob${t===v?' on':''}" data-nt="${v}">${l}</button>`).join('')}</div>`:''}
<div class="irow"><button class="ob" data-act="el">${inf.el?'EL. '+esc(inf.el):'Add elevation'}</button></div>`}
 else if(sel.k==='note'){h=`<div class="ih"><span>Note</span><span></span></div><div style="font-weight:600">${esc(o.text)}</div>
<div class="irow"><button class="ob" data-act="edit">Change the text</button><button class="ob sq bad" data-act="del" aria-label="Delete this note">${icon('trash')}</button></div><div class="muted">Drag the note to move it.</div>`}
 el.innerHTML=h;el.hidden=false}
$('insp').addEventListener('click',e=>{const b=e.target.closest('button');const o=findSel();if(!b||!o)return;const a=b.dataset.act;
 if(b.dataset.dir){const d=b.dataset.dir;if(d===o.dir)return;if(nodeLegs(o.a).some(x=>x.g!==o&&x.d===d)){toast('A pipe already goes that way from there');return}snap();o.dir=d;commit();return}
 if(b.dataset.nt!==undefined){snap();S.ninfo[o]=Object.assign({},S.ninfo[o],{t:b.dataset.nt});commit();return}
 if(sel.k==='leg'){
  if(a==='len')openPad(o);
  else if(a==='size')ask('Pipe size','',v=>{snap();o.size=normSize(v);commit()},SIZES,effSize(o));
  else if(a==='tag')ask('Tag for this pipe',o.tag,v=>{snap();o.tag=v.trim().slice(0,30);commit()});
  else if(a==='useshot'){snap();if(useShot(o)){save();commit()}}
  else if(a==='dir'){inspDir=!inspDir;renderInsp()}
  else if(a==='del')delLeg(o)}
 else if(sel.k==='fit'){
  if(a==='type')openPal(FIT[o.type].f,o.id);
  else if(a==='size')ask('Size of this part','',v=>{snap();o.size=normSize(v);commit()},SIZES,o.size);
  else if(a==='tag')ask(o.type==='inst'?'Instrument letters, for example PI':'Tag for this part',o.tag,v=>{snap();o.tag=v.trim().slice(0,24);commit()});
  else if(a==='flip'){snap();o.flip=!o.flip;commit()}
  else if(a==='rot'){snap();o.rot=((o.rot||0)+1)%4;commit()}
  else if(a==='del'){snap();S.fits=S.fits.filter(x=>x!==o);sel=null;commit();toast(FIT[o.type].n+' removed',true)}}
 else if(sel.k==='node'){if(a==='el')ask('Elevation at this point, for example 102\'-6"',(S.ninfo[o]||{}).el||'',v=>{snap();S.ninfo[o]=Object.assign({},S.ninfo[o],{el:v.trim().slice(0,20)});commit()})}
 else if(sel.k==='note'){
  if(a==='edit')ask('Note text',o.text,v=>{v=v.trim().slice(0,80);if(!v)return;snap();o.text=v;commit()});
  else if(a==='del'){snap();S.notes=S.notes.filter(x=>x!==o);sel=null;commit();toast('Note removed',true)}}});

// ===================== keypad and small dialogs =====================
let pad=null,pdv='',padSrc='typed',padRaw='';
$('pk').innerHTML=['7','8','9','4','5','6','1','2','3',"'",'0','⌫'].map(k=>`<button data-k="${k}"${k==='⌫'?' aria-label="Delete one digit"':k==="'"?' aria-label="Feet mark"':''}>${k}</button>`).join('');
function openPad(target){pad={target};pdv=target&&target.len!=null?String(Math.round(target.len)):'';padSrc='typed';padRaw='';
 $('pt').textContent=target?'Change the length of pipe '+(S.legs.indexOf(target)+1)+'. You can also shoot the laser.':'Type a length. You can also shoot the laser.';padDraw();$('padw').classList.add('show')}
function closePad(){$('padw').classList.remove('show');pad=null}
function padDraw(){const v=parseTyped(pdv);$('pd').textContent=pdv?(pdv+(v!=null?'  =  '+fmt(v):'')):'0';$('pd').classList.toggle('bad',!!pdv&&v==null)}
$('pk').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const k=b.dataset.k;padSrc='typed';if(k==='⌫')pdv=pdv.slice(0,-1);else if(k==="'"){if(!pdv.includes("'")&&pdv)pdv+="'"}else if(pdv.length<9)pdv+=k;padDraw()});
$('pc').onclick=closePad;
$('po').onclick=()=>{const v=parseTyped(pdv);if(v==null||v<=0){$('pd').classList.add('bad');return}const g=pad&&pad.target,src=padSrc,raw=padRaw;closePad();
 if(g){snap();g.len=v;g.src=src;if(raw)g.raw=raw;commit()}else takeShot(v,src,raw)};
$('padw').addEventListener('click',e=>{if(e.target.id==='padw')closePad()});
addEventListener('keydown',e=>{if(!pad)return;if(/^[0-9]$/.test(e.key)){if(pdv.length<9)pdv+=e.key;padDraw()}else if(e.key==='Backspace'){pdv=pdv.slice(0,-1);padDraw()}else if(e.key==="'"){if(!pdv.includes("'")&&pdv)pdv+="'";padDraw()}else if(e.key==='Enter')$('po').onclick();else if(e.key==='Escape')closePad()});
let askCb=null;
function ask(q,v,cb,chips,cur){$('aq').textContent=q;$('ai').value=v||'';$('ai').placeholder=cur?'Now: '+cur:'';$('aqc').innerHTML=(chips||[]).map(c=>`<button data-c="${esc(c)}">${esc(c)}</button>`).join('');askCb=cb;$('ask').classList.add('show');if(!chips)setTimeout(()=>$('ai').focus(),60)}
function askDone(v){const cb=askCb;$('ask').classList.remove('show');askCb=null;$('ai').blur();if(cb&&v!=null)cb(v)}
$('an').onclick=()=>askDone(null);$('ay').onclick=()=>askDone($('ai').value);
$('aqc').addEventListener('click',e=>{const b=e.target.closest('[data-c]');if(b)askDone(b.dataset.c)});
$('ai').addEventListener('keydown',e=>{if(e.key==='Enter')askDone($('ai').value);else if(e.key==='Escape')askDone(null)});
$('ask').addEventListener('click',e=>{if(e.target.id==='ask')askDone(null)});

// ===================== drawer =====================
const TABS=[['parts','Parts'],['line','Line data'],['photos','Photos'],['laser','Laser'],['sk','Sketches'],['set','Settings']];
let drawerOpen=false,tab='parts';
function openDrawer(t){if(t)tab=t;drawerOpen=true;$('drawer').hidden=false;closePops();pane();renderInsp();hint()}
function closeDrawer(){drawerOpen=false;$('drawer').hidden=true;renderInsp();hint()}
$('dclose').onclick=closeDrawer;
$('dtabs').addEventListener('click',e=>{const b=e.target.closest('button');if(b){tab=b.dataset.t;pane()}});
function seg(key,opts){const cur=store.set[key];return`<div class="seg">${opts.map(([v,l])=>`<button data-set="${key}" data-v="${v}"${String(cur)===String(v)?' class="on"':''}>${l}</button>`).join('')}</div>`}
function field(path,label,ta){const[a,b]=path.split('.');const v=S[a][b]||'';return`<label for="f_${a}_${b}">${label}</label>`+(ta?`<textarea id="f_${a}_${b}" data-f="${path}">${esc(v)}</textarea>`:`<input id="f_${a}_${b}" data-f="${path}" value="${esc(v)}" autocomplete="off" autocapitalize="characters">`)}
function pane(){$('dtabs').innerHTML=TABS.map(([k,l])=>`<button data-t="${k}"${k===tab?' class="on"':''}>${l}</button>`).join('');const p=$('pane');
 if(tab==='parts'){const B=bom(),net=netText();
  const kinds={elbow:0,tee:0};for(const n of S.nodes){const k=nodeKind(n).kind;if(k==='elbow')kinds.elbow++;if(k==='tee')kinds.tee++;if(k==='cross')kinds.tee++}
  const tot=S.legs.reduce((s,g)=>s+(g.len||0),0),miss=S.legs.filter(g=>g.len==null).length;
  p.innerHTML=`<h3>${esc(S.name)}</h3><div class="sum"><span>Pipe total</span><b>${esc(fmt(tot))}${miss?' + '+miss+' ?':''}</b><span>Pipes</span><b>${S.legs.length}</b><span>Elbows</span><b>${kinds.elbow}</b><span>Tees</span><b>${kinds.tee}</b><span>Other parts</span><b>${S.fits.filter(f=>FIT[f.type].bom).length}</b></div>
${net?`<h3>Check</h3><p class="muted">From the start to the blue ring: ${esc(net)}.</p>`:''}
<h3>Parts table</h3>${B.length?`<table class="bom"><thead><tr><th>Item</th><th>Qty</th><th>Size</th><th>Description</th></tr></thead><tbody>${B.map(r=>`<tr><td>${r.item}</td><td>${esc(r.q)}</td><td>${esc(r.size)}</td><td>${esc(r.desc)}</td></tr>`).join('')}</tbody></table>`:'<p class="muted">No parts yet.</p>'}
<div class="btns"><button class="ob" data-act="copy">${icon('copy')}Copy the list</button><button class="ob" data-act="csv">${icon('table')}Spreadsheet file</button></div>
<h3>Pipes</h3>${S.legs.length?S.legs.map((g,i)=>`<button class="lrow${sel&&sel.k==='leg'&&sel.id===g.id?' sel':''}" data-g="${g.id}"><span class="n">${i+1}</span><span>${dname(g.dir)}</span><span class="len${g.len==null?' q':''}">${esc(fmt(g.len))}</span><span class="src">${srcShort(g.src)}${effSize(g)?' · '+esc(effSize(g)):''}</span></button>`).join(''):'<p class="muted">No pipes yet. Shoot the laser, then draw a line.</p>'}
<h3>Units</h3><div class="seg"><button data-unit="ftin"${store.unit==='ftin'?' class="on"':''}>Feet and inches</button><button data-unit="in"${store.unit==='in'?' class="on"':''}>Inches</button></div>`}
 else if(tab==='line'){p.innerHTML=`<h3>Line data</h3><p class="muted">Set these one time. Each new pipe copies the size.</p>
${field('line.size','Line size, for example 2"')}${field('line.spec','Pipe spec or class')}${field('line.no','Line number')}${field('line.service','Service, for example steam')}
<h3>Title block</h3><p class="muted">These show on the drawing sheet.</p>
${field('title.job','Job')}${field('title.drawn','Drawn by')}${field('title.date','Date (empty = today)')}${field('title.rev','Revision')}${field('title.sheet','Sheet')}${field('title.notes','Notes for the sheet, one per line',1)}`}
 else if(tab==='photos'){p.innerHTML=`<h3>Photos</h3><div class="btns"><button class="ob go" data-act="cam">${icon('cam')}Take a photo</button><button class="ob" data-act="lib">${icon('photo')}Pick photos</button></div>
<div class="pgrid" id="pgrid"></div><p class="muted">Photos stay on this iPad with the sketch. To let Claude compare the photos with the sketch, tap Export, then Share for a check.</p>`;loadPhotos()}
 else if(tab==='laser'){p.innerHTML=`<h3>Laser</h3><p class="muted">${native?'Tap Connect, then pick L7 in the list.':navigator.bluetooth?'This browser can use Bluetooth. Tap Connect, then pick L7 in the list.':'This browser has no Bluetooth. On the iPad, open this page in the Bluefy app. You can still type lengths.'}</p>
<div class="btns"><button class="ob go" data-act="lc"${nativeBusy?' disabled':''}>${dev?'Reconnect':'Connect'}</button>${native?'':'<button class="ob" data-act="la">Show all devices</button>'}<button class="ob" data-act="ld"${dev?'':' disabled'}>Disconnect</button></div>
<p class="muted">The laser talks to one app at a time. Close the MakaGiC app and Iso Sketch first.</p>
<h3>Raw laser lines</h3><div class="raw" id="rawb">${esc(rawLog.join('\n'))||'Nothing yet.'}</div>
<h3>Practice without the laser</h3><p class="muted">These buttons act like a laser shot.</p>
<div class="btns"><button class="ob" data-fake="DI">Fake direct shot</button><button class="ob" data-fake="SP">Fake 3D shot</button><button class="ob" data-fake="RT">Fake live line</button></div>`;const r=$('rawb');r.scrollTop=1e6}
 else if(tab==='sk'){const list=Object.values(store.sk).sort((a,b)=>b.updated-a.updated);
  p.innerHTML=`<h3>Sketches</h3><p class="muted">${db?(dbState==='offline'?'Saved on this iPad. Will save to Claude when online.':'Saved on this iPad and in Claude.'):'Saved on this iPad, in this browser only. Save a file to keep a copy.'}</p>
<div class="btns"><button class="ob go" data-act="new">New sketch</button><button class="ob" data-act="ren">Rename</button><button class="ob" data-act="dup">Make a copy</button></div>
<div class="btns"><button class="ob" data-act="savef">${icon('down')}Save a file</button><button class="ob" data-act="openf">${icon('file')}Open a file</button></div>`+
  list.map(s=>`<div class="sk"><span>${esc(s.name)}<br><small>${s.legs.length} pipes</small></span>${s.id===S.id?'<small>open</small>':`<button class="ob" style="flex:none" data-open="${s.id}">Open</button>`}<button class="ob sq bad" data-delsk="${s.id}" aria-label="Delete ${esc(s.name)}">${icon('trash')}</button></div>`).join('')}
 else if(tab==='set'){const row=(l,c)=>`<div class="setr"><span>${l}</span>${c}</div>`;
  p.innerHTML=`<h3>Look</h3>${row('Colors',seg('theme',[['light','Light'],['dark','Dark'],['auto','Auto']]))}${row('Pencil hand',seg('hand',[['left','Left'],['right','Right']]))}${row('Grid',seg('grid',[[true,'On'],[false,'Off']]))}
<h3>Drawing</h3>${row('Pipe line',seg('lw',[[2.5,'Thin'],[3.5,'Normal'],[4.5,'Bold']]))}${row('Text',seg('fs',[[13,'Small'],[15,'Normal'],[18,'Large']]))}${row('Symbols',seg('sym',[[9,'Small'],[12,'Normal'],[15,'Large']]))}${row('Weld dots',seg('weld',[[true,'On'],[false,'Off']]))}
<h3>Drawing sheet</h3>${row('Dimension lines',seg('dims',[[true,'On'],[false,'Off']]))}${row('Item numbers',seg('balloons',[[true,'On'],[false,'Off']]))}
<h3>Input</h3>${row('Sound on each shot',seg('sound',[[true,'On'],[false,'Off']]))}${row('Fingers also draw',seg('finger',[[true,'On'],[false,'Off']]))}
<p class="muted">Apple Pencil: pressure and hover work here. Squeeze, double-tap and barrel roll need the real app.</p>
<h3>About</h3><p class="muted">Live pipe sketch, version ${VERSION}. The tool only listens to the laser. It sends nothing to it.</p>`}}
$('pane').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const a=b.dataset.act;
 if(b.dataset.set){let v=b.dataset.v;if(v==='true')v=true;else if(v==='false')v=false;else if(!isNaN(+v))v=+v;store.set[b.dataset.set]=v;save();applyTheme();render();pane();return}
 if(b.dataset.unit){store.unit=b.dataset.unit;save();render();return}
 if(b.dataset.g){sel={k:'leg',id:b.dataset.g};inspDir=false;render();return}
 if(b.dataset.fake)return fake(b.dataset.fake);
 if(b.dataset.ph)return openPhoto(b.dataset.ph);
 if(b.dataset.open){S.updated=S.updated||Date.now();persist();store.cur=b.dataset.open;S=store.sk[store.cur];undoS=[];redoS=[];sel=null;save();render();pane();fit();return}
 if(b.dataset.delsk){const id=b.dataset.delsk,s=store.sk[id];ask('Delete "'+s.name+'"? Type YES.','',v=>{if(v.trim().toLowerCase()!=='yes')return;delete store.sk[id];if(db)db.doc('sketches2/'+id).delete().catch(()=>{});photosOf(id).then(l=>l.forEach(x=>photoDel(x.id)));
   if(id===S.id){const o=Object.values(store.sk)[0]||blank('Sketch '+today());store.sk[o.id]=o;store.cur=o.id;S=o;undoS=[];redoS=[];sel=null}save();render();pane()});return}
 if(a==='copy')return copyList();if(a==='csv')return doExport('csv');
 if(a==='cam')return $('fcam').click();if(a==='lib')return $('flib').click();
 if(a==='lc')return connect(false);if(a==='la')return connect(true);if(a==='ld')return disconnect();
 if(a==='new'){persist();const n=blank('Sketch '+today(),S);store.sk[n.id]=n;store.cur=n.id;S=n;undoS=[];redoS=[];sel=null;commit();pane();fit();return}
 if(a==='ren'){ask('Name of this sketch',S.name,v=>{if(v.trim()){S.name=v.trim().slice(0,60);commit();pane()}});return}
 if(a==='dup'){persist();const c=upgrade(JSON.parse(JSON.stringify(S)));c.id=uid();c.name=(S.name+' copy').slice(0,60);c.updated=Date.now();store.sk[c.id]=c;store.cur=c.id;S=c;undoS=[];redoS=[];commit();pane();return}
 if(a==='savef')return doExport('json');if(a==='openf')return $('fopen').click()});
$('pane').addEventListener('change',e=>{const t=e.target,f=t.dataset.f;if(!f)return;const[a,b]=f.split('.');snap();let v=t.value.trim();if(f==='line.size')v=normSize(v);else v=v.slice(0,b==='notes'?300:60);S[a][b]=v;if(f==='line.size')t.value=v;S.updated=Date.now();persist();render()});
let copyList;

// ---------- photos pane ----------
async function loadPhotos(){const list=await photosOf(S.id);const g=$('pgrid');if(!g)return;g.innerHTML=list.length?list.map(p=>`<button data-ph="${p.id}" aria-label="Open photo"><img src="${p.data}" alt="Photo"></button>`).join(''):'';if(!list.length)g.insertAdjacentHTML('afterend','<p class="muted" id="nophoto">No photos yet.</p>')}
async function addPhotos(files){let n=0;for(const f of files){try{const data=await shrink(f);await photoPut({id:uid(),sk:S.id,t:Date.now(),name:f.name||'photo.jpg',data});n++}catch(e){toast(e.message||'That photo did not load')}}if(n){toast(n===1?'Photo added':n+' photos added');if(drawerOpen&&tab==='photos')pane()}}
$('fcam').addEventListener('change',e=>{addPhotos([...e.target.files]);e.target.value=''});
$('flib').addEventListener('change',e=>{addPhotos([...e.target.files]);e.target.value=''});
let lightId=null;
async function openPhoto(id){const p=(await photosOf(S.id)).find(x=>x.id===id);if(!p)return;lightId=id;$('limg').src=p.data;$('light').classList.add('show')}
$('lclose').onclick=()=>$('light').classList.remove('show');
$('ldel').onclick=async()=>{if(lightId)await photoDel(lightId);$('light').classList.remove('show');if(drawerOpen&&tab==='photos')pane();toast('Photo deleted')};
