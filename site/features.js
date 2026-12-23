const I={
 cal:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4M8.5 15l2 2 4-4"/>',
 cash:'<rect x="2" y="6" width="20" height="12" rx="2"/><circle cx="12" cy="12" r="2.5"/><path d="M6 12h.01M18 12h.01"/>',
 dash:'<rect x="3" y="3" width="7" height="9" rx="1.5"/><rect x="14" y="3" width="7" height="5" rx="1.5"/><rect x="14" y="12" width="7" height="9" rx="1.5"/><rect x="3" y="16" width="7" height="5" rx="1.5"/>',
 fam:'<circle cx="9" cy="8" r="3"/><circle cx="17" cy="10" r="2.2"/><path d="M3 20c.6-3.4 3-5 6-5s5.4 1.6 6 5M15 20c.3-2 1.5-3.2 3-3.4 1.6.2 2.7 1.4 3 3.4"/>',
 alert:'<path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4z"/><path d="M10 20a2 2 0 0 0 4 0"/><path d="M19 4l2-2M5 4L3 2"/>',
 bell:'<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2.5 2M9 2h6"/>',
 key:'<path d="M12 3l8 4v5c0 5-3.5 8-8 9-4.5-1-8-4-8-9V7z"/><path d="M9 12l2 2 4-4"/>',
 board:'<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 20h8M12 16v4M7 9h5M7 12h8"/>',
 book:'<path d="M3 5c3-1.5 6-1 9 1.5C15 4 18 3.5 21 5v14c-3-1.5-6-1-9 1.5C9 18 6 17.5 3 19z"/><path d="M12 6.5V20"/>',
 shop:'<path d="M4 9l1.5-5h13L20 9M4 9v11h16V9M4 9h16M9 20v-6h6v6"/>',
 seal:'<circle cx="12" cy="9" r="6"/><path d="M9 14.5L8 21l4-2 4 2-1-6.5M9.5 9l1.8 1.8L15 7.5"/>',
 fine:'<path d="M12 3l9 16H3z"/><path d="M12 10v4M12 17h.01"/>',
 user:'<rect x="4" y="3" width="16" height="18" rx="2"/><circle cx="12" cy="9.5" r="2.5"/><path d="M8 17c.8-1.8 2.2-2.6 4-2.6s3.2.8 4 2.6"/>',
 pen:'<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13 7l4 4"/>',
 ai:'<path d="M12 3l1.8 4.7L18.5 9.5l-4.7 1.8L12 16l-1.8-4.7L5.5 9.5l4.7-1.8z"/><path d="M18 15l.8 2.2L21 18l-2.2.8L18 21l-.8-2.2L15 18l2.2-.8z"/>',
 hr:'<circle cx="12" cy="7" r="3.2"/><path d="M5 21c.8-4 3.4-6 7-6s6.2 2 7 6"/><path d="M17 4h4M19 2v4"/>',
 bus:'<rect x="4" y="3" width="16" height="15" rx="3"/><path d="M4 11h16M8 18v3M16 18v3"/><circle cx="8" cy="14.5" r="1"/><circle cx="16" cy="14.5" r="1"/>'
};
const G=[
 ['Daily operations','#2d5bff',[
  ['cal','Smart attendance','Mark attendance class by class in seconds, from a phone or laptop.',['Present, absent or leave in one tap','Absent without leave is flagged instantly','Monthly attendance per student']],
  ['cash','Fees and challans','Monthly fees and one-off challans, all tracked in one place.',['Monthly fee for every student','Event challans for the whole school, like a sports day','See who has paid and who hasn\u2019t']],
  ['fine','Fines with parent acknowledgement','A fair way to handle fines, with the parent kept in the loop.',['Fine added to one student with a reason','Parent accepts and pays it','Or writes a note asking the school to remove it']],
  ['pen','Daily work and tests','What was taught and tested today, class by class.',['Homework and class work per subject','Daily test marks','Visible to parents the same day']]
 ]],
 ['Dashboards and control','#7c5cff',[
  ['dash','Principal dashboard','The whole school on one screen, with full control.',['Live attendance and fee totals','Complaints and staff at a glance','Approves fines, vendors and staff']],
  ['key','Administration control','Run the office side of the school.',['Admissions and student records','Users, roles and permissions','Audit log of who changed what']],
  ['board','Teacher dashboard','Everything a teacher needs for their own classes.',['Add students class-wise','Mark attendance and post homework','Enter test marks and results']],
  ['fam','Parent dashboard','One place for a parent to follow their child.',['Did my child go to school today?','Fees, challans and fines due','Homework, tests and results']]
 ]],
 ['Automation','#ff7a1a',[
  ['alert','Instant parent alerts','Parents hear about an unexplained absence the same morning.',['Sent when a child is absent without leave','Asks the parent for the reason','The reply is saved on the student\u2019s record']],
  ['bell','Automatic fee reminders','Unpaid fees are followed up without a single phone call.',['1 day before the due date','On the due date, with the challan','2 days after, if still unpaid']]
 ]],
 ['Academics and records','#12b886',[
  ['book','Syllabus and books','What each class studies: the syllabus and its textbooks.',['Upload the syllabus for every class','Book list per class and subject','Parents see their child\u2019s book list','The AI tutor learns from these books']],
  ['shop','School vendors','Where parents can buy books, copies and uniforms.',['Add book shops and suppliers','Address and contact for each shop','Link each shop to the classes it serves']],
  ['seal','Authorised vendors','Shops the school has checked and approved.',['Principal approves each vendor','\u201cSchool approved\u201d badge shown to parents','Approval can be withdrawn at any time']],
  ['user','Student lifetime profile','One complete record of a student\u2019s school years.',['Attendance, results, fees and remarks','Download at Matric, 1st or 2nd Year','Kept safely for 7 years']]
 ]],
 ['Advanced','#e5487a',[
  ['ai','AI study assistant','A tutor built for schooling that answers from your books.',['Students ask about any exercise','Answers name the chapter and book','Works in English and Roman Urdu']],
  ['hr','HR management','Staff records and pay in one place.',['Teacher and staff profiles','Staff attendance and leave','Salaries and payroll']],
  ['bus','School transport','Vans, routes and who rides with whom.',['Routes and stops','Vans and drivers','Students assigned to each van']]
 ]]
];
const sv=k=>`<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${I[k]}</svg>`;
const all=G.flatMap(([g,c,items])=>items.map(it=>[g,c,...it]));
const tabs=document.getElementById('tabs'),mods=document.getElementById('mods');
const names=['All',...G.map(g=>g[0])];
const hub=$('hub'),icons=['cal','dash','alert','book','ai'];
const positions=[[10,31],[52,7],[90,27],[87,84],[13,80]];
hub.insertAdjacentHTML('beforeend',G.map(([g,c],i)=>`<button type="button" title="${g}" aria-label="Filter by ${g}" style="--c:${c};--x:${positions[i][0]}%;--y:${positions[i][1]}%;--lag:-${i*1.24}s">${sv(icons[i])}</button>`).join(''));
const controls=[...hub.querySelectorAll('button')];
const draw=sel=>{
 controls.forEach(b=>b.setAttribute('aria-pressed',b.title===sel));
 for(const tab of tabs.children)tab.setAttribute('aria-pressed',tab.textContent===sel);
 mods.querySelectorAll('.rv').forEach(el=>io.unobserve(el));
 mods.innerHTML=all.filter(x=>sel==='All'||x[0]===sel).map(([g,c,k,t,d,pts])=>`<div class="card rv" style="--c:${c}"><div class="ic">${sv(k)}</div><h3>${t}</h3><p>${d}</p><ul>${pts.map(x=>`<li>${x}</li>`).join('')}</ul><small>${g}</small></div>`).join('');
 mods.querySelectorAll('.rv').forEach(e=>io.observe(e));
};
tabs.innerHTML=names.map((n,i)=>`<button type="button" style="--c:${i?G[i-1][1]:'#0b1b3f'}">${n}</button>`).join('');
tabs.onclick=e=>{if(e.target.matches('button[aria-pressed=false]'))draw(e.target.textContent)};
hub.onclick=e=>{
 const button=e.target.closest('button');if(!button)return;
 draw(button.title);
 tabs.querySelector('[aria-pressed=true]').focus({preventScroll:true});
 tabs.scrollIntoView({block:'start'})
};
draw('All');
ticker('mq2',['Attendance','Fees','Challans','Fines','Parent alerts','Fee reminders','AI tutor','Syllabus','Vendors','HR','Transport','Student profiles']);
function chat(){
 const kids=[...$('chat').children],ty=$('typing');
 if(!motion){kids.forEach(k=>k.classList.add('on'));ty.remove();return}
 [250,750,2300,3500,4500].forEach((ms,i)=>setTimeout(()=>{if(i===2)ty.remove();kids[i].classList.add('on')},ms));
}
const [present,,,rem]=document.querySelectorAll('.tile b');
let pv=1142,rv=214;
function update(){
 present.textContent=(pv+=1+Math.floor(Math.random()*3)).toLocaleString('en-US');
 rem.textContent=rv+=Math.random()<.5?1:0;
 present.classList.add('tick');setTimeout(()=>present.classList.remove('tick'),400)
}
let updates;
watch('.mock',(_,on)=>{clearInterval(updates);if(on)updates=setInterval(update,2600)});
if(motion&&matchMedia('(hover:hover)').matches){
  const mock=document.querySelector('.mock'),dash=mock.firstElementChild;
  mock.onpointermove=e=>{
   const r=mock.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;
   dash.style.transform=`rotateY(${x*9}deg) rotateX(${-y*8}deg)`
  };
  mock.onpointerleave=()=>dash.style.transform='';
  mods.onpointermove=e=>{
   const c=e.target.closest('.card');if(!c)return;
   const r=c.getBoundingClientRect();c.style.setProperty('--mx',e.clientX-r.left+'px');c.style.setProperty('--my',e.clientY-r.top+'px')
  }
}
