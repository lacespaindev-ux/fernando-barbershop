import * as THREE from 'three';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';

const $=(s,c=document)=>c.querySelector(s),calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),ease=t=>1-Math.pow(1-clamp(t),3),sm=(a,b,x)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t)};
const io3=x=>x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2;
const BOOKSY='https://fernandobarbershop.booksy.com/';
const lt=v=>window.__lt&&window.__lt(v);
function onScreen(el,cb,m='0px'){new IntersectionObserver(es=>cb(es[0].isIntersecting),{rootMargin:m}).observe(el)}

/* ---------- texturas ---------- */
function stripes(){
  const S=512,c=document.createElement('canvas');c.width=c.height=S;const g=c.getContext('2d'),id=g.createImageData(S,S),d=id.data;
  const col=[[241,236,228],[128,24,36],[241,236,228],[201,164,106]];
  for(let y=0;y<S;y++)for(let x=0;x<S;x++){
    const t=((x+y)/S*4)%4,k=Math.floor(t),f=t-k,e=Math.min(f,1-f)*S/4;   /* borde suave */
    const a=col[k],b=col[(k+(f>.5?1:3))%4],w=clamp(e/1.2)*.5+.5,i=(y*S+x)*4;
    d[i]=a[0]*w+b[0]*(1-w);d[i+1]=a[1]*w+b[1]*(1-w);d[i+2]=a[2]*w+b[2]*(1-w);d[i+3]=255}
  g.putImageData(id,0,0);return c;
}
function shadowTex(){const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d'),r=g.createRadialGradient(128,128,0,128,128,128);
  r.addColorStop(0,'rgba(0,0,0,.85)');r.addColorStop(.5,'rgba(0,0,0,.35)');r.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=r;g.fillRect(0,0,256,256);return c}

/* ---------- poste de barbero ---------- */
function pole(env){
  const G=new THREE.Group();
  const chrome=new THREE.MeshStandardMaterial({color:0xe9e6df,metalness:1,roughness:.14,envMapIntensity:1.3});
  const gold=new THREE.MeshStandardMaterial({color:0xc9a46a,metalness:1,roughness:.22,envMapIntensity:1.2});
  const st=new THREE.CanvasTexture(stripes());st.colorSpace=THREE.SRGBColorSpace;st.wrapS=st.wrapT=THREE.RepeatWrapping;st.repeat.set(1,1.6);st.anisotropy=8;
  const inner=new THREE.Mesh(new THREE.CylinderGeometry(.3,.3,2.72,72,1,true),new THREE.MeshStandardMaterial({map:st,roughness:.32,emissive:0xffffff,emissiveMap:st,emissiveIntensity:.28}));
  const glass=new THREE.Mesh(new THREE.CylinderGeometry(.37,.37,2.74,72,1,true),new THREE.MeshStandardMaterial({color:0xffffff,metalness:0,roughness:.04,transparent:true,opacity:.16,envMapIntensity:2.4,depthWrite:false}));
  const cap=(dir)=>{const P=[[0,0],[.2,0],[.24,.04],[.26,.1],[.44,.16],[.49,.22],[.49,.33],[.44,.36],[.39,.36],[.39,.4],[0,.4]].map(([x,y])=>new THREE.Vector2(x,y));
    const m=new THREE.Mesh(new THREE.LatheGeometry(P,72),chrome);if(dir>0){m.rotation.x=Math.PI}m.position.y=dir>0?1.76:-1.76;return m};
  const ringA=new THREE.Mesh(new THREE.TorusGeometry(.4,.025,12,72),gold);ringA.rotation.x=Math.PI/2;ringA.position.y=1.37;
  const ringB=ringA.clone();ringB.position.y=-1.37;
  const neck=new THREE.Mesh(new THREE.CylinderGeometry(.06,.11,.18,32),chrome);neck.position.y=1.86;
  const ball=new THREE.Mesh(new THREE.SphereGeometry(.17,48,32),gold);ball.position.y=2.06;
  const tip=new THREE.Mesh(new THREE.ConeGeometry(.11,.22,32),chrome);tip.rotation.x=Math.PI;tip.position.y=-1.88;
  G.add(inner,glass,cap(1),cap(-1),ringA,ringB,neck,ball,tip);
  return {G,inner,st};
}
/* ---------- tijeras ---------- */
function scissors(){
  const steel=new THREE.MeshStandardMaterial({color:0xdfe2e8,metalness:1,roughness:.16,envMapIntensity:1.5,side:THREE.DoubleSide});
  const gold=new THREE.MeshStandardMaterial({color:0xc9a46a,metalness:1,roughness:.25});
  const sh=new THREE.Shape();
  sh.moveTo(-.55,.035);sh.quadraticCurveTo(-.2,.1,0,.09);sh.quadraticCurveTo(.9,.07,1.62,.012);sh.quadraticCurveTo(1.68,0,1.62,-.008);
  sh.quadraticCurveTo(.9,-.03,.05,-.065);sh.quadraticCurveTo(-.25,-.06,-.55,-.03);sh.closePath();
  const bg=new THREE.ExtrudeGeometry(sh,{depth:.028,bevelEnabled:true,bevelThickness:.008,bevelSize:.008,bevelSegments:3,curveSegments:24});
  const half=(s)=>{const h=new THREE.Group(),b=new THREE.Mesh(bg,steel);
    const ring=new THREE.Mesh(new THREE.TorusGeometry(.19,.042,18,56),steel);ring.position.set(-.74,-.1,.014);ring.scale.set(1,.82,1);
    const hook=new THREE.Mesh(new THREE.TorusGeometry(.08,.028,12,32,Math.PI*1.1),steel);hook.position.set(-.86,-.32,.014);hook.rotation.z=Math.PI*.9;
    h.add(b,ring);if(s>0)h.add(hook);
    h.scale.y=s;h.position.z=s>0?0:.04;return h};
  const A=half(1),B=half(-1),screw=new THREE.Mesh(new THREE.CylinderGeometry(.045,.045,.11,24),gold);screw.rotation.x=Math.PI/2;screw.position.z=.035;
  const G=new THREE.Group();G.add(A,B,screw);return {G,A,B};
}

