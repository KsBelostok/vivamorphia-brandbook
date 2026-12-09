(()=>{
 const root=document.documentElement;
 const cover=document.querySelector('.cover');
 const title=document.querySelectorAll('.masthead h1 span');
 const measures=document.querySelectorAll('.cover-measure span');
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 let geometry=[],frame=0,distance=1,previousY=window.scrollY,holdUntil=0;
 const exactTop=()=>cover.getBoundingClientRect().bottom+window.scrollY;
 function paint(){
  frame=0;
  let p=window.scrollY>=distance-2?1:Math.max(0,Math.min(1,window.scrollY/distance));
  if(reduced.matches)p=p<.45?0:1;
  root.dataset.galleryReady=String(p>=1);
  p=p*p*(3-2*p);
  root.style.setProperty('--intro-progress',p.toFixed(4));
  root.style.setProperty('--logo-progress',Math.max(.82,p).toFixed(4));
  for(let i=0;i<title.length;i++){
   const [x,y,s]=geometry[i]||[0,0,1];
   title[i].style.transform=p===1?'none':`translate(${x*(1-p)}px,${y*(1-p)}px) scale(${1+(s-1)*(1-p)})`;
  }
 }
 function measure(){
  title.forEach(el=>el.style.transform='none');
  geometry=[...title].map((el,i)=>{
   const a=el.getBoundingClientRect(),b=measures[i].getBoundingClientRect();
   return [b.left-a.left,b.top+window.scrollY-a.top,parseFloat(getComputedStyle(measures[i]).fontSize)/parseFloat(getComputedStyle(el).fontSize)];
  });
  distance=Math.max(1,Math.round(exactTop()));
  previousY=window.scrollY;
  paint();
 }
 window.galleryMayScroll=()=>window.scrollY>=distance*(reduced.matches?.45:1)-2&&root.dataset.galleryReady==='true';
 addEventListener('scroll',()=>{
  let y=window.scrollY;
  if(!reduced.matches&&previousY<distance-1&&y>=distance-.5&&
     y<distance+innerHeight*.63&&!location.hash){
   holdUntil=performance.now()+165;
   if(Math.abs(y-distance)>1){scrollTo({top:distance,behavior:'instant'});y=distance;}
  }
  previousY=y;
  if(!frame)frame=requestAnimationFrame(paint);
 },{passive:true});
 addEventListener('wheel',e=>{
  if(e.ctrlKey||e.metaKey||!e.cancelable)return;
  if(e.deltaY>0 && performance.now()<holdUntil && Math.abs(scrollY-distance)<3){
   e.preventDefault();e.stopImmediatePropagation();
  }
 },{passive:false,capture:true});
 addEventListener('resize',measure);
 reduced.addEventListener?.('change',paint);
 document.fonts?.ready.then(measure);
 measure();root.dataset.coverReady='true';
})();
