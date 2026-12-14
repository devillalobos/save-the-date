// Experiencia del sobre 3D + invitación animada.
// init() monta escena three.js, scroll virtual, sello con haptics y paginado.
// Devuelve una función de limpieza.
import * as THREE from 'three';
import { recolorTexture } from './recolor';

export function init(nombre, svg, cfg) {
  // plataforma: una visita por carga (solo corre en el navegador, así los rastreadores de vista previa no cuentan)
  const beacon=(path)=>{try{if(cfg.track)navigator.sendBeacon(path,new Blob([JSON.stringify(cfg.track)],{type:'application/json'}))}catch(e){}};
  beacon('/api/visit');
  const el = document.getElementById('nombre');
  if (el && svg) {
    el.innerHTML = svg;
    let t = .5;
    el.querySelectorAll('path').forEach((pa) => {
      const L = pa.getTotalLength(), d = Math.min(.55, .16 + L / 15000);
      pa.style.setProperty('--l', L); pa.style.setProperty('--d', d + 's'); pa.style.setProperty('--s', t + 's'); t += d * .65;
    });
    setTimeout(() => el.classList.add('in'), 80);
  } else if (el) el.textContent = nombre;
  let alive = true;
  const _raf = window.requestAnimationFrame.bind(window);
  const requestAnimationFrame = (f) => (alive ? _raf(f) : 0);
  const listeners = [];
  const _add = window.addEventListener.bind(window);
  const addEventListener = (t, f, o) => { listeners.push([t, f, o]); _add(t, f, o); };

{
const $=id=>document.getElementById(id);var secDur=[];
{const n=decodeURIComponent((location.hash||'').slice(1)).replace(/[-_]+/g,' ').trim();if(n)$('nombre').textContent=n.slice(0,40);}
const IW=1248,IH=832,W=2.0,H=W*IH/IW;
const P=(px,py)=>[(px/IW-.5)*W,(.5-py/IH)*H];
const edge=[[1248,30],[1215,75],[700,562],[670,588],[635,600],[605,600],[575,588],[548,565],[35,75],[0,30]];
const SEAL=P(620,548);

const renderer=new THREE.WebGLRenderer({antialias:true});
renderer.setPixelRatio(Math.min(devicePixelRatio,2));
renderer.outputEncoding=THREE.sRGBEncoding;
renderer.toneMapping=THREE.NoToneMapping;
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
renderer.setClearColor(0xECE7DE);
document.body.prepend(renderer.domElement);

const scene=new THREE.Scene();
const cam=new THREE.PerspectiveCamera(30,1,.1,50);
{const ec=document.createElement('canvas');ec.width=256;ec.height=128;const x=ec.getContext('2d');const gr=x.createLinearGradient(0,0,0,128);gr.addColorStop(0,'#fff8ea');gr.addColorStop(.5,'#cbbfa6');gr.addColorStop(1,'#5a5040');x.fillStyle=gr;x.fillRect(0,0,256,128);x.fillStyle='#ffffff';x.fillRect(40,18,60,22);
 const et=new THREE.CanvasTexture(ec);et.mapping=THREE.EquirectangularReflectionMapping;et.encoding=THREE.sRGBEncoding;const pm=new THREE.PMREMGenerator(renderer);scene.environment=pm.fromEquirectangular(et).texture;}
scene.add(new THREE.HemisphereLight(0xffffff,0xd9d2c4,.5));
const sun=new THREE.DirectionalLight(0xfff6ea,.95);
sun.position.set(-2.2,3,5);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);sun.shadow.radius=3;sun.shadow.bias=-.0002;sun.shadow.normalBias=.004;
Object.assign(sun.shadow.camera,{left:-3,right:3,top:3,bottom:-3,near:.5,far:15});
scene.add(sun);
const ground=new THREE.Mesh(new THREE.PlaneGeometry(30,30),new THREE.ShadowMaterial({opacity:.1}));
ground.position.z=-.03;ground.material.depthWrite=false;ground.receiveShadow=true;scene.add(ground);

const loader=new THREE.TextureLoader();
const tex=u=>new Promise(r=>loader.load(u,t=>{t.encoding=THREE.sRGBEncoding;t.anisotropy=8;r(t)}));
// colores del evento (plataforma): sobre y sello recoloreados; sin color = foto original
const texC=(u,hex)=>hex?recolorTexture(THREE,u,hex):tex(u);

const env=new THREE.Group();scene.add(env);
let pocketO,pocketC,flapPivot,seal,card,ring=$('ring'),arc=$('arc');

const lin=u=>new Promise(r=>loader.load(u,t=>{t.anisotropy=8;r(t)}));
Promise.all([texC('/closed.webp',cfg.sobre),texC('/open.webp',cfg.sobre),texC('/seal.webp',cfg.sello),tex('/card.webp'),lin('/olive_n.webp'),lin('/seal_n.webp'),lin('/seal_h.png'),texC('/flapback.webp',cfg.sobre),tex('/cardpaper.webp'),tex('/cardpaper.webp'),lin('/flapback_n.webp'),Promise.all(['150px "Cormorant Garamond"','120px "Great Vibes"','26px Inter','500 30px Inter','italic 300 64px "Cormorant Garamond"','400 60px "Cormorant Garamond"'].map(f=>document.fonts.load(f).catch(()=>0)))]).then(([closedT,openT2,sealT,cardT,oliveN,sealN,sealH,flapBack,cardPaper,garlandT,flapBackN])=>{
  const NS=new THREE.Vector2(.55,.55);
  const oliveM=()=>new THREE.MeshBasicMaterial({map:openT2});
  const catcher=(m,side)=>{const s=new THREE.Mesh(m.geometry,new THREE.ShadowMaterial({opacity:.3,side:side||THREE.FrontSide}));s.receiveShadow=true;s.position.z=.0007;m.add(s);m.receiveShadow=false;return m};
  const remapUV=g=>{const p=g.attributes.position,u=g.attributes.uv;for(let i=0;i<p.count;i++)u.setXY(i,p.getX(i)/W+.5,p.getY(i)/H+.5);u.needsUpdate=true;return g};
  const shapeOf=pts=>{const s=new THREE.Shape();pts.forEach(([x,y],i)=>s[i?'lineTo':'moveTo'](...P(x,y)));s.closePath();return s};
  const piece=(pts,z,depth)=>{const g=remapUV(new THREE.ExtrudeGeometry(shapeOf(pts),{depth:depth||.004,bevelEnabled:false,curveSegments:8}));
    const m=new THREE.Mesh(g,oliveM());m.position.z=z;m.castShadow=true;catcher(m);env.add(m);return m};
  // inside of the envelope (cream liner)
  const liner=new THREE.Mesh(new THREE.PlaneGeometry(W*.985,H*.985),new THREE.MeshBasicMaterial({map:openT2}));
  catcher(liner);env.add(liner);
  // outer back of the envelope (seen when tilted)
  const back=new THREE.Mesh(new THREE.PlaneGeometry(W,H),new THREE.MeshBasicMaterial({map:closedT}));back.rotation.y=Math.PI;back.position.z=-.004;back.castShadow=true;env.add(back);
  // side flaps (under) and bottom flap (over) — real pieces with thickness
  const L=[[0,0],[46,0],[392,368],[408,390],[432,402],[440,560],[0,832]];
  piece(L,.007);piece(L.map(([x,y])=>[1248-x,y]).reverse(),.007);
  piece([[0,832],[0,796],[388,420],[404,406],[428,400],[820,400],[844,406],[860,420],[1248,796],[1248,832]].reverse(),.019);
  // card with printed text
  const cv=document.createElement('canvas');cv.width=1692;cv.height=1200;const g=cv.getContext('2d');
  g.drawImage(cardPaper.image,0,0,1692,1200);g.fillStyle='rgba(248,244,236,.35)';g.fillRect(0,0,1692,1200);
  g.strokeStyle='rgba(168,134,74,.75)';g.lineWidth=2;g.strokeRect(44,44,1604,1112);g.lineWidth=1;g.strokeRect(56,56,1580,1088);
  
  // Carta: "Nos casamos" (diseño B). En el celular solo se ve el centro de la carta (~680px), así que todo va apilado y angosto.
  const MAXW=640;
  const fit=(txt,font,px,max,min=20)=>{let p=px;g.font=font.replace('#',p);while(g.measureText(txt).width>max&&p>min){p-=2;g.font=font.replace('#',p)}return p};
  g.textAlign='center';
  g.fillStyle='#6E7A66';g.save();g.letterSpacing='11px';fit(cfg.std.toUpperCase(),'500 #px Inter',28,MAXW);g.fillText(cfg.std.toUpperCase(),846+5,330);g.restore();
  g.fillStyle='#A8864A';g.fillRect(846-60,364,120,2);
  g.font='150px "Great Vibes"';let nl=[cfg.nos];
  if(g.measureText(cfg.nos).width>MAXW){const w=cfg.nos.split(' ');let best=null;for(let i=1;i<w.length;i++){const a=w.slice(0,i).join(' '),b=w.slice(i).join(' ');const m=Math.max(g.measureText(a).width,g.measureText(b).width);if(!best||m<best[0])best=[m,a,b]}nl=[best[1],best[2]]}
  const np=Math.min(...nl.map(l=>fit(l,'#px "Great Vibes"',150,MAXW,90)));g.font=np+'px "Great Vibes"';
  const ny=nl.length>1?[490,610]:[540];nl.forEach((l,i)=>g.fillText(l,846,ny[i]));
  const y0=nl.length>1?720:680;
  g.fillStyle='#2F4A3A';g.save();g.letterSpacing='14px';fit(cfg.pareja.toUpperCase(),'400 #px "Cormorant Garamond"',56,MAXW);g.fillText(cfg.pareja.toUpperCase(),846+7,y0);g.restore();
  const [ln1,ln2]=cfg.cardLinea.split(' — ');
  fit(ln1,'italic 300 #px "Cormorant Garamond"',52,MAXW);g.fillText(ln1,846,y0+92);
  if(ln2){fit(ln2,'italic 300 #px "Cormorant Garamond"',52,MAXW);g.fillText(ln2,846,y0+160)}
  cv.toBlob(b=>{$('s1img').src=URL.createObjectURL(b)});const ct=new THREE.CanvasTexture(cv);ct.encoding=THREE.sRGBEncoding;ct.anisotropy=8;
  const cw=W*.84;
  card=new THREE.Mesh(new THREE.BoxGeometry(cw,cw*600/846,.004),[0,1,2,3].map(()=>new THREE.MeshStandardMaterial({color:0xF2EDE3})).concat([new THREE.MeshBasicMaterial({map:ct}),new THREE.MeshStandardMaterial({color:0xF2EDE3})]));
  card.castShadow=card.receiveShadow=true;card.userData.y0=P(0,70)[1]-cw*600/846/2;card.position.set(0,card.userData.y0,.003);
  env.add(card);
  // top flap: curls like paper when opening
  const fg=new THREE.ShapeGeometry(shapeOf([[0,0],[1248,0]].concat(edge.map(([x,y])=>[x,y+10]))),40);
  const pos=fg.attributes.position,uv=fg.attributes.uv,base=[];let dMax=0;
  for(let i=0;i<pos.count;i++){const x=pos.getX(i),d=H/2-pos.getY(i);base.push([x,d]);dMax=Math.max(dMax,d);uv.setXY(i,x/W+.5,1-d/H)}
  const bg2=fg.clone();const bu=bg2.attributes.uv;for(let i=0;i<pos.count;i++)bu.setXY(i,base[i][0]/W+.5,base[i][1]/dMax);
  flapPivot=new THREE.Group();flapPivot.position.set(0,H/2,.034);env.add(flapPivot);
  const ff=window.__ff=new THREE.Mesh(fg,new THREE.MeshBasicMaterial({map:closedT,side:THREE.FrontSide}));ff.castShadow=true;catcher(ff);
  const fb=new THREE.Mesh(bg2,new THREE.MeshBasicMaterial({map:flapBack,side:THREE.BackSide}));fb.castShadow=true;catcher(fb,THREE.BackSide);fb.children[0].position.z=0;
  flapPivot.add(ff,fb);
  window.__bend=(fa)=>{const a=fa*Math.PI,b=Math.sin(fa*Math.PI)*1.6/dMax;const P1=ff.geometry.attributes.position,P2=fb.geometry.attributes.position;
    for(let i=0;i<base.length;i++){const[x,d]=base[i];let y,z;if(b<1e-5){y=-d*Math.cos(a);z=d*Math.sin(a)}else{y=-(Math.sin(a+b*d)-Math.sin(a))/b;z=-(Math.cos(a+b*d)-Math.cos(a))/b}
      P1.setXYZ(i,x,y,z);P2.setXYZ(i,x,y,z)}
    P1.needsUpdate=P2.needsUpdate=true;ff.geometry.computeVertexNormals();fb.geometry.computeVertexNormals();ff.geometry.computeBoundingSphere();fb.geometry.computeBoundingSphere()};
  window.__bend(0);
  // wax seal
  seal=new THREE.Mesh(new THREE.PlaneGeometry(.42,.42*360/355,180,180),new THREE.MeshStandardMaterial({map:sealT,normalMap:sealN,normalScale:new THREE.Vector2(1.4,1.4),displacementMap:sealH,displacementScale:.04,transparent:true,alphaTest:.3,roughness:.38,metalness:.75}));
  seal.customDepthMaterial=new THREE.MeshDepthMaterial({depthPacking:THREE.RGBADepthPacking,map:sealT,alphaTest:.3,displacementMap:sealH,displacementScale:.04});
  seal.castShadow=true;seal.receiveShadow=true;seal.position.set(SEAL[0],SEAL[1],.036);env.add(seal);
  resize();$('load').classList.add('hide');setTimeout(()=>$('load').remove(),900);start=performance.now();requestAnimationFrame(loop);
});

function resize(){const w=innerWidth,h=innerHeight;document.documentElement.style.setProperty('--vh',h/100+'px');renderer.setSize(w,h,false);cam.aspect=w/h;
  const fitH=(H*1.6)/2/Math.tan(cam.fov*Math.PI/360),fitW=(W*1.06)/2/Math.tan(cam.fov*Math.PI/360)/cam.aspect;
  camBase=Math.max(fitH,fitW);cam.position.set(0,0,camBase);cam.updateProjectionMatrix();}
addEventListener('resize',resize);addEventListener('orientationchange',()=>setTimeout(resize,250));if(window.visualViewport)visualViewport.addEventListener('resize',resize);
document.querySelectorAll('.sec').forEach(se=>{let t=.2;se.querySelectorAll('.hw').forEach(sv=>{sv.querySelectorAll('path').forEach(pa=>{const L=pa.getTotalLength();const d=Math.min(.5,.14+L/16000);
  pa.style.setProperty('--l',L);pa.style.setProperty('--d',d+'s');pa.style.setProperty('--s',t+'s');t+=d*.6;});t+=.08});const k=[...document.querySelectorAll('.sec')].indexOf(se);secDur[k]=Math.max(t+.35,se.querySelector('.rv')?1.2:0)});

{const T=new Date(cfg.fecha).getTime(),cd=$('cd'),L=cfg.units;
 cd.innerHTML=L.map(l=>'<div class="cd"><b>0</b><i>'+l+'</i></div>').join('');const B=cd.querySelectorAll('b');
 const tick=()=>{let s=Math.max(0,Math.floor((T-Date.now())/1000));const v=[Math.floor(s/86400),Math.floor(s%86400/3600),Math.floor(s%3600/60),s%60];
   v.forEach((n,i)=>{const t=i?String(n).padStart(2,'0'):String(n);if(B[i].textContent!==t)B[i].textContent=t})};tick();setInterval(tick,1000);}



// interaction
let camBase=5;const ray=new THREE.Raycaster(),ndc=new THREE.Vector2();
let openT=0,down=null,tilt={x:0,y:0},tT={x:0,y:0},lift=0,lT=0,hold=0,holdStart=0,popped=false,popT=0,lastBuzz=0,start=0;
const buzz=p=>{try{navigator.vibrate&&navigator.vibrate(p)}catch(e){}};
const cvs=renderer.domElement;
cvs.addEventListener('pointerdown',e=>{
  ndc.set(e.clientX/innerWidth*2-1,-(e.clientY/innerHeight)*2+1);ray.setFromCamera(ndc,cam);
  down={x:e.clientX,y:e.clientY,seal:!popped&&introQ>.98&&seal&&ray.intersectObject(seal).length>0};
  if(down.seal){holdStart=performance.now();ring.style.opacity=1;buzz(8)}else if(e.pointerType!=='touch'){lT=1}
});
addEventListener('pointermove',e=>{if(!down||down.seal||e.pointerType==='touch')return;tT.y=Math.max(-.45,Math.min(.45,(e.clientX-down.x)*.006));tT.x=Math.max(-.4,Math.min(.4,(e.clientY-down.y)*.006))});
const up=()=>{if(down&&down.seal&&!popped){holdStart=0;hold=0;ring.style.opacity=0}down=null;tT={x:0,y:0};lT=0};
addEventListener('pointerup',up);addEventListener('pointercancel',up);


let vs=0,tvs=0,ty=null,introQ=0;const IL=()=>innerHeight,vmax=()=>innerHeight*(1+3.2+.45+5);
let lastInput=performance.now();['wheel','touchstart','pointerdown','keydown'].forEach(ev=>addEventListener(ev,()=>{lastInput=performance.now()},{passive:true}));
let auto=false,autoS=0,autoA=0,autoB=0,autoD=2300,autoEnd=0,paging=false,idx=0,acc=0,lockT=0;const inAt=[];
const invBase=()=>innerHeight*(1+3.2+.45);const ready=i=>inAt[i]&&performance.now()-inAt[i]>=(secDur[i]||0)*1000;
const push=d=>{const N=document.querySelectorAll('.sec').length;
  if(auto||performance.now()<autoEnd+500)return;const snap=(B,D)=>{auto=true;autoS=performance.now();autoA=vs;autoB=B;autoD=D};
  if(!paging&&Math.abs(d)>6){
    if(!popped){if(d>0&&vs<IL()-2)snap(IL(),1100);else if(d<0&&vs>2)snap(0,1000);return}
    if(d>0){if(performance.now()>=openT+1900)snap(invBase(),2300);return}
    if(vs>IL()+2)snap(IL(),1600);return}
  if(!paging){tvs=Math.max(0,Math.min(popped?invBase():IL(),tvs+d));if(popped&&tvs>=invBase()-1&&d>0){paging=true;idx=0;acc=0;lockT=performance.now()+600}return}
  if(performance.now()<lockT)return;acc+=d;
  if(acc>50){acc=0;if(idx<N-1&&ready(idx)){idx++;lockT=performance.now()+800}}
  else if(acc<-50){acc=0;if(idx>0){idx--;lockT=performance.now()+800}else{paging=false;tvs=vs=invBase();auto=true;autoS=performance.now();autoA=vs;autoB=IL();autoD=1600}}
  if(paging)tvs=invBase()+idx*innerHeight};
addEventListener('wheel',e=>{e.preventDefault();push(Math.max(-90,Math.min(90,e.deltaY*(e.deltaMode===1?40:1))))},{passive:false});
addEventListener('touchstart',e=>{ty=e.touches[0].clientY},{passive:true});
addEventListener('touchmove',e=>{if(ty==null||(down&&down.seal))return;const y=e.touches[0].clientY;if(!down||!down.moved)push((ty-y)*(ty-y<0?2.4:1.6));ty=y;e.preventDefault()},{passive:false});
addEventListener('touchend',()=>{ty=null});
addEventListener('keydown',e=>{const k={ArrowDown:120,ArrowUp:-120,PageDown:innerHeight*.8,PageUp:-innerHeight*.8,' ':innerHeight*.8}[e.key];if(k){e.preventDefault();push(k)}});
const ease=t=>t<.5?4*t*t*t:1-Math.pow(-2*t+2,3)/2,cl=t=>Math.max(0,Math.min(1,t));
const v=new THREE.Vector3();
function loop(now){
  requestAnimationFrame(loop);
  const t=(now-start)/1000;
  // hold to break seal
  if(holdStart&&!popped){hold=cl((now-holdStart)/1000);arc.style.strokeDashoffset=352*(1-hold);
    seal.scale.setScalar(1-.07*hold);seal.rotation.z=Math.sin(now*.09)*.05*hold;
    if(now-lastBuzz>140){buzz(Math.round(6+24*hold));lastBuzz=now}
    if(hold>=1){popped=true;popT=now;openT=now+500;holdStart=0;buzz([40,30,70]);ring.style.opacity=0;
      $('top').classList.add('hide');$('hint').textContent=cfg.pull;
      }}
  if(popped&&seal.visible){const k=cl((now-popT)/900),e=1-Math.pow(1-k,3);
    seal.position.set(SEAL[0]+e*.55,SEAL[1]+e*.9,.022+e*1.6);seal.rotation.set(-e*1.2,e*.6,e*2.2);seal.scale.setScalar(1+e*.25);
    seal.material.opacity=1-k*k;if(k>=1)seal.visible=false}
  // ring follows seal on screen
  if(!popped&&seal){seal.getWorldPosition(v);v.project(cam);ring.style.left=(v.x+1)/2*innerWidth+'px';ring.style.top=(1-v.y)/2*innerHeight+'px'}
  // scroll progress
  if(auto){const k=Math.min(1,(performance.now()-autoS)/autoD),e=k<.5?4*k*k*k:1-Math.pow(-2*k+2,3)/2;tvs=vs=autoA+(autoB-autoA)*e;if(k>=1){auto=false;autoEnd=performance.now();if(autoB>=invBase()-2){paging=true;idx=0;acc=0;lockT=performance.now()+700}}}else{const ih0=innerHeight,st=(tvs-vs)*.1,cap=vs<invBase()-2&&!paging&&st>0?ih0*.05:1e9;vs+=Math.max(-cap,Math.min(cap,st))}const ih=innerHeight;introQ=cl(vs/ih);const SY=Math.max(0,vs-ih);const envEnd=ih*3.2,p=popped?cl(SY/envEnd):0;
  {const qe=ease(introQ),ho=$('hola').style;ho.transform='translateY('+(-qe*ih*.45)+'px)';ho.opacity=1-cl(introQ*1.6);
   $('top').style.opacity=cl((introQ-.6)/.4);if(!popped)$('hint').textContent=introQ<.98?cfg.swipe:cfg.hold;
   window.__introShift=(1-qe);
   const hn=$('hint');hn.classList.toggle('intro',introQ<.05);hn.classList.toggle('nudge',!holdStart&&now-lastInput>3000&&p<.03);}
  {const fade=cl((SY-envEnd+ih*.05)/(ih*.25)),off=Math.max(0,SY-envEnd-ih*.45),inv=$('inv');
   if(fade>0&&card){const hw=card.geometry.parameters.width/2,hh=card.geometry.parameters.height/2,a=new THREE.Vector3(-hw,hh,0),b2=new THREE.Vector3(hw,-hh,0);
     card.localToWorld(a);card.localToWorld(b2);a.project(cam);b2.project(cam);const im=$('s1img').style;
     im.left=(a.x+1)/2*innerWidth+'px';im.top=(1-a.y)/2*innerHeight+'px';im.width=(b2.x-a.x)/2*innerWidth+'px';im.height=(a.y-b2.y)/2*innerHeight+'px';}
   inv.style.opacity=fade;inv.classList.toggle('on',fade>.5);$('track').style.transform='translateY('+(-off)+'px)';
   document.querySelectorAll('.sec').forEach((s,i)=>{const top=i*ih-off,on=fade>.6&&Math.abs(top)<ih*.55;if(on&&!s.classList.contains('in'))inAt[i]=performance.now();if(!on)inAt[i]=0;s.classList.toggle('in',on)});
   const N=document.querySelectorAll('.sec').length;$('ih').classList.toggle('on',paging&&idx<N-1&&ready(idx)&&Math.abs(off-idx*ih)<4);}
  $('hint').classList.toggle('hide',p>.03||(introQ>.15&&introQ<.95));
  const fa=openT?ease(cl((now-openT)/2000)):0;if(window.__bend&&fa!==window.__lastFa){window.__bend(fa);window.__lastFa=fa}flapPivot.position.z=.034-fa*.042;
  
  const cr=ease(cl(p/.5)),cf=ease(cl((p-.55)/.45));
  card.castShadow=cf<.05;
  {const yA=card.userData.y0+cr*H*.56,dFill=card.geometry.parameters.height/(2*Math.tan(cam.fov*Math.PI/360))*1.18,zF=cam.position.z-dFill-env.position.z;
   card.position.y=yA+(-env.position.y-yA)*cf;card.position.z=.003+(zF-.003)*cf;card.rotation.x=0;}
  card.renderOrder=cr>.6?2:0;
  // tilt / lift / idle float
  tilt.x+=(tT.x-tilt.x)*.08;tilt.y+=(tT.y-tilt.y)*.08;lift+=(lT-lift)*.08;
  env.rotation.x=(tilt.x+Math.sin(t*.7)*.03*(1-p))*(1-cf);env.rotation.y=(tilt.y+Math.sin(t*.5)*.04*(1-p))*(1-cf);
  env.position.z=lift*.35;env.position.y=-fa*H*.32-cr*H*.18-(window.__introShift||0)*2*cam.position.z*Math.tan(cam.fov*Math.PI/360)*.56;cam.position.z=camBase*(1+.08*fa-.08*cf);
  ground.material.opacity=.1-lift*.04;
  sun.position.set(-2.6+tilt.y*7+Math.sin(t*.4)*1.0*(1-lift),3.2-tilt.x*7+Math.cos(t*.3)*.6*(1-lift),3.2);
  renderer.render(scene,cam);
}
}

  // calendario: Android -> Google Calendar; iPhone/Mac -> archivo .ics (abre "Agregar al calendario")
  const calB=document.getElementById('cal');
  if(calB){const go=e=>{e.preventDefault();e.stopPropagation();beacon('/api/cal');const g=calB.dataset.g;if(/android/i.test(navigator.userAgent)&&g)window.open(g,'_blank');else window.location.href=calB.getAttribute('href')};
    calB.addEventListener('click',go);calB.addEventListener('pointerdown',e=>e.stopPropagation());calB.addEventListener('touchstart',e=>e.stopPropagation(),{passive:true});}
  // música de fondo: solo suena si el invitado la activa; se pausa si la página no está visible
  const au=document.getElementById('bgm'),mb=document.getElementById('mute');let want=false;
  let fadeId=0;
  // iOS ignora au.volume: el fade es solo cosmético y la pausa se hace siempre al final
  const fade=(to)=>{const id=++fadeId;const step=()=>{if(id!==fadeId)return;au.volume=Math.max(0,Math.min(1,au.volume+(to>au.volume?.05:-.1)));if(Math.abs(au.volume-to)>.06)setTimeout(step,50);else au.volume=to};step();if(!to)setTimeout(()=>{if(id===fadeId)au.pause()},350)};
  const play=()=>{try{au.volume=0}catch(e){}const p=au.play();(p&&p.then?p:Promise.resolve()).then(()=>fade(.55)).catch(()=>{want=false;mb.classList.remove('on')})};
  if(au&&mb){au.addEventListener('error',()=>mb.classList.add('off'));
    let lastT=0;mb.addEventListener('pointerdown',e=>{e.stopPropagation();e.preventDefault();const now2=performance.now();if(now2-lastT<350)return;lastT=now2;want=!want;mb.classList.toggle('on',want);if(want)play();else fade(0)});
    mb.addEventListener('touchstart',e=>e.stopPropagation(),{passive:true});
    const vis=()=>{if(document.hidden)au.pause();else if(want)play()};
    document.addEventListener('visibilitychange',vis);addEventListener('pagehide',()=>au.pause());}
  return () => {
    try{au&&au.pause()}catch(e){}
    try{document.removeEventListener('visibilitychange',vis)}catch(e){}
    alive = false;
    try { renderer.domElement.remove(); renderer.dispose(); } catch (e) {}
    listeners.forEach(([t, f, o]) => window.removeEventListener(t, f, o));
  };
}
