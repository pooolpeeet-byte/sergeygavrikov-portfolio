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
 let index=0;
 function advance(){
  if(document.hidden||main.classList.contains('expanded'))return;
  const next=(index+1)%frames.length;
  if(!frames[next].naturalWidth)return;
  frames[next].classList.add('visible');
  frames[index].classList.remove('visible');
  index=next
 }
 frames[0].classList.add('visible');
 setInterval(advance,5200);
 reel.onclick=()=>{
  if(dialog.open)return dialog.close();
  dialog.append(reel);
  dialog.showModal();
  reel.setAttribute('aria-label','Закрыть просмотр')
 };
 dialog.querySelector('button').onclick=()=>dialog.close();
 dialog.onclose=()=>{
  slot.append(reel);
  reel.setAttribute('aria-label','Развернуть кадры фильма');
  reel.focus({preventScroll:true})
 }
}
