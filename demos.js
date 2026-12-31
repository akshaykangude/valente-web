// Live demos of the working modes. The motion comes from models/demos.js.
{
const $=s=>document.querySelector(s),box=$('#demo'),K=window.VALENTE_KIT,still=matchMedia('(prefers-reduced-motion:reduce)').matches;
const MODES={
 collision:{title:'Touch it and it stops',text:'Valente records its own joint torque on a clean run, then compares every new run with it. On contact it brakes, moves back to where the contact began and holds. When the way is clear, it carries on.',
  facts:[['10 ms','between checks'],['40 ms','to brake on the path'],['6 joints','watched, with no extra sensor']],note:'Tested on the real arm in December 2026.',cam:[[2.75,1.17,.62],[.1,.5,0],33],end:7.2},
 compliance:{title:'Push it and it gives',text:'The arm behaves like a spring that you tune. Choose Stiff, Medium, Soft or Hand guiding, and set it for each joint or each tool direction. It reads the push from motor torque.',
  facts:[['4','ready settings'],['6','tool directions'],['0','force sensors needed']],note:'Shown here: soft setting, 0.3 N for every millimetre.',cam:[[-.35,1.05,3.5],[-.05,.46,0],32],end:9},
 planning:{title:'Blocked, so it goes around',text:'Import the CAD of your cell. The planner checks every link of the arm, the tool and the part against it. If something stands in the way, it works out a new path.',
  facts:[['10 ms','between live checks'],['All links','checked, not only the tool'],['CAD','of your cell as obstacles']],note:'Shown here: a path computed by the Valente planner.',cam:[[2.9,2.45,.9],[.3,.2,-.05],35],end:8.6}};
let T,D,ren,scene,cam,mats,R,hand,arrow,crate,lineA,lineB,mode='collision',t=0,last=0,playing=!still,seen=false,ready=false;
const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),ss=(a,b,x)=>{x=clamp((x-a)/(b-a));return x*x*(3-2*x)};
const LED={move:'#2f8cff',stop:'#ff3020',hold:'#ffc21a',ok:'#2fd36b'};
const setQ=a=>R.js.forEach((g,i)=>g.rotation.set(0,R.A.J[i][3]==1?a[i]:0,R.A.J[i][3]==2?a[i]:0));
const sample=(Q,s)=>{const f=clamp(s*30,0,Q.length-1),i=Math.floor(f),j=Math.min(i+1,Q.length-1);return Q[i].map((v,k)=>v+(Q[j][k]-v)*(f-i))};
const V=(...a)=>new T.Vector3(...a),W=p=>V(p[0],p[2],-p[1]);

function props(){
 const P=o=>new T.MeshPhysicalMaterial(o),H=window.VALENTE_HAND,by=b=>Uint8Array.from(atob(b),c=>c.charCodeAt(0)).buffer;
 hand=new T.Group();const part=(d,m)=>{const g=new T.BufferGeometry(),q=new Int16Array(by(d.p)),p=new Float32Array(q.length);for(let i=0;i<q.length;i++)p[i]=q[i]/32767*d.s;g.setAttribute('position',new T.BufferAttribute(p,3));
  if(d.c){const c=new Uint8Array(by(d.c)),f=new Float32Array(c.length);for(let i=0;i<c.length;i++)f[i]=(c[i]/255)**2.2;g.setAttribute('color',new T.BufferAttribute(f,3))}
  g.setIndex(new T.BufferAttribute(new Uint16Array(by(d.i)),1));g.computeVertexNormals();const o=new T.Mesh(g,m);o.castShadow=o.receiveShadow=true;hand.add(o)};
 part(H.skin,P({vertexColors:true,roughness:.52,sheen:.35,sheenColor:'#ff8a6a',sheenRoughness:.5}));part(H.nail,P({color:'#e3b3a2',roughness:.28,clearcoat:.4}));part(H.sleeve,P({color:'#22344a',roughness:.95,side:T.DoubleSide}));
 arrow=new T.Group();const am=new T.MeshStandardMaterial({color:'#ff7a0a',emissive:'#b34a00',emissiveIntensity:.6,roughness:.5});arrow.shaft=new T.Mesh(new T.CylinderGeometry(.013,.013,1,24),am);arrow.head=new T.Mesh(new T.ConeGeometry(.034,.08,32),am);arrow.shaft.rotation.z=arrow.head.rotation.z=Math.PI/2;arrow.add(arrow.shaft,arrow.head);
 const b=D.planning.box,h=b.center[2]+b.size[2]/2;crate=new T.Mesh(new T.BoxGeometry(b.size[0],h,b.size[1]),P({color:'#c9873f',roughness:.8}));crate.home=V(b.center[0],h/2,-b.center[1]);crate.castShadow=crate.receiveShadow=true;
 const tube=(p,c)=>new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(p.map(W)),120,.006,10),new T.MeshBasicMaterial({color:c,toneMapped:false}));lineA=tube(D.planning.direct,'#ff3020');lineB=tube(D.planning.detour,'#2fd36b');lineB.n=lineB.geometry.index.count;
 scene.add(hand,arrow,crate,lineA,lineB)}

