const fields={mode:['駕駛模式','自由駕駛','都會通勤','療癒兜風','駕訓・倒車入庫','駕訓・路邊停車'],start:['出發地點','青禾市中心','南城住宅區','稻香農路','東側練習場','中橫公路・峽谷'],car:['車輛','四門轎車','休旅車'],weather:['天候','晴天','陰天','小雨','大雨','霧天'],time:['時間','清晨','上午','正午','黃昏','夜晚','自動循環'],density:['車流','無車','低密度','一般','繁忙'],quality:['畫質','低','中','高']}
let saved
try{saved=JSON.parse(localStorage.getItem('qinghe1'))}catch{}
const opt=Object.assign({mode:0,start:0,car:0,weather:0,time:1,density:2,quality:1,engine:35,ambient:30,song:45},saved?.opt)
let active=false,started=false,frame=0,zoom=1,drag=null,last=performance.now(),acc=0,ac,motor,volume,noise
for(let [k,[label,...list]] of Object.entries(fields)){
 let box=document.createElement('label');box.innerText=label;let s=document.createElement('select');s.id='f'+k;list.forEach(v=>s.add(new Option(v)));s.selectedIndex=opt[k];box.append(s);options.append(box)
 s.onchange=()=>{opt[k]=s.selectedIndex;if(k==='mode'){fstart.selectedIndex=opt.start=[0,1,2,3,3][opt.mode];fdensity.selectedIndex=opt.density=opt.mode>=3?0:opt.mode===2?1:2}
 fstart.disabled=opt.mode>=3;if(!started){spawn();intro.innerText=opt.start===4?'中橫公路・峽谷 → 青岩隧道 → 望溪停車灣 → 雲海觀景台':'沿著青禾大道往北，穿過小鎮，去稻田兜風。'}else save();TrafficAI(0);resize();render(0)}}
let songLevel
for(let [k,v] of Object.entries({engine:'引擎',ambient:'環境',song:'音樂'})){
 let l=document.createElement('label');l.innerText=v;let r=document.createElement('input');r.type='range';if(k==='song')songLevel=r;r.value=opt[k];r.oninput=()=>{opt[k]=+r.value;radio.volume=opt.song/100};l.append(r);volumes.append(l)}
radio.volume=opt.song/100
function AudioManager(){
 if(ac){ac.resume();return}
 ac=new AudioContext();motor=ac.createOscillator();motor.type='triangle';volume=ac.createGain();motor.connect(volume).connect(ac.destination);motor.start()
 let b=ac.createBuffer(1,ac.sampleRate*2,ac.sampleRate),d=b.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1
 let src=ac.createBufferSource(),filter=ac.createBiquadFilter();src.buffer=b;src.loop=true;noise=ac.createGain();filter.frequency.value=1250;src.connect(filter).connect(noise).connect(ac.destination);src.start();sound()}