/* ---------- portada ---------- */
function hero(){
  const host=$('#stage');if(!host)return;
  const r=new THREE.WebGLRenderer({antialias:devicePixelRatio<2,alpha:true,powerPreference:'high-performance'});
  r.outputColorSpace=THREE.SRGBColorSpace;r.toneMapping=THREE.ACESFilmicToneMapping;r.toneMappingExposure=1.05;let DPR=Math.min(devicePixelRatio,1.5);
  host.appendChild(r.domElement);lt(55);
  const scene=new THREE.Scene(),pm=new THREE.PMREMGenerator(r);scene.environment=pm.fromScene(new RoomEnvironment(),.04).texture;
  const cam=new THREE.PerspectiveCamera(30,1,.1,100);
  const key=new THREE.DirectionalLight(0xffe7c4,2.2);key.position.set(-4,5,5);scene.add(key);
  const rim=new THREE.DirectionalLight(0xc9a46a,3);rim.position.set(5,2,-4);scene.add(rim);
  const P=pole(),S=scissors();lt(70);
  const all=new THREE.Group();scene.add(all);
  const pg=new THREE.Group();pg.add(P.G);pg.rotation.z=-.1;all.add(pg);
  const sg=new THREE.Group();sg.add(S.G);S.G.position.x=-.55;sg.position.set(-1.15,-.55,1.25);all.add(sg);
  const shd=new THREE.Mesh(new THREE.PlaneGeometry(2.6,2.6),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(shadowTex()),transparent:true,depthWrite:false,opacity:.75}));
  shd.rotation.x=-Math.PI/2;shd.position.y=-2.05;all.add(shd);
  let W=1,H=1,narrow=false,live=false,vis=true,go=false,t0=0,mx=0,my=0,sx=0,sy=0,spin0=-1,armed=true,prev=0,boost=0;
  function size(){W=host.clientWidth;H=host.clientHeight;narrow=W/H<.9;r.setPixelRatio(DPR);r.setSize(W,H,false);cam.aspect=W/H;cam.updateProjectionMatrix()}
  new ResizeObserver(size).observe(host);size();
  addEventListener('pointermove',e=>{if(e.pointerType!=='mouse')return;mx=e.clientX/innerWidth*2-1;my=e.clientY/innerHeight*2-1},{passive:true});
  const sec=host.closest('section');
  onScreen(sec,v=>{vis=v;live=v&&go;if(live)requestAnimationFrame(loop)});
  function frame(t){
    const dt=Math.min(.05,(t-prev)/1000||.016);prev=t;
    const e=go?(t-t0)/1000:0,k=calm?1:ease(e/2),b=sec.getBoundingClientRect(),p=clamp(-b.top/Math.max(1,b.height));
    if(p>.01&&armed&&go&&!calm){armed=false;spin0=t}
    if(p<.002&&spin0>=0&&t-spin0>1800){armed=true;spin0=-1}
    const sp=spin0>=0?clamp((t-spin0)/1600):0,burst=spin0>=0?Math.sin(Math.PI*sp):0;
    sx+=(mx-sx)*.05;sy+=(my-sy)*.05;
    /* cámara */
    const dist=(narrow?11.2:9.8)+(1-k)*4,th=.15+sx*.12,ph=1.45-sy*.05-p*.25;
    cam.position.set(dist*Math.sin(ph)*Math.sin(th),.15+dist*Math.cos(ph),dist*Math.sin(ph)*Math.cos(th));cam.lookAt(0,.1+p*.4,0);
    if(narrow)cam.setViewOffset(W,H,0,-H*.02,W,H);else cam.setViewOffset(W,H,-W*.27,0,W,H);
    /* poste: entra subiendo, gira; al bajar da un giro rápido */
    pg.position.y=-(1-k)*4;pg.rotation.y=(calm?0:e*.35)+io3(sp)*Math.PI*2;
    P.inner.rotation.y-=calm?0:dt*(1.4+burst*9);
    /* tijeras: flotan, giran despacio y cortan cada pocos segundos y al bajar */
    const fl=Math.sin(e*1.1)*.08;sg.position.y=(narrow?-.35:-.55)+fl+(1-k)*-3;sg.position.x=narrow?-.7:-1.15;sg.rotation.set(.35+Math.sin(e*.5)*.1,-.5+(calm?0:e*.25)+io3(sp)*Math.PI,.5+Math.sin(e*.7)*.08);
    const cyc=(e%4.2)/4.2,snip=calm?0:Math.max(sm(.0,.08,cyc)*(1-sm(.1,.2,cyc)),burst);
    const open=.42*(1-snip)+.02;S.A.rotation.z=open/2;S.B.rotation.z=-open/2;
    sg.scale.setScalar(k*1.25);
    r.render(scene,cam);
  }
  let fc=0,acc=0,lst=0;
  function loop(t){if(!live)return;frame(t);if(lst&&DPR>1){acc+=t-lst;if(++fc===40){if(acc/40>22){DPR=1;size()}fc=0;acc=0}}lst=t;requestAnimationFrame(loop)}
  (r.compileAsync?r.compileAsync(scene,cam):Promise.resolve(r.compile(scene,cam))).catch(()=>{}).then(()=>{
    frame(performance.now());lt(92);dispatchEvent(new Event('sceneready'));
    const w=setInterval(()=>{if(document.body.classList.contains('ready')){clearInterval(w);go=true;t0=performance.now();host.classList.add('on');live=vis;if(live)requestAnimationFrame(loop)}},50);
  });
}

