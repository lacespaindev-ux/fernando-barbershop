import * as THREE from 'three';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';

/* Los símbolos del rótulo de Fernando en 3D: peineta de rayas con tijeras, brocha, cuenco y navaja */
const $=s=>document.querySelector(s),calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),io3=x=>x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2;
const V=(x,y)=>new THREE.Vector2(x,y);

const porc=()=>new THREE.MeshPhysicalMaterial({color:0xfbf7f2,roughness:.22,clearcoat:1,clearcoatRoughness:.08,envMapIntensity:1.1});
const steel=()=>new THREE.MeshStandardMaterial({color:0xe6e8ee,metalness:1,roughness:.14,envMapIntensity:1.5,side:THREE.DoubleSide});

function brush(){
  const G=new THREE.Group();
  const h=[[0,0],[.27,0],[.3,.03],[.3,.12],[.25,.18],[.17,.3],[.15,.4],[.19,.5],[.24,.57],[.24,.66],[0,.66]].map(([x,y])=>V(x,y));
  G.add(new THREE.Mesh(new THREE.LatheGeometry(h,64),porc()));
  const k=[[0,.64],[.2,.64],[.27,.78],[.34,.96],[.355,1.1],[.31,1.25],[.21,1.34],[.1,1.375],[0,1.38]].map(([x,y])=>V(x,y));
  const knot=new THREE.Mesh(new THREE.LatheGeometry(new THREE.SplineCurve(k).getPoints(40),64),new THREE.MeshStandardMaterial({color:0xf3ede6,roughness:.85}));
  G.add(knot);G.position.y=-.69;const W=new THREE.Group();W.add(G);return W;
}
function bowl(){
  const p=[[0,0],[.3,0],[.33,.03],[.3,.1],[.36,.14],[.5,.28],[.62,.48],[.68,.62],[.7,.66],[.66,.68],[.63,.64],[.56,.48],[.44,.3],[.3,.2],[0,.18]].map(([x,y])=>V(x,y));
  const m=new THREE.Mesh(new THREE.LatheGeometry(new THREE.SplineCurve(p).getPoints(60),72),porc());m.position.y=-.34;
  const foam=new THREE.Mesh(new THREE.SphereGeometry(.56,40,20,0,Math.PI*2,0,Math.PI/2),new THREE.MeshStandardMaterial({color:0xffffff,roughness:.95}));foam.scale.y=.3;foam.position.y=.2;foam.scale.x=foam.scale.z=.95;
  const W=new THREE.Group();W.add(m,foam);return W;
}
function razor(){
  const W=new THREE.Group();
  /* mango (cachas) de porcelana */
  const hs=new THREE.Shape();hs.moveTo(0,-.05);hs.quadraticCurveTo(.6,-.11,1.2,-.07);hs.quadraticCurveTo(1.32,-.06,1.32,0);hs.quadraticCurveTo(1.32,.08,1.2,.08);hs.quadraticCurveTo(.6,.12,0,.07);hs.quadraticCurveTo(-.08,0,0,-.05);
  const handle=new THREE.Mesh(new THREE.ExtrudeGeometry(hs,{depth:.09,bevelEnabled:true,bevelThickness:.03,bevelSize:.03,bevelSegments:4,curveSegments:24}),porc());handle.position.z=-.045;
  /* hoja de acero */
  const bs=new THREE.Shape();bs.moveTo(-.05,-.03);bs.lineTo(.95,-.03);bs.quadraticCurveTo(1.06,-.03,1.06,.08);bs.lineTo(1.06,.2);bs.quadraticCurveTo(1.06,.27,.98,.27);bs.lineTo(.2,.27);bs.quadraticCurveTo(.05,.27,-.05,.12);bs.closePath();
  const blade=new THREE.Mesh(new THREE.ExtrudeGeometry(bs,{depth:.025,bevelEnabled:true,bevelThickness:.006,bevelSize:.006,bevelSegments:2}),steel());
  const bg=new THREE.Group();bg.add(blade);bg.rotation.z=Math.PI-.55;bg.position.set(0,0,.06);
  const pin=new THREE.Mesh(new THREE.CylinderGeometry(.035,.035,.2,20),steel());pin.rotation.x=Math.PI/2;
  W.add(handle,bg,pin);
  const C=new THREE.Group();W.position.x=-.45;W.position.y=-.1;C.add(W);return C;
}
function emblem(){
  /* peineta triangular de rayas + tijeras cruzadas, como en el rótulo */
  const C=new THREE.Group(),bars=new THREE.Group(),m=porc();
  for(let i=-6;i<=6;i++){const x=i*.12,h=Math.max(.06,1.0*(1-Math.abs(x)/.8));const b=new THREE.Mesh(new THREE.BoxGeometry(.065,h,.07),m);b.position.set(x,.55-h/2,0);bars.add(b)}
  bars.position.z=-.12;C.add(bars);
  const st=steel(),sh=new THREE.Shape();
  sh.moveTo(-.5,.035);sh.quadraticCurveTo(-.2,.09,0,.08);sh.quadraticCurveTo(.8,.06,1.45,.012);sh.quadraticCurveTo(1.5,0,1.45,-.008);sh.quadraticCurveTo(.8,-.03,.05,-.06);sh.quadraticCurveTo(-.25,-.055,-.5,-.03);sh.closePath();
  const g=new THREE.ExtrudeGeometry(sh,{depth:.026,bevelEnabled:true,bevelThickness:.007,bevelSize:.007,bevelSegments:2,curveSegments:20});
  const half=s=>{const h=new THREE.Group();h.add(new THREE.Mesh(g,st));const r=new THREE.Mesh(new THREE.TorusGeometry(.17,.038,16,48),st);r.position.set(-.66,-.09,.013);r.scale.set(1,.8,1);h.add(r);h.scale.y=s;h.position.z=s>0?0:.04;return h};
  const A=half(1),B=half(-1),sc=new THREE.Group();sc.add(A,B);A.rotation.z=.34;B.rotation.z=-.34;sc.rotation.z=-Math.PI/2;sc.position.set(0,.05,.06);sc.scale.setScalar(.95);
  const screw=new THREE.Mesh(new THREE.CylinderGeometry(.04,.04,.12,20),m);screw.rotation.x=Math.PI/2;screw.position.set(0,.05,.08);
  C.add(sc,screw);return {G:C,A,B};
}

