let p,c,ai,stage=0,wins=0,losses=0,mode='ready',paused=false,tick=0,freeze=0,effect=null,delay=0,queued='',audio,enabled=true
const keys=new Set(),pauseBtn=document.querySelector('#pause'),soundBtn=document.querySelector('#sound')
function reset(){
 p=fighter(320,1);c=fighter(680,-1);ai={move:0,wait:18}
 effect=null;freeze=delay=0;queued=''
}
reset()
function beep(hz){
 if(!enabled||!audio)return
 const o=audio.createOscillator(),v=audio.createGain()
 o.type='triangle';o.frequency.value=hz;o.connect(v);v.connect(audio.destination)
 v.gain.setValueAtTime(.22,audio.currentTime);v.gain.exponentialRampToValueAtTime(.001,audio.currentTime+.18)
 o.start();o.stop(audio.currentTime+.19)
}
function pauseGame(){
 paused=!paused;clearInputs();queued=''
 pauseBtn.textContent=paused?'▶ RESUME':'Ⅱ PAUSE'
}
pauseBtn.onclick=pauseGame
soundBtn.onclick=()=>{enabled=!enabled;soundBtn.textContent=enabled?'SOUND ON':'SOUND OFF'}
function press(k,touch=false){
 if(k==='p'||k==='escape'){pauseGame();return}
 if(paused||!['a','d','s','j','k','enter',' '].includes(k))return
 if(window.AudioContext){audio??=new AudioContext();audio.resume()}
 if(mode==='ready')mode='fight'
 if(mode==='end'&&!delay){
 if(wins===2||losses===2){
 if(wins===2)stage=(stage+1)%10
 wins=losses=0
 }
 reset();mode='fight';return
 }
 if(!touch)keys.add(k)
 if(k==='j'||k==='k')queued={attack:k==='j'?'strike':'kick',low:held('s')}
}
function key(e){return ({ArrowLeft:'a',ArrowRight:'d',ArrowDown:'s'})[e.key]||e.key.toLowerCase()}
window.onkeydown=e=>{
 if(['ArrowLeft','ArrowRight','ArrowDown',' ','Enter'].includes(e.key))e.preventDefault()
 if(!e.repeat)press(key(e))
}
window.onkeyup=e=>keys.delete(key(e))
const contacts=new Map()
function held(k){
 if(keys.has(k))return true
 for(const button of contacts.values())if(button?.dataset.key.includes(k))return true
 return false
}
function release(id){
 const button=contacts.get(id)
 contacts.delete(id)
 if(button&&![...contacts.values()].includes(button))button.classList.remove('down')
}
function clearInputs(){
 keys.clear()
 for(const id of contacts.keys())release(id)
}
window.onblur=()=>{clearInputs();if(mode==='fight'&&!paused)pauseGame()}
document.onvisibilitychange=()=>{if(document.hidden)window.onblur()}
for(const b of document.querySelectorAll('[data-key]')){
 b.oncontextmenu=e=>e.preventDefault()
 b.onpointerdown=e=>{
  e.preventDefault()
  if(paused)return
  b.setPointerCapture(e.pointerId)
  contacts.set(e.pointerId,b)
  b.classList.add('down')
  press(b.dataset.key[0],true)
 }
 b.onpointermove=e=>{
  if(!contacts.has(e.pointerId)||!b.closest('.pad'))return
  const target=document.elementFromPoint(e.clientX,e.clientY)?.closest('.pad button')
  if(target===contacts.get(e.pointerId))return
  if(!target&&document.elementFromPoint(e.clientX,e.clientY)?.closest('.pad'))return
  release(e.pointerId)
  contacts.set(e.pointerId,target)
  target?.classList.add('down')
 }
 b.onpointerup=b.onpointercancel=b.onlostpointercapture=e=>release(e.pointerId)
}
canvas.onclick=()=>press('enter')
function update(){
 if(paused)return
 if(effect && ++effect.age>=29)effect=null
 if(freeze){freeze--;return}
 tick++

 if(mode!=='fight'){if(delay)delay--;return}
 const oldP=p.x,oldC=c.x
 const decision=cpu(ai,p,c,stage)
 step(p,Number(held('d'))-Number(held('a')),queued.attack,queued.low??held('s'));queued=''
 step(c,...decision)
 const left=p.x,right=c.x
 const result=resolve(p,c)
 trackStep(p,oldP);trackStep(c,oldC)
 if(!result)return
 const attacker=p.used?p:c
 const dir=attacker.dir
 const x=result==='CLASH'?(left+right)/2:(dir===1?right:left)-dir*(result==='BLOCK'?31:17)
 effect={kind:result,x,low:attacker.low,y:attacker.low?(attacker.state==='kick'?388:355):284,age:0}
 freeze=result==='BLOCK'?4:8
 beep(result==='BLOCK'?340:result==='K.O.'?70:155)
 if(result==='K.O.'){
 if(c.state==='ko')wins++
 else losses++
 mode='end';delay=38
 }
}
function draw(){
 arena(stage)
 const ko=effect?.kind==='K.O.'
 if(ko&&effect.age<13)rect(0,84,1000,416,'rgba(10,12,32,'+(.55*(1-effect.age/13))+')')
 for(const f of (c.used?[c,p]:[p,c])){
  const color=f===p?mint:red
  const pose=ko&&effect.age<10&&f.state==='ko'?{...f,state:'stun'}:f
  drawFighter(pose,color,tick)
  if(mode==='fight'||(ko&&effect.age<8))motion(f,color)
 }
 if(effect)impact(effect.kind,effect.x,effect.y,effect.age,effect.low)
 rect(0,0,1000,84,ink)
 for(const side of [0,1]){
 const color=side?red:mint,x=side?970:30,dir=side?-1:1
 label(side?roster[stage].toUpperCase()+' / CPU':'1P / YOU',x,35,23,color,side?'right':'left')
 const f=side?c:p
 const height=f.low?'LOW':'HIGH'
 const status=attacks[f.state]?height+' ATTACK':['guard','block'].includes(f.state)?height+' GUARD':f.state==='crouch'?'CROUCH':''
 label(status,x+dir*210,34,14,cream)
 for(let i=0;i<3;i++)rect(x+dir*i*112-(side?108:0),49,108,13,i<(side?c:p).guard?color:'#353951')
 for(let i=0;i<2;i++)rect(x+dir*(296+i*23)-(side?14:0),20,14,14,i<(side?losses:wins)?cream:'#353951')
 }
 label('STAGE '+String(stage+1).padStart(2,'0')+' / 10',500,35,21)
 for(let i=0;i<10;i++)rect(418+i*17,51,13,8,i<=stage?cream:'#353951')
 label('ROUND '+(wins+losses+1),500,482,17)
 if(paused||mode==='ready'||(mode==='end'&&!delay)){
 const title=paused?'PAUSED':mode==='ready'?'READY?':wins===2?stage===9?'ARCADE CLEAR':'STAGE CLEAR':losses===2?'DEFEAT':c.state==='ko'?'ROUND WON':'ROUND LOST'
 const sub=paused?'PRESS P TO RESUME':mode==='ready'?'MOVE OR ATTACK TO START':('ENTER / TAP TO '+(losses===2?'RETRY':wins===2&&stage===9?'PLAY AGAIN':'CONTINUE'))
 rect(297,115,406,104,ink);rect(297,115,406,4,mint)
 label(title,500,169,38);label(sub,500,198,16,mint)
 }
}
let last=performance.now(),acc=0
function frame(now){
 acc+=Math.min(100,now-last);last=now
 while(acc>=1000/60){update();acc-=1000/60}
 draw();requestAnimationFrame(frame)
}
requestAnimationFrame(frame)


