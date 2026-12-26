(()=>{
 const box=document.querySelector('.film-player'),get=s=>box.querySelector(s);
 const video=get('video'),panel=get('.transport'),toggle=get('.toggle'),volume=get('.volume'),expand=get('.expand'),range=get('input');
 const format=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0');
 function icon(button,title,path){
  button.title=title;
  button.setAttribute('aria-label',title);
  button.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+path+'"/></svg>'
 }
 function state(){
  const full=document.fullscreenElement===box||document.webkitFullscreenElement===box;
  if(video.paused)icon(toggle,(document.documentElement.lang==='en'?'Play':'Воспроизвести'),'M6 4L20 12 6 20Z');
  else icon(toggle,(document.documentElement.lang==='en'?'Pause':'Пауза'),'M8 4V20M16 4V20');
  icon(volume,video.muted?(document.documentElement.lang==='en'?'Unmute':'Включить звук'):(document.documentElement.lang==='en'?'Mute':'Выключить звук'),'M3 9H7L12 5V19L7 15H3Z '+(video.muted?'M16 9L22 15M22 9L16 15':'M15 8Q19 12 15 16M18 5Q25 12 18 19'));
  icon(expand,full?(document.documentElement.lang==='en'?'Exit full screen':'Выйти из полноэкранного режима'):(document.documentElement.lang==='en'?'Full screen':'На весь экран'),full?'M3 9H9V3M15 3V9H21M3 15H9V21M15 21V15H21':'M3 9V3H9M15 3H21V9M3 15V21H9M15 21H21V15')
 }
 function sync(){
  if(!Number.isFinite(video.duration))return;
  range.max=video.duration;
  range.value=video.currentTime;
  range.style.setProperty('--at',100*video.currentTime/video.duration+'%');
  get('output').textContent=format(video.currentTime);
  get('.duration').textContent=format(video.duration);
  range.setAttribute('aria-valuetext',format(video.currentTime)+(document.documentElement.lang==='en'?' of ':' из ')+format(video.duration))
 }
 let timer;
 function reveal(){
  clearTimeout(timer);
  box.classList.add('show');
  timer=setTimeout(()=>box.classList.remove('show'),3200)
 }
 toggle.onclick=()=>video.paused?video.play().catch(()=>{if(matchMedia('(hover:none)').matches)reveal()}):video.pause();
 volume.onclick=()=>{video.muted=!video.muted};
 range.oninput=()=>{video.currentTime=+range.value;sync()};
 expand.onclick=async()=>{
  if(document.fullscreenElement)await document.exitFullscreen();
  else if(document.webkitFullscreenElement)document.webkitExitFullscreen();
  else if(box.requestFullscreen)await box.requestFullscreen();
  else if(box.webkitRequestFullscreen)box.webkitRequestFullscreen();
  else video.webkitEnterFullscreen()
 };
 video.addEventListener('click',e=>{
  if(e.pointerType==='touch'||matchMedia('(hover:none)').matches)reveal();
  else toggle.click()
 });
 box.addEventListener('pointerdown',e=>{if(e.pointerType==='touch')reveal()});
 function point(e){
  if((e.type==='mousemove'||e.pointerType==='mouse')&&!box.classList.contains('pointing'))box.classList.add('pointing')
 }
 // A page can open underneath a stationary cursor.
 if(!window.PointerEvent){
  box.addEventListener('mousemove',point);
  box.addEventListener('mouseleave',()=>box.classList.remove('pointing'));
 }
 window.addEventListener('pagehide',()=>box.classList.remove('show','pointing'));
 window.addEventListener('blur',()=>box.classList.remove('show','pointing'));
 box.addEventListener('pointermove',point);
 box.addEventListener('pointerleave',e=>{
  if(e.pointerType==='mouse'){
   box.classList.remove('show','pointing');
  }
 });
 for(const type of ['play','pause','volumechange'])video.addEventListener(type,state);
 for(const type of ['loadedmetadata','timeupdate','durationchange'])video.addEventListener(type,sync);
 for(const type of ['fullscreenchange','webkitfullscreenchange'])document.addEventListener(type,state);
 state();sync();
 video.controls=false;
 panel.hidden=false;
})();
