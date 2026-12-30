/* Tenet, JPK 10.30. Units are metres.
   s = distance aft of the bow, y = height above the waterline, z = starboard.
   World x points forward: x = 5.2 - s. */
{
const T=THREE,$=i=>document.getElementById(i),X=s=>5.2-s,V=(s,y,z)=>new T.Vector3(X(s),y,z),rad=d=>d*Math.PI/180;
// ---------- smooth interpolation through measured points (monotone cubic) ----------
function curve(p){const n=p.length,d=[],m=[];for(let i=0;i<n-1;i++)d[i]=(p[i+1][1]-p[i][1])/(p[i+1][0]-p[i][0]);
 m[0]=d[0];m[n-1]=d[n-2];for(let i=1;i<n-1;i++)m[i]=d[i-1]*d[i]<=0?0:2*d[i-1]*d[i]/(d[i-1]+d[i]);
 return x=>{if(x<=p[0][0])return p[0][1];if(x>=p[n-1][0])return p[n-1][1];let i=0;while(x>p[i+1][0])i++;const h=p[i+1][0]-p[i][0],t=(x-p[i][0])/h,a=t*t,b=a*t;
 return(2*b-3*a+1)*p[i][1]+(b-2*a+t)*h*m[i]+(3*a-2*b)*p[i+1][1]+(b-a)*h*m[i+1]}}
// ---------- hull lines: deck plan and profile traced from the JPK drawings ----------
const LOA=10.313;
const beam=curve([[0,.02],[.01,.085],[.03,.15],[.06,.205],[.1,.255],[.2,.345],[.39,.455],[.79,.62],[1.18,.755],[1.58,.875],[1.97,.98],[2.36,1.07],[2.76,1.155],[3.15,1.23],[3.55,1.3],[3.94,1.36],[4.34,1.41],[4.73,1.455],[5.12,1.495],[5.52,1.528],[5.91,1.562],[6.31,1.586],[6.7,1.603],[7.1,1.612],[7.49,1.616],[7.88,1.614],[8.28,1.607],[8.67,1.59],[9.07,1.569],[9.46,1.547],[9.86,1.513],[10.313,1.487]]); // bow filled out to match the 2024 and 2025 sailing photos
const sheer=curve([[0,1.204],[1.5,1.197],[3.3,1.17],[4.6,1.157],[5.3,1.143],[6.1,1.114],[7,1.086],[7.8,1.057],[8.5,1.03],[9.1,1],[9.7,.97],[10.313,.95]]);
const chineY=curve([[0,.41],[2.4,.386],[4.6,.386],[5.5,.4],[7.1,.414],[8.4,.457],[9.1,.486],[9.7,.51],[10.313,.53]]);
const chineK=curve([[0,.8],[.3,.9],[1,.96],[3,.98],[5,.985],[10.313,.985]]);
const keelY=curve([[0,1.05],[.02,.78],[.05,.5],[.09,.31],[.17,.16],[.44,0],[1.2,-.13],[2.5,-.265],[4.2,-.365],[5.2,-.38],[6.4,-.368],[7.6,-.29],[8.6,-.155],[9.42,0],[10.313,.14]]);
const fat=curve([[0,1.6],[1,1.6],[3,1.75],[5,2.06],[7.5,2.22],[10.313,2.5]]);
const rake=(s,y)=>s-Math.max(0,(s-8.8)/1.513)*.075*(y-.14)/.81; // transom leans forward at the top
const NT=7,NB=18,range=(a,b,n)=>Array.from({length:n+1},(_,i)=>a+(b-a)*i/n);
function section(s){const b=beam(s),ys=sheer(s),k=keelY(s),yc=Math.max(chineY(s),k+.3*(ys-k)),bc=b*chineK(s),n=fat(s),o=[];
 for(let i=0;i<=NT;i++){const t=i/NT;o.push([b+(bc-b)*t+.022*Math.sin(Math.PI*t),ys+(yc-ys)*t])}
 for(let i=1;i<=NB;i++){const a=i/NB*Math.PI/2;o.push([bc*Math.pow(Math.cos(a),2/n),yc-(yc-k)*Math.pow(Math.sin(a),2/n)])}
 o[o.length-1][0]=0;return o}
const hullY=(s,z)=>{const q=section(s);for(let i=q.length-1;i>0;i--)if(z>=q[i][0]&&z<=q[i-1][0])return q[i][1]+(q[i-1][1]-q[i][1])*(z-q[i][0])/Math.max(1e-6,q[i-1][0]-q[i][0]);return q[NT][1]};
// tank lying against the hull; its top is raised until it holds the stated litres
function tank(sa,sb,za,zb,litres,sd){const ss=range(sa,sb,8),zs=range(0,1,10),zo=s=>Math.min(zb,beam(s)*.955),bot=(s,z)=>hullY(s,z)+.035,vol=y=>{let v=0;for(const s of range(sa,sb,16).slice(1)){const w=(zo(s)-za)/20;for(let i=0;i<20;i++)v+=Math.max(0,y-bot(s,za+w*(i+.5)))*w*(sb-sa)/16}return v*1000};
 let lo=-.4,hi=1.2;for(let i=0;i<40;i++){const m=(lo+hi)/2;vol(m)<litres?lo=m:hi=m}const y=hi,rows=ss.map(s=>{const a=zs.map(k=>{const z=za+(zo(s)-za)*k;return V(s,Math.min(y,bot(s,z)),z*sd)});return[...a,...zs.slice().reverse().map(k=>V(s,y,(za+(zo(s)-za)*k)*sd)),a[0].clone()]}),g=grid(rows),n=rows[0].length,ix=[...g.index.array];
 for(const[b,f]of[[0,0],[8*n,1]])for(let i=0;i<10;i++){const A=b+i,B=b+i+1,C=b+20-i,D=b+21-i;f?ix.push(A,B,D,B,C,D):ix.push(A,D,B,B,D,C)}g.setIndex(ix);const h=g.toNonIndexed();h.computeVertexNormals();return{g:h,y}}
function grid(rows,uv,flip){const nr=rows.length,nc=rows[0].length,p=[],u=[],ix=[];rows.forEach((r,i)=>r.forEach((v,j)=>{p.push(v.x,v.y,v.z);const q=uv?uv(v,i/(nr-1),j/(nc-1)):[j/(nc-1),i/(nr-1)];u.push(q[0],q[1])}));
 for(let i=0;i<nr-1;i++)for(let j=0;j<nc-1;j++){const a=i*nc+j,b=a+1,c=a+nc,d=c+1;flip?ix.push(a,c,b,b,c,d):ix.push(a,b,c,b,d,c)}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));g.setIndex(ix);g.computeVertexNormals();return g}
