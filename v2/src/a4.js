
// ===================== pencil, finger and mouse =====================
const ptrs=new Map();let stroke=null,gest=null,penSeen=false,raf=0;
function local(e){const r=stage.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top]}
function sched(){if(raf)return;raf=requestAnimationFrame(()=>{raf=0;render()})}
function cancelStroke(){if(stroke&&stroke.pre&&(stroke.moved||stroke.changed)){restore(stroke.pre);render()}stroke=null;$('ink').setAttribute('d','');over.innerHTML='';over.dataset.h=''}
stage.addEventListener('pointerdown',e=>{closePops();const p=local(e);try{stage.setPointerCapture(e.pointerId)}catch(x){}
 ptrs.set(e.pointerId,{p,type:e.pointerType});if(e.pointerType==='pen')penSeen=true;
 const touches=[...ptrs.values()].filter(x=>x.type==='touch').length;
 if(mode==='sheet'){if(ptrs.size===1)stroke={id:e.pointerId,pts:[p],mode:'sheet'};startGest();return}
 if(e.pointerType==='touch'&&((penSeen&&!store.set.finger)||touches>=2)){cancelStroke();startGest();return}
 if(e.pointerType==='mouse'&&e.button!==0){startGest();return}
 if(stroke)return;beginStroke(e,p)});
function beginStroke(e,p){const w=toWorld(p[0],p[1]),P=lastP,tol=26/view.k;let m='tap';
 if(tool==='pen')m='ink';else if(tool==='erase')m='erase';
 else if(tool==='pipe'||tool==='fit'||tool==='text'){if(tool==='pipe')m='pipe';
  if(sel&&sel.k==='fit'){const f=findSel(),fp=f&&fitPos(f,P);if(fp&&dist(w,fp)<tol)m='dragfit'}
  else if(sel&&sel.k==='note'){const t=findSel();if(t&&hitNote(w)===t)m='dragnote'}}
 stroke={id:e.pointerId,pts:[p],mode:m};
 if(m==='pipe'){const n=hitNode(w,P,tol);if(n)stroke.from={n,pos:P[n]};
  else{const h=hitLeg(w,P,tol*.8);if(h&&h.t>.06&&h.t<.94){const a=P[h.g.a],b=P[h.g.b];stroke.from={g:h.g,t:h.t,pos:[a[0]+(b[0]-a[0])*h.t,a[1]+(b[1]-a[1])*h.t]}}else stroke.from={n:S.cursor,pos:P[S.cursor]||[0,0]}}
  $('ink').setAttribute('stroke',TH().acc);$('ink').setAttribute('d','M'+r1(p[0])+' '+r1(p[1]))}
 else if(m==='ink')stroke.ink=[[r1(w[0]),r1(w[1]),e.pressure||.5]];
 else if(m==='dragfit'||m==='dragnote'){stroke.pre=JSON.stringify(S);if(m==='dragnote'){const t=findSel();stroke.off=[t.x-w[0],t.y-w[1]]}}}
stage.addEventListener('pointermove',e=>{const q=ptrs.get(e.pointerId);
 if(!q){if(mode==='draw'&&e.pointerType!=='touch')hover(local(e));return}
 q.p=local(e);
 if(gest){moveGest();if(stroke&&stroke.mode==='sheet')stroke.pts.push(q.p);return}
 if(!stroke||stroke.id!==e.pointerId)return;stroke.pts.push(q.p);const w=toWorld(q.p[0],q.p[1]);
 if(stroke.mode==='pipe'){$('ink').setAttribute('d','M'+stroke.pts.map(p=>r1(p[0])+' '+r1(p[1])).join('L'));ghost()}
 else if(stroke.mode==='ink'){const evs=e.getCoalescedEvents?e.getCoalescedEvents():[];for(const ev of(evs.length?evs:[e])){const lp=local(ev),ww=toWorld(lp[0],lp[1]),last=stroke.ink[stroke.ink.length-1];
   if(Math.hypot(ww[0]-last[0],ww[1]-last[1])*view.k>1.5)stroke.ink.push([r1(ww[0]),r1(ww[1]),Math.round((ev.pressure||.5)*100)/100])}
  if(stroke.ink.length>1)over.innerHTML=`<path d="M${outline(stroke.ink,3,p=>p,1).map(p=>r1(p[0])+' '+r1(p[1])).join('L')}Z" fill="${TH().ink}"/>`}
 else if(stroke.mode==='erase'){const s=hitInk(w,12/view.k);if(s){if(!stroke.pre)stroke.pre=JSON.stringify(S);S.ink=S.ink.filter(x=>x!==s);stroke.changed=true;render()}}
 else if(stroke.mode==='dragfit'){const f=findSel(),g=f&&legById(f.leg);if(g&&dist(stroke.pts[0],q.p)>6){f.t=clamp(segDist(w,lastP[g.a],lastP[g.b])[1],.06,.94);stroke.moved=true;sched()}}
 else if(stroke.mode==='dragnote'){const t=findSel();if(t&&dist(stroke.pts[0],q.p)>6){t.x=r1(w[0]+stroke.off[0]);t.y=r1(w[1]+stroke.off[1]);stroke.moved=true;sched()}}});
