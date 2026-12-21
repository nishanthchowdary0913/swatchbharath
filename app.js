(function(){
var calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
/* ---- tiny 3D engine ---- */
function rot(p,ax,ay){var c=Math.cos(ay),s=Math.sin(ay),x=p[0]*c+p[2]*s,z=-p[0]*s+p[2]*c,y=p[1];c=Math.cos(ax);s=Math.sin(ax);return[x,y*c-z*s,y*s+z*c]}
function poly(n,r1,r2,h,col,cap){var v=[],f=[],i,a;for(i=0;i<n;i++){a=i/n*6.283;v.push([Math.cos(a)*r1,h/2,Math.sin(a)*r1])}for(i=0;i<n;i++){a=i/n*6.283;v.push([Math.cos(a)*r2,-h/2,Math.sin(a)*r2])}
for(i=0;i<n;i++){var j=(i+1)%n;f.push({i:[i,j,j+n,i+n],c:col})}var top=[],bot=[];for(i=0;i<n;i++){top.push(i+n);bot.push(i)}if(cap!==false)f.push({i:top,c:col});f.push({i:bot,c:col});return{v:v,f:f}}
function sphere(){var t=1.618,v=[[-1,t,0],[1,t,0],[-1,-t,0],[1,-t,0],[0,-1,t],[0,1,t],[0,-1,-t],[0,1,-t],[t,0,-1],[t,0,1],[-t,0,-1],[-t,0,1]],
f=[[0,11,5],[0,5,1],[0,1,7],[0,7,10],[0,10,11],[1,5,9],[5,11,4],[11,10,2],[10,7,6],[7,1,8],[3,9,4],[3,4,2],[3,2,6],[3,6,8],[3,8,9],[4,9,5],[2,4,11],[6,2,10],[8,6,7],[9,8,1]];
function n(p){var l=Math.hypot(p[0],p[1],p[2]);return[p[0]/l,p[1]/l,p[2]/l]}v=v.map(n);
for(var k=0;k<3;k++){var m={},g=[];var mid=function(a,b){var key=a<b?a+'_'+b:b+'_'+a;if(m[key]==null){m[key]=v.length;v.push(n([v[a][0]+v[b][0],v[a][1]+v[b][1],v[a][2]+v[b][2]]))}return m[key]};
f.forEach(function(q){var a=mid(q[0],q[1]),b=mid(q[1],q[2]),c=mid(q[2],q[0]);g.push([q[0],a,c],[q[1],b,a],[q[2],c,b],[a,b,c])});f=g}
return{v:v,f:f.map(function(q){var x=0,y=0,z=0;q.forEach(function(i){x+=v[i][0]/3;y+=v[i][1]/3;z+=v[i][2]/3});
var land=Math.sin(3.1*x+1)+Math.sin(3.7*y+2)*Math.cos(2.9*z)+.6*Math.sin(5*z+4*x);return{i:q,c:land>.45?[62,176,104]:[34,120,184]}})}}
var earth=sphere(),
leaf={v:[[0,1,0],[.55,0,.12],[0,-1,0],[-.55,0,.12]],f:[{i:[0,1,2,3],c:[126,214,110]}]},
litter=[poly(8,.45,.45,1.5,[90,190,235]),poly(8,.55,.4,.9,[240,240,232]),poly(4,.8,.8,.7,[255,166,64]),poly(10,.45,.45,.8,[226,82,72]),poly(5,.7,.3,.5,[240,206,70]),poly(3,.8,.6,.4,[196,110,210])],
bins=[poly(8,.75,1,1.9,[34,160,90],false),poly(8,.75,1,1.9,[40,120,200],false)];
function draw(g,list,w,h,cam){var faces=[];list.forEach(function(o){var pts=o.m.v.map(function(p){var q=rot([p[0]*o.s,p[1]*o.s,p[2]*o.s],o.rx||0,o.ry||0);return[q[0]+o.p[0],q[1]+o.p[1],q[2]+o.p[2]]});
o.m.f.forEach(function(f){var P=f.i.map(function(i){return pts[i]}),a=P[0],b=P[1],c=P[2],u=[b[0]-a[0],b[1]-a[1],b[2]-a[2]],v=[c[0]-a[0],c[1]-a[1],c[2]-a[2]],
n=[u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0]],l=Math.hypot(n[0],n[1],n[2])||1;
var lit=.45+.6*Math.abs((n[0]*-.4+n[1]*.6+n[2]*.7)/l);
if(o.m===earth){var cx=(a[0]+b[0]+c[0])/3-o.p[0],cy=(a[1]+b[1]+c[1])/3-o.p[1],cz=(a[2]+b[2]+c[2])/3-o.p[2];if(cz<0)return;lit=.35+.75*Math.max(0,(cx*-.4+cy*.6+cz*.7)/o.s)}
var z=0;P.forEach(function(p){z+=p[2]/P.length});faces.push({z:z,P:P,c:'rgb('+f.c.map(function(k){return Math.min(255,k*lit)|0})+')'})})});
faces.sort(function(a,b){return a.z-b.z});var k=Math.min(w,h)/cam.fit;
faces.forEach(function(f){g.beginPath();f.P.forEach(function(p,i){var d=cam.d/(cam.d-p[2]),x=w/2+p[0]*k*d,y=h*cam.cy-p[1]*k*d;i?g.lineTo(x,y):g.moveTo(x,y)});g.closePath();g.fillStyle=g.strokeStyle=f.c;g.fill();g.stroke()})}
function size(c){var r=c.getBoundingClientRect(),d=Math.min(2,devicePixelRatio||1),W=r.width*d|0,H=r.height*d|0;if(c.width!==W||c.height!==H){c.width=W;c.height=H}var g=c.getContext('2d');g.clearRect(0,0,W,H);return g}
function rnd(i){var x=Math.sin(i*91.7)*43758.5;return x-Math.floor(x)}
function ease(t){t=Math.max(0,Math.min(1,t));return t*t*(3-2*t)}

var mx=0,my=0;addEventListener('pointermove',function(e){mx=e.clientX/innerWidth-.5;my=e.clientY/innerHeight-.5});

/* ---- opening: litter floats, gets sorted into two bins, the earth turns clean ---- */
var intro=document.getElementById('intro');
if(intro){var seen=false;try{seen=sessionStorage.getItem('sb-intro')}catch(e){}
var ic=intro.querySelector('canvas'),start=null,running=false;
function close(){intro.classList.add('off');running=false;setTimeout(function(){if(!running)intro.hidden=true},700);try{sessionStorage.setItem('sb-intro','1')}catch(e){}}
function frame(ts){if(!running)return;if(start===null)start=ts;var t=(ts-start)/1000,g=size(ic),W=ic.width,H=ic.height,list=[];
var appear=ease((t-3.2)/1.6);
list.push({m:earth,s:.6+2.1*appear,p:[0,.9,-3],rx:.35+my*.3,ry:t*.5+mx});
[-1,1].forEach(function(side,n){list.push({m:bins[n],s:1.15*(1-appear)+.001,p:[side*2.2,-1.5-appear*6,0],rx:.35,ry:t*.4})});
for(var i=0;i<42;i++){var a=rnd(i)*6.283+t*.35,r=2+rnd(i+50)*3.5,home=[Math.cos(a)*r,(rnd(i+9)-.35)*6,Math.sin(a)*r*.7],side=i%2?1:-1,
q=ease((t-1-rnd(i+3)*1.4)/1.4);
if(q<1)list.push({m:litter[i%6],s:.38*(1-q*.6),p:[home[0]+(side*2.2-home[0])*q,home[1]+(-.4-home[1])*q+Math.sin(q*3.14)*2,home[2]*(1-q)],rx:t*(1+rnd(i)),ry:t+i})}
for(var j=0;j<26;j++){var b=j/26*6.283+t*.6,R=3.7;if(appear>0)list.push({m:leaf,s:.24*appear,p:[Math.cos(b)*R,.9+Math.sin(b)*R*.3,-3+Math.sin(b)*R*.9],rx:b,ry:t*2+j})}
draw(g,list,W,H,{fit:10,d:14,cy:.45});
intro.querySelector('.msg').textContent=t<1?'Our streets today':t<3.4?'Sort it: wet waste green, dry waste blue':'Clean India, Green India';
requestAnimationFrame(frame)}
function play(){intro.hidden=false;intro.classList.remove('off');start=null;if(!running){running=true;requestAnimationFrame(frame)}}
intro.querySelector('button').onclick=close;
var again=document.getElementById('replay');if(again)again.onclick=play;
addEventListener('keydown',function(e){if(e.key==='Escape'&&running)close()});
if(seen||calm||location.hash){intro.hidden=true}else play()}

/* ---- rotating earth in the home hero ---- */
var gc=document.getElementById('globe');
if(gc){(function loop(ts){var t=calm?0:(ts||0)/1000,g=size(gc),list=[{m:earth,s:2.6,p:[0,0,0],rx:.35+my*.5,ry:t*.35+mx*1.5}];
for(var j=0;j<22;j++){var b=j/22*6.283+t*.4;list.push({m:leaf,s:.22,p:[Math.cos(b)*3.5,Math.sin(b)*1.2,Math.sin(b)*3.3],rx:b,ry:t+j})}
draw(g,list,gc.width,gc.height,{fit:8,d:14,cy:.5});if(!calm)requestAnimationFrame(loop)})()}

/* ---- 3D tilt on cards and photos ---- */
if(!calm&&matchMedia('(hover:hover)').matches)document.querySelectorAll('.card,.photos button').forEach(function(el){
el.addEventListener('pointermove',function(e){var r=el.getBoundingClientRect();el.style.transform='perspective(800px) rotateX('+((.5-(e.clientY-r.top)/r.height)*6)+'deg) rotateY('+(((e.clientX-r.left)/r.width-.5)*6)+'deg)'});
el.addEventListener('pointerleave',function(){el.style.transform=''})});

var dlg=document.querySelector('dialog');
if(dlg){document.querySelectorAll('.photos button').forEach(function(b){b.onclick=function(){var i=b.querySelector('img');dlg.querySelector('img').src=i.src;dlg.querySelector('img').alt=i.alt;dlg.showModal()}});dlg.onclick=function(){dlg.close()}}

var item=document.getElementById('item');
if(item){var Q=[['Banana peel','wet'],['Plastic bottle','dry'],['Vegetable scraps','wet'],['Newspaper','dry'],['Leftover rice','wet'],['Glass jar','dry'],['Tea leaves','wet'],['Metal can','dry']],n=0,score=0,out=document.getElementById('out');
function show(){item.textContent=Q[n%Q.length][0]}show();
document.querySelectorAll('[data-bin]').forEach(function(b){b.onclick=function(){var q=Q[n%Q.length],ok=b.dataset.bin===q[1];if(ok)score++;n++;
out.textContent=(ok?'Correct. ':'Not quite. ')+q[0]+' is '+q[1]+' waste. Score '+score+' of '+n+'.';show()}})}
})();
