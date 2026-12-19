// Shared by the dashboard, works, biography and film pages.
(()=>{
 const style=document.createElement('style');
 style.textContent=`
 @media (prefers-reduced-motion: no-preference) {
  @view-transition { navigation: auto; }
  ::view-transition { background:#f6f6f2 }
  html[data-theme=dark]::view-transition { background:#141414 }
  ::view-transition-group(root) { animation:none }
  ::view-transition-image-pair(root) { isolation:isolate }
  ::view-transition-old(root) { mix-blend-mode:normal; animation:sg-leave 140ms ease-in both }
  ::view-transition-new(root) { mix-blend-mode:normal; animation:sg-enter 180ms ease-out 140ms both }
  @keyframes sg-leave { from{opacity:1} to{opacity:0} }
  @keyframes sg-enter { from{opacity:0} to{opacity:1} }
  @supports not (view-transition-name: root) {
   body { animation:sg-enter 180ms ease-out both }
  }
 }`;
 document.head.append(style);
})();

function portfolioGrid(W,V,overview=false){
 const compact=innerWidth<1200||V<655||innerWidth/V<1.26;
 const flow=compact&&!overview;
 const single=flow&&innerWidth<680;
 const medium=flow?innerWidth>=1020&&innerWidth<1200:W/V>=.7&&W/V<1.32;
 const vertical=flow?innerWidth<1200:W/V<1.32;
 const wide=!compact&&!vertical;
 const nx=single?20:medium?30:vertical?20:wide?42:40;
 const ny=medium?29:vertical?48:24;
 const step=Math.max(1,flow?W/(nx+(single?1.5:2)):Math.min(wide?(W-24)/nx:W/(nx+2),(V-40)/(ny+1)));
 const y=flow?52:(V-ny*step+Math.max(0,40-step))/2;
 const H=flow?Math.max(V,Math.ceil(y+ny*step+step)):V;
 return {W,H,vertical,medium,nx,ny,step,x:(W-nx*step)/2,y,flow,single,compact}
}

(()=>{
 const page=document.querySelector('main[data-grid]');
 if(!page)return;
 const kind=page.dataset.grid;
 const svg=()=>{
  const el=document.createElementNS('http://www.w3.org/2000/svg','svg');
  el.setAttribute('aria-hidden','true');el.classList.add('guides');
  document.body.append(el);
  return el
 };
 const back=svg(),front=svg();
 const px=n=>n+'px';
 function layout(){
  const W=document.documentElement.clientWidth,V=innerHeight;
  const {step:s,x,y,nx,ny,flow}=portfolioGrid(W,V);
  const rows=flow?Math.max(6,Math.floor((V-y-8)/s)):ny;
  const tracks=(count,n)=>Array.from({length:n},(_,i)=>px(s*(Math.round((i+1)*count/n)-Math.round(i*count/n)))).join(' ');
  const set=(name,value)=>page.style.setProperty('--'+name,value);
  const units=n=>Math.ceil(n/s);
  let head=units(kind==='works'&&W<=700?55:kind==='film'?Math.min(48,V*.07):55);
  if(kind==='works'&&!flow)head=2;
  let foot=kind==='film'?units(Math.min(32,V*.052)):units(W<520?88:52);
  if(kind==='about'&&W<=800)foot=units(W<400?116:90);
  const compact=matchMedia('(max-width:980px),(max-height:660px),(max-aspect-ratio:6/5)').matches;
  const stack=W<=V;
  document.body.style.paddingTop=px(y);
  document.body.style.paddingBottom=px(flow?8:Math.max(0,V-y-ny*s-.1));
  set('width',px(nx*s));set('height',px(rows*s));set('step',px(s));
  set('head',px(head*s));set('foot',px(foot*s));
  let panels='header,footer';
  if(kind==='film'){
   const cols=Math.round(nx*(compact?.43:.4));
   const mid=rows-head-foot,hero=compact?mid:Math.round(mid*.62);
   const gallery=stack?Math.ceil(hero/2):hero;
   const bar=Math.max(1,Math.round(46/s));
   set('split',px(cols*s));set('intro',px(Math.floor(hero/2)*s));
   set('bar',px(bar*s));set('strip',px(Math.max(1,Math.round(gallery*.18))*s));
   if(page.querySelector('.teaser-slot')){
    const intro=page.querySelector('.shift-intro');
    const narrow=intro&&stack&&W<=600;
    if(intro){
     const copy=page.querySelector('.synopsis');
     if(narrow){
      if(copy.parentNode===intro)intro.after(copy);
      panels+=',.synopsis';
      set('summary',px(Math.ceil((W<350?112:100)/s)*s));
     }else if(copy.parentNode!==intro)intro.querySelector('h1').after(copy)
    }
    const top=narrow?Math.min(14,Math.round(hero*.48)):stack?Math.min(Math.round(nx*.78),Math.round(hero*.59)):hero;
    const poster=Math.min(Math.round(top*1060/1500),stack?Math.floor(nx*.56):Math.floor(nx*.32));
    if(stack)set('intro',px(top*s));
    else set('split',px((Math.max(cols,poster+Math.ceil(nx*.175))+2)*s));
    set('poster',px(poster*s));
    panels+=',.poster,.teaser-slot';
   }else set('shots',tracks(stack?nx:nx-cols,page.querySelectorAll('.strip button').length));
   set('rows',[head,hero,...(compact?[]:[mid-hero]),foot].map(n=>px(n*s)).join(' '));
   panels+=',.intro,.stage,.bar,.strip,.more,.detail';
   if(!compact)panels+=',.format-copy';
   if(page.classList.contains('expanded')&&stack)panels='header,footer,.info';
  }else if(kind==='works'){
   const cols=W<=700?1:W<=980?2:3;
   const cardWidth=Math.ceil(nx/cols)*s;
   const pad=W<=700?14:Math.min(W*.0125,V*.019);
   const card=flow?units((cardWidth-2*pad)*9/16+2*pad+152):Math.floor((rows-head)/(6/cols));
   set('cards',tracks(nx,cols));set('card-height',px(card*s));
   set('cover',px(Math.min((cardWidth-2*pad)*9/16,card*s-2*pad-78)));
   panels+=',section a';
  }else{
   set('split',px(Math.round(nx*.57)*s));
   set('article','0px');set('bio','auto');
   if(W<=800)set('bio',px(units(page.querySelector('section').getBoundingClientRect().height)*s));
   set('article',px(Math.max(rows-head-foot,units(page.querySelector('article').getBoundingClientRect().height))*s));
   panels+=',article section,aside,.shot,figcaption';
  }
  const H=Math.max(V,document.body.offsetHeight);
  for(const el of [back,front]){el.setAttribute('width',W);el.setAttribute('height',H)}
  let grid='',edges='',cross='';
  for(let i=-Math.floor(x/s);x+i*s<=W;i++)grid+='M'+(x+i*s)+' 0V'+H;
  for(let i=-Math.floor(y/s);y+i*s<=H;i++)grid+='M0 '+(y+i*s)+'H'+W;
  const points=new Set(),arm=Math.min(8,s*.19);
  for(const el of page.querySelectorAll(panels)){
   const r=el.getBoundingClientRect();
   if(!r.width||!r.height)continue;
   const snap=(v,o)=>o+Math.round((v-o)/s)*s;
   const l=snap(r.left,x),t=snap(r.top+scrollY,y),right=snap(r.right,x),bottom=snap(r.bottom+scrollY,y);
   edges+='M'+l+' '+t+'H'+right+'V'+bottom+'H'+l+'Z';
   for(const a of [l,right])for(const b of [t,bottom])points.add(a+','+b)
  }
  for(const p of points){
   const [a,b]=p.split(',').map(Number);
   cross+='M'+(a-arm)+' '+b+'h'+2*arm+'M'+a+' '+(b-arm)+'v'+2*arm
  }
  back.innerHTML='<path stroke="var(--grid)" d="'+grid+'"/>';
  front.innerHTML='<path fill="none" stroke="var(--line)" stroke-width="1.2" d="'+edges+'"/><path stroke="var(--mark)" stroke-width="'+Math.min(2,arm*.35)+'" d="'+cross+'"/>';
 }
 layout();
 document.fonts.ready.then(layout);
 addEventListener('load',layout);
 addEventListener('resize',layout);
 const slot=page.querySelector('.teaser-slot');
 if(slot){
  // Рамку задаёт ячейка, которая остаётся в сетке при развороте видео.
  const refresh=()=>requestAnimationFrame(layout);
  for(const event of ['fullscreenchange','webkitfullscreenchange']){
   document.addEventListener(event,refresh)
  }
  slot.querySelector('video')?.addEventListener('webkitendfullscreen',refresh);
  new ResizeObserver(refresh).observe(slot);
 }
 new MutationObserver(layout).observe(page,{attributes:true,attributeFilter:['class']});
})();

