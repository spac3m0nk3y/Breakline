let p,c,ai,stage=0,wins=0,losses=0,mode='ready',paused=false,tick=0,freeze=0,effect=null,delay=0,queued='',audio,enabled=true
const keys=new Set(),pauseBtn=document.querySelector('#pause'),soundBtn=document.querySelector('#sound')
function newRun(){
 return {frames:0,strike:{attempts:0,hits:0},kick:{attempts:0,hits:0},
  parryAttempts:0,parries:0,perfect:0,blocks:0,breaks:0,won:0,lost:0,retries:0}
}
let run=newRun()
function accuracy(move){
 return move.attempts?Math.round(100*move.hits/move.attempts)+'% ('+move.hits+'/'+move.attempts+')':'N/A (0/0)'
}
function fightTime(frames){
 const seconds=Math.floor(frames/60)
 return Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0')
}
const advanceTapMs=150
let advanceStart=null,jump=null
function finishAdvance(){
 if(held('d'))return
 if(advanceStart!==null&&performance.now()-advanceStart<=advanceTapMs&&!queued&&mode==='fight'&&!paused){
  queued={attack:'parry',low:held('s')}
 }
 advanceStart=null
}
function reset(){
 jump=null
 advanceStart=null
 p=fighter(320,1);c=fighter(680,-1);ai={move:0,wait:18}
 effect=null;freeze=delay=0;queued=''
}
reset()
// Body pitch, decay in seconds, weight, crack, metallic resonance.
const impacts={
 'HIT':          [76,.29,.85,.68,0],
 'K.O.':         [49,.64,1.2,.92,0],
 'BLOCK':        [115,.17,.53,.39,360],
 'CLASH':        [93,.26,.72,.71,640],
 'GUARD BREAK':  [62,.43,.95,.96,470],
 'PARRY':        [100,.24,.65,.55,1080],
 'PERFECT PARRY':[72,.46,.94,.72,1560]
}
const impactBuffers=new Map()
let soundBus
function renderImpact(kind){
 const [pitch,decay,weight,crack,ring]=impacts[kind]
 const rate=audio.sampleRate
 const buffer=audio.createBuffer(1,Math.ceil(rate*(decay+.1)),rate)
 const samples=buffer.getChannelData(0)
 let phase=0,rumble=0,mid=0
 const tau=2*Math.PI
 const lowPass=1-Math.exp(-tau*330/rate),midPass=1-Math.exp(-tau*3400/rate)
 for(let i=0;i<samples.length;i++){
  const t=i/rate,noise=Math.random()*2-1
  rumble+=lowPass*(noise-rumble)
  mid+=midPass*(noise-mid)
  // Falling pitch gives the hit mass. Harmonics carry it on phone speakers.
  phase+=tau*(pitch+195*Math.exp(-t/.018))/rate
  const body=weight*Math.exp(-5*t/decay)*(.72*Math.sin(phase)+.28*Math.sin(2*phase)+.16*Math.sin(3*phase)+rumble)
  const snap=crack*((noise-mid)*Math.exp(-t/.009)+1.6*mid*Math.exp(-t/.036))
  const angle=tau*ring*t
  const metal=ring?.22*(Math.sin(angle)+.48*Math.sin(1.53*angle))*Math.exp(-5*t/decay):0
  // A delayed second hit emphasizes the finish and the sound of guard splitting.
  const dt=t-.052
  let tail=0
  if(dt>0&&kind==='K.O.')tail=.48*Math.sin(tau*58*dt)*Math.exp(-10*dt)
  if(dt>0&&kind==='GUARD BREAK')tail=.68*noise*Math.exp(-34*dt)*(1-Math.cos(410*dt))
  samples[i]=.78*Math.tanh(1.35*(body+snap+metal+tail))*Math.min(1,t*1200,(samples.length-1-i)/(rate*.012))
 }
 return buffer
}
function playImpact(kind){
 if(!enabled||!audio)return
 if(!soundBus){
  soundBus=audio.createGain()
  soundBus.gain.value=.8
  soundBus.connect(audio.destination)
 }
 if(!impactBuffers.has(kind))impactBuffers.set(kind,renderImpact(kind))
 const source=audio.createBufferSource()
 source.buffer=impactBuffers.get(kind)
 source.playbackRate.value=.97+Math.random()*.06
 source.connect(soundBus)
 source.start()
}
const theme=window.Audio?new window.Audio('after-dark.wav'):null
let musicBlocked=false
function syncTitleMusic(){
 if(!theme)return
 const onTitle=mode==='ready'
 soundBtn.textContent=!enabled?'SOUND OFF':onTitle&&musicBlocked?'PLAY MUSIC':'SOUND ON'
 if(!onTitle||paused||!enabled||document.hidden){
  theme.pause()
  return
 }
 theme.loop=true
 theme.volume=.42
 theme.play().then(()=>{
  if(mode==='ready'&&enabled){
   musicBlocked=false
   soundBtn.textContent='SOUND ON'
  }
 }).catch(error=>{
  if(error.name!=='NotAllowedError'||mode!=='ready'||!enabled||paused)return
  musicBlocked=true
  soundBtn.textContent='PLAY MUSIC'
 })
}
syncTitleMusic()
function pauseGame(){
 paused=!paused;syncTitleMusic();clearInputs();queued=''
 pauseBtn.textContent=paused?'▶ RESUME':'Ⅱ PAUSE'
}
pauseBtn.onclick=pauseGame
soundBtn.onclick=()=>{
 if(mode==='ready'&&musicBlocked)musicBlocked=false
 else enabled=!enabled
 if(soundBus)soundBus.gain.value=enabled?.8:0
 soundBtn.textContent=enabled?'SOUND ON':'SOUND OFF'
 syncTitleMusic()
}
function press(k,touch=false){
 if(k==='p'||k==='escape'){pauseGame();return}
 if(paused||!['a','d','s','w','j','k','enter',' '].includes(k))return
 if(window.AudioContext){audio??=new AudioContext();audio.resume()}
 if(mode==='ready'){run=newRun();mode='fight';syncTitleMusic()}
 if(mode==='end'&&!delay){
 if(wins===2||losses===2){
 if(wins===2){
  stage=(stage+1)%roster.length
  if(stage===0)run=newRun()
 }else run.retries++
 wins=losses=0
 }
 reset();mode='fight';return
 }
 if(!touch)keys.add(k)
 if(k==='w'){jump=direction();advanceStart=null}
 if(k==='d'&&!held('w')&&!p.air)advanceStart??=performance.now()
 if(k==='j'||k==='k'){
  advanceStart=null
  queued={attack:k==='j'?'strike':'kick',low:held('s')}
 }
}
function key(e){return ({ArrowUp:'w',ArrowLeft:'a',ArrowRight:'d',ArrowDown:'s'})[e.key]||e.key.toLowerCase()}
window.onkeydown=e=>{
 if(['ArrowUp','ArrowLeft','ArrowRight','ArrowDown',' ','Enter'].includes(e.key))e.preventDefault()
 if(!e.repeat)press(key(e))
}
window.onkeyup=e=>{
 const k=key(e)
 if(keys.delete(k)&&k==='d')finishAdvance()
}
const contacts=new Map()
const stick=document.querySelector('#stick'),thumb=document.querySelector('#thumb')
let pointer=null,axes='',strength=1
function direction(){return Number(held('d'))-Number(held('a'))}
function tilt(e){
 if(pointer!==e.pointerId)return
 const box=stick.getBoundingClientRect(),r=box.width/2
 const x=e.clientX-box.left-r,y=e.clientY-box.top-r
 const length=Math.hypot(x,y),scale=r*.55/Math.max(length,r*.55)
 thumb.style.transform='translate('+x*scale+'px,'+y*scale+'px)'
 strength=Math.min(1,length/(r*.65))
 const old=axes
 axes=length<r*.2?'':['d','ds','s','as','a','aw','w','dw'][(8+Math.round(Math.atan2(y,x)*4/Math.PI))%8]
 if(old===axes)return
 if(old.includes('d')&&!axes.includes('d')){
  if(!axes&&advanceStart!==null){
   finishAdvance()
   if(queued.attack==='parry')queued.low=old.includes('s')
  }else advanceStart=null
 }
 if(axes.includes('w')){
  advanceStart=null
  if(!old.includes('w'))press('w',true)
  else if(jump!==null)jump=direction()
 }else if(axes.includes('d')&&!old.includes('d')&&!old.includes('w'))press('d',true)
}
function centerStick(tap=false){
 if(pointer===null)return
 const old=axes
 pointer=null
 strength=1
 axes=''
 thumb.style.transform=''
 if(old.includes('d')){
  if(tap){
   finishAdvance()
   if(queued.attack==='parry')queued.low=old.includes('s')
  }else advanceStart=null
 }
}
stick.oncontextmenu=e=>e.preventDefault()
stick.onpointerdown=e=>{
 e.preventDefault()
 if(paused||pointer!==null)return
 pointer=e.pointerId
 stick.setPointerCapture(pointer)
 press('enter',true)
 tilt(e)
}
stick.onpointermove=tilt
stick.onpointerup=e=>{if(pointer===e.pointerId)centerStick(true)}
stick.onpointercancel=stick.onlostpointercapture=e=>{if(pointer===e.pointerId)centerStick()}
function held(k){
 if(axes.includes(k))return true
 if(keys.has(k))return true
 for(const button of contacts.values())if(button?.dataset.key.includes(k))return true
 return false
}
function release(id,tapped=false){
 const button=contacts.get(id)
 contacts.delete(id)
 if(button?.dataset.key==='d'){
  if(tapped)finishAdvance()
  else advanceStart=null
 }
 if(button&&![...contacts.values()].includes(button))button.classList.remove('down')
}
function clearInputs(){
 centerStick();jump=null
 advanceStart=null
 keys.clear()
 for(const id of contacts.keys())release(id)
}
window.onblur=()=>{clearInputs();if(mode==='fight'&&!paused)pauseGame()}
document.onvisibilitychange=()=>{if(document.hidden)window.onblur();syncTitleMusic()}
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

 b.onpointerup=e=>release(e.pointerId,true)
 b.onpointercancel=b.onlostpointercapture=e=>release(e.pointerId)
}
canvas.onclick=()=>press('enter')
function update(){
 if(paused)return
 if(mode==='fight')run.frames++
 if(effect && ++effect.age>=29)effect=null
 if(freeze){freeze--;return}
 tick++

 if(mode!=='fight'){if(delay)delay--;return}
 const oldP=p.x,oldC=c.x
 const decision=cpu(ai,p,c,stage)
 step(p,direction()*strength,queued.attack,queued.low??held('s'),jump===null?null:direction()||jump);queued='';jump=null
 // Count only moves that actually started, including strike-to-kick cancels.
 if(p.t===0&&attacks[p.state])run[p.state].attempts++
 if(p.t===0&&p.state==='parry')run.parryAttempts++
 step(c,...decision)
 const left=p.x,right=c.x
 // Capture the incoming move before a parry replaces it with stun.
 const attacker=active(p,c.x-p.x,c)?p:c
 const {low,state}=attacker
 const result=resolve(p,c)
 trackStep(p,oldP);trackStep(c,oldC)
 if(!result)return
 if(attacker===p){
  if(result==='HIT'||result==='K.O.')run[state].hits++
  if(result==='GUARD BREAK')run.breaks++
 }else{
  if(result.endsWith('PARRY'))run.parries++
  if(result==='PERFECT PARRY')run.perfect++
  if(result==='BLOCK')run.blocks++
 }
 if(attacker===p&&(state==='kick'||p.air)&&result.endsWith('PARRY')){
  if(result==='PERFECT PARRY')ai.counter='kick'
  else if(right-left<=attacks.strike.reach)ai.counter='strike'
  else ai.wait=1
 }
 const dir=attacker.dir
 const x=result==='CLASH'?(left+right)/2:(dir===1?right:left)-dir*(result==='BLOCK'?31:17)
 effect={kind:result,defender:attacker===p?c:p,x,low,y:low?(state==='kick'?388:355):284,age:0}
 freeze=result==='PERFECT PARRY'?13:result==='BLOCK'?4:8
 playImpact(result)
 if(result==='K.O.'){
 for(const f of [p,c])if(f.air){f.air=f.height=f.dx=0;setPose(f,'land')}
 if(c.state==='ko'){wins++;run.won++}
 else {losses++;run.lost++}
 mode='end';delay=38
 }
}
function drawResults(){
 const gold='#ffdf81'
 rect(0,84,1000,416,'#080e2066')
 rect(114,109,784,368,'#080e2099')
 rect(108,103,784,368,ink)
 rect(108,103,784,5,gold)
 label('CONGRATULATIONS!',500,153,40,gold)
 label('You beat Apex and cleared all 10 stages!',500,182,20)
 rect(134,200,732,1,'#414860')
 const rows=[
  ['FIGHT TIME',fightTime(run.frames),'PARRIES LANDED',run.parries],
  ['STRIKE HIT %',accuracy(run.strike),'PERFECT PARRIES',run.perfect],
  ['KICK HIT %',accuracy(run.kick),'BLOCKS',run.blocks],
  ['ROUNDS',run.won+'W / '+run.lost+'L','GUARD BREAKS',run.breaks],
  ['RETRIES',run.retries,'PARRY ATTEMPTS',run.parryAttempts]
 ]
 rows.forEach(([left,value,right,count],i)=>{
  const y=233+i*40
  label(left,136,y,19,mint,'left')
  label(String(value),492,y,21,cream,'right')
  if(right){
   label(right,534,y,19,mint,'left')
   label(String(count),864,y,21,cream,'right')
  }
 })
 rect(108,422,784,49,mint)
 label('PRESS ENTER OR TAP TO PLAY AGAIN',500,454,22,ink)
}
function draw(){
 arena(stage)
 if(mode==='ready'&&!paused){drawIntro(tick);return}
 const ko=effect?.kind==='K.O.'
 if(ko&&effect.age<13)rect(0,84,1000,416,'rgba(10,12,32,'+(.55*(1-effect.age/13))+')')
 for(const f of (c.used?[c,p]:[p,c])){
  const color=f===p?mint:red
  const deflect=freeze&&effect?.defender===f&&effect.kind.endsWith('PARRY')
  const pose=deflect?{...f,state:'parry',low:effect.low,t:4}:ko&&effect.age<10&&f.state==='ko'?{...f,state:'stun'}:f
  drawFighter(pose,color,tick)
  if(mode==='fight'||(ko&&effect.age<8))motion(pose,color)
 }
 if(effect)impact(effect.kind,effect.x,effect.y,effect.age,effect.low)
 rect(0,0,1000,84,ink)
 for(const side of [0,1]){
 const color=side?red:mint,x=side?970:30,dir=side?-1:1
 label(side?roster[stage].toUpperCase()+' / CPU':'1P / YOU',x,35,23,color,side?'right':'left')
 const f=side?c:p
 const height=f.air?'AIR':f.low?'LOW':'HIGH'
 const status=f.state==='parry'?(f.t<parry.active?height+' PARRY':'OPEN'):attacks[f.state]?height+' ATTACK':['guard','block'].includes(f.state)?height+' GUARD':f.state==='crouch'?'CROUCH':f.air?'JUMP':''
 label(status,x+dir*210,34,14,cream)
 for(let i=0;i<3;i++)rect(x+dir*i*112-(side?108:0),49,108,13,i<(side?c:p).guard?color:'#353951')
 for(let i=0;i<2;i++)rect(x+dir*(296+i*23)-(side?14:0),20,14,14,i<(side?losses:wins)?cream:'#353951')
 }
 label('STAGE '+String(stage+1).padStart(2,'0')+' / 10',500,35,21)
 for(let i=0;i<10;i++)rect(418+i*17,51,13,8,i<=stage?cream:'#353951')
 if(!paused&&mode==='end'&&!delay&&wins===2&&stage===roster.length-1){
  drawResults()
  return
 }
 label('ROUND '+(wins+losses+1),500,482,17)
 if(paused||(mode==='end'&&!delay)){
 const title=paused?'PAUSED':wins===2?'STAGE CLEAR':losses===2?'DEFEAT':c.state==='ko'?'ROUND WON':'ROUND LOST'
 const sub=paused?'PRESS P TO RESUME':('ENTER / TAP TO '+(losses===2?'RETRY':'CONTINUE'))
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


