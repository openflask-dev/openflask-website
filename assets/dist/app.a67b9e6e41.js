window.DASHBOARD_TABS=[{"view": "chat", "name": "Chat", "shot": true, "box": [10.807, 1.569, 3.823, 4.183]}, {"view": "live", "name": "Live", "shot": true, "box": [14.769, 1.569, 3.509, 4.183]}, {"view": "work", "name": "Streams", "shot": true, "box": [18.417, 1.569, 5.507, 4.183]}, {"view": "workflows", "name": "Workflows", "shot": true, "box": [24.062, 1.569, 6.517, 4.183]}, {"view": "schedules", "name": "Schedule", "shot": true, "box": [30.718, 1.569, 5.934, 4.183]}, {"view": "queue", "name": "Queue", "shot": true, "box": [36.791, 1.569, 4.621, 4.183]}, {"view": "pipelines", "name": "Pipelines", "shot": true, "box": [41.552, 1.569, 5.833, 4.183]}, {"view": "skills", "name": "Skills", "shot": true, "box": [47.524, 1.569, 4.151, 4.183]}, {"view": "agents", "name": "Agents", "shot": true, "box": [51.814, 1.569, 4.891, 4.183]}, {"view": "repos", "name": "Repos", "shot": true, "box": [56.845, 1.569, 4.53, 4.183]}];
{
const shot=document.querySelector('.dash-shot'), tabs=window.DASHBOARD_TABS||[];
if(shot&&tabs.length){
const nav=shot.querySelector('.dash-tabs'), still=matchMedia('(prefers-reduced-motion: reduce)').matches;
const shown=tabs.filter((t)=>t.shot);
let current='live', timer=0, visible=false, touched=false, front=shot.querySelector('img');
{const first=front,done=()=>shot.classList.add('loaded');
 if(first.complete&&first.naturalWidth)done();else{first.addEventListener('load',done,{once:true});first.addEventListener('error',done,{once:true});setTimeout(done,8000)}}
const src=(view)=>`assets/img/dashboard/${view}.webp`;
const SIZES='(min-width: 1920px) 83.33vw, (min-width: 1680px) 1600px, 95vw';
const setSrc=(img,view)=>{img.sizes=SIZES;img.srcset=`assets/img/dashboard/${view}-1440.webp 1440w, assets/img/dashboard/${view}.webp 2880w`;img.src=src(view)};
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
{
document.querySelectorAll('.gates').forEach((root)=>{
const panel=root.querySelector('.panel-job');
const still=matchMedia('(prefers-reduced-motion: reduce)').matches;
const el=(tag,cls,...kids)=>{const e=document.createElement(tag);if(cls)e.className=cls;e.append(...kids);return e};
const STEPS=[
 ['build','builder',1,'done','pass','Added the signature header and a verification helper for merchants.',['prompt · task','done · $0.12'],'14:24:01',.12],
 ['check-code','check',1,'pass','pass','go test ./... passed · secret scan clean · protected paths untouched',['idle · succeeded'],'14:29:43',.12],
 ['review','reviewer',1,'changes','fail','Old merchants still verify SHA-1: keep both headers for one release.',['1 finding · must fix'],'14:35:26',.18],
 ['build','builder',2,'done','pass','Sent both signatures behind a per-merchant setting.',['prompt · findings','done · $0.07'],'14:41:09',.25],
 ['check-code','check',2,'pass','pass','go test ./... passed · secret scan clean · protected paths untouched',['idle · succeeded'],'14:46:52',.25],
 ['review','reviewer',2,'approve','pass','The finding is handled.',['no findings'],'14:52:35',.29]];
const head=el('div','dtop'), meta=el('span','num'), title=el('h4','','Sign webhooks with HMAC-SHA256');
head.append(meta,title);
const run=el('div','runbar'), runState=el('span','status');
run.append(el('span','n','Run 1'),el('b','','standard'),runState);
const list=el('div','dsteps');
panel.replaceChildren(head,el('div','dbody',run,list));
const minutes=[6,11,17,23,28,34];
const set=(state,cost,mins,tone)=>{
 meta.textContent=`6c13b9f4 · ${state} · $${cost.toFixed(2)} · ${mins}m · asked by Tom Okafor`;
 runState.textContent=`${state} · $${cost.toFixed(2)}`;run.className='runbar '+tone};
const card=([stage,role,round,verdict,tone,said,events,time],live)=>{
 const v=el('span','verdict '+(live?'run':tone),live?'running…':verdict);
 const top=el('div','dhead',el('b','',stage),el('span','role',role+(round>1?` · round ${round}`:'')),v,el('time','',time));
 const body=live?[]:[el('div','said',said),el('div','ev',...events.map((e)=>el('span','',e)))];
 return el('div','dstep'+(live?' pending':''),top,...body)};
const wait=(ms)=>new Promise((r)=>setTimeout(r,ms));
const follow=()=>list.scrollTo({top:list.scrollHeight,behavior:still?'auto':'smooth'});
let turn=0, visible=false, started=false;
const play=async()=>{
 const mine=++turn;list.replaceChildren();set('build',0,0,'go');
 for(const [i,s] of STEPS.entries()){
  if(still){list.append(card(s));continue}
  const live=card(s,true);list.append(live);follow();set(s[0],i?STEPS[i-1][8]:0,minutes[i]-3,'go');
  await wait(1500);if(mine!==turn)return;
  live.replaceWith(card(s));follow();set(s[0],s[8],minutes[i],'go');
  await wait(700);if(mine!==turn)return}
 set('ready',.29,40,'pass');
 list.append(el('div','dready',el('b','','Pull request #196 opened'),el('span','','acme/payments-api · ready for you to merge')));follow();
 if(!still){await wait(6000);if(mine===turn&&visible)play()}};
if(still)play();
new IntersectionObserver(([e])=>{visible=e.isIntersecting;if(visible&&!started&&!still){started=true;play()}},{threshold:.3}).observe(root);
});
}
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