function endPtr(e){if(!ptrs.delete(e.pointerId))return;
 if(gest){if(!ptrs.size){gest=null;const st=stroke;if(st&&st.mode==='sheet'){stroke=null;if(e.type==='pointerup'&&dist(st.pts[0],local(e))<10&&st.pts.every(p=>dist(p,st.pts[0])<10))openDrawer('line')}}else startGest();return}
 if(stroke&&stroke.id===e.pointerId){const st=stroke;stroke=null;$('ink').setAttribute('d','');over.innerHTML='';over.dataset.h='';
  if(e.type==='pointerup')finishStroke(st);else if(st.pre&&(st.moved||st.changed)){restore(st.pre);render()}}}
stage.addEventListener('pointerup',endPtr);stage.addEventListener('pointercancel',endPtr);
stage.addEventListener('pointerleave',e=>{if(!ptrs.has(e.pointerId)&&!stroke){over.innerHTML='';over.dataset.h=''}});
function startGest(){const ps=[...ptrs.values()].map(x=>x.p),c=ps.reduce((a,p)=>[a[0]+p[0]/ps.length,a[1]+p[1]/ps.length],[0,0]);
 gest={c,d:ps.length>1?dist(ps[0],ps[1]):0,v:{...V()}}}
function moveGest(){const ps=[...ptrs.values()].map(x=>x.p);if(!ps.length)return;const c=ps.reduce((a,p)=>[a[0]+p[0]/ps.length,a[1]+p[1]/ps.length],[0,0]),v=V();
 let k=gest.v.k;if(ps.length>1&&gest.d>0)k=clamp(gest.v.k*dist(ps[0],ps[1])/gest.d,.15,5);
 const wx=(gest.c[0]-gest.v.x)/gest.v.k,wy=(gest.c[1]-gest.v.y)/gest.v.k;v.k=k;v.x=c[0]-wx*k;v.y=c[1]-wy*k;applyV()}
stage.addEventListener('wheel',e=>{e.preventDefault();const p=local(e),v=V(),k=clamp(v.k*Math.exp(-e.deltaY*.0015),.15,5),wx=(p[0]-v.x)/v.k,wy=(p[1]-v.y)/v.k;v.k=k;v.x=p[0]-wx*k;v.y=p[1]-wy*k;applyV()},{passive:false});
function ghost(){const st=stroke,a=st.pts[0],b=st.pts[st.pts.length-1];if(dist(a,b)<14){over.innerHTML='';return}
 const dir=snapDir(b[0]-a[0],b[1]-a[1]),T=TH(),nx=nextShot(),p0=st.from.pos,p1=add(p0,DIRS[dir],disp(nx?nx.len:null)),G=svgG();
 G.line(p0,p1,store.set.lw,T.acc,'8 7');G.circle(p0,6,T.acc);
 G.text([p1[0],p1[1]-20],dname(dir)+(nx?' · '+fmt(nx.len):' · no length yet'),store.set.fs,T.acc,{halo:T.bg});over.innerHTML=G.o.join('')}
