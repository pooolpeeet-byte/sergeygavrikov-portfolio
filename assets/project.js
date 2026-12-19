const extra=document.querySelector('.extra'),main=document.querySelector('main');
const original=extra.textContent;
extra.onclick=()=>{
 const open=main.classList.toggle('expanded');
 const video=main.querySelector('video');
 if(open&&video)video.pause();
 extra.textContent=open?(video?'К тизеру':'К кадрам'):original;
 extra.setAttribute('aria-expanded',String(open))
};
