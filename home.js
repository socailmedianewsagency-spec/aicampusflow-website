function count(el){
 if(!motion)return;
 const start=performance.now(),to=+el.dataset.to;
 function step(now){
  const p=Math.min(1,Math.max(0,(now-start)/1100));
  el.textContent=Math.round(to*(1-(1-p)**3)).toLocaleString('en-US');
  if(p<1)requestAnimationFrame(step)
 }
 requestAnimationFrame(step)
}
const words=['attendance','fee reminders','parent alerts','results','the principal\u2019s day','AI tutoring'];
let word=0,letters=words[0].length,deleting=true,timer;
function type(){
 letters+=deleting?-1:1;
 if(!letters){word=(word+1)%words.length;deleting=false}
 $('tw').textContent=words[word].slice(0,letters);
 const done=letters===words[word].length;
 if(done)deleting=true;
 timer=setTimeout(type,done?1950:deleting?35:73)
}
watch('#home',(_,on)=>{clearTimeout(timer);if(on)timer=setTimeout(type,letters===words[word].length?2000:80)});
ticker('mq',["Smart attendance", "Fees and challans", "Fines with parent acknowledgement", "Daily work and tests", "Principal dashboard", "Administration control", "Teacher dashboard", "Parent dashboard", "Instant parent alerts", "Automatic fee reminders", "Syllabus and books", "School vendors", "Authorised vendors", "Student lifetime profile", "AI study assistant", "HR management", "School transport"]);
const V=['privacy','terms'];
function route(){
 const h=location.hash.slice(1),v=V.includes(h),changed=main.hidden!==v;
 if(['features','automation','ai','dashboards','pricing'].includes(h)){
  location.replace((h==='pricing'?'pricing':'features')+'.html#'+h);return
 }
 main.hidden=v;
 V.forEach(x=>$('v-'+x).hidden=x!==h);
 document.title=v?(h==='privacy'?'Privacy Policy':'Terms of Service')+' – AI Campus Flow':'AI Campus Flow';
 if(v)scrollTo({top:0,behavior:'instant'});
 else if(changed)($(h)||$('home')).scrollIntoView({behavior:'instant'});
 onScroll()
}
addEventListener('hashchange',route);route();
const f=$('f'),msg=$('fmsg');
const plan=new URLSearchParams(location.search).get('plan');
if(/^[1-4]$/.test(plan))$('fz').selectedIndex=plan-1;
const send=$('send'),hint=msg.textContent;
f.oninput=e=>{e.target.setCustomValidity('');if(!send.disabled){msg.textContent=hint;msg.className=''}};
f.addEventListener('submit',async e=>{
 e.preventDefault();
 if(send.disabled||f.elements._honey.value)return;
 const v=id=>$(id).value.trim(),tel=v('fp');
 for(const field of f.querySelectorAll('[required]'))field.setCustomValidity(field.value.trim()?'':'Please fill in this field.');
 if(tel&&(!/^\+?[\d ().-]+$/.test(tel)||!/^\d{7,15}$/.test(tel.replace(/\D/g,''))))$('fp').setCustomValidity('Please enter a valid phone number with 7 to 15 digits.');
 if(v('fe')&&!/^\S+@\S+\.\S+$/.test(v('fe')))$('fe').setCustomValidity('Please enter a valid email address.');
 if(!f.reportValidity())return;
 const data=new FormData(f),controller=new AbortController();
 if(location.protocol==='https:')data.set('_url',location.origin+'/');
 const waiting=setTimeout(()=>msg.textContent='Still waiting for confirmation. Please keep this page open.',12000);
 const timeout=setTimeout(()=>controller.abort(),120000);
 send.disabled=true;send.textContent='Sending…';msg.className='';msg.textContent='Submitting your request…';
 try{
  const response=await fetch(f.action.replace('.co/','.co/ajax/'),{
   method:'POST',headers:{Accept:'application/json'},body:data,signal:controller.signal,
   credentials:'omit',referrerPolicy:'strict-origin'
  });
  const result=await response.json();
  if(/needs activation|activate (your|the|this) form|activation (link|email)/i.test(result.message||'')){
   msg.textContent='Your request is pending verification by our team. You do not need to submit it again.';
  }else{
   if(!response.ok||String(result.success)!=='true')throw Error();
   f.reset();
   if(/^[1-4]$/.test(plan))$('fz').selectedIndex=plan-1;
   msg.className='sent';msg.textContent='Thank you. Your demo request has been submitted.';
  }
 }catch{
  msg.className='error';msg.textContent='We couldn’t confirm your request. Your details are still here. Please try again or contact us on WhatsApp.';
 }finally{
  clearTimeout(waiting);clearTimeout(timeout);send.disabled=false;send.textContent='Request a demo';
 }
});
