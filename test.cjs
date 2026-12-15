// Run with Node.js. Real scene graph, simulated browser and no GPU.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const read=f=>fs.readFileSync(__dirname+'/'+f,'utf8')
const grad=()=>({addColorStop(){}});const ctx=new Proxy({createLinearGradient:grad,createRadialGradient:grad},{get:(o,k)=>o[k]||(()=>{})})
function el(){return {getContext:()=>ctx,add(){},append(x){x.parentElement=this;globalThis[x.id]=x},blur(){}}}
Object.assign(globalThis,{assert,process,window:globalThis,innerWidth:1280,innerHeight:720,devicePixelRatio:1,Option:function(){},document:{createElement:el,activeElement:el()},requestAnimationFrame(){},localStorage:{setItem(k,v){this[k]=v},getItem(k){return this[k]}}})
for(let m of read('index.html').matchAll(/ id="?([\w]+)/g))globalThis[m[1]]=el()
for(let k of ['keydown','keyup','pointerdown','pointerup','pointermove','blur','pagehide','resize'])globalThis['on'+k]=null
vm.runInThisContext(read('three.js'))
THREE.WebGLRenderer=class{shadowMap={};setSize(){} setPixelRatio(){} setRenderTarget(){} render(s){s.updateMatrixWorld()}}
for(let file of ['world','mountain','drive','cluster','cockpit','stereo','app'])vm.runInThisContext(read(file+'.js'),{filename:file})
vm.runInThisContext(`
for(const width of [1024,1148,1280,1920]){
 for(let steer of [-1,0,1]){
 car.steer=steer;keys.KeyS=steer===1;car.v=steer
 innerWidth=width;resize();render(0)
 const eye=camera.getWorldPosition(new T.Vector3())
 for(let i=0;i<=24;i++){
  const angle=2*pi*i/24, radius=i===24?0:.174
  const point=rotor.localToWorld(new T.Vector3(radius*cos(angle),radius*sin(angle),0))
  const p=point.clone().project(camera)
  assert(abs(p.x)<1&&abs(p.y)<.98,'Wheel clipped '+p.y)
  const hit=new T.Raycaster(eye,point.sub(eye).normalize()).intersectObject(cab,true)[0]
  assert(hit?.object.parent===rotor||hit?.object.parent.parent===rotor,'Wheel obstructed')
 }
 }
 car.v=0;car.steer=0;keys.KeyS=false
 render(0)
 for(let x of [-.47,0,.47])for(let y of [-.45,0,.45]){
  const point=consoleScreen.localToWorld(new V(x,y,0)),eye=camera.getWorldPosition(new V())
  const projected=point.clone().project(camera)
  assert(abs(projected.x)<1&&abs(projected.y)<1,'Display clipped')
  const hit=new T.Raycaster(eye,point.sub(eye).normalize()).intersectObject(cab,true)[0]
  assert(hit.object===consoleScreen,'Console blocked '+[x,y,width])
 }

 innerWidth=width;resize();render(0)
 for(let x of [-.46,-.29,0,.29,.46])for(let y of [-.44,0,.44]){
  const point=clusterSurface.localToWorld(new T.Vector3(x,y,0))
  const origin=camera.getWorldPosition(new T.Vector3())
  const ndc=point.clone().project(camera)
  assert(abs(ndc.x)<1&&abs(ndc.y)<1)
  const hit=new T.Raycaster(origin,point.sub(origin).normalize()).intersectObject(cab,true)[0]
  assert(hit.object===clusterSurface,'Instrument obstructed at '+[width,x,y,hit.object.id])
 }
}
innerWidth=1280;resize();render(0)
console.log('Wheel rim, hub, instrument sightlines OK')
let batches=0
scene.traverse(o=>{if(o.isInstancedMesh){assert(o.material?.isMaterial && o.material.visible,'Invalid batch material: '+o.material);batches++}})
assert(batches>0)
function checkStreet(){
 render(0)
 const fr=new T.Frustum().setFromProjectionMatrix(new T.Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
 const ray=new T.Raycaster(new T.Vector3(car.x,2,car.z),new T.Vector3(0,-1,0),0,3)
 const hits=ray.intersectObjects(scene.children,true)
 assert(hits.some(h=>h.object.material===asphalt&&h.point.y>-.01))
 const visible=new Set()
 scene.traverseVisible(o=>{if(o.isInstancedMesh&&fr.intersectsObject(o))visible.add(o.material)})
 assert(visible.has(asphalt)&&visible.has(white)&&windows.some(m=>visible.has(m))&&shops.some(m=>visible.has(m)))
}
checkStreet()
const sign=roadLabels.get('涼州街 LiangZhou St.')
assert(sign)
const eye=camera.getWorldPosition(new T.Vector3())
const aimSign=new T.Vector3(8.84,5.85,12.5)
const projected=aimSign.clone().project(camera)
assert(Math.abs(projected.x)<1&&Math.abs(projected.y)<1)
let raySign=new T.Raycaster(eye,aimSign.sub(eye).normalize(),.02,85)
const seen=raySign.intersectObjects(scene.children,true).filter(h=>h.object.isInstancedMesh)
assert.equal(seen[0]?.object.material===sign,true,'street label obstructed')
for(let z=-118;z<=118;z++)for(let x of [-5.35,-1.8,1.8,5.35])
 assert(!solids.some(([X,Z,w,d])=>abs(x-X)<w+1&&abs(z-Z)<d+1))
assert(blocked(9.1,92))
console.log('LiangZhou sign sightline and lane clearance OK')
Object.assign(car,{x:-5,z:112,a:Math.PI})
checkStreet()
assert(blocked(-5,129))
returnCity()
console.log('Valid material batches',batches)
console.log(nodes.length,edges.length,solids.length)
for(let n of nodes){dest=n;NavigationSystem();assert.equal(route.at(-1),n)}
for(let i=0;i<5;i++){opt.weather=i;opt.time=i;render(.05)}
opt.weather=0;opt.density=0;TrafficAI(0);render(0)
active=true
function press(code){onkeydown({code,preventDefault(){}})}
function step(n){for(let i=0;i<n;i++)VehiclePhysics(1/60)}
press('ArrowDown');press('KeyR');step(60)
assert.equal(car.z,82);assert.equal(car.gear,'R')
onkeyup({code:'ArrowDown'});step(120)
assert(car.z>83&&car.v<0)
press('ArrowUp');step(90);assert(car.v< -2)
press('KeyR');assert.equal(car.gear,'R')
onkeyup({code:'ArrowUp'});press('KeyS');step(90);assert(abs(car.v)<.001)
press('KeyR');assert.equal(car.gear,'D');onkeyup({code:'KeyS'})
console.log('R release brake, creep, reverse throttle, moving shift lock and return D OK',car.z-82)
active=false;spawn();render(0)
for(let [x,y] of [[155,189],[500,210],[410,289],[599,289]]){
 let pt=consoleScreen.localToWorld(new T.Vector3(x/680-.5,.5-y/320,0)).project(camera)
 assert(abs(pt.x)<1&&abs(pt.y)<1)
 let hit=consolePoint({clientX:(1+pt.x)*innerWidth/2,clientY:(1-pt.y)*innerHeight/2})
 assert(hit&&abs(hit.x-x)<1&&abs(hit.y-y)<1)
}
radio.play=()=>{radio.paused=false;return Promise.resolve()}
radio.pause=()=>{radio.paused=true}
music.files=['Sun.mp3','Sky.wav'].map(name=>new File(['mock'],name))
music.onchange();assert.equal(current,0);assert.equal(stereoStatus(),'Sun')
consoleTap({x:500,y:210});assert(radio.paused)
consoleTap({x:500,y:210});assert(!radio.paused)
consoleTap({x:600,y:210});assert.equal(current,1)
radio.duration=130;consoleTap({x:500,y:120});assert.equal(radio.currentTime,65)
radio.onended();assert.equal(current,0);prevSong.onclick();assert.equal(current,1)
console.log('GPS/music hit tests, mock playlist playback, seek and wrap OK')
keys.KeyW=true
for(let i=0;i<1800&&car.z>-490;i++)VehiclePhysics(1/60)
console.log(car);assert(car.z<=-490)
keys.KeyW=false;keys.KeyS=true;for(let i=0;i<600;i++)VehiclePhysics(1/60);assert.equal(car.v,0)
keys.KeyS=false;keys.KeyW=true;car.gear='R';VehiclePhysics(.016);assert(car.v<0)
assert(blocked(solids[0][0],solids[0][1]))
started=true;save();assert.equal(JSON.parse(localStorage.qinghe1).car.z,car.z)
opt.density=Number(process.argv[2]||2);spawn();let moved=0,near=0
for(let i=0;i<54000;i++){
 clock+=1/60;PedestrianAI();TrafficAI(1/60)
 keys.KeyW=i%600<240;keys.KeyS=i%600>=240;keys.KeyD=i%1200<100
 if(i%600===0)car.gear=i%1200?'D':'R'
 VehiclePhysics(1/60);assert(Number.isFinite(car.x+car.z+car.v));moved+=abs(car.v)/60
 if(i%60===0){for(let p of traffic.filter(p=>p.o.visible))for(let q of traffic.filter(q=>q.o.visible&&traffic.indexOf(q)>traffic.indexOf(p)))if(p.o.position.distanceTo(q.o.position)<2)near++}
}
console.log({clock,moved,near});assert(moved>1)
opt.density=0;TrafficAI(0);spawn()
const path=[...nodes.slice(0,baseNodeCount).filter(n=>n.x===0&&n.z<=0&&n.z>=-480),...nodes.slice(26,baseNodeCount)]
let errors=0,worst=0,length=0
for(let i=0;i<54000;i++){
 clock+=1/60
 if(!path.length)break
 let n=path[0],o=path[1]||n
 let aim=lanePoint(n,o,n.z> -120?15:7,0);if(hypot(aim.x-car.x,aim.z-car.z)<5){path.shift();continue}
 let angle=Math.atan2(aim.x-car.x,car.z-aim.z)-car.a
 let steer=Math.atan2(sin(angle),cos(angle))
 keys.KeyA=steer<-.022;keys.KeyD=steer>.022;keys.KeyW=car.v<7;keys.KeyS=car.v>8
 VehiclePhysics(1/60);length+=abs(car.v)/60
 let {e,d}=nearest(car.x,car.z);if(d>e.width/2){if(!errors)console.log("off",car);errors++};worst=max(worst,d-e.width/2)
}
console.log({remaining:path.length,errors,worst,length})
assert.equal(path.length,0);assert.equal(errors,0)
assert.throws(()=>vehicleProfile({...cfg,mass:[1,2]}))
assert.equal(vehicleProfile(cfg).seed,cfg.seed)
for(let i of [3,4]){
 opt.mode=i;spawn();render(0);assert(!hint.includes("完成"))
 Object.assign(car,i===3?{x:165.5,z:-321,a:Math.PI,gear:"P"}:{x:194,z:-295.8,a:Math.PI/2,gear:"P"})
 render(0);assert(hint.includes("完成"))}
let testCar=traffic[0],street=edges.find(e=>e.a.x===0&&e.b.x===0&&e.b.z===0)
Object.assign(testCar,{a:street.a,b:street.b,t:95,l:120,v:7,w:21,next:null})
pose(testCar);opt.density=1;clock=20
for(let i=0;i<300;i++)TrafficAI(1/60)
assert(testCar.t<106&&testCar.v<.3)
clock=0;for(let i=0;i<180;i++)TrafficAI(1/60)
assert(testCar.t>108)
console.log("parking, JSON, signals OK")
opt.mode=0;opt.start=4;opt.density=0;spawn();TrafficAI(0);render(0)
assert.equal(lights,1);assert(car.z<gateZ)
returnCity();active=true;press('KeyN');active=false;assert(car.z<gateZ);render(0)
assert(passBarrier(pass[30].x+15,pass[30].z))
assert(!passBarrier(pass[44].x+9,pass[44].z))
assert(inTunnel(420)&&inTunnel(1600)&&!inTunnel(710))
dest=summit;NavigationSystem();assert.equal(route.at(-1),summit)
const mountainLength=edges.slice(baseEdgeCount).reduce((sum,e)=>sum+e.l,0)
console.log('Mountain route metres, summit rise',mountainLength,summit.h)
for(let s=2;s<2399;s+=4){
 let q=passSection(s)
 for(let k of [-1,1]){
  const x=q.x+k*1.95*q.width
  assert(!blocked(x,q.z),'Collision at '+s+' '+blocked(x,q.z))
  const hits=new T.Raycaster(new V(x,q.h+3.8,q.z),new V(0,-1,0),0,5).intersectObjects(scene.children.filter(o=>o!==rig&&o!==outside&&!traffic.some(p=>p.o===o)),true)
  assert(hits.length&&abs(hits[0].point.y-q.h)<.06,'Road height at '+s+' '+hits[0]?.point.y+' vs '+q.h)
 }
}
for(let way of [1,-1]){
 let q=passSection(way>0?0:2376)
 Object.assign(car,{x:q.x+way*1.85,z:q.z,v:0,a:way>0?0:pi,steer:0,gear:'D'})
 let traveled=0,offset=0
 for(let j=0;j<32000;j++){
  let s=gateZ-car.z
  if(way>0?s>=2376:s<1)break
  let ahead=passSection(s+way*10)
  let diff=Math.atan2(ahead.x+way*1.9*ahead.width-car.x,car.z-ahead.z)-car.a
  let angle=Math.atan2(sin(diff),cos(diff))
  keys.KeyD=angle>.02;keys.KeyA=angle<-.02;keys.KeyW=car.v<8;keys.KeyS=car.v>9
  VehiclePhysics(1/60);traveled+=abs(car.v)/60
  let around=passSection(gateZ-car.z)
  offset=max(offset,abs(car.x-around.x)/around.width)
  if(j%300===0){render(.016);assert(abs(rig.position.y-heightAt(car.z)-1.25)<.001)}
 }
 console.log('Drive direction / distance / max offset / end station',way,traveled,offset,gateZ-car.z)
 assert(traveled>2350&&offset<3.6)
}

`)