function tone(f,d){if(!ac)return;let o=ac.createOscillator(),g=ac.createGain();o.frequency.value=f;g.gain.value=.001+opt.ambient*.0017;g.gain.exponentialRampToValueAtTime(.0001,ac.currentTime+d);o.connect(g).connect(ac.destination);o.start();o.stop(ac.currentTime+d)}
function sound(){motor.frequency.value=rpm/24;volume.gain.value=opt.engine*(keys.KeyW?.002:.0012);noise.gain.value=opt.ambient*(.00016+rain*.002+abs(car.v)*.000065+(keys.KeyS?.0004:0))}
function spawn(){let [x,z,a]=[[5.25,82,0],[-1.9,-414,pi],[1.8,-491,.13],[146,-310,pi/2],passStart()][opt.mode>=3?3:opt.start];Object.assign(car,{trip:0,load:0,x,z,a,v:0,steer:0,gear:'D'});dest=opt.mode===1?nodes.find(n=>n.x===120&&n.z===0):null;clock=0;turn=0;lights=z<gateZ?1:0;wiper=opt.weather===2||opt.weather===3;warnUntil=0;NavigationSystem()}
function save(){if(!started)return;try{localStorage.setItem('qinghe1',JSON.stringify({car,opt,clock,dest:dest?.id,lights,wiper}))}catch{warn('瀏覽器未允許儲存')}}
exportCfg.onclick=()=>{
 let a=document.createElement('a'),url=URL.createObjectURL(new Blob([JSON.stringify(vehicleProfile(cfg),null,2)],{type:'application/json'}))
 a.href=url;a.download='qinghe.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)}
importCfg.onchange=async()=>{try{
 const data=vehicleProfile(JSON.parse(await importCfg.files[0].text()))
 localStorage.setItem('qingheProfile',JSON.stringify(data));location.reload()
 }catch{intro.innerText='設定格式或範圍錯誤，請參考匯出的 JSON。'}}
function play(){active=started=true;panel.hidden=atlas.hidden=true;hud.hidden=false;last=performance.now();AudioManager();document.activeElement.blur();save()}
function pause(map=false){active=false;ac?.suspend();save();for(let k in keys)keys[k]=false;hud.hidden=true;atlas.hidden=!map;panel.hidden=map;go.textContent='繼續駕駛　 →';resume.hidden=true;restart.hidden=false;intro.innerText='已暫停　｜　可即時更改環境設定';for(let s of [fmode,fstart,fcar])s.parentElement.hidden=true;if(map)mapView()}
go.onclick=()=>{if(!started)spawn();play()}
resume.hidden=!saved
resume.onclick=()=>{Object.assign(opt,saved.opt);for(let k in fields)document.getElementById('f'+k).selectedIndex=opt[k];Object.assign(car,saved.car,{v:0});clock=saved.clock;dest=nodes[saved.dest];if(car.z>128||car.z>=-120&&abs(car.x)>248)returnCity();lights=saved.lights;wiper=saved.wiper;resize();play()}
restart.onclick=()=>{location.reload()}
settings.onclick=()=>pause();back.onclick=play
full.onclick=()=>{(document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()).catch(()=>warn('無法全螢幕'))}
function mapView(){let x=zoom===1?80:car.x,z=zoom===1?-1780:car.z;drawMap(chart.getContext('2d'),620,.151*zoom,x,z);return {x,z}}
plus.onclick=()=>{zoom=min(32,zoom*2);mapView()};minus.onclick=()=>{zoom=max(1,zoom/2);mapView()}
chart.onclick=e=>{let {x,z}=mapView();x+=(e.offsetX/chart.clientWidth-.5)*620/(.151*zoom);z+=(e.offsetY/chart.clientHeight-.5)*620/(.151*zoom);let d=n=>hypot(n.x-x,n.z-z);dest=nodes.slice().sort((a,b)=>d(a)-d(b))[0];NavigationSystem();mapView()}
clearRoute.onclick=()=>{dest=null;NavigationSystem();mapView()}
onkeydown=e=>{
 let k=({ArrowUp:'KeyW',ArrowDown:'KeyS',ArrowLeft:'KeyA',ArrowRight:'KeyD'})[e.code]||e.code
 if(!active){if(started&&!e.repeat&&(k==='Escape'||k==='KeyM'&&!atlas.hidden))play();return}
 e.preventDefault();keys[k]=true;if(e.repeat)return
 switch(k){
 case 'Escape':pause();break
 case 'KeyM':pause(true);break
 case 'KeyU':openStereo();break
 case 'KeyJ':toggleSong();break
 case 'KeyR':case 'KeyP':{if(abs(car.v)>.15){warn('請先停穩');break}let gear=k.slice(-1);car.v=0;car.gear=car.gear===gear?'D':gear;warn(car.gear==='R'?'R 倒車 · 鬆煞車後退，S 煞停':car.gear==='P'?'P 停車':'D 前進');break}
 case 'KeyQ':case 'KeyE':{let s=k==='KeyQ'?-1:1;turn=turn===s?0:s;tone(840,.09);break}
 case 'KeyH':tone(345,.53);tone(436,.53);break
 case 'KeyV':wiper=!wiper;break
 case 'KeyL':lights=lights?0:1;break
 case 'KeyK':lights=lights===2?1:2;break
 case 'KeyC':chase=!chase;break
 case 'KeyF':full.click();break
 case 'KeyN':enterPass();save();break
 case 'KeyB':returnCity();save();break
 case 'KeyI':hud.hidden=!hud.hidden;break}}
onkeyup=e=>keys[({ArrowUp:'KeyW',ArrowDown:'KeyS',ArrowLeft:'KeyA',ArrowRight:'KeyD'})[e.code]||e.code]=false
onpointerdown=e=>{if(active&&!e.target.closest?.("button")){let pt=consolePoint(e);if(pt){consoleTap(pt);return}drag=e.clientX}}
onpointermove=e=>{if(active&&drag===null)document.body.style.cursor=consolePoint(e)?'pointer':'';if(active&&drag!==null)look=clamp((drag-e.clientX)*.004,-1.6,1.6)}
onpointerup=()=>drag=null
onblur=()=>{drag=null;if(active)pause()};onpagehide=save
function resize(){camera.aspect=innerWidth/innerHeight;
 const fit=clamp((camera.aspect*.385-.22)/.38,.45,1)
 for(let [obj,w,h] of [[consoleFrame,.393,.202],[consoleScreen,.37,.174]]){
 obj.position.x=.222+.193*fit;obj.scale.set(w*fit,h*fit, obj.scale.z)}
 camera.updateProjectionMatrix();renderer.setPixelRatio(min(devicePixelRatio,cfg.resolution[opt.quality]));renderer.setSize(innerWidth,innerHeight,false);glass.width=innerWidth;glass.height=innerHeight;renderer.shadowMap.enabled=opt.quality>0;renderer.shadowMap.autoUpdate=false}
onresize=()=>{resize();render(0)}
function render(dt){
 const s=gateZ-car.z
 if(s>0&&((s>310&&s<355)||(s>1486&&s<1530))&&!lights)warn('前方隧道 · L 開啟車燈')

 CameraController();WeatherSystem(dt);TrafficLightController()
 if(frame%5===0||!dt)NavigationSystem()
 if(opt.mode>=3&&!dest){
 const reverse=opt.mode===3,X=reverse?165.5:194,Z=reverse?-321:-295.8
 const dx=car.x-X,dz=car.z-Z,d=hypot(dx,dz)
 let ok=(reverse?abs(dx)<.52&&abs(dz)<.8&&cos(car.a)<-.99:abs(dx)<.8&&abs(dz)<.42&&abs(sin(car.a))>.99)
 hint=ok?(car.gear==='P'?'停車完成':'停穩後按 P'):(reverse?'北側黃格・車頭朝南 ':'東側黃格・車身朝東西 ')+Math.round(d)+' m'
 }
 CockpitController()
 guide.textContent=(car.z<gateZ?'台 8　'+passSection(gateZ-car.z).km.toFixed(1)+' km　':'')+(clock<warnUntil?warning:car.gear==='R'?'倒車中 · S 煞停 · 停穩按 R 回 D':hint)+'   ·   '+car.gear+'  '+Math.round(abs(car.v)*3.6)+' km/h'
 for(let q of chunks){let d=hypot(q.x-car.x,q.z-car.z);q.root.visible=d<scene.fog.far+130;q.detail.visible=d<155}
 for(let s of signals)for(let o of s.bulbs)o.visible=hypot(s.x-car.x,s.z-car.z)<170
 if(!chase){cab.visible=false;dome.visible=false;scene.background.copy(scene.fog.color)
 mirrors.forEach(({cam,rt},i)=>{if(!dt||frame%(opt.quality===0?12:6)===i){renderer.setRenderTarget(rt);renderer.render(scene,cam)}});renderer.setRenderTarget(null);cab.visible=dome.visible=true}
 renderer.shadowMap.needsUpdate=!dt||frame%4===0;renderer.render(scene,camera);frame++
}
let fpsTime=0,frames=0,fps=0
function GameEngine(now){
 requestAnimationFrame(GameEngine);if(!active)return
 let dt=min(.12,(now-last)/1000);last=now;acc+=dt
 if(drag===null)look*=Math.exp(-dt*9)
 let old=clock
 while(acc>=1/60){clock+=1/60;PedestrianAI();TrafficAI(1/60);VehiclePhysics(1/60);acc-=1/60}
 if(Math.floor(clock)!==Math.floor(old)){if(turn)tone(790,.09);if(wiper)tone(104,.18);if(Math.floor(clock)%5===0){save();if(car.z<-480)tone(1900,.16)}}
 sound();render(dt)
 frames++;if(now-fpsTime>=1000){fps=Math.round(frames*1000/(now-fpsTime));frames=0;fpsTime=now}
 if(keys.Tab)guide.textContent+='　'+fps+' FPS'}
spawn();resize();PedestrianAI();TrafficAI(0);render(0);requestAnimationFrame(GameEngine)
