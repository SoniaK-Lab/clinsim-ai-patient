import caseData from "../data/cases.json" with { type: "json" };
let clinicalCase = caseData[0];
const state = { revealed: 0, diagnosis: null, nextStep: null, submitted: false, chatHistory: [] };
// Set this to your deployed Cloudflare Worker URL ending in /chat. Never put an API key here.
const AI_API_URL = "";
const $ = (id) => document.getElementById(id);
const findingsEl=$("findings"), diagnosisEl=$("diagnosis-options"), nextEl=$("next-options"), picker=$("case-picker");
const digits=(v)=>String(v).replace(/\d/g,d=>"۰۱۲۳۴۵۶۷۸۹"[d]);
function renderLibrary(){
 picker.innerHTML="";
 caseData.forEach((item,index)=>{const opt=document.createElement("option");opt.value=item.id;opt.textContent=(index+1)+". "+item.title+" · "+item.level;picker.append(opt);});
 picker.value=clinicalCase.id;
 $("case-summary").textContent=clinicalCase.specialty+" · "+clinicalCase.findings.length+" بخش اطلاعات · دو تصمیم آموزشی";
}
function renderFindings(){
 findingsEl.innerHTML="";
 clinicalCase.findings.slice(0,state.revealed).forEach((f,i)=>{const item=document.createElement("div");item.className="finding";const n=document.createElement("span");n.className="finding-number";n.textContent=digits(String(i+1).padStart(2,"0"));const body=document.createElement("div"),h=document.createElement("b"),p=document.createElement("p");h.textContent=f.label;p.textContent=f.value;body.append(h,p);item.append(n,body);findingsEl.append(item);});
 $("reveal-btn").disabled=state.revealed>=clinicalCase.findings.length;
 $("reveal-btn").textContent=state.revealed>=clinicalCase.findings.length?"همه یافته‌ها نمایش داده شد":"＋ نمایش یافته بعدی";
 $("revealed-count").textContent=digits(state.revealed);updateProgress();
}
function renderOptions(target,options,key){
 target.innerHTML="";
 options.forEach(o=>{const b=document.createElement("button");b.type="button";b.className="option-button";b.setAttribute("aria-pressed","false");const m=document.createElement("span");m.className="option-marker";m.textContent="○";const l=document.createElement("span");l.textContent=o.label;b.append(m,l);b.addEventListener("click",()=>{if(state.submitted)return;state[key]=o.id;[...target.children].forEach(c=>{const active=c===b;c.classList.toggle("selected",active);c.setAttribute("aria-pressed",String(active));c.querySelector(".option-marker").textContent=active?"●":"○";});updateProgress();});target.append(b);});
}
function updateProgress(){
 const decisions=Number(Boolean(state.diagnosis))+Number(Boolean(state.nextStep));
 $("decision-count").textContent=digits(decisions+"/2");
 const percent=Math.round(state.revealed/clinicalCase.findings.length*40+decisions/2*60);
 $("progress-label").textContent=digits(percent)+"٪ تکمیل";$("progress-bar").style.width=percent+"%";$("submit-btn").disabled=decisions!==2||state.submitted;
}
function submitCase(){
 if(!state.diagnosis||!state.nextStep||state.submitted)return;state.submitted=true;
 const d=clinicalCase.diagnoses.find(x=>x.id===state.diagnosis),n=clinicalCase.nextSteps.find(x=>x.id===state.nextStep),content=$("feedback-content");content.innerHTML="";
 [{title:"تشخیص کاری",chosen:d.label,correct:d.id===clinicalCase.bestDiagnosis,explanation:clinicalCase.diagnosisRationale},{title:"اقدام آموزشی بعدی",chosen:n.label,correct:n.id===clinicalCase.bestNextStep,explanation:clinicalCase.nextStepRationale}].forEach(x=>{const card=document.createElement("article");card.className="feedback-item";const status=document.createElement("span");status.className="feedback-status "+(x.correct?"good":"review");status.textContent=x.correct?"انتخاب سنجیده":"نیازمند بازبینی";const h=document.createElement("h3");h.textContent=x.title;const choice=document.createElement("p");choice.className="chosen-answer";choice.textContent="انتخاب شما: "+x.chosen;const explanation=document.createElement("p");explanation.textContent=x.explanation;card.append(status,h,choice,explanation);content.append(card);});
 const score=Number(d.id===clinicalCase.bestDiagnosis)+Number(n.id===clinicalCase.bestNextStep);
 const total=document.createElement("p");total.className="key-takeaway";total.textContent="امتیاز این تمرین: "+digits(score)+ " از ۲ تصمیم درست. "+clinicalCase.keyLearning;content.append(total);
 $("feedback").hidden=false;$("feedback").scrollIntoView({behavior:"smooth",block:"start"});$("submit-btn").textContent="سناریو تکمیل شد ✓";updateProgress();
}
function addChatMessage(who,message){const bubble=document.createElement("div");bubble.className="chat-bubble "+(who==="patient"?"patient":"student");const label=document.createElement("b");label.textContent=who==="patient"?"بیمار":"شما";const body=document.createElement("p");body.textContent=message;bubble.append(label,body);$("chat-messages").append(bubble);$("chat-messages").scrollTop=$("chat-messages").scrollHeight;}
function normalizePersian(value){return value.toLocaleLowerCase("fa").replace(/[ي]/g,"ی").replace(/[ك]/g,"ک").replace(/[ۀة]/g,"ه").replace(/[\u064B-\u065F\u0670]/g,"").replace(/[؟?،؛,.!]/g," ").replace(/\s+/g," ").trim();}
function localPatientAnswer(question){const normalized=normalizePersian(question);let bestMatch=null,bestScore=0;clinicalCase.patientDialogue.forEach(item=>{const score=item.keywords.reduce((total,word)=>{const keyword=normalizePersian(word);return total+(keyword.length>1&&normalized.includes(keyword)?Math.max(1,keyword.length):0);},0);if(score>bestScore){bestScore=score;bestMatch=item;}});return bestMatch?bestMatch.answer:"متوجه منظورتان شدم، اما برای این سؤال پاسخ مشخصی در اطلاعات این سناریو ثبت نشده است. می‌توانید درباره زمان شروع، محل و شدت علامت، علائم همراه، سوابق بیماری، داروها یا حساسیت‌ها سؤال کنید.";}
async function askPatient(question){
 const q=question.trim();if(!q)return;
 const status=document.querySelector(".chat-online");
 addChatMessage("student",q);
 state.chatHistory.push({role:"user",content:q});
 if(AI_API_URL){
   status.textContent="در حال فکر کردن…";
   try{
     const response=await fetch(AI_API_URL,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({
       question:q,
       caseTitle:clinicalCase.title,
       patient:clinicalCase.patient,
       presentation:clinicalCase.presentation,
       findings:clinicalCase.findings,
       dialogueFacts:clinicalCase.patientDialogue,
       history:state.chatHistory.slice(-13,-1)
     })});
     const data=await response.json();
     if(!response.ok)throw new Error(data.error||"سرویس پاسخ‌گو نیست");
     const answer=String(data.answer||"").trim();
     if(!answer)throw new Error("پاسخ خالی دریافت شد");
     addChatMessage("patient",answer);
     state.chatHistory.push({role:"assistant",content:answer});
     status.textContent="● بیمار مجازی با هوش مصنوعی";
     return;
   }catch(error){
     console.error("AI patient chat failed:",error);
     status.textContent="● پاسخ محلی؛ اتصال هوش مصنوعی ناموفق بود";
     addChatMessage("patient",localPatientAnswer(q)+" (اتصال هوش مصنوعی برقرار نشد؛ این پاسخ از نسخه محلی سناریو است.)");
     return;
   }
 }
 const answer=localPatientAnswer(q);
 addChatMessage("patient",answer);
 state.chatHistory.push({role:"assistant",content:answer});
 status.textContent="● حالت آزمایشی؛ هوش مصنوعی هنوز متصل نیست";
}
function resetCase(scroll=true){
 state.revealed=0;state.diagnosis=null;state.nextStep=null;state.submitted=false;state.chatHistory=[];$("feedback").hidden=true;$("submit-btn").textContent="ثبت تصمیم‌ها ←";
 $("case-title").textContent=clinicalCase.title;$("patient-name").textContent=clinicalCase.patient.name;$("patient-meta").textContent=clinicalCase.patient.meta;$("presentation").textContent=clinicalCase.presentation;
 $("revealed-count").textContent="۰";$("chat-messages").innerHTML="";document.querySelector(".chat-online").textContent=AI_API_URL?"● بیمار مجازی با هوش مصنوعی":"● حالت آزمایشی؛ هوش مصنوعی هنوز متصل نیست";addChatMessage("patient","سلام. ممنون که به صحبت‌هایم گوش می‌دهید. چه چیزی می‌خواهید درباره وضعیت من بدانید؟");renderLibrary();renderFindings();renderOptions(diagnosisEl,clinicalCase.diagnoses,"diagnosis");renderOptions(nextEl,clinicalCase.nextSteps,"nextStep");updateProgress();if(scroll)window.scrollTo({top:0,behavior:"smooth"});
}
picker.addEventListener("change",()=>{clinicalCase=caseData.find(c=>c.id===picker.value)||caseData[0];resetCase();});
$("reveal-btn").addEventListener("click",()=>{if(state.revealed<clinicalCase.findings.length)state.revealed++;renderFindings();});
$("chat-form").addEventListener("submit",event=>{event.preventDefault();const input=$("chat-input");askPatient(input.value);input.value="";input.focus();});document.querySelectorAll("[data-question]").forEach(button=>button.addEventListener("click",()=>askPatient(button.dataset.question)));
$("submit-btn").addEventListener("click",submitCase);$("reset-btn").addEventListener("click",()=>resetCase());resetCase(false);
