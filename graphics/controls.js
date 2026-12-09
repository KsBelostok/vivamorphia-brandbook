(()=>{
const items=[
 ['gladiolus','Гладиолус','Гранат','#8A233A','#762a29'],
 ['kangaroo','Лапа кенгуру','Тёмный лес','#244633','#35664b'],
 ['dahlia','Георгин','Винная роза','#94334E','#793047'],
 ['orchid','Орхидея','Ночной фиолетовый','#542B82','#633787'],
 ['calla','Калла','Тёмная медь','#A05A32','#86441e'],
 ['anthurium','Антуриум','Чернила','#233B65','#305686']
];
const stories=[
 'По легенде мастерской, этот гладиолус нашли в букете после последнего танца. Его тёмно-красные лепестки стали нашим цветом для афиш, когда хочется сказать что-то громко, но без блеска.',
 'Если верить нашей легенде, «лапу кенгуру» вырастили из семечка, которое флористка нашла в кармане старого пальто. В бархатных кончиках мы увидели зелень леса после дождя. Её берём для спокойного фона и матовой упаковки.',
 'В нашей легенде георгин распустился в мастерской в день, когда у нас закончилась розовая бумага. Обошлись винным оттенком лепестков: он мягче граната и хорош там, где текст звучит почти как записка от руки.',
 'По легенде, орхидея раскрывается в витрине только после того, как в магазине выключат свет. Её густой фиолетовый оставляем для вечерних кадров: он добавляет глубину, не превращая тёмный фон в сплошной чёрный.',
 'В нашей истории калла выросла рядом со старой медной лейкой и будто переняла её тёплый блеск. На наших макетах медный работает так же: тонкая линия или край упаковки заметнее, чем целый блестящий фон.',
 'По легенде мастерской, антуриум коснулся края чернильницы, и синий проступил по прожилкам. Этот оттенок используем, когда нужен почти чёрный фон, но хочется оставить в нём немного цвета.'
];
const notes=[
 'На гранатовом постере свет проходит по краю лепестка, а заголовок остаётся на тёмном участке. Так фактура привлекает взгляд, но не мешает читать.',
 'Для публикации оставляем тонкий силуэт справа, а слева даём тёмно-зелёному фону пространство. Даже в маленькой ленте ветка читается как рисунок.',
 'На постере можно показать не весь цветок, а крупный бархатный сгиб. Винный оттенок останется узнаваемым даже без привычной цветочной формы.',
 'Фиолетовый лучше раскрывается рядом с чёрным. На экране сайта оставляем один светлый край лепестка, а фантазийный силуэт достраивается из тени.',
 'Медный оттенок хорошо работает на детали: подсвеченном крае лепестка, тонкой линии или тиснении. Рядом с матовым чёрным он даёт тепло без глянца.',
 'Для сайта чернильный становится фоном, а не ярким пятном. Приближаем изгиб лепестка справа и оставляем слева спокойное место для надписи.'
];
const $=s=>document.querySelector(s),stage=$('#stage'),tints=[...document.querySelectorAll('.tint')],fallback=$('#fallback');
let n=0,f=0,phase=0,format='poster'; const safe=x=>(x+items.length)%items.length;
const formats={
 poster:{name:'Витринный постер',detail:'В витрине постер читают на ходу. Крупный заголовок первым ловит взгляд, а цветок в выбранном оттенке добавляет глубину, не споря с текстом.'},
 web:{name:'Заставка сайта',detail:'На первом экране цветок крупным планом задаёт настроение. Справа остаётся главный образ, слева достаточно места для заголовка и короткого приглашения.'},
 social:{name:'Публикация',detail:'В ленте должен сразу читаться силуэт. Один цветок и короткая фраза дают заметный акцент, а свободные края помогают ничего не потерять при обрезке.'}
};
// Keep each possible text's height in the layout, but expose only the active copy.
const formatCopies = new Map();
for (const [selector, field] of [['#format-title','name'], ['#format-detail','detail']]) {
 const original=$(selector), slot=document.createElement('div');
 slot.className='format-slot format-slot--'+field; original.before(slot);
 for (const [id, data] of Object.entries(formats)) {
  const node=id==='poster'?original:original.cloneNode(false);
  if(id!=='poster')node.removeAttribute('id');
  node.textContent=data[field];node.dataset.copyFormat=id;slot.append(node);
 }
 formatCopies.set(field,[...slot.children]);
}
function showFormatCopy(v) {
 for (const nodes of formatCopies.values()) for (const node of nodes) {
  const active=node.dataset.copyFormat===v;
  node.classList.toggle('is-current',active);
  node.setAttribute('aria-hidden',String(!active));
 }
}
showFormatCopy('poster');
function setFormat(v){
 const f=formats[v], [key,,palette,hex]=items[n];format=v;$('#display').dataset.format=v;
 showFormatCopy(v);
 $('#color-name').textContent=palette;$('#hex').textContent=hex;
 $('#format-swatch').style.setProperty('--format-color',hex);
 $('#mock-flower').src='./art-'+key+'-'+v+'.webp';
 $('#mock-flower').alt=f.name+' · '+palette;
 document.querySelectorAll('.tabs button').forEach(el=>el.setAttribute('aria-pressed',el.dataset.format===v));
}
function go(by){
 if(!(window.galleryMayScroll?.()??true))return;
 const next=safe(n+by);if(next===n)return;
 n=next;phase+=by;f=1-f;
 let [key,flower,palette,hex,tint]=items[n];
 tints[f].style.setProperty('--wash',tint);
 tints[f].classList.add('is-in');tints[1-f].classList.remove('is-in');
 document.documentElement.style.setProperty('--active',hex);
 $('#flower').textContent=flower;$('#palette img').src='./heading-'+key+'.webp';$('#palette img').alt=palette;$('#story-hex').textContent=hex;$('#story').textContent=stories[n];$('#field-note').textContent=notes[n];
 $('#counter').textContent=(n+1)+' / '+items.length;

 fallback.src='./'+key+'.webp';$('#fallback-left').src='./'+items[safe(n-1)][0]+'.webp';$('#fallback-right').src='./'+items[safe(n+1)][0]+'.webp';
 if(!stage.classList.contains('has-model')&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
  fallback.animate([{transform:'translateX('+(Math.sign(by)*24)+'%) scale(.64)',opacity:.35},{transform:'translateX(0) scale(.94)',opacity:1}],{duration:420,easing:'cubic-bezier(.15,.68,.18,1)'});
 }
 setFormat(format);
 document.dispatchEvent(new CustomEvent('flower-change',{detail:{n,phase}}));
}
let wheel=0,wheelAt=-900,previousWheel=-900,introWheelAt=-900;
const galleryAllowed=()=>window.galleryMayScroll?.()??true;
window.addEventListener('wheel',e=>{
 if(e.ctrlKey||e.metaKey)return;
 const t=performance.now();
 if(!galleryAllowed()||t-introWheelAt<155)introWheelAt=t;
},{passive:true,capture:true});
stage.addEventListener('wheel',e=>{
 if(e.ctrlKey||e.metaKey)return;
 const t=performance.now(),delta=(Math.abs(e.deltaX)>Math.abs(e.deltaY)?e.deltaX:e.deltaY)*(e.deltaMode===1?20:1);
 if(!delta)return;
 if(!galleryAllowed()||t-introWheelAt<155){wheel=0;return;}
 if(t-previousWheel>160)wheel=0;previousWheel=t;
 e.preventDefault();
 if(t-wheelAt<590)return;
 wheel+=delta;if(Math.abs(wheel)>=28){go(Math.sign(wheel));wheel=0;wheelAt=t;}
},{passive:false});
let pointer=null;
stage.addEventListener('pointerdown',e=>{if(!galleryAllowed()||!e.isPrimary||e.button!==0)return;pointer=[e.clientX,e.clientY];stage.setPointerCapture?.(e.pointerId);});
stage.addEventListener('pointerup',e=>{if(!pointer)return;let dx=e.clientX-pointer[0],dy=e.clientY-pointer[1];pointer=null;if(Math.abs(dx)>30&&Math.abs(dx)>Math.abs(dy)*1.1)go(dx<0?1:-1);});
stage.addEventListener('pointercancel',()=>pointer=null);
stage.addEventListener('keydown',e=>{if(galleryAllowed()&&(e.key==='ArrowRight'||e.key==='ArrowLeft')){e.preventDefault();go(e.key==='ArrowRight'?1:-1);}});
$('#next').onclick=()=>go(1);$('#prev').onclick=()=>go(-1);
const dlg=$('#art-dialog');
$('#mock').onclick=()=>{const image=$('#mock-flower');$('#large-art').src=image.currentSrc||image.src;$('#large-art').alt=image.alt;dlg.showModal();};
dlg.addEventListener('click',e=>{if(e.target===dlg)dlg.close()});
document.querySelectorAll('.tabs button').forEach(el=>el.onclick=()=>setFormat(el.dataset.format));
window.flowerGallery={items,stage,get state(){return {n,phase}}}; document.documentElement.dataset.controlsReady="true";
})();
