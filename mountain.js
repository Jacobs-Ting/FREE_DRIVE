// Original scenic drive inspired by the cliffs and river terraces of Taiwan's Central Cross-Island Highway.
const passGate=nodes[60],baseNodeCount=nodes.length,baseEdgeCount=edges.length
const pass=[passGate],stepM=24,passEnd=2400,gateZ=passGate.z
const tunnels=[[360,504],[1536,1728]]
const inTunnel=s=>tunnels.some(([a,b])=>s>=a&&s<=b)
const bay=s=>clamp((60-abs(s-1056))/24,0,1)*8
const plaza=s=>clamp((s-2328)/24,0,1)*15
const passWidth=s=>4.25+plaza(s)
passGate.h=0;passGate.km=0
for(let s=stepM;s<=passEnd;s+=stepM){
 const u=clamp((s-48)/180,0,1),k=clamp((2328-s)/168,0,1)
 const x=passGate.x+u*k*(61*sin(s/114)+21*sin(s/52)+7*sin(s/34))
 let n=node(x,gateZ-s),a=pass.at(-1)
 n.h=a.h+(s<=48||s>=2328||abs(s-1056)<=48?0:stepM*(.043+.036*sin(s/220)+.026*cos(s/99)))
 link(a,n,8.5);n.km=a.km+edges.at(-1).l/1000;edges.at(-1).mountain=true;pass.push(n)
}
function passSection(s){
 let i=clamp(Math.floor(s/stepM),0,pass.length-2),a=pass[i],b=pass[i+1],t=clamp(s/stepM-i,0,1)
 let dx=(b.x-a.x)/stepM
 return {km:a.km+(b.km-a.km)*t,x:a.x+(b.x-a.x)*t,z:gateZ-s,h:a.h+(b.h-a.h)*t,grade:(b.h-a.h)/stepM,dx,width:hypot(1,dx)}
}
function heightAt(z){return z<gateZ?passSection(gateZ-z).h:0}
function gradeAt(z){
 const s=gateZ-z
 return s<=0?0:(passSection(s+5).h-passSection(s-5).h)/10
}
function passBarrier(x,z){
 let s=gateZ-z
 if(s<12)return
 const q=passSection(s),d=x-q.x,limit=(passWidth(s)-.74)*q.width
 if(s>passEnd-1.5||d< -limit||d>limit+bay(s))return s>passEnd-1.5?'觀景台終點・請迴轉':'請留意護欄與山壁'
}
function passStart(station=192){
 const p=passSection(station)
 return [p.x+1.95*p.width,p.z,Math.atan(p.dx)]
}
function passName(s){
 return s<360?'峽谷入口':s<505?'青岩隧道':s<995?'溪谷段':s<1116?'望溪停車灣':s<1536?'雲杉彎':s<1729?'霧嶺隧道':s<2328?'霧嶺山道':'雲海觀景台'
}
const mountainRock=mat(0xc6c0b6,grain('#928e8a',61000)),shale=mat(0x727778),fir=mat(0x204738),pine=mat(0x39634a)
const river=mat(0x41999a,null,.28),foam=mat(0xb7ebe3),tunnelMat=mat(0x383e40),rimStone=mat(0xb0b6ae)
const reflector=flat(0xffb344),fluorescent=flat(0xffe6b4),conePine=new T.ConeGeometry(1,1,8)
const passSigns=[]
function passSign(name,en,color='#146254'){
 const m=mat(0xffffff,paint(768,272,g=>{
 g.fillStyle='#f6f2e8';g.fillRect(0,0,768,272);g.fillStyle=color;g.fillRect(8,8,752,256)
 g.fillStyle='white';g.textAlign='center';g.font='bold 96px sans-serif';g.fillText(name,384,129,709)
 g.font='bold 50px sans-serif';g.fillText(en,384,216,695)
 }));passSigns.push(m);return m
}
const boards=[
 [36,passSign('中橫公路 ↑','CENTRAL CROSS-ISLAND HWY  /  8')],
 [240,passSign('中橫公路','CENTRAL CROSS-ISLAND HWY  /  8')],
 [324,passSign('青岩隧道','LIGHTS ON   •   144 m','#724d34')],
 [948,passSign('望溪停車灣','P    100 m    ↗','#245980')],
 [1476,passSign('霧嶺隧道','LIGHTS ON   •   192 m','#724d34')],
 [2256,passSign('雲海觀景台','VIEWPOINT    100 m','#245980')]]
