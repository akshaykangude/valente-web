// End effectors on the live arm: visitors swap the tool, the wrist turns to show it.
{
const $=s=>document.querySelector(s),box=$('#tl'),K=window.VALENTE_KIT,still=matchMedia('(prefers-reduced-motion:reduce)').matches;
let T,ren,scene,cam,R,m,cur,seen=false,name='gripper',t=0,last=0,fade=1;const built={};
const HOME=[-28,-30,98,22,-90,0],FL=.1145;
const V=(...a)=>new T.Vector3(...a);

function kit(g){
 const add=(geo,mat,x=0,y=0,z=0,p=g)=>{const o=new T.Mesh(geo,mat);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;p.add(o);return o};
 const cyl=(r1,r2,y0,y1,mat,x=0,z=0,p=g)=>add(new T.CylinderGeometry(r2,r1,y1-y0,72),mat,x,(y0+y1)/2,z,p);
 const box=(w,h,d,r,mat,x,y,z,p=g)=>add(new T.RoundedBoxGeometry(w,h,d,5,r),mat,x,y,z,p);
 // profile turned around the tool axis: [radius, height] pairs in mm
 const turn=(pts,mat,x=0,y=0,z=0,p=g)=>add(new T.LatheGeometry(pts.map(q=>new T.Vector2(q[0]/1000,q[1]/1000)),72),mat,x,y,z,p);
 const tube=(pts,r,mat,p=g)=>add(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(q=>V(...q.map(v=>v/1000)))),90,r/1000,24),mat,0,0,0,p);
 const plate=(r=31)=>{turn([[0,0],[r,0],[r+1,1],[r+1,11],[r,12],[0,12]],m.alu);for(let i=0;i<6;i++){const a=i*Math.PI/3;cyl(.0045,.0045,.012,.0165,m.dark,.025*Math.cos(a),.025*Math.sin(a))}};
 return {add,cyl,box,turn,tube,plate}}

