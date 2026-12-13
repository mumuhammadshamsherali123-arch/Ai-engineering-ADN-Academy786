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
function build(i){const m=modules[i],l=lessons[i],s=[];
const code=/print\(|=|def /.test(l.example)&&/[a-z]\(/i.test(l.example)&&l.example.includes('\n');
s.push({h:'آج کا سبق',b:m[0],say:'السلام علیکم! آج کا سبق ہے: '+m[0]+'۔'});
s.push({h:'تعارف',b:l.intro,say:l.intro});
l.points.forEach((p,k)=>s.push({h:'نکتہ '+(k+1)+' / '+l.points.length,b:p,say:'نکتہ نمبر '+(k+1)+'۔ '+p}));
s.push({h:'مثال',b:l.example,pre:code,say:code?'اب بورڈ پر دی گئی مثال غور سے دیکھیں اور اسے Python لیب میں خود چلا کر دیکھیں۔':'اب ایک مثال دیکھیں۔ '+l.example});
s.push({h:'آپ کی مشق',b:l.task,say:'اب آپ کی مشق۔ '+l.task});
s.push({h:'سوال؟',b:'کیا سبق سمجھ آیا؟ نیچے سوال لکھیں یا بولیں۔',say:'یہ سبق مکمل ہوا۔ اگر کوئی سوال ہو تو نیچے لکھ کر یا بول کر پوچھ لیں۔ شاباش!'});
return s;}
function show(n){const s=steps[n];if(!s)return;board.innerHTML=`<span class="eyebrow">${esc(s.h)}</span>${s.pre?'<pre>'+esc(s.b)+'</pre>':'<p>'+esc(s.b)+'</p>'}`;$$('tBar').style.width=Math.round((n+1)/steps.length*100)+'%';}
function load(){stop();steps=build(+sel.value);si=0;show(0);ans.hidden=true;}
function say(text){return new Promise(res=>{bot.classList.add('talk');let d=false;const fin=()=>{if(d)return;d=true;bot.classList.remove('talk');res();};
if(voice&&synth){const u=new SpeechSynthesisUtterance(text);u.voice=voice;u.lang=voice.lang;u.rate=.88;u.onend=fin;u.onerror=fin;synth.speak(u);}else setTimeout(fin,Math.max(1800,text.length*75));});}
const wait=ms=>new Promise(r=>setTimeout(r,ms));
function stop(){run=false;tok++;if(synth)synth.cancel();bot.classList.remove('talk');playB.textContent='▶ شروع';}
async function play(){if(run)return;if(!steps.length)load();if(si>=steps.length){si=0;}run=true;const t=++tok;playB.textContent='⏸ روکیں';
while(run&&t===tok&&si<steps.length){show(si);await say(steps[si].say);if(!run||t!==tok)return;si++;await wait(600);}
if(run&&t===tok){run=false;playB.textContent='▶ دوبارہ';si=steps.length-1;let i=+sel.value;if(!completed.includes(i)){completed.push(i);localStorage.setItem('adn_done',JSON.stringify(completed));updateProgress();renderCards();}}}
function jump(n){const was=run;stop();si=Math.max(0,Math.min(steps.length-1,n));show(si);if(was)play();}
playB.onclick=()=>run?stop():play();
$$('tPrev').onclick=()=>jump(si-1);$$('tNext').onclick=()=>jump(si+1);sel.onchange=load;
async function ask(q){stop();ans.hidden=false;ans.textContent='استاد سوچ رہا ہے…';let a;try{a=await askOnlineTutor(q);}catch(e){a=null;}
if(!a)a=localTutor(q);ans.textContent=a;await say(a);}
$$('tAsk').onsubmit=e=>{e.preventDefault();const i=$$('tInput'),q=i.value.trim();if(!q)return;i.value='';ask(q);};
const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
if(SR){const mic=$$('tMic');mic.hidden=false;mic.onclick=()=>{try{stop();const r=new SR();r.lang='ur-PK';r.onresult=ev=>{const q=ev.results[0][0].transcript;$$('tInput').value=q;ask(q);};r.onerror=()=>{ans.hidden=false;ans.textContent='مائیک سے آواز نہیں سنی جا سکی؛ براہِ کرم لکھ کر پوچھیں۔';};r.start();}catch(e){}};}
load();
})();