function hero(){
  const host=$('#stage');if(!host)return;
  const r=new THREE.WebGLRenderer({antialias:devicePixelRatio<2,alpha:true,powerPreference:'high-performance'});
  r.outputColorSpace=THREE.SRGBColorSpace;r.toneMapping=THREE.ACESFilmicToneMapping;r.toneMappingExposure=1.0;let DPR=Math.min(devicePixelRatio,1.5);
  host.appendChild(r.domElement);
  const scene=new THREE.Scene(),pm=new THREE.PMREMGenerator(r);scene.environment=pm.fromScene(new RoomEnvironment(),.04).texture;
  const cam=new THREE.PerspectiveCamera(30,1,.1,100);
  const key=new THREE.DirectionalLight(0xffffff,1.6);key.position.set(-3,5,6);scene.add(key);
  const rim=new THREE.DirectionalLight(0xff8a9a,2.2);rim.position.set(4,-1,-5);scene.add(rim);
  /* posiciones relativas al encuadre (−1…1), para que se vean en cualquier ancho */
  const E=emblem(),items=[
    {o:E.G,d:[-.83,.44,0],m:[-.5,.6,0],s:1.05,ms:.68,sp:.35,flat:1},
    {o:brush(),d:[.76,.4,.4],m:[.55,.6,0],s:1.2,ms:.8,sp:-.45},
    {o:bowl(),d:[.78,-.42,-.3],m:[-.5,-.74,0],s:1.05,ms:.75,sp:.3},
    {o:razor(),d:[-.66,-.55,.5],m:[.5,-.76,0],s:1.0,ms:.75,sp:-.3,flat:1}];
  items.forEach((it,i)=>{const g=new THREE.Group();g.add(it.o);scene.add(g);it.g=g;it.d0=i*.12;it.ph=i*1.7});
  let W=1,H=1,narrow=false,live=false,vis=true,go=false,t0=0,mx=0,my=0,sx=0,sy=0,spin0=-1,armed=true;
  function size(){W=host.clientWidth;H=host.clientHeight;narrow=W/H<.9;r.setPixelRatio(DPR);r.setSize(W,H,false);cam.aspect=W/H;cam.updateProjectionMatrix()}
  new ResizeObserver(size).observe(host);size();
  addEventListener('pointermove',e=>{if(e.pointerType!=='mouse')return;mx=e.clientX/innerWidth*2-1;my=e.clientY/innerHeight*2-1},{passive:true});
  const sec=host.closest('section');
  new IntersectionObserver(es=>{vis=es[0].isIntersecting;live=vis&&go;if(live)requestAnimationFrame(loop)}).observe(sec);
  function frame(t){
    const e=go?(t-t0)/1000:0,b=sec.getBoundingClientRect(),p=clamp(-b.top/Math.max(1,b.height));
    if(p>.01&&armed&&go&&!calm){armed=false;spin0=t}
    if(p<.002&&spin0>=0&&t-spin0>1800){armed=true;spin0=-1}
    const spin=spin0>=0?io3(clamp((t-spin0)/1500))*Math.PI*2:0;
    sx+=(mx-sx)*.05;sy+=(my-sy)*.05;
    const dist=narrow?17:12.5,hh=Math.tan(Math.PI/12)*dist,hw=hh*cam.aspect,fit=narrow?Math.min(1,cam.aspect/.5):Math.min(1,cam.aspect/1.55);
    cam.position.set(sx*.6,-sy*.4-p*2.2,dist);cam.lookAt(0,-p*2.2,0);
    items.forEach(it=>{const k=calm?1:clamp((e-it.d0)/1.4),ek=1-Math.pow(1-k,4),P=narrow?it.m:it.d,s=(narrow?it.ms:it.s)*ek*fit;
      it.g.position.set(P[0]*hw*(1+(1-ek)*.6),P[1]*hh+Math.sin(e*.9+it.ph)*.12,P[2]-(1-ek)*6);
      it.g.scale.setScalar(Math.max(.001,s));
      it.g.rotation.set(Math.sin(e*.6+it.ph)*.18+sy*.2,(calm?0:(it.flat?Math.sin(e*.55+it.ph)*.55:e*it.sp))+(1-ek)*-3+spin+sx*.35,Math.sin(e*.5+it.ph)*.08)});
    const c=(t/1000)%3.6/3.6,snip=calm?0:Math.max(sm(0,.06,c)*(1-sm(.08,.16,c)),spin0>=0?Math.sin(Math.PI*clamp((t-spin0)/1500)):0);
    E.A.rotation.z=.34*(1-snip)+.03;E.B.rotation.z=-(.34*(1-snip)+.03);
    r.render(scene,cam);
  }
  function sm(a,b,x){const q=clamp((x-a)/(b-a));return q*q*(3-2*q)}
  let fc=0,acc=0,lst=0;
  function loop(t){if(!live)return;frame(t);if(lst&&DPR>1){acc+=t-lst;if(++fc===40){if(acc/40>22){DPR=1;size()}fc=0;acc=0}}lst=t;requestAnimationFrame(loop)}
  (r.compileAsync?r.compileAsync(scene,cam):Promise.resolve(r.compile(scene,cam))).catch(()=>{}).then(()=>{
    frame(performance.now());dispatchEvent(new Event('sceneready'));
    const w=setInterval(()=>{if(document.body.classList.contains('ready')){clearInterval(w);go=true;t0=performance.now();host.classList.add('on');live=vis;if(live)requestAnimationFrame(loop)}},50);
  });
  window.__pose=(sec2,pp)=>{go=true;live=false;t0=performance.now()-sec2*1000;frame(performance.now())};
}

const hasGL=(()=>{try{const c=document.createElement('canvas');return !!(c.getContext('webgl2')||c.getContext('webgl'))}catch(e){return false}})();
if(hasGL){document.documentElement.classList.add('has3d');hero()}else dispatchEvent(new Event('sceneready'));