const TOOLS={
 gripper(g){const k=kit(g);k.plate();k.turn([[0,12],[36,12],[38,14],[38,30],[36,32],[0,32]],m.black);k.box(.112,.066,.062,.009,m.black,0,.064,0);k.box(.060,.004,.0635,.0015,m.orange,0,.052,0);k.box(.128,.012,.034,.003,m.alu,0,.102,0);
  const f=[-1,1].map(s=>{const a=new T.Group();g.add(a);k.box(.030,.020,.040,.003,m.steel,0,.115,0,a);k.box(.012,.066,.028,.0025,m.alu,s*.006,.155,0,a);k.box(.006,.034,.026,.002,m.rubber,-s*.003,.170,0,a);return a});
  const part=k.cyl(.021,.021,.150,.232,m.steel);k.cyl(.0125,.0125,.232,.238,m.dark);
  return s=>{const o=.5-.5*Math.cos(s*1.5),c=Math.min(1,o*1.6);f[0].position.x=-(.0275+.016*(1-c));f[1].position.x=.0275+.016*(1-c)}},
 vacuum(g){const k=kit(g);k.plate();k.cyl(.020,.020,.012,.046,m.alu);k.box(.225,.024,.040,.004,m.alu,0,.058,0);k.box(.040,.024,.150,.004,m.alu,0,.058,0);k.box(.050,.030,.050,.006,m.black,0,.036,0);
  [[-.095,0],[.095,0],[0,-.060],[0,.060]].forEach(([x,z])=>{k.cyl(.007,.007,.070,.094,m.steel,x,z);k.cyl(.011,.011,.080,.088,m.dark,x,z);k.turn([[7,92],[11,94],[17,99],[12,103],[19,108],[13,112],[23,121],[25,125],[23.5,125],[10,116],[0,116]],m.orange,x,0,z);k.tube([[x*1e3,66,z*1e3+(z?0:12)],[x*820,40,z*820+14],[x*300,34,z*300+16],[0,38,20]],2.6,m.hose)});
  k.box(.300,.110,.220,.004,m.card,0,.181,0);k.box(.300,.0012,.048,.0005,m.tape,0,.1262,0);k.box(.0012,.040,.048,.0005,m.tape,.1502,.146,0);k.box(.0012,.040,.048,.0005,m.tape,-.1502,.146,0);return ()=>{}},
 spindle(g){const k=kit(g);k.plate();k.turn([[0,12],[40,12],[44,16],[44,128],[42,131],[34,134],[30,150],[0,150]],m.black);for(let i=0;i<5;i++)k.turn([[44,40+i*13],[46.5,41+i*13],[46.5,46+i*13],[44,47+i*13]],m.dark);k.turn([[44.4,112],[44.9,112.5],[44.9,117.5],[44.4,118]],m.orange);
  const r=new T.Group();g.add(r);k.turn([[0,150],[21,150],[22,152],[22,166],[15,176],[8,178],[0,178]],m.steel,0,0,0,r);for(let i=0;i<6;i++){const a=i*Math.PI/3;k.box(.0045,.012,.0045,.001,m.dark,.0215*Math.cos(a),.159,.0215*Math.sin(a),r)}k.turn([[0,178],[4.4,178],[4.4,232],[0,236]],m.steel,0,0,0,r);
  for(const o of[0,Math.PI]){const p=[];for(let i=0;i<=60;i++){const a=o+i*.32;p.push([4.1*Math.cos(a),190+i*.72,4.1*Math.sin(a)])}k.tube(p,1.5,m.alu,r)}
  k.tube([[-40,30,0],[-62,26,0],[-74,-10,0],[-66,-70,0],[-46,-120,0]],4,m.hose);return s=>{r.rotation.y=s*14}},
 grinder(g0){let k=kit(g0);k.plate();k.cyl(.024,.024,.012,.045,m.alu);const tilt=new T.Group();tilt.position.y=.066;tilt.rotation.x=-.62;g0.add(tilt);const g=new T.Group();g.position.y=-.066;tilt.add(g);k=kit(g);const a=new T.Group();a.position.y=.066;g.add(a);const body=k.turn([[0,-78],[24,-78],[29,-73],[30,20],[34,30],[34,52],[30,58],[0,58]],m.black,0,0,0,a);body.rotation.z=Math.PI/2;const band=k.turn([[30.2,-20],[31,-19],[31,-9],[30.2,-8]],m.orange,0,0,0,a);band.rotation.z=Math.PI/2;
  for(let i=0;i<4;i++){const q=k.turn([[29.6,-66+i*9],[31.4,-65+i*9],[31.4,-61+i*9],[29.6,-60+i*9]],m.dark,0,0,0,a);q.rotation.z=Math.PI/2}
  k.cyl(.017,.020,.090,.110,m.steel,-.040);const d=new T.Group();d.position.set(-.040,0,0);g.add(d);k.turn([[0,112],[14,110],[16,113],[62,117],[62.5,119],[62,121],[14,120],[0,122]],m.disc,0,0,0,d);k.cyl(.012,.012,.119,.126,m.steel,0,0,d);for(let i=0;i<18;i++){const q=i*Math.PI/9,b=k.box(.026,.0022,.0135,.0006,m.flap,.049*Math.cos(q),.1212,.049*Math.sin(q),d);b.rotation.set(.13,-q,0,'YXZ')}
  const G=new T.Mesh(new T.CylinderGeometry(.068,.068,.022,64,1,true,Math.PI*.05,Math.PI*.9),m.guard);G.position.set(-.040,.112,0);G.castShadow=true;g.add(G);const c=new T.Mesh(new T.RingGeometry(.018,.068,64,1,Math.PI*.55,Math.PI*.9),m.guard);c.rotation.x=-Math.PI/2;c.position.set(-.040,.101,0);g.add(c);return s=>{d.rotation.y=s*16}},
 welding(g){const k=kit(g);k.plate();k.box(.050,.030,.040,.004,m.alu,.004,.025,0);k.box(.018,.090,.040,.004,m.alu,.034,.060,0);k.box(.046,.034,.046,.005,m.black,.062,.074,0);const X=66;
  k.tube([[X,-16,0],[X,40,0],[X,96,0]],16,m.black);k.turn([[16.2,34],[17.6,35],[17.6,42],[16.2,43]],m.orange,X/1e3);k.turn([[16.2,94],[18,96],[18,112],[14,116],[0,116]],m.steel,X/1e3);
  k.tube([[X,112,0],[X,140,0],[X-8,166,0],[X-28,190,0],[X-44,206,0]],9.5,m.steel);const n=new T.Group();n.position.set((X-44)/1e3,.206,0);n.rotation.z=.785;g.add(n);k.turn([[0,-4],[11,-4],[13,0],[13,44],[10.5,52],[9,52],[9,30],[0,30]],m.copper,0,0,0,n);k.cyl(.003,.0024,.030,.056,m.copper,0,0,n);k.cyl(.0006,.0006,.05,.066,m.steel,0,0,n);
  k.tube([[X,-10,0],[X+4,-70,0],[X+16,-150,0],[X+14,-260,0],[X-6,-420,0],[X-20,-620,0]],11,m.hose);
  const arc=new T.Mesh(new T.SphereGeometry(.0045,24,16),new T.MeshBasicMaterial({color:'#cfe6ff',toneMapped:false}));arc.position.y=.068;n.add(arc);const L=new T.PointLight('#9fcaff',.5,.6,2);L.position.y=.075;n.add(L);return s=>{const f=.75+.25*Math.sin(s*47)*Math.sin(s*31);arc.scale.setScalar(.8+.5*f);L.intensity=.35*f}},
 probe(g){const k=kit(g);k.plate();k.turn([[0,12],[24,12],[28,18],[31,24],[31,72],[28,78],[16,84],[10,92],[0,92]],m.black);k.turn([[31.2,60],[31.9,60.6],[31.9,64.4],[31.2,65]],m.orange);for(let i=0;i<3;i++){const a=i*2.094;const w=k.cyl(.0055,.0055,.030,.0325,m.dark,.0305*Math.cos(a),.0305*Math.sin(a));w.position.y=.046;w.rotation.set(0,-a,Math.PI/2,'YXZ')}
  k.turn([[0,92],[4,92],[4,100],[1.6,103],[1.6,164],[0,164]],m.steel);const b=k.add(new T.SphereGeometry(.0042,40,28),m.ruby,0,.166,0);return ()=>{}}
};
function put(n){name=n;for(const b of document.querySelectorAll('[data-tool]'))b.setAttribute('aria-selected',b.dataset.tool==n);if(!R)return;
 if(!built[n]){const g=new T.Group();g.position.y=FL;built[n]={g,step:TOOLS[n](g)};R.links[6].add(g)}
 for(const q in built)built[q].g.visible=q==n;cur=built[n];t=still?1:0;paint()}