function hover(p){if(stroke||gest)return;const w=toWorld(p[0],p[1]),P=lastP,tol=26/view.k,T=TH();let h='';
 if(tool==='pipe'){const n=hitNode(w,P,tol);if(n){if(n!==S.cursor)h=`<circle cx="${r1(P[n][0])}" cy="${r1(P[n][1])}" r="13" fill="none" stroke="${T.acc}" stroke-width="2" stroke-dasharray="4 4"/>`}
  else{const hl=hitLeg(w,P,tol*.8);if(hl&&hl.t>.06&&hl.t<.94){const a=P[hl.g.a],b=P[hl.g.b];h=`<circle cx="${r1(a[0]+(b[0]-a[0])*hl.t)}" cy="${r1(a[1]+(b[1]-a[1])*hl.t)}" r="6" fill="${T.acc}"/>`}}}
 else if(tool==='fit'){const hl=hitLeg(w,P,tol*.8);if(hl){const a=P[hl.g.a],b=P[hl.g.b],t=clamp(hl.t,.1,.9);h=`<circle cx="${r1(a[0]+(b[0]-a[0])*t)}" cy="${r1(a[1]+(b[1]-a[1])*t)}" r="${store.set.sym*1.7}" fill="none" stroke="${T.acc}" stroke-width="2" stroke-dasharray="4 4"/>`}}
 if(over.dataset.h!==h){over.innerHTML=h;over.dataset.h=h}}
function finishStroke(st){const a=st.pts[0],b=st.pts[st.pts.length-1],P=lastP,wa=toWorld(a[0],a[1]),tol=26/view.k;
 const far=st.pts.reduce((m,p)=>Math.max(m,dist(p,a)),0);
 if(st.mode==='ink'){if(st.ink.length>1){snap();S.ink.push({id:uid(),w:3,pts:st.ink});commit()}return}
 if((st.mode==='dragfit'||st.mode==='dragnote')&&st.moved){undoS.push(st.pre);if(undoS.length>80)undoS.shift();redoS=[];commit();return}
 if(st.mode==='erase'&&st.changed){undoS.push(st.pre);redoS=[];commit();return}
 if(far<14)return tap(wa,P,tol);
 if(st.mode!=='pipe'){if(tool==='fit'||tool==='text')toast('Pick the Pipe tool to draw a pipe');return}
 const dir=snapDir(b[0]-a[0],b[1]-a[1]);let from=st.from.n,pre=null;
 if(st.from.g){if(axisOf(st.from.g.dir)===axisOf(dir)){toast('Draw the branch away from the pipe');return}pre=JSON.stringify(S);from=splitLeg(st.from.g,st.from.t)}
 else if(nodeLegs(from).some(x=>x.d===dir)){toast('A pipe already goes that way from here');return}
 addLeg(from,dir);if(pre)undoS[undoS.length-1]=pre;keepVisible()}
function tap(w,P,tol){
 if(tool==='erase'){const f=hitFit(w,P,tol*.7);if(f){snap();S.fits=S.fits.filter(x=>x!==f);sel=null;commit();toast(FIT[f.type].n+' removed',true);return}
  const t=hitNote(w);if(t){snap();S.notes=S.notes.filter(x=>x!==t);sel=null;commit();toast('Note removed',true);return}
  const s=hitInk(w,12/view.k);if(s){snap();S.ink=S.ink.filter(x=>x!==s);commit();toast('Pen line removed',true);return}
  const h=hitLeg(w,P,tol*.8);if(h)delLeg(h.g);return}
 if(tool==='pen')return;
 if(tool==='fit'){const f0=hitFit(w,P,tol*.6);if(f0){sel={k:'fit',id:f0.id};render();return}
  const h=hitLeg(w,P,tol*.8);if(h){snap();let t=clamp(h.t,.1,.9);if((fitType==='cap'||fitType==='blind')&&nodeKind(h.g.b).kind==='end'&&h.t>.5)t=1;
   const f={id:uid(),leg:h.g.id,t,type:fitType,flip:false,rot:0,size:'',tag:''};S.fits.push(f);sel={k:'fit',id:f.id};commit()}else{sel=null;render()}return}
 if(tool==='text'){const t0=hitNote(w);if(t0){sel={k:'note',id:t0.id};render();return}
  ask('Note text','',v=>{v=v.trim().slice(0,80);if(!v)return;snap();const t={id:uid(),x:r1(w[0]),y:r1(w[1]),text:v};S.notes.push(t);sel={k:'note',id:t.id};commit()});return}
 const f=hitFit(w,P,tol*.6);if(f){sel={k:'fit',id:f.id};render();return}
 const n=hitNode(w,P,tol*.8);if(n){S.cursor=n;sel={k:'node',id:n};persist();render();return}
 const t=hitNote(w);if(t){sel={k:'note',id:t.id};render();return}
 const h=hitLeg(w,P,tol*.8);if(h){sel={k:'leg',id:h.g.id};inspDir=false;render();return}
 sel=null;render()}

