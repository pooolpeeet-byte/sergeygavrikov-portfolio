// Preserve episode names and offer the address if a link is hidden in the browser.
(()=>{
 const links=[...document.querySelectorAll('a[href^="https://dzen.ru/"]')];
 if(!links.length)return;
 const items=links.map(link=>{
  const button=document.createElement('button');
  button.type='button';
  button.className=link.className;
  const title=link.textContent.replace('↗','').trim();
  button.append(title);
  const icon=document.createElement('span');
  icon.textContent=' ⧉';
  button.append(icon);
  button.title='Скопировать ссылку на Дзен';
  button.setAttribute('aria-label',title+' — скопировать ссылку на Дзен');
  const url=link.href;
  button.onclick=async()=>{
   try{
    await navigator.clipboard.writeText(url);
    icon.textContent=' ✓';
    setTimeout(()=>icon.textContent=' ⧉',1800)
   }catch{window.prompt('Скопируйте ссылку на Дзен',url)}
  };
  return {link,button}
 });
 function refresh(){
  for(const {link,button} of items){
   const style=getComputedStyle(link);
   const hidden=style.display==='none'||style.visibility==='hidden'||style.opacity==='0';
   if(hidden&&!button.isConnected)link.after(button);
   if(!hidden&&button.isConnected)button.remove()
  }
 }
 const observer=new ResizeObserver(refresh);
 items.forEach(({link})=>observer.observe(link));
 window.addEventListener('pageshow',refresh);
 refresh()
})();