function paint(){const s=t,a=[...HOME];a[5]=(n=>({vacuum:18,welding:-40,grinder:200,gripper:-28}[n]??0))(name)+Math.sin(s*.45)*32;a[4]+=Math.sin(s*.3)*5;R.js.forEach((g,i)=>{const r=a[i]*Math.PI/180;g.rotation.set(0,R.A.J[i][3]==1?r:0,R.A.J[i][3]==2?r:0)});cur.step(s);ren.render(scene,cam)}
function size(){const w=box.clientWidth,h=box.clientHeight,k=Math.max(1,1.15/(w/h));ren.setSize(w,h,false);cam.aspect=w/h;const p=C.g;cam.position.set(p.x+C.d.x*k,p.y+C.d.y*k,p.z+C.d.z*k);cam.lookAt(p);cam.updateProjectionMatrix();if(cur)paint()}
let C;
function frame(n){requestAnimationFrame(frame);const dt=Math.min(.05,(n-last)/1000);last=n;if(!seen||still)return;t+=dt;paint()}
async function start(){try{
 await K.lib();T=window.THREE;const P=o=>new T.MeshPhysicalMaterial(o);
 ren=new T.WebGLRenderer({canvas:$('#tgl'),antialias:true,alpha:true});ren.setPixelRatio(Math.min(2,devicePixelRatio));ren.toneMapping=T.ACESFilmicToneMapping;ren.toneMappingExposure=1.2;ren.shadowMap.enabled=true;ren.shadowMap.type=T.PCFSoftShadowMap;
 scene=new T.Scene();scene.environment=K.studio(ren);cam=new T.PerspectiveCamera(26,1,.05,20);const mats=K.materials();
 m={...mats,dark:P({color:'#2b2e33',roughness:.5,metalness:.4}),orange:P({color:'#ff7a0a',roughness:.45}),rubber:P({color:'#111214',roughness:.95}),hose:P({color:'#1b1d20',roughness:.75}),card:P({color:'#b98a55',roughness:.9}),tape:P({color:'#d9c39a',roughness:.4}),disc:P({color:'#3a3d42',roughness:.8}),flap:P({color:'#8e4a22',roughness:1}),guard:P({color:'#c9ccd0',roughness:.35,metalness:1,side:T.DoubleSide}),copper:P({color:'#c8794a',roughness:.28,metalness:1}),ruby:P({color:'#d3123a',roughness:.05,clearcoat:1})};
 R=K.build('valente-12',mats);scene.add(R.root);
 const key=new T.SpotLight('#fff8ee',30,0,.5,.7,2);key.castShadow=true;key.shadow.mapSize.set(2048,2048);key.shadow.camera.near=.8;key.shadow.camera.far=6;key.shadow.bias=-.0003;key.shadow.normalBias=.0015;key.shadow.radius=4;
 put(name);R.root.updateWorldMatrix(true,true);const f=R.links[6].localToWorld(V(0,FL,0));C={g:f.clone().add(V(0,-.035,0)),d:V(.42,.10,1.05).multiplyScalar(1.05)};key.position.copy(f).add(V(-.9,2.2,1.6));key.target.position.copy(f);scene.add(key,key.target);
 size();new ResizeObserver(size).observe(box);new IntersectionObserver(e=>{seen=e.at(-1).isIntersecting}).observe(box);box.classList.add('on');$('#tmsg').hidden=true;box.dataset.ready='1';requestAnimationFrame(frame)
}catch(e){$('#tmsg').textContent='The 3D view needs WebGL, which this browser has turned off.';console.error(e)}}
document.querySelectorAll('[data-tool]').forEach(b=>b.onclick=()=>put(b.dataset.tool));
window.valenteTool=(n,s)=>{put(n);t=s;seen=false;paint()};
const near=new IntersectionObserver(e=>{if(e.at(-1).isIntersecting){near.disconnect();start()}},{rootMargin:'700px'});near.observe(box);
}
