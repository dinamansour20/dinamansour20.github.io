// Page navigation and gesture control
const $=s=>document.querySelector(s);
const pages=['home','about','projects','experience','contact'];
let page=0;
function show(){
  const i=pages.indexOf(location.hash.slice(1)); page=i<0?0:i;
  document.querySelectorAll('section').forEach(s=>s.classList.toggle('on',s.id===pages[page]));
  document.querySelectorAll('nav a').forEach((a,n)=>n===page?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));
  document.title=(page?pages[page][0].toUpperCase()+pages[page].slice(1)+' | ':'')+'Dina Mansour';
  scrollTo(0,0);
}
addEventListener('hashchange',show); show();
const go=i=>location.hash=pages[(i+pages.length)%pages.length];

const actions={
  Thumb_Up:['Scroll up',()=>scrollBy({top:-350,behavior:'smooth'}),true],
  Thumb_Down:['Scroll down',()=>scrollBy({top:350,behavior:'smooth'}),true],
  Victory:['Next page',()=>go(page+1)],
  Pointing_Up:['Previous page',()=>go(page-1)],
  Open_Palm:['Home',()=>go(0)]
};
const cam=$('#cam'),video=$('video'),canvas=$('canvas'),ctx=canvas.getContext('2d');
const status=t=>$('#status').textContent=t;
let recognizer,HR,stream,running=false,current,since=0,fired=0;

async function start(){
  if(running)return;
  running=true; cam.style.display='grid'; status('Loading hand tracking…');
  let step='library';
  try{
    const base='https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.14';
    const v=await import(base+'/vision_bundle.mjs'); HR=v.GestureRecognizer;
    if(!recognizer){
      step='engine';
      const files=await v.FilesetResolver.forVisionTasks(base+'/wasm');
      step='model';
      // Use a local copy of the model if present, otherwise Google's hosted one
      let res=await fetch('gesture_recognizer.task').catch(()=>null);
      if(!res?.ok)res=await fetch('https://storage.googleapis.com/mediapipe-models/gesture_recognizer/gesture_recognizer/float16/1/gesture_recognizer.task');
      if(!res.ok)throw new Error('Model download returned '+res.status);
      const model=new Uint8Array(await res.arrayBuffer());
      step='engine';
      recognizer=await HR.createFromOptions(files,{baseOptions:{modelAssetBuffer:model},runningMode:'VIDEO'});
    }
    step='camera';
    stream=await navigator.mediaDevices.getUserMedia({video:{width:640,height:480}});
    if(!running)return stop();
    video.srcObject=stream; await video.play();
    stream.getVideoTracks()[0].onended=()=>fail('disconnected');
    canvas.width=video.videoWidth; canvas.height=video.videoHeight;
    $('#tips').hidden=false;
    loop();
  }catch(e){
    console.error(e); running=false;
    showError(errorType(step,e));
  }
}
const errors={
  offline:['You’re offline','Connect to the internet, then refresh the page and try again.'],
  library:['Gesture mode didn’t load','We couldn’t load gesture mode. Check your internet, then refresh the page.'],
  model:['Hand tracking didn’t load','We couldn’t load hand tracking. Check your internet and try again.'],
  engine:['Hand tracking couldn’t start','Hand tracking couldn’t start in this browser. Try the latest Chrome.'],
  NotAllowedError:['Camera access is off','Please allow camera access in your browser settings, then try again.'],
  NotFoundError:['No camera found','We couldn’t find a camera. You can still browse using the menu.'],
  NotReadableError:['Your camera is busy','Another app is using your camera. Close it and try again.'],
  camera:['Camera didn’t start','Your camera couldn’t start. Try again, or browse using the menu.'],
  disconnected:['Camera disconnected','Reconnect your camera, turn gesture mode off, then start it again.'],
  stopped:['Hand tracking stopped','Refresh the page and try again, or browse using the menu.'],
  file:['Not available here','Gesture mode works on the live website. You can still browse using the menu.']
};
function errorType(step,e){
  if(location.protocol==='file:')return 'file';
  if(step==='camera')return errors[e.name]?e.name:'camera';
  return navigator.onLine?step:'offline';
}
const showError=type=>status(`⚠︎ ${errors[type][0]}\n\n${errors[type][1]}`);
function stop(){running=false;stream?.getTracks().forEach(t=>t.stop());cam.style.display='none';$('#tips').hidden=true;current=null}
function fail(type){running=false;stream?.getTracks().forEach(t=>t.stop());current=null;$('#hold').style.width=0;$('#tips').hidden=true;showError(type)}
function loop(){
  if(!running)return;
  const now=performance.now();let r;
  try{r=recognizer.recognizeForVideo(video,now)}
  catch(e){console.error(e);return fail('stopped')}
  ctx.clearRect(0,0,canvas.width,canvas.height);
  const hand=r.landmarks[0];
  if(hand){
    ctx.strokeStyle='#fff';ctx.lineWidth=3;ctx.fillStyle='#A8D4DC';
    for(const c of HR.HAND_CONNECTIONS){ctx.beginPath();for(const p of [hand[c.start],hand[c.end]])ctx.lineTo(p.x*canvas.width,p.y*canvas.height);ctx.stroke()}
    for(const p of hand){ctx.beginPath();ctx.arc(p.x*canvas.width,p.y*canvas.height,6,0,7);ctx.fill()}
  }
  const g=r.gestures[0]?.[0],name=g&&g.score>.6&&actions[g.categoryName]?g.categoryName:null;
  if(name!==current){current=name;since=now;fired=0}
  const a=actions[name];
  status(hand?`${hand.length} dots. ${a?a[0]:'Show a gesture'}`:'Show me your hand');
  $('#hold').style.width=a?Math.min(100,(now-since)/7)+'%':0;
  // Hold for 0.7s to act. Only scrolling repeats while held.
  if(a&&now-since>700&&(!fired||(a[2]&&now-fired>600))){fired=now;a[1]()}
  requestAnimationFrame(loop);
}
$('.start').onclick=start; $('#stop').onclick=stop;

