const DAY={weekday:"short",day:"numeric",month:"short",timeZone:"Asia/Kolkata"},HR={hour:"numeric",minute:"2-digit",hour12:true,timeZone:"Asia/Kolkata"};
const day=d=>new Date(d).toLocaleDateString("en-IN",DAY),hr=d=>new Date(d).toLocaleTimeString("en-IN",HR).toUpperCase(),when=d=>`${day(d)}, ${hr(d)}`;
const pause=ms=>new Promise(r=>setTimeout(r,ms)),web=u=>/^https:\/\//.test(u)?esc(u):"#";
// One request to the Google sheet. The same rid is used on every retry, so nothing is saved twice.
async function call(p){
  p={key:CONFIG.leadKey,rid:Array.from(crypto.getRandomValues(new Uint8Array(12)),x=>x.toString(16).padStart(2,"0")).join(""),...p};
  if(window.DEMO){await pause(350);return DEMO(p)}
  if(!CONFIG.leadUrl)return{ok:false,error:"This login opens soon. For now, please message us on WhatsApp: "+CONFIG.phones[0]};
  for(let i=0;i<4;i++){
    try{const r=await(await fetch(CONFIG.leadUrl,{method:"POST",body:JSON.stringify(p)})).json();if(!r.retry)return r}catch(e){}
    await pause(1500*(i+1)+Math.random()*1000);
  }
  return{ok:false,error:"No connection right now. Check your internet and try again."};
}
const toB64=f=>new Promise((ok,no)=>{const r=new FileReader;r.onload=()=>ok(r.result.split(",")[1]||"");r.onerror=()=>no(new Error("read"));r.readAsDataURL(f)});
async function save(r){const b=atob(r.data),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);if(window.DEMO&&window.claude?.use){const s=await window.claude.use("downloads").catch(()=>null);if(s)return s.save({filename:r.name,data:new Blob([u],{type:r.type})}).catch(()=>{})}const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([u],{type:r.type}));a.download=r.name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),60000)}
const box=(k,s)=>{const g=n=>{try{return n.getItem(k)}catch(e){return null}},w=v=>{for(const n of[localStorage,sessionStorage])try{n.removeItem(k)}catch(e){}if(v)try{(s()?localStorage:sessionStorage).setItem(k,v)}catch(e){}};return{get:()=>{try{return g(localStorage)||g(sessionStorage)}catch(e){return null}},set:w}};
const wa=(n,t)=>`https://wa.me/${n}?text=${encodeURIComponent(t)}`;
const pickFile=(f,ok)=>!f?"Choose a file first.":!ok.includes(f.name.split(".").pop().toLowerCase())?`Choose a ${ok.join(" or ").toUpperCase()} file.`:f.size>5*1048576?"This file is too large. The limit is 5 MB.":"";
const joinBtn=m=>`<a class="btn y" ${window.DEMO?"data-demo href='#'":`href="${web(m.link)}" target="_blank" rel="noopener"`}>Join Google Meet</a>`;

