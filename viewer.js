// Live 3D view of both arms. Loads only when the visitor gets near it.
{
const $=s=>document.querySelector(s),box=$('#view'),msg=$('#vmsg'),rad=d=>d*Math.PI/180;
// Joint origins in metres (from the drawings), axis 2 = z, 1 = y; limits in degrees
const ARMS={
 'valente-5':{J:[[0,0,.14015,2],[0,0,0,1],[0,0,.43,1],[0,0,.3685,1],[0,.114,0,2],[0,0,.1135,1]],tubes:[[2,.14415,.0426,.1095,.3205],[3,.0005,.03215,.0785,.3085]],
  caps:[[1,0,0,.0732],[2,0,.2174,0],[2,0,.2174,.43],[3,0,-.0545,.3685,.0357,Math.PI],[4,0,.114,-.055,.0357,-Math.PI/2],[5,0,-.055,.1135,.0357,Math.PI]],r:.0586,dims:[[0,140.15],[140.15,570.15],[570.15,938.65],[938.65,1052.15]],total:1052.15},
 'valente-12':{J:[[0,0,.16265,2],[0,0,0,1],[0,0,.595,1],[0,0,.5715,1],[0,.1315,0,2],[0,0,.115,1]],tubes:[[2,.182,.0572,.1275,.4695],[3,.0165,.0456,.1,.511]],
  caps:[[1,0,0,.0925],[2,0,.2745,0],[2,0,.2745,.595],[3,0,-.0395,.5715,.0406,Math.PI],[4,0,.1315,-.056,.0406,-Math.PI/2],[5,0,-.056,.115,.0406,Math.PI]],r:.0735,dims:[[0,162.65],[162.65,757.65],[757.65,1329.15],[1329.15,1444.15]],total:1444.15}};
const LIM=[180,90,160,100,180,360],HOME=[-152,-30,98,22,-90,0];
let T,ren,scene,cam,ctl,mats,cur,name='valente-12',q=[...HOME],dimOn=false,dirty=true,visible=true,spin=!matchMedia('(prefers-reduced-motion:reduce)').matches,tween=null;
const built={};
// three.js and the 12 kg model are shared with the mode demos (demos.js)
let base;const lib=(...more)=>Promise.all([base??=Promise.all([script('vendor/three.min.js?v=5'),script('models/valente-12.js')]),...more.map(script)]).then(()=>T=window.THREE);
const script=src=>new Promise((ok,no)=>{const s=document.createElement('script');s.src=src;s.onload=ok;s.onerror=()=>no(new Error(src));document.head.append(s)});

function materials(){
  const P=o=>new T.MeshPhysicalMaterial({side:T.DoubleSide,...o});
  return {black:P({color:'#1a1c20',roughness:.42,metalness:.1,clearcoat:.25,clearcoatRoughness:.4}),alu:P({color:'#c9ccd0',roughness:.28,metalness:1}),cast:P({color:'#a4a8ad',roughness:.42,metalness:1}),steel:P({color:'#8a8e94',roughness:.32,metalness:1}),carbon:P({map:weave(),roughness:.35,metalness:.3,clearcoat:1,clearcoatRoughness:.08}),cap:P({color:'#08090a',roughness:.7,specularIntensity:.35}),ring:new T.MeshBasicMaterial({color:'#ff7a0a',toneMapped:false})};
}
function studio(ren){
 const s=new T.Scene();s.background=new T.Color(.05,.055,.065);
 const lamp=(x,y,z,w,h,i,c)=>{const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({color:new T.Color(c).multiplyScalar(i),side:T.DoubleSide}));m.position.set(x,y,z);m.lookAt(0,.6,0);s.add(m)};
 lamp(0,6,1,6,2,9,'#f2f5ff');lamp(-6,2.2,-1.5,1.1,6,11,'#dfe9ff');lamp(6,2.2,-1.5,1.1,6,11,'#ffd9b0');lamp(-4,2,5,2.4,4,1.6,'#fff6ea');lamp(5,1.5,4,2,4,1.2,'#e8eefc');lamp(0,2,-7,8,2,1.4,'#c3c8d4');
 const p=new T.PMREMGenerator(ren),t=p.fromScene(s,.015).texture;p.dispose();return t}
