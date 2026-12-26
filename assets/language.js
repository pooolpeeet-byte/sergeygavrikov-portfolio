(()=>{
 const en=document.documentElement.lang==='en';
 const alternate=document.querySelector('link[hreflang="'+(en?'ru':'en')+'"]');
 if(!alternate)return;
 const local=location.pathname.startsWith('/view/')?'/view':'';
 if(!local&&location.pathname==='/'&&!location.search&&!location.hash){
  try{if(localStorage.getItem('sg-language')==='en')return location.replace('/en/')}catch{}
 }
 const tools=document.querySelector('.tools'),header=document.querySelector('main header');
 if(!tools&&!header)return;
 const nav=document.createElement('nav');
 nav.className='languages';
 nav.setAttribute('aria-label',en?'Language':'Язык');
 for(const lang of ['ru','en']){
  if(lang==='en')nav.append(' / ');
  const current=lang===document.documentElement.lang;
  const item=document.createElement(current?'b':'a');
  item.textContent=lang.toUpperCase();
  item.lang=lang;
  if(current)item.setAttribute('aria-current','page');
  else{
   item.hreflang=lang;
   item.href=local+new URL(alternate.href).pathname+location.search+location.hash;
   item.addEventListener('click',()=>{try{localStorage.setItem('sg-language',lang)}catch{}});
  }
  nav.append(item);
 }
 if(tools)tools.insertBefore(nav,tools.querySelector('#theme'));
 else header.insertBefore(nav,header.querySelector('.extra'));
})();