function Student(root){
  let me=null,S=null,tab="home",slots=null,pickT="",pickD="",pickS="",Q=null,flash="";
  const keep=box("hrn-student",()=>root.querySelector("#keep")?.checked),$=s=>root.querySelector(s);
  const ask=async p=>{root.classList.add("busy");const r=await call({api:"student",...me,...p});root.classList.remove("busy");if(r.login&&S){S=null;me=null;keep.set("")}return r};
  const say=(id,t,c="err")=>{const n=$(id);if(n){n.className="msg "+c;n.textContent=t}else if(!S)login(t)};
  function login(m=""){
    root.innerHTML=`<div class="w"><form class="in" id="in"><h1>Student login</h1><p>Use the mobile number you gave us and the login code you got after filling in the form.</p><label>Mobile number<input id="mob" type="tel" autocomplete="tel" required></label><label>Login code<input id="cod" autocomplete="off" autocapitalize="characters" spellcheck="false" required></label><label style="font-weight:400"><input type="checkbox" id="keep">Keep me logged in on this phone</label><button class="btn">Log in</button><p id="inMsg" role="alert" class="msg err" style="margin-top:14px">${esc(m)}</p><p class="note" style="margin-top:22px">No code yet? You get one when you order the <a href="index.html#resume">Resume Pack</a> or the <a href="index.html#counselling">Career Pack</a>. Lost it? <a href="${wa(CONFIG.whatsapp,"Hello HRnestro, I need my student login code.")}" target="_blank" rel="noopener">Ask us on WhatsApp</a>.</p></form></div>`;
    $("#in").onsubmit=async e=>{e.preventDefault();me={mobile:$("#mob").value,code:$("#cod").value};const k=$("#keep").checked,b=$("#in .btn");b.disabled=true;b.textContent="Checking";const r=await ask({act:"view"});if(r.ok){S=r;$("#keep").checked=k;keep.set(JSON.stringify(me));draw()}else{b.disabled=false;b.textContent="Log in";say("#inMsg",r.error)}};
  }
  const locked=(n,p,h)=>`<div class="box main"><h2>${n}</h2><p>This is part of the ${p}. Your pack does not include it yet.</p><a class="btn" href="index.html#${h}">See the ${p}</a></div>`;
  const meetLi=m=>`<div class="li"><div><b>${esc(m.type)}</b>${when(m.start)} to ${hr(m.end)}</div><div class="row">${joinBtn(m)}${new Date(m.start)>Date.now()?`<button class="btn o s" data-cancel="${esc(m.id)}">Cancel</button>`:""}</div></div>`;
  const fileLi=f=>`<div class="li"><div><b>${esc(f.name)}</b><span class="note">${f.from==="Student"?"Sent by you":"From HRnestro"}, ${day(f.at)}</span></div><button class="btn o s" data-file="${esc(f.id)}">Download</button></div>`;
  const T={
    home:()=>{const st=["Details received","Working on it","Ready"],i=st.indexOf(S.stage),left=S.types.filter(t=>!t.booked),up=S.meetings.filter(m=>new Date(m.end)>Date.now()),mine=S.files.filter(f=>f.from!=="Student");
      return`${S.note?`<div class="tell"><strong>Message from HRnestro</strong>\n${esc(S.note)}</div>`:""}<h2>Your progress</h2><ol class="stage">${st.map((x,n)=>`<li class="${n<=i?"on":""}">${x}</li>`).join("")}</ol><div class="two" style="margin-top:34px"><div><h2>Next meeting</h2>${up.length?meetLi(up[0]):`<p>${left.length?"You have not booked a meeting yet.":"No meeting is planned."}</p>`}${left.length?`<button class="btn" data-tab="meet">Book: ${esc(left[0].name)}</button>`:""}</div><div><h2>New files</h2>${mine.length?mine.slice(0,3).map(fileLi).join(""):"<p>Your resume and reports will appear here as PDF files.</p>"}</div></div>`},
    meet:()=>{const left=S.types.filter(t=>!t.booked);if(!left.some(t=>t.key===pickT))pickT=left[0]?.key||"";
      let h=`<h2>Your meetings</h2><p id="mMsg" role="status" class="msg good">${esc(flash)}</p>${S.meetings.map(meetLi).join("")||"<p>No meeting is booked.</p>"}`;
      if(!left.length)return h+`<p class="note">You have booked every meeting in your pack. Cancel one to choose another time.</p>`;
      h+=`<div class="box main" style="margin-top:28px"><h2>Book a meeting</h2><label>Meeting<select id="mType">${left.map(t=>`<option value="${t.key}" ${t.key===pickT?"selected":""}>${esc(t.name)}, ${S.mins} minutes</option>`).join("")}</select></label>`;
      if(!slots)return h+`<p>Looking for free times</p></div>`;
      const D=[...new Set(slots.map(day))];if(!D.includes(pickD))pickD=D[0]||"";
      if(!D.length)return h+`<p>No free time is open right now. Please ask us on WhatsApp.</p></div>`;
      return h+`<p style="margin-bottom:4px"><strong>Day</strong></p><div class="days">${D.map(d=>`<button type="button" data-day="${d}" aria-pressed="${d===pickD}">${d}</button>`).join("")}</div><p style="margin-bottom:4px"><strong>Time</strong> <span class="note">India time</span></p><div class="times">${slots.filter(s=>day(s)===pickD).map(s=>`<button type="button" data-slot="${s}" aria-pressed="${s===pickS}">${hr(s)}</button>`).join("")}</div><button class="btn y" id="bookGo" ${pickS?"":"disabled"}>${pickS?`Book ${when(pickS)}`:"Choose a time"}</button><p class="note" style="margin-top:12px">Your Google Meet link is made as soon as you book.</p></div>`},
    files:()=>`<div class="two"><div><h2>Your files</h2><p id="fMsg" role="alert" class="msg err"></p>${S.files.map(fileLi).join("")||"<p>Nothing here yet. We add your resume and reports when they are ready.</p>"}</div><form class="box" id="upF"><h3>Send us a file</h3><label>Your current resume or LinkedIn PDF<small>PDF or DOCX, up to 5 MB</small><input type="file" id="upI" accept=".pdf,.docx"></label><p class="note">Do not send Aadhaar, PAN or bank papers.</p><button class="btn">Send file</button><p id="upMsg" role="status" class="msg"></p></form></div>`,
    li:()=>{if(!S.resume)return locked("LinkedIn profile","Resume Pack","resume");const l=S.linkedin||{},t=S.tips,v=k=>esc(l[k]);
      return`<div class="two"><form id="liF"><h2>Your LinkedIn details</h2><p>Write true details only. We turn them into profile text at once, and we also check them ourselves.</p>${fieldSel()}<label>Job you want<input id="l_role" value="${v("role")}" required></label><label>Skills<small>Separate with commas, best ones first</small><input id="l_skills" value="${v("skills")}" required></label><div class="f2"><label>Education<input id="l_edu" value="${v("edu")}" placeholder="12th, UP Board, 2026"></label><label>City<input id="l_city" value="${v("city")}"></label></div><label>What you have done<small>One per line: work, projects, school activities, courses</small><textarea id="l_done" rows="4">${v("done")}</textarea></label><label>LinkedIn link<small>If you have a profile. Never send your password</small><input id="l_link" value="${v("link")}"></label><button class="btn">Make my profile text</button><p id="lMsg" role="alert" class="msg err" style="margin-top:12px"></p></form><div>${t?`<h2>Your profile text</h2><h3>Headline</h3><p class="copy">${esc(t.headline)}</p><button class="btn o s" data-copy="headline">Copy headline</button><h3 style="margin-top:26px">About</h3><p class="copy">${esc(t.about)}</p><button class="btn o s" data-copy="about">Copy About</button>${t.missing.length?`<h3 style="margin-top:26px">Words recruiters look for in your field</h3><p>${t.missing.map(k=>`<span class="tag">${esc(k)}</span>`).join("")}</p><p class="note">Add one only if you really have that skill.</p>`:""}`:`<div class="box"><h3>Your headline and About text will appear here</h3><p>Fill in the details and press the button.</p></div>`}</div></div>`},
    ask:()=>{if(!S.career)return locked("Interview questions","Career Pack","counselling");
      const one=(x,i,k)=>`<details><summary>${esc(x[0])}</summary><p><strong>What to say:</strong> ${esc(x[1])}</p></details>`;
      return`<h2>Interview questions for your field</h2><div style="max-width:460px">${fieldSel()}</div><p id="qMsg" role="alert" class="msg err"></p>${Q?`<div class="two"><div><h3>${esc(Q.field)}</h3>${Q.own.map(one).join("")}</div><div><h3>Asked in most interviews</h3>${Q.common.map(one).join("")}</div></div><p class="note" style="margin-top:22px">Say each answer aloud before you open the tip. We practise them with you in your interview meeting.</p>`:"<p>Choose the field you want to work in, and the questions appear here.</p>"}`}
  };
  const fieldSel=()=>`<label>Field of work<select id="fld"><option value="">Choose one</option>${S.fields.map(f=>`<option ${f===S.field?"selected":""}>${esc(f)}</option>`).join("")}</select></label>`;
  function draw(){
    if(!S)return login();
    if(S.waiting){root.innerHTML=`<div class="hello"><div class="w"><h1>Hello, ${esc(S.name)}</h1><p>${esc(S.pack)}, order ${esc(S.order)}</p></div></div><div class="w" style="padding-top:34px"><h2>We are waiting for your payment</h2><p>We have your order. We will contact you and send the payment QR. After we receive the money, your meetings, files and other services open here with the same code.</p><p>Pay only to a QR sent from ${esc(CONFIG.phones[0])} or ${esc(CONFIG.email)}.</p><p id="wMsg" role="status" class="msg"></p><div class="row"><button class="btn" id="again">Check again</button><a class="btn o" target="_blank" rel="noopener" href="${wa(CONFIG.whatsapp,`Hello HRnestro, my order number is ${S.order}. Please send me the payment QR.`)}">Ask for the QR on WhatsApp</a></div><p style="margin-top:44px"><button class="btn o s" id="out">Log out</button></p></div>`;
      $("#out").onclick=out;$("#again").onclick=async()=>{const r=await ask({act:"view"});if(r.ok){S=r;draw();if(r.waiting)say("#wMsg","Your payment is not marked as received yet.","")}else login(r.error)};return}
    root.innerHTML=`<div class="hello"><div class="w"><h1>Hello, ${esc(S.name)}</h1><p>${S.pack==="Both packs"?"Resume Pack and Career Pack":esc(S.pack)}</p></div></div><div class="w"><div class="tabs" role="tablist">${[["home","Overview"],["meet","Meetings"],["files","Files"],["li","LinkedIn"],["ask","Interview questions"]].map(x=>`<button role="tab" aria-selected="${x[0]===tab}" data-tab="${x[0]}">${x[1]}</button>`).join("")}</div><div role="tabpanel">${T[tab]()}</div><p style="margin-top:44px"><button class="btn o s" id="out">Log out</button></p></div>`;
    $('.tabs [aria-selected=true]').scrollIntoView({block:"nearest",inline:"nearest"});
    if($("#fld"))$("#fld").onchange=async e=>{if(!e.target.value)return;const li=tab==="li"?read():null;const r=await ask({act:"field",field:e.target.value});if(r.ok){S=r;if(li)S.linkedin=li;Q=null;tab==="ask"?getQ():draw()}else say("#qMsg",r.error)};
    if($("#mType"))$("#mType").onchange=e=>{pickT=e.target.value};
    if($("#bookGo"))$("#bookGo").onclick=async()=>{const r=await ask({act:"book",type:pickT,start:pickS});if(r.ok){S=r;flash="Booked. Your Google Meet link is ready.";pickS="";slots=null;draw();getS();scrollTo(0,0)}else{slots=null;pickS="";draw();await getS();say("#mMsg",r.error)}};
    if($("#upF"))$("#upF").onsubmit=async e=>{e.preventDefault();const f=$("#upI").files[0],x=pickFile(f,["pdf","docx"]);if(x)return say("#upMsg",x);say("#upMsg","Sending","");const r=await ask({act:"upload",file:{name:f.name,data:await toB64(f)}});if(r.ok){S=r;draw();say("#upMsg","We have received your file.","good")}else say("#upMsg",r.error)};
    if($("#liF"))$("#liF").onsubmit=async e=>{e.preventDefault();const r=await ask({act:"linkedin",li:read()});if(r.ok){S=r;draw()}else say("#lMsg",r.error)};
    $("#out").onclick=out;
  }
  const out=()=>{keep.set("");me=S=Q=slots=null;tab="home";login()};
  const read=()=>Object.fromEntries(["role","skills","edu","city","done","link"].map(k=>[k,$("#l_"+k).value.trim()]));
  const getS=async()=>{const r=await ask({act:"slots"});slots=r.ok?r.slots:[];if(tab==="meet")draw();if(!r.ok)say("#mMsg",r.error)};
  const getQ=async()=>{if(S.career&&S.field){const r=await ask({act:"questions",field:S.field});if(r.ok)Q=r}if(tab==="ask")draw()};
  root.addEventListener("click",async e=>{
    const b=e.target.closest("button,a");if(!b)return;const d=b.dataset;
    if("demo"in d){e.preventDefault();alert("This is a demo. In the real portal, this button opens the Google Meet call.")}
    else if(d.tab){tab=d.tab;flash="";draw();if(tab==="meet"&&!slots)getS();if(tab==="ask"&&!Q)getQ()}
    else if(d.day){flash="";pickD=d.day;pickS="";const x=$(".days").scrollLeft;draw();$(".days").scrollLeft=x}
    else if(d.slot){pickS=d.slot;const x=$(".days").scrollLeft;draw();$(".days").scrollLeft=x}
    else if(d.cancel){if(!confirm("Cancel this meeting?"))return;const r=await ask({act:"cancel",id:d.cancel});if(r.ok){S=r;flash="The meeting is cancelled.";slots=null;tab="meet";draw();getS()}else say("#mMsg",r.error)}
    else if(d.file){const t=b.textContent;b.textContent="Opening";const r=await ask({act:"file",id:d.file});b.textContent=t;r.ok?save(r):alert(r.error)}
    else if(d.copy){try{await navigator.clipboard.writeText(S.tips[d.copy]);b.textContent="Copied"}catch(x){b.textContent="Select the text and copy it"}}
  });
  (async()=>{try{me=JSON.parse(keep.get())}catch(e){}if(!me)return login();root.innerHTML='<div class="w"><p style="padding:60px 0">Opening your portal</p></div>';const r=await ask({act:"view"});if(r.ok){S=r;draw()}else{const x=r.login;if(x){me=null;keep.set("")}login(r.error)}})();
  return{reload:async()=>{if(me&&S){const r=await ask({act:"view"});if(r.ok){S=r;draw()}else login(r.error)}}};
}


