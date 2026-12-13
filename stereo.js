// The dashboard texture and the enlarged player share one local audio element.
const playlist=[]
let current=-1,objectURL='',audioError='',pickReturn=false
function stereoStatus(){
 return audioError||playlist[current]?.name.replace(/\.[^.]+$/,'')||'匯入本機音樂'
}
function refreshStereo(){
 songLabel.textContent=stereoStatus()
 songList.selectedIndex=current
 prevSong.disabled=nextSong.disabled=playlist.length<2
}
function startAudio(){
 const source=objectURL
 audioError=''
 radio.play().catch(err=>{
 if(source!==objectURL||err.name==='AbortError')return
 audioError=err.name==='NotAllowedError'?'請按播放':'格式無法播放'
 refreshStereo()})
}
function selectSong(i){
 if(!playlist.length)return
 current=(i+playlist.length)%playlist.length
 if(objectURL)URL.revokeObjectURL(objectURL)
 objectURL=URL.createObjectURL(playlist[current])
 radio.src=objectURL
 startAudio();refreshStereo()
}
function toggleSong(){
 if(!playlist.length){importSongs();return}
 if(radio.paused)startAudio();else radio.pause()
}
function importSongs(){
 pickReturn=active
 if(active)pause()
 music.click()
}
function finishPick(){
 if(pickReturn&&!active)play()
 pickReturn=false
}
music.oncancel=finishPick
music.onchange=()=>{
 let first=playlist.length
 for(let file of Array.from(music.files)){
 playlist.push(file);songList.add(new Option(file.name))}
 music.value=''
 if(playlist.length>first)selectSong(first)
 finishPick()
}
songList.onchange=()=>selectSong(songList.selectedIndex)
radio.onended=()=>selectSong(current+1)
radio.onerror=()=>{if(objectURL){audioError='無法解碼，請換曲';refreshStereo()}}
radio.onvolumechange=()=>{opt.song=Math.round(radio.volume*100);if(typeof songLevel!=='undefined')songLevel.value=opt.song}
prevSong.onclick=()=>selectSong(current-1)
nextSong.onclick=()=>selectSong(current+1)
function openStereo(){
 pause();stereo.open=true;refreshStereo();stereo.scrollIntoView({block:'center'})
}
function displayTime(v){
 if(!Number.isFinite(v))return '0:00'
 return Math.floor(v/60)+':'+String(Math.floor(v%60)).padStart(2,'0')
}
function paintConsole(){
 const g=gps.image.getContext('2d')
 g.fillStyle='#0b1923';g.fillRect(0,0,680,320)
 g.save();g.beginPath();g.rect(0,0,320,320);g.clip()
 drawMap(g,320,1.38,car.x,car.z);g.restore()
 function label(t,x,y,size,color='#effafa',width=318){
 g.fillStyle=color;g.font='600 '+size+'px system-ui';g.fillText(t,x,y,width)}
 g.fillStyle='#0c202dec';g.fillRect(0,0,320,57)
 label(clock<warnUntil?warning:hint,15,39,30,'white',290)
 g.fillStyle='#142e39';g.fillRect(0,268,320,52)
 label('GPS　設定目的地  ↗',17,304,26,'#83eace')
 label('♫  音樂',342,40,29,'#8ce8cc')
 label(current<0?'本機':(current+1)+' / '+playlist.length,563,39,23,'#a9bfc7',100)
 const name=stereoStatus()
 label(name.length>17?name.slice(0,16)+'…':name,342,91,32)
 g.fillStyle='#39525f';g.fillRect(342,115,316,9)
 g.fillStyle='#8ce8cc';g.fillRect(342,115,316*clamp((radio.currentTime/radio.duration)||0,0,1),9)
 label(displayTime(radio.currentTime),342,153,22)
 label(displayTime(radio.duration),590,153,22)
 for(let i=0;i<3;i++){
 let x=390+i*110
 g.fillStyle=i===1?'#90ebcd':'#263d48';g.beginPath();g.arc(x,210,42,0,pi*2);g.fill()
 g.fillStyle=i===1?'#0b1923':'white'
 if(i===1&&!radio.paused&&current>=0){g.fillRect(x-13,195,9,30);g.fillRect(x+4,195,9,30)}
 else{let d=i===0?-1:1;g.beginPath();g.moveTo(x-10*d,194);g.lineTo(x+14*d,210);g.lineTo(x-10*d,226);g.fill();if(i!==1)g.fillRect(x+13*d-2,195,4,30)}
 }
 g.fillStyle='#24404a';g.fillRect(326,268,173,52);g.fillRect(503,268,177,52)
 label('＋ 匯入',353,304,27);label('歌單  U',540,304,27)
 gps.needsUpdate=true
}
const consoleRay=new T.Raycaster()
function consolePoint(e){
 if(chase)return null
 consoleRay.setFromCamera({x:2*e.clientX/innerWidth-1,y:1-2*e.clientY/innerHeight},camera)
 const hit=consoleRay.intersectObject(consoleScreen,false)[0]
 return hit?{x:hit.uv.x*680,y:(1-hit.uv.y)*320}:null
}
function consoleTap({x,y}){
 if(x<320){pause(true);return}
 if(y>=260){if(x<501)importSongs();else openStereo();return}
 if(y<100){openStereo();return}
 if(y<164){if(Number.isFinite(radio.duration))radio.currentTime=radio.duration*clamp((x-342)/316,0,1);return}
 if(current<0||x>=445&&x<555)toggleSong()
 else selectSong(current+(x<445?-1:1))
}
refreshStereo()
