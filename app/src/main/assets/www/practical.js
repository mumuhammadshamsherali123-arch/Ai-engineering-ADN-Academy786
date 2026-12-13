(function(){
const cv=document.getElementById('pc');if(!cv)return;const g=cv.getContext('2d');const W=cv.width,H=cv.height;
const C={blue:'#68a5ff',cyan:'#56dfd0',gold:'#f4c66a',red:'#e17d82',green:'#50d6a5',txt:'#e4ecff',dim:'#6f84ad'};
const R=i=>{const s=Math.sin(i*127.1+311.7)*43758.5453;return s-Math.floor(s);};
function txt(s,x,y,col,sz,al){g.fillStyle=col||C.txt;g.font=(sz||14)+'px Inter,Arial,sans-serif';g.textAlign=al||'center';g.textBaseline='middle';g.fillText(s,x,y);}
function rr(x,y,w,h,r){g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath();}
function box(x,y,w,h,col,label){g.lineWidth=2;g.strokeStyle=col;g.fillStyle=col+'33';rr(x,y,w,h,12);g.fill();g.stroke();let sz=14;g.font=sz+'px Inter,Arial,sans-serif';while(g.measureText(label).width>w-10&&sz>9){sz--;g.font=sz+'px Inter,Arial,sans-serif';}txt(label,x+w/2,y+h/2,C.txt,sz);}
function flow(labels,loop){return t=>{const n=labels.length,bw=Math.min(130,(W-40)/n-26),gap=(W-40-bw*n)/Math.max(1,n-1),y=H/2-40,h=54,sp=0.9;const act=Math.floor(t*sp)%n;
for(let i=0;i<n;i++){const x=20+i*(bw+gap);box(x,y,bw,h,i===act?C.gold:C.blue,labels[i]);
if(i<n-1){const x1=x+bw,x2=x+bw+gap;g.strokeStyle=C.dim;g.lineWidth=2;g.beginPath();g.moveTo(x1,y+h/2);g.lineTo(x2,y+h/2);g.stroke();
const q=t*sp-i,f=q-Math.floor(q/n)*n;if(f>=0&&f<1){g.fillStyle=C.cyan;g.beginPath();g.arc(x1+gap*f,y+h/2,6,0,7);g.fill();}}}
if(loop){const x0=20+bw/2,xl=20+(n-1)*(bw+gap)+bw/2;g.strokeStyle=C.dim;g.lineWidth=2;g.beginPath();g.moveTo(xl,y+h);g.bezierCurveTo(xl,y+h+75,x0,y+h+75,x0,y+h);g.stroke();txt('repeat ↺',W/2,y+h+58,C.dim,13);}
txt('▶ '+labels[act],W/2,H-26,C.cyan,15);};}
function bars(vals,labels,mean){return t=>{const p=Math.min(1,(t%6)/1.6),n=vals.length,mx=Math.max(...vals)*1.15,bw=Math.min(70,(W-80)/n-16),base=H-48,ph=H-100;
g.strokeStyle=C.dim;g.beginPath();g.moveTo(30,base);g.lineTo(W-30,base);g.stroke();
for(let i=0;i<n;i++){const x=W/2-(n*(bw+16))/2+i*(bw+16)+8,h=vals[i]/mx*ph*p;g.fillStyle=C.blue;rr(x,base-h,bw,Math.max(1,h),6);g.fill();txt(labels[i],x+bw/2,base+16,C.txt,12);if(p>0.95)txt(String(vals[i]),x+bw/2,base-h-12,C.gold,13);}
if(mean&&p>=1){const m=vals.reduce((a,b)=>a+b,0)/n,y=base-m/mx*ph;g.setLineDash([6,5]);g.strokeStyle=C.green;g.lineWidth=2;g.beginPath();g.moveTo(30,y);g.lineTo(W-30,y);g.stroke();g.setLineDash([]);txt('mean = '+(Math.round(m*10)/10),W-90,y-12,C.green,14);}};}
function coin(){return t=>{const n=Math.floor(t*6)%80+1;let h=0;for(let i=0;i<n;i++)if(R(i+3)>0.5)h++;const tl=n-h,base=H-48,ph=H-110;g.strokeStyle=C.dim;g.beginPath();g.moveTo(30,base);g.lineTo(W-30,base);g.stroke();
[[h,'Heads',C.gold,W/2-90],[tl,'Tails',C.cyan,W/2+30]].forEach(a=>{const hh=a[0]/80*ph*1.6;g.fillStyle=a[2];rr(a[3],base-hh,60,Math.max(2,hh),6);g.fill();txt(a[1]+' '+a[0],a[3]+30,base+16,C.txt,13);});txt('Flips: '+n+'  →  P(Heads) ≈ '+(h/n).toFixed(2),W/2,30,C.txt,15);};}
function fit(){return t=>{const p=Math.min(1,(t%7)/3.5),ox=50,oy=H-40,sx=(W-100)/10,sy=(H-80)/22;g.strokeStyle=C.dim;g.beginPath();g.moveTo(ox,oy);g.lineTo(W-30,oy);g.moveTo(ox,oy);g.lineTo(ox,30);g.stroke();
const pts=[];for(let i=1;i<=9;i++)pts.push([i,2*i+(R(i)-0.5)*3]);const w=2*p;
pts.forEach(a=>{const px=ox+a[0]*sx,py=oy-a[1]*sy;g.strokeStyle='rgba(225,125,130,.5)';g.beginPath();g.moveTo(px,py);g.lineTo(px,oy-w*a[0]*sy);g.stroke();g.fillStyle=C.gold;g.beginPath();g.arc(px,py,5,0,7);g.fill();});
g.strokeStyle=C.cyan;g.lineWidth=3;g.beginPath();g.moveTo(ox,oy);g.lineTo(ox+10*sx,oy-w*10*sy);g.stroke();txt('y = w·x   w = '+w.toFixed(2),W/2,24,C.cyan,15);txt(p>=1?'✔ learned: predict x=10 → '+(w*10).toFixed(0):'learning…',W/2,H-12,C.txt,13);};}
function classify(){return t=>{const tot=24,n=Math.min(tot,Math.floor((t%10)*4));g.strokeStyle=C.dim;g.setLineDash([6,5]);g.beginPath();g.moveTo(W/2-60,20);g.lineTo(W/2+60,H-20);g.stroke();g.setLineDash([]);
for(let i=0;i<n;i++){const a=i%2===0,cx=a?W/2-130:W/2+130,x=cx+(R(i)-0.5)*130,y=H/2+(R(i+50)-0.5)*170;g.fillStyle=a?C.cyan:C.gold;g.beginPath();g.arc(x,y,6,0,7);g.fill();}
if(t%10>6.5){const left=Math.floor(t*2)%2===0,x=left?W/2-120:W/2+120;g.fillStyle='#fff';g.beginPath();g.arc(x,H/2,8,0,7);g.fill();txt('?  →  '+(left?'Class A':'Class B'),x,H/2-24,left?C.cyan:C.gold,14);}txt('Classification: new point goes to nearest group',W/2,H-12,C.txt,13);};}
function net(L){return t=>{const lx=L.map((n,i)=>60+i*((W-120)/(L.length-1))),pos=L.map((n,i)=>Array.from({length:n},(_,j)=>[lx[i],H/2+(j-(n-1)/2)*48]));const act=Math.floor(t*2)%(L.length+1);
for(let i=0;i<L.length-1;i++)pos[i].forEach(a=>pos[i+1].forEach(b=>{g.strokeStyle=act===i+1?'rgba(86,223,208,.7)':'rgba(111,132,173,.35)';g.lineWidth=1;g.beginPath();g.moveTo(a[0],a[1]);g.lineTo(b[0],b[1]);g.stroke();}));
pos.forEach((l,i)=>l.forEach(a=>{g.fillStyle=act===i?C.gold:C.blue;g.beginPath();g.arc(a[0],a[1],12,0,7);g.fill();}));
const nm=L.length===4?['Input','Hidden','Hidden','Output']:['Input','Hidden','Output'];nm.forEach((s,i)=>txt(s,lx[i],H-16,C.txt,13));};}
function pixels(){return t=>{const cols=14,rows=9,cs=22,ox=(W-cols*cs)/2-60,oy=40,sc=(t%6)/5;for(let r=0;r<rows;r++)for(let c=0;c<cols;c++){const d=Math.hypot(c-6.5,r-4.5),v=d<3.4?0.85-d*0.1:0.12+R(r*cols+c)*0.2;const sh=Math.floor(Math.max(0,Math.min(255,v*255)));g.fillStyle='rgb('+sh+','+sh+','+Math.floor(sh*0.9+20)+')';g.fillRect(ox+c*cs,oy+r*cs,cs-1,rows*0+cs-1);}
const sx=ox+Math.min(1,sc)*cols*cs;g.strokeStyle=C.cyan;g.lineWidth=2;g.beginPath();g.moveTo(sx,oy-6);g.lineTo(sx,oy+rows*cs+6);g.stroke();
if(sc>=1||t%6>5){g.strokeStyle=C.green;g.lineWidth=3;g.strokeRect(ox+2.7*cs,oy+1.2*cs,7.6*cs,7*cs);txt('object: 92%',ox+6.5*cs,oy-18,C.green,15);}
txt('pixels → features → label',W-120,H/2,C.txt,13);};}
function tokens(s){const w=s.split(' ');return t=>{const k=Math.min(w.length,Math.floor((t%8)*1.5)),cw=84,ox=W/2-(w.length*(cw+8))/2;
w.forEach((x,i)=>{if(i<k){box(ox+i*(cw+8),70,cw,40,C.blue,x);if(t%8>5)txt(String(100+i*37),ox+i*(cw+8)+cw/2,140,C.gold,15);}});txt('"'+s+'"',W/2,30,C.dim,14);if(t%8>5)txt('words → numbers (token ids / vectors)',W/2,180,C.cyan,14);txt('Tokenization',W/2,H-16,C.txt,14);};}
function vars(){return t=>{const n=1+Math.floor(t*1.2)%3;box(30,40,200,44,C.blue,'name = "ADN Academy"');box(30,100,200,44,C.gold,'n = '+n);txt('for n in range(1, 4):',W-190,60,C.cyan,15);
g.fillStyle='#08101f';rr(W/2+20,100,W/2-50,150,10);g.fill();txt('Output',W/2+60,116,C.dim,12);for(let i=1;i<=n;i++)txt('ADN Academy '+i,W/2+40,130+i*26,C.green,14,'left');txt('variable = name + value',130,H-24,C.txt,13);};}
const SC={
0:[flow(['Input','AI Model','Output']),flow(['Data','Learn Patterns','Predict']),classify()],
1:[vars(),flow(['Code','Python','Result'])],
2:[bars([2,4,6],['2','4','6'],true),coin()],
3:[flow(['Collect','Clean','Analyze','Chart']),bars([72,88,65,90,55],['Ali','Sara','Hamza','Zain','Aisha'],true)],
4:[fit(),classify(),flow(['Train','Test','Evaluate'])],
5:[net([3,4,4,2]),flow(['Input','Layers','Loss','Backprop'],true)],
6:[pixels(),flow(['Image','Features','Label'])],
7:[tokens('yeh course bahut acha hai'),flow(['Text','Tokens','Vectors','Meaning'])],
8:[flow(['Prompt','LLM','Answer']),flow(['Question','Search Docs','LLM','Answer'])],
9:[flow(['Role','Task','Context','Format']),flow(['Prompt','Result','Improve'],true)],
10:[flow(['Goal','Plan','Tool','Check'],true),flow(['Question','Find Lesson','Answer','Verify'])],
11:[flow(['Problem','Data','Model','App','Test']),bars([60,72,85,92],['v1','v2','v3','v4'])]
};
let cur=SC[0][0],t0=performance.now();
function draw(t){g.clearRect(0,0,W,H);g.fillStyle='#050a14';g.fillRect(0,0,W,H);try{cur(t);}catch(e){}}
function loop(){if(!document.hidden&&cv.offsetParent)draw((performance.now()-t0)/1000);requestAnimationFrame(loop);}
window.PRAC={show(i,sc){const L=SC[i]||SC[0];const k=Math.max(0,sc&&sc.k||0),n=Math.max(1,sc&&sc.n||1);const nx=L[Math.min(L.length-1,Math.floor(Math.min(k,n-1+ (k>=99?99:0))*L.length/n))];if(nx!==cur){cur=nx;t0=performance.now();}},_draw:draw,_SC:SC};
loop();
})();