// ---- Resume work, used on the admin page ----
const ING={handling:"Handled",managing:"Managed",preparing:"Prepared",making:"Prepared",maintaining:"Maintained",selling:"Sold",teaching:"Taught",creating:"Created",helping:"Helped",supporting:"Supported",checking:"Checked",updating:"Updated",coordinating:"Coordinated",organising:"Organised",organizing:"Organised",training:"Trained",resolving:"Resolved",collecting:"Collected",processing:"Processed",reporting:"Reported",calling:"Called",packing:"Packed",recruiting:"Recruited",designing:"Designed",developing:"Developed"};
const ORDER=["SUMMARY","SKILLS","EXPERIENCE","PROJECTS","EDUCATION","CERTIFICATIONS","ACHIEVEMENTS","LANGUAGES","DETAILS"];
// Changes the layout and wording only. It never adds a fact.
function tidy(text){
  const src=String(text).replace(/[\uE000-\uF8FF\uFFFD□■◆★☆✔✓➢➤]/g,"-").replace(/[\u2018\u2019]/g,"'").replace(/[\u201C\u201D]/g,'"').replace(/\t/g," ").replace(/ {2,}/g," "),p=parseResume(src);
  const pt=l=>{let x=unbullet(l).replace(/^-+\s*/,"").replace(/^(i|my)\s+(was|am|were)\s+/i,"").replace(/^i\s+/i,"").replace(/^(my\s+)?(responsibilities|duties)\s+(were|are|included?)\s+/i,"responsible for ");const m=x.match(/^(?:was |am )?responsible for (\w+)\b\s*/i);if(m&&ING[m[1].toLowerCase()])x=ING[m[1].toLowerCase()]+" "+x.slice(m[0].length);x=x.trim().replace(/\.$/,"");return x&&"- "+x[0].toUpperCase()+x.slice(1)};
  const S=[];for(const s of p.sections){const h=S.find(x=>x.key===s.key);h?h.lines.push(...s.lines):S.push({key:s.key,lines:[...s.lines]})}
  S.sort((a,b)=>ORDER.indexOf(a.key)-ORDER.indexOf(b.key));
  return[p.top.join("\n"),...S.map(s=>[s.key,...s.lines.map(l=>isBullet(l)?pt(l):l).filter(Boolean)].join("\n"))].filter(Boolean).join("\n\n");
}
function resumePdf(text){
  text=text.replace(/₹ */g,"Rs. ").replace(/[\u2018\u2019]/g,"'").replace(/[\u201C\u201D]/g,'"').replace(/[\u2010-\u2015]/g,"-").replace(/\u2026/g,"...").replace(/[\u00A0\u2000-\u200B]/g," ");
  const bad=text.match(/[^\n\r\x20-\x7E\u00A1-\u00FF•●▪◦]/);if(bad)throw new Error(`The PDF can use English letters only. Please change this character: ${bad[0]}`);
  const d=new jspdf.jsPDF({unit:"pt",format:"a4"}),L=48,W=595-96,r=parseResume(text),[name="Resume",role="",...rest]=r.top;let y=56;
  const put=(t,o={})=>{const z=o.size||10.5,h=z*1.36,x=L+(o.in||0);d.setFont("helvetica",o.bold?"bold":"normal");d.setFontSize(z);const a=d.splitTextToSize(t,W-(o.in||0));if(y+a.length*h>796&&y>60){d.addPage();y=56}for(const [i,l] of a.entries()){if(y>796){d.addPage();y=56}if(o.dot&&!i)d.text("\u2022",x-11,y);d.text(l,x,y);y+=h}};
  put(name,{size:20,bold:1});if(role)put(role,{size:11.5,bold:1});if(rest.length)put(rest.join(" | "));
  for(const s of r.sections){y+=9;if(y>750){d.addPage();y=56}put(s.title.toUpperCase(),{size:11.5,bold:1});d.setLineWidth(.7);d.line(L,y-11,L+W,y-11);y+=4;const plain=["SUMMARY","SKILLS","LANGUAGES","DETAILS"].includes(s.key);for(const l of s.lines)isBullet(l)?put(unbullet(l),{in:14,dot:1}):put(l,{bold:!plain})}
  d.setProperties({title:name+" Resume"});return d.output("datauristring").split(",")[1];
}

