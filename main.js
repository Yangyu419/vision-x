import {themes,universe} from './universe.js'
import {createTracker} from './tracker.js'
const $=s=>document.querySelector(s),sky=$('#sky'),trail=$('#trail'),pen=trail.getContext('2d')
let timer
function message(t){
 clearTimeout(timer);$('#toast').textContent=t;$('#toast').hidden=false
 timer=setTimeout(()=>$('#toast').hidden=true,3600)
}
import {studio} from './studio.js'
const app=studio($,message)
const world=sky.getContext('webgl2')?universe(sky):null
if(!world)message('当前设备无法显示三维粒子，可使用绘画与镜面')

let idx=0,heart=false,paused=false
world?.resize(260,180,1)
themes.forEach(([name],i)=>{
 const b=document.createElement('button')
 b.innerHTML='<canvas width="260" height="180"></canvas><span>'+name+'</span>'
 world?.change(i);world?.draw(0,true)
 b.firstChild.getContext('2d').drawImage(sky,0,0)
 b.onclick=()=>select(i);$('nav').append(b)
})
function resize(){
 world?.resize(innerWidth,innerHeight,Math.min(1.6,devicePixelRatio))
 trail.width=innerWidth;trail.height=innerHeight
}
addEventListener("resize",resize);resize()
function select(i){
 idx=(i+6)%6;heart=false;world?.change(idx)
 const [name,en,desc]=themes[idx]
 $('h1').textContent=name;$('#number').textContent='0'+(idx+1)+'   /   '+en;$('#desc').textContent=desc
 document.querySelectorAll('nav button').forEach((b,j)=>b.classList.toggle('selected',idx===j))
}
select(0)
if(!world)app.switchTo(2)
function love(){
 if(heart)return select(idx)
 heart=true;world?.change(6);$('h1').textContent='星之心';$('#number').textContent='✦   LOVE';$('#desc').textContent='按 H 或选择主题返回'
}
function pause(v=!paused){paused=v;$('#pause').textContent=v?'▶':'Ⅱ'}
function burst(){pause(false);world?.burst()}
$('#prev').onclick=()=>select(idx-1);$('#next').onclick=()=>select(idx+1)
$('#pause').onclick=()=>pause()
$('#help').onclick=()=>$('dialog').showModal()
$('#close').onclick=()=>$('dialog').close()
$('#full').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()
onkeydown=e=>{
 if(app.mode||$('dialog').open||e.repeat)return
 if(e.code==='Space'){e.preventDefault();pause()}
 if(e.code==='KeyH')love()
 if(e.code==='KeyR')select(idx)
 if(e.key==='ArrowLeft')select(idx-1)
 if(e.key==='ArrowRight')select(idx+1)
}
let drag
sky.onpointerdown=e=>{sky.setPointerCapture(e.pointerId);drag=e}
sky.onpointermove=e=>{
 if(drag){world?.rotate((e.clientX-drag.clientX)*.009,(e.clientY-drag.clientY)*.009);drag=e}
}
sky.onlostpointercapture=()=>drag=null
sky.onwheel=e=>world?.scale(Math.exp(-e.deltaY*.001))
sky.ondblclick=burst
const video=$('video'),button=$('#camera'),statusText=$('#status')
let detector,stream,track,lastFrame=-1,lastDetect=0,lastPoint,lines=[],generation=0,held=false
function stop(){
 app.reset();generation++;track=null;stream?.getTracks().forEach(t=>t.stop());stream=null;video.srcObject=null
 $('aside').hidden=true;button.classList.remove('active');button.querySelector('b').textContent='开启摄像头'
 held=false;lastPoint=null
}
button.onclick=async()=>{
 if(button.classList.contains('active'))return stop()
 button.classList.add('active');button.querySelector('b').textContent='取消开启'
 const token=++generation
 try{
 const source=await navigator.mediaDevices.getUserMedia({video:{width:640,height:480},audio:false})
 if(token!==generation){source.getTracks().forEach(t=>t.stop());return}
 stream=source;video.srcObject=stream;stream.getVideoTracks()[0].onended=stop
 await video.play();if(token!==generation)return
 $('aside').hidden=false;statusText.textContent='正在加载手势模型…'
 const {FilesetResolver,HandLandmarker,FaceLandmarker}=await import('./vendor/@mediapipe/tasks-vision/vision_bundle.mjs')
 const files=await FilesetResolver.forVisionTasks('https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@0.10.22-rc.20250304/wasm')
 detector??=await HandLandmarker.createFromOptions(files,{baseOptions:{modelAssetPath:'https://storage.googleapis.com/mediapipe-models/hand_landmarker/hand_landmarker/float16/1/hand_landmarker.task'},runningMode:'VIDEO',numHands:2})
 if(token!==generation)return
 app.ready(files,FaceLandmarker);track=createTracker();button.querySelector('b').textContent='关闭摄像头'
 }catch(e){
 if(token!==generation)return
 console.error(e);message(e.name==='NotAllowedError'?'请允许摄像头权限后重试':stream?'识别模型加载失败，请重试':'未能打开摄像头，请检查连接或占用情况');stop()
 }
}
onpagehide=stop
function detect(now){
 lastFrame=video.currentTime;lastDetect=now
 const hands=detector.detectForVideo(video,now).landmarks
 const v=track(hands,now)
 if(app.mode){
 statusText.textContent=hands.length?'已识别手部':'等待手掌入镜'
 app.detect(video,hands,now)
 lastPoint=null;held=false;return
 }
 if(app.swipe(hands,now))select(idx+app.direction)
 statusText.textContent=!v?'请将手掌放入画面':v.heart?'双手比心':v.point?'指尖流光':v.scale?'双手缩放':'单手旋转'
 if(v?.heart&&!held&&!heart)love()
 held=v?.heart
 if(v&&!paused){
 if(v.burst)burst()
 if(!v.point&&!v.heart&&!heart)world?.hand(v)
 }
 if(v?.point){
 let pt=[v.x*innerWidth,v.y*innerHeight]
 lines.push([now,lastPoint||pt,pt]);lastPoint=pt
 }else lastPoint=null
}
let last=performance.now()
function frame(now){
 const dt=Math.min(.1,(now-last)/1000);last=now
 if(!document.hidden&&stream&&track&&video.readyState>=2&&now-lastDetect>48&&lastFrame!==video.currentTime){
 try{detect(now)}catch(e){console.error(e);stop();message('手势识别已停止，请重新开启')}
 }
 if(lines.length){
 pen.clearRect(0,0,innerWidth,innerHeight)
 lines=lines.filter(([t])=>now-t<750)
 pen.shadowColor='#7755ff';pen.shadowBlur=15;pen.lineCap='round'
 for(const [t,a,b] of lines){
 let f=1-(now-t)/750;pen.lineWidth=6*f;pen.strokeStyle='rgba(180,235,255,'+f+')'
 pen.beginPath();pen.moveTo(...a);pen.lineTo(...b);pen.stroke()
 }
 }
 if(!app.mode)world?.draw(paused?0:dt);requestAnimationFrame(frame)
}
requestAnimationFrame(frame)
