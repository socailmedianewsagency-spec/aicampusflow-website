const $=id=>document.getElementById(id);
const motion=!matchMedia('(prefers-reduced-motion: reduce)').matches;
const nav=$('nav'),mt=$('mt'),prog=$('prog'),main=$('main'),page=document.body.dataset.page;
if(motion)document.documentElement.classList.add('motion');
const io=new IntersectionObserver(entries=>entries.forEach(({target:el,isIntersecting})=>{
 if(!isIntersecting)return;
 io.unobserve(el);el.classList.add('in');
 if(el.matches('.cnt'))count(el);
 if(el.id==='chat')chat();
 if(el.matches('.mock')){
  $('ring').style.strokeDashoffset=314*.05;
  el.querySelectorAll('.bar i').forEach(b=>b.style.transform='scaleX('+b.dataset.w/100+')');
 }
}),{rootMargin:'100px 0px'});
addEventListener('DOMContentLoaded',()=>document.querySelectorAll('.rv,.cnt').forEach(el=>io.observe(el)));
function watch(selector,change){
 if(!motion)return;
 const observer=new IntersectionObserver(entries=>entries.forEach(({target:el,isIntersecting:on})=>{
  el.classList.toggle('paused',!on);
  if(change)change(el,on)
 }));
 document.querySelectorAll(selector).forEach(el=>observer.observe(el))
}
watch('.mq,.head,#ai,.flow');
function ticker(id,labels){$(id).innerHTML=labels.map(x=>`<span>${x}</span>`).join('').repeat(2)}
function menu(open){
 nav.classList.toggle('open',open);mt.setAttribute('aria-expanded',open);
 mt.setAttribute('aria-label',open?'Close menu':'Open menu')
}
mt.onclick=()=>menu(!nav.classList.contains('open'));
nav.onclick=e=>{if(e.target.closest('a'))menu(false)};
addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('open')){menu(false);mt.focus()}});
const links=nav.querySelectorAll('.links a'),sections=[...main.querySelectorAll('section')];
let active;
function onScroll(){
 const h=document.documentElement;
 prog.style.transform='scaleX('+h.scrollTop/Math.max(1,h.scrollHeight-h.clientHeight)+')';
 const id=page==='home'?(main.hidden?'legal':sections.find(s=>s.getBoundingClientRect().bottom>innerHeight*.34)?.id||'contact'):page;
 if(id!==active){
  active=id;
  for(const a of links)if(a.dataset.section===id)a.setAttribute('aria-current',page==='home'?'location':'page');else a.removeAttribute('aria-current')
 }
}
addEventListener('scroll',onScroll,{passive:true});onScroll();
