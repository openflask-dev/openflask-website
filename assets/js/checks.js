// "See what every agent is doing": the dashboard's task panel for one task, played as it runs. Each step appears as it
// starts, running, then settles with its verdict, as the panel shows it live: the build, the code check, a review that
// asks for changes, the second round, the approval, and the pull request. The task, times and costs are an example.
{
document.querySelectorAll('.gates').forEach((root)=>{
const panel=root.querySelector('.panel-job');
const still=matchMedia('(prefers-reduced-motion: reduce)').matches;
const el=(tag,cls,...kids)=>{const e=document.createElement(tag);if(cls)e.className=cls;e.append(...kids);return e};
// [step, role, round, verdict, tone, summary, events, time, cost so far]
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
// The panel keeps one height; the steps scroll inside it, always down to the newest, as the dashboard follows a live run.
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