function weave(){
 const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d'),n=16,s=16;
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){const over=((x+y)%4)<2,r=over?g.createLinearGradient(0,y*s,0,(y+1)*s):g.createLinearGradient(x*s,0,(x+1)*s,0),a=over?'#34373c':'#141518',b=over?'#191b1e':'#0d0e10';r.addColorStop(0,b);r.addColorStop(.5,a);r.addColorStop(1,b);g.fillStyle=r;g.fillRect(x*s,y*s,s,s)}
 const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.colorSpace=T.SRGBColorSpace;t.anisotropy=8;return t}
function build(id,mats){
 const A=ARMS[id],M=window.VALENTE_MODELS[id],bin=Uint8Array.from(atob(M.data),c=>c.charCodeAt(0)).buffer;
 const root=new T.Group(),links=[],js=[];let par=root;root.rotation.x=-Math.PI/2;
 for(let i=0;i<7;i++){const g=new T.Group();if(i){g.position.set(...A.J[i-1].slice(0,3));js.push(g)}par.add(g);links.push(g);par=g}
 const put=(i,geo,m)=>{const o=new T.Mesh(geo,m);o.castShadow=o.receiveShadow=true;links[i].add(o);return o};
 for(const p of M.parts){
  const u=new Uint16Array(bin,p.off[0],p.nv*3),n=new Int16Array(bin,p.off[1],p.nv*3),v=new Float32Array(p.nv*3);
  for(let k=0;k<v.length;k++)v[k]=p.lo[k%3]+u[k]/65535*p.sp[k%3];
  const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(v,3));g.setAttribute('normal',new T.BufferAttribute(n,3,true));
  g.setIndex(new T.BufferAttribute(p.nv>65535?new Uint32Array(bin,p.off[2],p.ni):new Uint16Array(bin,p.off[2],p.ni),1));put(p.link,g,mats[p.mat])}
 for(const [i,y,r,a,b] of A.tubes){const g=new T.CylinderGeometry(r,r,b-a,128,1,true),uv=g.attributes.uv;for(let k=0;k<uv.count;k++)uv.setXY(k,uv.getX(k)*8,uv.getY(k)*(b-a)*8/(2*Math.PI*r));const o=put(i,g,mats.carbon);o.rotation.x=Math.PI/2;o.position.set(0,y,(a+b)/2)}
 for(const [i,x,y,z,r=A.r,rx=i==1?Math.PI/2:0] of A.caps){const small=r<A.r,h=small?.013:.007,g=new T.Group(),d=new T.Mesh(new T.CylinderGeometry(r,r,h,96),small?[mats.ring,mats.cap,mats.cap]:mats.cap),ring=new T.Mesh(new T.RingGeometry(r*.75,r*.84,96),mats.ring);d.castShadow=true;ring.rotation.x=-Math.PI/2;ring.position.y=h/2+.0002;g.add(d,ring);g.position.set(x,y,z);g.rotation.x=rx;links[i].add(g)}
 return {root,links,js,A}}
const pose=(r,a)=>r.js.forEach((g,i)=>g.rotation.set(0,r.A.J[i][3]==1?rad(a[i]):0,r.A.J[i][3]==2?rad(a[i]):0));
const at=(r,i,v=[0,0,0])=>{r.root.updateWorldMatrix(true,true);return r.links[i].localToWorld(new T.Vector3(...v))};
// lowest point of elbow, wrist and tool: keeps the arm out of the floor
const clear=(r,a)=>{pose(r,a);const ok=[[2,[0,0,r.A.J[2][2]]],[4,[0,.12,0]],[5,[0,0,0]],[6,[0,.115,0]]].every(([i,v])=>at(r,i,v).y>.05);if(!ok)pose(r,q);return ok};

