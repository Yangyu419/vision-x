const tau=Math.PI*2
const mid=([x,y],[u,v])=>[(x+u)/2,(y+v)/2]
const length=([x,y],[u,v])=>Math.hypot(x-u,y-v)

export function drawAR(ctx,active,face,hands,xy,ms){
 if(!active.size)return
 const t=ms/1000
 function glow(color,width){
  ctx.strokeStyle=ctx.shadowColor=color
  ctx.lineWidth=width
  ctx.shadowBlur=Math.min(16,width*4)
 }
 function ring(x,y,r,h=r){
  ctx.beginPath();ctx.ellipse(x,y,r,h,0,0,tau);ctx.stroke()
 }
 function path(points,fill){
  ctx.beginPath()
  for(const p of points)ctx.lineTo(...p)
  if(fill){ctx.closePath();ctx.fillStyle=fill;ctx.fill()}
  ctx.stroke()
 }
 function sparkle(x,y,r){
  ctx.fillStyle='#fff'
  ctx.beginPath()
  for(let i=0;i<8;i++){
   const a=i*tau/8,s=i%2?r*.23:r
   ctx.lineTo(x+s*Math.cos(a),y+s*Math.sin(a))
  }
  ctx.closePath();ctx.fill()
 }
 ctx.save()
 ctx.lineJoin=ctx.lineCap='round'
 if(face[454]){
  const point=i=>xy(face[i])
  const eyes=[mid(point(33),point(133)),mid(point(263),point(362))].sort((a,b)=>a[0]-b[0])
  const [l,r]=eyes,d=length(l,r)
  if(d>5){
   const angle=Math.atan2(r[1]-l[1],r[0]-l[0])
   const size=Math.max(d*2,length(point(234),point(454)))
   const w=Math.max(1,size*.011)
   ctx.save()
   ctx.translate(...point(10));ctx.rotate(angle)
   if(active.has('halo')){
    glow('#ffc45e',w)
    const y=size*(-.17+.025*Math.sin(t*3))
    ring(0,y,size*.46,size*.087)
    glow('#fff5bd',w*.5);ring(0,y,size*.42,size*.065)
    for(let i=0;i<5;i++){
     const a=t+i*tau/5
     sparkle(Math.cos(a)*size*.46,y+Math.sin(a)*size*.087,w*(2+Math.sin(a*3)))
    }
   }
   if(active.has('ears')){
    for(const side of [-1,1]){
     ctx.save();ctx.scale(side,1);ctx.rotate(.04*Math.sin(4*t+side))
     glow('#ff75bc',w)
     path([[size*.13,0],[size*.42,-size*.26],[size*.47,size*.17]],'#341b51d9')
     glow('#ffd4ee',w*.65)
     path([[size*.24,-size*.015],[size*.39,-size*.16],[size*.415,size*.075]],'#fa76b097')
     ctx.restore()
    }
   }
   if(active.has('crown')){
    const turn=Math.max(-.3,Math.min(.3,(point(1)[0]-mid(l,r)[0])/d))
    ctx.translate(turn*size*.28,0)
    const gradient=ctx.createLinearGradient(0,-size*.34,0,size*.04)
    gradient.addColorStop(0,'#e9ffff');gradient.addColorStop(.5,'#8496ffbb');gradient.addColorStop(1,'#40227966')
    glow('#8e94ff',w)
    for(let i=-2;i<=2;i++){
     const x=i*.17*size,y=-size*(.36-.058*Math.abs(i)+.025*Math.sin(3*t+i))
     const base=.04*size*Math.abs(i)
     path([[x-.08*size,base],[x+i*.035*size,y],[x+.08*size,base],[x,base+.04*size]],gradient)
     sparkle(x+i*.035*size,y,w*(2+Math.cos(t*5+i)))
    }
    path([[-.4*size,.09*size],[0,.035*size],[.4*size,.09*size]])
   }
   ctx.restore()
   if(active.has('fire')){
    const mouth=mid(point(13),point(14))
    const power=Math.min(1,Math.max(0,(length(point(13),point(14))/d-.065)*4))
    ctx.save();ctx.translate(...mouth);ctx.rotate(angle)
    ctx.globalCompositeOperation='lighter'
    for(let i=0;i<32;i++){
     const f=(t*1.55+i*.618)%1
     const x=Math.sin(i*57+t*4)*d*(.07+f*power*.39)
     const y=d*f*(.12+power*1.8)
     const radius=d*(.01+.18*power)*(1-f*.85)
     const g=ctx.createRadialGradient(x,y,0,x,y,radius)
     g.addColorStop(0,i%3?'#ff9c29cc':'#ff341abb');g.addColorStop(1,'#ff140000')
     ctx.fillStyle=g;ctx.fillRect(x-radius,y-radius,radius*2,radius*2)
    }
    ctx.restore()
   }
   if(active.has('visor')){
    ctx.save();ctx.translate(...mid(l,r));ctx.rotate(angle)
    glow('#5cfaff',w)
    path([[-.92,-.21],[.92,-.21],[.8,.18],[.23,.22],[0,.08],[-.23,.22],[-.8,.18]].map(([x,y])=>[x*d,y*d]),'#071639bc')
    glow('#dbffff',w*.6)
    const y=d*.1*Math.sin(4*t)
    path([[-.78*d,y],[.78*d,y]])
    for(const side of [-1,1])ring(side*d*.5,0,d*.11)
    ctx.restore()
   }
  }
 }
 if(active.has('bolt')&&hands[0]?.[8]&&hands[1]?.[8]){
  const a=xy(hands[0][8]),b=xy(hands[1][8]),span=length(a,b)
  const dx=(b[0]-a[0])/Math.max(1,span),dy=(b[1]-a[1])/Math.max(1,span)
  for(let k=0;k<3;k++){
   const pts=[]
   for(let i=0;i<=28;i++){
    const f=i/28
    const jitter=Math.sin(Math.PI*f)*Math.min(45,span*.11)*(Math.sin(i*74+t*29+k*3)+.45*Math.cos(i*5-t*23+k))
    pts.push([a[0]+dx*span*f-dy*jitter,a[1]+dy*span*f+dx*jitter])
   }
   glow(['#9555ff','#28cbff','#ecffff'][k],[4,2,1.6][k]);path(pts)
  }
  for(const p of [a,b])sparkle(...p,14+4*Math.sin(9*t))
 }
 for(const hand of hands){
  if(!hand[17])continue
  const palm=mid(xy(hand[5]),xy(hand[17]))
  const radius=Math.max(8,length(xy(hand[0]),xy(hand[9]))*.84)
  if(active.has('orbit')){
   ctx.save();ctx.translate(...xy(hand[8]));ctx.rotate(-.5)
   const r=radius*.62
   const g=ctx.createRadialGradient(0,0,0,0,0,r)
   g.addColorStop(0,'#020217');g.addColorStop(.37,'#07031d');g.addColorStop(.45,'#ffd3ff');g.addColorStop(.56,'#9740f5aa');g.addColorStop(1,'#3314ea00')
   ctx.fillStyle=g;ctx.fillRect(-r,-r,r*2,r*2)
   glow('#c49aff',Math.max(1,r*.023))
   ring(0,0,r,r*.23)
   for(let i=0;i<23;i++){
    const a=i*2.4+t*(2+i%3),s=r*(.55+.025*i)
    sparkle(s*Math.cos(a),s*.25*Math.sin(a),r*(.02+i%4*.012))
   }
   ctx.restore()
  }
  if(active.has('seal')){
   ctx.save();ctx.translate(...mid(palm,xy(hand[0])));ctx.rotate(t*.8)
   glow('#a589ff',radius*.025)
   ring(0,0,radius);ring(0,0,radius*.8)
   for(let j=0;j<2;j++){
    path([0,1,2,3].map(i=>{
     const a=(2*i+j)*tau/6
     return [Math.cos(a)*radius*.8,Math.sin(a)*radius*.8]
    }))
   }
   glow('#8dffff',radius*.018)
   ctx.rotate(-t*2)
   for(let i=0;i<36;i++){
    ctx.rotate(tau/36)
    path([[radius*.87,0],[radius*(i%3?.91:.98),0]])
   }
   ring(0,0,radius*.31);sparkle(0,0,radius*.22)
   ctx.restore()
  }
  if(active.has('stars')){
   for(const i of [4,8,12,16,20]){
    const [x,y]=xy(hand[i])
    glow(i%8?'#fb8bff':'#58faff',radius*.045)
    sparkle(x,y,radius*(.11+.04*Math.sin(t*6+i)))
    for(let j=0;j<4;j++){
     const f=(t*1.2+j*.25+i*.07)%1
     sparkle(x+Math.sin(i+j*7+f*2)*radius*f*.35,y-radius*f*.7,radius*.06*(1-f))
    }
   }
  }
 }
 ctx.restore()
}