/* ---------- carrusel 3D de servicios ---------- */
const SERV=[['Corte de pelo','30 min','15'],['Corte y arreglo de barba','1 h','28'],['Corte, lavado y peinado','30 min','17'],['Corte, lavado y barba','1 h','30'],
  ['Afeitado','30 min','15'],['Corte de barba','30 min','13'],['Lavado y peinado','30 min','13'],['Color','1 h','21'],['Retoque de cuello o patillas','15 min','10']];
function rr(g,x,y,w,h,r){g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath()}
function wrap(g,txt,x,y,maxW,lh){const w=txt.split(' ');let line='',n=0;for(const p of w){const tst=line?line+' '+p:p;if(g.measureText(tst).width>maxW&&line){g.fillText(line,x,y+n*lh);line=p;n++}else line=tst}g.fillText(line,x,y+n*lh);return n+1}
function card(s,i){
  const W=640,H=860,c=document.createElement('canvas');c.width=W;c.height=H;const g=c.getContext('2d');
  rr(g,0,0,W,H,56);const bg=g.createLinearGradient(0,0,W,H);bg.addColorStop(0,'#1d1b18');bg.addColorStop(1,'#0e0d0c');g.fillStyle=bg;g.fill();
  g.strokeStyle='rgba(201,164,106,.55)';g.lineWidth=3;rr(g,14,14,W-28,H-28,46);g.stroke();
  g.fillStyle='#c9a46a';g.font='600 22px Inter, sans-serif';g.letterSpacing='6px';g.fillText('SERVICIO '+String(i+1).padStart(2,'0'),54,92);g.letterSpacing='0px';
  g.font='400 250px Anton, Impact, sans-serif';g.fillText(s[2],46,400);const pw=g.measureText(s[2]).width;
  g.font='400 120px Anton, Impact, sans-serif';g.fillText('€',58+pw,400);
  g.fillStyle='#f1ede6';g.font='italic 400 64px "Instrument Serif", serif';const n=wrap(g,s[0],54,530,W-108,66);
  g.fillStyle='rgba(241,237,230,.55)';g.font='500 26px Inter, sans-serif';g.fillText(s[1],54,530+n*66+18);
  g.fillStyle='#c9a46a';rr(g,54,H-150,W-108,82,41);g.fill();g.fillStyle='#111';g.font='600 24px Inter, sans-serif';g.letterSpacing='5px';g.textAlign='center';g.fillText('RESERVAR →',W/2,H-100);
  return c;
}
function ring(){
  const sec=$('.ring'),box=$('#rc');if(!sec||!box)return;let built=false;
  onScreen(sec,v=>{if(v&&!built){built=true;build()}},'600px');
  async function build(){
    await Promise.all([document.fonts.load('400 250px Anton'),document.fonts.load('italic 64px "Instrument Serif"'),document.fonts.load('600 24px Inter')]).catch(()=>{});
    const r=new THREE.WebGLRenderer({antialias:devicePixelRatio<2,alpha:true});r.outputColorSpace=THREE.SRGBColorSpace;box.appendChild(r.domElement);
    const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(34,1,.1,80),an=r.capabilities.getMaxAnisotropy();
    const N=SERV.length,RAD=5.4,CW=2.3,CH=3.09,group=new THREE.Group();scene.add(group);const gp=new THREE.PlaneGeometry(CW,CH);
    const back=new THREE.CanvasTexture((()=>{const c=document.createElement('canvas');c.width=320;c.height=430;const g=c.getContext('2d');rr(g,0,0,320,430,28);g.fillStyle='#c9a46a';g.fill();g.fillStyle='#111';g.textAlign='center';g.font='400 58px Anton, sans-serif';g.fillText('FERNANDO',160,210);g.font='italic 40px "Instrument Serif", serif';g.fillText('Barbershop',160,258);return c})());back.colorSpace=THREE.SRGBColorSpace;
    const cards=[];
    for(let i=0;i<N;i++){const t=new THREE.CanvasTexture(card(SERV[i],i));t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=an;
      const fm=new THREE.MeshBasicMaterial({map:t,transparent:true,alphaTest:.02}),bm=new THREE.MeshBasicMaterial({map:back,transparent:true,alphaTest:.02});
      const a=i/N*Math.PI*2,pv=new THREE.Group(),f=new THREE.Mesh(gp,fm),bk=new THREE.Mesh(gp,bm);bk.rotation.y=Math.PI;bk.position.z=-.003;pv.add(f,bk);
      pv.position.set(Math.sin(a)*RAD,0,Math.cos(a)*RAD);pv.rotation.y=a;pv.userData={a,fm,bm,f};group.add(pv);cards.push(pv);
      await new Promise(requestAnimationFrame)}
    const glow=new THREE.Mesh(new THREE.RingGeometry(RAD-.3,RAD+.3,96),new THREE.MeshBasicMaterial({color:0xc9a46a,transparent:true,opacity:.12,side:THREE.DoubleSide}));glow.rotation.x=-Math.PI/2;glow.position.y=-CH/2-.25;scene.add(glow);
    let W=1,H=1,live=false,rot=0,off=0,vel=0,drag=null,idle=0,prev=0;
    function size(){W=box.clientWidth;H=box.clientHeight;r.setPixelRatio(Math.min(devicePixelRatio,1.5));r.setSize(W,H);cam.aspect=W/H;const n=cam.aspect<.9;
      cam.position.set(0,n?2.4:2.2,n?RAD+17:RAD+10.2);cam.lookAt(0,n?.3:.6,RAD*.45);cam.updateProjectionMatrix()}
    new ResizeObserver(size).observe(box);size();
    const el=r.domElement,ray=new THREE.Raycaster(),m2=new THREE.Vector2();
    const pick=e=>{const b=el.getBoundingClientRect();m2.set((e.clientX-b.left)/b.width*2-1,-((e.clientY-b.top)/b.height)*2+1);ray.setFromCamera(m2,cam);const h=ray.intersectObjects(cards.map(c=>c.userData.f))[0];return h?cards.indexOf(h.object.parent):-1};
    el.addEventListener('pointerdown',e=>{drag={x:e.clientX,x0:e.clientX,y0:e.clientY,t:performance.now()};vel=0;idle=0});
    el.addEventListener('pointermove',e=>{if(!drag){if(e.pointerType==='mouse')el.style.cursor=pick(e)>=0?'pointer':'grab';return}
      if(!drag.h){const ax=Math.abs(e.clientX-drag.x0),ay=Math.abs(e.clientY-drag.y0);if(ay>ax&&ay>6){drag=null;return}if(ax<6)return;drag.h=1;try{el.setPointerCapture(e.pointerId)}catch(_){}}
      const now=performance.now(),d=(e.clientX-drag.x)/W*Math.PI*1.6;off+=d;vel=d/Math.max(8,now-drag.t);drag.x=e.clientX;drag.t=now});
    el.addEventListener('pointerup',e=>{if(!drag)return;const click=Math.hypot(e.clientX-drag.x0,e.clientY-drag.y0)<6;if(performance.now()-drag.t>80)vel=0;drag=null;idle=0;if(click&&pick(e)>=0)window.open(BOOKSY,'_blank','noopener')});
    el.addEventListener('pointercancel',()=>{drag=null});
    onScreen(sec,v=>{live=v;if(v){prev=performance.now();requestAnimationFrame(loop)}});
    function loop(t){if(!live)return;const dt=Math.min(50,t-prev||16);prev=t;
      if(!drag){idle+=dt;off+=vel*dt;vel*=Math.pow(.993,dt);if(idle>1500&&!calm)off+=dt*.00012}
      rot+=(off-rot)*Math.min(1,dt*.006);group.rotation.y=rot;
      cards.forEach(c=>{const u=c.userData,f=Math.cos(u.a+rot);u.fm.color.setScalar(.35+.65*sm(-.9,.75,f));u.bm.color.setScalar(.3+.5*sm(-.9,.2,-f));c.position.y=Math.sin(t*.0009+u.a*2)*.07;c.scale.setScalar(1+.06*sm(.8,1,f))});
      r.render(scene,cam);requestAnimationFrame(loop)}
    box.classList.add('on');
  }
}

const hasGL=(()=>{try{const c=document.createElement('canvas');return !!(c.getContext('webgl2')||c.getContext('webgl'))}catch(e){return false}})();
if(!hasGL){document.documentElement.classList.add('no3d');dispatchEvent(new Event('sceneready'))}
else{document.documentElement.classList.add('has3d');hero();ring()}