// The studio depth masks belong only to the dark portrait.
document.addEventListener('DOMContentLoaded',()=>{
 const photo=document.querySelector('.content.photo');
 if(!photo)return;
 const sea=new Image();
 sea.alt='Сергей Гавриков';
 sea.className='sea';
 sea.src='assets/portrait-light.webp';
 const style=document.createElement('style');
 style.textContent=`
 html[data-theme=dark] .photo>.sea,html[data-theme=light] .photo>:not(.sea){display:none}
 .photo>.sea{pointer-events:none;transform-origin:49% 53%;transition:transform .65s cubic-bezier(.22,.6,.35,1)}
 .photo>.sea-person{clip-path:polygon(10% 100%,16% 91%,24% 83%,25% 77%,29% 75%,28% 68%,33% 57%,32% 42%,35% 33%,41% 28%,49% 25%,57% 28%,63% 34%,68% 43%,66% 59%,82% 61%,88% 65%,87% 72%,92% 78%,97% 90%,99% 100%)}
 .photo>.sea-face{mask-image:radial-gradient(ellipse 17% 24% at 49% 54%,black 24%,transparent 100%)}
 @media(prefers-reduced-motion:reduce){.photo>.sea{transition:none;transform:none!important}}
 `;
 document.head.append(style);
 const person=sea.cloneNode(),face=sea.cloneNode();
 person.classList.add('sea-person');
 face.classList.add('sea-face');
 person.alt=face.alt='';
 photo.append(sea,person,face);
 const reset=()=>{for(const layer of [sea,person,face])layer.style.removeProperty('transform')};
 photo.addEventListener('pointermove',e=>{
  if(document.documentElement.dataset.theme!=='light')return;
  e.stopImmediatePropagation();
  if(e.pointerType!=='mouse'||e.buttons||matchMedia('(prefers-reduced-motion: reduce)').matches)return reset();
  const r=photo.getBoundingClientRect();
  const x=(e.clientX-r.left)/r.width*2-1,y=(e.clientY-r.top)/r.height*2-1;
  const tilt=`perspective(1100px) rotateY(${x*.85}deg) rotateX(${-y*.6}deg) scale(1.022)`;
  sea.style.transform=`translate(${-x*.38}%,${-y*.25}%) ${tilt}`;
  person.style.transform=`translate(${x*.21}%,${y*.14}%) ${tilt}`;
  face.style.transform=`translate(${x*.49}%,${y*.33}%) ${tilt}`;
 },true);
 photo.addEventListener('pointerleave',reset);
 photo.addEventListener('pointercancel',reset);
 window.addEventListener('blur',reset);
});
