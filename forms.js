/* Address check, forms and today's truck status. Text is always set as text, never as HTML,
   so nothing a visitor types (or the server sends) can run on the page. */
{
const $=i=>document.getElementById(i),PHONE='(706)\u00a0234\u20119926';
const el=(tag,props={},...kids)=>{const e=Object.assign(document.createElement(tag),props);e.append(...kids);return e};
const tel=()=>el('a',{href:'tel:+17062349926',textContent:PHONE});
const send=async(url,body)=>{
  const stop=new AbortController(),t=setTimeout(()=>stop.abort(),15000);
  try{
    const r=await fetch(url,{method:body?'POST':'GET',headers:body?{'content-type':'application/json'}:{},body:body?JSON.stringify(body):undefined,signal:stop.signal,credentials:'omit'});
    const j=await r.json().catch(()=>({}));
    return{ok:r.ok,status:r.status,...j};
  }catch{return{ok:false,status:0}}finally{clearTimeout(t)}
};

/* today's truck status, on the home page and Missed pickup */
if($('st-h')||$('late-say'))send('/api/status').then(s=>{
  if(!s.ok)return; /* couldn't check: keep "call us" rather than promise there are no delays */
  if($('late-say'))$('late-say').textContent=s.message||(s.late?'The truck is running late today.':'No delays posted today.');
  if(!$('st-h'))return;
  $('st-h').textContent=s.late?'The truck is running late.':s.message?'There\u2019s a change today.':'No delays today.';
  $('st-p').textContent=s.message||(s.late?'Please leave your can at the curb.':'If the truck runs late, we\u2019ll say so here.');
  if(s.late||s.message)document.querySelector('.status').classList.add('behind');
  if(s.late){$('ms-h').textContent='Need to tell us something?';$('ms-p').textContent='You don\u2019t need to report a missed pickup while the truck is late.'}
});

/* how many cans */
const cans=[...document.querySelectorAll('.yard img')],picks=[...document.querySelectorAll('[name=cans]')];
const count=()=>{const n=+picks.find(r=>r.checked).value;cans.forEach((c,i)=>c.classList.toggle('off',i>=n));document.querySelector('.total').textContent=`$${35*n} a month`+(n>1?` for ${n} cans`:'')};
if(picks.length){picks.forEach(r=>r.addEventListener('change',count));count()}

/* say what is missing, right next to the box */
const flag=(i,t)=>{i.after(el('span',{className:'err',id:i.id+'-err',textContent:t}));i.setAttribute('aria-invalid','true');i.setAttribute('aria-describedby',i.id+'-err')};
const clear=f=>{f.querySelectorAll('.err').forEach(x=>x.remove());f.querySelectorAll('[aria-invalid]').forEach(i=>{i.removeAttribute('aria-invalid');i.removeAttribute('aria-describedby')})};
const busy=(b,on,word)=>{if(on){b.dataset.was=b.textContent;b.textContent=word;b.disabled=true}else{b.textContent=b.dataset.was;b.disabled=false}};

/* address check */
const words={
  yes:['Yes, it looks like we do.','The office will confirm it when they call you.'],
  city:['The city picks up there.','This address is inside Rome\u2019s city limits, so the City of Rome handles the garbage. If that doesn\u2019t sound right, call us at '],
  far:['That\u2019s outside our area.','We pick up around Rome, in Floyd County. If you think we should come to you, call '],
  ask:['We need to check this one.','We couldn\u2019t find that address, but that doesn\u2019t mean no. The office can look at it for you.'],
  slow:['You\u2019ve checked a lot of addresses.','Please wait a few minutes, or call '],
  down:['We couldn\u2019t check just now.','Please try again in a minute, or call ']};
const open=k=>k==='yes'||k==='ask';
const tell=(box,kind,s,z,onSign)=>{
  box.className='says '+({yes:'',ask:'ask'}[kind]??'no');
  const h=el('h2',{tabIndex:-1,textContent:words[kind][0]}),p=el('p',{textContent:words[kind][1]});
  if(/call\b.*\s$/.test(words[kind][1]))p.append(tel(),'.');
  box.replaceChildren(h,el('p',{className:'at',textContent:`${s}, ${z}`}),p);
  if(onSign&&open(kind))box.append(el('a',{className:'big lt',href:'/riverside-preview/start-service',textContent:kind==='yes'?'Start service':'Ask the office to check'}));
  return h;
};
const f=document.querySelector('.check');
if(f){
  const onSign=f.id==='w-check',p=onSign?'w':'s',st=$(p+'-street'),zp=$(p+'-zip'),box=document.querySelector('.says'),rest=$('s-rest'),btn=f.querySelector('button');
  const reset=()=>{if(onSign){if(box.querySelector('h2')){box.className='says';box.textContent='Check this address to see if we pick up there.'}}else{box.className='says';box.replaceChildren();rest.hidden=true}};
  const show=(kind,s,z)=>{const h=tell(box,kind,s,z,onSign);if(rest)rest.hidden=!open(kind);h.focus({preventScroll:true});const r=box.getBoundingClientRect();if(r.bottom>innerHeight-90||r.top<0)scrollBy({top:r.top-24,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})};
  [st,zp].forEach(i=>i.addEventListener('input',reset));
  f.addEventListener('submit',async e=>{
    e.preventDefault();clear(f);const s=st.value.trim().replace(/\s+/g,' '),z=zp.value.trim();
    if(/^p\.?\s*o\.?\s*box/i.test(s))flag(st,'Please use your street address, not a P.O. box.');
    else if(!/^\d+\S*\s+\S/.test(s))flag(st,'Please enter your house number and street.');
    if(!/^\d{5}$/.test(z))flag(zp,'Please enter 5 numbers.');
    const bad=f.querySelector('[aria-invalid]');if(bad){reset();return bad.focus()}
    busy(btn,true,'Checking\u2026');const a=await send('/api/check-address',{street:s,zip:z});busy(btn,false);
    const kind=a.ok&&words[a.answer]?a.answer:a.status===429?'slow':'down';
    if(onSign&&open(kind))try{sessionStorage.setItem('address',JSON.stringify({s,z,kind}))}catch{}
    show(kind,s,z);
  });
  /* checked on the road sign already? don't ask again (kept in this tab only, never in the web address) */
  if(!onSign){try{const a=JSON.parse(sessionStorage.getItem('address'));sessionStorage.removeItem('address');if(a&&open(a.kind)){st.value=a.s;zp.value=a.z;show(a.kind,a.s,a.z);scrollTo({top:box.getBoundingClientRect().top+scrollY-24,behavior:'instant'})}}catch{}}
}

/* start service and missed pickup */
document.querySelectorAll('form[data-kind]').forEach(f=>{
  const id=crypto.randomUUID();
  f.addEventListener('submit',async e=>{
    e.preventDefault();clear(f);
    f.querySelectorAll('[required]').forEach(i=>{const phone=i.type==='tel',d=i.value.replace(/\D/g,'').replace(/^1(?=\d{10}$)/,'');
      if(phone?!/^[2-9]\d{9}$/.test(d):!i.value.trim())flag(i,phone?'Please enter a phone number with the area code.':'Please fill this in.')});
    const bad=f.querySelector('[aria-invalid]');if(bad)return bad.focus();
    const b=f.querySelector('button'),start=f.dataset.kind==='start',v=n=>f.elements[n]?.value??'';
    const body={id,kind:f.dataset.kind,name:v('name'),phone:v('phone'),website:v('website'),...(start?{street:$('s-street').value,zip:$('s-zip').value,cans:+picks.find(r=>r.checked).value}:{street:v('street'),more:v('more')})};
    busy(b,true,'Sending\u2026');const a=await send('/api/request',body);busy(b,false);
    if(!a.ok){b.after(el('p',{className:'err',role:'alert'},a.status===429?'We\u2019ve had a lot of messages. Please call ':'That didn\u2019t go through. Please call ',tel(),'.'));return}
    const d=el('div',{className:'done',tabIndex:-1},el('h2',{textContent:f.dataset.done}),el('p',{textContent:'This is only a preview, so nothing was sent.'}));
    f.replaceWith(d);d.focus();
  });
});
}
