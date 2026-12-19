const extra=document.querySelector('.extra'),main=document.querySelector('main');
const original=extra.textContent;
extra.onclick=()=>{
 const open=main.classList.toggle('expanded');
 const video=main.querySelector('video');
 if(open&&video)video.pause();
 extra.textContent=open?(video?'К тизеру':'К кадрам'):original;
 extra.setAttribute('aria-expanded',String(open))
};

const reel=main.querySelector('.reel');
if(reel){
 const dialog=document.querySelector('dialog'),slot=reel.parentElement;
 const frames=Array.from(reel.children);
 let index=0,timer;
 function step(direction){
  const next=(index+direction+frames.length)%frames.length;
  if(frames[next].naturalWidth){
   frames[index].classList.remove('visible');
   frames[next].classList.add('visible');
   index=next
  }
  schedule()
 }
 function schedule(){
  clearTimeout(timer);
  if(!document.hidden&&!main.classList.contains('expanded')){
   timer=setTimeout(()=>step(1),5200)
  }
 }
 const arrows=[-1,1].map(direction=>{
  const button=document.createElement('button');
  button.type='button';
  button.className='frame-arrow '+(direction<0?'prev':'next');
  button.setAttribute('aria-label',direction<0?'Предыдущий кадр':'Следующий кадр');
  button.onclick=()=>step(direction);
  return button
 });
 slot.append(...arrows);
 document.addEventListener('keydown',event=>{
  if(event.altKey||event.metaKey||event.ctrlKey||main.classList.contains('expanded'))return;
  if(event.key!=='ArrowLeft'&&event.key!=='ArrowRight')return;
  event.preventDefault();
  step(event.key==='ArrowLeft'?-1:1)
 });
 frames[0].classList.add('visible');
 schedule();
 document.addEventListener('visibilitychange',schedule);
 extra.addEventListener('click',schedule);
 let touch=null,swiped=false;
 reel.addEventListener('pointerdown',e=>{
  if(!e.isPrimary){touch=null;schedule();return}
  swiped=false;
  if(e.pointerType!=='touch')return;
  clearTimeout(timer);
  touch={id:e.pointerId,x:e.clientX,y:e.clientY};
  reel.setPointerCapture(e.pointerId)
 });
 reel.addEventListener('pointercancel',()=>{
  touch=null;
  schedule()
 });
 reel.addEventListener('pointerup',e=>{
  if(!touch||touch.id!==e.pointerId)return;
  const dx=e.clientX-touch.x,dy=e.clientY-touch.y;
  touch=null;
  swiped=Math.abs(dx)>=32&&Math.abs(dx)>Math.abs(dy)*1.3;
  if(swiped)step(dx<0?1:-1);
  else schedule()
 });
 reel.onclick=e=>{
  if(swiped&&e.detail){swiped=false;return}
  if(dialog.open)return dialog.close();
  dialog.append(reel,...arrows);
  dialog.showModal();
  reel.setAttribute('aria-label','Закрыть просмотр')
 };
 dialog.querySelector('button').onclick=()=>dialog.close();
 dialog.onclose=()=>{
  slot.append(reel,...arrows);
  reel.setAttribute('aria-label','Развернуть кадры фильма');
  reel.focus({preventScroll:true})
 }
}