const HX=.031;function putHand(k){const now=R.js.map(g=>g.rotation.clone());setQ(D.collision.q[D.collision.hand]);R.root.updateWorldMatrix(true,true);const a=R.links[3].localToWorld(V(0,.0165,.40)),rad=V(a.x,0,a.z).normalize(),mv=V(-rad.z,0,rad.x),out=1-k;
 hand.position.copy(a).addScaledVector(mv,HX+out*.55).add(V(0,-out*.22,0));hand.quaternion.setFromRotationMatrix(new T.Matrix4().makeBasis(mv.clone(),V(0,1,0),V().crossVectors(mv,V(0,1,0))));hand.visible=k>.002;R.js.forEach((g,i)=>g.rotation.copy(now[i]))}

// each returns [status word, light colour]
const DRAW={
 collision(s){const C=D.collision;setQ(sample(C.q,s));putHand(ss(1.35,C.contact+.05,s)*(1-ss(3.2,4.1,s)));graph(s,C);return s<C.contact?['Moving','move']:s<C.contact+.6?['Contact','stop']:s<C.resume?['Holding','hold']:s<6.7?['Carrying on','move']:['Done','ok']},
 compliance(s){const C=D.compliance,d=Math.max(0,C.d[Math.min(C.d.length-1,Math.round(s*30))]),push=(s>.7&&s<2.4)||(s>5.3&&s<7);setQ(sample(C.q,s));R.root.updateWorldMatrix(true,true);const p=R.links[6].getWorldPosition(V());arrow.visible=push;
  if(push){const L=.10+d/625,x=p.x+.055;arrow.head.position.set(x+.04,p.y,p.z);arrow.shaft.scale.y=L;arrow.shaft.position.set(x+.08+L/2,p.y,p.z)}
  return [push?`${d} mm at ${Math.round(d*.3)} N`:d>2?'Springing back':'In position',d>2?'hold':'ok']},
 planning(s){const C=D.planning,k=1-(1-clamp((s-1)/.7))**4;setQ(sample(C.q,s));crate.visible=s>.95;crate.position.copy(crate.home).add(V((1-k)*1.9,0,-(1-k)*.4));lineA.visible=s<3.2;lineA.material.color.set(s<1.6?'#ffffff':'#ff3020');const g=ss(2.5,3.3,s);lineB.visible=g>0;lineB.geometry.setDrawRange(0,Math.floor(lineB.n*g/60)*60);
  const end=C.q.length/30-1.3;return s<1.5?['Planned path','move']:s<2.6?['Path blocked','stop']:s<3.4?['New path found','hold']:s<end?['Going around','move']:['Target reached','ok']}};

// collision graph: learned torque band and torque now (illustration)
function graph(s,C){const N=110,w=5,f=u=>9*Math.sin(u*1.7)+5*Math.sin(u*3.1+1),X=i=>i/N*300,up=[],lo=[],tq=[];
 for(let i=0;i<=N;i++){const u=s-w*.8+w*i/N,c=f(u<C.contact?u:u<C.resume?C.contact:C.contact+u-C.resume);up.push(X(i)+' '+(62-c-13));lo.unshift(X(i)+' '+(62-c+13));if(u<=s){const e=u>C.contact&&u<C.contact+.9?Math.sin((u-C.contact)/.9*Math.PI)*36:0;tq.push(X(i).toFixed(1)+' '+(62-c-e+Math.sin(u*31)).toFixed(1))}}
 const hot=s>C.contact&&s<C.contact+.9;$('#tq').innerHTML=`<path d="M${up.join('L')}L${lo.join('L')}Z" fill="#fff" opacity=".22"/><path d="M${tq.join('L')}" fill="none" stroke="${hot?'#ff5a48':'#fff'}" stroke-width="2.5" stroke-linejoin="round"/>`}

