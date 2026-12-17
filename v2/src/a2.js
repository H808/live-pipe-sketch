
// ===================== drawing back ends =====================
const r1=v=>Math.round(v*10)/10;
function svgG(){const o=[];const pt=p=>r1(p[0])+' '+r1(p[1]);
 return{o,layer:'',
 line(a,b,w,c,dash){o.push(`<line x1="${r1(a[0])}" y1="${r1(a[1])}" x2="${r1(b[0])}" y2="${r1(b[1])}" stroke="${c}" stroke-width="${w}" stroke-linecap="round"${dash?` stroke-dasharray="${dash}"`:''}/>`)},
 poly(pts,closed,fill,w,c){o.push(`<path d="M${pts.map(pt).join('L')}${closed?'Z':''}" fill="${fill||'none'}"${w?` stroke="${c}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`:''}/>`)},
 curve(a,q,b,w,c){o.push(`<path d="M${pt(a)}Q${pt(q)} ${pt(b)}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`)},
 circle(p,r,fill,w,c){o.push(`<circle cx="${r1(p[0])}" cy="${r1(p[1])}" r="${r1(r)}" fill="${fill||'none'}"${w?` stroke="${c}" stroke-width="${w}"`:''}/>`)},
 text(p,s,size,c,x){x=x||{};o.push(`<text x="${r1(p[0])}" y="${r1(p[1])}" dy="0.35em" font-size="${r1(size)}" font-weight="${x.weight||600}" text-anchor="${x.anchor||'middle'}" fill="${c}"${x.font?` font-family="${x.font}"`:''}${x.halo?` stroke="${x.halo}" stroke-width="${r1(Math.max(3,size*.32))}" paint-order="stroke" stroke-linejoin="round"`:''}${x.rot?` transform="rotate(${r1(x.rot)} ${r1(p[0])} ${r1(p[1])})"`:''}>${esc(s)}</text>`)}}}
function dxfG(H,sc){const E=[];const X=p=>(p[0]*sc).toFixed(4),Y=p=>((H-p[1])*sc).toFixed(4);
 const G={E,layer:'0',
 line(a,b){E.push(`0\nLINE\n8\n${G.layer}\n10\n${X(a)}\n20\n${Y(a)}\n11\n${X(b)}\n21\n${Y(b)}\n`)},
 poly(pts,closed){for(let i=0;i<pts.length-1;i++)G.line(pts[i],pts[i+1]);if(closed&&pts.length>2)G.line(pts[pts.length-1],pts[0])},
 curve(a,q,b){let p=a;for(let i=1;i<=8;i++){const t=i/8,u=1-t;const n=[u*u*a[0]+2*u*t*q[0]+t*t*b[0],u*u*a[1]+2*u*t*q[1]+t*t*b[1]];G.line(p,n);p=n}},
 circle(c,r){let p=[c[0]+r,c[1]];for(let i=1;i<=20;i++){const a=i/20*Math.PI*2;const n=[c[0]+Math.cos(a)*r,c[1]+Math.sin(a)*r];G.line(p,n);p=n}},
 text(p,s,size,c,x){x=x||{};const al={start:0,middle:1,end:2}[x.anchor||'middle'];const t=String(s).replace(/°/g,'%%d').replace(/[\r\n]+/g,' ');
  E.push(`0\nTEXT\n8\nTEXT\n10\n${X(p)}\n20\n${Y(p)}\n40\n${(size*.72*sc).toFixed(4)}\n1\n${t}\n50\n${(-(x.rot||0)).toFixed(2)}\n72\n${al}\n73\n2\n11\n${X(p)}\n21\n${Y(p)}\n`)}};
 return G}

// ===================== symbols =====================
// Each symbol is a list of simple shapes in local units: s = along the pipe, r = across the pipe.
function arcPts(cx,cy,rx,ry,a0,a1,n){const o=[];for(let i=0;i<=n;i++){const a=(a0+(a1-a0)*i/n)*Math.PI/180;o.push([cx+Math.cos(a)*rx,cy+Math.sin(a)*ry])}return o}
function sym(t,k,flip){const d=flip?-1:1;
 const bow=[['poly',[[-k,-.8*k],[k,.8*k],[k,-.8*k],[-k,.8*k]],1,'paper']];
 switch(t){
 case'gate':return bow;
 case'globe':return[...bow,['circ',[0,0],.4*k,'ink']];
 case'ball':return[...bow,['circ',[0,0],.52*k,'paper']];
 case'check':return[['poly',[[-k,-.8*k],[0,0],[-k,.8*k]],1,d>0?'ink':'paper'],['poly',[[k,-.8*k],[0,0],[k,.8*k]],1,d>0?'paper':'ink']];
 case'bfly':return[['line',[-.55*k,-k],[-.55*k,k]],['line',[.55*k,-k],[.55*k,k]],['line',[-.55*k,-.75*k*d],[.55*k,.75*k*d]],['circ',[0,0],.22*k,'ink']];
 case'plug':return[...bow,['poly',[[-.42*k,0],[0,-.42*k],[.42*k,0],[0,.42*k]],1,'ink']];
 case'ctrl':return[...bow,['line',[0,0],[0,1.5*k*d]],['poly',arcPts(0,1.5*k*d,.8*k,.8*k*d,0,180,10),1,'paper']];
 case'relief':return[['poly',[[-k,-.8*k],[0,0],[-k,.8*k]],1,'paper'],['poly',[[-.8*k,k*d],[0,0],[.8*k,k*d]],1,'paper'],['poly',[[0,0],[.45*k,0],[.65*k,.35*k],[.85*k,-.35*k],[1.05*k,.35*k],[1.25*k,-.35*k],[1.45*k,0]],0,null]];
 case'flange':return[['line',[-.28*k,-k],[-.28*k,k]],['line',[.28*k,-k],[.28*k,k]]];
 case'blind':return[['line',[0,-k],[0,k]],['line',[.42*k*d,-k],[.42*k*d,k],1.7]];
 case'orifice':return[['line',[-.4*k,-k],[-.4*k,k]],['line',[.4*k,-k],[.4*k,k]],['line',[0,1.5*k],[0,-k],.7]];
 case'specblind':return[['line',[-.4*k,-k],[-.4*k,k]],['line',[.4*k,-k],[.4*k,k]],['line',[0,1.1*k],[0,-k],1.5],['circ',[0,1.7*k],.6*k,'paper']];
 case'redc':return[['poly',[[-k*d,-.9*k],[k*d,-.45*k],[k*d,.45*k],[-k*d,.9*k]],1,'paper']];
 case'rede':return[['poly',[[-k*d,-.9*k],[k*d,-.9*k],[k*d,0],[-k*d,.9*k]],1,'paper']];
 case'cap':return[['poly',arcPts(0,0,.75*k*d,.8*k,-90,90,10),1,'paper']];
 case'union':return[['line',[-.36*k,-.7*k],[-.36*k,.7*k]],['line',[0,-k],[0,k]],['line',[.36*k,-.7*k],[.36*k,.7*k]]];
 case'coupling':return[['poly',[[-.6*k,-.5*k],[.6*k,-.5*k],[.6*k,.5*k],[-.6*k,.5*k]],1,'paper']];
 case'strainer':return[['poly',[[-k,-.45*k],[k,-.45*k],[k,.45*k],[-k,.45*k]],1,'paper'],['line',[-.2*k,-.45*k],[.7*k,-1.5*k]],['line',[.35*k,-1.72*k],[1.05*k,-1.28*k]]];
 case'support':return[['poly',[[0,0],[-.75*k,1.3*k],[.75*k,1.3*k]],1,'paper'],['line',[-1.15*k,1.3*k],[1.15*k,1.3*k]]];
 case'inst':return[['line',[0,0],[0,1.2*k]],['tcirc',[0,2.2*k],k,'paper']];
 case'fw':return[['line',[-.5*k,-.55*k],[.5*k,.55*k]],['line',[-.5*k,.55*k],[.5*k,-.55*k]]];
 case'flow':return[['poly',[[-.8*k*d,-.55*k],[.9*k*d,0],[-.8*k*d,.55*k]],1,'ink']];
 }return[]}
function drawSym(G,type,p,u,c,k,flip,st,tag){const T=q=>[p[0]+u[0]*q[0]+c[0]*q[1],p[1]+u[1]*q[0]+c[1]*q[1]];const w=Math.max(1.6,st.lw*.62);
 const fill=f=>f==='ink'?st.ink:f==='paper'?st.paper:null;
 for(const pr of sym(type,k,flip)){
  if(pr[0]==='line')G.line(T(pr[1]),T(pr[2]),w*(pr[3]||1),st.ink);
  else if(pr[0]==='poly')G.poly(pr[1].map(T),pr[2],fill(pr[3]),w,st.ink);
  else if(pr[0]==='circ')G.poly(arcPts(pr[1][0],pr[1][1],pr[2],pr[2],0,342,19).map(T),1,fill(pr[3]),w,st.ink);
  else if(pr[0]==='tcirc')G.circle(T(pr[1]),pr[2],fill(pr[3]),w,st.ink)}
 if(type==='inst')G.text(T([0,2.2*k]),(tag||'I').slice(0,4),k*.95,st.ink,{font:st.font,weight:700});
 else if(type==='fw')G.text(T([0,1.7*k]),'FW',st.fs*.8,st.ink,{font:st.font,halo:st.paper});
 else if(tag)G.text(T([0,(type==='support'?2.3:type==='ctrl'||type==='relief'||type==='specblind'?-1.9:1.9)*k]),tag,st.fs*.8,st.mute,{font:st.font,halo:st.paper})}

function outline(pts,w,tf,sc){ // pressure pen stroke as a filled shape
 const L=[],R=[];const n=pts.length;
 for(let i=0;i<n;i++){const p=tf(pts[i]);const a=tf(pts[Math.max(0,i-1)]),b=tf(pts[Math.min(n-1,i+1)]);let dx=b[0]-a[0],dy=b[1]-a[1];const l=Math.hypot(dx,dy)||1;dx/=l;dy/=l;
  const h=Math.max(.5,w*(.35+1.1*(pts[i][2]??.5)))*sc/2;L.push([p[0]-dy*h,p[1]+dx*h]);R.push([p[0]+dy*h,p[1]-dx*h])}
 return L.concat(R.reverse())}

// A pipe that passes behind another pipe gets a break. ISO 6412-1 asks for a gap of 5 line widths or more.
const DEP={N:-1,S:1,E:1,W:-1,U:1,D:-1}; // how much each direction comes toward the viewer
function depths(){const D={[S.nodes[0]]:0};let todo=[...S.legs],guard=0;
 while(todo.length&&guard++<500){const rest=[];for(const g of todo){if(D[g.a]!=null)D[g.b]=D[g.a]+DEP[g.dir]*disp(g.len);else rest.push(g)}if(rest.length===todo.length)break;todo=rest}return D}
function crossGaps(P,half){const D=depths(),out={},L=S.legs.filter(g=>P[g.a]&&P[g.b]&&D[g.a]!=null&&D[g.b]!=null);
 for(let i=0;i<L.length;i++)for(let j=i+1;j<L.length;j++){const g=L[i],h=L[j];if(g.a===h.a||g.a===h.b||g.b===h.a||g.b===h.b)continue;
  const a=P[g.a],b=P[g.b],c=P[h.a],d=P[h.b],rx=b[0]-a[0],ry=b[1]-a[1],sx=d[0]-c[0],sy=d[1]-c[1],den=rx*sy-ry*sx;if(Math.abs(den)<1e-6)continue;
  const t=((c[0]-a[0])*sy-(c[1]-a[1])*sx)/den,s=((c[0]-a[0])*ry-(c[1]-a[1])*rx)/den;if(t<.02||t>.98||s<.02||s>.98)continue;
  const dg=D[g.a]+t*(D[g.b]-D[g.a]),dh=D[h.a]+s*(D[h.b]-D[h.a]);if(Math.abs(dg-dh)<1e-6)continue;
  const back=dg<dh?[g.id,t,Math.hypot(rx,ry)]:[h.id,s,Math.hypot(sx,sy)];(out[back[0]]=out[back[0]]||[]).push([back[1]-half/back[2],back[1]+half/back[2]])}
 return out}
function drawModel(G,P,st){
 const GAPS=crossGaps(P,st.lw*3);
 const NK={};for(const n of S.nodes)NK[n]=nodeKind(n);
 const rad=(n,L)=>{const t=(S.ninfo[n]||{}).t;return Math.min(t==='sr'?st.er*.6:st.er,L/3)};
 G.layer='PIPE';
 for(const g of S.legs){const a=P[g.a],b=P[g.b];if(!a||!b)continue;const u=DIRS[g.dir],L=dist(a,b);
  const a2=NK[g.a].kind==='elbow'?add(a,u,rad(g.a,L)):a,b2=NK[g.b].kind==='elbow'?add(b,u,-rad(g.b,L)):b;
  const col=g.len==null?st.acc:st.ink,dash=g.len==null?'8 7':null,gs=(GAPS[g.id]||[]).sort((x,y)=>x[0]-y[0]);
  if(!gs.length||L<1)G.line(a2,b2,st.lw,col,dash);
  else{const t1=1-dist(b,b2)/L,pt=t=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t];let cur=dist(a,a2)/L;
   for(const[x,y]of gs){if(x>cur)G.line(pt(cur),pt(Math.min(x,t1)),st.lw,col,dash);cur=Math.max(cur,y)}
   if(cur<t1)G.line(pt(cur),pt(t1),st.lw,col,dash)}}
 for(const n of S.nodes){const p=P[n];if(!p)continue;const{kind,L}=NK[n];const t=(S.ninfo[n]||{}).t;const dot=st.lw*.95;
  if(kind==='elbow'){const q=L.map(x=>add(p,DIRS[x.d],rad(n,dist(p,P[x.o]||p))));
   if(t==='miter'){G.line(q[0],p,st.lw,st.ink);G.line(p,q[1],st.lw,st.ink)}else G.curve(q[0],p,q[1],st.lw,st.ink);
   if(st.weld&&t!=='bend'){G.circle(q[0],dot,st.ink);G.circle(q[1],dot,st.ink)}}
  else if(kind==='tee'||kind==='cross'){if(st.weld&&t!=='stub'&&t!=='olet'){for(const x of L)G.circle(add(p,DIRS[x.d],Math.min(st.er,dist(p,P[x.o]||p)/3)),dot,st.ink)}else G.circle(p,dot*1.15,st.ink)}
  else if(kind==='straight'&&st.weld)G.circle(p,dot,st.ink);
  if(n===S.nodes[0]&&st.startMark)G.poly([[p[0]-5,p[1]-5],[p[0]+5,p[1]-5],[p[0]+5,p[1]+5],[p[0]-5,p[1]+5]],1,st.paper,2,st.ink);
  const el=(S.ninfo[n]||{}).el;if(el)G.text([p[0]+14,p[1]-16],'EL. '+el,st.fs*.82,st.ink,{anchor:'start',font:st.font,halo:st.paper})}
 G.layer='FITTINGS';
 for(const f of S.fits){const g=legById(f.leg);const p=fitPos(f,P);if(!g||!p)continue;const[u,c]=basis(g,f);drawSym(G,f.type,p,u,c,st.k,f.flip,st,f.tag)}
 if(st.labels==='inline'){G.layer='DIMS';
  for(const g of S.legs){const a=P[g.a],b=P[g.b];if(!a||!b)continue;const u=DIRS[g.dir];let n=[-u[1],u[0]];if(n[1]>0||(n[1]===0&&n[0]<0))n=[-n[0],-n[1]];
   const ft=S.fits.filter(f=>f.leg===g.id).map(f=>f.t);let lt=.5;for(const c of[.5,.3,.7,.2,.8,.12,.88])if(ft.every(x=>Math.abs(x-c)>.17)){lt=c;break}
   const m=[a[0]+(b[0]-a[0])*lt+n[0]*(st.fs+1),a[1]+(b[1]-a[1])*lt+n[1]*(st.fs+1)];const anchor=Math.abs(n[0])>.6?(n[0]>0?'start':'end'):'middle';
   G.text(m,fmt(g.len)+(g.size?' · '+g.size:''),st.fs,g.len==null?st.acc:st.ink,{anchor,halo:st.paper,font:st.font});
   if(g.tag)G.text([m[0],m[1]+st.fs+1],g.tag,st.fs*.8,st.mute,{anchor,halo:st.paper,font:st.font,weight:500})}}
 G.layer='NOTES';
 for(const s of S.ink){if(s.pts.length<2)continue;G.poly(outline(s.pts,s.w||3,st.tf,st.sc),1,st.ink,0,st.ink)}
 for(const t of S.notes)G.text(st.tf([t.x,t.y]),t.text,st.fs*(st.sheet?1:1),st.ink,{anchor:'start',weight:500,halo:st.paper,font:st.font})}

function centroid(P){const v=Object.values(P);if(!v.length)return[0,0];return[v.reduce((s,p)=>s+p[0],0)/v.length,v.reduce((s,p)=>s+p[1],0)/v.length]}
function dimDir(g,P,cen){const a=P[g.a],b=P[g.b],mid=[(a[0]+b[0])/2,(a[1]+b[1])/2];let best='U',bs=-1e9;
 for(const d in DIRS){if(axisOf(d)===axisOf(g.dir))continue;const v=DIRS[d];let sc=(mid[0]-cen[0])*v[0]+(mid[1]-cen[1])*v[1]+(d==='D'?.5:d==='E'?.3:0);
  for(const n of[g.a,g.b])for(const x of nodeLegs(n))if(x.g!==g&&x.d===d)sc-=1e4;
  if(sc>bs){bs=sc;best=d}}return best}
function drawDims(G,P,st){G.layer='DIMS';const cen=centroid(P);const D=30;
 for(const g of S.legs){const a=P[g.a],b=P[g.b];if(!a||!b)continue;const u=DIRS[g.dir],o=DIRS[dimDir(g,P,cen)];
  const pa=add(a,o,D),pb=add(b,o,D);
  G.line(add(a,o,7),add(a,o,D+7),1,st.ink);G.line(add(b,o,7),add(b,o,D+7),1,st.ink);G.line(pa,pb,1,st.ink);
  if(dist(a,b)>34){G.poly([pa,add(add(pa,u,10),o,3),add(add(pa,u,10),o,-3)],1,st.ink,.5,st.ink);G.poly([pb,add(add(pb,u,-10),o,3),add(add(pb,u,-10),o,-3)],1,st.ink,.5,st.ink)}
  else{G.line(add(add(pa,u,-4),o,-4),add(add(pa,u,4),o,4),1.5,st.ink);G.line(add(add(pb,u,-4),o,-4),add(add(pb,u,4),o,4),1.5,st.ink)}
  let rot=Math.atan2(u[1],u[0])*180/Math.PI;if(rot>90)rot-=180;if(rot<=-90)rot+=180;if(Math.abs(Math.abs(rot)-90)<1)rot=-90;
  const m=[(pa[0]+pb[0])/2,(pa[1]+pb[1])/2];
  G.text(m,fmt(g.len,'ftin')+(g.size&&g.size!==S.line.size?' ('+g.size+')':''),st.fs,st.ink,{rot,halo:st.paper,font:st.font});
  if(g.tag)G.text(add(m,o,st.fs+3),g.tag,st.fs*.8,st.ink,{rot,halo:st.paper,font:st.font,weight:500})}}
function drawBalloons(G,P,st,B){G.layer='BALLOONS';const cen=centroid(P);const R=12,D=38;
 const put=(p,v,n)=>{const l=Math.hypot(v[0],v[1])||1;v=[v[0]/l,v[1]/l];const c=add(p,v,D);G.line(add(p,v,6),add(c,v,-R),1,st.ink);G.circle(c,R,st.paper,1.3,st.ink);G.text(c,String(n),13,st.ink,{font:st.font,weight:700})};
 for(const r of B){let legRef=null;
  for(const ref of r.refs){
   if(ref.k==='fit'){const f=fitById(ref.id),g=f&&legById(f.leg),p=f&&fitPos(f,P);if(!p)continue;const o=DIRS[dimDir(g,P,cen)];put(p,[-o[0],-o[1]],r.item)}
   else if(ref.k==='node'){const p=P[ref.id];if(!p)continue;const L=nodeLegs(ref.id);let v=[0,0];for(const x of L)v=add(v,DIRS[x.d],-1);if(Math.hypot(v[0],v[1])<.2){const b=L.find(x=>!L.some(y=>y!==x&&axisOf(y.d)===axisOf(x.d)))||L[0];v=[-DIRS[b.d][0],-DIRS[b.d][1]]}put(p,v,r.item)}
   else if(ref.k==='leg'){const g=legById(ref.id);if(g&&P[g.a]&&P[g.b]&&(!legRef||(g.len||0)>(legRef.len||0)))legRef=g}}
  if(legRef){const a=P[legRef.a],b=P[legRef.b];const o=DIRS[dimDir(legRef,P,cen)];put([a[0]+(b[0]-a[0])*.28,a[1]+(b[1]-a[1])*.28],[-o[0],-o[1]],r.item)}}}
function drawNorth(G,c,r,ink,font,paper){const v=DIRS[northAxis()];G.circle(c,r,paper,1.5,ink);const a=add(c,v,-r*.7),b=add(c,v,r*.62);G.line(a,b,2.5,ink);
 const n=[-v[1],v[0]];G.poly([add(c,v,r*.95),add(add(c,v,r*.4),n,r*.24),add(add(c,v,r*.4),n,-r*.24)],1,ink,.5,ink);
 G.text(add(c,v,r+14),'N',r*.6,ink,{font,weight:700})}

// ===================== sheet (look C) =====================
const SH={W:1650,H:1275,M:36,RW:480};
const SFONT="'Avenir Next Condensed','Arial Narrow','Helvetica Neue',Arial,sans-serif";
function sheetBuild(G){const{W,H,M,RW}=SH,K='#111111',PAPER='#FFFFFF';
 const st={ink:K,paper:PAPER,acc:K,mute:'#333333',lw:3.2,fs:18,k:Math.max(12,store.set.sym*1.5),weld:store.set.weld,labels:store.set.dims?'none':'inline',er:10,sc:1,startMark:false,font:SFONT,sheet:true};
 const P0=layout(),ids=Object.keys(P0);let x0=1e9,x1=-1e9,y0=1e9,y1=-1e9;
 const ext=p=>{x0=Math.min(x0,p[0]);x1=Math.max(x1,p[0]);y0=Math.min(y0,p[1]);y1=Math.max(y1,p[1])};
 ids.forEach(i=>ext(P0[i]));S.notes.forEach(t=>{ext([t.x,t.y]);ext([t.x+t.text.length*9,t.y])});S.ink.forEach(s=>s.pts.forEach(ext));
 const rx=W-M-RW,ax0=M+90,ay0=M+120,ax1=rx-90,ay1=H-M-90;
 const bw=Math.max(x1-x0,60),bh=Math.max(y1-y0,60),k=Math.min((ax1-ax0)/bw,(ay1-ay0)/bh,2.2);
 const cx=(ax0+ax1)/2,cy=(ay0+ay1)/2,mx=(x0+x1)/2,my=(y0+y1)/2;
 const tf=p=>[cx+(p[0]-mx)*k,cy+(p[1]-my)*k];const P={};ids.forEach(i=>P[i]=tf(P0[i]));st.tf=tf;st.sc=k;
 G.layer='BORDER';G.poly([[M,M],[W-M,M],[W-M,H-M],[M,H-M]],1,null,2.5,K);G.line([rx,M],[rx,H-M],1.5,K);
 drawModel(G,P,st);if(store.set.dims&&S.legs.length)drawDims(G,P,st);
 const B=bom();if(store.set.balloons)drawBalloons(G,P,st,B);
 G.layer='BORDER';drawNorth(G,[M+78,M+84],34,K,SFONT,PAPER);
 // parts table
 G.layer='TABLE';const T=(p,s,z,x)=>G.text(p,String(s).toUpperCase(),z,K,Object.assign({font:SFONT,anchor:'start',weight:500},x||{}));
 const TB=250,NB=150,cols=[rx,rx+56,rx+170,rx+262,W-M];let y=M;
 G.line([rx,y+38],[W-M,y+38],1.5,K);T([(rx+W-M)/2,y+19],'Bill of materials',19,{anchor:'middle',weight:700});y+=38;
 ['Item','Qty','Size','Description'].forEach((h,i)=>T([cols[i]+8,y+13],h,13,{weight:700}));G.line([rx,y+26],[W-M,y+26],1.2,K);y+=26;
 const avail=H-M-TB-NB-y,rh=clamp(avail/Math.max(B.length,1),17,28),maxRows=Math.floor(avail/rh);
 B.slice(0,maxRows).forEach((r,i)=>{const yy=y+i*rh;const last=i===maxRows-1&&B.length>maxRows;
  T([cols[0]+8,yy+rh/2],last?'…':r.item,15,{weight:700});if(!last){T([cols[1]+8,yy+rh/2],r.q,15);T([cols[2]+8,yy+rh/2],r.size,15);T([cols[3]+8,yy+rh/2],r.desc.slice(0,34),15)}
  G.line([rx,yy+rh],[W-M,yy+rh],.6,K)});
 const tEnd=y+Math.max(1,Math.min(B.length,maxRows))*rh;for(let i=1;i<4;i++)G.line([cols[i],M+38],[cols[i],tEnd],.8,K);
 // notes
 const ny=H-M-TB-NB;G.line([rx,ny],[W-M,ny],1.5,K);T([rx+10,ny+18],'Notes',14,{weight:700});
 const notes=['1. FIELD SKETCH. NOT TO SCALE. NOT FOR CONSTRUCTION.','2. DIMENSIONS ARE FIELD MEASURED, IN FEET AND INCHES.','3. VERIFY ALL DIMENSIONS BEFORE FABRICATION.'];
 String(S.title.notes||'').split(/\n+/).map(s=>s.trim()).filter(Boolean).slice(0,3).forEach((s,i)=>notes.push((i+4)+'. '+s.slice(0,58)));
 notes.forEach((s,i)=>T([rx+10,ny+42+i*19],s,14));
 // title block
 const ty=H-M-TB;G.line([rx,ty],[W-M,ty],1.5,K);
 T([rx+12,ty+26],'Piping isometric',26,{weight:700});T([W-M-12,ty+26],'Field sketch',16,{anchor:'end',weight:700});
 const cell=(x,yy,w,h,lab,val,z)=>{G.poly([[x,yy],[x+w,yy],[x+w,yy+h],[x,yy+h]],1,null,.9,K);T([x+7,yy+11],lab,10.5,{weight:600});T([x+7,yy+h-17],String(val||'').slice(0,Math.floor(w/9.5)),z||19,{weight:700})};
 const cw=RW,r0=ty+50,h=50;
 cell(rx,r0,cw,h,'Job',S.title.job);
 cell(rx,r0+h,cw*.52,h,'Line no.',S.line.no);cell(rx+cw*.52,r0+h,cw*.2,h,'Size',S.line.size);cell(rx+cw*.72,r0+h,cw*.28,h,'Spec',S.line.spec);
 cell(rx,r0+2*h,cw*.46,h,'Service',S.line.service);cell(rx+cw*.46,r0+2*h,cw*.27,h,'Drawn',S.title.drawn);cell(rx+cw*.73,r0+2*h,cw*.27,h,'Date',S.title.date||dateStr());
 cell(rx,r0+3*h,cw*.6,h,'Sketch',S.name);cell(rx+cw*.6,r0+3*h,cw*.25,h,'Sheet',S.title.sheet);cell(rx+cw*.85,r0+3*h,cw*.15,h,'Rev',S.title.rev);
}
function sheetSVG(){const G=svgG();sheetBuild(G);return`<svg xmlns="http://www.w3.org/2000/svg" width="${SH.W}" height="${SH.H}" viewBox="0 0 ${SH.W} ${SH.H}" font-family="${SFONT}"><rect width="${SH.W}" height="${SH.H}" fill="#FFFFFF"/>${G.o.join('')}</svg>`}
function sheetDXF(){const G=dxfG(SH.H,1/150);sheetBuild(G);return'0\nSECTION\n2\nHEADER\n9\n$INSUNITS\n70\n1\n0\nENDSEC\n0\nSECTION\n2\nENTITIES\n'+G.E.join('')+'0\nENDSEC\n0\nEOF\n'}
