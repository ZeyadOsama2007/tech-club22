const $=(s,r=document)=>r.querySelector(s);
const fmt=d=>new Date(d+"T00:00:00").toLocaleDateString("en-GB",{day:"numeric",month:"long",year:"numeric"});
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const KEY="techclub_registrations";
const getRegs=()=>{try{return JSON.parse(localStorage.getItem(KEY))||[]}catch(e){return[]}};
const setRegs=r=>{try{localStorage.setItem(KEY,JSON.stringify(r))}catch(e){}};
const eventCard=e=>`<div class="card"><span class="tag">${esc(e.category)}</span><h3>${esc(e.title)}</h3><div class="meta">${fmt(e.date)} · ${esc(e.location)}</div><a class="btn sm" href="event-details.html?id=${e.id}">View details</a></div>`;
const newsCard=n=>`<div class="card"><span class="tag">${esc(n.cat)}</span><h3>${esc(n.title)}</h3><div class="meta">${fmt(n.date)}</div><p>${esc(n.text)}</p></div>`;
const setErr=(el,msg)=>{el.classList.toggle("bad",!!msg);const s=el.closest(".field").querySelector(".error");if(s)s.textContent=msg||""};
const emailOk=v=>/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);

document.addEventListener("DOMContentLoaded",()=>{
const btn=$("#menuBtn"),nav=$("nav");
btn.addEventListener("click",()=>{const o=nav.classList.toggle("open");btn.setAttribute("aria-expanded",o)}); 
$("nav ul").insertAdjacentHTML("beforeend",'<li><a href="team.html"'+(document.body.dataset.page==="team"?' class="active"':'')+'>Our Team</a></li>');
const page=document.body.dataset.page;
const sorted=[...EVENTS].sort((a,b)=>a.date.localeCompare(b.date));

if(page==="home"){
 $("#homeNews").innerHTML=NEWS.slice(0,3).map(newsCard).join("");
 $("#homeEvents").innerHTML=sorted.slice(0,3).map(eventCard).join("");
 $("#statEvents").textContent=EVENTS.length;$("#statMembers").textContent=MEMBERS.length;
}
if(page==="news"){
 const box=$("#newsList"),sel=$("#newsCat");
 [...new Set(NEWS.map(n=>n.cat))].forEach(c=>sel.add(new Option(c,c)));
 const draw=()=>{const l=NEWS.filter(n=>!sel.value||n.cat===sel.value);box.innerHTML=l.length?l.map(newsCard).join(""):'<p class="empty">No news found.</p>'};
 sel.addEventListener("change",draw);draw();
}
if(page==="events"){
 const box=$("#eventList"),q=$("#evSearch"),cat=$("#evCat"),loc=$("#evLoc");
 [...new Set(EVENTS.map(e=>e.category))].forEach(c=>cat.add(new Option(c,c)));
 [...new Set(EVENTS.map(e=>e.location))].forEach(c=>loc.add(new Option(c,c)));
 const draw=()=>{const t=q.value.trim().toLowerCase();
  const l=sorted.filter(e=>(!t||e.title.toLowerCase().includes(t))&&(!cat.value||e.category===cat.value)&&(!loc.value||e.location===loc.value));
  box.innerHTML=l.length?l.map(eventCard).join(""):'<p class="empty">No events match your search.</p>'};
 [q,cat,loc].forEach(x=>x.addEventListener("input",draw));draw();
}
if(page==="event-details"){
 const id=+new URLSearchParams(location.search).get("id"),e=EVENTS.find(x=>x.id===id),box=$("#detail");
 if(!e){box.innerHTML='<p class="empty">Event not found. <a href="events.html">Back to events</a></p>'}
 else{document.title=e.title+" – Tech Club";
  const taken=getRegs().filter(r=>r.eventId===e.id).length;
  box.innerHTML=`<span class="tag">${esc(e.category)}</span><h1>${esc(e.title)}</h1><p class="meta">${fmt(e.date)} · ${esc(e.time)} · ${esc(e.location)}</p><p>${esc(e.desc)}</p><p><strong>Seats:</strong> ${e.seats} (${taken} registered on this device)</p><a class="btn" href="register.html?event=${e.id}">Register</a> <a class="btn alt" href="events.html">Back to events</a>`;}
}
if(page==="members"){
 const box=$("#memberList"),q=$("#mSearch");
 const draw=()=>{const t=q.value.trim().toLowerCase();
  const l=MEMBERS.filter(m=>!t||(m.name+m.role+m.field).toLowerCase().includes(t));
  box.innerHTML=l.length?l.map(m=>`<div class="card member"><div class="avatar">${esc(m.name[0])}</div><h3>${esc(m.name)}</h3><span class="tag">${esc(m.role)}</span><div class="meta">${esc(m.field)}</div></div>`).join(""):'<p class="empty">No members found.</p>'};
 q.addEventListener("input",draw);draw();
}
if(page==="gallery"){
 $("#galleryList").innerHTML=GALLERY.map(g=>`<div class="tile" style="background:${g[1]}">${esc(g[0])}</div>`).join("");
}
if(page==="register"){
 const f=$("#regForm"),sel=$("#event");
 sorted.forEach(e=>sel.add(new Option(e.title+" – "+fmt(e.date),e.id)));
 const pre=new URLSearchParams(location.search).get("event");if(pre)sel.value=pre;
 const rules={name:v=>v.trim().length<3?"Please enter your full name (3+ characters).":"",
  email:v=>!v.trim()?"Email is required.":!emailOk(v)?"Enter a valid email address.":"",
  studentId:v=>!/^\d{5,10}$/.test(v.trim())?"Student ID must be 5–10 digits.":"",
  phone:v=>!/^01[0-9]{9}$/.test(v.trim())?"Enter an 11-digit Egyptian mobile number (01xxxxxxxxx).":"",
  level:v=>!v?"Please choose your level.":"",event:v=>!v?"Please choose an event.":""};
 const check=n=>{const el=f.elements[n];const m=rules[n](el.value);setErr(el,m);return !m};
 Object.keys(rules).forEach(n=>f.elements[n].addEventListener("blur",()=>check(n)));
 f.addEventListener("submit",ev=>{ev.preventDefault();
  let ok=Object.keys(rules).map(check).every(Boolean);
  const ag=f.elements.agree;setErr(ag,ag.checked?"":"You must confirm to continue.");ok=ok&&ag.checked;
  if(!ok){$("#regForm .bad")?.focus();return}
  const e=EVENTS.find(x=>x.id==f.elements.event.value),regs=getRegs();
  if(regs.some(r=>r.eventId===e.id&&r.studentId===f.elements.studentId.value.trim())){setErr(f.elements.studentId,"This student ID is already registered for this event.");return}
  regs.push({eventId:e.id,event:e.title,name:f.elements.name.value.trim(),email:f.elements.email.value.trim(),studentId:f.elements.studentId.value.trim(),phone:f.elements.phone.value.trim(),level:f.elements.level.value,at:new Date().toISOString()});
  setRegs(regs);
  $("#successMsg").innerHTML=`<strong>Registration successful!</strong><br>Thank you, ${esc(f.elements.name.value.trim())}. You are registered for “${esc(e.title)}” on ${fmt(e.date)} at ${esc(e.location)}. <a href="registrations.html">View my registrations</a>`;
  $("#successMsg").classList.remove("hidden");f.reset();$("#successMsg").scrollIntoView({behavior:"smooth"});
 });
}
if(page==="registrations"){
 const box=$("#regTable");
 const draw=()=>{const r=getRegs();
  if(!r.length){box.innerHTML='<p class="empty">No registrations yet. <a href="register.html">Register for an event</a>.</p>';$("#clearAll").classList.add("hidden");return}
  $("#clearAll").classList.remove("hidden");
  box.innerHTML=`<div class="scroll"><table><tr><th>Name</th><th>Event</th><th>Student ID</th><th>Level</th><th></th></tr>${r.map((x,i)=>`<tr><td>${esc(x.name)}</td><td>${esc(x.event)}</td><td>${esc(x.studentId)}</td><td>${esc(x.level)}</td><td><button class="btn sm" data-i="${i}">Cancel</button></td></tr>`).join("")}</table></div>`};
 box.addEventListener("click",e=>{const i=e.target.dataset.i;if(i===undefined)return;const r=getRegs();r.splice(+i,1);setRegs(r);draw()});
 $("#clearAll").addEventListener("click",()=>{if(confirm("Delete all registrations?")){setRegs([]);draw()}});
 draw();
}
if(page==="contact"){
 const f=$("#contactForm");
 f.addEventListener("submit",ev=>{ev.preventDefault();let ok=true;
  const n=f.elements.name,m=f.elements.email,s=f.elements.message;
  const a=n.value.trim().length<3?"Please enter your name.":"";setErr(n,a);
  const b=!emailOk(m.value)?"Enter a valid email address.":"";setErr(m,b);
  const c=s.value.trim().length<10?"Message must be at least 10 characters.":"";setErr(s,c);
  if(a||b||c)return;
  $("#successMsg").classList.remove("hidden");f.reset();
 });
}
});
