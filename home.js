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
let rid='', previous='';
function notice(message,cls=''){msg.className=cls;msg.textContent=message}
function fallback(message){
 notice(message+' ','error');
 const link=document.createElement('a');
 link.href='https://wa.me/923208805439';link.textContent='Contact us on WhatsApp';
 link.style.textDecoration='underline';msg.appendChild(link);
}
send.disabled=false;
f.oninput=e=>{e.target.setCustomValidity('');if(!send.disabled)notice(hint)};
f.onsubmit=async e=>{
 e.preventDefault();
 if(send.disabled||f.elements._honey.value)return;
 const tel=$('fp').value.trim();
 for(const el of f.querySelectorAll('[required]'))el.setCustomValidity(el.value.trim()?'':'Please fill in this field.');
 if(tel&&(!/^\+?[\d ().-]+$/.test(tel)||!/^\d{7,15}$/.test(tel.replace(/\D/g,''))))$('fp').setCustomValidity('Please enter a valid phone number with 7 to 15 digits.');
 if(!/^\S+@\S+\.\S+$/.test($('fe').value.trim()))$('fe').setCustomValidity('Please enter a valid email address.');
 if(!f.reportValidity())return;
 const data=new URLSearchParams(new FormData(f)), snapshot=data.toString();
 if(!rid||previous!==snapshot){rid=Array.from(crypto.getRandomValues(new Uint32Array(4)),n=>n.toString(16).padStart(8,'0')).join('');previous=snapshot}
 data.set('rid',rid);
 const controller=new AbortController(), timer=setTimeout(()=>controller.abort(),35000);
 send.disabled=true;send.textContent='Sending…';notice('Submitting your request…');
 try{
  const res=await fetch(f.action,{method:'POST',body:data,headers:{'X-Campus-Form':'demo'},credentials:'omit',signal:controller.signal,referrerPolicy:'strict-origin'});
  const r=await res.json();
  if(r.status==='invalid')return notice('Please check your contact details and try again.','error');
  if(r.status==='busy')return fallback('This form is busy. Please try again shortly or');
  if(!res.ok||!r.saved||r.rid!==rid)throw Error('Unconfirmed');
  if(new URLSearchParams(new FormData(f)).toString()===snapshot){
    f.reset();if(/^[1-4]$/.test(plan))$('fz').selectedIndex=plan-1;
  }
  const ref=rid.slice(0,10).toUpperCase();
  notice('Thank you! We’ve received your demo request. Our team will contact you as soon as possible, within 24 hours. Reference '+ref+'.','sent');
  $('receipt-id').textContent=ref;
  const receipt=$('receipt');
  if(receipt.showModal&&!receipt.open)receipt.showModal();
  previous=rid='';
 }catch{
  fallback('We could not confirm your request. Your details are still here. Retry with the same details or');
 }finally{clearTimeout(timer);send.disabled=false;send.textContent='Request a demo'}
};
