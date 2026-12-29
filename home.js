/* the evening, night and morning scene on the home page */
{
const c=document.querySelector('.curb'),s=c.querySelector('.stage'),still=matchMedia('(prefers-reduced-motion: reduce)');
const k=(p,a,b)=>{const t=Math.min(1,Math.max(0,(p-a)/(b-a)));return t*t*(3-2*t)};
const set=(n,v)=>s.style.setProperty(n,typeof v==='number'?v.toFixed(3):v);
const move=()=>{
  const p=still.matches?0:Math.min(1,Math.max(0,-c.getBoundingClientRect().top/(c.offsetHeight-s.offsetHeight)));
  const n=k(p,.1,.34),d=1-k(p,.86,.94);
  set('--n',n);set('--e',1-n);set('--m',k(p,.73,.85));
  /* the headlights pass, and once they're gone so is the garbage */
  set('--g',k(p,.6,.66));set('--l',k(p,.4,.43)*(1-k(p,.68,.72)));set('--mx',(100-150*k(p,.4,.7)).toFixed(1)+'%');
  set('--d',d);set('--dv',d>.02?'visible':'hidden');
  [1-k(p,.13,.21),k(p,.21,.29)*(1-k(p,.69,.76)),k(p,.77,.85)].forEach((a,i)=>set('--a'+(i+1),a));
};
s.classList.add('live');addEventListener('scroll',move,{passive:true});addEventListener('resize',move);still.addEventListener('change',move);move();
/* the button carries you to the next moment, then on to the page */
s.querySelector('.down').addEventListener('click',()=>{
  const run=c.offsetHeight-s.offsetHeight,p=scrollY/run,next=[.5,1].find(x=>x>p+.05);
  if(still.matches||!next)document.querySelector('.late').scrollIntoView();else scrollTo({top:next*run,behavior:'smooth'});
});
}
