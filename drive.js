const car={trip:0,load:0,x:5,z:82,a:0,v:0,steer:0,gear:'D'},keys={},traffic=[],people=[]
let clock=0,warning='',warnUntil=0,rain=0,turn=0,look=0,chase=false,lights=0,wiper=false,dest=null,route=[],hint='',rpm=800
function warn(s){warning=s;warnUntil=clock+2}
function blocked(x,z){
 if(abs(x)>7.5&&abs(x)<10.75&&abs(z)<120){
 let t=(z<0?-60:60)-z
 if(t>=-34&&t<=-25||t>=16&&t<=25)return '注意路旁機車'
 }
 for(let [X,Z,w,d] of solids)if(abs(x-X)<w+1&&abs(z-Z)<d+1)return '注意建築物'
 for(let p of people)if(hypot(p.position.x-x,p.position.z-z)<1.32)return '請禮讓行人'
 for(let p of traffic)if(p.o.visible&&hypot(p.o.position.x-x,p.o.position.z-z)<2.45)return '注意車距'
 if(abs(x)<1.36&&z>-106&&z<102&&abs(z-B*Math.round(z/B))>14)return '中央分隔島'
 if(z<gateZ-12)return passBarrier(x,z)
 if(abs(x)>272||z>128||z>=-120&&abs(x)>248)return '地圖邊界'
}
function returnCity(){
 Object.assign(car,{x:5.25,z:82,a:0,v:0,steer:0,gear:'D'})
 look=0;chase=false;turn=0;NavigationSystem();warn('已回到青禾大道')
}
function VehiclePhysics(dt){
 let p=car,m=cfg.mass[opt.car],road=nearest(p.x,p.z),on=road.d<=road.e.width/2,mu=(on?.93:.46)*(1-rain*.36),v=abs(p.v),pad=navigator.getGamepads?.()[0]
 let steer=(+!!keys.KeyD-!!keys.KeyA)||(pad?.axes[0]||0),gas=keys.KeyW?1:pad?.buttons[7]?.value||0,brake=keys.KeyS?1:pad?.buttons[6]?.value||0
 p.steer+=clamp(steer-p.steer,-dt*3,dt*3)
 let dir=p.gear==='R'?-1:p.gear==='D'?1:0,F=dir*gas*cfg.force[opt.car]/(1+(v/23)**2)
 // Automatic reverse creep, inhibited by either brake.
 if(dir<0){
  if(brake>.02||keys.Space)F=0
  else if(!gas)F=-m*clamp((1.15-v)*2+(on?.15:1.5),0,2.3)
  else F*=.68*clamp((5.5-v)/.9,0,1)
 }
 let drag=.44*v*v+m*(on?.15:1.5)+min(mu*m*9.81,cfg.brake*(keys.Space||!dir?1:brake))
 let u=p.v+dt*(F/m-9.81*gradeAt(p.z)*cos(p.a))
 u=Math.sign(u)*max(0,abs(u)-dt*drag/m)
 let a=p.a+dt*u*clamp(Math.tan(p.steer*.56/(1+v*v*.006))/cfg.base,-mu*9.81/(v*v+.01),mu*9.81/(v*v+.01))
 let x=p.x+sin(a)*u*dt,z=p.z-cos(a)*u*dt,hit=blocked(x+sin(a)*Math.sign(u),z-cos(a)*Math.sign(u))
 if(hit&&u){warn(hit);p.v=0}else Object.assign(p,{x,z,a,v:u})
 car.trip+=abs(p.v)*dt
 const demand=(keys.Space||brake>.02)&&v>.1?-max(+!!keys.Space,brake):dir&&gas?gas*(.45+.55*min(1,v/14)):0
 car.load+=(demand-car.load)*(1-Math.exp(-dt*7))
 rpm=800+v*280/(1+Math.floor(v/10)*.63)+gas*640
}
function greenFor(ns){let t=clock%32;return ns?t<14:t>=16&&t<30}
function TrafficLightController(){for(let s of signals){let ok=greenFor(s.ns);let caution=(clock+(s.ns?0:16))%32;let wait=caution>=14&&caution<15.5;s.bulbs[0].material=ok||wait?off:red;s.bulbs[1].material=wait?amber:off;s.bulbs[2].material=ok?green:off}}
const tire=new T.CylinderGeometry(.34,.34,.21,12),tail=flat(0xc53a2a)
function auto(i){
 let o=group(scene),m=mat([0xf3f0e8,0x415063,0xe3ad29,0x723e39,0x929fa8][i%5]),h=i%4===1?1.1:.78
 if(i%7===3){
 mesh(o,m,0,.54,0,.58,.53,1.62)
 mesh(o,black,0,.86,.18,.48,.14,.86)
 for(let j of [-1,1])mesh(o,black,0,.31,j*.66,.86,.65,.86,tire).rotation.z=pi/2
 mesh(o,scooterBody[i%5],0,1.22,.06,.51,.69,.34,ball);mesh(o,i%2?white:black,0,1.71,.02,.226,.23,.235,ball)
 mesh(o,black,0,1.69,-.16,.202,.095,.115,ball)
 mesh(o,white,0,.47,.83,.31,.15,.035)
 for(let k of [-1,1]){
 mesh(o,black,k*.21,.76,0,.135,.65,.22)
 mesh(o,scooterBody[i%5],k*.26,1.28,-.19,.125,.15,.55).rotation.x=-.38
 mesh(o,steel,k*.31,1.23,-.51,.025,.35,.025)
 mesh(o,black,k*.31,1.39,-.51,.085,.055,.04,ball)}
 mesh(o,tail,0,.7,.82,.28,.13,.04);return o}
 if(i%11===6){
 mesh(o,m,0,1.26,0,2.28,2.04,5.6);mesh(o,black,0,1.76,0,2.31,.85,5.65)
 for(let j=-2;j<=2;j++)mesh(o,m,0,1.76,j,2.32,.88,.075)
 for(let k of [-1,1])for(let j of [-1,1])mesh(o,black,k*1.08,.35,j*1.78,1,1,1,tire).rotation.z=pi/2
 mesh(o,tail,0,.68,2.81,1.96,.11,.05);return o}
 mesh(o,m,0,.62,0,1.85,.67,4.25);mesh(o,black,0,1.02,.12,1.66,h,2.52);mesh(o,m,0,1.04+h/2,.12,1.71,.09,2.53)
 if(i%5===2&&i>=0)mesh(o,light,0,1.54,.12,.56,.17,.24)
 for(let k of [-1,1]){mesh(o,tail,k*.62,.76,2.13,.5,.17,.05);mesh(o,light,k*.62,.76,-2.13,.5,.17,.05);mesh(o,m,k*.83,1.14,.2,.06,h*.8,.1)
 for(let j of [-1,1])mesh(o,black,k*.88,.34,j*1.36,1,1,1,tire).rotation.z=pi/2}
 return o}