// ===================== north arrow and compass =====================
let heading=null,compassOn=false,compassErr='';
const card8=h=>['N','NE','E','SE','S','SW','W','NW'][Math.round(h/45)%8];
function onOri(e){let h=null;if(typeof e.webkitCompassHeading==='number'&&!isNaN(e.webkitCompassHeading))h=e.webkitCompassHeading;else if(e.absolute&&typeof e.alpha==='number')h=(360-e.alpha)%360;if(h==null)return;heading=h;const el=$('nhd');if(el)el.textContent=Math.round(h)+'° '+card8(h)}
function compassStop(){removeEventListener('deviceorientationabsolute',onOri,true);removeEventListener('deviceorientation',onOri,true);compassOn=false}
async function compassStart(){if(compassOn)return true;compassErr='';try{const D=window.DeviceOrientationEvent;if(!D){compassErr='This browser has no compass.';return false}
 if(typeof D.requestPermission==='function'){const r=await D.requestPermission();if(r!=='granted'){compassErr='The compass was not allowed.';return false}}
 addEventListener('deviceorientationabsolute',onOri,true);addEventListener('deviceorientation',onOri,true);compassOn=true;return true}catch(e){compassErr='The compass did not start here.';return false}}
function refLeg(){const o=sel&&sel.k==='leg'?findSel():null;if(o&&isH(o.dir))return o;for(let i=S.legs.length-1;i>=0;i--)if(isH(S.legs[i].dir))return S.legs[i];return null}
function renderNorth(){const g=refLeg(),hd=`<p>Compass: <span class="hd" id="nhd">${heading==null?'…':Math.round(heading)+'° '+card8(heading)}</span></p>`;
 let h=`<b>North</b><p>North is the ${AXNAME[northAxis()]} line on the grid.</p><div class="irow"><button class="ob" data-n="turn">${icon('turn')}Turn north</button></div>`;
 if(!compassOn)h+=`<div class="irow"><button class="ob go" data-n="start">${icon('compass')}Use the iPad compass</button></div>${compassErr?`<p>${compassErr} You can turn north by hand.</p>`:''}`;
 else if(!g)h+=hd+'<p>Draw one flat pipe first. Then you can set north from the compass.</p>';
 else h+=hd+`<p>Hold the iPad flat. Point its top edge the way pipe ${S.legs.indexOf(g)+1} runs, from its start to its end. Then tap Set.</p><div class="irow"><button class="ob go" data-n="set">Set north</button></div><p>Steel and motors can pull a compass off. Check the result.</p>`;
 $('npop').innerHTML=h}
$('npop').addEventListener('click',async e=>{const b=e.target.closest('[data-n]');if(!b)return;const a=b.dataset.n;
 if(a==='turn'){snap();S.north=((S.north||0)+1)%4;delete S.bearing0;commit();renderNorth()}
 else if(a==='start'){await compassStart();renderNorth();if(compassOn)setTimeout(()=>{if(heading==null&&compassOn){compassStop();compassErr='No compass data came from this browser.';if(!$('npop').hidden)renderNorth()}},3500)}
 else if(a==='set'){const g=refLeg();if(heading==null||!g){toast('No compass data yet');return}const b0=((heading-90*HZ.indexOf(g.dir))%360+360)%360;snap();S.north=Math.round(b0/90)%4;S.bearing0=Math.round(b0);commit();renderNorth();toast('North is set. Pipe '+(S.legs.indexOf(g)+1)+' goes '+dname(g.dir).toLowerCase()+'.')}});
