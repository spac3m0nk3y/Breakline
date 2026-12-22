const fs=require('node:fs'),assert=require('node:assert/strict')
const noop=()=>{}
const ctx=new Proxy({createLinearGradient:()=>({addColorStop:noop})},{get:(obj,k)=>obj[k]||noop})
const buttons=['a','as','s','d','j','k'].map(key=>({
 dataset:{key},classList:{add:noop,remove:noop},setPointerCapture:noop,
 closest:()=>key==='j'||key==='k'?null:true
}))
const document={querySelector:()=>({getContext:()=>ctx}),querySelectorAll:()=>buttons}
const window={},requestAnimationFrame=noop
eval(['combat','art','game'].map(name=>fs.readFileSync(name+'.js','utf8')).join('\n')+`
draw()
const touch=id=>({pointerId:id,preventDefault:noop})
const [high,low,down,forward,j,k]=buttons
high.onpointerdown(touch(1));update()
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
for(let i=0;i<20;i++){
 assert.equal(stage,Math.floor(i/2))
 p.x=400;c.x=530;ai.wait=200
 press('j')
 for(let n=0;n<7;n++)update()
 assert(p.confirm)
 press('k')
 for(let n=0;n<90;n++)update()
 assert.equal(mode,'end');assert.equal(c.state,'ko');draw()
 press('enter')
}
assert.equal(stage,0)
for(let i=0;i<10;i++){
 stage=i
 for(let round=0;round<2;round++){
 for(let n=0;n<3000&&mode==='fight';n++)update()
 assert.equal(p.state,'ko');delay=0;press('enter')
 }
 assert.equal(stage,i);assert.equal(losses,0)
}
console.log('Guard, combo, campaign and retry passed')
`)