// ---------- scene ----------
const stage=$('stage'),scene=new T.Scene(),ren=new T.WebGLRenderer({antialias:true,alpha:true,preserveDrawingBuffer:true});
ren.outputEncoding=T.sRGBEncoding;ren.shadowMap.enabled=true;ren.shadowMap.type=T.PCFSoftShadowMap;ren.setPixelRatio(Math.min(devicePixelRatio||1,2));stage.prepend(ren.domElement);ren.domElement.setAttribute('aria-label','3D model of Tenet. Drag to rotate, scroll or pinch to zoom.');
const cam=new T.PerspectiveCamera(32,1,.1,400),ctl=new T.OrbitControls(cam,ren.domElement);ctl.enableDamping=true;ctl.minDistance=1.5;ctl.maxDistance=70;
const hemi=new T.HemisphereLight(0xffffff,0x8a8a9a,.72),sun=new T.DirectionalLight(0xfff4e8,.95),fill=new T.DirectionalLight(0xdfe4ff,.28);sun.position.set(9,19,-15);fill.position.set(-10,4,14);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.bias=-.0015;sun.shadow.normalBias=.06;Object.assign(sun.shadow.camera,{left:-11,right:11,top:13,bottom:-9,near:1,far:50});scene.add(hemi,sun,fill);
const boat=new T.Group();scene.add(boat);
const G={};for(const k of['hull','deck','rig','sails','gear','under','inside','dims','wire','safe'])boat.add(G[k]=Object.assign(new T.Group(),{name:k}));
const M=(c,r=.5,m=0,o={})=>new T.MeshStandardMaterial(Object.assign({color:c,roughness:r,metalness:m},o));
const mWhite=M('#f3f3f4',.45,0,{side:T.DoubleSide}),mDeck=M('#ececed',.8,0,{side:T.DoubleSide}),mBlack=M('#17181b',.4),mSteel=M('#c4c8ce',.28,.7),mGlass=M('#1b1d24',.12,.2),mGrey=M('#9a9ca6',.7),mFoil=M('#e2f500',.5,0,{side:T.DoubleSide,emissive:'#8fae00',emissiveIntensity:.45}),mRope=M('#b3475a',.8);
function add(g,geo,mat,name,sh=1){const m=new T.Mesh(geo,mat);m.name=name||'';m.castShadow=!!sh&&mat!==mDeck;m.receiveShadow=true;g.add(m);return m}
function tube(g,pts,r,mat,name,closed,ten=.15){const c=pts.length>2?new T.CatmullRomCurve3(pts,!!closed,'catmullrom',ten):new T.LineCurve3(pts[0],pts[1]);return add(g,new T.TubeGeometry(c,pts.length>2?pts.length*7:1,r,8,!!closed),mat,name)}
function box(g,s,y,z,l,h,w,mat,name){const m=add(g,new T.BoxGeometry(l,h,w),mat,name);m.position.copy(V(s,y,z));return m}
function tex(w,h,draw){const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');draw(x,w,h);const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;t.anisotropy=8;return t}
const FONT='Rubik,system-ui,sans-serif';
function build(){
const mMat=M('#fff',.95,0,{side:T.DoubleSide,map:tex(256,256,(x,w,h)=>{x.fillStyle='#232428';x.fillRect(0,0,w,h);x.strokeStyle='#4a4c53';x.lineWidth=3;for(let i=-8;i<17;i++){x.beginPath();x.moveTo(i*32,0);x.lineTo(i*32+128,h);x.moveTo(i*32+128,0);x.lineTo(i*32,h);x.stroke()}})}),mWinch=M('#3a3c43',.35,.35);
// ---------- hull with Tenet's livery ----------
const Y0=-.45,YH=1.75,TW=4096,TH=700,sx=TW/10.6;
const livery=port=>tex(TW,TH,(x,w,h)=>{const P=(s,y)=>[port?s*sx:w-s*sx,h-(y-Y0)/YH*h],poly=(c,a)=>{x.fillStyle=c;x.beginPath();a.forEach((q,i)=>x[i?'lineTo':'moveTo'](...P(...q)));x.fill()};
 x.fillStyle='#f5f5f7';x.fillRect(0,0,w,h);
 poly('#e8bcb1',[[3.2,1.3],[2.2,.7],[1.98,-.5],[4.85,-.5],[4.27,1.3]]);poly('#cbcddf',[[4.27,1.3],[4.85,-.5],[7.4,-.5],[7.7,1.3]]);poly('#101114',[[7.65,1.3],[7.1,.6],[7.12,.4],[7.24,-.5],[10.6,-.5],[10.6,1.3]]);
 poly('#f1efe8',[[0,.195],[10.6,.195],[10.6,.1],[0,.1]]);poly('#0c0d0f',[[0,.17],[10.6,.17],[10.6,-.5],[0,-.5]]);
 x.fillStyle='#fff';x.textBaseline='middle';x.textAlign='center';let q=P(9.0,.77);x.font='500 52px '+FONT;x.fillText('Member of',q[0],q[1]-30);x.fillText('NoA Family',q[0],q[1]+30);q=P(9.93,.86);x.font='500 36px '+FONT;x.fillText('J 1030',q[0],q[1])});
const st=[0,.004,.01,.02,.03,.045,.06,.1,.15,.2,.3,.42,...range(.55,LOA,64)];
for(const side of[-1,1]){const port=side<0,rows=st.map(s=>section(s).map(([z,y])=>V(rake(s,y),y,z*side))),uv=v=>{const s=5.2-v.x;return[port?s*sx/TW:1-s*sx/TW,(v.y-Y0)/YH]};
 const m=M('#fff',.3,0,{map:livery(port),side:T.DoubleSide});
 add(G.hull,grid(rows.map(r=>r.slice(0,NT+1)),uv,!port),m,'Topsides '+(port?'port':'starboard'));add(G.hull,grid(rows.map(r=>r.slice(NT)),uv,!port),m,'Bottom '+(port?'port':'starboard'))}
{const a=section(0),b=a.map(([z,y])=>[-z,y]).reverse(),sh=new T.Shape([...a,...b.slice(1)].map(p=>new T.Vector2(p[0],p[1])));const m=add(G.hull,new T.ShapeGeometry(sh),mWhite,'Stem');m.rotation.y=Math.PI/2;m.position.x=X(0)}
const deckY=(s,z)=>sheer(s)+.07*Math.min(1,beam(s)/.55)*(1-Math.min(1,(z/beam(s))**2));
// transom, cut down in the middle
{const a=section(LOA),pts=[...a.map(p=>[p[0],p[1]]),...a.slice(0,-1).reverse().map(p=>[-p[0],p[1]]),...range(-1.487,-1.2,5).slice(1).map(z=>[z,deckY(LOA,z)]),[-1.08,.72],[1.08,.72],...range(1.2,1.487,5).slice(0,-1).map(z=>[z,deckY(LOA,z)])];
 const g=new T.ShapeGeometry(new T.Shape(pts.map(p=>new T.Vector2(p[0],p[1])))),p=g.attributes.position,u=[];
 for(let i=0;i<p.count;i++){const z=p.getX(i),y=p.getY(i);u.push((z+1.6)/3.2,y/1.0);p.setXYZ(i,X(rake(LOA,y))-.004,y,z)}g.setAttribute('uv',new T.Float32BufferAttribute(u,2));g.computeVertexNormals();
 add(G.hull,g,M('#fff',.4,0,{side:T.DoubleSide,map:tex(2048,640,(x,w,h)=>{x.fillStyle='#f5f5f7';x.fillRect(0,0,w,h);x.fillStyle='#131417';x.font='700 178px '+FONT;x.textAlign='center';x.textBaseline='middle';x.fillText('tenet',w/2,h*.525);const P=(z,y)=>[(z+1.6)/3.2*w,h-y*h];let q=P(.93,.56);x.fillStyle='#c9ccd0';x.beginPath();x.ellipse(q[0],q[1],78,40,0,0,7);x.fill();x.fillStyle='#e9eaec';x.beginPath();x.ellipse(q[0],q[1],62,27,0,0,7);x.fill();x.fillStyle='#17181b';x.fillRect(q[0]-13,q[1]-32,26,64);for(const[z,y,r]of[[-.98,.5,11],[-.72,.33,11],[-.64,.31,11],[-.55,.3,18]]){q=P(z,y);x.fillStyle='#b9bcc1';x.beginPath();x.arc(q[0],q[1],r+5,0,7);x.fill();x.fillStyle='#2a2b2f';x.beginPath();x.arc(q[0],q[1],r*.6,0,7);x.fill()}})}),'Transom')}
// ---------- deck, coachroof, cockpit ----------
// Coachroof read from the owner's photos: a narrow ramp with low dark sides runs back to s 4.85, then flares out to the wide aft box.
// The window is the panel across that flare, so it faces forward, outward and up.
const WB=4.85,BB=5.6,WT=4.95,BT=5.73,zi=curve([[2.15,0],[2.3,.17],[3,.42],[4,.57],[4.85,.66]]),hbx=curve([[5.6,1],[6,1.005],[7.07,1.02],[8.02,1.02]]),hb=s=>s<=WB?zi(s):s>=BB?hbx(s):zi(WB)+(1-zi(WB))*(s-WB)/(BB-WB);
HB=curve([[2.15,0],[2.25,.27],[3,.56],[4,.78],[5,.92],[6,1],[7.07,1.02],[8.02,1.02]]);const roofY=curve([[2.15,1.27],[2.41,1.33],[3.27,1.486],[4.13,1.614],[4.63,1.657],[5.27,1.7],[6.13,1.714],[7.07,1.7]]);
const well=curve([[7.07,.8],[7.98,.8],[8.12,.94],[9.2,.97],[9.4,1.2],[LOA,1.2]]),floor=s=>.64-.02*(s-7);
seatY=(s,z)=>{z=Math.abs(z);if(s>7.07&&z<well(s))return s<8.13&&z>.46?1:floor(s)+.02;if(s>2.2&&s<7.07&&z<hb(s))return roofY(s)-.05*(z/(hb(s)*.73))**2;return deckY(s,z)};const A1=[...st.filter(s=>s<2.1),2.15],A2=[...range(2.15,WB,22),...range(WB,BB,6).slice(1),...range(BB,8.02,18).slice(1)],A3=range(8.02,LOA,46),up=(a,s,y,z,sd)=>a.push(V(rake(s,y),y,z*sd));
for(const sd of[-1,1]){const fl=sd>0,strip=(ss,f)=>grid(ss.map(s=>{const r=[];for(const[y,z]of f(s))up(r,s,y,z,sd);return r}),null,fl),
 dk=(s,a)=>range(0,1,8).map(t=>{const z=beam(s)*(1-t)+a*t;return[deckY(s,z),z]});
 add(G.deck,strip(A1,s=>dk(s,0)),mDeck,'Foredeck');add(G.deck,strip(A2,s=>dk(s,hb(s))),mDeck,'Side deck');add(G.deck,strip(A3,s=>dk(s,well(s))),mDeck,'Aft deck');
 const kn=s=>{const d=deckY(s,hb(s));return d+.58*(roofY(s)-d)},ye=s=>{const d=deckY(s,zi(s));return d+.8*Math.max(0,roofY(s)-d)},mix=(a,b,t)=>a+(b-a)*t;
 // roof edge: ramp, across the top of the window, then the box
 const FT=[WT,ye(WT),zi(WT)*.72],BK=[BT,roofY(BT)-.05,hb(BT)*.73],edge=s=>s<=WT?[ye(s),zi(s)*.72]:s>=BT?[roofY(s)-.05,hb(s)*.73]:[1,2].map(k=>mix(FT[k],BK[k],(s-WT)/(BT-WT)));
 const face=(n,m,f,uv,mat,name)=>add(G.deck,grid(range(0,1,n).map(a=>{const q=[];for(let k=0;k<=m;k++){const[x,y,z]=f(a,k/m);up(q,x,y,z,sd)}return q}),uv,fl),mat,name);
 face(26,3,(a,t)=>{const x=mix(2.15,mix(WB,WT,t),a);return[x,mix(deckY(x,zi(x)),ye(x),t),zi(x)*(1-.28*t)]},null,M('#0e0f12',.8,0,{side:T.DoubleSide}),'Coachroof forward side');
 add(G.deck,strip([...range(2.15,WT,22),...range(WT,BT,6).slice(1),...range(BT,7.07,12).slice(1)],s=>{const[y,z]=edge(s),c=Math.max(y,roofY(s));return range(0,1,8).map(t=>[y+(c-y)*(1-(1-t)**2),z*(1-t)])}),mDeck,'Coachroof top');
 const band=tex(1024,256,(x,w,h)=>{const q=s=>{const t=(s-5.5)/1.6;return(sd<0?t:1-t)*w};x.fillStyle='#f3f3f4';x.fillRect(0,0,w,h);x.fillStyle='#121316';x.beginPath();x.moveTo(q(5.5),h);x.lineTo(q(5.5),0);x.lineTo(q(6.74),0);x.lineTo(q(6.82),h);x.fill();
  x.fillStyle='#fff';x.font='500 37px '+FONT;x.textAlign='left';const X0=Math.min(q(6.2),q(6.75));['dka.io','thenorthalliance.com','@tenetsailracing'].forEach((t,i)=>x.fillText(t,X0-20,88+i*48))});
 const sideS=(a,t)=>mix(mix(BB,BT-.03,t),7.07,a);
 face(12,3,(a,t)=>{const x=sideS(a,t);return[x,mix(deckY(x,hb(x)),kn(x),t),hbx(x)*(1-.1*t)]},(v,a,t)=>{const q=(5.2-v.x-5.5)/1.6;return[sd<0?q:1-q,t]},M('#fff',.35,0,{map:band,side:T.DoubleSide}),'Coachroof box side');
 face(12,3,(a,t)=>{const x=mix(mix(BT-.03,BT,t),7.07,a);return[x,mix(kn(x),roofY(x)-.05,t),mix(hbx(x)*.9,hb(x)*.73,t)]},null,mWhite,'Coachroof shoulder');
 // window: dark frame with a glazed pane set in it
 {const P=[FT,BK,[BT-.03,kn(BT-.03),hbx(BT-.03)*.9],[BB,deckY(BB,1),1],[WB,deckY(WB,zi(WB)),zi(WB)]].map(q=>V(q[0],q[1],q[2]*sd)),C=P.reduce((a,p)=>a.add(p),new T.Vector3()).multiplyScalar(1/5),N=P[1].clone().sub(P[4]).cross(P[3].clone().sub(P[4])).normalize();if(N.y<0)N.negate();
  const fan=(q,o,m,n)=>{const v=[];q.forEach((p,i)=>{const b=q[(i+1)%q.length];v.push(C,sd>0?b:p,sd>0?p:b)});const g=new T.BufferGeometry().setFromPoints(v.map(p=>p.clone().addScaledVector(N,o)));g.computeVertexNormals();return add(G.deck,g,m,n)};
  fan(P,0,M('#0e0f12',.6,0,{side:T.DoubleSide}),'Window frame');let q=P.map(p=>C.clone().lerp(p,.86));for(let k=0;k<3;k++)q=q.flatMap((p,i)=>{const b=q[(i+1)%q.length],f=k?.25:.12;return[p.clone().lerp(b,f),p.clone().lerp(b,1-f)]});fan(q,.012,M('#26314a',.1,.3,{side:T.DoubleSide}),'Coachroof window')}
 // coaming beside the cockpit
 const C=range(7.07,8.02,14),ct=s=>deckY(s,1.02)+.27*Math.sqrt(Math.max(.002,1-((s-7.07)/.95)**8));
 add(G.deck,strip(C,s=>[[deckY(s,1.02),1.02],[ct(s),.98]]),mWhite,'Coaming');add(G.deck,strip(C,s=>[[ct(s),.98],[ct(s),well(s)]]),mWhite,'Coaming top');add(G.deck,strip(C,s=>[[ct(s),well(s)],[floor(s),well(s)-.03]]),mWhite,'Coaming inside');
 add(G.deck,strip(range(8.02,LOA,46),s=>[[deckY(s,well(s)),well(s)],[floor(s),well(s)-.05]]),mWhite,'Cockpit side');
 add(G.deck,strip(range(7.07,LOA,50),s=>[[floor(s),well(s)-.03],[floor(s)+.012,0]]),mDeck,'Cockpit sole');
 add(G.deck,strip(range(7.07,7.93,16),s=>[[deckY(s,1.02)+.004,1.034],[deckY(s,1.02)+.004+Math.min(.07,(ct(s)-deckY(s,1.02))*.6),1.03]]),mGlass,'Low side window');
 // high seat either side of the companionway, with the aft-cabin portlight in its face
 box(G.deck,7.6,.81,.64*sd,1.06,.38,.33,mWhite,'Cockpit seat');box(G.deck,7.5,.82,.473*sd,.34,.17,.012,mGlass,'Portlight');box(G.deck,8.25,.76,.82*sd,.2,.26,.2,mWhite,'Sheet bag');box(G.deck,8.25,.893,.82*sd,.17,.01,.17,mBlack,'Sheet bag opening');
 box(G.deck,8.85,.7,.4*sd,.26,.18,.2,mWhite,'Mainsheet control pod');box(G.deck,8.85,.81,.4*sd,.14,.05,.09,mBlack,'Cam cleat');
 // grip mats on the side deck
 for(const[a,b,z]of[[8.14,8.58,1.4],[8.67,9.28,1.43]])add(G.deck,strip(range(a,b,8),s=>range(0,1,6).map(k=>{const q=z+(1.02-z)*k;return[deckY(s,q)+.007,q]})),mMat,'Grip mat',0);
 box(G.deck,8.62,sheer(8.62)+.045,1.5*sd,.09,.04,.06,mBlack,'Cam cleat');
 // winches, clutches, tracks, displays
 for(const[s,z,y,k]of[[6.72,.6,1.685,.85],[7.66,.89,ct(7.66),1]])for(const[a,b,h,q]of[[.082,.088,.055,.027],[.056,.062,.09,.1],[.078,.07,.045,.167]]){const w=add(G.gear,new T.CylinderGeometry(a*k,b*k,h*k,26),mWinch,'Winch');w.position.copy(V(s,y+q*k,z*sd))}
 for(let i=0;i<6;i++)box(G.gear,5.95,1.735,(.24+i*.045)*sd,.21,.07,.035,mBlack,'Clutch');
 for(let i=0;i<5;i++)tube(G.gear,[V(4.35,1.65,(.12+.02*i)*sd),V(5.0,1.7,(.24+.05*i)*sd),V(6.4,1.725,(.25+.05*i)*sd)],.006,i%2?mRope:mGrey,'Halyard');
 tube(G.gear,[V(4.05,deckY(4.05,1.14)+.02,1.14*sd),V(4.7,deckY(4.7,.82)+.02,.82*sd)],.014,mBlack,'Jib track');box(G.gear,4.5,deckY(4.5,.92)+.05,.92*sd,.07,.06,.07,mBlack,'Jib car');
 box(G.gear,7.085,1.36,.6*sd,.02,.15,.2,mBlack,'nke Multigraphic');
 {const hz=s=>hb(s)*.8,hy=s=>kn(s)*.42+(roofY(s)-.05)*.58;tube(G.gear,[V(5.95,hy(5.95),hz(5.95)*sd),V(5.99,hy(5.99)+.06,hz(5.99)*sd),V(6.86,hy(6.86)+.06,hz(6.86)*sd),V(6.9,hy(6.9),hz(6.9)*sd)],.012,mSteel,'Handrail')}}
{const sh=new T.Shape([[-1.0,1.05],[-.95,1.45],[-.745,1.65],[0,1.7],[.745,1.65],[.95,1.45],[1.0,1.05],[.77,.64],[-.77,.64]].map(p=>new T.Vector2(...p))),m=add(G.deck,new T.ShapeGeometry(sh),mWhite,'Bulkhead');m.rotation.y=Math.PI/2;m.position.x=X(7.07)}
box(G.gear,7.08,1.2,0,.02,.82,.62,mGlass,'Companionway');box(G.gear,6.72,1.72,0,.72,.05,.66,mWhite,'Companion hatch');box(G.gear,3.02,roofY(3.02)+.012,0,.46,.03,.46,mGlass,'Fore hatch').rotation.z=-.18;
// traveller, tiller
box(G.gear,9.45,.66,0,.05,.05,2.2,mBlack,'Mainsheet traveller');box(G.gear,9.45,.71,0,.1,.06,.16,mBlack,'Traveller car');
tube(G.gear,[V(9.95,.66,0),V(9.6,.78,0),V(9.15,1.02,0),V(8.7,1.14,0),V(8.3,1.17,0)],.028,mBlack,'Tiller',false,.5);tube(G.gear,[V(9.98,.68,-.95),V(9.98,.68,.95)],.014,mSteel,'Rudder link bar');
// guardrails
const rail=(pts,r=.0125)=>tube(G.gear,pts,r,mSteel,'Rail'),dz=s=>beam(s)-.05;
rail([V(1.15,1.8,-dz(1.15)),V(.4,1.83,-.38),V(.04,1.83,-.17),V(.04,1.83,.17),V(.4,1.83,.38),V(1.15,1.8,dz(1.15))]);
for(const sd of[-1,1]){for(const s of[.12,1.15])rail([V(s,sheer(s)+.03,dz(s)*sd),V(s,1.81,(s<1?.24:dz(s))*sd)]);
 const ss=[1.15,2.55,5,7.5,9.55];for(const s of ss.slice(1,-1))rail([V(s,sheer(s)+.02,dz(s)*sd),V(s,sheer(s)+.62,(dz(s)+.02)*sd)]);
 for(const h of[.61,.32])tube(G.gear,ss.map(s=>V(s,sheer(s)+h,dz(s)*sd)),.004,mSteel,'Guard wire');for(const[a,b,h]of[[2.65,4.9,.32],[5.1,7.4,.32],[7.65,9.4,.61]])tube(G.gear,range(a,b,6).map(s=>{let i=0;while(s>ss[i+1])i++;const k=(s-ss[i])/(ss[i+1]-ss[i]);return V(s,(sheer(ss[i])+h)*(1-k)+(sheer(ss[i+1])+h)*k,(dz(ss[i])*(1-k)+dz(ss[i+1])*k)*sd)}),.023,mBlack,'Padded wire');
 rail([V(9.55,sheer(9.55),dz(9.55)*sd),V(9.55,1.61,dz(9.55)*sd),V(10.1,1.6,1.44*sd),V(10.14,1.6,.95*sd),V(10.16,.95,.98*sd)]);rail([V(10.14,.95,1.42*sd),V(10.12,1.6,1.42*sd)])}
box(G.gear,9.88,1.36,-1.53,.3,.42,.16,mWhite,'Rescue sling');box(G.gear,10.12,1.32,1.12,.09,.62,.09,M('#e8b923',.6),'Throwline');
{const f=add(G.hull,new T.CylinderGeometry(.078,.09,.42,28,1,true),mWhite,'Bowsprit fairing');f.rotation.z=-Math.PI/2;f.position.copy(V(.29,1.1,.26));const e=add(G.hull,new T.TorusGeometry(.069,.011,10,28),mWhite,'Bowsprit fairing lip');e.rotation.y=Math.PI/2;e.position.copy(V(.08,1.1,.26))}
// ---------- rudders ----------
{const cR=curve([[0,1],[.3,1],[.5,.965],[.7,.88],[.85,.77],[1,.64]]),C=.42,le0=9.77,zr=t=>1.02+t*.27;
 for(const sd of[-1,1]){const rows=range(0,1,30).map(t=>{const c=C*cR(t),th=.052*(1-.5*t);return foil(c,th/c,30).map(([a,b])=>{const k=a/C,top=hullY(le0+a,zr(0))-.012,nose=a<.09?.075*(1-Math.sqrt(1-(1-a/.09)**2)):0,bottom=-1.17-.1*k+nose;return V(le0+.015*t+a,top+(bottom-top)*t,(zr(t)+b)*sd)})});
  add(G.under,grid(rows,null,sd<0),mFoil,'Rudder '+(sd<0?'port':'starboard'));for(const cap of[rows[0],rows[30]]){const n=cap.length,g=new T.BufferGeometry().setFromPoints(cap),ix=[];for(let i=0;i<30;i++){const c=n-1-i;if(c-i>1)ix.push(i,i+1,c,i+1,c-1,c)}g.setIndex(ix);g.computeVertexNormals();add(G.under,g,mFoil,'Rudder end')}
  tube(G.under,[V(9.93,.02,1.04*sd),V(9.95,.68,.9*sd)],.03,mSteel,'Rudder stock')}}
// saildrive, folding propeller
{const sb=M('#141518',.45),rows=range(0,1,12).map(t=>foil(.24-.05*t,.3,20).map(([a,b])=>V(6.98+.07*t+a,hullY(7.05,0)+.03-.44*t,b*.55)));add(G.under,grid(rows),sb,'Saildrive leg');
 const h=add(G.under,new T.SphereGeometry(1,24,16),sb,'Saildrive gear housing');h.scale.set(.21,.052,.05);h.position.copy(V(7.15,-.72,0));const n=add(G.under,new T.CylinderGeometry(.036,.044,.1,20),mSteel,'Propeller hub');n.rotation.z=Math.PI/2;n.position.copy(V(7.37,-.72,0));
 for(const a of[-1,1]){const b=add(G.under,new T.SphereGeometry(1,16,10),sb,'Folding propeller blade');b.scale.set(.1,.014,.036);b.position.copy(V(7.49,-.72+.022*a,0));b.rotation.z=.1*a}}
// ---------- rig ----------
const ms=y=>4.09+(y-1.6)*.0555;
{const rows=range(1.62,15.2,30).map(y=>{const k=y>12.5?1-(y-12.5)*.09:1;return range(0,1,24).map(t=>{const a=t*2*Math.PI;return V(ms(y)+.076*k*Math.cos(a)+(y>12.5?0:0),y,.0445*k*Math.sin(a))})});add(G.rig,grid(rows),M('#1a1b1f',.3,.1,{side:T.DoubleSide}),'Mast')}
box(G.rig,ms(15.2)+.17,15.21,0,.52,.04,.06,mBlack,'Masthead crane');masthead();
{const L=box(G.rig,ms(6.25)-.086,6.25,0,.014,.4,.024,M('#ffffff',.3,0,{emissive:'#fff6d8',emissiveIntensity:.9}),'Steaming light LED strip');L.rotation.z=.0555}
box(G.rig,ms(2.05)+.11,2.2,0,.05,.13,.17,mBlack,'nke Multidisplay');box(G.rig,ms(2.0)+.11,2.03,0,.05,.13,.17,mBlack,'nke Multidisplay');
const wire=(a,b,r=.0045)=>tube(G.rig,[a,b],r,mSteel,'Rigging');
for(const sd of[-1,1]){const cp=V(4.63,1.15,(beam(4.63)+.015)*sd),tp=(y,l,b)=>V(ms(y)+b,y+.07,l*sd),t1=tp(5.9,.98,.5),t2=tp(10.05,.76,.4);box(G.rig,4.63,1.05,(beam(4.63)+.014)*sd,.05,.3,.012,mSteel,'Chainplate');
 for(const[y,t]of[[5.9,t1],[10.05,t2]]){const a=V(ms(y),y,.03*sd),m=add(G.rig,new T.CylinderGeometry(.028,.02,a.distanceTo(t),10),mBlack,'Spreader');m.position.copy(a).lerp(t,.5);m.quaternion.setFromUnitVectors(new T.Vector3(0,-1,0),t.clone().sub(a).normalize())}
 wire(cp,t1,.005);wire(t1,t2,.005);wire(t2,V(ms(13.9),13.9,.03*sd),.005);wire(cp,V(ms(5.75),5.75,.03*sd));wire(t1,V(ms(9.95),9.95,.03*sd));
 wire(V(9.55,3.6,0),V(10.15,.97,1.2*sd))}
wire(V(ms(15.2)+.42,15.2,0),V(9.55,3.6,0));wire(V(.1,1.22,0),V(ms(13.94)-.08,13.94,0),.007);
tube(G.rig,[V(4.2,1.72,0),V(5.2,2.52,0)],.03,mBlack,'Vang').name='vang';
// ---------- keel ----------
keelMesh();interior();dimensions();for(const g of[G.under,G.inside])g.traverse(o=>{o.receiveShadow=false;if(g===G.inside)o.castShadow=false});for(const g of[G.rig,G.inside]){const own=new Map();g.traverse(o=>{if(o.material){if(!own.has(o.material))own.set(o.material,o.material.clone());o.material=own.get(o.material)}})}
const O={};window.boatParts=O}
function foil(c,t,n){const o=[],f=a=>5*t*c*(.2969*Math.sqrt(a)-.126*a-.3516*a*a+.2843*a**3-.1036*a**4);for(let i=0;i<=n;i++){const a=(1+Math.cos(i/n*Math.PI))/2;o.push([a*c,f(a)])}for(let i=1;i<=n;i++){const a=(1-Math.cos(i/n*Math.PI))/2;o.push([a*c,-f(a)])}return o}
const ms=y=>4.09+(y-1.6)*.0555;
// nke Carbowind HR, Windex and VHF whip, placed from the October 2025 masthead photo
function masthead(){const m0=ms(15.2),Y=15.22,cb=M('#15161a',.35,.1),P=(f,h,z=0)=>V(m0-f,Y+h,z),H=.26,top=.82;
 tube(G.rig,[P(-.05,0),P(-.055,.3),P(-.04,.52),P(.02,.68),P(.12,.78),P(H,top)],.011,cb,'Carbowind HR carbon pole',false,.5);
 tube(G.rig,[P(-.05,-.02),P(-.052,.12)],.0165,cb,'Carbowind HR sleeve');
 const cy=(h,l,a,b,n)=>{const c=add(G.rig,new T.CylinderGeometry(a,b,l,16),cb,n);c.position.copy(P(H,h));return c};
 cy(top,.085,.017,.017,'Carbowind HR sensor body');cy(top+.055,.03,.011,.015,'Carbowind HR vane hub');cy(top-.06,.04,.008,.012,'Carbowind HR cup shaft');
 // vane: slim counterweight forward, light carbon blade raked up and aft
 tube(G.rig,[P(H+.06,top+.068),P(H-.035,top+.075)],.004,cb,'Carbowind HR vane arm');const cw=add(G.rig,new T.SphereGeometry(.009,12,8),cb,'Carbowind HR counterweight');cw.position.copy(P(H+.062,top+.068));
 {const s=new T.Shape([[.012,.07],[-.03,.2],[-.1,.225],[-.062,.085]].map(q=>new T.Vector2(q[0],q[1]))),b=add(G.rig,new T.ExtrudeGeometry(s,{depth:.003,bevelEnabled:false}),cb,'Carbowind HR vane blade');b.position.copy(P(H,top,-.0015))}
 // three cups under the body
 for(let i=0;i<3;i++){const a=i*2*Math.PI/3+.4,c=Math.cos(a),q=Math.sin(a);tube(G.rig,[P(H,top-.078),P(H+.058*c,top-.094,.058*q)],.0032,cb,'Carbowind HR cup arm');const u=add(G.rig,new T.SphereGeometry(.0185,16,10,0,Math.PI),M('#15161a',.4,0,{side:T.DoubleSide}),'Carbowind HR cup');u.position.copy(P(H+.062*c,top-.095,.062*q));u.rotation.y=-a}
 // Windex on the aft end of the crane
 const w=-.4;tube(G.rig,[P(w,0),P(w,.27)],.004,mGrey,'Windex stem');tube(G.rig,[P(w+.2,.285),P(w-.19,.275)],.004,cb,'Windex arrow');
 for(const z of[-1,1])tube(G.rig,[P(w,.25),P(w-.15,.245,.13*z)],.0025,cb,'Windex reference arm');
 {const s=new T.Shape([[-.19,-.035],[-.1,-.012],[-.1,.012],[-.19,.035]].map(q=>new T.Vector2(...q))),b=add(G.rig,new T.ShapeGeometry(s),M('#b8323a',.6,0,{side:T.DoubleSide}),'Windex tail');b.position.copy(P(w,.278))}
 tube(G.rig,[P(-.14,0),P(-.17,.35),P(-.3,1.15)],.0028,mGrey,'VHF antenna');cb.name='carbon'}
const LE=curve([[0,1190],[60,1150],[120,1118],[200,1090],[1500,735],[1580,712],[1610,692]]),TE=curve([[0,0],[170,0],[260,-22],[1610,-370]]);
const K={s0:5.64,y0:-.38};
function keelGeo(){return grid(range(0,1610,46).map(d=>{const c=LE(d)-TE(d);return foil(c,121/c,34).map(([a,b])=>V(K.s0-(LE(d)-a)/1000,K.y0-d/1000,b/1000))}),null,false)}
function tipGeo(g){const n=69,p=g.attributes.position,b=p.count-n,q=[];for(let i=0;i<n;i++)q.push(new T.Vector3().fromBufferAttribute(p,b+i));const h=new T.BufferGeometry().setFromPoints(q),ix=[];for(let i=0;i<34;i++){const a=i,c=68-i;if(c-a>1)ix.push(a,a+1,c,a+1,c-1,c)}h.setIndex(ix);h.computeVertexNormals();return h}
function keelMesh(){const g=keelGeo();add(G.under,g,M('#141518',.5,0,{side:T.DoubleSide}),'Keel');add(G.under,tipGeo(g),M('#141518',.5,0,{side:T.DoubleSide}),'Keel tip')}
// ---------- inside ----------
// name, detail, s, y, z, length, height, width, colour
const ITEMS=[['Fresh water tank','80 L, under the port saloon berth',4.52,0,-.85,.9,.2,.5,'#8fb0e8'],['Engine battery','lithium, 10 Ah',6.06,-.13,-.19,.15,.13,.1,'#caa9a2'],['Service battery','lithium, 140 Ah',6.25,-.1,.06,.33,.22,.2,'#e08f7f'],['Engine','Volvo Penta D1-20',6.9,.05,0,.66,.5,.42,'#7d9b8b'],['Fuel tank','35 L',7.91,.16,0,.45,.22,.4,'#e0b75f'],['Water ballast, port','300 L, beside the stairs',6.83,.3,-1.3,.96,.5,.5,'#5d86cf'],['Water ballast, starboard','300 L, beside the stairs',6.83,.3,1.3,.96,.5,.5,'#5d86cf']];
function interior(){const f=M('#c9a77d',.7,0,{transparent:true,opacity:.4,depthWrite:false}),l=M('#ffffff',.8,0,{transparent:true,opacity:.3,side:T.DoubleSide,depthWrite:false});
 for(const it of ITEMS){const[n,,s,y,z,a,b,c,col]=it,bal=/ballast/.test(n);if(bal||/water/.test(n)){const sd=Math.sign(z),q=bal?tank(s-.48,s+.48,1.0,1.6,300,sd):tank(4.05,4.95,.56,1.14,80,sd);add(G.inside,q.g,M(col,.45,0,{side:T.DoubleSide}),n);it[3]=q.y;it[6]=0;
   if(bal)for(const o of[-.22,.22]){const d=add(G.inside,new T.CylinderGeometry(.115,.115,.012,30),mBlack,'Inspection port');d.rotation.x=Math.PI/2;d.position.copy(V(s+o,q.y-.2,.992*sd))}}
  else box(G.inside,s,y,z,a,b,c,M(col,.45),n)}
 for(const sd of[-1,1]){const h=box(G.inside,3.95,.82,1.17*sd,1.75,.015,.16,l,'Hidden shelf');h.rotation.y=.14*sd}
 // companionway stairs over the engine bay
 const cs=M('#ffffff',.6,0,{transparent:true,opacity:.16,depthWrite:false});for(const[s,y]of[[5.98,.12],[6.18,.36],[6.4,.6]])box(G.inside,s,y,0,.2,.03,.56,f,'Stair');for(const sd of[-1,1])box(G.inside,6.68,.18,.31*sd,1.5,.9,.012,cs,'Engine bay side');box(G.inside,6.95,.62,0,.95,.012,.62,cs,'Engine bay top');
 for(const s of[1.02,2.95,6.32,9.28]){const a=section(s).map(([z,y])=>[z*.97,y+.01]),pts=[...a,...a.slice(0,-1).reverse().map(p=>[-p[0],p[1]])];const m=add(G.inside,new T.ShapeGeometry(new T.Shape(pts.map(p=>new T.Vector2(...p)))),l,'Bulkhead',0);m.rotation.y=Math.PI/2;m.position.x=X(s)}
 for(const sd of[-1,1]){box(G.inside,3.95,.2,.86*sd,1.95,.07,.58,l,'Saloon berth');box(G.inside,5.33,.3,.98*sd,.72,.75,.55,l,sd<0?'Pentry':'Starboard unit');box(G.inside,8.3,.42,.92*sd,1.8,.07,.85,l,'Aft berth')}
 box(G.inside,2.05,.3,0,1.5,.07,.9,l,'Bow berth');box(G.inside,4.13,.42,0,1.5,.5,.24,f,'Saloon table');tube(G.inside,[V(4.09,-.3,0),V(4.09,1.6,0)],.045,mSteel,'Mast support');box(G.inside,5.1,-.24,0,1.9,.03,.66,f,'Cabin sole');G.inside.visible=false}
// ---------- dimensions ----------
const DIM=[];
function dimensions(){const m=new T.LineBasicMaterial({color:0x8e5148}),L=(a,b,t,sub,tick)=>{const d=tick||new T.Vector3(0,.14,0),p=[a,b,a.clone().add(d),a.clone().sub(d),b.clone().add(d),b.clone().sub(d)];const o=new T.LineSegments(new T.BufferGeometry().setFromPoints(p),m);G.dims.add(o);DIM.push([a.clone().lerp(b,.5),t,sub])},h=new T.Vector3(.14,0,0);
 const z=-2.1;L(V(0,.0,z),V(10.313,.0,z),'10.313 m','length overall');L(V(11.2,.95,-1.616),V(11.2,.95,1.616),'3.232 m','beam');L(V(-.6,0,0),V(-.6,-1.991,0),'1.991 m','draft',h);L(V(11.4,0,0),V(11.4,15.25,0),'15.2 m','height above water',h);
 L(V(3.25,2.66,0),V(3.95,15.04,0),'12.380 m','P, mainsail luff',h);L(V(4.17,2.35,-.35),V(8.54,2.35,-.35),'4.370 m','E, mainsail foot');L(V(.16,1.95,-.35),V(4.08,1.95,-.35),'3.920 m','J');L(V(-1.37,4.1,-.35),V(4.08,4.1,-.35),'5.450 m','bowsprit tack to mast');
 G.dims.visible=false}
// ---------- sails: widths and colours from the 2026 ORC DH data file ----------
const MAIN={M2:{n:'M2 full main',a:31.55,E:4.37,P:12.38,w:[4.37,3.53,2.66,1.63,1.01,.36]}};
const JIB={J1A:{n:'J1, inactive',a:27.18,b:1,w:[3.98,3.17,2.29,1.35,.78,.18],l:12.35},J2B:{n:'J2 (B)',a:25.14,b:1,w:[3.9,3.07,2.27,1.41,.78,.18],l:11.58},J2A:{n:'J2 (A), inactive',a:24.85,b:1,w:[3.86,3.08,2.24,1.39,.77,.17],l:11.53},J3A:{n:'J3',a:20.27,b:1,w:[3.62,2.79,1.93,1.05,.56,.1],l:10.69},STO:{n:'Storm jib',a:7.98,r:.55,up:.5,c:'#e8692e',w:[2.38,1.75,1.12,.56,.28,.02],l:6.7}};
const FLY={C65A:{n:'Code 65',a:63.59,fly:1,w:[7.54,6.49,4.88,2.61,1.34,.08],l:14.52},JTA:{n:'Jib top, flying',a:25.48,fly:1,r:.8,w:[4.37,3.23,2.16,1.1,.57,.06],l:11.71},A2B:{n:'A2',a:104.38,sp:1,u:15.85,e:13.38,f:8.05,h:8.7,c:'#22242a'},A15A:{n:'A1.5 VMG',a:103.49,sp:1,u:16.14,e:12.85,f:8.68,h:8.54,c:'#22242a'},A3A:{n:'A3, to masthead',a:73.95,sp:1,u:14.85,e:12.89,f:7.91,h:6.02,c:'#f0f0f2',tight:1},A5A:{n:'A5 runner',a:81.79,sp:1,u:14.65,e:11.97,f:8.03,h:7.21,c:'#f0f0f2'},SSSA:{n:'Spinnaker staysail',a:18.37,ss:1,w:[3.22,2.41,1.63,.85,.45,.06],l:11.27}};
// a reef takes cloth off the bottom of the luff: the sail above it keeps its measured widths
const W=w=>curve([[0,w[0]],[.25,w[1]],[.5,w[2]],[.75,w[3]],[.875,w[4]],[1,w[5]]]);
const HS=[0,.25,.5,.75,.875,1];
{const cut=(q,luff,m,n,x)=>{const f=W(q.w),t0=m/luff,I=(a)=>range(a,1,200).reduce((v,t,i)=>v+f(t)*(i%200?1:.5),0)*(1-a)/200;return{...q,n,cut:m,a:q.a*I(t0)/I(0),w:HS.map(h=>f(t0+(1-t0)*h)),...x}};
 MAIN.M2R1=cut(MAIN.M2,12.38,1,'M2, first reef',{P:11.38});MAIN.M2R2=cut(MAIN.M2,12.38,4.952,'M2, second reef',{P:7.428});
 const j2=cut(JIB.J2B,11.58,1.2,'J2 (B), reefed',{l:10.38}),j3=cut(JIB.J3A,10.69,1.2,'J3, reefed',{l:9.49}),o={...JIB};for(const k in JIB)delete JIB[k];for(const k in o){JIB[k]=o[k];if(k==='J2B')JIB.J2R=j2;if(k==='J3A')JIB.J3R=j3}
 const a3=FLY.A3A,t0=1.1/14.85,g=t=>a3.f*(1-t)*(1-2*t)+4*a3.h*t*(1-t),k=1-t0,f=g(t0),h=g(t0+k/2),p={...FLY};for(const q in FLY)delete FLY[q];for(const q in p){FLY[q]=p[q];if(q==='A3A')FLY.A3R={...a3,n:'A3, reefed, fractional',frac:1,cut:1.1,f,h,u:a3.u*k,e:a3.e*k,a:(a3.u+a3.e)/2*k*(f+4*h)/6};if(q==='A2B')FLY.A2S={...p.A2B,n:'A2 + staysail',plus:1,a:122.75}}}
const PRE={Upwind:['M2','J2B','',20,14],Reaching:['M2','','C65A',15,10],Downwind:['M2','','A2B',3,12],Heavy:['M2R1','J3A','',21,26],Storm:['M2R2','STO','',20,35],'No sails':['','','',0,14]};
let S={main:'M2',jib:'J2B',fly:''},lee=-1,mode='sail',heel=18,texS={};
const NR=26,NC=16,cam8=c=>Math.pow(c,.8)*(1-c)*1.95;
function sailMat(key,col,num){if(texS[key])return texS[key];const dark=col==='#24262c',mk=port=>tex(1024,2048,(x,w,h)=>{x.fillStyle=col;x.fillRect(0,0,w,h);x.strokeStyle=dark?'rgba(255,255,255,.05)':'rgba(0,0,0,.018)';x.lineWidth=2;for(let y=0;y<h;y+=26){x.beginPath();x.moveTo(0,y);x.lineTo(w,y+18);x.stroke()}
  if(num!=null){x.strokeStyle=dark?'rgba(210,214,226,.75)':'rgba(30,32,40,.5)';x.lineWidth=5;for(const t of[.27,.52,.76]){x.beginPath();x.moveTo(0,h*t);x.lineTo(w,h*t);x.stroke()}}
  if(key==='main'){x.strokeStyle='rgba(225,228,234,.8)';x.lineWidth=9;for(const u of[4,w-4]){x.beginPath();x.moveTo(u,0);x.lineTo(u,h);x.stroke()}}
  });
 const m=(side,port)=>M('#fff',.75,0,{map:mk(port),side,transparent:col==='#f0f0f2',opacity:col==='#f0f0f2'?.94:1});return texS[key]=[m(T.FrontSide,true),m(T.BackSide,false)]}
// downwind sails: shape and look read from the owner's sailing photos
// ww, fw: how far the luff bows to windward and forward. rd: round luff and leech with the luff bow solved from its measured length. ck: clew height. cl, ml: how far the clew and mid leech stand to leeward of the centreline, turn: how much the section curves; foot to head
const SPIN={A15:{k:'a15',rd:1,ck:.56,ww:.7,fw:.72,cl:2.4,ml:4,lo:1.05,turn:[[0,2.1],[.4,1.6],[.8,1.8],[1,2.2]],foot:.75,col:'#3b4853',seam:'rgba(8,12,16,.6)',patch:'#14171b',corners:'htc',mark:'#c9dc4a'},
 A2:{k:'a2',rd:1,ck:.6,ww:.55,fw:.84,cl:2.2,ml:3.25,lo:1.05,turn:[[0,2.1],[.4,1.6],[.8,1.8],[1,2.2]],foot:.8,col:'#24282e',seam:'rgba(190,200,215,.16)',patch:'#0d0f12',corners:'htc'},
 A5:{k:'a5',ww:.75,fw:.55,cl:2.4,ml:3.8,lo:1.05,turn:[[0,2.35],[.35,2.05],[.75,2.05],[1,2.2]],foot:.7,col:'#d3d7dd',seam:'rgba(60,70,92,.42)',patch:'#2b46a0',corners:'t'},
 A3:{k:'a3',ww:.5,fw:.6,cl:2.2,ml:3,lo:1.2,turn:[[0,1.55],[.4,1.4],[.8,1.3],[1,1.4]],foot:.3,col:'#d6dae0',seam:'rgba(60,70,92,.36)',patch:'#b9bfc9',corners:'htc'}};
for(const k in SPIN)SPIN[k].edge=M(k==='A15'||k==='A2'?'#101215':'#d9dce2',.7);
function spinMat(P){if(texS[P.k])return texS[P.k];const map=tex(1024,2048,(x,w,h)=>{x.fillStyle=P.col;x.fillRect(0,0,w,h);x.strokeStyle=P.seam;x.lineCap='round';
  // cloth panels: tapered gores from each corner, joined by cross seams that sag with the sail
  const line=(p,l)=>{x.lineWidth=l;x.beginPath();p.forEach(([u,v],i)=>x[i?'lineTo':'moveTo'](u*w,(1-v)*h));x.stroke()},sag=(v,d)=>range(0,1,20).map(u=>[u,v-d*Math.sin(Math.PI*u)]);
  for(const v of[.2,.36,.52,.66,.8])line(sag(v,.018),3.5);
  for(let i=1;i<9;i++){const u=i/9;line([[.5+(u-.5)*.5,1],[u,.8],[u,.66]],2)}
  for(let i=1;i<8;i++)line([[i/8,.66],[i/8,.36]],1.6);
  for(let i=1;i<8;i++){const u=i/8;line(u<.5?[[u,.36],[u*.8,.2],[0,0]]:[[u,.36],[1-(1-u)*.8,.2],[1,0]],2);const a=i/8*Math.PI/2;line([[0,0],[.5*Math.cos(a),.2*Math.sin(a)]],1.4);line([[1,0],[1-.5*Math.cos(a),.2*Math.sin(a)]],1.4)}
  const fan=(u,v,R,H,c)=>{x.fillStyle=c;x.beginPath();x.ellipse(u*w,(1-v)*h,R*w,H*h,0,0,7);x.fill()};
  if(P.corners.includes('h')){x.fillStyle=P.patch;x.fillRect(0,0,w,h*.055);x.beginPath();x.ellipse(w/2,h*.055,w*.5,h*.022,0,0,7);x.fill()}
  if(P.corners==='t')fan(0,0,.075,.028,P.patch);else{fan(0,0,.2,.075,P.patch);fan(1,0,.14,.055,P.patch)}
  if(P.mark){x.strokeStyle=P.mark;for(const v of[.4,.58])line([[.0,v],[.13,v-.004]],9)}
  x.strokeStyle=P.seam;line([[.003,0],[.003,1]],7);line([[.997,0],[.997,1]],7)});
 return texS[P.k]=M('#fff',.62,0,{map,side:T.DoubleSide})}
function putSail(rows,key,col,num,name){const g=grid(rows,(v,t,c)=>[c,t]);for(const m of sailMat(key,col,num)){const o=add(G.sails,g,m,name);o.receiveShadow=false}}
function lineSail(q,tack,dir,a0,tw,camb,key,name){ // sail on a stay: tack point, luff direction, sheeting angle
 const wf=W(q.w),phi=Math.atan2(-dir.x,dir.y),n=new T.Vector3(-Math.cos(phi),-Math.sin(phi),0),a=q.w[0]*Math.tan(phi)+(q.r||.1),rows=[];
 for(let i=0;i<=NR;i++){const t=i/NR,w=wf(t),al=rad(a0+tw*t),nn=n.clone().multiplyScalar(Math.cos(al)).add(new T.Vector3(0,0,lee*Math.sin(al))),no=new T.Vector3().crossVectors(dir,nn).normalize();if(no.z*lee<0)no.negate();
  const L=tack.clone().addScaledVector(dir,q.l*t),E=tack.clone().addScaledVector(dir,a+(q.l-a)*t).addScaledVector(nn,w),r=[];for(let j=0;j<=NC;j++){const c=j/NC;r.push(L.clone().lerp(E,c).addScaledVector(no,w*camb*cam8(c)))}rows.push(r)}
 putSail(rows,key,q.c||'#24262c',q.b?'':null,name);if(q.cut)add(G.sails,new T.TubeGeometry(new T.CatmullRomCurve3([.01,.35,.7,.97].map(t=>{const v=rows[0][0].clone().lerp(rows[0][NC],t);v.y+=.02;return v})),30,.045,10),M('#24262c',.8),'Reefed cloth');return rows[0][NC]}
function setSails(){while(G.sails.children.length){const o=G.sails.children[0];o.geometry.dispose();G.sails.remove(o)}
 const f=FLY[S.fly],j=JIB[S.jib],spin=f&&f.sp,boom=!S.main?0:spin?(f.tight?32:50):f&&f.fly?16:3,ba=rad(boom);
 // boom and mainsheet
 const by=2.66,g0=V(ms(by)+.1,by-.09,0),dir=new T.Vector3(-Math.cos(ba),0,lee*Math.sin(ba)),end=g0.clone().addScaledVector(dir,4.62),bm=add(G.sails,new T.CylinderGeometry(.065,.075,4.62,16),M('#1a1b1f',.3,.1),'Boom');bm.position.copy(g0).lerp(end,.5);bm.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),dir);
 const sh=(a,b,r=.007,m=mRope)=>tube(G.sails,[a,b],r,m,'Sheet');sh(g0.clone().addScaledVector(dir,4.35),V(9.45,.74,boom>10?lee*.7:0),.014);
 if(S.main){const q=MAIN[S.main],wf=W(q.w),rows=[];for(let i=0;i<=NR+8;i++){const t=i/(NR+8),y=by+q.P*t,w=wf(t),al=ba+rad((spin?16:9)*t),d=new T.Vector3(-Math.cos(al),0,lee*Math.sin(al)),no=new T.Vector3(Math.sin(al),0,lee*Math.cos(al)),L=V(ms(y)+.09,y,0),r=[];for(let k=0;k<=NC;k++){const c=k/NC;r.push(L.clone().addScaledVector(d,w*c).addScaledVector(no,w*cam8(c)*(.03+.09*Math.min(1,t*4))))}rows.push(r)}putSail(rows,'main','#24262c','','Mainsail');if(q.cut){const e=rows[0][NC],o=rows[0][0],R=q.cut>2?.12:.07,m=M('#24262c',.8),n=9;add(G.sails,new T.TubeGeometry(new T.CatmullRomCurve3(range(0,1,n).map(t=>o.clone().lerp(e,t*.97+.01).add(new T.Vector3(0,.02+.012*(Math.round(t*n)%2),lee*.03)))),40,R,10),m,'Reefed cloth');sh(e,g0.clone().addScaledVector(dir,4.45),.006)}}
 const stay0=V(.1,1.22,0),stay1=V(ms(13.94)-.08,13.94,0),sd=stay1.clone().sub(stay0).normalize();
 if(j){const c=lineSail(j,stay0.clone().addScaledVector(sd,.1+(j.up||0)),sd,10,8,.12,S.jib==='STO'?'storm':'jib'+(j.b?'b':''),j.n);sh(c,V(4.5,1.28,lee*.92))}
 // bowsprit slides out for the flying sails, starboard of the stem
 const out=f&&!f.ss,tipS=out?-1.37:-.12;tube(G.sails,[V(.6,1.1,.26),V(tipS,1.1,.26)],.058,mBlack,'Bowsprit');if(out)tube(G.sails,[V(tipS+.05,1.06,.26),V(.03,.5,0)],.005,mSteel,'Bobstay');
 const head=f&&f.frac?V(ms(14.05)-.12,14.05,0):V(ms(15.1)-.12,15.1,0);
 if(f&&f.fly){const t=V(-1.33,1.32,.26),d=head.clone().sub(t).normalize(),c=lineSail({...f,r:f.r||.35},t,d,17,13,.13,'code',f.n);sh(t.clone().addScaledVector(d,f.l),head,.005,mGrey);sh(c,V(8.6,1.12,lee*1.45))}
 if(f&&(f.ss||f.plus)){const t=V(.95,1.4,0),d=V(ms(13)-.1,13,0).sub(t).normalize();sh(lineSail({...FLY.SSSA,r:.3},t,d,24,14,.13,'sss','Spinnaker staysail'),V(6,1.2,lee*1.3))}
 if(spin){const P=SPIN[f.frac||f.tight?'A3':S.fly.startsWith('A2')?'A2':S.fly==='A5A'?'A5':'A15'];let t0=V(-1.33,1.45,.26);const L0=head.distanceTo(t0);if(L0>f.u*.985)t0.lerp(head,1-f.u*.985/L0);const L=head.distanceTo(t0),k=L*Math.sqrt(Math.max(0,f.u/L-1)*.405),cy=t0.y+Math.max(.7,(f.u-f.e)*(P.ck||.42)),rows=[],N=46,n=36,turn=curve(P.turn);
  tube(G.sails,[V(-1.35,1.12,.26),t0],.006,mRope,'Tack line');
  // each level is a round-edged section with a flatter middle; its chord runs from luff to leech, so luff and leech stay clean curves
  const sect=t=>{const T0=turn(t),q=[[0,0]];let a=0,b=0;for(let c=1;c<=n;c++){const u=2*(c-.5)/n-1,h=-T0/2*(.62*u+.38*u*u*u);a+=Math.cos(h)/n;b+=Math.sin(h)/n;q.push([a,b])}return{q,a,b,r:Math.hypot(a,b)}};
  // A1.5 and A2: rounder edges that open quickly from the head and stay full into the shoulders, as in the photos. The luff bow is solved so its length is the measured one
  const arch=(c,a,b)=>t=>1-(t<c?Math.pow((c-t)/c,a):Math.pow((t-c)/(1-c),b)),rnd=arch(.5,2,2.35),lr=arch(.58,2,2.5);let kr=0;
  if(P.rd){const len=a=>{let l=0,p=t0;for(let i=1;i<=80;i++){const t=(1-Math.cos(Math.PI*i/80))/2,q=t0.clone().lerp(head,t).add(new T.Vector3(P.fw,0,-lee*P.ww).multiplyScalar(a*rnd(t)));l+=q.distanceTo(p);p=q}return l};let lo=0,hi=4;for(let i=0;i<30;i++){kr=(lo+hi)/2;len(kr)<f.u?lo=kr:hi=kr}}
  const luff=t=>P.rd?t0.clone().lerp(head,t).add(new T.Vector3(P.fw,0,-lee*P.ww).multiplyScalar(kr*rnd(t))):t0.clone().lerp(head,t).add(new T.Vector3(P.fw,0,-lee*P.ww).multiplyScalar(k*Math.pow(Math.sin(Math.PI*Math.pow(t,1.08)),.92)));
  // leech: one flat bow from clew to head, so it can never snake from any side. Measured foot and half width fix its two ends of freedom
  const fc=f.f*sect(0).r,cz=lee*P.cl,clew=V(0,cy,cz);clew.x=t0.x-Math.sqrt(fc*fc-(cz-t0.z)**2);
  const mid=luff(.5),hc=f.h*sect(.5).r,mz=lee*P.ml,mx=mid.x-Math.sqrt(Math.max(1,hc*hc-(mz-mid.z)**2)),bow=new T.Vector3(mx-(clew.x+head.x)/2,0,mz-(clew.z+head.z)/2);
  const lch=t=>clew.clone().lerp(head,t).addScaledVector(bow,P.rd?lr(t)/lr(.5):3*t*(1-t)*((1-t)*P.lo+t*(8/3-P.lo)));
  for(let i=0;i<=N;i++){const t=P.rd?(1-Math.cos(Math.PI*i/N))/2*.75+.25*i/N:1-Math.pow(1-i/N,1.25),p=luff(t),e=lch(t),c0=sect(t),dx=p.x-e.x,dz=lee*(e.z-p.z),D=Math.hypot(dx,dz),g=D/c0.r,m=Math.atan2(dz,dx)-Math.atan2(c0.b,c0.a),cs=Math.cos(m)*g,sn=Math.sin(m)*g;
   rows.push(c0.q.map(([a,b],c)=>{const q=c/n;return new T.Vector3(p.x-(a*cs-b*sn),p.y+(e.y-p.y)*q+Math.sin(Math.PI*q)*(t<.3?-P.foot*Math.pow(1-t/.3,2):.22*Math.sin(Math.PI*(t-.3)/.7)),p.z+lee*(a*sn+b*cs))}))}
  const g=grid(rows,(v,t,c)=>[c,t]);const o=add(G.sails,g,spinMat(P),f.n);o.receiveShadow=false;
  tube(G.sails,rows.map(q=>q[0].clone()),.012,P.edge,'Luff tape');tube(G.sails,rows.map(q=>q[n].clone()),.01,P.edge,'Leech tape');
  sh(rows[0][n],V(9.6,1.05,lee*1.45),.006);sh(rows[0][n],V(-1.4,1.15,.26),.004)}
 const v=boat.getObjectByName('vang');if(v){v.rotation.y=0}
 const L=[MAIN[S.main],j,f].filter(Boolean);$('area').textContent=L.reduce((a,b)=>a+b.a,0).toFixed(1);$('sailinfo').innerHTML=L.map(q=>`<dt>${q.n}</dt><dd>${q.a.toFixed(2)} m²</dd>`).join('')||'<dt>No sails set</dt><dd>0 m²</dd>';
 for(const[k,b]of Object.entries(PRE))$('pre-'+k.replace(' ','')).setAttribute('aria-pressed',b[0]===S.main&&b[1]===S.jib&&b[2]===S.fly);for(const k of['main','jib','fly'])$('s-'+k).value=S[k]}