const outside=auto(1)
function lanePoint(a,b,w,t){
 const angle=Math.atan2(b.x-a.x,a.z-b.z),lane=w>10?5.35:1.79
 return new V(a.x+sin(angle)*t+cos(angle)*lane,0,a.z-cos(angle)*t+sin(angle)*lane)}
function pose(p){
 let {a,b,t,o}=p
 if(!p.next){
 let choices=b.links.filter(e=>e.a!==a&&e.b!==a),e=choices[Math.floor(rand()*choices.length)]||b.links[0]
 p.next={a:b,b:e.a===b?e.b:e.a,w:e.width,l:e.l}}
 let n=p.next,r=11
 if(t<p.l-r){o.position.copy(lanePoint(a,b,p.w,t));o.rotation.y=-Math.atan2(b.x-a.x,a.z-b.z);return}
 let u=clamp((t-p.l+r)/(2*r),0,1)
 let A=lanePoint(a,b,p.w,p.l-r),D=lanePoint(n.a,n.b,n.w,r)
 let C=lanePoint(a,b,p.w,p.l),F=lanePoint(n.a,n.b,n.w,0)
 let left=A.lerp(C,u),right=F.lerp(D,u)
 let center=C.lerp(F,u)
 left.lerp(center,u);right.lerp(center,u)
 o.rotation.y=-Math.atan2(right.x-left.x,left.z-right.z)
 o.position.copy(left.lerp(right,u))}
// Seed a small group on the shopping street at departure.
const highStreet=edges.find(e=>e.a.x===0&&e.b.x===0&&e.a.z===120&&e.b.z===0)
const arrivals=new Map([[3,36],[10,67],[17,61],[2,88]])
for(let i=0;i<44;i++){
 let e=i===7?pass[24].links[1]:i===14?pass[63].links[1]:arrivals.has(i)?highStreet:edges[(i*17)%baseEdgeCount],p={a:i%2?e.b:e.a,b:i%2?e.a:e.b,t:arrivals.get(i)??e.l*.39,l:e.l,w:e.width,o:auto(i),v:0};pose(p);traffic.push(p)}
function TrafficAI(dt){
 for(let [i,p] of traffic.entries()){
 let o=p.o;o.visible=i<cfg.traffic[opt.density];if(!o.visible)continue
 let {x,z}=o.position,a=-o.rotation.y,left=p.l-p.t,goal=8+i%6
 function check(X,Z){let dx=X-x,dz=Z-z,d=dx*sin(a)-dz*cos(a)
 if(d>0&&d<20&&abs(dx*cos(a)+dz*sin(a))<2)goal=min(goal,max(0,(d-5)*.85))}
 check(car.x,car.z)
 for(let q of traffic)if(q!==p&&q.o.visible)check(q.o.position.x,q.o.position.z)
 for(let q of people)check(q.position.x,q.position.z)
 if(p.b!==passGate&&p.b.links.length>=3&&left>12&&left<38&&(!greenFor(abs(cos(a))>.7)||!greenForFuture(abs(cos(a))>.7,2)))goal=min(goal,max(0,(left-16)*.85))
 p.v+=clamp(goal-p.v,-dt*7,dt*2);p.t+=dt*p.v
 if(left<29&&left>11&&p.b.links.length>2){
 for(let q of traffic)if(q!==p&&q.o.visible&&q.b===p.b&&q.l-q.t<=11&&q.l-q.t> -11){p.t=min(p.t,p.l-11.01);break}}
 if(p.t>=p.l+11){p.t-=p.l;Object.assign(p,p.next);p.next=null}
 pose(p);o.position.y=heightAt(o.position.z);o.rotation.order="YXZ";o.rotation.x=Math.atan(gradeAt(o.position.z)*cos(o.rotation.y))}}