function paint(){const [w,l]=DRAW[mode](t);mats.ring.color.set(LED[l]);const e=$('#dst');if(e.textContent!=w)e.textContent=w;e.style.setProperty('--c',LED[l]);ren.render(scene,cam);$('#dbar').style.width=t/MODES[mode].end*100+'%'}
function view(){const [p,g,f]=MODES[mode].cam,w=box.clientWidth,h=box.clientHeight,k=w/h<1.25?Math.min(1.7,1.25/(w/h)):1,G=V(...g);ren.setSize(w,h,false);cam.aspect=w/h;cam.fov=f;cam.position.copy(V(...p).sub(G).multiplyScalar(k).add(G));cam.lookAt(G);cam.updateProjectionMatrix();if(ready)paint()}
function choose(m){mode=m;t=0;const M=MODES[m];for(const b of document.querySelectorAll('[data-mode]'))b.setAttribute('aria-selected',b.dataset.mode==m);
 $('#dtx').innerHTML=`<h3>${M.title}</h3><p>${M.text}</p><ul>${M.facts.map(f=>`<li><b>${f[0]}</b>${f[1]}</li>`).join('')}</ul><p class="nt">${M.note}</p>`;$('#tqb').hidden=m!='collision';
 if(!ready)return;hand.visible=arrow.visible=crate.visible=lineA.visible=lineB.visible=false;view()}
function play(on){playing=on;$('#dpl').textContent=on?'Pause':'Play'}
function frame(n){requestAnimationFrame(frame);const dt=Math.min(.05,(n-last)/1000);last=n;if(!seen||!playing)return;t+=dt;if(t>MODES[mode].end)t=0;paint()}

async function start(){try{
 await K.lib('models/demos.js','models/hand.js');T=window.THREE;D=window.VALENTE_DEMOS;
 ren=new T.WebGLRenderer({canvas:$('#dgl'),antialias:true,alpha:true});ren.setPixelRatio(Math.min(2,devicePixelRatio));ren.toneMapping=T.ACESFilmicToneMapping;ren.toneMappingExposure=1.15;ren.shadowMap.enabled=true;ren.shadowMap.type=T.PCFSoftShadowMap;
 scene=new T.Scene();scene.environment=K.studio(ren);cam=new T.PerspectiveCamera(32,1,.05,30);mats=K.materials();R=K.build('valente-12',mats);scene.add(R.root);
 const key=new T.SpotLight('#fff8ee',44,0,.62,.7,2);key.position.set(1.2,4.4,2.4);key.target.position.set(.2,.3,0);key.castShadow=true;key.shadow.mapSize.set(2048,2048);key.shadow.camera.near=1.5;key.shadow.camera.far=8;key.shadow.bias=-.0003;key.shadow.normalBias=.002;key.shadow.radius=4;scene.add(key,key.target);
 const fl=new T.Mesh(new T.CircleGeometry(3.5,64),new T.ShadowMaterial({opacity:.5}));fl.rotation.x=-Math.PI/2;fl.receiveShadow=true;scene.add(fl);
 props();ready=true;choose(mode);if(still)t=MODES[mode].cam?2.6:0;view();new ResizeObserver(view).observe(box);new IntersectionObserver(e=>{seen=e.at(-1).isIntersecting}).observe(box);box.classList.add('on');box.dataset.ready='1';requestAnimationFrame(frame)
 }catch(e){$('#dst').textContent='The animation needs WebGL, which this browser has turned off.';console.error(e)}}

$('#dmt').onclick=e=>{const b=e.target.closest('[data-mode]');if(b){choose(b.dataset.mode);if(!still)play(true)}};
$('#dmt').onkeydown=e=>{const d={ArrowRight:1,ArrowDown:1,ArrowLeft:-1,ArrowUp:-1}[e.key];if(d){e.preventDefault();const L=[...document.querySelectorAll('[data-mode]')],n=L[(L.findIndex(b=>b.dataset.mode==mode)+d+L.length)%L.length];n.focus();n.click()}};
$('#dpl').onclick=()=>play(!playing);play(playing);choose(mode);
// for checking a single moment: valenteDemo('collision',2.6)
window.valenteDemo=(m,s)=>{play(false);choose(m);t=s;paint()};
const near=new IntersectionObserver(e=>{if(e.at(-1).isIntersecting){near.disconnect();start()}},{rootMargin:'700px'});near.observe(box);
}