// ---------- wind, ideal angle and heel, centre of gravity ----------
// Crossover chart: "Tenet sail crossover chart 2025 (with A3) v1.0". One letter per 5° of true wind angle, 35° to 170°.
// 1 2 3 jibs, r reefed J3, T jib top, C Code 65, A A3, a reefed A3, V A1.5, 6 A2, S A2 with staysail, 5 A5
const XO={2:'111111111CCCCAAAVVVVVVVVVVVV', 4:'11111111CCCCCAAVVVVVVVVVVVVV', 5:'11111111CCCCCAAVVVVVVVVVVVVV', 6:'1111111CCCCCCAAVVVVVVVVVVVVV', 7:'1111111CCCCCCAAVVVVVVVVVVVVV', 8:'111111CCCCCCCAAAVVVVVVVVVVVV', 9:'111111CCCCCCCAAAVVVVVVV66VVV', 10:'111111CCCCCCCAAAVVVVVVV66666', 11:'111111CCCCCCCAAAVVVVVVV66666', 12:'111111TTTCCCCCAAA6SSSS666666', 13:'222222TTTTCCCCAAA6SSSS666666', 14:'2222222TTTTCCCAAA6SSSS666666', 15:'2222222TTTTTCCCAA66SSS666666', 16:'22222222TTTTTCCCAA6SSS666666', 17:'22222222TTTTTCCCAA6SSS666666', 18:'22222222TTTTTTCCCAA6SS666666', 19:'22222222TTTTTTCCCAA6SS666666', 20:'222222222TTTTTTCCAA6SS666666', 21:'333333322TTTTTTCCAA6SS666666', 22:'3333333333TTTTTTCCAA55566666', 23:'3333333333TTTTTTCCAA55566666', 24:'3333333333333TTTCCAAA5555666', 25:'33333333333333333CAAA5555666', 26:'33333333333333333CCAA5555666', 27:'rr333333333333333CCaa5555555', 28:'rrrr33333333333333Caa5555555', 29:'rrrrrrr333333333333aa5555555', 30:'rrrrrrrrrr3333333333aa555555', 35:'rrrrrrrrrrrrr3333333aa555555'},XR=Object.keys(XO).map(Number);
const CODE={J1A:'1',J2B:'2',J2A:'2',J3A:'3',J3R:'r',C65A:'C',JTA:'T',A2B:'6',A2S:'S',A15A:'V',A3A:'A',A3R:'a',A5A:'5'},SAILOF={1:['J1A',''],2:['J2B',''],3:['J3A',''],r:['J3R',''],T:['J2B','JTA'],C:['','C65A'],A:['','A3A'],a:['','A3R'],V:['','A15A'],6:['','A2B'],S:['','A2S'],5:['','A5A']};
const mainAt=(w,a)=>w>=35&&a<=75?'M2R2':w>=(a<=75?25:a<=105?28:30)?'M2R1':'M2';
const rowOf=w=>XR.reduce((q,r)=>r<=w?r:q,2);
// true wind angles where the chart has this set of sails up at this wind speed
function cells(w,s=S){const k=s.fly?CODE[s.fly]:CODE[s.jib],o=[];if(!k||!s.main)return o;const r=XO[rowOf(w)];for(let i=0;i<28;i++){const a=35+5*i;if(r[i]===k&&mainAt(w,a)===s.main)o.push(a)}return o}
// best beat and gybe angles: 2026 ORC double-handed certificate to 24 kn, then the owner's own chart downwind
const BEAT=curve([[4,48.7],[6,46.2],[8,41.4],[10,39.8],[12,38.8],[14,38.4],[16,38.3],[20,39.5],[24,41]]),GYBE=curve([[4,139.7],[6,142.9],[8,146.9],[10,148.7],[12,152.1],[14,154.3],[16,153.2],[20,144],[24,143.6],[26,150],[28,155],[30,160]]);
function ideal(w,s=S){const c=cells(w,s);if(!c.length)return null;const dn='V6S5'.includes(CODE[s.fly])&&s.fly,up=!s.fly&&c[0]<=40,runs=[];for(const a of c){const l=runs[runs.length-1];l&&a===l[1]+5?l[1]=a:runs.push([a,a])}const g=dn?GYBE(w):0,off=u=>dn?Math.max(u[0]-g,g-u[1],0):up?u[0]:u[0]-u[1],[lo,hi]=runs.sort((u,v)=>off(u)-off(v))[0];return{lo,hi,up,dn:!!dn,twa:up?Math.min(BEAT(w),hi):dn?Math.max(lo,Math.min(hi,GYBE(w))):(lo+hi)/2}}
// heel from the ORC Speed Guide, double-handed, 2025. Rows: true wind angle, then heel at 6, 8, 10, 12, 14, 16, 20 and 24 kn
const HT=[[40,6.4,12.1,13.7,18.9,20.5,20.6,20.6,20.5],[52,10.7,14.2,19.1,19.5,22.9,23,23.1,25.1],[60,11.5,14.7,22.1,18.3,22.7,23.6,24.1,26.1],[70,11.1,19,21.2,23.9,20.5,24.5,25,25.1],[75,10.7,18.1,20,23.8,19.3,23.1,25.3,25.7],[80,10,17,18.5,24,25,21.5,25.5,26.4],[90,8.6,14.6,15.3,21.3,25.9,26.2,24,26.9],[110,7.3,13.5,14.8,20.7,21.9,19.8,27.8,29.1],[120,5,9.3,13.5,18.4,18.3,21.8,22,27.1],[135,1.3,3.4,5.4,7.6,10.1,13.1,21.2,22.1],[150,2.7,3.1,3.1,2.8,1.8,2.6,4.8,7.9],[165,2,2.1,2.3,2.5,2.8,3.1,.4,1.4]],HW=[6,8,10,12,14,16,20,24];
function heelAt(w,a){w=Math.max(6,Math.min(24,w));let j=0;while(j<6&&w>HW[j+1])j++;const f=(w-HW[j])/(HW[j+1]-HW[j]),h=HT.map(r=>[r[0],r[j+1]*(1-f)+r[j+2]*f]);let i=0;while(i<h.length-2&&a>h[i+1][0])i++;const g=Math.max(0,Math.min(1,(a-h[i][0])/(h[i+1][0]-h[i][0])));return h[i][1]*(1-g)+h[i+1][1]*g}
let dark=false,tws=14,WG=null,showW=true,showG=true;
const spans=ws=>{const o=[];for(const w of ws){const l=o[o.length-1];l&&w===l[1]+1?l[1]=w:o.push([w,w])}return o.map(([a,b])=>b===35?`${a} kn and up`:a===b?`${a}`:`${a} to ${b}`).join(', ').replace(/(\d)$/,'$1 kn')};
const KN=range(4,35,31);
// ---------- sail sets on the chart at this wind, shown as a selector over the picture ----------
const SHORT={1:'J1',2:'J2',3:'J3',r:'J3 reefed',T:'Jib top + J2',C:'Code 65',A:'A3',a:'A3 reefed',V:'A1.5',6:'A2',S:'A2 + staysail',5:'A5'},setKey=s=>s.main+'|'+s.jib+'|'+s.fly;
let course=39; // true wind angle held while the wind slider moves
function sets(w){const r=XO[rowOf(w)],o=new Map();for(let i=0;i<28;i++){const a=35+5*i,c=r[i],s={main:mainAt(w,a),jib:SAILOF[c][0],fly:SAILOF[c][1]},k=setKey(s);if(!o.has(k))o.set(k,{k,s,c,runs:[]});const q=o.get(k).runs,l=q[q.length-1];l&&l[1]===a-5?l[1]=a:q.push([a,a])}return[...o.values()]}
const gap=(o,a)=>Math.min(...o.runs.map(([u,v])=>Math.max(u-a,a-v,0)));
function wear(s){if(setKey(s)!==setKey(S)){S={...s};setSails()}}
function follow(w){wear(sets(w).sort((a,b)=>gap(a,course)-gap(b,course))[0].s);setWind(w,true)}
const hold=()=>{const q=ideal(tws);if(q)course=q.twa};
// on a phone the picture moves up so the selector does not cover the hull
function frame(){const w=stage.clientWidth,h=stage.clientHeight;if(w<600&&mode==='sail')cam.setViewOffset(w,h,0,Math.round(h*.09),w,h);else cam.clearViewOffset()}
let picked='';
function picker(){const el=$('sets');el.hidden=mode!=='sail';frame();if(el.hidden)return;const o=sets(tws),h=o.map(q=>`<button type="button" data-k="${q.k}"><b>${SHORT[q.c]}</b><small>${q.runs.map(([a,b])=>a===b?a+'°':`${a} to ${b}°`).join(', ')}${q.s.main==='M2'?'':q.s.main==='M2R1'?' · main reef 1':' · main reef 2'}</small></button>`).join('');
 if(h!==picked){el.innerHTML=picked=h}for(const b of el.children){const on=b.dataset.k===setKey(S);b.setAttribute('aria-pressed',on);if(on){if(b.offsetLeft<el.scrollLeft)el.scrollLeft=b.offsetLeft-8;else if(b.offsetLeft+b.offsetWidth>el.scrollLeft+el.clientWidth)el.scrollLeft=b.offsetLeft+b.offsetWidth-el.clientWidth+8}}}