// Animated hand on the home page
(()=>{
const svg=document.querySelector('.hand'),path=svg.querySelector('path'),dots=svg.querySelectorAll('circle');
const P=s=>s.split(' ').map(p=>p.split(',').map(Number));
const open=P('150,370 105,345 68,305 45,265 22,235 105,235 92,170 85,125 80,85 148,225 148,150 148,100 148,52 188,235 198,167 204,122 209,80 224,258 248,210 262,178 275,145');
const thumb=P('105,345 85,305 110,275 150,265'),index=open.slice(5,9),middle=open.slice(9,13);
const fold1=P('105,235 100,198 106,230 112,262'),fold2=P('148,225 148,188 148,220 148,252'),fold34=P('188,235 192,200 190,230 186,262 224,258 232,228 226,252 216,280');
const up=P('70,300 85,245 108,200 118,148 122,98 165,205 232,210 227,240 185,237 170,240 240,247 234,275 188,271 168,275 230,283 224,310 180,305 158,310 210,317 205,340 165,335');
const poses=[
 ['✋ Open palm: home',open],
 ['👍 Thumbs up: scroll up',up],
 ['👎 Thumbs down: scroll down',up.map(([x,y])=>[x,435-y])],
 ['✌️ Peace sign: next page',[open[0],...thumb,...index,...middle,...fold34]],
 ['☝️ Point up: previous page',[open[0],...thumb,...index,...fold2,...fold34]]];
const label=document.createElementNS('http://www.w3.org/2000/svg','text');
for(const [k,v] of Object.entries({x:150,y:412,'text-anchor':'middle',fill:'#fff','font-size':15}))label.setAttribute(k,v);
svg.append(label);
let now=open,i=0;
function draw(p){
  path.setAttribute('d',['0 1 2 3 4','0 5 6 7 8','5 9 10 11 12','9 13 14 15 16','13 17 18 19 20','0 17'].map(l=>'M'+l.split(' ').map(n=>p[n].join(' ')).join(' L')).join(' '));
  dots.forEach((c,n)=>{c.setAttribute('cx',p[n][0]);c.setAttribute('cy',p[n][1])});
}
function morph(to){
  const from=now,t0=performance.now();
  requestAnimationFrame(function step(t){
    const k=Math.min(1,Math.max(0,(t-t0)/600)),e=k*k*(3-2*k);
    now=from.map((p,n)=>[p[0]+(to[n][0]-p[0])*e,p[1]+(to[n][1]-p[1])*e]);
    draw(now);if(k<1)requestAnimationFrame(step);
  });
}
label.textContent=poses[0][0];
if(!matchMedia('(prefers-reduced-motion:reduce)').matches)
  setInterval(()=>{i=(i+1)%poses.length;label.textContent=poses[i][0];morph(poses[i][1])},2200);
})();

// Offline banner
const net=()=>document.getElementById('offline').hidden=navigator.onLine;
addEventListener('online',net);addEventListener('offline',net);net();

// Phone menu
(()=>{
const b=document.getElementById('menu'),n=document.getElementById('nav');
const set=o=>{n.classList.toggle('open',o);b.setAttribute('aria-expanded',o)};
b.onclick=()=>set(!n.classList.contains('open'));
n.onclick=e=>{if(e.target.closest('a'))set(false)};
addEventListener('hashchange',()=>set(false));
addEventListener('keydown',e=>{if(e.key==='Escape')set(false)});
})();

// Movable camera bar
(()=>{
const bar=document.getElementById('cam'),move=document.getElementById('move'),dock=document.getElementById('dock');
let grab=null;
function place(x,y){
  bar.classList.add('floating');dock.hidden=false;
  const maxX=document.documentElement.clientWidth-bar.offsetWidth,maxY=innerHeight-bar.offsetHeight;
  bar.style.left=Math.max(0,Math.min(x,maxX))+'px';
  bar.style.top=Math.max(0,Math.min(y,maxY))+'px';
}
bar.addEventListener('pointerdown',e=>{
  if(e.target.closest('button')&&e.target!==move)return;
  const r=bar.getBoundingClientRect();
  grab={x:e.clientX,y:e.clientY,dx:e.clientX-r.left,dy:e.clientY-r.top,moved:false};
  bar.setPointerCapture(e.pointerId);
});
bar.addEventListener('pointermove',e=>{
  if(!grab)return;
  if(!grab.moved){
    if(Math.hypot(e.clientX-grab.x,e.clientY-grab.y)<6)return;
    grab.moved=true;
    if(!bar.classList.contains('floating')){
      grab.dx=Math.min(grab.dx,160);grab.dy=Math.min(grab.dy,40);
    }
  }
  place(e.clientX-grab.dx,e.clientY-grab.dy);
});
const drop=()=>grab=null;
bar.addEventListener('pointerup',drop);bar.addEventListener('pointercancel',drop);
move.addEventListener('keydown',e=>{
  const step={ArrowLeft:[-24,0],ArrowRight:[24,0],ArrowUp:[0,-24],ArrowDown:[0,24]}[e.key];
  if(!step)return;
  e.preventDefault();
  const r=bar.getBoundingClientRect();
  place(r.left+step[0],r.top+step[1]);
});
dock.onclick=()=>{bar.classList.remove('floating');bar.style.left=bar.style.top='';dock.hidden=true};
addEventListener('resize',()=>{if(bar.classList.contains('floating')&&bar.offsetWidth)place(bar.offsetLeft,bar.offsetTop)});
})();
