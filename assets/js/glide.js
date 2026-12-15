// The dashboard's glide (see features.css). It belongs to its section after the hero, under that section's heading, but on
// the first screen it is lifted into the hero, to just under the hero's text. As the page scrolls the lift shrinks, so
// the dashboard passes over the heading and lands under it while the heading is in view, where it reads as its title.
// The hero's background fades into the page's dark at the same time.
{
// What the first view waits for before it is shown: the fonts and, on a screen that shows it, the first dashboard screenshot
// (at most 1.5 seconds), so the page fades in whole and nothing arrives after it.
const reveal=()=>{document.documentElement.classList.remove('glide-wait');requestAnimationFrame(()=>requestAnimationFrame(()=>{const s=document.querySelector('.dash-shot');if(s){s.classList.add('shown');setTimeout(()=>s.classList.add('settled'),1200)}}))};
const firstView=()=>{
 const img=document.querySelector('.dash-shot img'), wide=!matchMedia('(max-width: 760px)').matches;
 const parts=[document.fonts?.ready??Promise.resolve(),wide&&img?(img.decode?img.decode():Promise.resolve()).catch(()=>{}):Promise.resolve()];
 return Promise.race([Promise.all(parts),new Promise((r)=>setTimeout(r,1500))])};
const hero=document.querySelector('.hero'), section=document.querySelector('.dashshow');
const frame=section?.querySelector('.dash-frame'), heading=section?.querySelector('.head'), note=hero?.querySelector('.note'), header=document.querySelector('.top');
if(hero&&section&&frame&&heading&&note&&!matchMedia('(prefers-reduced-motion: reduce)').matches&&!matchMedia('(max-width: 760px)').matches){
 let lift=0, until=1, queued=false;
 const top=()=>header?header.offsetHeight:0;
 // Measured without the lift: how far up the dashboard goes, and over how much scrolling it comes down.
 const measure=()=>{
  const was=frame.style.transform;frame.style.transform='none';
  const k=parseFloat(getComputedStyle(document.documentElement).fontSize)/16;   // above Full HD the page is scaled, and so are these distances
  const place=frame.getBoundingClientRect().top+scrollY, below=note.getBoundingClientRect().bottom+scrollY+56*k;
  const buttons=hero.querySelector('.cta').getBoundingClientRect().bottom+scrollY+20*k;
  const title=heading.getBoundingClientRect().top+scrollY;
  frame.style.transform=was;
  // Just under the hero's text. On a short screen it comes up further, so that 110px of it shows, but never over the buttons.
  lift=Math.max(0,place-below,Math.min(place-(innerHeight-110*k),place-buttons));
  // Landed early: when the heading's top is a little above the middle of the screen, so the heading and its text are read
  // as they come up, not after. At a steady pace, and never faster than the page, so it never moves back down the screen.
  until=Math.max(lift*1.05+1,title-innerHeight*.45)};
 const ease=(t)=>t*t*(3-2*t);
 const move=()=>{
  queued=false;
  const done=Math.min(1,Math.max(0,scrollY/until));
  section.style.setProperty('--lift',(lift*(1-done)).toFixed(1)+'px');
  // The hero's background is gone after 40% of a screen of scrolling.
  hero.style.setProperty('--show',ease(1-Math.min(1,scrollY/(innerHeight*.4))).toFixed(3))};
 const ask=()=>{if(!queued){queued=true;requestAnimationFrame(move)}};
 measure();move();
 addEventListener('scroll',ask,{passive:true});
 addEventListener('resize',()=>{measure();ask()});
 // The fonts change the hero's height, so the first place is set once they are in (or after a second at most), and only
 // then are the heading and the dashboard shown: they appear where they belong instead of jumping there.
 const ready=()=>{measure();move();reveal()};
 firstView().then(ready);
}
// Without the glide (reduced motion, or a page without these parts) the section is shown as it is.
else firstView().then(reveal);
}