function toggleNorth(){const el=$('npop');if(!el.hidden){el.hidden=true;return}closePops();renderNorth();el.hidden=false}

// ===================== export =====================
function fileBase(){return(S.name||'sketch').replace(/[^\w\- ]+/g,'').trim().replace(/\s+/g,'-').slice(0,40)||'sketch'}
function dl(file){const a=document.createElement('a');a.href=URL.createObjectURL(file);a.download=file.name;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},5000)}
async function give(files,text){
 if(native){try{await native.share(files,S.name,text)}catch(e){toast('Could not share the files. Try again.')}return}
 try{if(navigator.canShare&&navigator.canShare({files})){await navigator.share(text?{files,title:S.name,text}:{files,title:S.name});return}}catch(e){if(e&&e.name==='AbortError')return}
 files.forEach(dl);toast(files.length>1?files.length+' files saved':'File saved: '+files[0].name)}
function sheetPNG(){return new Promise((res,rej)=>{const url=URL.createObjectURL(new Blob([sheetSVG()],{type:'image/svg+xml'})),im=new Image();
 im.onload=()=>{try{const c=document.createElement('canvas');c.width=SH.W*2;c.height=SH.H*2;const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(im,0,0,c.width,c.height);URL.revokeObjectURL(url);c.toBlob(b=>b?res(b):rej(new Error('no picture')),'image/png')}catch(e){rej(e)}};
 im.onerror=()=>{URL.revokeObjectURL(url);rej(new Error('the picture did not render'))};im.src=url})}
function dataBlob(d){const m=/^data:(image\/(?:jpeg|png));base64,([A-Za-z0-9+/=]+)$/.exec(d);if(!m)return null;const b=atob(m[2]),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return new Blob([u],{type:m[1]})}
function listText(){const lines=[S.name,''];if(S.line.no)lines.push('Line: '+S.line.no);for(const r of bom())lines.push(`${r.item}. ${r.q}  ${r.size}  ${r.desc}`);lines.push('','Pipes:');
 S.legs.forEach((g,i)=>lines.push(`${i+1}. ${dname(g.dir)} ${fmt(g.len)}${effSize(g)?'  '+effSize(g):''}${g.tag?'  '+g.tag:''}`));return lines.join('\n')}
copyList=function(){(navigator.clipboard?navigator.clipboard.writeText(listText()):Promise.reject()).then(()=>toast('List copied'),()=>toast('Copy was blocked'))};
async function doExport(kind){const base=fileBase();try{
 if(kind==='print'&&native)kind='png';
 if(kind==='print'){$('printbox').innerHTML=sheetSVG();setTimeout(()=>{try{window.print()}catch(e){toast('Print is not possible here. Use Picture.')}},60);return}
 if(kind==='png')return give([new File([await sheetPNG()],base+'.png',{type:'image/png'})]);
 if(kind==='svg')return give([new File([sheetSVG()],base+'.svg',{type:'image/svg+xml'})]);
 if(kind==='dxf')return give([new File([sheetDXF()],base+'.dxf',{type:'application/dxf'})]);
 if(kind==='csv'){const q=s=>'"'+String(s).replace(/"/g,'""')+'"',rows=[['Item','Qty','Size','Description'],...bom().map(r=>[r.item,r.q,r.size,r.desc])];
  return give([new File(['\ufeff'+rows.map(r=>r.map(q).join(',')).join('\r\n')],base+'-parts.csv',{type:'text/csv'})])}
 if(kind==='json'){const photos=await photosOf(S.id);return give([new File([JSON.stringify({app:'live-pipe-sketch',v:2,sketch:S,photos})],base+'.pipesketch.json',{type:'application/json'})])}
 if(kind==='check'){const photos=await photosOf(S.id),files=[new File([await sheetPNG()],base+'.png',{type:'image/png'})];
  photos.forEach((p,i)=>{const b=dataBlob(p.data);if(b)files.push(new File([b],base+'-photo-'+(i+1)+'.jpg',{type:b.type}))});
  return give(files,'Check this pipe sketch against the photos. List each place where the sketch and the photos do not match.\n\n'+listText())}
 }catch(e){toast('Export did not work: '+(e&&e.message||e))}}
$('fopen').addEventListener('change',async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;
 try{const j=JSON.parse(await f.text()),sk=j&&(j.sketch||j);if(!sk||!Array.isArray(sk.legs)||!Array.isArray(sk.nodes))throw 0;upgrade(sk);if(store.sk[sk.id])sk.id=uid();sk.updated=Date.now();
  for(const p of(Array.isArray(j.photos)?j.photos:[]))if(p&&typeof p.data==='string'&&dataBlob(p.data))await photoPut({id:uid(),sk:sk.id,t:+p.t||Date.now(),name:str(p.name,60),data:p.data});
  persist();store.sk[sk.id]=sk;store.cur=sk.id;S=sk;undoS=[];redoS=[];sel=null;save();render();if(drawerOpen)pane();fit();toast('Sketch opened: '+sk.name)}
 catch(x){toast('That file is not a sketch file')}});