function setWind(w,snap){tws=w;$('tws').value=w;const q=ideal(w);if(snap&&q){heel=Math.round(heelAt(w,q.twa));$('heel').value=heel}windView()}
function windView(){const q=ideal(tws),el=(id,t)=>$(id).textContent=t;el('twsv',tws+' kn');el('heelv',heel+'°');const code=S.fly?CODE[S.fly]:CODE[S.jib],hq=q&&Math.round(heelAt(tws,q.twa));
 el('tgtA',q?q.up||q.dn?`${Math.round(q.twa)}°`:q.lo===q.hi?`${q.lo}°`:`${q.lo} to ${q.hi}°`:'–');el('tgtH',q?`${hq}°`:'–');
 const all=KN.filter(w=>cells(w).length),up=KN.filter(w=>cells(w).some(a=>a<=45)),any=all.length>0;
 el('rng',any?spans(up.length?up:all):'Not on your chart');el('rngs',any&&up.length&&up.length<all.length?`Upwind. Reaching: ${spans(all)}.`:any?up.length?'Upwind and reaching.':'':code||S.jib==='J2R'||S.jib==='STO'?S.main?'This set of sails is not on the crossover chart.':'The crossover chart always has the mainsail up.':'Set a headsail or flying sail.');
 el('tgtN',q?tws<6?'Heel is the figure for 6 kn, the lowest in the ORC guide.':tws>24?`Heel is the figure for 24 kn, the highest in the ORC guide.${q.up?' So is the angle.':''}`:'':any?`Outside this set's range at ${tws} kn.`:'');
 $('hideal').disabled=!q;chart(q);picker();dials(q,hq);cog();wedge(q)}