const VIEWS={
 arm:r=>{const h=r.A.total/1000;return [[h*.62,h*.66,h*1.62],[-.02,h*.4,0]]},
 elbow:r=>{const p=at(r,2,[0,.18,r.A.J[2][2]]);return [[p.x+.28,p.y+.2,p.z+.72],[p.x-.03,p.y-.02,p.z]]},
 flange:r=>{const p=at(r,6,[0,.06,0]);return [[p.x-.2,p.y-.36,p.z+.34],[p.x,p.y-.01,p.z]]},
 base:r=>[[-.62,.34,-.4],[0,.11,0]]};
function go(v,ms=900){const [p,t]=VIEWS[v](cur);const k=box.clientWidth<620&&v=='arm'?1.35:1;const P=new T.Vector3(...p),G=new T.Vector3(...t);P.sub(G).multiplyScalar(k).add(G);
 if(!ms||matchMedia('(prefers-reduced-motion:reduce)').matches){cam.position.copy(P);ctl.target.copy(G);dirty=true;return}
 tween={a:cam.position.clone(),b:ctl.target.clone(),P,G,t:performance.now(),ms}}
function show(id,first){name=id;if(!built[id])built[id]=build(id,mats);if(cur)scene.remove(cur.root);cur=built[id];scene.add(cur.root);pose(cur,q);if(!clear(cur,q)){q=[...HOME];pose(cur,q);sync()}
 for(const b of document.querySelectorAll('[data-arm]'))b.setAttribute('aria-pressed',b.dataset.arm==id);setDims(dimOn);if(!dimOn)go('arm',first?0:700);dirty=true}
const sync=()=>document.querySelectorAll('#jo input').forEach((e,i)=>{e.value=q[i];e.nextElementSibling.textContent=q[i]+'°'});
function setDims(on){dimOn=on;$('#vdim').setAttribute('aria-pressed',on);$('#dims').innerHTML='';if(on){spin=false;q=[0,0,0,0,0,0];pose(cur,q);sync();const h=cur.A.total/1000;tween=null;const n=box.clientWidth<620;cam.position.set(h*(n?3.3:2.45),h*.45,n?.1:0);ctl.target.set(0,h*.45,n?.1:0)}dirty=true}
function drawDims(){const W=box.clientWidth,H=box.clientHeight,P=(y,z)=>{const v=new T.Vector3(0,z/1000,-y).project(cam);return [(v.x+1)/2*W,(1-v.y)/2*H]};
 const D=cur.A.dims,x1=-.17,x2=-.38;const seg=(a,b,y)=>{const A=P(y,a),B=P(y,b);return `<path d="M${A}L${B}M${A[0]-7} ${A[1]}h14M${B[0]-7} ${B[1]}h14"/><text x="${A[0]+(y==x2?-10:-10)}" y="${(A[1]+B[1])/2+5}" text-anchor="end">${+(b-a).toFixed(2)}</text>`};
 $('#dims').innerHTML=D.map(d=>seg(d[0],d[1],x1)).join('')+seg(0,cur.A.total,x2)}
function size(){const w=box.clientWidth,h=box.clientHeight;ren.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();dirty=true}
function frame(now){requestAnimationFrame(frame);if(!visible)return;
 if(tween){const k=Math.min(1,(now-tween.t)/tween.ms),e=1-(1-k)**3;cam.position.lerpVectors(tween.a,tween.P,e);ctl.target.lerpVectors(tween.b,tween.G,e);if(k==1)tween=null;dirty=true}
 ctl.autoRotate=spin&&!tween;if(ctl.update()||spin||dirty){ren.render(scene,cam);if(dimOn)drawDims();dirty=false}}