function passChunk(start){
 const p=passSection(start),end=min(start+120,passEnd)
 chunk(p.x,p.z,()=>{
  const buffers=new Map()
  function face(m,a,b,c,d,uv0,uv1){
   if(!buffers.has(m))buffers.set(m,{v:[],uv:[]})
   const {v,uv}=buffers.get(m)
   v.push(...a,...b,...c,...a,...c,...d)
   uv.push(0,uv0,1,uv0,1,uv1,0,uv0,1,uv1,0,uv1)
  }
  function section(s){
   const q=passSection(s),w=passWidth(s)*q.width,extra=bay(s)
   const at=(x,y)=>[q.x+x,q.h+y,q.z]
   let edge=w+extra
   return {q,w,edge,at,s,
    layers:[at(-w,0),at(-w-.9,1.1),at(-w-1.6-rand()*1.8,8+rand()*6),
     at(-w-4-rand()*4,20+rand()*9),at(-w-12-rand()*7,35+rand()*19),
     at(-w-41,72+rand()*34),at(-w-120,146+rand()*55)],
    valley:[at(edge,0),at(edge+2,-6),at(edge+6+rand()*6,-36),at(32,-52),
     at(61+rand()*5,-52),at(78+rand()*6,-38),at(90+rand()*16,6+rand()*14),
     at(119+rand()*12,65+rand()*31),at(168,133+rand()*60),at(245,185+rand()*45)]}
  }
  let a=section(start)
  if(start&&passChunk.last)a=passChunk.last
  for(let s=start;s<end;s+=4){
   const b=section(s+4),{q,at,w,edge}=a
   function ribbon(m,f,j){face(m,f(a),j(a),j(b),f(b),s/30,(s+4)/30)}
   function band(m,u,v,y){ribbon(m,o=>o.at(u(o),y),o=>o.at(v(o),y))}
   ribbon(asphalt,o=>o.at(-o.w,0),o=>o.at(o.edge,0))
   for(let k of [-1,1]){
    if(s>=8&&s<2328)band(yellow,()=>k*.12-.055,()=>k*.12+.055,.021)
    if(s>=8&&s<2328)band(white,o=>k*3.75*o.q.width-.075,o=>k*3.75*o.q.width+.075,.02)
   }
   if(s>=8)for(let [key,materials] of [['layers',[concrete,mountainRock,shale,mountainRock,pine,fir]],['valley',[shale,mountainRock,shale,river,mountainRock,shale,pine,fir,leaf[2]]]]){
    materials.forEach((m,i)=>ribbon(m,o=>o[key][i],o=>o[key][i+1]))
   }
   let angle=-Math.atan(q.dx)
   if(inTunnel(s+2)){
    const arch=[[-1,0],[-1,3.6],[-.76,5.6],[-.42,6.5],[.42,6.5],[.76,5.6],[1,3.6],[1,0]]
    for(let i=1;i<arch.length;i++){
     const point=(o,j,outer=0)=>o.at(arch[j][0]*(o.w+outer),arch[j][1]*(1+outer/6))
     ribbon(tunnelMat,o=>point(o,i-1),o=>point(o,i))
     for(let o of [a,b])if(tunnels.flat().includes(o.s))face(rimStone,point(o,i),point(o,i-1),point(o,i-1,2),point(o,i,2),0,1)
    }
    ribbon(mountainRock,o=>o.layers[3],o=>o.at(o.w+2,9))
    ribbon(shale,o=>o.at(o.w+2,9),o=>o.at(o.w+2,0))
    if(s%12===0)for(let k of [-1,1])put(fluorescent,q.x+k*1.28,q.h+6.24,q.z,.22,.12,2.7,angle)
   }else if(s>=8){
    ribbon(steel,o=>o.at(o.edge-.05,.57),o=>o.at(o.edge-.05,.86))
    put(concrete,q.x+edge-.05,q.h+.49,q.z,.18,1,.18)
    put(reflector,q.x+edge-.05,q.h+1,q.z,.16,.11,.14)
    if(s%16===0)put(foam,q.x+40+rand()*17,q.h-51.88,q.z,.54,.08,2.6,angle)
   }
   if(s%8===0&&s>=24){
    for(let [X,Y] of [a.layers[3],a.layers[4],a.valley[6],a.valley[7]]){
     const h=7+rand()*12
     put(wood,X,Y+h*.16,q.z,.46,h*.45,.46)
     put(rand()<.5?fir:pine,X,Y+h*.52,q.z,h*.24,h,h*.24,angle,false,conePine)
    }
   }
   if(s>=1024&&s<=1088&&s%8===0)put(white,q.x+w+3.9,q.h+.027,q.z,6,.02,.11,angle)
   for(let [distance,m] of boards)if(s===distance){
    const X=q.x+w+1
    put(steel,X,q.h+1.7,q.z,.13,3.4,.13)
    put(m,X,q.h+3.4,q.z,4.2,1.5,.15,angle)
   }
   a=b
  }
  passChunk.last=a
  for(const [m,{v,uv}] of buffers){
   const geo=new T.BufferGeometry()
   geo.setAttribute('position',new T.Float32BufferAttribute(v,3))
   geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.computeVertexNormals()
   if(!passChunk.materials.has(m)){let clone=m.clone();clone.side=T.DoubleSide;passChunk.materials.set(m,clone)}
   const strip=new T.Mesh(geo,passChunk.materials.get(m));strip.receiveShadow=true
   passChunk.strips.push(strip)
  }
 })
 const root=chunks.at(-1).root
 for(let strip of passChunk.strips)root.add(strip)
 passChunk.strips=[]
}
passChunk.materials=new Map();passChunk.strips=[]
const savedSeed=seed
chunk(passGate.x,gateZ,()=>{
 put(asphalt,passGate.x,-.046,gateZ,10,.098,9)
 put(steel,passGate.x-5.5,2,gateZ-5,.13,4,.13)
 put(passSign('中橫公路 ↑','TAIWAN  8    /    2.6 km'),passGate.x-5.5,3.6,gateZ-5,4.4,1.6,.2)
})
for(let i=0;i<passEnd;i+=120)passChunk(i)
const summit=pass.at(-1)
chunk(summit.x,summit.z,()=>{
 put(concrete,summit.x,summit.h+.42,summit.z,39,.84,.42)
 put(passSign('雲海觀景台','TURN AROUND   ↶','#27586a'),summit.x,summit.h+2.1,summit.z,5,1.75,.22)
 for(let i=-2;i<=2;i++)put(white,summit.x+10+i*3,summit.h+.021,summit.z+5,.14,.02,6)
 for(let i=0;i<25;i++)put(fir,summit.x+rand()*500-250,summit.h-58,summit.z-140-rand()*160,100,95+rand()*174,100,0,false,ball)
})
seed=savedSeed


function enterPass(){
 let point=passStart()
 for(let s=192;s>=48;s-=12){
  point=passStart(s)
  if(!blocked(point[0],point[1]))break
 }
 if(blocked(point[0],point[1])){warn('山道入口有車，請稍候');return}
 const [x,z,a]=point
 Object.assign(car,{x,z,a,steer:0,v:0,load:0,gear:'D'})
 look=turn=0;chase=false;lights=1;dest=null
 if(opt.mode!==2){opt.mode=0;fmode.selectedIndex=0}
 opt.start=4;fstart.selectedIndex=4;fstart.disabled=false
 NavigationSystem();warn('中橫公路 · 前往雲海觀景台')
}
