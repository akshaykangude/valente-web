{
const $=s=>document.querySelector(s);

// Valente Studio screens
const shots=[
 ['Teach','Jog by joint or in a straight line, then save the point.','img/app-jog.webp'],
 ['Preview','A ghost arm plays the move before the real one does.','img/app-move.webp'],
 ['Run','Loop the program, override the speed and record every joint.','img/app-program.webp'],
 ['Protect','See the working range and set boxes the arm must keep out of.','img/app-safety.webp']];
const tb=$('.tb'),sh=$('#sh');
tb.innerHTML=shots.map((s,i)=>`<button role="tab" id="tab${i}" aria-selected="${!i}"><b>${s[0]}</b><span>${s[1]}</span></button>`).join('');
const tabs=[...tb.children];
const pick=i=>{tabs.forEach((b,k)=>b.setAttribute('aria-selected',k===i));sh.src=shots[i][2];sh.alt=`Valente Studio, ${shots[i][0].toLowerCase()} screen`};
tabs.forEach((b,i)=>{b.onclick=()=>pick(i);b.onkeydown=e=>{const d={ArrowDown:1,ArrowRight:1,ArrowUp:-1,ArrowLeft:-1}[e.key];if(d){e.preventDefault();const n=(i+d+tabs.length)%tabs.length;tabs[n].focus();pick(n)}}});

// Specification table
const spec=[['Axes','6'],['Payload','12 kg'],['Working radius','1281.5 mm'],['Repeatability','±0.1 mm'],['Arm weight','36 kg'],
 ['Joint speed','120°/s (J1 to J3), 180°/s (J4 to J6)'],['Joint range','±360°, elbow ±160°'],['Rated joint torque','281 N·m (J1 to J3), 51 N·m (J4 to J6)'],
 ['Tool speed','3 m/s rated, 0.56 m/s highest tested so far'],['Encoders','Two absolute, 17-bit, in every joint'],['Supply','48 V DC'],['Control','PC over CAN bus, 100 Hz'],
 ['Protection','IP54'],['Mounting','Any angle'],['Software','Windows app, Python, C++, REST, ROS 2'],['Model','14R-12P-CAN']];
$('#dl').innerHTML=spec.map(s=>`<div><dt>${s[0]}</dt><dd>${s[1]}</dd></div>`).join('');

// Path error in mm, real-arm run, cycle 100: [seconds, mm]
const run=[[0.0,0.003],[0.09,0.003],[0.18,0.003],[0.34,0.022],[0.46,0.007],[0.7,0.041],[0.81,0.277],[0.98,0.293],[1.1,0.633],[1.29,0.194],[1.44,0.148],[1.57,0.071],[1.66,0.06],[1.75,0.028],[1.84,0.084],[1.97,0.064],[2.11,0.065],[2.29,0.034],[2.43,0.055],[2.62,0.035],[2.71,0.018],[2.8,0.068],[2.89,0.065],[2.99,0.14],[3.14,0.09],[3.3,0.038],[3.48,0.104],[3.62,0.04],[3.76,0.022],[3.85,0.032],[3.94,0.07],[4.04,0.099],[4.19,0.05],[4.34,0.076],[4.55,0.108],[4.7,0.131],[4.84,0.05],[4.98,0.035],[5.14,0.197],[5.3,0.122],[5.41,0.103],[5.5,0.038],[5.59,0.012],[5.68,0.008],[5.8,0.012],[5.94,0.078],[6.17,0.014],[6.29,0.028],[6.46,0.013],[6.54,0.02],[6.63,0.024],[6.72,0.016],[6.81,0.005],[6.99,0.008],[7.12,0.006],[7.35,0.132],[7.5,0.028],[7.63,0.014],[7.72,0.009],[7.81,0.008],[7.9,0.003],[8.03,0.002],[8.25,0.006],[8.4,0.001],[8.54,0.0],[8.68,0.0],[8.82,0.032],[9.02,0.0],[9.19,0.003],[9.28,0.006],[9.37,0.008],[9.46,0.005],[9.57,0.005],[9.74,0.007],[9.89,0.007],[10.03,0.006],[10.16,0.006],[10.33,0.006],[10.42,0.004],[10.51,0.0],[10.6,0.001],[10.76,0.009],[10.88,0.028],[11.07,0.029],[11.18,0.03],[11.33,0.036],[11.44,0.014],[11.53,0.02],[11.62,0.054],[11.71,0.05],[11.88,0.058],[11.98,0.064],[12.2,0.026],[12.31,0.153],[12.48,0.081],[12.67,0.007],[12.82,0.088],[13.0,0.011],[13.13,1.062],[13.22,0.827],[13.31,0.526],[13.4,0.481],[13.51,0.122],[13.66,0.143],[13.87,0.2],[14.0,0.84],[14.16,0.434],[14.28,0.232],[14.37,0.138],[14.46,0.079],[14.56,0.059],[14.72,0.051],[14.85,0.269],[15.06,0.179],[15.16,0.014],[15.34,0.008],[15.5,0.001],[15.67,0.004],[15.82,0.005],[15.92,0.005],[16.01,0.007],[16.1,0.008],[16.19,0.009],[16.28,0.009],[16.41,0.004],[16.56,0.022],[16.71,0.015],[16.86,0.015],[16.99,0.239],[17.13,0.245],[17.22,0.238],[17.31,0.212],[17.42,0.258],[17.54,0.279],[17.68,0.217],[17.89,0.089],[17.99,0.235],[18.17,0.024],[18.26,0.208],[18.35,0.348],[18.44,0.5],[18.55,0.579],[18.72,0.521],[18.89,0.427],[19.05,0.313],[19.17,0.502],[19.31,0.332],[19.52,0.054],[19.63,0.399],[19.8,0.418],[19.88,0.266],[19.97,0.487],[20.06,0.53],[20.18,0.573],[20.35,0.358],[20.53,0.175],[20.7,0.078],[20.86,0.217],[20.96,0.178],[21.05,0.349],[21.14,0.409],[21.25,0.511],[21.42,0.569],[21.55,0.302],[21.74,0.118],[21.88,0.272],[22.02,0.188],[22.11,0.308],[22.2,0.383],[22.29,0.44],[22.42,0.396],[22.56,0.26]];
const svg=$('#ch');
const draw=()=>{const W=svg.clientWidth,H=svg.clientHeight,l=54,b=26,X=t=>l+t/22.6*(W-l-4),Y=v=>H-b-v/1.15*(H-b-8);
 const p=run.map(r=>X(r[0]).toFixed(1)+' '+Y(r[1]).toFixed(1)).join('L');
 svg.innerHTML=[0,.5,1].map(v=>`<path d="M${l} ${Y(v)}H${W}" stroke="${v?'#a5a9ae':'#16181b'}" stroke-width="${v?1:2}"/><text x="${l-10}" y="${Y(v)+5}" text-anchor="end">${v} mm</text>`).join('')+
 [5,10,15,20].map(t=>`<text x="${X(t)}" y="${H-4}" text-anchor="middle">${t} s</text>`).join('')+
 `<path d="M${p}L${X(run[run.length-1][0])} ${Y(0)}L${X(0)} ${Y(0)}Z" fill="#ff7a0a"/><path d="M${p}" fill="none" stroke="#16181b" stroke-width="2" stroke-linejoin="round"/>`};
const ro=new ResizeObserver(draw);ro.observe(svg);
}