async function start(){
 try{
  msg.textContent='Loading the 3D models…';
  await lib('models/valente-5.js');
  const cv=$('#gl');ren=new T.WebGLRenderer({canvas:cv,antialias:true,alpha:true});ren.setPixelRatio(Math.min(2,devicePixelRatio));ren.toneMapping=T.ACESFilmicToneMapping;ren.toneMappingExposure=1.15;ren.shadowMap.enabled=true;ren.shadowMap.type=T.PCFSoftShadowMap;
  scene=new T.Scene();scene.environment=studio(ren);cam=new T.PerspectiveCamera(30,1,.02,30);
  mats=materials();
  const key=new T.SpotLight('#fff8ee',38,0,.6,.7,2);key.position.set(-1.8,4.2,2.6);key.target.position.set(0,.5,0);key.castShadow=true;key.shadow.mapSize.set(2048,2048);key.shadow.camera.near=1.5;key.shadow.camera.far=8;key.shadow.bias=-.0003;key.shadow.normalBias=.002;key.shadow.radius=4;scene.add(key,key.target);
  const fl=new T.Mesh(new T.CircleGeometry(3,64),new T.ShadowMaterial({opacity:.5}));fl.rotation.x=-Math.PI/2;fl.receiveShadow=true;scene.add(fl);
  ctl=new T.OrbitControls(cam,cv);ctl.enableDamping=true;ctl.enablePan=false;ctl.minDistance=.35;ctl.maxDistance=6;ctl.maxPolarAngle=Math.PI*.82;ctl.autoRotateSpeed=.7;ctl.enableZoom=false;cv.style.touchAction='pan-y';
  ctl.addEventListener('start',()=>{spin=false;tween=null});ctl.addEventListener('change',()=>{dirty=true});
  // the mouse wheel zooms only after the visitor has clicked the arm, so the page still scrolls
  cv.addEventListener('pointerdown',()=>{ctl.enableZoom=true});box.addEventListener('mouseleave',()=>{ctl.enableZoom=false});
  size();show(name,true);new ResizeObserver(size).observe(box);new IntersectionObserver(e=>{visible=e.at(-1).isIntersecting;dirty=true}).observe(box);
  msg.hidden=true;box.classList.add('on');requestAnimationFrame(frame);box.dataset.ready='1'
 }catch(e){msg.textContent='The 3D view needs WebGL, which this browser has turned off. The photos show the same arm.';console.error(e)}}

window.VALENTE_KIT={lib,studio,materials,build};

$('#jo').innerHTML=LIM.map((l,i)=>`<label for="j${i+1}">J${i+1}<input id="j${i+1}" type="range" min="${-l}" max="${l}" step="1" value="${HOME[i]}"><output>${HOME[i]}°</output></label>`).join('');
$('#jo').addEventListener('input',e=>{if(!cur)return;if(dimOn)setDims(false);spin=false;const i=+e.target.id[1]-1,n=[...q];n[i]=+e.target.value;if(clear(cur,n))q=n;sync();dirty=true});
$('#vreset').onclick=()=>{if(!cur)return;q=[...HOME];setDims(false);pose(cur,q);sync();go('arm')};
document.querySelectorAll('[data-arm]').forEach(b=>b.onclick=()=>{if(cur)show(b.dataset.arm);else name=b.dataset.arm});
document.querySelectorAll('[data-view]').forEach(b=>b.onclick=()=>{if(!cur)return;spin=false;if(dimOn){q=[...HOME];setDims(false);pose(cur,q);sync()}go(b.dataset.view)});
$('#vdim').onclick=()=>{if(!cur)return;const on=!dimOn;if(!on)q=[...HOME];setDims(on);if(!on){pose(cur,q);sync();go('arm')}};
const zoom=k=>{if(!cur)return;spin=false;tween=null;const d=cam.position.clone().sub(ctl.target),L=Math.min(6,Math.max(.35,d.length()*k));cam.position.copy(ctl.target).add(d.setLength(L));dirty=true};
$('#vin').onclick=()=>zoom(.8);$('#vout').onclick=()=>zoom(1.25);
const near=new IntersectionObserver(e=>{if(e.at(-1).isIntersecting){near.disconnect();start()}},{rootMargin:'700px'});near.observe(box);
}