function greenForFuture(ns,d){let t=(clock+d)%32;return ns?t<14:t>=16&&t<30}
for(let i=0;i<22;i++){
 let p=group(scene),shirt=mat([0x974e37,0xe2d7b2,0x394762,0x477d72][i%4]);mesh(p,shirt,0,1.08,0,.46,.7,.28);mesh(p,wood,0,1.61,0,.17,.21,.18,ball)
 for(let k of [-1,1])mesh(p,black,k*.12,.42,0,.16,.74,.19);people.push(p)}
function PedestrianAI(){people.forEach((p,i)=>{let t=clock+i*4
 if(i<3){
 let phase=clock%32,dir=Math.floor(clock/32)%2?-1:1
 p.position.set(dir*11.8*(2*clamp((phase-16)/14,0,1)-1),.02,11.5-i*120)
 p.rotation.y=dir*pi/2;if(phase<16||phase>30){p.children[2].rotation.x=p.children[3].rotation.x=0;return}
 }else{
 let j=i-3
 p.position.set((j%2?1:-1)*(j%3===2?9:12),.14,-120*(j%3)+60+((Math.floor(j/6)-1.5)*19)+8*sin(t*.16))
 p.rotation.y=cos(t*.16)>0?0:pi}
 p.children[2].rotation.x=.46*sin(t*7);p.children[3].rotation.x=-.46*sin(t*7)})}
function NavigationSystem(){
 let {e,t}=nearest(car.x,car.z),start=t<.5?e.a:e.b
 if(!dest){hint=car.z<gateZ?'中橫 · '+passName(gateZ-car.z):'自由駕駛';route=[];return}
 let dist=nodes.map(()=>Infinity),prev=[],q=nodes.slice();dist[dest.id]=0
 while(q.length){q.sort((a,b)=>dist[b.id]-dist[a.id]);let n=q.pop()
 for(let edge of n.links){let v=edge.a===n?edge.b:edge.a,d=dist[n.id]+edge.l;if(d<dist[v.id]){dist[v.id]=d;prev[v.id]=n}}}
 start=t*e.l+dist[e.a.id]<(1-t)*e.l+dist[e.b.id]?e.a:e.b
 route=[start];while(prev[start.id])route.push(start=prev[start.id])
 let n=route[0],b=route[1],d=hypot(n.x-car.x,n.z-car.z),angle=b?Math.atan2(b.x-n.x,n.z-b.z)-car.a:0
 hint=Math.round(d)+' m　'+(!b?'目的地':cos(angle)>.78?'直行':sin(angle)>0?'右轉':'左轉')
 if(e.mountain&&b&&route.every(n=>n.km!==undefined))hint=Math.round(dist[route[0].id]+d)+' m　'+(cos(angle)<-.71?'迴轉':passName(gateZ-car.z))
 if(d<12&&!b){dest=null;warn('已抵達目的地')}}
function drawMap(g,w,scale,x,z){
 g.fillStyle='#142933';g.fillRect(0,0,w,w);g.save();g.translate(w/2,w/2);g.scale(scale,scale);g.translate(-x,-z);g.lineCap='round'
 function line(a,b,c,width){g.strokeStyle=c;g.lineWidth=width/scale;g.beginPath();g.moveTo(a.x,a.z);g.lineTo(b.x,b.z);g.stroke()}
 for(let e of edges)line(e.a,e.b,e.mountain?'#6ccdb0':'#698087',4)
 route.forEach((n,i)=>line(route[i-1]||car,n,'#55f6ce',6))
 for(let n of nodes){g.fillStyle=n===dest?'#ff9356':'#b4c9c6';g.beginPath();g.arc(n.x,n.z,(n===dest?10:3)/scale,0,2*pi);g.fill()}
 if(w>400)for(let [n,name] of [[passGate,'中橫入口'],[pass[44],'望溪停車灣'],[summit,'雲海觀景台'],[nodes[7],'青禾市']]){
  g.save();g.translate(n.x,n.z);g.scale(1/scale,1/scale);g.fillStyle='#ffdb91';g.font='bold 17px system-ui';g.fillText(name,14,5);g.restore()}
 g.translate(car.x,car.z);g.rotate(car.a);g.scale(1/scale,1/scale);g.fillStyle='#ffe7a0';g.beginPath();g.moveTo(0,-15);g.lineTo(10,11);g.lineTo(0,6);g.lineTo(-10,11);g.fill();g.restore()}
