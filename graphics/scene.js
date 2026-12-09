import * as THREE from 'three';
import {GLTFLoader} from './GLTFLoader.js';
import {Software3D,prepareSoftware} from './software.js';
const {items,stage}=window.flowerGallery;
let canvas=document.querySelector('#canvas'); const msg=document.querySelector('#stage-message');
const motion=matchMedia('(prefers-reduced-motion: reduce)');
// Centered flowers keep their authored front view. Turn only with distance
// along the carousel arc, in sync with the flower moving into depth.
function carouselPose(distance){
 const t=Math.max(0,Math.min(1,(Math.abs(distance)-.12)/.93));
 const turn=t*t*(3-2*t), side=Math.sign(distance);
 return [turn*.15,-side*turn*1.24,-side*turn*.19];
}
let renderer,software=false;
try {renderer=new THREE.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'low-power'});}
catch {
 const fallback=canvas.cloneNode(false); canvas.replaceWith(fallback);canvas=fallback;
 try {renderer=new Software3D(canvas);if(!renderer.ctx)renderer=null;else software=true;}
 catch {renderer=null;}
 if(!renderer)msg.textContent='3D недоступно в этом браузере. Можно листать рендеры цветов.';
}
document.documentElement.dataset.renderer=software?'software-3d':renderer?'webgl':'images';
if(renderer){
 renderer.setPixelRatio(Math.min(1.7,devicePixelRatio));renderer.outputColorSpace=THREE.SRGBColorSpace;
 renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.42;
 const scene=new THREE.Scene(), camera=new THREE.PerspectiveCamera(33,1,.1,65);camera.position.set(0,.15,9.3);
 const hemi=new THREE.HemisphereLight('#f7d8d0','#3d2937',2.45);scene.add(hemi);
 function light(c,s,x,y,z){const l=new THREE.DirectionalLight(c,s);l.position.set(x,y,z);scene.add(l);}
 light('#fff3ef',2.5,-4,5,7);light('#ffc4b2',1.45,3,2,-5);light('#eaeaff',.85,4,0,4);
 const loader=new GLTFLoader(),sets=items.map(()=>({status:'idle'}));
 const loopDelta=(x,i)=>((i-x+3003)%6)-3;
 let {n,phase:dest}=window.flowerGallery.state,t=dest,visible=true,isSmall=false,waiting=false;
 function resize(){const w=stage.clientWidth,h=stage.clientHeight;if(!w||!h)return;camera.aspect=w/h;camera.updateProjectionMatrix();renderer.setSize(w,h,false);isSmall=w<760;}
 new ResizeObserver(resize).observe(stage);resize();
 new IntersectionObserver(([e])=>visible=e.isIntersecting,{rootMargin:'15%'}).observe(stage);
 function status(){let s=sets[n].status;stage.classList.toggle('has-model',s==='ready'); document.documentElement.dataset.modelState=s;msg.textContent=s==='failed'?'3D не загрузилось. Показываю рендер.':s==='ready'?'':'Загружаю 3D…';}
 function ensure(i){
  const o=sets[i];if(o.status!=='idle')return;
  o.status='loading';
  loader.load('./'+items[i][0]+'.glb', data=>{
    const mesh=data.scene,box=new THREE.Box3().setFromObject(mesh),ctr=box.getCenter(new THREE.Vector3()),sz=box.getSize(new THREE.Vector3());
    if(!Number.isFinite(sz.y)||sz.y<=0){o.status='failed';status();return;}
    mesh.position.sub(ctr);
    const pivot=new THREE.Group(), normalized=new THREE.Group();normalized.add(mesh);pivot.add(normalized);
    normalized.scale.setScalar(3.9/Math.max(sz.y,sz.x*1.03));if(software)prepareSoftware(pivot);pivot.visible=false;scene.add(pivot);
    o.object=pivot;o.status='ready';status();
   },undefined,()=>{o.status='failed';status();});
 }
 function prefetch(){
  clearTimeout(waiting);
  waiting=setTimeout(()=>{if(!navigator.connection?.saveData){ensure((n+1)%6);ensure((n+5)%6);}},550);
 }
 ensure(n);status();prefetch();
 document.addEventListener('flower-change',e=>{n=e.detail.n;dest=e.detail.phase;ensure(n);status();prefetch();});
 canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();stage.classList.remove('has-model');msg.textContent='3D остановилось. Можно листать рендеры.';});
 canvas.addEventListener('webglcontextrestored',status);
 let last=0;
 function draw(now){
  requestAnimationFrame(draw);if(!visible)return;
  const dt=Math.min(.06,(now-last)/1000||.016);last=now;t=motion.matches?dest:THREE.MathUtils.damp(t,dest,5.8,dt);
  const gap=isSmall?2.45:3.98;
  for(let i=0;i<sets.length;i++){
    const o=sets[i].object;if(!o)continue;
    const d=loopDelta(t,i), strength=1-Math.min(1,Math.abs(d)/1.7),scale=.54+.48*strength;
    o.visible=Math.abs(d)<1.55 && sets[n].status==='ready';
    o.position.set(d*gap+(isSmall?0:.35), -.13-Math.abs(d)*.34, -Math.abs(d)*2.65);
    const centerBoost=(isSmall?.065:.105)*Math.max(0,1-Math.abs(d)*1.25);
    o.scale.setScalar(scale*(isSmall?.83:1)*(1+centerBoost));
    o.rotation.set(...carouselPose(d));
  }
  document.documentElement.dataset.activeFlower=items[n][0];
  renderer.render(scene,camera);
 }
 requestAnimationFrame(draw);
}
