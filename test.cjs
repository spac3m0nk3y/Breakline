const fs=require('node:fs'),assert=require('node:assert/strict')
const noop=()=>{}
const ctx=new Proxy({createLinearGradient:()=>({addColorStop:noop})},{get:(obj,k)=>obj[k]||noop})
const buttons=['a','as','s','d','j','k'].map(key=>({
 dataset:{key},classList:{add:noop,remove:noop},setPointerCapture:noop,
 closest:()=>key==='j'||key==='k'?null:true
}))
const document={querySelector:()=>({getContext:()=>ctx}),querySelectorAll:()=>buttons}
const window={Audio:class{
 constructor(src){this.src=src}
 play(){this.paused=false;return Promise.resolve()}
 pause(){this.paused=true}
}},requestAnimationFrame=noop
eval(['combat','art','game'].map(name=>fs.readFileSync(name+'.js','utf8')).join('\n')+`
assert(theme.loop&&!theme.paused&&fs.existsSync(theme.src))
soundBtn.onclick();assert(theme.paused)
soundBtn.onclick();assert(!theme.paused)
document.hidden=true;document.onvisibilitychange();assert(theme.paused)
document.hidden=false;document.onvisibilitychange();assert(!theme.paused)
const introLabels=[]
ctx.fillText=message=>introLabels.push(message)
for(let n=0;n<90;n++){update();draw()}
assert(introLabels.includes('PRESS ENTER OR TAP TO START'))
assert.equal(mode,'ready')
assert.equal(run.frames,0)
ctx.fillText=noop
const touch=id=>({pointerId:id,preventDefault:noop})
const [high,low,down,forward,j,k]=buttons
high.onpointerdown(touch(1));update()
assert(theme.paused)
assert(p.state==='guard'&&!p.low)
document.elementFromPoint=()=>({closest:()=>low})
high.onpointermove(touch(1));update()
assert(p.state==='guard'&&p.low)
high.onpointerup(touch(1))
down.onpointerdown(touch(2));k.onpointerdown(touch(3));update()
assert(p.low&&p.state==='kick')
k.onpointerup(touch(3));assert(held('s'))
down.onpointercancel(touch(2));assert(!held('s'))
forward.onpointerdown(touch(4));window.onblur()
assert(paused&&!held('d'));pauseGame()
reset();mode='ready'
for(const move of ['strike','kick'])for(const low of [true,false]){
 for(const guard of [true,false])for(const dir of [1,-1]){
  reset()
  p.x=400;c.x=510
  const [a,b]=dir===1?[p,c]:[c,p]
  step(a,0,move,low)
  step(b,-1,null,guard)
  for(let n=0;n<attacks[move].start;n++)step(a,0,null,!low)
  assert.equal(a.low,low)
  assert.equal(resolve(p,c),low===guard?'BLOCK':move==='kick'?'K.O.':'HIT')
  assert.equal(b.guard,low===guard?2:3)
 }
}
reset()
press('s');update();assert.equal(p.state,'crouch')
press('a');update();assert(p.low&&p.state==='guard')
keys.delete('s');update();assert(!p.low&&p.state==='guard')
keys.clear();reset();p.x=400;c.x=510;ai.wait=200
press('s');press('j');keys.clear()
for(let i=0;i<7;i++)update()
assert(p.confirm&&effect.low)
press('s');press('k');keys.clear()
for(let i=0;i<30;i++)update()
assert.equal(c.state,'ko');assert(p.low);wins=0;mode='ready'
reset()
for(let i=0;i<3;i++){
 p.x=400;c.x=524
 setPose(p,'strike',25);p.t=6;setPose(c,'guard')
 assert.equal(resolve(p,c),i===2?'GUARD BREAK':'BLOCK')
}
reset()
press('enter')
const messages=[]
ctx.fillText=message=>messages.push(message)
for(let i=0;i<20;i++){
 assert.equal(stage,Math.floor(i/2))
 p.x=400;c.x=530;ai.wait=200
 press('j')
 for(let n=0;n<7;n++)update()
 assert(p.confirm)
 press('k')
 for(let n=0;n<90;n++)update()
 assert.equal(mode,'end');assert.equal(c.state,'ko')
 messages.length=0;draw()
 assert.equal(messages.includes('CONGRATULATIONS!'),i===19)
 if(i===19){
  assert(messages.includes('PRESS ENTER OR TAP TO PLAY AGAIN'))
  assert.equal(messages.filter(m=>m==='100% (20/20)').length,2)
  assert.equal(run.won,20)
  assert.equal(run.frames,20*(7+8+17))
  canvas.onclick()
  assert.deepEqual(run,newRun())
 }else press('enter')
}
ctx.fillText=noop
assert.equal(stage,0)
assert.equal(mode,'fight')
assert.equal(wins+losses,0)
for(let i=0;i<10;i++){
 stage=i
 for(let round=0;round<2;round++){
 for(let n=0;n<3000&&mode==='fight';n++)update()
 assert.equal(p.state,'ko');delay=0;press('enter')
 }
 assert.equal(stage,i);assert.equal(losses,0)
 assert.equal(run.retries,i+1);assert.equal(run.lost,2*(i+1))
}
assert.equal(fightTime(60*125),'2:05')
assert.equal(accuracy(run.strike),'N/A (0/0)')
run=newRun();reset();mode='fight';ai.wait=200
pauseGame();update();pauseGame();assert.equal(run.frames,0)
press('j');update();press('j');update()
assert.equal(run.strike.attempts,1)
for(let n=0;n<25;n++)update()
assert.equal(accuracy(run.strike),'0% (0/1)')
c.x=p.x+100;ai.move=-1
press('j');for(let n=0;n<7;n++)update()
assert.equal(effect.kind,'BLOCK')
assert.equal(accuracy(run.strike),'0% (0/2)')
assert.equal(run.blocks,0)
reset();ai.wait=200;c.x=p.x+120;step(c,0,'kick');c.t=15
press('d');window.onkeyup({key:'d'});update()
assert.equal(run.parries,1);assert.equal(run.perfect,1);assert.equal(run.parryAttempts,1)
// Sample evenly across the parry roll, forcing defense and a correct read.
const originalRandom=Math.random
try{
 for(let i=0;i<10;i++){
  for(const move of ['kick','strike']){
  let attempts=0
  for(let n=0;n<100;n++){
   reset();c.x=p.x+120;ai.wait=1
   step(p,0,move,true);p.t=5
   const rolls=[0,0,0,(n+.5)/100]
   Math.random=()=>rolls.shift()
   const decision=cpu(ai,p,c,i)
   step(c,...decision)
   if(c.state==='parry')attempts++
   else assert.equal(c.state,'guard')
   assert(c.low)
  }
  assert.equal(attempts,5*(i+1)+(move==='kick'?15:0))
  }
 }
 Math.random=()=>0
 for(const lowKick of [false,true])for(const perfect of [false,true]){
  reset();mode='fight';stage=9;c.x=p.x+120
  ai.wait=perfect?50:1
  step(p,0,'kick',lowKick);p.t=perfect?10:5
  for(let n=0;n<(perfect?6:11);n++)update()
  assert.equal(effect.kind,perfect?'PERFECT PARRY':'PARRY')
  draw()
  while(freeze)update()
  update()
  assert.equal(c.state,perfect?'kick':'strike')
  for(let n=0;n<attacks[c.state].start&&mode==='fight';n++)update()
  assert.equal(effect.kind,perfect?'K.O.':'HIT')
 }
 losses=0
 reset();mode='fight';stage=9;ai.wait=1;c.x=p.x+120
 step(p,0,'strike');p.t=5
 update();draw()
 assert.equal(effect.kind,'PERFECT PARRY')
 assert.equal(effect.defender,c)
 assert.equal(p.state,'stun')
 reset();ai.wait=1;c.x=p.x+145
 step(p,0,'strike')
 assert.equal(cpu(ai,p,c,9)[0],-1)
}finally{Math.random=originalRandom}
for(const move of ['strike','kick'])for(const lowAttack of [true,false]){
 for(let age=0;age<25;age++)for(const match of [true,false]){
  reset();c.x=p.x+120;p.guard=1
  step(p,0,'parry',match?lowAttack:!lowAttack)
  for(let n=0;n<age;n++)step(p,-1,'kick')
  step(c,0,move,lowAttack);c.t=attacks[move].start
  const success=match&&age<15
  assert.equal(resolve(p,c),success?(age<6?'PERFECT PARRY':'PARRY'):(move==='kick'?'K.O.':'HIT'))
  assert.equal(p.guard,success&&age<6?2:1)
  if(success)assert.equal(c.left,age<6?28:12)
 }
}
reset();mode='fight';keys.clear();ai.wait=100
press('l');update();assert.equal(p.state,'idle')
press('d');update();assert.equal(p.state,'walk')
advanceStart-=151
window.onkeyup({key:'d'});update();assert.equal(p.state,'idle')
forward.onpointerdown(touch(7));forward.onpointercancel(touch(7));update()
assert.equal(p.state,'idle')
window.onkeydown({key:'ArrowRight',preventDefault:noop})
window.onkeyup({key:'ArrowRight'});update();assert.equal(p.state,'parry')
reset();ai.wait=100
press('d');window.onkeyup({key:'d'})
for(let i=0;i<25;i++){update();assert.equal(p.state,'parry');draw()
 assert.equal(parrySweep(p)>0,i<15)
 assert.notEqual(poseIndex(p),2)
}
update();assert.equal(p.state,'idle')
c.x=p.x+160;step(c,0,'kick',true);c.t=15
down.onpointerdown(touch(5));forward.onpointerdown(touch(6));forward.onpointerup(touch(6));update();draw()
assert.equal(effect.kind,'PERFECT PARRY');assert.equal(p.guard,3)
clearInputs();press('k')
for(let i=0;i<32;i++)update()
assert.equal(c.state,'ko')
let plays=0
audio={
 sampleRate:48000,
 createBuffer:(_,length)=>{
  const data=new Float32Array(length)
  return {getChannelData:()=>data}
 },
 createGain:()=>({gain:{},connect:noop}),
 createBufferSource:()=>({playbackRate:{},connect:noop,start:()=>plays++})
}
for(const kind of Object.keys(impacts)){
 playImpact(kind)
 const data=impactBuffers.get(kind).getChannelData(0)
 assert(data.every(x=>Number.isFinite(x)&&Math.abs(x)<.8))
 assert(data.some(x=>Math.abs(x)>.2))
 assert(data[0]===0&&data[data.length-1]===0)
}
assert.equal(plays,7)
soundBtn.onclick();playImpact('HIT')
assert.equal(plays,7);assert.equal(soundBus.gain.value,0)
soundBtn.onclick();playImpact('HIT')
assert.equal(plays,8);assert(soundBus.gain.value>0)
console.log('Parry, guard, combo, campaign, retry and impact audio passed')
`)

