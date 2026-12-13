(function(){
const synth=window.speechSynthesis;
let voice=null,steps=[],si=0,run=false,tok=0;
const $$=id=>document.getElementById(id);
const bot=$$('robot'),board=$$('board'),sel=$$('tLesson'),playB=$$('tPlay'),ans=$$('tAnswer');
sel.innerHTML=modules.map((m,i)=>`<option value="${i}">${i+1}. ${m[0]}</option>`).join('');
function pick(){if(!synth){$$('tVoice').textContent='اس ڈیوائس میں آواز دستیاب نہیں؛ استاد متن کے ساتھ پڑھائے گا۔';return;}
const v=synth.getVoices();voice=v.find(x=>/^ur/i.test(x.lang))||null;
$$('tVoice').textContent=voice?'اردو آواز تیار ✓':'اردو آواز نہیں ملی۔ فون Settings ← Text-to-speech ← Google میں اردو ڈاؤنلوڈ کریں۔ تب تک استاد متن کے ساتھ پڑھائے گا۔';}
pick();if(synth)synth.onvoiceschanged=pick;
const DEMOS={
0:'mail = "Free prize! Click now"\nwords = ["free", "prize", "click"]\nscore = sum(1 for w in words if w in mail.lower())\nprint("Spam" if score >= 2 else "Normal", "- score:", score)',
1:'name = "ADN Academy"\nfor n in range(1, 4):\n    print(name, n)',
2:'nums = [2, 4, 6]\nmean = sum(nums) / len(nums)\nprint("Mean =", mean)',
3:'marks = {"Ali": 72, "Sara": 88, "Hamza": 65}\nprint("Average:", sum(marks.values()) / len(marks))\nbest = max(marks, key=marks.get)\nprint("Top:", best, marks[best])',
4:'area = [1, 2, 3, 4]\nprice = [10, 20, 30, 40]\nrate = price[0] / area[0]\nprint("Predict area 5:", rate * 5)',
5:'x, w, b = 2.0, 0.5, 1.0\nout = x * w + b\nprint("Neuron output:", out)',
7:'text = "yeh course bahut acha hai"\nprint(text.split())\nprint("Tokens:", len(text.split()))',
9:'role = "Python teacher"\ntask = "explain list"\nprint(f"You are a {role}. Please {task} in Urdu with 2 examples.")',
10:'steps = ["question", "search lesson", "answer", "verify"]\nfor i, s in enumerate(steps, 1):\n    print(i, s)'
};
let curDemo='';
const TM={};
function finishType(slot){const x=TM[slot];if(!x)return;clearInterval(x.t);x.el.textContent=x.text;delete TM[slot];}
function finishAll(){Object.keys(TM).forEach(finishType);}
function typeInto(slot,el,text,ms){finishType(slot);el.textContent='';let i=0;const per=Math.max(18,Math.min(55,ms/Math.max(1,text.length)));const x={el,text,t:setInterval(()=>{i++;el.textContent=text.slice(0,i);if(i>=text.length){clearInterval(x.t);delete TM[slot];}},per)};TM[slot]=x;}
async function runDemo(code){const out=$$('scrOut');out.textContent='▶ چل رہا ہے… (پہلی بار Python لوڈ ہونے میں وقت لگتا ہے)';
try{const py=await loadPython();const ch=[];py.setStdout({batched:s=>ch.push(s)});py.setStderr({batched:s=>ch.push(s)});await py.runPythonAsync(code);out.textContent='Output:\n'+(ch.join('\n')||'—');await say('دیکھیں، کوڈ چلنے کے بعد یہ نتیجہ آیا۔');}
catch(e){out.textContent='نتیجہ دکھانے کے لیے انٹرنیٹ درکار ہے۔';}}
function build(i){const m=modules[i],l=lessons[i],s=[];
const code=/print\(|=|def /.test(l.example)&&/[a-z]\(/i.test(l.example)&&l.example.includes('\n');
s.push({h:'آج کا سبق',b:m[0],say:'السلام علیکم! میں آپ کا AI استاد، شمشیر اسلم ہوں۔ آج کا سبق ہے: '+m[0]+'۔'});
s.push({h:'تعارف',b:l.intro,say:l.intro});
l.points.forEach((p,k)=>s.push({h:'نکتہ '+(k+1)+' / '+l.points.length,b:p,say:'نکتہ نمبر '+(k+1)+'۔ '+p}));
s.push({h:'مثال',b:l.example,pre:code,say:code?'اب بورڈ پر دی گئی مثال غور سے دیکھیں اور اسے Python لیب میں خود چلا کر دیکھیں۔':'اب ایک مثال دیکھیں۔ '+l.example});
if(DEMOS[i])s.push({h:'اسکرین پر عملی مثال',b:'کوڈ اسکرین پر لکھا جا رہا ہے',demo:DEMOS[i],say:'اب میں اسکرین پر یہ کوڈ لکھ کر چلاتا ہوں۔ غور سے دیکھیں۔'});
s.push({h:'آپ کی مشق',b:l.task,say:'اب آپ کی مشق۔ '+l.task});
s.push({h:'سوال؟',b:'کیا سبق سمجھ آیا؟ نیچے سوال لکھیں یا بولیں۔',say:'یہ سبق مکمل ہوا۔ اگر کوئی سوال ہو تو نیچے لکھ کر یا بول کر پوچھ لیں۔ شاباش!'});
s.forEach((x,j)=>{x.sc=j<2?{k:0,n:1}:j<2+l.points.length?{k:j-2,n:l.points.length}:j>=s.length-2?{k:0,n:1}:{k:99,n:1};});
return s;}
function show(n){const s=steps[n];if(!s)return;finishAll();board.innerHTML=`<span class="eyebrow">${esc(s.h)} ✍️</span>${s.pre?'<pre id="bw"></pre>':'<p id="bw"></p>'}`;
const sc=$$('scr');sc.hidden=!s.demo;if(s.demo){curDemo=s.demo;$$('scrCode').textContent=s.demo;$$('scrOut').textContent='';}
typeInto('b',$$('bw'),s.b,9000);if(window.PRAC)PRAC.show(+sel.value,s.sc||{k:0,n:1});$$('tBar').style.width=Math.round((n+1)/steps.length*100)+'%';}
function load(){stop();steps=build(+sel.value);si=0;show(0);ans.hidden=true;}
const API=(localStorage.getItem('adn_ai_endpoint')||'https://adn-academy-api.onrender.com').replace(/\/$/,'');
let cur=null,curFin=null,bad=0,lastErr='';const cache=new Map();const player=new Audio();player.preload='auto';
function unlock(){try{player.src='data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA=';const p=player.play();if(p&&p.catch)p.catch(()=>{});}catch(e){}}
function getAudio(text){if(Date.now()<bad)return Promise.resolve(null);if(cache.has(text))return cache.get(text);
const p=(async()=>{for(let a=0;a<2;a++){try{const c=new AbortController();const to=setTimeout(()=>c.abort(),50000);const r=await fetch(API+'/api/tts',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({text}),signal:c.signal});clearTimeout(to);if(r.ok)return URL.createObjectURL(await r.blob());lastErr='HTTP '+r.status;if(r.status!==429&&r.status!==502)break;}catch(e){lastErr=(e&&e.name)||'network';}await new Promise(r=>setTimeout(r,4000));}bad=Date.now()+45000;cache.delete(text);return null;})();cache.set(text,p);return p;}
function prefetch(n){if(steps[n])getAudio(steps[n].say);}
function say(text){return new Promise(async res=>{let d=false;const fin=()=>{if(d)return;d=true;curFin=null;cur=null;bot.classList.remove('talk');res();};curFin=fin;
const fb=()=>{if(d)return;bot.classList.add('talk');const v=synth?synth.getVoices().find(x=>/^ur/i.test(x.lang)):null;if(v){const s=new SpeechSynthesisUtterance(text);s.voice=v;s.lang=v.lang;s.rate=.88;s.onend=fin;s.onerror=fin;synth.speak(s);}else setTimeout(fin,Math.max(1800,text.length*75));};
$$('tVoice').textContent='استاد تیار ہو رہا ہے…';const u=await getAudio(text);if(d)return;
if(!u){$$('tVoice').textContent='⚠ Gemini آواز نہیں ملی ('+(lastErr||'سرور سویا ہوا')+') — متن کے ساتھ پڑھائی ہو رہی ہے';fb();return;}
bot.classList.add('talk');cur=player;player.onended=fin;player.onerror=()=>{$$('tVoice').textContent='⚠ آواز فائل چل نہیں سکی';fb();};player.src=u;
$$('tVoice').textContent='🔊 آواز: Gemini AI';
const pr=player.play();if(pr&&pr.catch)pr.catch(e=>{$$('tVoice').textContent='⚠ فون نے آواز چلانے کی اجازت نہیں دی ('+(e&&e.name)+')';fb();});});}
const wait=ms=>new Promise(r=>setTimeout(r,ms));
function stop(){run=false;tok++;if(synth)synth.cancel();if(cur){try{cur.pause()}catch(e){}}if(curFin)curFin();finishAll();bot.classList.remove('talk');playB.textContent='▶ شروع';}
async function play(){if(run)return;if(!steps.length)load();if(si>=steps.length){si=0;}run=true;const t=++tok;playB.textContent='⏸ روکیں';
while(run&&t===tok&&si<steps.length){const s=steps[si];show(si);prefetch(si+1);const sp=say(s.say);if(s.demo)typeInto('c',$$('scrCode'),s.demo,7000);await sp;if(!run||t!==tok)return;if(s.demo){await runDemo(s.demo);if(!run||t!==tok)return;}si++;await wait(600);}
if(run&&t===tok){run=false;playB.textContent='▶ دوبارہ';si=steps.length-1;let i=+sel.value;if(!completed.includes(i)){completed.push(i);localStorage.setItem('adn_done',JSON.stringify(completed));updateProgress();renderCards();}}}
function jump(n){const was=run;stop();si=Math.max(0,Math.min(steps.length-1,n));show(si);if(was)play();}
playB.onclick=()=>{if(run)stop();else{unlock();play();}};
$$('tPrev').onclick=()=>jump(si-1);$$('tNext').onclick=()=>jump(si+1);sel.onchange=load;
async function ask(q){stop();ans.hidden=false;ans.textContent='استاد سوچ رہا ہے…';let a;try{a=await askOnlineTutor(q);}catch(e){a=null;}
if(!a)a=localTutor(q);ans.textContent=a;await say(a);}
$$('tAsk').onsubmit=e=>{e.preventDefault();unlock();const i=$$('tInput'),q=i.value.trim();if(!q)return;i.value='';ask(q);};
const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
if(SR){const mic=$$('tMic');mic.hidden=false;mic.onclick=()=>{try{stop();const r=new SR();r.lang='ur-PK';r.onresult=ev=>{const q=ev.results[0][0].transcript;$$('tInput').value=q;ask(q);};r.onerror=()=>{ans.hidden=false;ans.textContent='مائیک سے آواز نہیں سنی جا سکی؛ براہِ کرم لکھ کر پوچھیں۔';};r.start();}catch(e){}};}
$$('scrOpen').onclick=()=>{stop();$('#codeEditor').value=curDemo;showPage('lab');};
load();
})();
