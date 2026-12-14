const mirror='https://registry.npmmirror.com/'
const cdns=['https://cdn.jsdelivr.net/npm/','https://cdn.jsdmirror.com/npm/','https://unpkg.com/']
const hashes={
 hand:'fbc2a30080c3c557093b5ddfc334698132eb341044ccee322ccf8bcf3607cde1',
 face:'64184e229b263107bc2b804c6625db1341ff2bb731874b0bcc2fe6544e0bc9ff',
 'vision_wasm_internal.js':'4a97e2520ba506c680ecd6ba6acfb146888afa0e2746d57f205352bc6ebb82eb',
 'vision_wasm_internal.wasm':'f00ec4731faa23b3e714d00e88d4d10e2df5c0a427d3a2b4ae6e3526fdd14ef7',
 'vision_wasm_nosimd_internal.js':'927def7b465c51b86e4b3060f93646aca4e27121f4b8fc0483786e407ea9cf1f',
 'vision_wasm_nosimd_internal.wasm':'3821ea9b1f7fb8c549ef2a064ef5c85750bf375c545a49fd6eea0df44a95f1f4'
}
async function verify(key,bytes){
 const digest=new Uint8Array(await crypto.subtle.digest('SHA-256',bytes))
 if(Array.from(digest,x=>x.toString(16).padStart(2,'0')).join('')!==hashes[key])throw Error('Invalid '+key)
 return bytes
}
async function request(url,ms){
 const r=await fetch(url,{signal:AbortSignal.timeout(ms),credentials:'omit',referrerPolicy:'no-referrer'})
 if(!r.ok)throw Error(String(r.status))
 return r
}
// Read only the two model entries at the start of this pinned tar stream.
async function extract(){
 const res=await request(mirror+'ptmaker-vision-models/-/ptmaker-vision-models-1.1.0.tgz',20000)
 const reader=res.body.pipeThrough(new DecompressionStream('gzip')).getReader()
 const bytes=new Uint8Array(12*1024*1024),decoder=new TextDecoder(),models={}
 let n=0,pos=0
 async function read(end){
  if(end>bytes.length)throw Error('Unexpected archive layout')
  while(n<end){
   const {done,value}=await reader.read()
   if(done)throw Error('Incomplete model')
   bytes.set(value.subarray(0,bytes.length-n),n);n+=value.length
  }
 }
 try{
  while(!models.hand||!models.face){
   await read(pos+512)
   const field=(offset,len)=>decoder.decode(bytes.subarray(pos+offset,pos+offset+len)).split('\0')[0]
   const match=/^package\/(hand|face)_landmarker\.task$/.exec(field(0,100))
   const size=parseInt(field(124,12),8)
   if(!Number.isSafeInteger(size)||size<0)throw Error('Invalid model archive')
   pos+=512
   if(match){
    await read(pos+size)
    models[match[1]]=await verify(match[1],bytes.slice(pos,pos+size))
   }
   pos+=Math.ceil(size/512)*512
  }
  return models
 }finally{reader.cancel().catch(()=>{})}
}
let bundle
const pending=new Map()
async function asset(key,urls){
 const cacheKey=new URL('./_verified/'+hashes[key],import.meta.url).href
 let cache
 try{
  cache=await caches.open('vision-x-v1')
  const hit=await cache.match(cacheKey)
  if(hit)return await verify(key,new Uint8Array(await hit.arrayBuffer()))
 }catch{}
 for(const url of urls){
  try{
   const data=url?await verify(key,new Uint8Array(await (await request(url,35000)).arrayBuffer())):
    (await (bundle??=extract().catch(e=>{bundle=null;throw e})))[key]
   if(cache)cache.put(cacheKey,new Response(data)).catch(()=>{})
   return data
  }catch(e){console.warn(key,e.message)}
 }
 throw Error('Unable to load '+key)
}
function load(key,urls){
 if(!pending.has(key))pending.set(key,asset(key,urls).catch(e=>{pending.delete(key);throw e}))
 return pending.get(key)
}
export async function model(name){
 const file=name+'_landmarker.task'
 return (await load(name,[null,...cdns.map(base=>base+'ptmaker-vision-models@1.1.0/'+file),
 'https://storage.googleapis.com/mediapipe-models/'+name+'_landmarker/'+name+'_landmarker/float16/1/'+file])).slice()
}
let runtime
export async function filesFor(Resolver){
 if(runtime)return runtime
 const files=await Resolver.forVisionTasks(new URL('./vendor/@mediapipe/tasks-vision/wasm',import.meta.url).href)
 const version='0.10.22-rc.20250304'
 await Promise.all(['wasmLoaderPath','wasmBinaryPath'].map(async field=>{
  const file=files[field].split('/').pop()
  const bytes=await load(file,[mirror+'@mediapipe/tasks-vision/'+version+'/files/wasm/'+file,
   ...cdns.map(base=>base+'@mediapipe/tasks-vision@'+version+'/wasm/'+file),files[field]])
  files[field]=URL.createObjectURL(new Blob([bytes],{type:file.endsWith('.js')?'text/javascript':'application/wasm'}))
 }))
 runtime=files
 return files
}
