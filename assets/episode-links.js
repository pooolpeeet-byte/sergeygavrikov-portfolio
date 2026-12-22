// Keep direct navigation available when the original link is hidden.
(()=>{
 const links=[...document.querySelectorAll('a[href^="https://dzen.ru/"]')];
 if(!links.length)return;
 const items=links.map(link=>{
  const button=document.createElement('button');
  button.type='button';
  button.className=link.className;
  button.setAttribute('role','link');
  button.append(...Array.from(link.childNodes,node=>node.cloneNode(true)));
  const url=link.href;
  button.onclick=()=>{
   if(link.target==='_blank')window.open(url,'_blank','noopener');
   else window.location.assign(url)
  };
  return {link,button}
 });
 function refresh(){
  for(const {link,button} of items){
   const style=getComputedStyle(link);
   const inheritedHidden=link.closest('.journal')&&getComputedStyle(link.parentElement).visibility==='hidden';
   const hidden=style.display==='none'||(style.visibility==='hidden'&&!inheritedHidden)||style.opacity==='0';
   if(hidden&&!button.isConnected)link.after(button);
   if(!hidden&&button.isConnected)button.remove()
  }
 }
 const observer=new ResizeObserver(refresh);
 items.forEach(({link})=>observer.observe(link));
 if(document.querySelector('.journal'))new MutationObserver(refresh).observe(document.documentElement,{attributes:true,attributeFilter:['class']});
 window.addEventListener('pageshow',refresh);
 refresh()
})();
