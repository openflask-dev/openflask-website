// The header: the phone menu button, and closing the Products dropdown (second tap, Escape, a tap elsewhere).
{
const top=document.querySelector('.top'), toggle=top?.querySelector('.nav-toggle');
if(toggle){
 const set=(open)=>{top.classList.toggle('open',open);toggle.setAttribute('aria-expanded',String(open))};
 toggle.addEventListener('click',()=>set(!top.classList.contains('open')));
 top.querySelectorAll('.nav a').forEach((a)=>a.addEventListener('click',()=>set(false)));
 addEventListener('keydown',(e)=>{if(e.key==='Escape'){set(false);document.activeElement?.blur?.()}});
 addEventListener('resize',()=>{if(innerWidth>760)set(false)});
}
const trigger=top?.querySelector('.nav-trigger');
if(trigger){
 let was=false;
 trigger.addEventListener('pointerdown',()=>{was=trigger.closest('.nav-item').matches(':focus-within')});
 trigger.addEventListener('click',()=>{if(was)trigger.blur()});
}
}