// ===================== menus and top bar =====================
function toggleMenu(kind){const el=$('menu');if(!el.hidden&&el.dataset.kind===kind){el.hidden=true;return}closePops();
 const items=kind==='exp'?[['print','print','Print or save as PDF','The drawing sheet'],['png','photo','Picture','PNG file of the sheet'],['svg','sheet','Drawing file','SVG file, sharp at each size'],['dxf','cube','CAD file','DXF file for AutoCAD'],['csv','table','Parts list','CSV file for a spreadsheet'],['json','file','Sketch file','To keep a copy or to move it'],['check','share','Share for a check','The sheet and the photos, for Claude']]
  :[['line','line','Line data and title block'],['photos','cam','Photos'],['laser','laser','Laser'],['sk','file','Sketches'],['set','gear','Settings'],['help','help','How to use']];
 if(kind==='exp'&&native)items[0]=['print','print','Print a picture','Pick Print in the share sheet'];
 el.innerHTML=items.map(([a,ic,l,s])=>`<button class="mi" data-m="${a}">${icon(ic)}<span>${l}${s?`<small>${s}</small>`:''}</span></button>`).join('');el.dataset.kind=kind;el.hidden=false}
$('menu').addEventListener('click',e=>{const b=e.target.closest('[data-m]');if(!b)return;const a=b.dataset.m,kind=$('menu').dataset.kind;$('menu').hidden=true;
 if(kind==='exp')return doExport(a);if(a==='help')return help();openDrawer(a)});
function help(){tab='help';drawerOpen=true;$('drawer').hidden=false;$('dtabs').innerHTML=TABS.map(([k,l])=>`<button data-t="${k}">${l}</button>`).join('');renderInsp();hint();
 $('pane').innerHTML=`<h3>How to use</h3><ol style="padding-left:20px;margin:0;display:grid;gap:8px"><li>Tap <b>Laser off</b>. Pick L7 in the list.</li><li>Shoot a length. It goes in the tray at the bottom.</li><li>Draw a line from the blue ring. Draw it the way the pipe goes.</li><li>Start a line on a pipe to make a branch.</li><li>Tap a pipe or a part to change it.</li><li>Tap a tool, then tap a pipe, to add a valve or other part. Hold the tool for the full list.</li><li>Tap <b>Sheet</b> to see the clean drawing. Tap <b>Export</b> to save it.</li></ol><p class="muted">The pencil draws. Fingers move and zoom the page. Each sketch saves by itself.</p>`}