// ---------- crossover chart: this set's cells are filled, and a tap picks the wind and the sails ----------
const XW=[2,...range(4,35,31)];
function chart(q){const cw=10,chh=6.4,x0=26,y0=4,H=XW.length*chh,yy=i=>y0+H-(i+1)*chh;let o='',k0=S.fly?CODE[S.fly]:CODE[S.jib];
 XW.forEach((w,i)=>{const r=XO[rowOf(w)];let a=0;while(a<28){let b=a;const t=r[a]===k0&&mainAt(w,35+5*a)===S.main;while(b+1<28&&(r[b+1]===k0&&mainAt(w,40+5*b)===S.main)===t)b++;if(t)o+=`<rect x="${x0+a*cw}" y="${yy(i).toFixed(1)}" width="${(b-a+1)*cw}" height="${chh+.6}" class="on"/>`;a=b+1}});
 // borders between sails
 let p='';const id=(i,a)=>i<0||i>=XW.length||a<0||a>27?null:XO[rowOf(XW[i])][a]+mainAt(XW[i],35+5*a);for(let i=0;i<XW.length;i++)for(let a=0;a<28;a++){const c=id(i,a);if(a<27&&id(i,a+1)!==c)p+=`M${x0+(a+1)*cw} ${yy(i).toFixed(1)}v${chh}`;if(i<XW.length-1&&id(i+1,a)!==c)p+=`M${x0+a*cw} ${yy(i).toFixed(1)}h${cw}`}
 const iw=XW.indexOf(tws<4?2:tws),ly=yy(iw)+chh/2;
 $('xo').innerHTML=`<svg viewBox="0 0 310 ${H+24}" role="img" aria-label="Sail crossover chart: true wind angle across, wind speed up"><rect x="${x0}" y="${y0}" width="280" height="${H}" class="bg"/>${o}<path d="${p}" class="bd"/><path d="M${x0} ${ly}h280" class="now"/>${q?`<circle cx="${x0+(Math.max(35,Math.min(172,q.twa))-32.5)/5*cw}" cy="${ly}" r="4.5" class="dot"/>`:''}${[10,20,30].map(w=>`<text x="${x0-5}" y="${yy(XW.indexOf(w))+chh/2+4}" text-anchor="end">${w}</text>`).join('')}${[40,70,100,130,160].map(a=>`<text x="${x0+(a-32.5)/5*cw}" y="${y0+H+15}" text-anchor="middle">${a}°</text>`).join('')}</svg>`}
// ---------- dials over the picture ----------
function dials(q,hq){const sd=-lee,P=(a,r)=>[60+sd*r*Math.sin(rad(a)),62-r*Math.cos(rad(a))].map(v=>v.toFixed(1)),arc=(a,b,r,R)=>{const f=b-a>180?1:0,[A,B,c,d]=[P(a,R),P(b,R),P(b,r),P(a,r)],s=sd>0?1:0;return`M${A}A${R} ${R} 0 ${f} ${s} ${B}L${c}A${r} ${r} 0 ${f} ${1-s} ${d}Z`};
 let w='<circle cx="60" cy="62" r="46" class="ring"/><path d="M60 38C68 48 70 58 69 84H51C50 58 52 48 60 38Z" class="boat"/>';if(q){const[a,b]=[Math.max(0,q.lo-2.5),Math.min(180,q.hi+2.5)];w+=`<path d="${arc(a,b,41,51)}" class="band"/>`;const t=P(q.twa,56),e=P(q.twa,30),l=P(q.twa-9,40),r=P(q.twa+9,40);w+=`<path d="M${t}L${P(q.twa,38)}" class="ar"/><path d="M${e}L${l}L${r}Z" class="tip"/>`}
 $('dw').innerHTML=w;$('dwt').textContent=q?q.up||q.dn||q.lo===q.hi?`${Math.round(q.twa)}°`:`${q.lo}–${q.hi}°`:'–';
 const Q=(a,r)=>[60+lee*r*Math.sin(rad(a)),70-r*Math.cos(rad(a))].map(v=>v.toFixed(1));let h=`<path d="M${Q(-32,50)}A50 50 0 0 ${lee>0?1:0} ${Q(32,50)}" class="arcl"/>`;for(const a of[-30,-20,-10,0,10,20,30])h+=`<path d="M${Q(a,a%30?47:45)}L${Q(a,53)}" class="tk"/>`;
 if(q){const a=Math.max(0,hq-2),b=hq+2,s=lee>0?1:0;h+=`<path d="M${Q(a,57)}A57 57 0 0 ${s} ${Q(b,57)}L${Q(b,44)}A44 44 0 0 ${1-s} ${Q(a,44)}Z" class="band"/>`}
 h+=`<g transform="rotate(${lee*heel} 60 70)"><path d="M60 70V18" class="ar"/><path d="M38 66C40 80 50 85 60 85S80 80 82 66Z" class="boat"/><path d="M58.5 85h3v14h-3z" class="boat"/></g>`;$('dh').innerHTML=h;$('dht').textContent=`${heel}°`;$('dhs').textContent=q?Math.abs(heel-hq)<=2?'on target':`ideal ${hq}°`:'heel now'}
// ---------- wind angle drawn on the water, windward side ----------
function wedge(q){if(!WG){WG=new T.Group();scene.add(WG)}while(WG.children.length){const o=WG.children[0];o.geometry.dispose();WG.remove(o)}WG.userData.lab=null;WG.visible=showW&&mode==='sail';if(!q)return labels();
 const sz=-lee,at=(a,r,y=.2)=>new T.Vector3(r*Math.cos(rad(a)),y,sz*r*Math.sin(rad(a))),mk=(tri,col,op)=>{const g=new T.BufferGeometry().setFromPoints(tri);const m=new T.Mesh(g,new T.MeshBasicMaterial({color:col,side:T.DoubleSide,transparent:true,opacity:op,depthWrite:false,fog:false}));m.renderOrder=3;WG.add(m)},sect=(a,b,r,R,col,op)=>{const n=Math.max(2,Math.ceil((b-a)/3)),t=[];for(let i=0;i<n;i++){const u=a+(b-a)*i/n,v=a+(b-a)*(i+1)/n;t.push(at(u,r),at(u,R),at(v,R),at(u,r),at(v,R),at(v,r))}mk(t,col,op)};
 const ink=dark?0xf1f1f6:0x121217;sect(0,180,8.62,8.7,ink,.4);sect(Math.max(0,q.lo-2.5),Math.min(180,q.hi+2.5),7.2,8.6,0x2fa35c,.6);
 const d=a=>at(q.twa,a,.24),n=new T.Vector3(-Math.sin(rad(q.twa)),0,sz*Math.cos(rad(q.twa))),off=(v,k)=>v.clone().addScaledVector(n,k);mk([off(d(12.6),.13),off(d(12.6),-.13),off(d(8.3),-.13),off(d(12.6),.13),off(d(8.3),-.13),off(d(8.3),.13)],ink,1);mk([off(d(8.5),.55),off(d(8.5),-.55),d(6.7)],ink,1);
 WG.userData.lab=[{w:d(12.9)},q.up||q.dn||q.lo===q.hi?`TWA ${Math.round(q.twa)}°`:`TWA ${q.lo} to ${q.hi}°`,`true wind, ${tws} kn`];labels()}
// ---------- centre of gravity: 45 mm above the waterline and 3,978 kg on the certificate; fore and aft is estimated ----------
let CG=null;const CGB=[5.7,.045,0,3978];
function cog(){if(!CG){const t=tex(128,128,(x,w)=>{const c=w/2,r=52;x.clearRect(0,0,w,w);x.beginPath();x.arc(c,c,r+7,0,7);x.fillStyle='#fff';x.fill();for(let i=0;i<4;i++){x.beginPath();x.moveTo(c,c);x.arc(c,c,r,i*Math.PI/2,(i+1)*Math.PI/2);x.fillStyle=i%2?'#fff':'#121217';x.fill()}x.beginPath();x.arc(c,c,r,0,7);x.lineWidth=7;x.strokeStyle='#121217';x.stroke()});CG=new T.Sprite(new T.SpriteMaterial({map:t,depthTest:false,depthWrite:false,transparent:true,fog:false}));CG.renderOrder=30;boat.add(CG)}
 let b=[...CGB];
 CG.position.copy(V(b[0],b[1],b[2]));CG.scale.setScalar(mode==='size'?.8:.62);CG.visible=showG&&['sail','size'].includes(mode);CG.userData.d=b;
 const rows=[['From the bow',b[0].toFixed(2)+' m'],['Above the waterline',Math.round(b[1]*1000)+' mm']].map(r=>`<dt>${r[0]}</dt><dd>${r[1]}</dd>`).join('');$('cgs').innerHTML=rows;
 $('cg').setAttribute('aria-pressed',showG)}
function windPanel(){$('tws').oninput=e=>follow(+e.target.value);$('sets').onclick=e=>{const b=e.target.closest('button');if(!b)return;wear(sets(tws).find(o=>o.k===b.dataset.k).s);setWind(tws,true);hold()};$('hideal').onclick=()=>setWind(tws,true);$('wa3').onclick=()=>{showW=!showW;$('wa3').setAttribute('aria-pressed',showW);$('dials').hidden=!showW||mode!=='sail';windView()};$('cg').onclick=()=>{showG=!showG;cog();labels()};
 $('xo').onclick=e=>{const r=e.currentTarget.querySelector('svg').getBoundingClientRect(),k=310/r.width,x=((e.clientX-r.left)*k-26)/10,i=XW.length-1-Math.floor(((e.clientY-r.top)*k-4)/6.4);if(x<0||x>=28||i<0||i>=XW.length)return;const w=Math.max(4,XW[i]),a=35+5*Math.floor(x),c=XO[rowOf(w)][Math.floor(x)];S={main:mainAt(w,a),jib:SAILOF[c][0],fly:SAILOF[c][1]};setSails();setWind(w,true);course=a}}
