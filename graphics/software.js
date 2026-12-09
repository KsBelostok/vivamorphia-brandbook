import * as THREE from 'three';
const temp=new THREE.Vector3(), normalM=new THREE.Matrix3(), norm=new THREE.Vector3();
export function prepareSoftware(pivot){
 pivot.updateMatrixWorld(true);
 const data=[],faces=[],lut=new Map();
 pivot.traverse(o=>{
  if(!o.isMesh)return;
  const g=o.geometry,ps=g.getAttribute('position'),ns=g.getAttribute('normal'),cs=g.getAttribute('color'),ix=g.index;
  const m=Array.isArray(o.material)?o.material[0]:o.material, tint=m.color??{r:1,g:1,b:1};
  if(!ps)return;
  const map=new Int32Array(ps.count);normalM.getNormalMatrix(o.matrixWorld);
  const cell=.037;
  for(let i=0;i<ps.count;i++){
   temp.fromBufferAttribute(ps,i).applyMatrix4(o.matrixWorld);
   if(ns)norm.fromBufferAttribute(ns,i).applyNormalMatrix(normalM);else norm.set(0,0,1);
   const id=[Math.round(temp.x/cell),Math.round(temp.y/cell),Math.round(temp.z/cell),Math.round(norm.x*2),Math.round(norm.y*2),Math.round(norm.z*2)].join(',');
   let dst=lut.get(id);
   if(dst===undefined){dst=data.length/9;lut.set(id,dst);
    data.push(temp.x,temp.y,temp.z,norm.x,norm.y,norm.z,tint.r*(cs?cs.getX(i):1),tint.g*(cs?cs.getY(i):1),tint.b*(cs?cs.getZ(i):1));
   }map[i]=dst;
  }
  for(let i=0;i<(ix?.count??ps.count);i+=3){const a=map[ix?ix.getX(i):i],b=map[ix?ix.getX(i+1):i+1],c=map[ix?ix.getX(i+2):i+2];
    if(a!==b&&b!==c&&a!==c)faces.push(a,b,c);
  }
 });
 pivot.userData.softMesh={vertices:new Float32Array(data),indices:new Uint32Array(faces),projected:new Float32Array(data.length/9*6)};
}
export class Software3D{
 constructor(canvas){this.canvas=canvas;this.ctx=canvas.getContext('2d',{alpha:true});this.when=-1000;this.matrix=new THREE.Matrix4();this.normal=new THREE.Matrix3();this.colorLut=new Uint8Array(4096);
  for(let i=0;i<4096;i++){const x=i/2048;const lin=x/(1+x*.37);this.colorLut[i]=Math.round(255*Math.min(1,lin<=.00313?12.92*lin:1.055*Math.pow(lin,1/2.4)-.055));}
 }
 setPixelRatio(){}
 setSize(w,h){const s=Math.min(1,(w<760?350:555)/w,370/h);this.w=this.canvas.width=Math.max(1,Math.round(w*s));this.h=this.canvas.height=Math.max(1,Math.round(h*s));this.img=this.ctx.createImageData(this.w,this.h);this.depth=new Float32Array(this.w*this.h);}
 render(scene,camera){
  const now=performance.now();if(now-this.when<39||!this.img)return;this.when=now;
  const W=this.w,H=this.h,C=this.img.data,D=this.depth,L=this.colorLut;C.fill(0);D.fill(1e8);
  const focal=H/(2*Math.tan(camera.fov*Math.PI/360));
  for(const ob of scene.children){
   const d=ob.userData.softMesh;if(!ob.visible||!d)continue;
   ob.updateMatrix(); const M=ob.matrix.elements,N=this.normal.getNormalMatrix(ob.matrix).elements,P=d.projected,V=d.vertices,I=d.indices;
   for(let i=0,k=0;i<V.length;i+=9,k+=6){
    const x=V[i],y=V[i+1],z=V[i+2];
    const px=x*M[0]+y*M[4]+z*M[8]+M[12],py=x*M[1]+y*M[5]+z*M[9]+M[13];
    const depth=camera.position.z-(x*M[2]+y*M[6]+z*M[10]+M[14]);
    if(depth<.12){P[k+2]=-1;continue;}
    const sc=focal/depth;P[k]=W*.5+px*sc;P[k+1]=H*.5-(py-camera.position.y)*sc;P[k+2]=depth;
    const nx=V[i+3]*N[0]+V[i+4]*N[3]+V[i+5]*N[6],ny=V[i+3]*N[1]+V[i+4]*N[4]+V[i+5]*N[7],nz=V[i+3]*N[2]+V[i+4]*N[5]+V[i+5]*N[8];
    const inv=1/Math.hypot(nx,ny,nz)||1,main=Math.abs((nx*-.41+ny*.47+nz*.78)*inv),rim=Math.max(0,(nx*.49+ny*.22-nz*.84)*inv);
    const diff=.49+1.6*main+.38*rim,glint=.10*Math.pow(main,14);
    P[k+3]=V[i+6]*diff+glint;P[k+4]=V[i+7]*diff+glint*.93;P[k+5]=V[i+8]*diff+glint*.85;
   }
   for(let i=0;i<I.length;i+=3){
    const a=I[i]*6,b=I[i+1]*6,c=I[i+2]*6,ax=P[a],ay=P[a+1],az=P[a+2],bx=P[b],by=P[b+1],bz=P[b+2],cx=P[c],cy=P[c+1],cz=P[c+2];
    if(az<0||bz<0||cz<0)continue;
    const dx1=bx-ax,dy1=by-ay,dx2=cx-ax,dy2=cy-ay,area=dx1*dy2-dy1*dx2;
    if(Math.abs(area)<.20)continue;
    const inv=1/area,x0=Math.max(0,Math.ceil(Math.min(ax,bx,cx)-.5)),x1=Math.min(W-1,Math.floor(Math.max(ax,bx,cx)-.5)),y0=Math.max(0,Math.ceil(Math.min(ay,by,cy)-.5)),y1=Math.min(H-1,Math.floor(Math.max(ay,by,cy)-.5));
    const dux=dy2*inv,dvx=-dy1*inv;
    for(let y=y0;y<=y1;y++){
     const ty=y+.5-ay,tx=x0+.5-ax;
     let u=(tx*dy2-ty*dx2)*inv,v=(dx1*ty-dy1*tx)*inv, idx=y*W+x0;
     for(let x=x0;x<=x1;x++,idx++,u+=dux,v+=dvx){
      const w=1-u-v;if(u<0||v<0||w<0)continue;
      const z=az*w+bz*u+cz*v;if(z>=D[idx])continue;D[idx]=z;
      const q=idx*4;
      C[q]=L[Math.min(4095,Math.round((P[a+3]*w+P[b+3]*u+P[c+3]*v)*2048))];
      C[q+1]=L[Math.min(4095,Math.round((P[a+4]*w+P[b+4]*u+P[c+4]*v)*2048))];
      C[q+2]=L[Math.min(4095,Math.round((P[a+5]*w+P[b+5]*u+P[c+5]*v)*2048))];C[q+3]=255;
     }
    }
   }
  }
  this.ctx.putImageData(this.img,0,0);
 }
}
