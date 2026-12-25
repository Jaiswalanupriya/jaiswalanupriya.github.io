// Shared logic: read a plain-text resume, draw it, and score it.
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const HEADINGS = {
  SUMMARY:/^(professional |career |profile )?(summary|objective|profile|about me)$/i,
  SKILLS:/^(key |technical |core |professional )?(skills|competencies|skill set)( (and|&) (tools|interests|abilities))?$/i,
  EXPERIENCE:/^(work |professional |relevant )?(experience|employment|employment history|work history|internships?|experience (and|&) internships?)$/i,
  PROJECTS:/^(academic |key |personal )?projects?$/i,
  EDUCATION:/^(education|academics?|educational qualifications?|academic (details|qualifications?|background)|qualifications?|education (and|&) .+)$/i,
  CERTIFICATIONS:/^(certifications?|courses|certificates|training|certifications? (and|&) .+)$/i,
  ACHIEVEMENTS:/^(achievements?|awards?|awards? (and|&) .+)$/i,
  LANGUAGES:/^(languages?|languages known)$/i,
  DETAILS:/^(personal details|additional information|interests|hobbies|declaration|references)$/i
};
function headingOf(line){
  const t = line.trim().replace(/[:\-–—_]+$/,"").trim();
  if(!t || t.length > 45) return null;
  for(const k in HEADINGS) if(HEADINGS[k].test(t)) return {key:k, title:t};
  return null;
}
function parseResume(text){
  const r = {top:[], sections:[]}; let cur = null;
  for(const raw of String(text).replace(/\r/g,"").split("\n")){
    const line = raw.trim(); if(!line) continue;
    const h = headingOf(line);
    if(h){ cur = {...h, lines:[]}; r.sections.push(cur); }
    else (cur ? cur.lines : r.top).push(line);
  }
  return r;
}
const isBullet = l => /^[-•*●▪◦–]\s*/.test(l);
const unbullet = l => l.replace(/^[-•*●▪◦–]\s*/,"");
function renderResume(text){
  const r = parseResume(text), [name="", role="", ...rest] = r.top;
  return `<h1>${esc(name)}</h1>${role?`<p class="role">${esc(role)}</p>`:""}${rest.length?`<p class="contact">${rest.map(esc).join(" | ")}</p>`:""}` +
    r.sections.map(s=>{
      let h = `<h2>${esc(s.title)}</h2>`, open = false;
      const plain = ["SUMMARY","SKILLS","LANGUAGES","DETAILS"].includes(s.key);
      for(const l of s.lines){
        if(isBullet(l)){ if(!open){h+="<ul>";open=true} h+=`<li>${esc(unbullet(l))}</li>`; }
        else { if(open){h+="</ul>";open=false} h+=plain?`<p>${esc(l)}</p>`:`<p class="line">${esc(l)}</p>`; }
      }
      return h+(open?"</ul>":"");
    }).join("");
}
const SKILL_WORDS = ("java,python,c++,c#,javascript,typescript,react,angular,node.js,html,css,sql,mysql,oracle,mongodb,spring boot,django,aws,azure,docker,kubernetes,git,linux,rest api,machine learning,data analysis,power bi,tableau,excel,ms excel,ms office,ms word,powerpoint,google sheets,vlookup,pivot table,sap,tally,gst,tds,accounting,bookkeeping,accounts payable,accounts receivable,invoicing,reconciliation,payroll,audit,banking,kyc,loans,insurance,cross selling,sales,lead generation,cold calling,field sales,inside sales,business development,negotiation,crm,salesforce,customer service,customer support,customer handling,relationship management,voice process,non voice,chat support,email support,bpo,call handling,complaint resolution,typing,data entry,back office,mis,reporting,documentation,recruitment,sourcing,screening,onboarding,employee engagement,hrms,talent acquisition,training,digital marketing,seo,google ads,social media,content writing,canva,photoshop,figma,operations,logistics,supply chain,inventory,warehouse,dispatch,procurement,vendor management,quality control,quality assurance,manual testing,automation testing,selenium,jira,agile,scrum,project management,team management,leadership,communication,communication skills,problem solving,teamwork,time management,presentation,stakeholder management,target,english,hindi,autocad,solidworks,production,maintenance,safety,networking,troubleshooting,technical support,service desk").split(",");
const STOP = new Set("the and for with you your our are will this that from have has can not all any who what when their they them work working job role roles team teams company candidate candidates looking must should good strong ability able years year experience experienced required requirements requirement responsibilities responsibility skills skill knowledge including such other etc per within across using use well also new more about into over location salary apply join ideal preferred plus minimum least degree graduate graduates bachelor bachelors india day days month time full based ensure support provide help make high related people hiring needs need needed freshers fresher eligible".split(" "));
const reEsc = s => s.replace(/[.*+?^${}()|[\]\\]/g,"\\$&");
const hasWord = (text,w) => new RegExp(`(^|[^a-z0-9+#])${reEsc(w)}s?(?=$|[^a-z0-9+#])`,"i").test(text);
function jobKeywords(jd){
  const found = SKILL_WORDS.filter(w=>hasWord(jd,w)), count = {};
  for(const w of (jd.toLowerCase().match(/[a-z][a-z+#.]{3,}/g)||[])){ const c=w.replace(/\.+$/,""); if(!STOP.has(c)) count[c]=(count[c]||0)+1; }
  const extra = Object.entries(count).filter(([w,c])=>c>1 && !found.some(f=>f.includes(w)||w.includes(f))).sort((a,b)=>b[1]-a[1]).slice(0,8).map(x=>x[0]);
  return [...found.filter(f=>!found.some(g=>g!==f&&g.includes(f))), ...extra].slice(0,25);
}
const VERBS = /^(achieved|analy[sz]ed|assisted|automated|built|closed|collected|completed|conducted|coordinated|created|decreased|delivered|designed|developed|drove|earned|exceeded|executed|generated|guided|handled|helped|implemented|improved|increased|launched|led|maintained|managed|met|monitored|negotiated|onboarded|organi[sz]ed|oversaw|planned|prepared|presented|processed|produced|reached|recruited|reduced|resolved|reviewed|saved|scheduled|screened|served|sold|solved|streamlined|supervised|supported|taught|tested|trained|updated|verified|won|worked|wrote)\b/i;
function scoreResume(text, jd=""){
  const p = parseResume(text), keys = p.sections.map(s=>s.key), words = (text.match(/\S+/g)||[]).length, checks = [];
  const add = (name,got,max,tip) => checks.push({name,got:Math.round(got),max,tip:got>=max?"":tip});
  const email = /[\w.+-]+@[\w-]+\.[\w.]+/.test(text), phone = /(\+?91[\s-]?)?[6-9]\d{4}[\s-]?\d{5}/.test(text), li = /linkedin\.com|github\.com/i.test(text);
  add("Contact details",(email?5:0)+(phone?5:0)+(li?2:0),12,"Add "+[!email&&"an email address",!phone&&"a 10-digit mobile number",!li&&"your LinkedIn link"].filter(Boolean).join(", ")+".");
  const need = [["Summary",["SUMMARY"]],["Skills",["SKILLS"]],["Experience or Projects",["EXPERIENCE","PROJECTS"]],["Education",["EDUCATION"]]], miss = need.filter(n=>!n[1].some(k=>keys.includes(k))).map(n=>n[0]);
  add("Standard headings",24-6*miss.length,24,"Add these headings on their own line: "+miss.join(", ")+".");
  let hit=[], gap=[];
  if(jd.trim()){
    const ks = jobKeywords(jd); hit=ks.filter(k=>hasWord(text,k)); gap=ks.filter(k=>!hit.includes(k));
    if(ks.length>=3) add("Match with this job",35*Math.min(1,hit.length/(ks.length*.8)),35,"Add the missing words below, but only the ones that are true for you.");
  }
  const body = p.sections.filter(s=>["EXPERIENCE","PROJECTS","ACHIEVEMENTS"].includes(s.key)).flatMap(s=>s.lines).map(unbullet);
  const verbs = body.filter(l=>VERBS.test(l)).length, nums = body.filter(l=>/\d/.test(l.replace(/\b(19|20)\d\d\b/g,""))).length;
  add("Action words",Math.min(10,verbs*2.5),10,"Start at least 4 points under Experience or Projects with words like Managed, Handled, Created, Resolved.");
  add("Results in numbers",Math.min(10,nums*10/3),10,"Give a number in at least 3 points, such as calls per day, target reached or team size.");
  add("Length",words>=180&&words<=800?9:words>=110&&words<=1100?5:1,9,words<180?`Only ${words} words. Aim for 180 to 800.`:`${words} words. Cut it to 800 or fewer.`);
  const odd = (text.match(/[\uE000-\uF8FF\uFFFD□■◆★☆✔✓➢➤]/g)||[]).length;
  add("Clean text",odd?2:5,5,"Remove icons and special symbols. Software can misread them.");
  const got = checks.reduce((a,c)=>a+c.got,0), max = checks.reduce((a,c)=>a+c.max,0);
  return {score:Math.round(got/max*100),checks,hit,gap,words};
}
const SAMPLE_RESUME = `Riya Sharma
Customer Support Executive
Kanpur, Uttar Pradesh
98765 43210
riya.sharma@example.com

SUMMARY
Commerce graduate with 1 year in customer support. Comfortable with voice and chat, MS Excel and daily reporting.

SKILLS
Customer support, call handling, chat support, MS Excel, data entry, Hindi, English

EXPERIENCE
Customer Support Associate, Sample Telecom Services, Lucknow (2025 to 2026)
- Handled 60 calls a day on billing and recharge questions
- Resolved most complaints on the first call
- Prepared the daily call report in MS Excel
- Trained 4 new joiners on the call script

EDUCATION
B.Com, CSJM University, Kanpur, 2025, 68%
12th, UP Board, 2022, 74%`;
const SAMPLE_JD = `Customer Support Executive, Noida. Voice process. Graduates can apply. You will do call handling, complaint resolution and chat support, and update every case in the CRM. Good communication skills in Hindi and English, typing and MS Excel needed. Sales experience is a plus.`;
let _libs = {};
const lib = src => _libs[src] ??= new Promise((ok,no)=>{const s=document.createElement("script");s.src=src;s.onload=ok;s.onerror=()=>{delete _libs[src];no(new Error("Could not load the file reader. Check your internet, or paste the text."))};document.head.append(s)});
async function readResumeFile(file){
  const ext = file.name.split(".").pop().toLowerCase(), C="https://cdnjs.cloudflare.com/ajax/libs/";
  if(ext==="txt") return file.text();
  if(ext==="docx"){ await lib(C+"mammoth/1.6.0/mammoth.browser.min.js"); return (await mammoth.extractRawText({arrayBuffer:await file.arrayBuffer()})).value; }
  if(ext==="pdf"){
    await lib(C+"pdf.js/3.11.174/pdf.min.js"); pdfjsLib.GlobalWorkerOptions.workerSrc=C+"pdf.js/3.11.174/pdf.worker.min.js";
    const pdf = await pdfjsLib.getDocument({data:await file.arrayBuffer(),isEvalSupported:false}).promise; let out="";
    for(let i=1;i<=pdf.numPages;i++) out += (await (await pdf.getPage(i)).getTextContent()).items.map(t=>t.str+(t.hasEOL?"\n":"")).join("")+"\n";
    if(out.trim().length<80) throw new Error("This PDF has no readable text. It is probably a scan or photo, and an ATS cannot read it either. Use a typed resume.");
    return out;
  }
  throw new Error("Use a PDF, DOCX or TXT file.");
}
function resultHTML(r){
  const word = r.score>=80?"Strong":r.score>=60?"Fair, needs some fixes":"Weak, needs work";
  const list=(t,a,c)=>a.length?`<p class="kt">${t}</p><p class="kw ${c}">${a.map(k=>`<span>${esc(k)}</span>`).join("")}</p>`:"";
  return `<div class="big"><b>${r.score}</b><span>out of 100<br><strong>${word}</strong></span></div>`+
   r.checks.map(c=>`<div class="chk"><div><span>${c.name}</span><span>${c.got}/${c.max}</span></div><i><u style="width:${c.got/c.max*100}%"></u></i>${c.tip?`<p>${esc(c.tip)}</p>`:""}</div>`).join("")+
   list("Missing from your resume",r.gap,"gap")+list("Already there",r.hit,"hit");
}