// ---------- water ----------
const wg=new T.PlaneGeometry(150,150,90,90);wg.rotateX(-Math.PI/2);const water=new T.Mesh(wg,new T.MeshStandardMaterial({roughness:.62,metalness:0,transparent:true,opacity:.9,flatShading:false}));water.receiveShadow=true;scene.add(water);
const still=matchMedia('(prefers-reduced-motion:reduce)').matches;
function waves(t){const p=wg.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),k=Math.min(1,Math.max(.25,(Math.hypot(x,z)-4)/9));p.setY(i,k*(.07*Math.sin(x*.7+z*.35+t)+.05*Math.sin(z*.95-x*.3+t*1.3)+.03*Math.sin(x*1.9+z*1.3-t*1.7))-.02)}p.needsUpdate=true;wg.computeVertexNormals()}
// light mode: a daylight sky, blue overhead and near white at the horizon, where the water fades into it
let dome=null,pick0=null;
function daylight(){if(!dome){const g=new T.SphereGeometry(90,48,40),p=g.attributes.position,c=[],lo=new T.Color('#e6f1fa'),hi=new T.Color('#6caee2'),q=new T.Color();for(let i=0;i<p.count;i++){const u=Math.max(0,p.getY(i)/90);q.copy(lo).lerp(hi,Math.min(1,Math.pow(u*1.7,.8)));c.push(q.r,q.g,q.b)}g.setAttribute('color',new T.Float32BufferAttribute(c,3));dome=new T.Mesh(g,new T.MeshBasicMaterial({vertexColors:true,side:T.BackSide,fog:false,depthWrite:false,depthTest:false}));dome.renderOrder=-100;dome.frustumCulled=false;dome.onBeforeRender=(r,sc,cm)=>{dome.position.copy(cm.position);dome.updateMatrixWorld();dome.modelViewMatrix.multiplyMatrices(cm.matrixWorldInverse,dome.matrixWorld)};scene.add(dome)}dome.visible=!dark}
function theme(){const t=pick0||document.documentElement.dataset.theme;dark=t==='dark'||t!=='light'&&matchMedia('(prefers-color-scheme:dark)').matches;const sky=new T.Color(dark?'#15161d':'#e6f1fa');scene.background=sky;scene.fog=new T.Fog(sky,34,74);daylight();water.material.color.set(dark?'#26303f':'#5f88a8');hemi.intensity=dark?.5:.72;sun.intensity=dark?.85:.95;const b=$('theme');if(b){b.title=dark?'Light mode':'Dark mode';b.setAttribute('aria-label',b.title);b.innerHTML=`<svg viewBox="0 0 24 24" aria-hidden="true">${dark?'<circle cx="12" cy="12" r="4.2"/><path d="M12 2.8v2.4M12 18.8v2.4M2.8 12h2.4M18.8 12h2.4M5.5 5.5l1.7 1.7M16.8 16.8l1.7 1.7M18.5 5.5l-1.7 1.7M7.2 16.8l-1.7 1.7"/>':'<path d="M20 14.2A8.3 8.3 0 0 1 9.8 4a8.3 8.3 0 1 0 10.200 10.200z"/>'}</svg>`};if(WG&&mode==='sail')wedge(ideal(tws))}
const root=document.documentElement,keep=()=>{if(pick0&&root.dataset.theme!==pick0)root.dataset.theme=pick0};try{pick0=localStorage.getItem('tenet-theme')}catch(e){}if(pick0!=='light'&&pick0!=='dark')pick0=null;keep();$('theme').onclick=()=>{pick0=dark?'light':'dark';try{localStorage.setItem('tenet-theme',pick0)}catch(e){}keep();theme()};
new MutationObserver(()=>{keep();theme()}).observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});matchMedia('(prefers-color-scheme:dark)').addEventListener('change',theme);
// ---------- camera, modes, labels ----------
// ---------- wiring: locations confirmed by the owner on 30 December 2026 ----------
const AREA={eng:['Engine bay',[4.2,3.4,4.6,-1.3,.1,0]],nav:['Nav station',[1.6,2.4,-2.6,-.3,.75,1.2]],sal:['Saloon',[3.6,3,4.4,1.3,0,.4]],port:['Port aft cabin',[-1.2,3.2,-5.2,-2.4,.5,-.7]],stb:['Starboard aft cabin',[-1.2,3.2,5.2,-3.1,.5,.8]],aft:['Cockpit and lazarette',[-9.4,3.6,-3.8,-3.9,.6,0]],mast:['Mast and bow',[21,9.5,33,.6,6.7,0]]};
const KIND={charge:['Charging','#2f9e4f'],supply:['12 V supply','#d23b32'],data:['nke and data','#2a7fd4'],ant:['VHF antenna','#8b52d6'],shore:['230 V shore','#ee8a1c']};
const HUE={p:'#d9776f',c:'#58b974',n:'#5c9fe0',r:'#a57be0',k:'#7c8296',l:'#e3b341',s:'#ee9b40'};
// name, area, s, y, z, length, height, width, hue, note
const COMP=[['Service battery','eng',6.25,-.1,.06,.34,.23,.21,'p','Lithium, 140 Ah. Feeds the switchboard through the main switch, and the heater and autopilot directly.'],
['Engine battery','eng',6.06,-.13,-.19,.155,.135,.105,'p','Lithium, 10 Ah. Feeds the starter. Charges from the alternator only when the batteries are joined.'],
['Alternator','eng',6.62,.12,.15,.16,.16,.16,'c','On the Volvo D1-20. Wired to the service battery.'],
['Bilge pump','eng',5.78,-.27,0,.13,.12,.12,'l','In front of the stairs on the centreline, below the floorboards.'],
['Switchboard and meters','nav',5.2,.92,1.27,.24,.36,.03,'p','Outboard of the chart table. The autopilot breaker is behind it.'],
['VHF, ICOM 25 W','nav',5.52,.83,1.28,.17,.07,.05,'r','On the panel aft of the switchboard.'],
['Multigraphic II','nav',5.52,.98,1.28,.13,.13,.04,'n','Above the VHF.'],
['12 V converter','nav',5.72,1.0,1.36,.09,.06,.05,'n','Behind the panel. 3 A, feeds the whole Topline bus.'],
['nke junction boxes','nav',5.86,.9,1.36,.16,.1,.04,'n','Behind the panel, on the removable board. Every Topline cable meets here.'],
['nke Wi-Fi box','nav',5.72,.88,1.36,.09,.09,.04,'n','Behind the panel. Sends nke and AIS data to the PC by USB.'],
['AIS, em-trak B951','nav',5.88,.73,1.36,.17,.09,.05,'r','Behind the panel. Data goes to the Topline bus.'],
['Antenna splitter','nav',5.68,.73,1.36,.13,.07,.05,'r','Behind the panel. Shares the masthead antenna between VHF and AIS.'],
['PC and router','nav',5.42,.42,.95,.26,.06,.24,'k','Inside the starboard chart table.'],
['Chart table screen','nav',5.03,.95,.98,.03,.26,.4,'k','17 inch, on an arm.'],
['Alarm buzzer','nav',4.965,1.02,1.2,.03,.08,.08,'l','On the partial bulkhead behind the screen.'],
['Speed sensor','sal',3.72,-.27,.1,.06,.12,.06,'n','Through the hull ahead of the keel.'],
['Keel camera','sal',3.72,-.25,.28,.06,.1,.06,'l','Next to the speed sensor.'],
['nke compass','sal',3.86,.02,.72,.05,.09,.13,'n','Under the starboard berth, forward section, on the rear bulkhead.'],
['Wind interface','sal',3.02,.05,.62,.04,.1,.13,'n','Same compartment as the compass, on the forward bulkhead.'],
['Pentry screen','sal',5.03,.95,-.98,.03,.26,.4,'k','17 inch, on an arm. Forward end of the pentry.'],
['Freshwater pump','sal',5.5,.08,-.85,.18,.11,.11,'l','Under the pentry sink, port.'],
['Main battery switch','port',6.62,.32,-.36,.09,.09,.05,'p','By the stairs. Between the service battery and the switchboard.'],
['Separate / joined switch','port',6.8,.32,-.36,.09,.09,.05,'p','Beside the main switch. Joins or separates the two batteries.'],
['Solar panel socket','port',7.75,.54,-.3,.05,.05,.04,'c','Close to the centreline, high up, almost at roof level.'],
['Solar regulator','port',7.75,.38,-.32,.12,.1,.05,'c','Victron, close to the centreline. Sits between the solar socket and the service battery.'],
['nke pad','port',8.1,.42,-.3,.12,.12,.04,'n','Close to the centreline. Wired to the Topline bus.'],
['Heater air outlet','port',9.24,.5,-.72,.03,.12,.12,'l','On the aft bulkhead.'],
['Shore charger','stb',7.62,.7,1.18,.2,.16,.08,'c','Charges both batteries.'],
['230 V box with RCD','stb',7.92,.7,1.18,.14,.16,.08,'s','Between the shore socket and the charger.'],
['EFOY 150 BT fuel cell','stb',8.45,.62,1.05,.44,.28,.2,'c','On its shelf. The 20 A fuse is beside the shore charger.'],
['Gyropilot 2','stb',9.0,.72,1.02,.2,.16,.07,'n','Power comes straight from the service battery through its own breaker.'],
['Remote receiver','stb',8.82,.72,1.02,.08,.09,.04,'n','Beside the Gyropilot. Receives the two wireless remotes.'],
['nke barometer','stb',8.82,.86,1.02,.08,.08,.04,'n','Wired to the Topline bus.'],
['Heater air intake','stb',9.24,.5,.72,.03,.12,.12,'l','On the aft bulkhead, mirroring the outlet on the port side.'],
['Multigraphics, two','aft',7.1,1.36,.6,.03,.16,.21,'n','Cockpit bulkhead, either side of the companionway.'],
['Shore power socket','aft',9.02,.84,.94,.09,.09,.05,'s','Marinco, cockpit starboard side.'],
['Cockpit speaker','aft',8.55,.84,-.93,.1,.1,.04,'r','Port side. Switched by "HP" on the panel.'],
['Heater unit','aft',9.43,.36,-.75,.13,.13,.32,'l','Eberspächer, in the lazarette, port side, mounted to the bulkhead. Fed straight from the service battery.'],
['Autopilot drive','aft',9.72,.42,.35,.08,.08,.36,'n','Below the aft cockpit floor by the rudder link bar.'],
['Rudder angle sensor','aft',9.86,.42,-.25,.07,.07,.07,'n','By the rudder link bar.'],
['nke GPS','aft',10.1,1.66,1.42,.08,.05,.08,'n','On the starboard pushpit.'],
['Multidisplays, two','mast',4.24,2.1,0,.05,.32,.18,'n','Aft face of the mast.'],
['Carbowind HR','mast',3.08,16.05,0,.1,.12,.1,'n','Masthead wind sensor.'],
['VHF antenna and tricolour','mast',5.02,15.27,0,.08,.1,.08,'r','Masthead.'],
['Starlink Mini','mast',2.62,1.27,0,.3,.03,.26,'k','Removable, under the bow hatch. Its cable runs along the starboard side above the hidden shelf.'],
['Steaming light','mast',4.09+(6.25-1.6)*.0555-.092,6.25,0,.02,.4,.03,'l','LED strip, about 40 cm, facing forward just above the lower spreaders.'],
['LED strip, starboard','sal',3.95,.86,1.19,1.7,.02,.03,'l','Above the hidden shelf, beside the Starlink cable. Fed from the switchboard.',.14],['LED strip, port','sal',3.95,.86,-1.19,1.7,.02,.03,'l','Above the hidden shelf. Its cable crosses from the switchboard under the roof.',-.14]];
COMP[42][2]=4.09+(15.2-1.6)*.0555-.26;
const WM={},WR={};let WA=null,WS=-1;
function wiring(){const top=[4.85,15.2,0],mb=[4.1,1.6,0],pb=[4.09,-.3,0],uf=[3.8,-.29,.2],bk=[3.6,0,.78],b2=[4.8,.02,.98],F=[5.9,-.28,.1],E=[6.4,-.2,.16],N0=[5.35,-.18,.55],N1=[5.35,.02,1.1],N2=[5.3,.5,1.28],SB=[5.2,.78,1.3],JB=[5.86,.86,1.38],mast=[top,[4.55,9.8,0],[4.3,5.4,0],mb,pb,uf];
 const R=[['supply',[[6.25,.02,.06],[6.4,.1,-.2],[6.62,.32,-.35]]],['supply',[[6.62,.3,-.33],[6.4,-.14,-.12],F,N0,N1,N2,SB]],['supply',[[6.1,-.08,-.19],[6.45,.12,-.3],[6.8,.32,-.35]]],
 ['supply',[SB,[5.0,.2,1.15],b2,bk,uf,pb,mb,[4.3,5.4,0],[4.55,9.8,0],top]],['supply',[uf,[3.72,-.24,.28]]],['supply',[SB,[5.0,.88,1.32],[4.75,.9,1.27],[3.95,.9,1.17],[3.15,.9,1.03],[2.93,.98,.92],[2.78,1.16,.45],[2.62,1.26,.06]]],
 ['supply',[SB,N2,N1,N0,F,E,[7.3,-.06,.45],[7.55,.3,.8],[8.7,.45,.98],[9,.68,1.0]]],['supply',[[9,.66,1],[9.3,.44,.8],[9.72,.44,.45]]],
 ['supply',[[6.3,-.02,-.02],[6.9,-.12,-.4],[7.5,.25,-.75],[9.2,.3,-.85],[9.43,.36,-.78]]],['supply',[F,[5.78,-.27,.03]]],['supply',[SB,[5.02,.85,1.35],[4.8,.86,1.31]]],['supply',[SB,[5.08,1.0,1.26],[4.98,1.3,.86],[4.92,1.56,.4],[4.9,1.62,0],[4.92,1.56,-.4],[4.96,1.3,-.86],[4.9,1.0,-1.22],[4.8,.86,-1.31]]],['supply',[[5.5,.05,-.82],[5.72,-.18,-.5],[6.1,-.24,-.2],E]],
 ['charge',[[7.62,.64,1.16],[7.5,.25,.9],[7.1,-.06,.42],[6.4,-.1,.18],[6.27,0,.1]]],['charge',[[6.4,-.1,.18],[6.2,.03,-.08],[6.08,-.06,-.19]]],['charge',[[8.3,.5,1.02],[7.8,.3,.95],[7.5,.25,.9]]],['charge',[[7.75,.54,-.3],[7.75,.42,-.32]]],['charge',[[7.75,.34,-.32],[7.4,.1,-.35],[6.9,-.08,-.35],[6.3,-.02,.02]]],['charge',[[6.62,.12,.15],[6.42,.06,.12],[6.28,.02,.08]]],
 ['shore',[[9.02,.84,.97],[8.8,1.0,1.12],[8.2,.98,1.2],[7.92,.76,1.18]]],['shore',[[7.88,.68,1.2],[7.68,.68,1.2]]],
 ['data',[[4.62,15.3,0],...mast,bk,b2,[5.0,.25,1.18],[5.35,.6,1.36],JB]],['data',[[4.22,1.98,0],[4.13,1.68,0],mb]],['data',[bk,[3.05,.06,.64]]],['data',[bk,[3.82,.03,.72]]],['data',[uf,[3.72,-.22,.1]]],
 ['data',[JB,[5.5,.45,1.3],N1,N0,F,E,[7.3,-.06,.5],[7.55,.32,.84],[8.7,.48,1.0],[8.95,.7,1.0]]],['data',[[8.7,.48,1.0],[8.82,.84,1.02]]],['data',[[8.95,.68,1],[9.3,.46,.7],[9.72,.44,.0],[9.86,.42,-.22]]],['data',[[9.1,.6,1.1],[9.6,.8,1.32],[10.08,1,1.42],[10.1,1.62,1.42]]],
 ['data',[E,[6.95,-.1,-.36],[7.5,.14,-.36],[7.95,.32,-.33],[8.1,.42,-.3]]],['data',[[7.07,1.36,-.6],[6.98,1.53,-.55],[6.9,1.62,-.25],[6.88,1.63,.25],[6.85,1.52,.62],[6.65,1.24,.93],[6.35,1.03,1.24],[6.05,.93,1.36],JB]],['data',[[7.07,1.36,.6],[6.95,1.5,.6],[6.85,1.52,.62]]],['data',[[8.55,.8,-.96],[8.95,.55,-1.12],[9.4,.2,-.8],[9.42,.17,0],[9.32,.17,.3],[8.95,.08,.14],[8.2,-.1,.08],[7.3,-.2,.1],E,F,N0,N1,[5.45,.45,1.3],[5.52,.8,1.31]]],
 ['ant',[[5.0,15.25,0],...mast,bk,b2,[5.0,.25,1.2],[5.3,.55,1.36],[5.68,.72,1.38]]]];
 const off={supply:[0,0],charge:[.0,-.035],data:[.035,.012],ant:[.03,.05],shore:[.02,0]};
 for(const k in KIND){WM[k]=M(KIND[k][1],.5,0,{emissive:KIND[k][1],emissiveIntensity:.3,transparent:true});WR[k]=new T.Group();G.wire.add(WR[k])}
 for(const[k,q,guess]of R){const o=off[k],pt=q.map(([s,y,z])=>{const u=y>1.55?0:1;let yy=y+o[0]*u;const w=Math.abs(z);if(yy<.4&&w<beam(s)*.94)yy=Math.max(yy,hullY(s,w)+.035);return V(s,yy,z+o[1]*u+(u?0:o[1]*.6))}),c=new T.CatmullRomCurve3(pt,false,'catmullrom',.25),L=c.getLength();
  const seg=(a,b)=>{const n=Math.max(2,Math.ceil((b-a)*L*9)),sub=new T.CatmullRomCurve3(range(a,b,n).map(u=>c.getPointAt(Math.min(1,u))));const m=new T.Mesh(new T.TubeGeometry(sub,n*2,k==='supply'?.013:.011,8),WM[k]);m.renderOrder=10;WR[k].add(m)};
  if(guess){const n=Math.max(2,Math.round(L/.13));for(let i=0;i<n;i++)seg(i/n,(i+.55)/n)}else seg(0,1)}
 COMP.forEach((c,i)=>{const[n,,s,y,z,l,h,w,u]=c,m=()=>M(HUE[u],.45,0,{emissive:HUE[u],emissiveIntensity:.12,transparent:true}),mat=m();c.m=[];for(const zz of n.startsWith('Multigraphics')?[z,-z]:[z]){const o=new T.Mesh(new T.BoxGeometry(l,h,w),mat);o.position.copy(V(s,y,zz));if(c[10])o.rotation.y=c[10];o.userData.c=i;o.renderOrder=11;G.wire.add(o);c.m.push(o)}});
 G.wire.visible=false;
 $('wk').innerHTML=Object.entries(KIND).map(([k,v])=>`<button id="wk-${k}" aria-pressed="true"><i style="background:${v[1]}"></i>${v[0]}</button>`).join('');for(const k in KIND)$('wk-'+k).onclick=e=>{WR[k].visible=!WR[k].visible;$('wk-'+k).setAttribute('aria-pressed',WR[k].visible)};
 $('wa').innerHTML=`<button id="wa-all" aria-pressed="true">Whole boat</button>`+Object.entries(AREA).map(([k,v])=>`<button id="wa-${k}" aria-pressed="false">${v[0]}</button>`).join('');$('wa-all').onclick=()=>pick(null,-1,1);for(const k in AREA)$('wa-'+k).onclick=()=>pick(k,-1,1);
 $('wl').onclick=e=>{const b=e.target.closest('button');if(b){const i=+b.dataset.c;pick(COMP[i][1],i===WS?-1:i,COMP[i][1]!==WA)}};
 // tap a part in the picture
 let dn=null;const el=ren.domElement,ray=new T.Raycaster();el.addEventListener('pointerdown',e=>dn=[e.clientX,e.clientY]);el.addEventListener('pointerup',e=>{if(mode!=='wire'||!dn||Math.hypot(e.clientX-dn[0],e.clientY-dn[1])>6)return;const b=el.getBoundingClientRect();ray.setFromCamera(new T.Vector2((e.clientX-b.left)/b.width*2-1,1-(e.clientY-b.top)/b.height*2),cam);const h=ray.intersectObjects(COMP.flatMap(c=>c.m))[0];if(h){const i=h.object.userData.c;pick(COMP[i][1],i,false)}})}
function pick(a,i,move){WA=a;WS=i;for(const k of['all',...Object.keys(AREA)])$('wa-'+k).setAttribute('aria-pressed',k===(a||'all'));
 COMP.forEach((c,j)=>{const m=c.m[0].material;m.emissiveIntensity=j===i?.75:.12;m.opacity=a&&c[1]!==a?.3:1});
 $('wl').innerHTML=Object.entries(AREA).filter(([k])=>!a||k===a).map(([k,v])=>`<h3>${v[0]}</h3>`+COMP.map((c,j)=>c[1]===k?`<button id="wc${j}" data-c="${j}" aria-pressed="${j===i}">${c[0]}<small>${c[9]}</small></button>`:'').join('')).join('');
 labels();if(move)go(a?AREA[a][1]:HOME.wire)}
