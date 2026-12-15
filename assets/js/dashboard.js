// The dashboard section: the real dashboard's screenshots, one per tab. Clicking a tab in the picture shows that tab;
// left alone, it moves through the tabs by itself while it is on screen, and stops for good once someone clicks.
{
const shot=document.querySelector('.dash-shot'), tabs=window.DASHBOARD_TABS||[];
if(shot&&tabs.length){
const nav=shot.querySelector('.dash-tabs'), still=matchMedia('(prefers-reduced-motion: reduce)').matches;
const shown=tabs.filter((t)=>t.shot);
let current='live', timer=0, visible=false, touched=false, front=shot.querySelector('img');
// The placeholder (see dashboard.css) stays until the first screenshot has arrived; after 8 seconds it goes either way.
{const first=front,done=()=>shot.classList.add('loaded');
 if(first.complete&&first.naturalWidth)done();else{first.addEventListener('load',done,{once:true});first.addEventListener('error',done,{once:true});setTimeout(done,8000)}}
const src=(view)=>`assets/img/dashboard/${view}.webp`;
const SIZES='(min-width: 1920px) 83.33vw, (min-width: 1680px) 1600px, 95vw';
// Each screenshot comes in two sizes, so a screen that shows it at 1x does not download the 2x picture.
const setSrc=(img,view)=>{img.sizes=SIZES;img.srcset=`assets/img/dashboard/${view}-1440.webp 1440w, assets/img/dashboard/${view}.webp 2880w`;img.src=src(view)};
// The other tabs load once the section is near, so the page itself is not slowed down.
const preload=()=>shown.forEach((t)=>{const i=new Image();setSrc(i,t.view)});
const show=(view)=>{
 if(view===current)return;current=view;
 const t=tabs.find((x)=>x.view===view);
 const next=document.createElement('img');setSrc(next,view);next.width=1440;next.height=765;next.alt=`OpenFlask's dashboard, ${t.name} tab.`;
 next.className='out';shot.insertBefore(next,nav);
 const swap=()=>{requestAnimationFrame(()=>{next.classList.remove('out');front.classList.add('out');const old=front;front=next;setTimeout(()=>old.remove(),400)})};
 next.decode?next.decode().then(swap,swap):swap();
 nav.querySelectorAll('button').forEach((b)=>b.setAttribute('aria-pressed',String(b.dataset.view===view)))};
for(const t of tabs){
 const b=document.createElement('button');b.type='button';b.dataset.view=t.view;
 const [x,y,w,h]=t.box;Object.assign(b.style,{left:x+'%',top:y+'%',width:w+'%',height:h+'%'});
 b.setAttribute('aria-label',t.shot?`Show the ${t.name} tab`:`${t.name} (not shown here)`);
 b.setAttribute('aria-pressed',String(t.view===current));
 if(!t.shot)b.disabled=true;
 b.onclick=()=>{touched=true;clearInterval(timer);show(t.view)};
 nav.appendChild(b)}
const cycle=()=>{clearInterval(timer);if(still||touched||!visible)return;
 timer=setInterval(()=>{const i=shown.findIndex((t)=>t.view===current);show(shown[(i+1)%shown.length].view)},5000)};
let loaded=false;
new IntersectionObserver(([e])=>{visible=e.isIntersecting;if(visible&&!loaded){loaded=true;preload()}cycle()},{threshold:.3,rootMargin:'200px 0px 0px 0px'}).observe(shot);
}
}
