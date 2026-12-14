// Instrument artwork is drawn locally. Cache the dial faces, animate only the readings.
function instrumentPanel(canvas){
 const ctx=canvas.getContext('2d'),face=document.createElement('canvas')
 face.width=1200;face.height=500
 let g=face.getContext('2d')
 const ice='#c1faff',snow='#f1f8ff',mint='#95ffc8',blue='#20d7ff',start=5*pi/6,sweep=4*pi/3
 function glow(c,blur){g.shadowColor=c;g.shadowBlur=blur}
 function text(s,x,y,size,color=snow,weight=600){
  g.fillStyle=color;g.textAlign='center';g.textBaseline='middle'
  g.font=weight+' '+size+'px "Arial",sans-serif';g.fillText(s,x,y)
 }
 function line(x,y,u,v,color,width=2){
  g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.strokeStyle=color;g.lineWidth=width;g.stroke()
 }
 function arc(r,a,b,c,w){
  g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.arc(0,0,r,a,b);g.stroke()
 }
 function box(x,y,w,h,r,c){
  g.fillStyle=c;g.beginPath();g.roundRect(x,y,w,h,r);g.fill()
 }
 function halo(x,y,r,c){
  const l=g.createRadialGradient(x,y,0,x,y,r)
  l.addColorStop(0,c);l.addColorStop(1,'rgba(0,20,38,0)')
  g.fillStyle=l;g.fillRect(x-r,y-r,r*2,r*2)
 }
 function centered(x,fn){
  g.save();g.translate(x,247);fn();g.restore()
 }
 function ring(right){
  const fill=g.createRadialGradient(0,-6,74,0,0,183)
  ;['#040b10','#0c2733','#07131d','#205269','#06171b'].forEach((c,i)=>fill.addColorStop([0,.27,.75,.96,1][i],c))
  g.fillStyle=fill;g.beginPath();g.arc(0,0,182,0,2*pi);g.fill()
  halo(95,110,114,'#41cbeb8c');halo(-93,112,108,'#16cefd61')
  arc(184,0,2*pi,'#627579',6);arc(182,0,2*pi,'#f8fff1',3)
  arc(176,0,2*pi,'#587883',1.5)
  arc(88,0,2*pi,'#3b535c',2);arc(88,.08*pi,.92*pi,'#c1dadb',2)
  arc(169,.35*pi,.65*pi,ice,5)
  for(let i=0;i<=4;i++){let a=pi*(.35+i*.075);line(163*cos(a),163*sin(a),175*cos(a),175*sin(a),'#00151b',3)}
  if(right){
   const spans=[[0,.24,'#5cc6ff'],[.245,.735,'#67e5b0'],[.74,1,'#e0edca']]
   for(let [a,b,c] of spans){glow(c,11);arc(151,start+a*sweep,start+b*sweep,c,10);glow(c,0);arc(156,start+a*sweep,start+b*sweep,snow,2)}
   for(let i=0;i<=12;i++){
    let a=start+sweep*i/12;line(159*cos(a),159*sin(a),179*cos(a),179*sin(a),snow,3)
   }
   text('ECO',0,-121,25,mint)
   for(let d of [-1,1]){g.save();g.translate(d*120,18);g.rotate(-d*1.36);text(d<0?'CHARGE':'POWER',0,0,21);g.restore()}
   text('RPM',0,132,20,ice)
  }else{
   for(let i=0;i<=52;i++){
    let a=start+sweep*i/52,r=i%4===0?156:i%2===0?164:171
    line(r*cos(a),r*sin(a),179*cos(a),179*sin(a),i%2?'#8bb0ba':snow,i%4?2:4)
    if(i%4===0){glow('#738bff',5);text(String(i*5),132*cos(a),132*sin(a),21);glow(blue,0)}
   }
   text('km/h',0,103,21);text('TRIP',0,133,19,ice)
  }
 }
 g.fillStyle='#020507';g.fillRect(0,0,1200,500)
 halo(414,344,145,'#059fcf6b');halo(786,344,145,'#059fcf6b')
 centered(225,()=>ring(false));centered(975,()=>ring(true))
 let roadGlow=g.createLinearGradient(0,224,0,417)
 roadGlow.addColorStop(0,'#020507');roadGlow.addColorStop(1,'#10222a')
 g.fillStyle=roadGlow;g.beginPath();g.moveTo(546,224);g.lineTo(654,224);g.lineTo(754,417);g.lineTo(446,417);g.fill()
 for(let y of [97,419]){
  let trim=g.createLinearGradient(379,0,821,0)
  trim.addColorStop(0,'#080e10');trim.addColorStop(.5,'#e8f8f3');trim.addColorStop(1,'#080e10')
  line(379,y,821,y,trim,3)
 }
 function needle(x,t){
  centered(x,()=>{
   let a=start+sweep*clamp(t,0,1)
   g.rotate(a);halo(0,0,62,'#5cdffd88')
   glow('#00cfff',18);line(-36,0,171,0,'#08cfff',11);arc(23,0,pi*2,blue,10)
   glow('#81faff',7);line(-36,0,171,0,'#ffffff',5);arc(23,0,pi*2,'#ffffff',5)
  })
 }
 function carIcon(){
  g.save();g.translate(600,343)
  halo(0,19,64,'#000000')
  for(let d of [-1,1]){box(d*36-7,4,14,41,4,'#010409');box(d*46-6,-16,12,8,3,ice)}
  const paint=g.createLinearGradient(0,-41,0,39)
  paint.addColorStop(0,'#ffffff');paint.addColorStop(.5,'#e5f0ed');paint.addColorStop(1,'#859197')
  box(-37,-41,74,71,18,paint);box(-43,-8,86,46,10,paint)
  box(-31,-24,62,23,8,'#101f27');box(-30,-21,60,4,2,'#36505e')
  line(-36,1,36,1,'#7b8b8f',1.5)
  line(-28,-27,28,-27,'#d0dada',2)
  box(-23,-35,46,3,1,keys.KeyS?'#ff3d27':'#b39998')
  box(-36,28,72,7,3,'#2a3338');box(-14,14,28,9,2,'#fafaf2')
  const lit=keys.KeyS||keys.Space||car.gear==='P'
  glow('#ff4333',lit?18:0)
  for(let d of [-1,1])box(29*d-10,6,20,10,3,lit?'#ff3828':'#9b2422')
  if(car.gear==='R')for(let d of [-1,1])box(29*d-8,17,16,6,2,'white')
  g.restore()
 }
 function lamps(){
  if(lights){
   g.save();g.translate(600,56);let c=lights===2?'#69bbff':mint;glow(c,7)
   arc(17,-pi/2,pi/2,c,4);line(0,-17,0,17,c,4)
   for(let i=-12;i<=12;i+=8)line(-29,i+(lights===2?0:6),-6,i,c,3)
   g.restore()
  }
  if(turn&&clock%1<.5){glow(mint,8);text(turn<0?'◀':'▶',600+turn*247,59,42,mint);glow(mint,0)}
  if(keys.Space||car.gear==='P')text('(!)',375,463,34,'#ff5244')
  if(wiper)text('WIPER',832,463,22,ice)
 }
 let previous=''
 return function draw(){
  let speed=Math.round(abs(car.v)*3.6),load=car.load||0
  const signature=[speed,Math.round(load*150),Math.round(car.steer*30),Math.round(rpm/10),car.gear,lights,wiper,turn&&clock%1<.5?turn:0,keys.Space,keys.KeyS,Math.floor(car.trip/100)].join('/')
  if(previous===signature)return false
  previous=signature;g=ctx;g.drawImage(face,0,0)
  needle(225,speed/260);needle(975,.24+(load<0?.24:.76)*load)
  text(car.gear,443,59,53,car.gear==='R'?'#ffbe61':snow)
  text(load<-.05?'CHG':load>.65?'PWR':'ECO',744,60,28,load>.65?'#fff1be':mint)
  text(speed,594,174,115);text('km/h',698,201,23,ice)
  let lane=g.createLinearGradient(0,231,0,418)
  lane.addColorStop(0,'#16262e');lane.addColorStop(1,'#f6fffc')
  for(let d of [-1,1]){
   g.beginPath();g.moveTo(600+d*98,416)
   g.quadraticCurveTo(600+d*46,296,600+d*18+car.steer*65,235)
   g.strokeStyle=lane;g.lineWidth=5;g.stroke()
  }
  carIcon();lamps()
  text((car.trip/1000).toFixed(1)+' km',225,465,31);text(Math.round(rpm/10)*10+' rpm',975,465,31)
  line(451,461,749,461,'#274156',8)
  line(451,461,451+298*clamp(speed/130,0,1),461,ice,7)
  for(let i=0;i<=6;i++)line(451+i*298/6,450,451+i*298/6,469,'#98acb9',2)
  return true
 }
}