// ---------- safety equipment: from the owner's safety chart, locations confirmed 30 December 2026 ----------
const NEED={mob:['Man overboard','#e8b400',[-10.2,4.3,-5.4,-3.9,.9,0]],clip:['Clip on','#e2572b',[-7.6,6.4,-6.4,-.6,.9,0]],fire:['Fire and first aid','#d23b32',[-2.6,3.3,3.6,-1.5,.75,-.35]],flood:['Water in the boat','#2a7fd4',[-6.4,8.6,8.6,-1.35,.1,.15]],leave:['Abandon ship','#ee7a1c',[-9.6,4.0,-5.0,-3.2,.7,-.3]],call:['Call and see','#8b52d6',[4.3,4.6,-4.3,.55,.45,.55]],gear:['Gear and tools','#66718c',[1.6,11.6,-7.4,-.75,.1,.0]]};
let NA=null,NS=-1;
// name, need, place, note, s, y, z, model, label height
const SAFE=()=>{const P=ITEMS[5][3],Q=ITEMS[6][3];return[
['Jonbuoy, danbuoy and horseshoe','mob','Stern rail, port corner','Glo Lite 2-in-1, inflatable, in its white case. Has a light, whistle and flag.',10.23,1.27,-1.2,'jon'],
['Baltic Lifesaver, inflatable ring','mob','Cockpit side wall, starboard','Yellow, rugby-ball shaped case. Inflates by itself in the water.',8.9,.85,.885,'baltic'],
['Rescue sling','mob','Port pushpit','For getting the person back on board.',9.88,1.36,-1.53,'sling'],
['Throwline','mob','Starboard pushpit','',10.12,1.32,1.12,'throw'],
['Rescue knife','mob','Under the tiller','',8.82,1.045,0,'knife'],
['Personal AIS and PLB beacons','mob','In the life vests','The vests hang in the port rear cabin.',6.98,1.24,-.8,'beacon'],
['Deck jackstays','clip','Both sides, along the coachroof','Permanent. Dyneema with reflective yarns.',4.7,0,0,'jack'],
['Cockpit jackstay','clip','Cockpit floor','Wichard. Two legs from one point forward, spreading aft.',8.1,.66,0,'ajack'],
['Life vests and safety lines','clip','Port rear cabin','Spinlock Vito, on the 50 cm dyneema line on the inside of the coachroof. Each vest carries its AIS or PLB beacon.',6.83,1.33,-.86,'vests'],
['Climbing harness','clip','Starboard rear cabin','On top of the ballast tank.',6.62,Q+.09,1.24,'harness'],
['Fire extinguisher, port','fire','Port side of the stairs','',6.28,.42,-.5,'ext'],
['Fire extinguisher, starboard','fire','Starboard side of the stairs','',6.28,.42,.5,'ext'],
['Fire blanket','fire','Port rear cabin','On top of the ballast tank.',6.5,P+.035,-1.22,'blanket'],
['First-aid kit','fire','Port rear cabin','On top of the ballast tank.',6.84,P+.1,-1.22,'aid'],
['Main battery switch','fire','Port rear cabin, by the stairs','Turn off to isolate the batteries.',6.62,.32,-.36,'sw'],
['Manual bilge pump','flood','Cockpit, port side, aft','No loose handle to find: it is built into the lid.',9.35,.86,-1.02,'pump'],
['Electric bilge pump','flood','In front of the stairs','Centreline, below the floorboards.',5.78,-.27,0,'epump'],
['High-flow electric pump','flood','Starboard rear cabin, next to the EFOY','A valve switches it between a 7 m hose you aim by hand and the ballast transfer pipe.',8.1,.55,1.0,'hpump'],
['Buckets and sponge','flood','Lazarette, starboard, by the stern','About 1 m to starboard of the centreline.',9.98,.42,1.0,'buckets'],
['Plug, log and depth sensors','flood','Ahead of the keel, below the floorboards','Tied beside the fittings.',3.6,hullY(3.6,.08)+.1,.08,'plug2'],
['Plug, sink','flood','Below the pentry sink','Tied beside the through-hull.',5.4,hullY(5.4,.86)+.1,-.86,'plug'],
['Plug, ballast intake','flood','Engine bay','Tied beside the through-hull.',6.55,hullY(6.55,.2)+.1,.2,'plug'],
['Plug, toilet','flood','Next to the toilet, just aft of the starboard ballast','Tied beside the through-hull.',7.42,hullY(7.42,.98)+.1,.98,'plug'],
['Plug, toilet rinse water','flood','Just aft of the shore charger','Tied beside the intake.',7.8,hullY(7.8,.8)+.1,.8,'plug'],
['EPIRB','leave','Aft of the pentry, port','ACR, mounted on the bulkhead.',6.26,.95,-.92,'epirb'],
['Liferaft','leave','Lazarette, centre','Sea Safe, 8 persons, in a valise. Aboard for category 2 races only.',9.86,.34,0,'raft'],
['Grab bag','leave','Port rear cabin','On top of the ballast tank. Holds the handheld VHF.',7.13,P+.14,-1.2,'grab'],
['Flares','call','In the tool bag','Just forward of the mast.',3.27,.1,-.05,'flares'],
['VHF','call','Nav station','ICOM 25 W, on the panel aft of the switchboard.',5.52,.83,1.28,'vhf'],
['AIS','call','Nav station','em-trak B951, behind the panel.',5.88,.73,1.36,'ais'],
['YB tracker','call','Nav station','',5.3,.7,1.18,'yb'],
['Binoculars','call','Nav station','',5.24,.6,1.02,'bino'],
['Search light','call','Nav station','',5.55,.6,1.0,'torch'],
['Anchor, port','gear','Under the port saloon berth, forward end','',3.45,.06,-.66,'anchor'],
['Sea anchor','gear','Under the port saloon berth, forward end','With the port anchor.',3.78,.06,-.72,'drogue'],
['Anchor, starboard','gear','Under the starboard saloon berth, aft end','',4.75,.06,.82,'anchor'],
['Tool bag','gear','Centreline, just forward of the mast','Flares, emergency navigation lights, backup VHF antenna, radar reflector, bolt cutters, foghorn, hand compass, day shapes and engine spares.',3.35,-.05,0,'tools'],
['Emergency tiller','gear','Lazarette floor, forward of the liferaft','Tied down, lying sideways.',9.55,.13,0,'etiller'],
['Boat hook','gear','Lazarette, next to the emergency tiller','',9.43,.12,0,'hook'],
['Storm jib','gear','Bow cabin','In its blue North Sails bag.',2.0,.44,0,'sbag'],
['Storm beds','gear','Both saloon berths','Lee cloths.',3.95,.42,0,'beds'],
['Coiled lines','gear','Starboard rear cabin','Hanging from the 50 cm dyneema line on the inside of the coachroof.',6.83,1.33,.86,'ropes']]};
let SF=[],HB=()=>0;
function safety(){SF=SAFE();const g0=G.safe;
 SF.forEach((c,i)=>{const[,need,,,s,y,z,kind]=c,g=new T.Group();g.position.copy(V(s,y,z));g.name=c[0];g0.add(g);c.m=[];const ms={},mt=(col,r=.55)=>ms[col]||(ms[col]=(c.m.push(M(col,r,0,{side:T.DoubleSide,transparent:true})),c.m[c.m.length-1])),
  put=(geo,col,x=0,yy=0,zz=0,rx=0,ry=0,rz=0)=>{const o=new T.Mesh(geo,mt(col));o.position.set(x,yy,zz);o.rotation.set(rx,ry,rz);o.userData.f=i;o.renderOrder=11;g.add(o);return o},
  B=(l,h,w,col,...a)=>put(new T.BoxGeometry(l,h,w),col,...a),Cy=(r,R,h,col,...a)=>put(new T.CylinderGeometry(r,R,h,24),col,...a),To=(R,r,col,arc,...a)=>put(new T.TorusGeometry(R,r,12,36,arc),col,...a),
  Ln=(pts,r,col)=>put(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p)),false,'catmullrom',.2),pts.length*8,r,8),col),H=Math.PI/2;
  const K={
  jon(){const sh=new T.Shape([[-.045,-.29],[.045,-.29],[.066,-.2],[.068,.18],[.05,.29],[-.05,.29],[-.068,.18],[-.066,-.2]].map(p=>new T.Vector2(...p))),hole=new T.Path([[-.03,.215],[.03,.215],[.024,.262],[-.024,.262]].map(p=>new T.Vector2(...p)));sh.holes.push(hole);
   put(new T.ExtrudeGeometry(sh,{depth:.075,bevelEnabled:true,bevelThickness:.017,bevelSize:.012,bevelSegments:4}),'#f7f7f5',.03,0,0,0,-H);B(.006,.44,.026,'#17181b',-.065,-.05,0);B(.012,.028,.034,'#d8241f',-.067,.15,0);B(.01,.045,.026,'#d8241f',-.02,-.335,0)},
  baltic(){const o=put(new T.SphereGeometry(1,28,18),'#f4d313');o.scale.set(.155,.0625,.0625);for(const x of[-.055,.055])put(new T.TorusGeometry(.0615,.008,10,30),'#17181b',x,0,0,0,H);B(.24,.07,.012,'#30343c',0,0,.062)},
  sling(){B(.31,.43,.17,'#f4f4f5');To(.11,.03,'#f0c419',4.4,0,0,-.1,0,0,-.6)},
  throw(){Cy(.055,.06,.6,'#f0c419');To(.045,.009,'#f7e27a',6.3,0,.33,0,0,H)},
  knife(){B(.13,.035,.03,'#d23b32',.05);B(.1,.026,.012,'#dfe3e8',-.06)},
  jack(){for(const sd of[-1,1]){const p=range(2.45,7.0,16).map(q=>{const w=HB(q)+.075;return[4.7-q,seatY(q,w*sd)+.022,w*sd]});Ln(p,.014,'#e2572b');for(const e of[p[0],p[p.length-1]])put(new T.SphereGeometry(.026,14,10),'#c4c8ce',...e)}},
  ajack(){const a=[.72,.025,0],y2=-.012,b=sd=>[-.86,y2,.58*sd];for(const sd of[-1,1]){Ln([a,[-.07,.006,.29*sd],b(sd)],.015,'#e2572b');put(new T.SphereGeometry(.026,14,10),'#c4c8ce',...b(sd))}put(new T.SphereGeometry(.026,14,10),'#c4c8ce',...a)},
  vests(){Ln([[-.25,.17,0],[.25,.17,0]],.007,'#8f9bb5');for(const x of[-.15,.035]){for(const w of[-1,1]){const o=put(new T.CapsuleGeometry(.04,.15,8,18),'#23252b',x+.048*w,-.03,0,0,0,.07*w);o.scale.z=.6;const k=put(new T.CapsuleGeometry(.0405,.03,6,18),'#e64a7b',x+.0525*w,-.075,0,0,0,.07*w);k.scale.set(1.01,.55,.64)}
   const n=To(.052,.026,'#23252b',Math.PI,x,.075,0);n.scale.set(1,1.25,.75);To(.082,.011,'#5b606d',6.3,x,-.15,-.0,H).scale.y=.55;B(.045,.03,.10,'#c4c8ce',x,-.15,0).scale.z=.95;To(.017,.006,'#f0d21c',6.3,x,-.115,.05);To(.017,.006,'#f0d21c',6.3,x,-.115,-.05);Ln([[x,-.15,.04],[x+.01,-.24,.0],[x,-.15,-.04]],.007,'#5b606d')}for(const x of[.15,.2])Ln([[x,.17,.01],[x-.015,-.02,.015],[x+.01,-.2,.01]],.01,'#e8b400')},
  harness(){B(.3,.06,.1,'#c9d64a',0,.05,0);for(const x of[-.09,.09])To(.075,.018,'#30343c',6.3,x,-.02,0,H*.75);To(.02,.007,'#dfe3e8',6.3,0,.05,.06)},
  ext(){Cy(.055,.055,.3,'#d8241f');put(new T.SphereGeometry(.055,20,14),'#d8241f',0,.15,0);Cy(.018,.02,.05,'#17181b',0,.215,0);B(.1,.02,.025,'#17181b',.02,.245,0);Ln([[.02,.21,0],[.075,.15,0],[.07,-.02,0]],.009,'#17181b');Cy(.056,.056,.09,'#f3f3f4',0,.02,0)},
  blanket(){B(.2,.06,.26,'#d8241f');B(.13,.064,.13,'#fff')},
  aid(){B(.27,.19,.2,'#d8241f');B(.03,.196,.11,'#fff');B(.1,.196,.032,'#fff');To(.035,.008,'#17181b',3.2,0,.095,0)},
  sw(){B(.09,.09,.05,'#d8241f');Cy(.03,.03,.03,'#f3f3f4',0,0,.035,H);B(.012,.055,.02,'#17181b',0,0,.055)},
  pump(){Cy(.075,.075,.05,'#3b6fd1',0,0,.02,H);Cy(.05,.05,.03,'#17181b',0,0,.055,H);Cy(.011,.011,.26,'#c4c8ce',.03,.13,.06,0,0,-.2)},
  epump(){Cy(.055,.06,.12,'#2a7fd4');Cy(.057,.057,.02,'#17181b',0,-.05,0);Cy(.014,.014,.07,'#17181b',.07,.0,0,0,0,H)},
  hpump(){Cy(.075,.075,.2,'#2a7fd4',0,0,0,0,0,H);Cy(.08,.08,.05,'#17181b',.1,0,0,0,0,H);B(.05,.06,.05,'#e8b400',.17,0,0);To(.13,.018,'#8fb7e8',6.3,-.02,-.06,-.17,H);To(.13,.018,'#8fb7e8',6.3,-.02,-.025,-.17,H)},
  buckets(){Cy(.13,.095,.23,'#2a7fd4');Cy(.132,.12,.05,'#1f66b0',0,.115,0);Cy(.118,.118,.004,'#123c6b',0,.142,0);Ln([[0,.13,-.13],[-.09,.02,-.0],[0,.13,.13]],.006,'#c4c8ce');B(.13,.05,.08,'#f0c419',.03,.165,0,0,.4)},
  raft(){put(new T.CapsuleGeometry(.17,.42,8,24),'#aebfe3',0,0,0,H);for(const w of[-.15,.15])To(.174,.014,'#17181b',6.3,0,0,w);Ln([[0,.17,-.15],[0,.23,0],[0,.17,.15]],.012,'#17181b')},
  grab(){Cy(.1,.1,.26,'#f39a1c');To(.075,.02,'#d97c08',6.3,0,.13,0,H);Ln([[.09,.1,0],[.15,0,0],[.09,-.1,0]],.01,'#17181b')},
  vhf(){B(.17,.08,.05,'#22242b');B(.08,.045,.006,'#9fd4c4',-.02,.008,-.027);Cy(.014,.014,.012,'#d23b32',.065,.01,-.028,H)},
  ais(){B(.17,.09,.05,'#8b52d6')},
  bino(){for(const w of[-.035,.035]){Cy(.022,.034,.13,'#22242b',0,0,w,0,0,H);Cy(.031,.031,.004,'#7fa0d8',-.067,0,w,0,0,H)}B(.05,.02,.05,'#22242b')},
  torch(){Cy(.02,.02,.17,'#22242b',.03,0,0,0,0,H);Cy(.036,.022,.05,'#22242b',-.08,0,0,0,0,H);Cy(.033,.033,.005,'#fff3b0',-.107,0,0,0,0,H)},
  anchor(){Cy(.012,.012,.42,'#2f55b0',.03,.03,0,0,0,H);for(const sd of[-1,1]){const h=new T.Shape([[0,0],[-.24,.02],[-.02,.12]].map(p=>new T.Vector2(...p)));const o=put(new T.ShapeGeometry(h),'#2f55b0',.22,-.0,.015*sd,sd>0?H:-H)}Cy(.012,.012,.3,'#2f55b0',.22,0,0,H)},
  drogue(){put(new T.ConeGeometry(.11,.28,24,1,true),'#e2402f',0,0,0,0,0,H);To(.11,.008,'#17181b',6.3,.14,0,0,0,H)},
  tools(){B(.42,.17,.22,'#2b2e36');for(const x of[-.2,.2])B(.03,.176,.226,'#f0a81c',x);Ln([[-.12,.08,0],[0,.16,0],[.12,.08,0]],.011,'#17181b');Cy(.012,.012,.3,'#2a7fd4',0,.1,.05,0,0,H)},
  beacon(){for(const x of[-.12,.04]){B(.035,.075,.025,'#f7e94a',x);Cy(.004,.004,.09,'#17181b',x+.01,.08,0)}},
  epirb(){Cy(.05,.055,.15,'#f2e530');put(new T.SphereGeometry(.05,20,12,0,7,0,1.6),'#fff',0,.075,0);Cy(.005,.005,.17,'#17181b',.025,.17,0);B(.02,.2,.13,'#f3f3f4',-.06,.0,0)},
  flares(){[['#d8241f',-.06],['#ee7a1c',0],['#d8241f',.06]].forEach(([c,x])=>{Cy(.018,.018,.2,c,x,.02,0);Cy(.019,.019,.03,'#f3f3f4',x,.11,0)})},
  plug(){Cy(.04,.015,.16,'#e0a552');Cy(.028,.032,.05,'#17181b',.09,-.06,0);Ln([[0,.05,0],[.06,.04,.02],[.09,-.03,0]],.005,'#e2572b')},plug2(){for(const w of[-.09,.09]){Cy(.04,.015,.16,'#e0a552',0,0,w);Cy(.028,.032,.05,'#17181b',.09,-.06,w);Ln([[0,.05,w],[.06,.04,w+.02],[.09,-.03,w]],.005,'#e2572b')}},
  yb(){B(.12,.05,.09,'#f0a81c');B(.07,.052,.045,'#17181b')},
  etiller(){Cy(.02,.02,1.1,'#d5dae2',0,0,0,H);Cy(.032,.032,.12,'#17181b',0,0,.55,H);for(const w of[-.3,.3])To(.03,.009,'#e2572b',6.3,0,0,w)},
  hook(){Cy(.013,.013,1.5,'#8f9bb5',0,0,0,H);To(.045,.011,'#17181b',3.6,-.03,0,-.77,0,H)},
  sbag(){const pf=[[0,-.36],[.07,-.358],[.112,-.335],[.13,-.29],[.136,-.2],[.14,-.05],[.137,.1],[.126,.2],[.098,.265],[.05,.3],[.03,.318],[.04,.34],[.068,.375],[.06,.38],[0,.33]].map(p=>new T.Vector2(...p)),q=new T.SplineCurve(pf).getPoints(90),geo=new T.LatheGeometry(q,64),P=geo.attributes.position,uv=geo.attributes.uv;
   // soft cloth: lies flat underneath, sags in the middle, with folds that run into the drawstring
   for(let k=0;k<P.count;k++){const y=P.getY(k),a=Math.atan2(P.getX(k),P.getZ(k)),R=Math.hypot(P.getX(k),P.getZ(k)),n=Math.max(0,Math.min(1,(y-.12)/.18)),f=1+n*.11*Math.sin(a*11)+.022*Math.sin(a*3+y*17)+.016*Math.sin(a*5-y*31);let u=R*Math.sin(a)*f*(.86-.05*Math.cos(y*9)),w=R*Math.cos(a)*f*1.16;u=u<-.085?-.085+(u+.085)*.15:u;P.setX(k,u);P.setZ(k,w);uv.setY(k,(y+.36)/.74)}geo.computeVertexNormals();
   const t=tex(1024,1024,(x,W,h)=>{x.fillStyle='#0d3f9c';x.fillRect(0,0,W,h);x.strokeStyle='rgba(5,20,60,.55)';x.lineWidth=5;for(const v of[.09,.8]){x.beginPath();x.moveTo(0,(1-v)*h);x.lineTo(W,(1-v)*h);x.stroke()}
    x.fillStyle='#14161b';for(const v of[.26,.66])x.fillRect(0,(1-v)*h-16,W,32);x.fillStyle='#e9ecf2';x.fillRect(0,(1-.9)*h-9,W,18);
    x.textAlign='center';x.textBaseline='middle';x.font='700 54px '+FONT;for(const[u,a]of[[.075,1],[.425,-1]]){x.save();x.translate(u*W,(1-.46)*h);x.rotate(a*Math.PI/2);x.fillStyle='#f3f4f6';x.fillRect(-172,-44,344,88);x.fillStyle='#0d3f9c';x.fillText('STORM JIB',0,3);x.restore()}});
   const m=M('#ffffff',.85,0,{map:t,side:T.DoubleSide,transparent:true});c.m.push(m);m.userData.glow='#0d3f9c';const o=new T.Mesh(geo,m);o.rotation.z=H;o.userData.f=i;o.renderOrder=11;g.add(o);
   Ln([[.167,.105,0],[.12,.165,.02],[-.07,.165,.02],[-.128,.115,0]],.009,'#17181b')},
  beds(){for(const sd of[-1,1]){B(1.5,.36,.012,'#8d96ad',0,0,.57*sd);for(const x of[-.7,.7])Ln([[x,.18,.57*sd],[x*.98,.62,.68*sd]],.007,'#66718c')}},
  ropes(){Ln([[-.25,.17,0],[.25,.17,0]],.007,'#8f9bb5');
   // each coil: long loops gathered by wraps, an eye over the line, 50 cm from the line to the bottom
   [['#2a7fd4',-.18],['#f3f3f4',-.06],['#c23b4e',.06],['#3aa86b',.18]].forEach(([c,x],q)=>{const loop=(p,r)=>put(new T.TubeGeometry(new T.CatmullRomCurve3(p.map(v=>new T.Vector3(...v)),true,'catmullrom',.5),90,r,8,true),c);
    for(let i=0;i<7;i++){const k=(i-3)/3,w=.043-.006*Math.abs(k),z=.024*k,d=-.322+.012*Math.abs(k)+.004*((i+q)%2);loop([[x+.008,.10,z*.35],[x+w*.75,.02,z*.8],[x+w,-.12,z],[x+w*.92,-.25,z],[x,d,z],[x-w*.92,-.25,z],[x-w,-.12,z],[x-w*.75,.02,z*.8],[x-.008,.10,z*.35]],.0062)}
    for(let i=0;i<6;i++){const o=To(.0235,.0063,c,6.3,x,.045+i*.0115,0,H);o.scale.y=.95}
    loop([[x+.009,.10,.0],[x+.016,.15,.004],[x,.184,.0],[x-.016,.15,-.004],[x-.009,.10,0]],.006)})}};K[kind]();
  c.lp=kind==='jack'?V(4.2,seatY(4.2,HB(4.2)+.075)+.03,-(HB(4.2)+.075)):kind==='beds'?V(3.95,.6,-.57):V(s,y+({vests:.17,ropes:.17,ext:.24,jon:.32,baltic:.09,sling:.2,throw:.3,buckets:.16,raft:.17,grab:.14,pump:.22,epirb:.26,flares:.13,sbag:.13}[kind]||.06),z)});
 // context: the tiller, which the glass deck would hide
 {const m=M('#565b68',.6);const t=new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3([V(9.95,.66,0),V(9.6,.78,0),V(9.15,1.02,0),V(8.7,1.14,0),V(8.3,1.17,0)],false,'catmullrom',.5),40,.024,10),m);G.safe.add(t)}
 G.safe.visible=false;
 $('na').innerHTML=`<button id="na-all" aria-pressed="true">Everything</button>`+Object.entries(NEED).map(([k,v])=>`<button id="na-${k}" aria-pressed="false"><i style="background:${v[1]}"></i>${v[0]}</button>`).join('');$('na-all').onclick=()=>pickS(null,-1,1);for(const k in NEED)$('na-'+k).onclick=()=>pickS(k,-1,1);
 $('nl').onclick=e=>{const b=e.target.closest('button');if(b){const i=+b.dataset.f;pickS(SF[i][1],i===NS?-1:i,SF[i][1]!==NA)}};
 let dn=null;const el=ren.domElement,ray=new T.Raycaster();el.addEventListener('pointerdown',e=>dn=[e.clientX,e.clientY]);el.addEventListener('pointerup',e=>{if(mode!=='safe'||!dn||Math.hypot(e.clientX-dn[0],e.clientY-dn[1])>6)return;const b=el.getBoundingClientRect();ray.setFromCamera(new T.Vector2((e.clientX-b.left)/b.width*2-1,1-(e.clientY-b.top)/b.height*2),cam);const h=ray.intersectObjects(G.safe.children,true).find(q=>q.object.userData.f!=null&&(!NA||SF[q.object.userData.f][1]===NA))||ray.intersectObjects(G.safe.children,true).find(q=>q.object.userData.f!=null);if(h){const i=h.object.userData.f;pickS(SF[i][1],i,false)}})}
