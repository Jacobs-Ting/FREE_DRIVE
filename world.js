'use strict'
const T=THREE, cfg={seed:9123,block:120,width:[21,15,8,7],mass:[1450,1830],force:[5400,5900],brake:11200,base:2.72,traffic:[0,10,24,44],range:[245,340,455],resolution:[.72,1,1.4]},V=T.Vector3,pi=Math.PI,{sin,cos,abs,hypot,min,max}=Math,clamp=(x,a,b)=>max(a,min(b,x))
function vehicleProfile(input){
 let out={}
 for(let [k,lo,hi] of [['mass',700,3500],['force',1500,10000]]){
 if(!Array.isArray(input[k])||input[k].length!==2||!input[k].every(v=>Number.isFinite(v)&&v>=lo&&v<=hi))throw Error(k)
 out[k]=input[k].slice()}
 for(let [k,lo,hi] of [['base',2,4],['brake',3000,22000],['seed',0,4294967295]]){
 if(!Number.isFinite(input[k])||input[k]<lo||input[k]>hi)throw Error(k);out[k]=input[k]}
 return out}
try{let raw=localStorage.getItem('qingheProfile');if(raw)Object.assign(cfg,vehicleProfile(JSON.parse(raw)))}catch{}
let seed=cfg.seed
function rand(){return (seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296}
const scene=new T.Scene(),renderer=new T.WebGLRenderer({canvas:view,antialias:true}),camera=new T.PerspectiveCamera(69,1,.025,1300)
function paint(w,h,fn){let c=document.createElement('canvas');c.width=w;c.height=h;let g=c.getContext('2d');fn(g,w,h);let t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t}
const mat=(color,map,roughness=.82)=>new T.MeshStandardMaterial({color,map:map||null,roughness}),flat=(color,map)=>new T.MeshBasicMaterial({color,map:map||null}),cube=new T.BoxGeometry(),ball=new T.IcosahedronGeometry(1,1)
function group(parent,x=0,y=0,z=0){let o=new T.Group();parent.add(o);o.position.set(x,y,z);return o}
function mesh(parent,m,x,y,z,w,h,d,geo=cube){let o=new T.Mesh(geo,m);o.position.set(x,y,z);o.scale.set(w,h,d);parent.add(o);return o}
function grain(c,n){return paint(512,512,(g,w,h)=>{g.fillStyle=c;g.fillRect(0,0,w,h);for(let i=0;i<n;i++){g.fillStyle=rand()<.5?'#ffffff23':'#00000036';g.fillRect(rand()*w,rand()*h,rand()*3,2)}})}
const asphalt=mat(0xffffff,grain('#505258',85000)),concrete=mat(0xffffff,grain('#bcb7ad',35000)),white=mat(0xeee9db),yellow=mat(0xeeb548),steel=mat(0x51585a),black=mat(0x171e24),grass=mat(0x74834c,grain('#e3debc',40000)),leaf=[0x405e34,0x587439,0x324f32,0x809449].map(c=>mat(c)),wood=mat(0x594537),light=mat(0xeae5ce),windows=[],shops=[]
const pavement=asphalt.map
 pavement.wrapS=pavement.wrapT=T.RepeatWrapping;pavement.repeat.set(3,9)
for(let i=0;i<8;i++){
 windows.push(mat(0xffffff,paint(512,512,g=>{
 g.fillStyle=['#ab9985','#cdcbc0','#a69989','#526877','#c2b7a4','#805449','#d6cbbc','#939895'][i];g.fillRect(0,0,512,512)
 for(let j=0;j<512;j+=8){g.fillStyle='#17131920';g.fillRect(0,j,512,1);g.fillRect(j,0,1,512)}
 for(let j=0;j<4;j++)for(let k=0;k<4;k++){let x=k*128,y=j*128;g.fillStyle='#303839';g.fillRect(x+11,y+12,108,88);g.fillStyle=rand()<.23?'#b1aca0':'#466175';g.fillRect(x+15,y+16,100,80);g.fillStyle='#223140';g.fillRect(x+62,y+15,5,82);g.fillRect(x+14,y+40,100,3);g.fillStyle='#ffffff30';g.fillRect(x+16,y+45,44,50);g.fillStyle='#22222244';g.fillRect(x+6,y+100,116,9)}
 }),.38))
 shops.push(mat(0xffffff,paint(512,96,g=>{g.fillStyle=['#20615d','#9b4132','#324258','#6b513b','#324f32','#874735','#354359','#916227'][i];g.fillRect(0,0,512,96);g.fillStyle='white';g.font='bold 50px sans-serif';g.textAlign='center';g.fillText(['青禾便利商店','老街牛肉麵','南 城 百 貨','日光咖啡','森活書屋','福安藥局','海 風 旅 店','田 野 食 堂'][i],256,66)})))
}
const nodes=[],edges=[],solids=[],chunks=[],signals=[],B=cfg.block
function node(x,z){let n={x,z,links:[],id:nodes.length};nodes.push(n);return n}
function link(a,b,width){let e={a,b,width,l:hypot(b.x-a.x,b.z-a.z),angle:Math.atan2(b.x-a.x,b.z-a.z)};edges.push(e);a.links.push(e);b.links.push(e)}
function RoadGenerator(){
 let prev=[]
 for(let j=-1;j<=4;j++){let row=[],r=j>=3?1:2
 for(let i=-r;i<=r;i++){let n=row[i+2]=node(B*i,-B*j),w=cfg.width[j<2?i===0?0:1:2]
 if(prev[i+2])link(prev[i+2],n,w)
 if(row[i+1])link(row[i+1],n,j<2?15:8)}
 prev=row}
 let a=prev[2]
 for(let i=1;i<=32;i++){let n=node(42*(1-cos(i*pi/8)),-480-24*i);link(a,n,7);a=n}
 for(let i=1;i<=6;i++){let a1=pi*i/7,n=node(100-100*cos(a1),-1248-58*sin(a1));link(a,n,7);a=n}
 for(let i=32;i>=0;i--){let n=node(200+38*sin(i*pi/8),-480-24*i);link(a,n,7);a=n}
 link(a,prev[3],7)
}
RoadGenerator()
function nearest(x,z){let best=Infinity,e0,t0
 for(let e of edges){let {a,b,l}=e,t=clamp(((x-a.x)*(b.x-a.x)+(z-a.z)*(b.z-a.z))/(l*l),0,1),d=hypot(x-a.x-t*(b.x-a.x),z-a.z-t*(b.z-a.z));if(d<best){best=d;e0=e;t0=t}}
 return {e:e0,d:best,t:t0}}
const busSign=mat(0xffffff,paint(128,128,g=>{g.fillStyle='#1f595b';g.fillRect(0,0,128,128);g.fillStyle='white';g.font='bold 44px sans-serif';g.fillText('公車',18,53);g.fillText('205',23,106)}))
const dummy=new T.Object3D()
let batch
function chunk(x,z,fn){
 batch=new Map();fn()
 let root=group(scene),detail=group(root)
 for(let data of batch.values()){let m=data.material;let o=new T.InstancedMesh(data.geo,m,data.items.length);data.items.forEach((v,i)=>o.setMatrixAt(i,v));(data.fine?detail:root).add(o);o.castShadow=m!==asphalt&&m!==white&&m!==yellow;o.receiveShadow=true}
 chunks.push({root,detail,x,z})}
function put(m,x,y,z,w,h,d,a=0,fine=false,geo=cube){
 let key=m.id+'-'+fine+geo.id;if(!batch.has(key))batch.set(key,{material:m,geo,items:[],fine})
 dummy.position.set(x,y,z);dummy.rotation.set(0,a,0);dummy.scale.set(w,h,d);dummy.updateMatrix();batch.get(key).items.push(dummy.matrix.clone())}
function tree(x,z){if(z< -1304&&abs(x-78)<12)return;let h=4+rand()*4;put(wood,x,h*.32,z,.32,h*.64,.32);for(let k=-1;k<=1;k++)put(leaf[Math.floor(rand()*4)],x+k,h*.76-abs(k),z,1.8,h*.36,2,rand(),false,ball)}
function building(x,z,w,d,f){
 let i=Math.floor(rand()*8),h=f*3.25
 solids.push([x,z,w/2,d/2])
 put(black,x,1.6,z,w-.3,3.2,d-.3)
 for(let y=0;y<f;y+=4){let n=min(4,f-y)*3.25;put(windows[i],x,3.2+y*3.25+n/2,z,w,n,d)}
 put(concrete,x,h+3.3,z,w+.5,.25,d+.5);put(steel,x,h+4,z,w*.35,1.5,d*.35)
 for(let s of [-1,1]){
 put(shops[i],x,2.85,z+s*d/2,w,1,d*.024,0,true);put(shops[i],x+s*w/2,2.85,z,d,1,.25,pi/2,true)
 for(let k=-1;k<=1;k++){put(concrete,x+w*k*.44,1.55,z,.4,3.1,d,0,true);put(concrete,x,1.55,z+d*k*.44,w,3.1,.4,0,true)}
 for(let j=1;j<=min(f,6);j++){put(white,x+s*w*.5,2+j*3.25,z+3,.9,.68,1,0,true);if(i%2===0)put(concrete,x+s*w*.5,.4+j*3.25,z,1.7,.22,d*.55,0,true)}
 }}
const red=flat(0xff3425),green=flat(0x35ffad),off=flat(0x25302b)
// Taipei-inspired shophouses: local +Z faces the street, local X follows the block.
const shopData=[
 ['永和豆漿','#f1c65e','#852925'],['安泰藥局','#09634d','#fffce1'],
 ['裕隆茶行','#25463d','#fff2c3'],['大同眼鏡','#244679','#fcfaf1'],
 ['阿春滷肉飯','#f4d974','#a1221a'],['中山牙醫','#266983','#ffffff'],
 ['福記餅舖','#a4382b','#ffedb0'],['新安機車行','#295078','#f7f5ee'],
 ['光華電器','#b34930','#fff0c9'],['美好旅社','#4c6265','#ffffff'],
 ['元氣超商','#117a61','#faf9e8'],['老街牛肉麵','#812c27','#fff9df'],
 ['明志書局','#316284','#fafaf1'],['東昇五金','#efac3b','#362a24'],
 ['南城咖啡','#4e3830','#f6dbb7'],['青禾銀行','#126658','#ffffff']]
function shopPanel([name,bg,ink],vertical){
 const tex=paint(vertical?160:768,vertical?768:144,(g,w,h)=>{
 g.fillStyle=bg;g.fillRect(0,0,w,h);g.fillStyle=ink
 for(let i of [5,w-8])g.fillRect(i,5,3,h-10)
 for(let i of [5,h-8])g.fillRect(5,i,w-10,3)
 g.textAlign='center';g.font='bold 100px sans-serif'
 if(vertical){
 g.fillRect(60,28,40,40);g.fillRect(24,681,112,3)
 for(let i=0;i<name.length;i++)g.fillText(name[i],80,170+i*(495/(name.length-1)))
 g.font='bold 23px sans-serif';g.fillText('青 禾 店',80,730)
 }else{g.font='bold 86px sans-serif';g.fillText(name.split('').join(' '),w/2,103,w-60)}
 })
 const m=mat(0xffffff,tex);shops.push(m);return m
}
const bladesTW=shopData.map(d=>shopPanel(d,true)),fascia=shopData.map(d=>shopPanel(d,false))
const roadLabels=new Map(),amber=flat(0xffaf19),signalCase=mat(0x155349)
function labelFor(x,z,ns){
 let name=ns?({'120':'南城路 NanCheng Rd.','0':'涼州街 LiangZhou St.','-120':'民樂路 MinLe Rd.'}[z]||'稻香路 DaoXiang Rd.'):
 ({'0':'青禾大道 QingHe Blvd.','120':'東門街 DongMen St.','-120':'西站街 XiZhan St.'}[x]||'環城路 HuanCheng Rd.')
 if(!roadLabels.has(name))roadLabels.set(name,mat(0xffffff,paint(640,320,g=>{
 g.fillStyle='#edf3ea';g.fillRect(0,0,640,320);g.fillStyle='#006956';g.fillRect(7,7,626,306);g.fillStyle='white';g.textAlign='center'
 let [cn,...en]=name.split(' ');g.font='bold 98px sans-serif';g.fillText(cn.split('').join(' '),320,117,550)
 g.font='bold 55px sans-serif';g.fillText(en.join(' '),320,195)
 g.font='42px sans-serif';g.fillText('←  2 – 48   │   50 – 96  →',320,272)
 })))
 return roadLabels.get(name)
}
const shopGlass=mat(0xffffff,paint(512,256,g=>{
 g.fillStyle='#273638';g.fillRect(0,0,512,256)
 for(let i=0;i<4;i++){
 let x=i*128;g.fillStyle=i===1?'#496368':'#344d52';g.fillRect(x+4,6,120,242)
 g.fillStyle='#fff1bb';g.fillRect(x+10,20,106,6)
 for(let j=0;j<3&&i!==1;j++){g.fillStyle='#a59c84';g.fillRect(x+8,118+41*j,111,5)
 for(let n=0;n<7;n++){g.fillStyle=['#ba8154','#c4bda0','#8c5542','#729080'][(i+j+n)%4];g.fillRect(x+10+n*15,96+j*41,11,22)}}
 g.fillStyle='#d9edf32f';g.fillRect(x+4,42,120,35)}
}),.22)
const acPanel=mat(0xffffff,paint(128,96,g=>{
 g.fillStyle='#d7d5c8';g.fillRect(0,0,128,96);g.fillStyle='#606568';g.beginPath();g.arc(45,48,37,0,pi*2);g.fill()
 g.fillStyle='#cbcabc';for(let j=14;j<=82;j+=5)g.fillRect(8,j,75,2)
 g.fillStyle='#446875';g.fillRect(89,19,31,9)
}))
const scooterBody=[0xb74c48,0x344351,0xc3c6bf,0x527e75,0x72445c].map(c=>mat(c)),curbRed=mat(0xb64c40)
function marketBlock(X,Z){
 const salt=(cfg.seed+X*7+Z*11)>>>0
 put(concrete,X,.065,Z,98,.13,98)
 for(let side=0;side<4;side++){
 let a=side*pi/2,c=Math.round(cos(a)),s=Math.round(sin(a))
 let count=s?11:8,span=s?94:68,w=span/count
 for(let i=0;i<count;i++){
 let u=(i+.5)*w-span/2,front=s?46.5:48
 let x=X+c*u+s*front,z=Z-s*u+c*front
 let code=(salt+side*29+i*7+Math.floor((X+240)/120)*3+Math.floor((Z+120)/120)*5)>>>0
 let id=code%16,f=3+(code*13%5),depth=11.8
 function part(m,U,y,v,W,H,D,fine=false,rot=0,geo=cube){
 put(m,x+c*U+s*v,y,z-s*U+c*v,W,H,D,a+rot,fine,geo)}
 solids.push([x-s*depth/2,z-c*depth/2,s?depth/2:w/2,s?w/2:depth/2])
 part(shopGlass,0,1.65,-7,w-.08,3.18,9.6)
 part(concrete,0,3.45,-5.8,w,.34,12.3)
 for(let k of [-1,1])part(concrete,k*(w/2-.21),1.72,-.24,.38,3.38,.55)
 part(fascia[id],0,3.27,.42,w-.14,1.03,.23,true)
 part(steel,0,2.76,.64,w,.075,.84,true)
 for(let j=0;j<f;j+=4){let h=min(4,f-j)*3.14
 part(windows[(code+side)%8],0,3.62+j*3.14+h/2,-depth/2,w-.055,h,depth)}
 for(let j=0;j<f;j++){
 let y=3.62+j*3.14
 part(concrete,0,y+.16,.18,w,.19,.66,true)
 if((code+j)%3!==1){
 part(steel,-.38,y+1.19,.52,w*.76,.059,.06,true)
 for(let t=-5;t<=5;t++)part(steel,-.38+t*.59,y+.72,.52,.034,.94,.035,true)}
 part(acPanel,w*.37,y+.86,.33,.99,.73,.64,true)
 }
 part(concrete,0,3.7+3.14*f,-5.8,w+.06,.28,12.25)
 part(steel,1,4.6+3.14*f,-5,2.4,1.8,3)
 let sy=6.25+code%4*.72,sw=1.02+(id%3)*.21
 for(let y of [sy-1.8,sy+1.8])part(steel,-2.5,y,1.12,.085,.095,2.25,true)
 part(bladesTW[id],-2.5,sy,1.68,sw,4.68,.24,true,pi/2)
 }
 }
 for(let side of [-1,1]){
 let x=X+side*19,z=Z+side*12
 building(x,z,23,25,10+Math.floor(rand()*7))}
}
function parkedRow(at,k){
 for(let start of [-33,17]){
 for(let i=0;i<7;i++){
 let v=start+i*1.13,u=k*9.12
 at(white,u,.022,v-.53,2.02,.012,.065,true)
 if(i===3)continue
 for(let j of [-1,1])at(black,u+j*.6,.265,v,.5,.52,.19,true)
 at(scooterBody[(i+(k+1)*2)%5],u,.56,v,1.57,.42,.53,true)
 at(black,u+k*.23,.82,v,.86,.13,.51,true)
 at(steel,u-k*.56,.94,v,.09,.58,.09,true)
 at(black,u-k*.56,1.18,v,.11,.09,.69,true)
 at(white,u-k*.77,.78,v,.11,.15,.27,true)
 }
 at(white,k*8.08,.022,start+3.4,.08,.012,7.96,true)}
 at(curbRed,k*10.38,.028,0,.13,.012,93,true)
}

function intersection(n){
 let {x,z}=n,r=max(...n.links.map(e=>e.width))/2
 put(asphalt,x,-.045,z,r*2,.1,r*2)
 if(n.links.length<3)return
 for(let e of n.links){let a=e.angle+(e.b===n?pi:0),c=cos(a),s=sin(a),w=e.width/2
 function local(m,u,y,v,W,H,D){put(m,x+c*u+s*v,y,z-s*u+c*v,W,H,D,a)}
 for(let j=-w+1;j<w;j+=1) local(white,j,.021,r+1,.5,.01,2)
 local(white,w/2,.022,r+3,w,.01,.36)
 let X=x+c*(w+.45)+s*(r+2),Z=z-s*(w+.45)+c*(r+2)
 let axis=w>=7?2.7:1.2
 local(steel,w+.45,3.05,r+2,.17,6.1,.17)
 local(steel,(w+.45+axis-.95)/2,5.85,r+2,w+.45-axis+.95,.14,.14)
 local(signalCase,axis,5.85,r+2,1.98,.71,.42)
 if(w>=7)local(labelFor(x,z,abs(c)>.7),w-1.66,5.85,r+2.16,3.12,1.56,.14)
 let bulbs=[-.6,0,.6].map(u=>mesh(scene,off,X+c*(u+axis-w-.45)+s*.24,5.85,Z-s*(u+axis-w-.45)+c*.24,.242,.242,.242,ball))
 signals.push({bulbs,ns:abs(c)>.7,x,z})
 }}
function road(e){
 let {a,b,l,angle:t,width:w}=e,x=(a.x+b.x)/2,z=(a.z+b.z)/2,c=cos(t),s=sin(t)
 function at(m,u,y,v,W,H,D,f=false){put(m,x+c*u+s*v,y,z-s*u+c*v,W,H,D,t,f)}
 at(asphalt,0,-.05,0,w,.1,l+1.6)
 let start=a.links.length>2?12:0,end=b.links.length>2?12:0,len=l-start-end,mid=(start-end)/2
 for(let k of [-1,1]){
 at(yellow,k*.12,.013,mid,.095,.01,len);at(white,k*(w/2-.28),.014,mid,.12,.01,len)
 for(let j=1;j<Math.round(w/7);j++)for(let v=start+3;v<l-end;v+=8)at(white,k*j*w/(2*Math.round(w/7)),.014,v-l/2,.13,.01,3)
 if(w===21)parkedRow(at,k)
 if(w>=15){at(concrete,k*(w/2+1.6),.07,mid,3.2,.14,len)
 for(let v=-l/2+19;v<l/2-12;v+=29){let u=k*(w/2+1.4);at(steel,u,4,v,.14,8,.14);at(steel,u-k,8,v,2,.1,.14);at(light,u-k*2,7.93,v,.9,.13,.36);if(w!==21||v<0&&v> -20)tree(x+c*u+s*(v+7),z-s*u+c*(v+7))}}
 }
 if(w>=15){
 at(steel,w/2+1,1.6,-4,.09,3.2,.09)
 at(busSign,w/2+1,2.7,-4,.82,.82,.1)
 at(steel,w/2+1.6,.52,-1,.6,.13,3)
 for(let k of [-1,1])at(steel,w/2+1.6,.25,-1+k,.48,.5,.12)
 for(let k of [-1,1]){
 let v=k*(l/2-21),u=k*1.84
 at(white,u,.021,v,.18,.01,3)
 for(let j=0;j<7;j++)at(white,u,.021,v-k*(1.9-j*.16),.15+j*.17,.01,.17)}
 }
 if(w===21)at(concrete,0,.19,mid,1,.38,len-5)
 if(z<-480){at(wood,5,4,0,.19,8,.19);at(steel,5,7.9,0,.04,.04,l+2);for(let i=0;i<8;i++){let X=x+(rand()-.5)*110,Z=z+(rand()-.5)*45;if(nearest(X,Z).d>10)tree(X,Z)}}
}
function WorldManager(){
 mesh(scene,grass,0,-.16, -120,2500,.2,2420).receiveShadow=true
 for(let n of nodes)chunk(n.x,n.z,()=>intersection(n))
 for(let e of edges)chunk(e.a.x,e.a.z,()=>road(e))
 for(let j=-1;j<4;j++)for(let i=-2;i<2;i++){
 let X=B*i+60,Z=-B*j-60
 chunk(X,Z,()=>{if(j>=2&&abs(X)>100)return
 if(abs(X)===60&&abs(Z)===60){marketBlock(X,Z);return}
 for(let a=-1;a<=1;a++)for(let b=-1;b<=1;b++){
 let x=X+a*31,z=Z+b*31
 if(rand()<(j>=2?.52:.11)){for(let k=0;k<7;k++)tree(x+rand()*20-10,z+rand()*20-10)}
 else building(x,z,18+rand()*9,18+rand()*9,1+Math.floor(rand()*(j>=2?3:14)))}})}
 for(let j=0;j<14;j++)chunk(100,-520-j*60,()=>{for(let i=-2;i<5;i++){let x=i*60,z=-520-j*60;put(leaf[(i+j+4)%4],x,-.052,z,59,.01,59)
 for(let k=-28;k<=28;k+=2)put(grass,x+k,-.036,z,.3,.024,58,0,true)
 if(nearest(x,z).d>28&&rand()<.26)building(x,z,13,12,1)}})
 chunk(166,-300,()=>{
 put(asphalt,168,-.047,-300,90,.1,65)
 for(let j=0;j<8;j++){
 put(white,155+j*3,.018,-321,.1,.01,6)
 if(j<4)put(white,185+j*6,.018,-295.8,.1,.01,2.8)}
 put(yellow,165.5,.023,-324,3,.01,.16)
 put(concrete,194,.115,-294.19,25,.23,.32)
 for(let i=-1;i<=1;i+=2){
 put(yellow,165.5+i*1.5,.023,-321,.16,.01,6)
 put(yellow,194,.023,-295.8+i*1.4,6,.01,.16);put(yellow,194+i*3,.023,-295.8,.16,.01,2.8)}
 })
 for(let i=0;i<74;i++){let a=i*2.4;if(sin(a)<-.65&&abs(cos(a))<.67)continue;mesh(scene,leaf[i%4],580*cos(a),-42,-550+1070*sin(a),165,130+rand()*200,210,ball)}
}
WorldManager()

// Close the urban perimeter with shopfronts across the T junctions.
const arrowBoard=mat(0xffffff,paint(512,96,g=>{
 g.fillStyle='#105849';g.fillRect(0,0,512,96);g.fillStyle='white';g.textAlign='center';g.font='bold 43px sans-serif';g.fillText('← 西站　 南城路　 東門 →',256,62,492)
}))
for(let i=-2;i<=2;i++)chunk(i*B,150,()=>{
 for(let k=-2;k<=2;k++)building(i*B+k*23,149,22,24,4+Math.floor(rand()*8))
 put(concrete,i*B,.07,132,120,.14,9)
 put(steel,i*B-3,2.6,130,.15,5.2,.15)
 put(steel,i*B+3,2.6,130,.15,5.2,.15)
 put(arrowBoard,i*B,5.15,130,7,1.34,.18)
 for(let k of [-1,1])tree(i*B+k*14,132)
})
for(let side of [-1,1])for(let j=-1;j<=1;j++)chunk(side*268,-j*B,()=>{
 put(concrete,side*252,.07,-j*B,9,.14,120)
 for(let k=-2;k<=2;k++){
 let z=-j*B+k*23
 if(z<135)building(side*268,z,22,22,4+Math.floor(rand()*8))
 }
})
