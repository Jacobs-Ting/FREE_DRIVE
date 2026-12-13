const rig=group(scene),cab=group(rig),trim=mat(0x34393e),leather=mat(0x171c21),alloy=mat(0x868c91),plane=new T.PlaneGeometry(),dial=paint(768,256,()=>{}),gps=paint(680,320,()=>{})
function panelMesh(m,x,y,z,w,h){return mesh(cab,m,x,y,z,w,h,1,plane)}
mesh(cab,leather,.36,-.61,-.86,2.58,.49,.58)
mesh(cab,trim,.36,-.37,-.86,2.56,.08,.53)
mesh(cab,alloy,.36,-.438,-.564,2.53,.016,.012)
mesh(cab,leather,0,-.36,-.774,.62,.25,.12)
panelMesh(flat(0xffffff,dial),0,-.346,-.708,.575,.192)
const consoleFrame=mesh(cab,black,.415,-.26,-.554,.393,.202,.034)
const consoleScreen=panelMesh(flat(0xffffff,gps),.415,-.26,-.534,.37,.174)
const wheel=group(cab,0,-.305,-.44)
wheel.rotation.x=-.27
const rotor=group(wheel)
mesh(rotor,leather,0,0,0,1,1,1,new T.TorusGeometry(.174,.019,12,72))
for(let a of [1.74,-1.74,pi]){let spoke=group(rotor);spoke.rotation.z=a;mesh(spoke,trim,0,.1,0,.053,.14,.026);mesh(spoke,alloy,0,.128,.014,.04,.013,.004)}
mesh(rotor,leather,0,0,.01,.094,.074,.042,ball);mesh(rotor,alloy,0,0,.052,.033,.026,.004).rotation.z=.78
for(let s of [-1,1]){
 let x=s<0?-.69:1.34
 mesh(cab,trim,x,.025,-.735,.095,1.16,.105).rotation.x=.51
 mesh(cab,leather,x,-.52,-.06,.12,.61,1.52)
 mesh(cab,alloy,x-s*.067,-.31,-.15,.012,.026,.42)
 for(let i=0;i<6;i++)mesh(cab,black,s<0?-.407:.89,-.362+i*.014,-.584,.16,.008,.04)
}
mesh(cab,trim,.32,.51,-.48,2.28,.13,1.5)
mesh(cab,trim,.77,-.32,.19,.56,1,.23)
mesh(cab,leather,.77,.22,.19,.3,.25,.2)
mesh(cab,trim,.39,-.69,-.11,.3,.3,.9)
mesh(cab,alloy,.39,-.48,-.29,.036,.21,.036);mesh(cab,black,.39,-.39,-.29,.058,.07,.058,ball)
const mirrors=[]
for(let i of [-1,0,1]){
 let x=i===0?.37:i<0?-.786:1.44,y=i===0?.315:-.085,z=i===0?-.728:-.65,w=i===0?.35:.22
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
 let g=dial.image.getContext('2d')
 g.fillStyle='#081115';g.fillRect(0,0,768,256);g.textAlign='center'
 for(let i=0;i<2;i++){
 let x=162+i*444
 for(let j=0;j<=36;j++){let a=.77*pi+j*pi*1.46/36;g.strokeStyle=j>30?'#fa7148':'#c7e4e4';g.lineWidth=3;g.beginPath();g.arc(x,135,j%6?95:88,a,a+.023);g.stroke()}
 let a=.77*pi+min(1,i?rpm/7000:abs(car.v)/55)*1.46*pi
 g.strokeStyle='#ff673c';g.lineWidth=6;g.beginPath();g.moveTo(x,135);g.lineTo(x+82*cos(a),135+82*sin(a));g.stroke()
 g.fillStyle='white';g.font='bold 24px system-ui';g.fillText(i?Math.round(rpm)+' RPM':'km/h',x,212)}
 g.fillStyle='#f2fffa';g.font='bold 82px system-ui';g.fillText(Math.round(abs(car.v)*3.6),384,119);g.font='bold 34px system-ui';g.fillText(car.gear,384,170)
 g.fillStyle='#87ecd4';g.font='22px system-ui';g.fillText((lights===2?'遠燈':lights?'近燈':'')+'  '+(wiper?'雨刷':'')+'  '+(keys.Space?'手煞':'') ,384,211)
 if(turn&&clock%1<.5){g.font='38px system-ui';g.fillText(turn<0?'◀':'▶',384+turn*112,59)}
 dial.needsUpdate=true
 paintConsole()
 if(car.gear==='R'){g.fillStyle='#ffb458';g.font='bold 44px system-ui';g.fillText('R  倒車',384,49)}
}
rig.add(camera)
function CameraController(){
 rig.position.set(car.x,opt.car?1.5:1.25,car.z);rig.rotation.y=-car.a
 camera.position.set(0,chase?2:.003*sin(clock*19)*min(1,abs(car.v)/18),chase?6:0)
 camera.rotation.set(chase?-.29:-.102+(keys.KeyS&&car.v?.014:0),look,0,'YXZ')
 cab.visible=!chase;outside.visible=chase;outside.position.set(car.x,0,car.z);outside.rotation.y=-car.a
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
 sun.position.set(car.x+95*cos(a),max(5,104*sin(a)),car.z-42);sun.target.position.set(car.x,0,car.z)
 sun.intensity=f*(over?.38:2.16);sun.color.set(f<.55?0xffb66e:0xfff5e1);sky.intensity=.26+f*(over?1.28:1.88)
 scene.fog.color.set(over?0xafb9bd:f<.65?0xffc798:0xdcebf1).multiplyScalar(.03+.97*max(f,f>0?.5:0));dome.position.copy(rig.position);dome.material.uniforms.top.value.set(over?0x778491:0x4785bd).multiplyScalar(.035+.96*f)
 scene.fog.near=opt.weather===4?4:30;scene.fog.far=opt.weather===4?85:cfg.range[opt.quality]*(1-rain*.52)
 streetGlow.forEach((o,i)=>{
 let z=120*Math.round((car.z+41)/120)-41+i*29
 o.position.set(car.x<0?-9.9:9.9,7.7,z)
 o.intensity=abs(car.x)<30&&z<120&&z>-120?(1-f)*105:0})
 for(let m of shops.concat(light)){m.emissive.setScalar((1-f)*.62);m.emissiveMap=m.map}
 g.clearRect(0,0,w,h)
 let angle=wiper?.04+1.08*(1-cos(clock*5)):0
 blades.forEach(b=>b.rotation.z=angle)
 if(chase||abs(look)>.48)return
 for(let i=0;i<rain*dt*420&&rain&&dt;i++)if(drops.length<850)drops.push({x:Math.random()*w,y:Math.random()*h*.62,r:1+Math.random()*3})
 for(let i=drops.length-1;i>=0;i--){
 let d=drops[i];d.y+=dt*d.r*3
 if(d.y>h*.616||!rain||wiper&&blades.some(b=>{let x=(d.x-w/2)/h*1.44-b.position.x,y=(.64-d.y/h)*1.44;return hypot(x,y)<.69&&abs(Math.atan2(y,x)-angle)<.19})){drops.splice(i,1);continue}
 g.beginPath();g.ellipse(d.x,d.y,d.r,d.r*1.34,0,0,pi*2);g.fillStyle='#c4dbee47';g.fill();g.strokeStyle='#ffffff88';g.stroke()}
}