function pickS(a,i,move){NA=a;NS=i;for(const k of['all',...Object.keys(NEED)])$('na-'+k).setAttribute('aria-pressed',k===(a||'all'));
 SF.forEach((c,j)=>c.m.forEach(m=>{const off=a&&c[1]!==a||i>=0&&j!==i;m.opacity=a&&c[1]!==a?.1:off?.45:1;m.depthWrite=m.opacity===1;m.emissive.set(m.userData.glow||m.color);m.emissiveIntensity=j===i?.45:.12}));
 $('nl').innerHTML=Object.entries(NEED).filter(([k])=>!a||k===a).map(([k,v])=>`<h3>${v[0]}</h3>`+SF.map((c,j)=>c[1]===k?`<button id="nf${j}" data-f="${j}" aria-pressed="${j===i}">${c[0]}<small>${c[2]}${c[3]?'. '+c[3]:''}</small></button>`:'').join('')).join('');
 labels();if(move)go(a?NEED[a][2]:HOME.safe)}
let seatY=()=>1;
let fly=null;const VIEW={Port:[0,6.4,-39,0,6.4,0],Bow:[39,7,-.01,0,6.4,0],Stern:[-39,7.5,-.01,0,6.4,0],Top:[-.01,34,0,-.2,0,0],Quarter:[21,9.5,-33,-.1,6.7,0],Masthead:[2.6,16.2,-2.6,.12,15.72,0],Deck:[-8.4,5.4,-7,-1.6,1.1,0]};
const HOME={sail:VIEW.Quarter,size:[11,7,-39,-.3,6.3,0],inside:[4.2,6.6,-9.4,-.9,.1,0],wire:[3.4,6.4,9.8,-1.5,.3,0],safe:[-8.2,9.4,-8.6,-1.1,.35,0]};
function go(v,now){const far=v[5]===0&&Math.hypot(v[0]-v[3],v[2])>20,a=cam.aspect,k=Math.max(far?(a<.62?1.0:1):1,mode==='inside'||mode==='wire'&&!WA||mode==='safe'&&!NA||!far?Math.max(1,1.25/a):Math.max(1,.62/a)),t=new T.Vector3(v[3],v[4],v[5]),p=new T.Vector3(v[0],v[1],v[2]).sub(t).multiplyScalar(k).add(t);if((v===VIEW.Masthead||v===VIEW.Deck)&&mode==='sail')for(const q of[t,p])q.applyAxisAngle(new T.Vector3(1,0,0),lee*rad(heel));if(now||still){cam.position.copy(p);ctl.target.copy(t);ctl.update()}else fly={a:cam.position.clone(),b:p,c:ctl.target.clone(),d:t,t:0}}
let LAB=[];
function labels(){const b=$('labels');b.replaceChildren();LAB=[];const sv=document.createElementNS('http://www.w3.org/2000/svg','svg');sv.id='lead';const ln=document.createElementNS('http://www.w3.org/2000/svg','path');sv.append(ln);b.append(sv);const put=(p,t,s,off)=>{const d=document.createElement('div');d.textContent=t;if(s){const m=document.createElement('small');m.textContent=s;d.append(m)}b.append(d);LAB.push([p,d,off||[0,0]])};
 const slim=stage.clientWidth<560;if(mode==='sail'&&!slim&&showW&&WG&&WG.userData.lab)put(...WG.userData.lab);if(CG&&CG.visible&&!slim)put({cg:1},'Centre of gravity',null,mode==='size'?[96,34]:[92,30]);if(mode==='size')DIM.filter((d,i)=>!slim||i<5).forEach((d,i)=>put(...d,i?null:[-104,26]));
 if(mode==='inside')ITEMS.forEach(([n,q,s,y,z,,h],i)=>put(V(s,y+h/2,z),slim?n.replace('Water ballast','Ballast'):n,slim?null:q,[[-60,56],[-150,-60],[-60,-150],[40,-172],[120,-84],[60,70],[150,-40]][i].map(v=>slim?v*.62:v)));
 if(mode==='wire'){if(!WA)for(const[k,v]of Object.entries(AREA)){const q=COMP.filter(c=>c[1]===k&&c[3]<3),a=i=>q.reduce((s,c)=>s+c[i],0)/q.length;put(V(a(2),a(3)+.35,a(4)*1.15),v[0],null,[0,-24])}else COMP.map((c,i)=>[c,i]).sort((a,z)=>z[0][3]-a[0][3]).forEach(([c,i])=>{if(c[1]===WA)put(V(c[2],c[3]+c[6]/2,c[4]),c[0],null,[0,-20]);if(c[1]===WA&&i===WS)b.lastChild.className='on'})}if(mode==='safe'){if(!NA)for(const[k,v]of Object.entries(NEED)){const q=SF.filter(c=>c[1]===k),t=q[{mob:0,clip:0,fire:1,flood:2,leave:1,call:1,gear:0}[k]].lp;put(t.clone(),v[0],null,[0,-34])}else SF.map((c,i)=>[c,i]).sort((a,z)=>z[0].lp.y-a[0].lp.y).forEach(([c,i])=>{if(c[1]===NA){put(c.lp,c[0],slim||NA==='gear'||NA==='flood'?null:c[2],[0,-28]);if(i===NS)b.lastChild.className='on'}})}}
function setMode(m,now){mode=m;for(const b of document.querySelectorAll('#tabs button'))b.setAttribute('aria-selected',b.dataset.t===m);for(const k of['sail','size','inside','wire','safe'])$('p-'+k).hidden=k!==m;
 const sf=m==='safe',wi=m==='wire'||sf,x=m==='inside'||wi;for(const g of[G.hull,G.deck])g.traverse(o=>{if(o.material){o.material.transparent=x;o.material.opacity=sf?(g===G.deck?.17:.07):wi?.035:x?.05:1;o.material.depthWrite=!x;o.material.needsUpdate=true;o.castShadow=!x&&o.material!==mDeck}});
 G.inside.visible=x;G.dims.visible=m==='size';G.sails.visible=!x;G.rig.visible=!x||wi&&!sf;G.wire.visible=wi&&!sf;G.safe.visible=sf;G.rig.traverse(o=>{if(o.material){o.material.transparent=wi;o.material.opacity=wi?.22:1;o.material.depthWrite=!wi;o.material.needsUpdate=true}});G.inside.traverse(o=>{if(/tank|ballast|Inspection|battery|^Engine$/i.test(o.name)&&o.material){const f=wi?(/battery/.test(o.name)?0:sf&&/ballast/.test(o.name)?.3:.13):1;o.visible=f>0;o.material.transparent=f<1;o.material.opacity=f;o.material.depthWrite=f===1;o.material.needsUpdate=true}});if(sf)pickS(NA,NS,false);else if(wi)pick(WA,WS,false);G.gear.visible=!x||sf;for(const o of G.gear.children)if(o.name==='Rescue sling'||o.name==='Throwline')o.visible=!sf;water.visible=m==='sail';$('dials').hidden=!showW||m!=='sail';windView();go(HOME[m],now)}
function init(){build();wiring();safety();windPanel();$('wait').remove();
 $('presets').innerHTML=Object.keys(PRE).map(k=>`<button id="pre-${k.replace(' ','')}" data-p="${k}">${k}</button>`).join('');
 const opt=(o,none)=>`<option value="">${none}</option>`+Object.entries(o).map(([k,q])=>`<option value="${k}">${q.n}, ${q.a.toFixed(1)} m²</option>`).join('');$('s-main').innerHTML=opt(MAIN,'Down');$('s-jib').innerHTML=opt(JIB,'None');$('s-fly').innerHTML=opt(FLY,'None');
 $('views').innerHTML=Object.keys(VIEW).map(k=>`<button id="v-${k}" data-v="${k}">${k}</button>`).join('');
 $('dims').innerHTML=[['Length overall','10.313 m'],['Maximum beam','3.232 m'],['Draft','1.991 m'],['Displacement','3,978 kg'],['Height above water','about 15.2 m'],['Mainsail P × E','12.380 × 4.370 m'],['Foretriangle I × J','12.785 × 3.920 m'],['Spinnaker hoist ISP','14.090 m'],['Bowsprit tack to mast','5.450 m'],['Freeboard forward','1.202 m'],['Freeboard aft','0.910 m'],['Righting moment','112.2 kg·m'],['Limit of positive stability','115.8°'],['Stability index','116.0']].map(r=>`<dt>${r[0]}</dt><dd>${r[1]}</dd>`).join('');
 $('items').innerHTML=ITEMS.filter(i=>!/starboard/.test(i[0])).map(i=>`<dt>${i[0].replace(', port','')}${/ballast/.test(i[0])?', 2 × 300 L':', '+i[1].split(',').slice(0,2).join(',')}</dt><dd>${i[2].toFixed(2)} m</dd>`).join('');
 $('presets').onclick=e=>{const p=PRE[e.target.dataset.p];if(p){S={main:p[0],jib:p[1],fly:p[2]};heel=p[3];$('heel').value=heel;setSails();setWind(p[4],true);hold()}};
 for(const k of['main','jib','fly'])$('s-'+k).onchange=e=>{S[k]=e.target.value;if(k==='fly'&&S.fly==='JTA'&&!S.jib)S.jib='J2B';if(k==='jib'&&S.jib==='STO')S.main='M2R2';setSails();setWind(tws,true);hold()};
 $('heel').oninput=e=>{heel=+e.target.value;windView()};$('tack').onclick=()=>{lee=-lee;setSails();windView()};$('views').onclick=e=>{const v=VIEW[e.target.dataset.v];if(v)go(v)};$('tabs').onclick=e=>{if(e.target.dataset.t)setMode(e.target.dataset.t)};
ctl.addEventListener('start',()=>fly=null);
 theme();const size=()=>{const w=stage.clientWidth,h=stage.clientHeight;ren.setSize(w,h);cam.aspect=w/h;cam.fov=32;frame();cam.updateProjectionMatrix()};const ro=new ResizeObserver(()=>{size();labels()});ro.observe(stage);size();setSails();waves(0);setMode('sail',true);setWind(tws,true);boat.rotation.x=lee*rad(heel);
 const ck=new T.Clock(),q=new T.Vector3();(function loop(){requestAnimationFrame(loop);const dt=Math.min(.05,ck.getDelta()),t=ck.elapsedTime;if(fly){fly.t=Math.min(1,fly.t+dt*1.4);const k=fly.t<.5?2*fly.t**2:1-(-2*fly.t+2)**2/2;cam.position.lerpVectors(fly.a,fly.b,k);ctl.target.lerpVectors(fly.c,fly.d,k);if(fly.t===1)fly=null}
  const want=mode==='sail'?lee*rad(heel):0;boat.rotation.x+=(want-boat.rotation.x)*(still?1:Math.min(1,dt*3.5));if(water.visible&&!still){waves(t);boat.position.y=.02*Math.sin(t*1.1);boat.rotation.z=.006*Math.sin(t*.9)}else{boat.position.y=0;boat.rotation.z=0}
  ctl.update();ren.render(scene,cam);const w=stage.clientWidth,h=stage.clientHeight;const used=[],near=mode==='wire'&&WA||mode==='safe';let path='';for(const[p,d,o]of LAB){if(p.w)q.copy(p.w);else{p.cg?q.copy(CG.position):q.copy(p);boat.localToWorld(q)}q.project(cam);d.style.visibility=q.z<1?'visible':'hidden';const dw=d.offsetWidth,dh=d.offsetHeight,px=Math.max(dw/2+4,Math.min(w-dw/2-4,(q.x+1)/2*w+o[0]));let py2=(1-q.y)/2*h+o[1];if(mode==='sail')py2=Math.min(h-86,py2);if(mode==='wire'||mode==='safe'){py2=Math.max(20,Math.min(h-20,py2));for(let n=0,hit=1;hit&&n<24;n++){hit=0;for(const u of used)if(Math.abs(u[0]-px)<(u[2]+dw)/2+3&&Math.abs(u[1]-py2)<(u[3]+dh)/2+2){py2=u[1]-(u[3]+dh)/2-3;hit=1}}used.push([px,py2,dw,dh]);if(near&&q.z<1)path+=`M${px.toFixed(1)} ${(py2+dh/2).toFixed(1)}L${((q.x+1)/2*w).toFixed(1)} ${((1-q.y)/2*h).toFixed(1)}`}d.style.transform=`translate(-50%,-50%) translate(${px.toFixed(1)}px,${py2.toFixed(1)}px)`}const lp=document.querySelector('#lead path');if(lp)lp.setAttribute('d',path);})()}
window.TENET={wind:(s,w)=>{S=s;setSails();setWind(w,true)},pick,pickS,G,boat,scene,setMode,go:v=>go(v,true)};
(document.fonts?Promise.race([Promise.all([document.fonts.load('700 40px Rubik'),document.fonts.load('500 40px Rubik')]),new Promise(r=>setTimeout(r,2500))]):Promise.resolve()).catch(()=>{}).then(init);
}
