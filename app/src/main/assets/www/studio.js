(function(){
const $=id=>document.getElementById(id);
const tree=$('fsTree'),edTab=$('edTab'),edCode=$('edCode'),term=$('term'),cur=$('cur'),win=$('pcw');
if(!tree)return;
let ents=[],files={},active=null,tok=0,temp=null,speed=1;
const wait=ms=>new Promise(r=>setTimeout(r,ms/speed));
const KW=/\b(def|return|for|in|if|else|import|print|range|sum|zip|max|True|False|None|lambda|open|list|round|map|len)\b/g;
function esc(s){return s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');}
const TOK=new RegExp('("[^"]*")|(\\b\\d+(?:\\.\\d+)?\\b)|'+KW.source,'g');
function hl(c){return c.split('\n').map(l=>{const i=l.indexOf('#');const code=i>=0?l.slice(0,i):l,cm=i>=0?l.slice(i):'';let out='',last=0;
code.replace(TOK,function(m,s,n){const off=arguments[arguments.length-2];out+=esc(code.slice(last,off))+'<b class="'+(s?'s':n?'n':'k')+'">'+esc(m)+'</b>';last=off+m.length;return m;});
return out+esc(code.slice(last))+(cm?'<b class="c">'+esc(cm)+'</b>':'');}).join('\n');}
function render(typing){
 const rows=[...ents].sort((a,b)=>a.p<b.p?-1:1);
 let h='';rows.forEach(e=>{const d=e.p.split('/').length-1,n=e.p.split('/').pop();h+='<div class="fr'+(e.p===active?' on':'')+(e.nw?' nw':'')+'" style="padding-left:'+(6+d*14)+'px">'+(e.f?'📁':'📄')+' '+esc(n)+'</div>';});
 if(temp)h+='<div class="fr nw" style="padding-left:'+(6+temp.d*14)+'px">'+(temp.f?'📁':'📄')+' '+esc(temp.t)+'<i class="cr"></i></div>';
 if(!ents.length&&!temp)h='<div class="fr dim">(خالی — کوئی فولڈر نہیں)</div>';
 tree.innerHTML=h;
 edTab.textContent=active?active.split('/').pop():'—';
 edCode.innerHTML=active?hl(files[active]||'')+(typing?'<i class="cr"></i>':''):'<span class="dim">// فائل کھولنے کا انتظار…</span>';
 edCode.scrollTop=edCode.scrollHeight;
 const on=tree.querySelector('.on')||tree.querySelector('.nw');if(on)tree.scrollTop=Math.max(0,on.offsetTop-tree.clientHeight/2);
}
function has(p){return ents.some(e=>e.p===p);}
function add(p,f){const parts=p.split('/');for(let i=1;i<parts.length;i++){const d=parts.slice(0,i).join('/');if(!has(d))ents.push({p:d,f:true});}if(!has(p))ents.push({p,f});if(!f&&files[p]===undefined)files[p]='';}
function reset(){ents=[];files={};active=null;temp=null;term.textContent='';cur.style.opacity=0;render();}
function termLine(t,cls){const d=document.createElement('div');if(cls)d.className=cls;d.textContent=t;term.appendChild(d);term.scrollTop=term.scrollHeight;return d;}
function applyInstant(a,skipView){const k=a[0];
 if(k==='mkdir')add(a[1],true);else if(k==='touch')add(a[1],false);else if(k==='open')active=a[1];
 else if(k==='type'){add(a[1],false);active=a[1];files[a[1]]=(files[a[1]]||'')+a[2];}
 else if(k==='write'){add(a[1],false);active=a[1];files[a[1]]=a[2];}
 else if(k==='show'){if(!skipView){term.textContent='';a[1].forEach(l=>termLine(l,'out'));}}
 else if(k==='run'){if(!skipView){termLine('$ '+a[1],'cmd');a[2].split('\n').forEach(l=>termLine(l,'out'));}(a[3]||[]).forEach(p=>add(p,false));}}
function state(ch,upto){tok++;reset();if(ch==null)return;const S=window.SYL;for(let c=0;c<ch;c++)S[c].beats.forEach(b=>b.acts.forEach(a=>{if(a[0]!=='open')applyInstant(a,true);}));active=null;S[ch].beats.forEach((b,i)=>{if(i<upto)b.acts.forEach(a=>applyInstant(a,false));});render();}
async function pointTo(el,t){if(!el)return;const w=win.getBoundingClientRect(),r=el.getBoundingClientRect();cur.style.opacity=1;cur.style.transform='translate('+(r.left-w.left+r.width/2)+'px,'+(r.top-w.top+r.height/2)+'px)';await wait(650);if(t!==tok)return;el.classList.add('press');await wait(220);el.classList.remove('press');}
async function typeText(p,txt,t){files[p]=files[p]||'';let i=0;while(i<txt.length){if(t!==tok)return;const n=txt[i]==='\n'?1:(txt.length>400?5:3);files[p]+=txt.substr(i,n);i+=n;render(true);await wait(34);}render();}
async function act(a,t){const k=a[0];
 if(k==='mkdir'||k==='touch'){const f=k==='mkdir';await pointTo($(f?'bFolder':'bFile'),t);if(t!==tok)return;const d=a[1].split('/').length-1,n=a[1].split('/').pop();temp={t:'',d,f};for(const ch of n){if(t!==tok)return;temp.t+=ch;render();await wait(70);}await wait(250);if(t!==tok)return;temp=null;add(a[1],f);const e=ents.find(x=>x.p===a[1]);e.nw=1;render();await wait(500);if(t!==tok)return;delete e.nw;render();}
 else if(k==='open'){active=a[1];render();await wait(450);}
 else if(k==='type'){add(a[1],false);active=a[1];render(true);await wait(300);await typeText(a[1],a[2],t);}
 else if(k==='write'){add(a[1],false);active=a[1];files[a[1]]='';render(true);await wait(300);await typeText(a[1],a[2],t);}
 else if(k==='show'){term.textContent='';for(const l of a[1]){if(t!==tok)return;termLine(l,'out');await wait(420);}await wait(500);}
 else if(k==='run'){await pointTo($('bRun'),t);if(t!==tok)return;term.textContent='';const d=termLine('','cmd');for(let i=1;i<=a[1].length+2;i++){if(t!==tok)return;d.textContent=('$ '+a[1]).slice(0,i);await wait(45);}await wait(600);for(const l of a[2].split('\n')){if(t!==tok)return;termLine(l,'out');await wait(380);}for(const p of (a[3]||[])){if(t!==tok)return;add(p,false);const e=ents.find(x=>x.p===p);e.nw=1;render();await wait(450);delete e.nw;}render();}
}
async function animate(acts){const t=++tok;for(const a of acts){if(t!==tok)return;await act(a,t);}if(t===tok)cur.style.opacity=0;}
function abort(){tok++;temp=null;cur.style.opacity=0;}
window.STUDIO={state,animate,abort,reset,setSpeed:v=>speed=v};
reset();
})();
