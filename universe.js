import * as T from './vendor/three/build/three.module.js'
export const themes=[
 ['银河星系','GALAXY','穿越亿万星辰交织的旋臂'],
 ['土星','SATURN','环绕金色星环的冰晶与尘埃'],
 ['花海','BLOOM','在星光中绽放的层叠花瓣'],
 ['黑洞','BLACK HOLE','光与尘埃在引力中回旋'],
 ['双螺旋','DNA','沿着生命的轨迹旋转'],
 ['能量场','ENERGY','追随跃动的等离子光弧']]
const R=Math.random,pi=Math.PI,tau=2*pi,S=Math.sin,C=Math.cos,G=()=>R()+R()+R()-1.5
const palettes=[
 [0xffecc4,0xffad80,0xe798ff,0x957aff,0x597dff,0x61caff],
 [0xfffad8,0xfdbb72,0xe49a60,0xffffdf],
 [0xff5181,0xff86cc,0xc373ff,0xffdcab],
 [0xfff2b9,0xffa243,0xff5729,0xd52a20],
 [0x38e1ff,0x568aff,0xc2fcff,0xb088ff],
 [0x31fcca,0x27cffa,0x3475ff,0xbdfffa],
 [0xff4d84,0xff80ba,0xff354c]]
function shape(k,n){
 const pos=[],rgb=[],sizes=[],palette=palettes[k].map(v=>new T.Color(v))
 for(let i=0;i<n;i++){
 let u=R(),a=R()*tau,r=u,x,y,z,h=R(),power=.74
 if(k===0){
 r=1.2*Math.pow(u,1.24)
 const haze=R()<.24
 a=i%4*pi/2+5.6*Math.pow(r,.78)+G()*(haze?2.7:.46)
 x=r*C(a);z=r*S(a);y=G()*(.032+.13*Math.exp(-r*6)+(haze?.13:0))
 h=r*.84+G()*.32;power=haze?.33:.85
 }else if(k===1){
 if(i%2){
 y=(2*u-1)*.48;r=Math.sqrt(.48**2-y*y);h=.32+.2*S(y*78)+.1*S(y*200);power=.5+.4*C(a+1)
 }else{
 r=.61+u*.56;if(r>.85&&r<.9)r+=.05
 y=G()*.012;h=.45+.38*S(r*65);power=.42
 }
 x=r*C(a);z=r*S(a)
 }else if(k===2){
 let layer=i%3,b=(i%7+layer*.45)*tau/7,w=(R()-.5)*Math.pow(S(u*pi),.55)*.88
 r=(.99-layer*.21)*u;x=r*C(b+w);y=r*S(b+w)
 z=.22*S(pi*u)+layer*.14+w*w+G()*.025;h=.15+u*.59+G()*.16;if(u<.15)h=.92
 }else if(k===3){
 r=.36+.85*u**2
 x=r*C(a);y=r*S(a)*.26;z=r*S(a)
 if(i%3===0){r=.35+.22*u**3;x=r*C(a);y=r*S(a);z=0}
 if(Math.hypot(x,y)<.345){y=.345*S(a);x=.345*C(a)}
 y+=G()*.018;h=.1+u*.8;power=.54
 }else if(k===4){
 a=u*4.6*pi+i%2*pi;r=.34;if(i%5===0)r*=R()
 x=(u-.5)*2.2;y=r*S(a)+G()*.04;z=r*C(a)+G()*.04
 x+=G()*.04;h=i%5===0?.66:i%2?.05:.94
 }else if(k===5){
 let b=i%32*tau/32;r=.72+.13*S(a*4+b*3)+G()*.025
 x=r*C(a);y=r*S(a)*C(b);z=r*S(a)*S(b);h=R()*.7;power=.49
 }else{
 r=Math.sqrt(1-R()**3);x=.052*16*S(a)**3*r;y=.052*(13*C(a)-5*C(2*a)-2*C(3*a)-C(4*a)+2)*r;z=G()*.45*(1-r*r)
 }
 const t=Math.max(0,Math.min(.999,h))*(palette.length-1),j=Math.floor(t)
 const color=palette[j].clone().lerp(palette[j+1],t-j).multiplyScalar(power*(.35+R()))
 pos.push(x,y,z);rgb.push(...color.toArray());sizes.push(1+R()**5*3+(R()<.009?6:0))
 }
 return {pos,rgb,sizes}
}
export function universe(canvas){
 const renderer=new T.WebGLRenderer({canvas,alpha:false,antialias:false})
 const scene=new T.Scene(),cam=new T.PerspectiveCamera(42,1,.1,100)
 cam.position.z=4
 scene.background=new T.Color(0x040513)
 const group=new T.Group();scene.add(group)
 const count=56000
 function cloud(data,parent){
 const geo=new T.BufferGeometry()
 for(const [id,key] of [['position','pos'],['tint','rgb'],['size','sizes']])geo.setAttribute(id,new T.Float32BufferAttribute(data[key],key==='sizes'?1:3))
 const uniforms={px:{value:1},burst:{value:0},time:{value:0}}
 const material=new T.ShaderMaterial({uniforms,transparent:true,depthWrite:false,blending:T.AdditiveBlending,
 vertexShader:`attribute vec3 tint;attribute float size;uniform float px,burst,time;varying vec3 col;
 void main(){float f=fract(sin(float(gl_VertexID)*13.17)*43758.54);
 vec3 p=position*(1.+burst*(.2+f*3.))+burst*vec3(sin(f*345.),cos(f*543.),sin(f*24.))*.33;
 vec4 mv=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*mv;
 gl_PointSize=max(1.1,size*px*4./max(.5,-mv.z));col=tint*(.88+.12*sin(time*2.+f*90.));}`,
 fragmentShader:`varying vec3 col;void main(){vec2 p=gl_PointCoord-.5;float r=length(p)*2.;if(r>1.)discard;
 gl_FragColor=vec4(col,exp(-5.*r*r)+.08*(1.-r));}`})
 const points=new T.Points(geo,material);parent.add(points);points.frustumCulled=false
 return points
 }
 const stars={pos:[],rgb:[],sizes:[]}
 for(let i=0;i<5800;i++){
 stars.pos.push(G()*10,G()*6,-1-R()*4)
 let l=.18+R()**4*.8;stars.rgb.push(.77*l,.8*l,l);stars.sizes.push(1+R()**6*4+(i%120?0:7))
 }
 const bg=cloud(stars,scene)
 const particles=cloud(shape(0,count),group)
 const glowCanvas=document.createElement('canvas');glowCanvas.width=glowCanvas.height=256
 const ctx=glowCanvas.getContext('2d'),g=ctx.createRadialGradient(128,128,0,128,128,128)
 for(const [v,o] of [[0,1],[.06,.8],[.24,.3],[.55,.1],[1,0]])g.addColorStop(v,'rgba(255,255,255,'+o+')')
 ctx.fillStyle=g;ctx.fillRect(0,0,256,256)
 const tex=new T.CanvasTexture(glowCanvas)
 function glow(color,size,x=0,y=0){
 let s=new T.Sprite(new T.SpriteMaterial({map:tex,color,blending:T.AdditiveBlending,depthWrite:false}))
 s.scale.setScalar(size);s.position.set(x,y,0);scene.add(s);return s
 }
 glow(0x22103a,5,-1.4,1.4);glow(0x0b214d,5,2,-1)
 const halo=glow(0x5321ab,3),core=glow(0xff9866,1)
 let w,h,k=0,spin=0,zoom=1,rx=0,ry=0,boom=10,clock=0
 function resize(width,height,dpr){
 w=width;h=height;cam.aspect=w/h;cam.updateProjectionMatrix()
 renderer.setPixelRatio(dpr);renderer.setSize(w,h,false)
 bg.material.uniforms.px.value=dpr
 particles.material.uniforms.px.value=dpr*Math.max(.45,Math.min(1.6,h/630))
 }
 function change(i){
 k=i;spin=rx=ry=0;zoom=1;boom=10
 const data=shape(i,count)
 for(const [id,key] of [['position','pos'],['tint','rgb'],['size','sizes']]){
 let attr=particles.geometry.attributes[id];attr.array.set(data[key]);attr.needsUpdate=true
 }
 }
 function draw(dt,thumb=false){
 spin+=dt*.108;clock+=dt;boom+=dt
 const mobile=w<=760&&!thumb
 const unit=thumb?.99:Math.min(1.09,w/h*(mobile?1.18:.81))
 group.position.set(thumb||mobile?0:.18*w/h*1.53,thumb?.12:mobile?0:.1,0)
 const angle=[.49,.31,0,0,0,.32,0][k]
 group.rotation.set(angle+rx,ry, [ .32,.29,0,.17,.64,0,0][k],'ZXY')
 if(k<2)group.rotation.y+=spin
 else if(k===4)group.rotation.x+=spin*4
 else if(k===5)group.rotation.y+=spin*3
 else if(k===2)group.rotation.z+=spin
 else if(k===3)group.rotation.z+=.07*S(spin*2)
 group.scale.setScalar(unit*zoom)
 for(const s of [halo,core])s.position.copy(group.position)
 halo.material.color.set([0x52289b,0x532911,0x661135,0x210404,0x113068,0x064565,0x64142f][k])
 halo.scale.setScalar(3.6*unit*zoom);core.visible=k===0;core.scale.setScalar(.92*unit*zoom)
 particles.material.uniforms.burst.value=boom<2?Math.sin(Math.sqrt(boom/2)*pi)**2:0
 for(const p of [bg,particles])p.material.uniforms.time.value=clock
 renderer.render(scene,cam)
 }
 return {resize,change,draw,burst(){boom=0},rotate(x,y){ry+=x;rx+=y},scale(f){zoom=Math.max(.1,Math.min(2,zoom*f))},hand(v){if(v.scale)zoom=v.scale;else if(v.angle!=null)ry=v.angle+pi/2}}
}
