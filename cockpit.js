const rig=group(scene),cab=group(rig),trim=mat(0x34393e),leather=mat(0x171c21),alloy=mat(0x868c91),plane=new T.PlaneGeometry(),dial=paint(1200,500,()=>{}),gps=paint(680,320,()=>{})
function panelMesh(m,x,y,z,w,h){return mesh(cab,m,x,y,z,w,h,1,plane)}
// Continuous, sculpted dashboard with a recessed driver display.
const pad=mat(0x262c33,null,.9),satin=mat(0x909ba4,null,.42),piano=mat(0x090e13,null,.22)
const accent=flat(0x58c0c9),slat=mat(0x46505b,null,.6)
const weave=mat(0xffffff,paint(512,128,(g,w,h)=>{
 g.fillStyle='#38424a';g.fillRect(0,0,w,h)
 for(let j=0;j<h;j+=4)for(let i=0;i<w;i+=8){
 g.fillStyle='#4c555d';g.fillRect(i+j%8,j,4,2)
 g.fillStyle='#252d36';g.fillRect(i+(j+4)%8,j,4,2)}
}))
weave.map.wrapS=T.RepeatWrapping;weave.map.repeat.x=8
for(let m of [pad,slat,satin,weave,piano])m.emissive.copy(m.color).multiplyScalar(m===weave?.009:.085)
function skin(material,profile,from=-.68,to=1.34){
 const vertices=[],uvs=[],triangles=[]
 const samples=100,n=profile.length
 for(let i=0;i<=samples;i++){
  const x=from+(to-from)*i/samples
  const profileLift=.059*Math.exp(-((x/.227)**4))+.023*Math.exp(-(((x-.46)/.225)**6))
  const wrap=.052*((x-.3)**2)
  for(let j=0;j<n;j++){
   const [y,z,lift=0,curve=1]=profile[j]
   vertices.push(x,y+profileLift*lift,z+curve*wrap)
   uvs.push(i/samples,1-j/(n-1))
   if(i&&j){let k=i*n+j;triangles.push(k-n-1,k-n,k,k-n-1,k,k-1)}
  }
 }
 const geometry=new T.BufferGeometry()
 geometry.setAttribute('position',new T.Float32BufferAttribute(vertices,3))
 geometry.setAttribute('uv',new T.Float32BufferAttribute(uvs,2))
 geometry.setIndex(triangles);geometry.computeVertexNormals()
 material.side=T.DoubleSide
 const surface=new T.Mesh(geometry,material);cab.add(surface);return surface
}
skin(pad,[[-.264,-1.14],[-.228,-1.01,.12],[-.202,-.866,.6],[-.186,-.759,.93],[-.179,-.688,1],[-.179,-.636,1],[-.182,-.61,1],[-.189,-.603,1],[-.196,-.609,1],[-.2,-.646,1]])
skin(piano,[[-.193,-.675,1],[-.233,-.674,.52],[-.308,-.65,0]])
skin(satin,[[-.19,-.602,1],[-.193,-.603,1]])
skin(pad,[[-.304,-.675],[-.302,-.619],[-.307,-.573],[-.314,-.553],[-.326,-.546]])
skin(accent,[[-.325,-.545],[-.328,-.545]])
skin(weave,[[-.328,-.547],[-.341,-.54],[-.367,-.537],[-.383,-.544],[-.389,-.56]])
skin(satin,[[-.385,-.545],[-.389,-.548]])
skin(leather,[[-.388,-.549],[-.41,-.568],[-.482,-.602],[-.66,-.662],[-.78,-.79]])
const clusterSurface=panelMesh(flat(0xffffff,dial),0,-.212,-.64,.276,.115)
clusterSurface.rotation.x=-.20
const drawInstruments=instrumentPanel(dial.image)
dial.generateMipmaps=false;dial.minFilter=T.LinearFilter
const consoleMount=group(cab,.484,-.235,-.56)
consoleMount.rotation.set(-.18,-.14,0,'YXZ')
const consoleScreen=mesh(consoleMount,flat(0xffffff,gps),0,0,0,.279,.1313,1,plane)
function surround(parent,w,h,r,z,m,thickness){
 const path=new T.Shape()
 path.moveTo(-w/2+r,-h/2);path.lineTo(w/2-r,-h/2)
 path.quadraticCurveTo(w/2,-h/2,w/2,-h/2+r);path.lineTo(w/2,h/2-r)
 path.quadraticCurveTo(w/2,h/2,w/2-r,h/2);path.lineTo(-w/2+r,h/2)
 path.quadraticCurveTo(-w/2,h/2,-w/2,h/2-r);path.lineTo(-w/2,-h/2+r)
 path.quadraticCurveTo(-w/2,-h/2,-w/2+r,-h/2)
 return mesh(parent,m,0,0,z,1,1,1,new T.ExtrudeGeometry(path,{depth:thickness,bevelSize:.0018,bevelThickness:.001,bevelSegments:3}))
}
surround(consoleMount,.299,.144,.022,-.026,piano,.023)
const binnacle=group(cab,0,-.212,-.64);binnacle.rotation.x=-.2
surround(binnacle,.315,.137,.046,-.023,piano,.02)
function vent(x,y,z,w,h){
 const o=group(cab,x,y,z)
 surround(o,w+.008,h+.008,.016,-.015,satin,.008)
 surround(o,w,h,.013,-.008,piano,.006)
 for(let j=-1;j<=1;j++)mesh(o,slat,0,j*h*.225,.003,w-.015,.004,.009)
 for(let t of [-1,1])mesh(o,satin,t*w*.25,0,.009,.029,.006,.012)
 mesh(o,trim,0,0,.008,.007,h-.003,.01)
}
vent(-.405,-.261,-.609,.207,.059)
vent(.823,-.259,-.601,.256,.061)
vent(.444,-.438,-.536,.29,.06)
mesh(cab,trim,.422,-.611,-.51,.365,.315,.118).rotation.x=-.32
for(let x of [.344,.502]){
 const knob=group(cab,x,-.507,-.399)
 mesh(knob,slat,0,0,0,1,1,1,new T.CylinderGeometry(.029,.029,.024,36)).rotation.x=pi/2
 mesh(knob,satin,0,0,.014,1,1,1,new T.TorusGeometry(.025,.002,8,40))
 mesh(knob,accent,0,.017,.015,.002,.009,.002)
}
mesh(cab,leather,.32,-.705,-.748,2.1,.72,.09)
mesh(cab,black,.32,-.827,-.19,2.1,.06,1.2)
mesh(cab,piano,.32,-.307,-.773,2.1,.178,.053)
for(let x of [-.672,1.32])mesh(cab,trim,x,-.567,-.62,.17,.736,.38)
mesh(cab,leather,0,-.302,-.511,.104,.065,.226).rotation.x=-.39
const wheel=group(cab,0,-.229,-.365)
wheel.scale.setScalar(1.03)
wheel.rotation.x=-.035
const rotor=group(wheel)
const grip=mat(0x333b44,null,.57),silver=mat(0xc7d4dc,null,.39)
grip.emissive.setHex(0x11161b);silver.emissive.setHex(0x313d46)
const rim=mesh(rotor,grip,0,0,0,1,1,1,new T.TorusGeometry(.174,.020,18,104))
mesh(rotor,alloy,0,0,.011,1,1,1,new T.TorusGeometry(.158,.0014,6,96))
mesh(rotor,flat(0x95e5ed),0,0,0,1,1,1,new T.TorusGeometry(.174,.0204,18,6,.042)).rotation.z=pi/2-.021
for(let a of [1.69,-1.69,pi]){
 let spoke=group(rotor);spoke.rotation.z=a
 mesh(spoke,silver,0,.108,0,.061,.13,.024)
 mesh(spoke,trim,0,.108,.008,.049,.117,.022)
 if(a!==pi)for(let j of [-1,0,1]){
  mesh(spoke,black,0,.109+j*.019,.021,.031,.016,.008)
  mesh(spoke,alloy,0,.109+j*.019,.026,.013,.002,.002)
 }
}
const hub=mesh(rotor,grip,0,0,.011,.082,.062,.035,new T.SphereGeometry(1,32,20))
mesh(rotor,silver,0,0,.049,1,1,1,new T.TorusGeometry(.022,.003,8,40))
mesh(rotor,silver,0,0,.05,.019,.019,.004).rotation.z=pi/4
for(let s of [-1,1]){
 let x=s<0?-.69:1.34
 mesh(cab,trim,x,.025,-.735,.095,1.16,.105).rotation.x=.51
 mesh(cab,leather,x,-.52,-.06,.12,.61,1.52)
 mesh(cab,alloy,x-s*.067,-.31,-.15,.012,.026,.42)
 mesh(cab,accent,x-s*.068,-.281,-.154,.006,.004,.84)
}
mesh(cab,trim,.32,.51,-.48,2.28,.13,1.5)
mesh(cab,trim,.77,-.32,.19,.56,1,.23)
mesh(cab,leather,.77,.22,.19,.3,.25,.2)
mesh(cab,trim,.39,-.69,-.11,.3,.3,.9)
mesh(cab,alloy,.39,-.48,-.29,.036,.21,.036);mesh(cab,black,.39,-.39,-.29,.058,.07,.058,ball)
const mirrors=[]
for(let i of [-1,0,1]){
 let x=i===0?.37:i<0?-.786:1.44,y=i===0?.218:-.085,z=i===0?-.728:-.65,w=i===0?.35:.22
 let rt=new T.WebGLRenderTarget(256,96),cam=new T.PerspectiveCamera(48,256/96,.2,460)
 rig.add(cam);cam.position.set(x,0,.2);cam.rotation.y=pi-i*.28
 let o=group(cab,x,y,z);o.rotation.y=-i*.47
 mesh(o,leather,0,0,0,w+.03,.134,.04)
 let surface=mesh(o,flat(0xffffff,rt.texture),0,0,.022,w,.108,1,plane)
 surface.scale.x=-w;surface.material.side=T.DoubleSide;mirrors.push({cam,rt})
}
const blades=[-.47,.23].map(x=>{let b=group(cab,x,-.31,-1.04);mesh(b,black,.34,0,0,.65,.011,.013);return b})
const head=new T.SpotLight(0xffefce,0,100,.45,.55,1.45)
rig.add(head,head.target);head.position.set(.3,-.62,-1.3)
function CockpitController(){
 rotor.rotation.z=-car.steer*3.5
 if(drawInstruments())dial.needsUpdate=true
 paintConsole()
}
rig.add(camera)
function CameraController(){
 const fov=chase?69:76
 if(camera.fov!==fov){camera.fov=fov;camera.updateProjectionMatrix()}
 const ground=heightAt(car.z),tilt=Math.atan(gradeAt(car.z)*cos(car.a))
 rig.position.set(car.x,ground+(opt.car?1.5:1.25),car.z);rig.rotation.set(tilt,-car.a,0,'YXZ')
 camera.position.set(0,chase?2:.003*sin(clock*19)*min(1,abs(car.v)/18),chase?6:0)
 camera.rotation.set(chase?-.29:-.242+(keys.KeyS&&car.v?.014:0),look,0,'YXZ')
 cab.visible=!chase;outside.visible=chase;outside.position.set(car.x,ground,car.z);outside.rotation.copy(rig.rotation)
 head.intensity=lights===2?390:lights?155:0;head.target.position.set(.3,-1.5,lights===2?-18:-9)
}
const sun=new T.DirectionalLight(0xfff3df,2),sky=new T.HemisphereLight(0xe0efff,0xb0a99e,1.8)
scene.add(sun,sun.target,sky);scene.background=new T.Color();scene.fog=new T.Fog(0xd6e2ea,40,320)
sun.castShadow=true;Object.assign(sun.shadow.camera,{left:-52,right:52,top:52,bottom:-52,near:1,far:260});sun.shadow.camera.updateProjectionMatrix();sun.shadow.bias=-.0005;sun.shadow.mapSize.set(1024,1024)
const dome=mesh(scene,new T.ShaderMaterial({side:T.BackSide,depthWrite:false,uniforms:{top:{value:new T.Color()},bottom:{value:scene.fog.color}},vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`uniform vec3 top,bottom;varying vec3 d;void main(){gl_FragColor=vec4(mix(bottom,top,smoothstep(0.,.56,normalize(d).y)),1.);
#include <colorspace_fragment>
}`}),0,0,0,900,900,900,new T.SphereGeometry(1,32,16))
const streetGlow=Array.from({length:3},()=>{let o=new T.PointLight(0xffce8f,0,22,1.6);scene.add(o);return o})
const drops=[],glassCtx=glass.getContext('2d')
function WeatherSystem(dt){
 let w=glass.width,h=glass.height,g=glassCtx
 rain=[0,0,.32,1,0][opt.weather];asphalt.roughness=.91-.78*rain;asphalt.color.setScalar(1-rain*.46)
 let t=[6.4,9,12,17.6,23,(9+clock/15)%24][opt.time],a=(t-6)*pi/12,f=clamp(sin(a)*1.8,0,1),over=opt.weather!==0
 sun.position.set(car.x+95*cos(a),heightAt(car.z)+max(5,104*sin(a)),car.z-42);sun.target.position.set(car.x,heightAt(car.z),car.z)
 sun.intensity=f*(over?.38:2.16);sun.color.set(f<.55?0xffb66e:0xfff5e1);sky.intensity=.26+f*(over?1.28:1.88)
 scene.fog.color.set(over?0xafb9bd:f<.65?0xffc798:0xdcebf1).multiplyScalar(.03+.97*max(f,f>0?.5:0));dome.position.copy(rig.position);dome.material.uniforms.top.value.set(over?0x778491:0x4785bd).multiplyScalar(.035+.96*f)
 scene.fog.near=opt.weather===4?4:30;scene.fog.far=opt.weather===4?85:cfg.range[opt.quality]*(1-rain*.52)
 streetGlow.forEach((o,i)=>{
 let z=120*Math.round((car.z+41)/120)-41+i*29
 o.position.set(car.x<0?-9.9:9.9,7.7,z)
 o.intensity=abs(car.x)<30&&z<120&&z>-120?(1-f)*105:0})
 const distance=gateZ-car.z
 if(distance>0){
  const shade=max(...tunnels.map(([entrance,exit])=>clamp(min(distance-entrance,exit-distance)/10,0,1)))
  sun.intensity*=1-shade;sky.intensity*=1-.78*shade
  scene.fog.far*=1-.24*clamp((distance-1050)/500,0,1)
 }
 for(let m of shops.concat(light,passSigns)){m.emissive.setScalar((1-f)*.62);m.emissiveMap=m.map}
 g.clearRect(0,0,w,h)
 let angle=wiper?.04+1.08*(1-cos(clock*5)):0
 blades.forEach(b=>b.rotation.z=angle)
 if(chase||abs(look)>.48)return
 for(let i=0;i<rain*dt*420&&rain&&dt;i++)if(drops.length<850)drops.push({x:Math.random()*w,y:Math.random()*h*.62,r:1+Math.random()*3})
 for(let i=drops.length-1;i>=0;i--){
 let d=drops[i];d.y+=dt*d.r*3
 if(d.y>h*.531||!rain||wiper&&blades.some(b=>{let x=(d.x-w/2)/h*1.58-b.position.x,y=(.531-d.y/h)*1.58;return hypot(x,y)<.69&&abs(Math.atan2(y,x)-angle)<.19})){drops.splice(i,1);continue}
 g.beginPath();g.ellipse(d.x,d.y,d.r,d.r*1.34,0,0,pi*2);g.fillStyle='#c4dbee47';g.fill();g.strokeStyle='#ffffff88';g.stroke()}
}