function Admin(root){
  let pass=null,A=null,tab="orders",cur="",find="",flash="",O={},W=null,dirty=false;
  const keep=box("hrn-admin",()=>root.querySelector("#akeep")?.checked),$=s=>root.querySelector(s);
  const ask=async p=>{root.classList.add("busy");const r=await call({api:"admin",pass,...p});root.classList.remove("busy");return r};
  function login(m=""){
    root.innerHTML=`<div class="w"><form class="in" id="ain"><h1>HRnestro work portal</h1><p>For the HRnestro team only. The password is in your Google Sheet, in the tab "Portal settings".</p><label>Admin password<input id="ap" type="password" autocomplete="current-password" required></label><label style="font-weight:400"><input type="checkbox" id="akeep">Keep me logged in on this device</label><button class="btn">Log in</button><p id="aMsg" role="alert" class="msg err" style="margin-top:14px">${esc(m)}</p></form></div>`;
    $("#ain").onsubmit=async e=>{e.preventDefault();pass=$("#ap").value.trim();const r=await ask({act:"list"});if(r.ok){A=r;keep.set(pass);draw()}else{$("#aMsg").textContent=r.error}};
  }
  const link=()=>window.DEMO?"https://jaiswalanupriya.github.io/hrnestro/student.html":new URL("student.html",location.href).href;
  const opt=(L,v)=>L.map(x=>`<option ${x===v?"selected":""}>${esc(x)}</option>`).join("");
  const waBtn=(s,t,l,c="btn s")=>`<a class="${c}" target="_blank" rel="noopener" href="${esc(wa("91"+s.mobile,t))}">${l}</a>`;
  const meet=(m,who)=>{const s=A.students.find(x=>x.id===m.sid);return`<div class="li"><div><b>${who?esc(m.who)+": ":""}${esc(m.type)}</b>${when(m.start)}</div><div class="row">${joinBtn(m)}${s?waBtn(s,`Hello ${s.name}, your ${m.type} with HRnestro is on ${when(m.start)}.\n\nGoogle Meet: ${m.link}`,"Send link on WhatsApp","btn o s"):""}<button class="btn o s" data-cancel="${esc(m.id)}">Cancel</button></div></div>`};
  const price=p=>p==="Career Pack"?CONFIG.careerPrice:CONFIG.price;
  const T={
    orders:()=>`<h2>New orders</h2><p>These people filled in the form on your website. Press "Send code on WhatsApp" and add the payment QR in the same chat. When the money reaches you, press "Payment received" and the student's login code opens everything.</p>${A.orders.map(o=>`<div class="box"><div class="row" style="justify-content:space-between;margin-bottom:10px"><h3 style="margin:0">${esc(o.name)}</h3><span class="tag">${esc(o.pack)}, ₹${price(o.pack)}</span></div><p>${esc(o.mobile)}${o.email?", "+esc(o.email):""}<br>${o.need?"Wants: "+esc(o.need)+"<br>":""}<span class="note">Order ${esc(o.no)}, ${when(o.at)}${o.file?". Resume file attached":""}</span></p>${O[o.no]?`<p class="copy">${esc([O[o.no].details,O[o.no].linkedin&&"LinkedIn: "+O[o.no].linkedin,O[o.no].text].filter(Boolean).join("\n\n"))||"No more details."}</p>`:""}<div class="row"><button class="btn y s" data-paid="${esc(o.no)}">Payment received</button>${waBtn(o,`Hello ${o.name}, this is HRnestro Solution. We received your order for the ${o.pack}, ₹${price(o.pack)}. Your order number is ${o.no}.${o.code?`\n\nYour student login\nOpen: ${link()}\nMobile: ${o.mobile}\nCode: ${o.code}\nPlease do not share this code.`:""}\n\nI am sending you the payment QR now. Everything in your pack opens after the payment.`,"Send code on WhatsApp","btn o s")}${O[o.no]?"":`<button class="btn o s" data-order="${esc(o.no)}">See details</button>`}<button class="btn o s" data-drop="${esc(o.no)}">Remove</button></div></div>`).join("")||"<p><strong>No new orders.</strong> Orders from your website appear here by themselves.</p>"}`,
    students:()=>`<div class="two"><div><h2>Your students</h2><label>Search by name or mobile<input id="find" type="search" value="${esc(find)}"></label><div id="list">${list()}</div></div><form class="box main" id="addF"><h2>Add a student</h2><p>For someone who paid without using the website form.</p><div class="f2"><label>Name<input name="name" required></label><label>Mobile number<input name="mobile" type="tel" required></label></div><label>Email<small>With an email, Google also sends the meeting invitation</small><input name="email" type="email"></label><div class="f2"><label>Pack<select name="pack">${opt(A.packs)}</select></label><label>Field of work<select name="field"><option value="">Student will choose</option>${opt(A.fields)}</select></label></div><button class="btn">Add student</button></form></div>`,
    meets:()=>{const up=A.meetings.filter(m=>new Date(m.end)>Date.now());return`<h2>Coming meetings</h2>${up.map(m=>meet(m,1)).join("")||"<p>No meeting is booked. Open a student to make a Google Meet link, or the student can book a time.</p>"}`}
  };
  const list=()=>A.students.filter(s=>(s.name+" "+s.mobile).toLowerCase().includes(find.toLowerCase())).map(s=>`<button type="button" class="rowb" data-open="${esc(s.id)}"><b>${esc(s.name)}</b><span class="tag">${esc(s.pack)}</span><span class="tag">${s.on?esc(s.stage):"Login is off"}</span></button>`).join("")||"<p>No student found.</p>";
  const soon=()=>{const d=new Date(Date.now()+330*6e4+864e5);d.setUTCHours(11,0,0,0);return d.toISOString().slice(0,16)};
  function person(s){
    const M=A.meetings.filter(m=>m.sid===s.id),F=A.files.filter(f=>f.sid===s.id),R=s.pack!=="Career Pack";let li={};try{li=JSON.parse(s.linkedin||"{}")}catch(e){}
    return`<p><button class="btn o s" data-back>Back to all students</button></p><h2 style="margin-bottom:4px">${esc(s.name)}</h2><p><span class="tag">${esc(s.pack)}</span><span class="tag">${esc(s.mobile)}</span>${s.field?`<span class="tag">${esc(s.field)}</span>`:""}</p>
<div class="two" style="margin-top:26px"><div><h3>Google Meet</h3>${M.map(m=>meet(m)).join("")}<form data-book class="box"><div class="f2"><label>Meeting<select name="type">${A.types.filter(t=>s.pack==="Both packs"||s.pack===t.pack).map(t=>`<option value="${t.key}">${esc(t.name)}</option>`).join("")}</select></label><label>Day and time<input name="start" type="datetime-local" value="${soon()}" required></label></div><button class="btn y">Make Google Meet link</button><p class="note" style="margin-top:10px">${A.mins} minutes, India time. It is saved in your Google Calendar too.</p></form></div>
<div><h3>Files</h3>${F.map(f=>`<div class="li"><div><b>${esc(f.name)}</b><span class="note">${f.from==="Student"?"From the student":"Sent by you"}, ${day(f.at)}</span></div><div class="row"><button class="btn o s" data-file="${esc(f.id)}">Download</button>${R&&f.from==="Student"?`<button class="btn o s" data-read="${esc(f.id)}">Use this resume</button>`:""}<button class="btn o s" data-del="${esc(f.id)}">Delete</button></div></div>`).join("")||"<p>No files yet.</p>"}<form data-up class="box" style="margin-top:14px"><label>Send any PDF to this student<small>Up to 5 MB</small><input type="file" accept=".pdf"></label><button class="btn s">Upload PDF</button></form></div></div>
${R?`<div class="sec"><h2>Resume work</h2><p>Change the text on the left. The score and the resume on the right change as you type. Write only what is true.</p><div class="two"><div><label>Resume text<textarea id="rt" rows="20" spellcheck="true">${esc(W?.text)}</textarea></label><label>Job advert<small>Paste it to see which key words are missing</small><textarea id="rj" rows="4">${esc(W?.job)}</textarea></label><div class="row" style="margin-bottom:14px"><button class="btn o s" data-tidy>Clean up layout</button><button class="btn o s" data-ai>Copy for Claude</button><button class="btn o s" data-draft>Save draft</button></div><p class="note">"Clean up layout" fixes headings, order, symbols and weak openings. "Copy for Claude" copies the text without mobile number and email, with instructions to improve it. Paste the answer back here and check every line.</p><div id="score"></div></div><div><div class="paper" id="paper"></div><div class="row" style="margin-top:16px"><button class="btn y" data-send>Send this PDF to the student</button><button class="btn o" data-save>Download PDF</button></div><p id="wMsg" role="status" class="msg" style="margin-top:12px"></p></div></div></div>`:""}
<div class="sec two"><form data-savef><h2>Progress</h2><label>Stage<select name="stage">${opt(A.stages,s.stage)}</select></label><div class="f2"><label>Pack<select name="pack">${opt(A.packs,s.pack)}</select></label><label>Field of work<select name="field"><option value="">Not chosen</option>${opt(A.fields,s.field)}</select></label></div><label>Message to student<textarea name="note" rows="3">${esc(s.note)}</textarea></label><button class="btn">Save changes</button></form>
<div><h2>Student login</h2><p>Mobile: ${esc(s.mobile)}<br>Code: <span class="key">${esc(s.code)}</span></p><div class="row" style="margin-bottom:26px">${waBtn(s,`Hello ${s.name}, your HRnestro student portal is ready.\n\nOpen: ${link()}\nMobile: ${s.mobile}\nCode: ${s.code}\n\nYou can see your meetings, download your files and check your progress there. Please do not share your code.`,"Send login on WhatsApp")}<button class="btn o s" data-on="${s.on?0:1}">${s.on?"Turn login off":"Turn login on with a new code"}</button></div>${li.role?`<h3>LinkedIn details from the student</h3><p class="copy">${esc([["Job wanted",li.role],["Skills",li.skills],["Education",li.edu],["City",li.city],["Done",li.done],["Link",li.link]].filter(x=>x[1]).map(x=>x.join(": ")).join("\n"))}</p>`:""}</div></div>`}
  function live(){if(!$("#rt"))return;const t=$("#rt").value,j=$("#rj").value;W={text:t,job:j};$("#paper").innerHTML=t.trim()?renderResume(t):"<p>The resume appears here. Press \"Use this resume\" on the student's file, or paste the text on the left.</p>";$("#score").innerHTML=t.trim()?"<h3 style='margin-top:20px'>ATS check</h3>"+resultHTML(scoreResume(t,j)).replace("Missing from your resume","Missing from this resume"):""}
  function draw(){
    const s=A.students.find(x=>x.id===cur),up=A.meetings.filter(m=>new Date(m.end)>Date.now()).length;
    root.innerHTML=`<div class="hello"><div class="w"><h1>HRnestro work portal</h1><p>${A.orders.length} new ${A.orders.length===1?"order":"orders"}, ${A.students.length} ${A.students.length===1?"student":"students"}, ${up} ${up===1?"meeting":"meetings"} coming up</p></div></div><div class="w"><div class="tabs" role="tablist">${[["orders","New orders"],["students","Students"],["meets","Meetings"]].map(x=>`<button role="tab" aria-selected="${x[0]===tab}" data-t="${x[0]}">${x[1]}</button>`).join("")}</div><p id="aMsg" role="status" class="msg ${flash[0]==="!"?"err":"good"}">${esc(flash.replace(/^!/,""))}</p>${s&&tab==="students"?person(s):T[tab]()}<p style="margin-top:44px"><button class="btn o s" id="aout">Log out</button></p></div>`;flash="";
    if($("#find"))$("#find").oninput=e=>{find=e.target.value;$("#list").innerHTML=list()};
    if($("#rt"))$("#rt").oninput=$("#rj").oninput=()=>{dirty=true;live()};live();
    $("#aout").onclick=()=>{if(!leave())return;keep.set("");pass=A=null;cur="";login()};
  }
  const leave=()=>{if(dirty&&!confirm("The resume text is not saved. Leave without saving?"))return false;dirty=false;return true};
  const done=(r,t,top=true)=>{if(r.ok){A=r;flash=t}else{if(r.login){A=null;keep.set("");return login(r.error)}flash="!"+r.error}draw();if(top)$("#aMsg").scrollIntoView({block:"center"})};
  const tell=(t,c="err")=>{const n=$("#wMsg");if(n){n.className="msg "+c;n.textContent=t}};
  async function open(id){cur=id;tab="students";W=null;dirty=false;const r=await ask({act:"open",id});W=r.ok?{text:r.text,job:r.job}:{text:"",job:""}}
  root.addEventListener("submit",async e=>{
    const f=e.target;if(f.id==="ain")return;e.preventDefault();const v=Object.fromEntries(new FormData(f)),id=cur;
    if(f.id==="addF"){const r=await ask({act:"add",...v});if(r.ok){A=r;await open(r.students[0].id);done(r,"Student added. Send the login on WhatsApp from this page.")}else{done(r);for(const n in v)if($("#addF"))$("#addF").elements[n].value=v[n]}}
    else if("savef"in f.dataset)done(await ask({act:"save",id,...v}),"Saved. The student can see it now.");
    else if("book"in f.dataset)done(await ask({act:"book",id,type:v.type,start:new Date(v.start+":00+05:30").toISOString()}),"The Google Meet link is ready. Send it on WhatsApp.");
    else if("up"in f.dataset){const x=f.querySelector("input").files[0],m=pickFile(x,["pdf"]);if(m)return alert(m);done(await ask({act:"upload",id,file:{name:x.name,data:await toB64(x)}}),"PDF sent. The student can download it now.")}
  });
  root.addEventListener("click",async e=>{
    const b=e.target.closest("button,a");if(!b||!A)return;const d=b.dataset,id=cur,s=A.students.find(x=>x.id===cur);
    if("demo"in d){e.preventDefault();alert("This is a demo. In the real portal, this button opens the Google Meet call.")}
    else if(d.t){if(!leave())return;tab=d.t;cur="";draw();const r=await ask({act:"list"});if(r.ok&&!cur){A=r;draw()}}
    else if("back"in d){if(!leave())return;cur="";draw()}
    else if(d.open){await open(d.open);draw();scrollTo(0,0)}
    else if(d.order){const r=await ask({act:"order",no:d.order});if(r.ok){O[d.order]=r;draw()}else done(r)}
    else if(d.paid){if(!confirm("Has the money reached your account? The full portal will open for the student."))return;const r=await ask({act:"paid",no:d.paid});if(r.ok){A=r;await open(r.opened)}done(r,"The student's portal is open now. You can send the login again on WhatsApp from this page.")}
    else if(d.drop){if(confirm("Remove this order from the list? It stays in your sheet."))done(await ask({act:"closeOrder",no:d.drop}),"Order removed from the list.")}
    else if("on"in d){if(d.on==="0"&&!confirm("Turn off this student's login?"))return;done(await ask({act:"access",id,on:d.on==="1"}),d.on==="1"?"Login is on. Send the new code to the student.":"Login is off.")}
    else if(d.file){const r=await ask({act:"file",id:d.file});r.ok?save(r):alert(r.error)}
    else if(d.read){if(W?.text&&!confirm("Replace the resume text with the text from this file?"))return;const r=await ask({act:"file",id:d.read});if(!r.ok)return alert(r.error);try{const u=Uint8Array.from(atob(r.data),c=>c.charCodeAt(0)),t=await readResumeFile(new File([u],r.name));$("#rt").value=t;dirty=true;live();$("#rt").scrollIntoView({block:"center"})}catch(x){alert(x.message)}}
    else if(d.del){if(confirm("Delete this file? The student will not see it any more."))done(await ask({act:"remove",id:d.del}),"File deleted.")}
    else if(d.cancel){if(confirm("Cancel this meeting? Tell the student on WhatsApp too."))done(await ask({act:"cancel",id:d.cancel}),"Meeting cancelled.")}
    else if("tidy"in d){$("#rt").value=tidy($("#rt").value);dirty=true;live()}
    else if("draft"in d){const r=await ask({act:"draft",id,...W});if(r.ok){dirty=false;tell("Draft saved.","good")}else tell(r.error)}
    else if("ai"in d){const t=W.text.replace(/[\w.+-]+@[\w-]+\.[\w.]+/g,"[email]").replace(/(\+?91[\s-]?)?[6-9]\d{4}[\s-]?\d{5}/g,"[mobile]");const x=`Improve this resume so that applicant tracking software and recruiters can read it easily.\nRules: use only the facts below. Do not invent any job, number, skill or marks. Keep [email] and [mobile] as they are. Reply in plain text: name, job title and contact on the first lines, then the headings SUMMARY, SKILLS, EXPERIENCE, PROJECTS, EDUCATION, each on its own line. Start each point with "- " and an action word. After the resume, list the questions I should ask the candidate to make it stronger.${W.job.trim()?`\n\nJOB ADVERT\n${W.job}`:""}\n\nRESUME\n${t}`;try{await navigator.clipboard.writeText(x);tell("Copied. Paste it in Claude.","good")}catch(y){tell("Copying is blocked in this browser.")}}
    else if("send"in d||"save"in d){
      if(!W.text.trim())return tell("Add the resume text first.");let data;try{data=resumePdf(W.text)}catch(x){return tell(x.message)}
      const name=(s.name.replace(/[^\w ]/g,"").trim()||"Student")+" Resume.pdf";
      if("save"in d)return save({data,name,type:"application/pdf"});
      if(!confirm(`Send this resume to ${s.name}? Check that every line is true.`))return;
      const k=await ask({act:"draft",id,...W});if(!k.ok)return tell(k.error);dirty=false;const r=await ask({act:"upload",id,file:{name,data}});if(!r.ok)return tell(r.error);A=r;draw();tell("Sent. The student can download it now. Set the stage to Ready when all the work is finished.","good");$("#wMsg").scrollIntoView({block:"center"})}
  });
  (async()=>{pass=keep.get();if(!pass)return login();root.innerHTML='<div class="w"><p style="padding:60px 0">Opening</p></div>';const r=await ask({act:"list"});if(r.ok){A=r;draw()}else{if(r.login)keep.set("");login(r.error)}})();
  return{reload:async()=>{if(A&&!dirty){const r=await ask({act:"list"});if(r.ok){A=r;draw()}}}};
}