$('undo').innerHTML=icon('undo');$('redo').innerHTML=icon('redo');$('partsb').innerHTML=icon('list')+'<span class="lbl">Parts</span>';$('expb').innerHTML=icon('exp')+'<span class="lbl">Export</span>';
$('moreb').innerHTML=icon('more');$('typeb').innerHTML=icon('dots')+'<span class="lbl">Type</span>';$('zin').innerHTML=icon('plus');$('zout').innerHTML=icon('minus');$('fitb').innerHTML=icon('fit');$('dclose').innerHTML=icon('x');
$('undo').onclick=undo;$('redo').onclick=redo;
$('mode').addEventListener('click',e=>{const b=e.target.closest('button');if(b)setMode(b.dataset.m)});
$('partsb').onclick=()=>drawerOpen&&tab==='parts'?closeDrawer():openDrawer('parts');
$('expb').onclick=()=>toggleMenu('exp');$('moreb').onclick=()=>toggleMenu('more');
$('laser').onclick=()=>{openDrawer('laser');if(!dev&&(native||navigator.bluetooth))connect(false)};
$('nameb').onclick=()=>openDrawer('sk');$('typeb').onclick=()=>openPad(null);
$('zin').onclick=()=>zoomBy(1.25);$('zout').onclick=()=>zoomBy(.8);$('fitb').onclick=()=>mode==='sheet'?fitSheet():fit();$('northb').onclick=toggleNorth;

// ===================== Bluetooth (listen only; the tool never writes to the laser) =====================
const native=window.LpsNative;
let nativeBusy=false,nativeAttempt=0;
let dev=null,chr=null,want=false,buf='',rawLog=[],retry=0,rT=null;
function lstat(s,t){$('laser').dataset.s=s;$('ls').textContent=t}
function logRaw(line){const tm=new Date().toLocaleTimeString([], {hour:'numeric',minute:'2-digit',second:'2-digit'});rawLog.push(tm+'  '+line);if(rawLog.length>40)rawLog.shift();const r=$('rawb');if(r){r.textContent=rawLog.join('\n');r.scrollTop=1e6}}
function onLine(line){line=line.trim();if(!line)return;logRaw(line);const r=parseLaser(line);if(!r||r.len==null)return;
 if(r.code==='DI'||r.code==='SP'){$('live').textContent='';takeShot(r.len,r.code,line)}
 else if(r.code==='RT'){$('live').textContent='live '+fmt(r.len)}
 else if(r.code==='ZA'){$('live').textContent='Z '+fmt(r.len)}}
function onData(e){const v=e.target.value;onChunk(new TextDecoder().decode(v.buffer.slice(v.byteOffset,v.byteOffset+v.byteLength)))}
function onChunk(text){buf+=text;const parts=buf.split(/\r?\n|\r/);buf=parts.pop();parts.forEach(onLine);if(buf.length>200)buf=''}
const SVC='0000fff0-0000-1000-8000-00805f9b34fb',CHR='0000fff1-0000-1000-8000-00805f9b34fb';
function errText(e){try{if(e==null)return'(empty)';if(typeof e==='string')return e;return[e.name,e.message,e.code,String(e),JSON.stringify(e)].filter(x=>x&&x!=='{}'&&x!=='undefined').join(' | ')||'(no text)'}catch(x){return'(unreadable)'}}
const laserPane=()=>{if(drawerOpen&&tab==='laser')pane()};
async function nativeLink(reconnect){
 if(nativeBusy)return;
 const attempt=++nativeAttempt;nativeBusy=true;clearTimeout(rT);buf='';
 try{
  if(!reconnect){
   want=false;dev=null;retry=0;await native.laser.stop();
   if(attempt!==nativeAttempt)return;
   logRaw('[step] asking for the laser list');lstat('wait','Asking…')
  }
  laserPane();
  const connected=await native.laser.start({device:dev,onChunk,
   onPicked(device){dev=device;logRaw('[step] picked '+(dev.name||'L7'));lstat('wait','Connecting…');laserPane()},
   onDisconnect(){if(attempt!==nativeAttempt)return;logRaw('[step] laser disconnected');onDrop()}});
  if(connected&&attempt===nativeAttempt){want=true;listening()}
 }catch(e){
  if(attempt!==nativeAttempt)return;
  if(reconnect&&want){onDrop(e);return}
  dev=null;logRaw('[error] '+errText(e));lstat('off',/cancel/i.test(e.message)?'No laser picked':'Laser error')
 }finally{if(attempt===nativeAttempt){nativeBusy=false;laserPane()}}}
