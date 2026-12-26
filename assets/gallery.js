(()=>{
 const reel=document.querySelector('.reel');
 if(!reel)return;
 const main=reel.closest('main'),frames=Array.from(reel.querySelectorAll('img'));
 const count=frames.length,output=main.querySelector('figcaption output');
 const reduce=matchMedia('(prefers-reduced-motion: reduce)');
 let index=0,timer,drag=null,settling=false;
 const at=offset=>frames[(index+offset+count)%count];
 function schedule(){
  clearTimeout(timer);
  if(!document.hidden&&!main.classList.contains('expanded')&&!drag&&!settling)
   timer=setTimeout(()=>change(1),5200)
 }
 function select(delta){
  index=(index+delta+count)%count;
  frames.forEach((f,i)=>{
   f.classList.toggle('visible',i===index);
   f.setAttribute('aria-hidden',i!==index)
  });
  for(const f of [at(1),at(-1)]){
   if(!f.dataset.src)continue;
   f.fetchPriority='low';
   f.src=f.dataset.src;
   delete f.dataset.src
  }
  if(output)output.textContent=[index+1,count].map(n=>String(n).padStart(2,'0')).join(' / ')
 }
 function change(delta){
  if(drag||settling)return;
  if(at(delta).naturalWidth)select(delta);
  schedule()
 }
 const arrows=[-1,1].map(delta=>{
  const b=document.createElement('button');
  b.type='button';
  b.className='frame-arrow '+(delta<0?'prev':'next');
  b.setAttribute('aria-label',delta<0?(document.documentElement.lang==='en'?'Previous frame':'Предыдущий кадр'):(document.documentElement.lang==='en'?'Next frame':'Следующий кадр'));
  b.onclick=()=>change(delta);
  return b
 });
 reel.append(...arrows);
 document.addEventListener('keydown',e=>{
  if(e.altKey||e.metaKey||e.ctrlKey||main.classList.contains('expanded'))return;
  if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
   e.preventDefault();change(e.key==='ArrowLeft'?-1:1)
  }
 });
 function paint(dx){
  for(const n of [-1,0,1]){
   const f=at(n);
   f.style.opacity='1';
   f.style.transform='translate3d('+(n*drag.width+dx)+'px,0,0)'
  }
 }
 function finish(cancel){
  if(!drag)return;
  const {dx,width,moving}=drag;
  drag=null;
  if(!moving)return schedule();
  const delta=!cancel&&at(dx<0?1:-1).naturalWidth&&Math.abs(dx)>Math.min(width*.2,64)?-Math.sign(dx):0;
  settling=true;
  const animations=[-1,0,1].map(n=>at(n).animate([
   {transform:'translateX('+(n*width+dx)+'px)'},
   {transform:'translateX('+((n-delta)*width)+'px)'}
  ],{duration:reduce.matches?0:220,easing:'cubic-bezier(.2,.7,.25,1)',fill:'forwards'}));
  Promise.allSettled(animations.map(a=>a.finished)).then(()=>{
   animations.forEach(a=>a.cancel());
   select(delta);
   for(const f of frames){f.style.removeProperty('opacity');f.style.removeProperty('transform')}
   void reel.offsetWidth;
   reel.classList.remove('dragging');
   settling=false;schedule()
  })
 }
 reel.addEventListener('pointerdown',e=>{
  if(!e.isPrimary){finish(true);return}
  if(settling||e.pointerType==='mouse'||e.target.closest('button'))return;
  clearTimeout(timer);
  drag={id:e.pointerId,x:e.clientX,y:e.clientY,width:reel.clientWidth,dx:0,moving:false};
  reel.setPointerCapture(e.pointerId)
 });
 reel.addEventListener('pointermove',e=>{
  if(!drag||drag.id!==e.pointerId)return;
  const x=e.clientX-drag.x,y=e.clientY-drag.y;
  if(!drag.moving){
   if(Math.abs(x)<5)return;
   if(Math.abs(y)>Math.abs(x))return finish(true);
   drag.moving=true;
   reel.classList.add('dragging')
  }
  drag.dx=Math.max(-drag.width,Math.min(drag.width,x));
  paint(drag.dx)
 });
 for(const type of ['pointerup','pointercancel','lostpointercapture']){
  reel.addEventListener(type,e=>{if(drag?.id===e.pointerId)finish(type!=='pointerup')})
 }
 document.addEventListener('visibilitychange',schedule);
 main.querySelector('.extra')?.addEventListener('click',schedule);
 select(0);schedule()
})();