async function connect(all){
 if(native)return nativeLink(false);
 if(!navigator.bluetooth){lstat('off','No Bluetooth');openDrawer('laser');return}
 logRaw('[step] asking for the laser list');lstat('wait','Asking…');let answered=false;
 setTimeout(()=>{if(!answered){logRaw('[step] no answer after 8 s');lstat('off','No answer')}},8000);
 const opts=all?{acceptAllDevices:true,optionalServices:[SVC]}:{filters:[{namePrefix:'L7'}],optionalServices:[SVC]};
 logRaw('[step] mode: '+(all?'show all devices':'L7 only'));
 try{dev=await navigator.bluetooth.requestDevice(opts);answered=true;logRaw('[step] picked '+(dev.name||'device'));
  dev.addEventListener('gattserverdisconnected',()=>onDrop());want=true;await link()}
 catch(e){answered=true;logRaw('[error] '+errText(e));try{const g=navigator.bluetooth.getAvailability;if(g)g.call(navigator.bluetooth).then(a=>logRaw('[step] Bluetooth available: '+a),()=>{})}catch(x){}lstat('off',e&&e.name==='NotFoundError'?'No laser picked':'Laser error');if(!chr)dev=null;laserPane()}}
async function link(){clearTimeout(rT);lstat('wait','Connecting…');logRaw('[step] connecting');
 if(native)return nativeLink(true);
 const srv=await dev.gatt.connect();logRaw('[step] link made, finding channel');const sv=await srv.getPrimaryService(SVC);
 try{chr=await sv.getCharacteristic(CHR)}catch(e){const cs=await sv.getCharacteristics();chr=cs.find(c=>c.properties.notify)}
 if(!chr)throw new Error('no notify channel');
 chr.addEventListener('characteristicvaluechanged',onData);await chr.startNotifications();listening()}
function listening(){retry=0;lstat('on','Laser on');logRaw('[step] listening. Shoot now.');beep(660,120);laserPane()}
function onDrop(e){if(e&&e.message)logRaw('[error] '+errText(e));chr=null;if(!want){lstat('off','Laser off');return}lstat('wait','Reconnecting…');
 const d=Math.min(1000*2**retry,8000);retry++;rT=setTimeout(()=>link().catch(x=>onDrop(x)),d)}
function disconnect(){want=false;clearTimeout(rT);
 if(native){nativeAttempt++;nativeBusy=true;buf='';native.laser.stop().catch(e=>logRaw('[error] '+errText(e))).finally(()=>{nativeBusy=false;laserPane()})}
 else try{if(dev&&dev.gatt)dev.gatt.disconnect()}catch(e){}
 dev=null;chr=null;lstat('off','Laser off');laserPane()}
function fake(code){if(code==='RT'){onLine('RT:'+(40+Math.random()*200).toFixed(1)+':in');return}onLine(code+':'+(12+Math.random()*180).toFixed(1)+':in')}
addEventListener('error',e=>logRaw('[page error] '+e.message));
addEventListener('unhandledrejection',e=>logRaw('[page error] '+(e.reason&&e.reason.message||e.reason)));

// ===================== start =====================
let offlineReady=!!native;
applyTheme();renderDock();render();requestAnimationFrame(fit);
addEventListener('resize',()=>{applyV();if(mode==='sheet')fitSheet()});
try{matchMedia('(prefers-color-scheme:dark)').addEventListener('change',()=>{applyTheme();render()})}catch(e){}
document.addEventListener('gesturestart',e=>e.preventDefault());
try{if(!native&&'serviceWorker'in navigator&&(location.protocol==='https:'||(location.protocol==='http:'&&location.hostname==='localhost'))&&!window.claude&&window.top===window.self)navigator.serviceWorker.register('sw.js').then(()=>navigator.serviceWorker.ready).then(()=>{offlineReady=true;renderTop()}).catch(()=>{})}catch(e){}
window.__lps={get S(){return S},store,onLine,takeShot,bom,sheetSVG,sheetDXF,render,layout,setMode,get view(){return view}};
})();
