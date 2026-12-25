const roster=['Rook','Mica','Dash','Echo','Brick','Vega','Flint','Viper','Ghost','Apex']
const attacks={
 strike:{start:6,end:9,total:25,reach:134},
 kick:{start:16,end:21,total:45,reach:160}
}
const parry={perfect:6,active:15,total:25}
function fighter(x,dir){
 return {x,dir,air:0,height:0,dx:0,low:false,guard:3,state:'idle',t:0,left:0,used:false,confirm:false}
}
function setPose(f,state,left=0,low=false){
 Object.assign(f,{state,low,t:0,left,used:false,confirm:false})
}
function jumpHeight(frame){
 const u=frame/flight
 return 440*u*(1-u)
}
const flight=40,airStartup={strike:4,kick:7}
function step(f,move,attack,low=false,jump=null){
 if(f.air){
  f.x=Math.max(55,Math.min(945,f.x+f.dx))
  f.height=jumpHeight(++f.air)
  if(f.air<flight){
   f.t++
   if(f.left&&!--f.left)setPose(f,'jump')
   if(f.state==='jump'&&attacks[attack])setPose(f,attack)
   return
  }
  f.air=f.dx=0
  if(!f.left)setPose(f,'land',5)
 }
 f.t++
 if(f.left && !--f.left)setPose(f,'idle')
 if(!f.left&&jump!==null){
  f.air=1
  f.dx=jump*f.dir*4.5
  setPose(f,attacks[attack]?attack:'jump')
  return
 }
 if(f.confirm && attack==='kick'){setPose(f,'kick',45,low);return}
 if(f.left)return
 if(attack==='parry'){setPose(f,'parry',parry.total,low);return}
 if(attacks[attack]){setPose(f,attack,attacks[attack].total,low);return}
 if(low){
  const stance=move<0?'guard':'crouch'
  if(!f.low||f.state!==stance)setPose(f,stance,0,true)
  return
 }
 const pose=move<0?'guard':move?'walk':'idle'
 if(f.low||f.state!==pose)setPose(f,pose)
 f.x=Math.max(55,Math.min(945,f.x+f.dir*move*(move<0?2.5:3.5)))
}
function active(f,d,target){
 const a=attacks[f.state]
 if(!a||f.used||d>a.reach)return false
 const delta=f.height-(target?.height||0)
 if(f.air)return f.t>=airStartup[f.state]&&delta<=78&&delta>=-62
 return delta>=-(f.low?22:91)&&f.t>=a.start&&f.t<=a.end
}
function resolve(p,c){
 if(c.x-p.x<78){
  p.x=Math.max(55,Math.min(867,(p.x+c.x-78)/2))
  c.x=p.x+78
 }
 const d=c.x-p.x,l=active(p,d,c),r=active(c,d,p)
 if(!l&&!r)return
 if(l&&r){
  for(const f of [p,c]){setPose(f,'block',12);push(f,28)}
  return 'CLASH'
 }
 const [a,b]=l?[p,c]:[c,p]
 if(b.state==='parry'&&b.t<parry.active&&a.low===b.low){
  const perfect=b.t<parry.perfect
  setPose(a,'stun',perfect?28:12)
  setPose(b,'idle')
  if(perfect)b.guard=Math.min(3,b.guard+1)
  return perfect?'PERFECT PARRY':'PARRY'
 }
 a.used=true
 if(b.state==='guard'&&a.low===b.low){
  push(b,35)
  if(--b.guard){setPose(b,'block',12,b.low);return 'BLOCK'}
  setPose(b,'stun',53)
  return 'GUARD BREAK'
 }
 if(a.state==='kick'){
  b.air=b.height=b.dx=0
  setPose(b,'ko')
  return 'K.O.'
 }
 a.confirm=!a.air
 setPose(b,'stun',36)
 push(b,12)
 return 'HIT'
}
function push(f,n){f.x=Math.max(55,Math.min(945,f.x-f.dir*n))}
// Use the same range, startup and height checks as combat on the next tick.
function defendJump(ai,p,c,i){
 if(!p.air||!attacks[p.state]||p.used||ai.jumpChecked||p.air+1>=flight)return
 if(!ai.trackingJump){
  ai.trackingJump=true
  ai.jumpChain=Math.min(3,(ai.jumpChain||0)+1)
 }
 if(c.air||c.left>1)return
 const next={...p,t:p.t+1,height:jumpHeight(p.air+1)}
 if(!active(next,c.x-p.x-p.dx,c)){
  // Stay available while an incoming attack is still out of reach.
  if(c.x-p.x<=attacks[p.state].reach+Math.max(0,p.dx)*(flight-p.air-1)){
   return [0,null,false]
  }
  return
 }
 ai.jumpChecked=true
 const repeat=ai.jumpChain-1
 const chance=.29+.055*i+repeat*(.21-.013*i)
 if(Math.random()<chance){
  ai.move=0
  ai.low=false
  return [0,'parry',false]
 }
}
function cpu(ai,p,c,i){
 const d=c.x-p.x,rand=Math.random
 if(!p.air){
  ai.trackingJump=ai.jumpChecked=false
  ai.groundTicks=(ai.groundTicks||0)+1
  if(attacks[p.state]||ai.groundTicks>=90)ai.jumpChain=0
 }else ai.groundTicks=0
 if(c.air)return [0,c.state==='jump'&&c.air===21?ai.airAttack:null,false]
 if(c.confirm && c.t>=ai.link)return [0,'kick',c.low]
 // A rising opponent will clear an immediate kick. Aim for the descent.
 if(ai.counter){
  if(ai.counter==='kick'&&p.air&&p.air<14)return [0,null,false]
  const attack=ai.counter
  ai.counter=null
  ai.link=9
  return [0,attack,ai.low]
 }
 const defense=defendJump(ai,p,c,i)
 if(defense)return defense
 if(p.state==='jump'&&ai.jumpChain&&d<=attacks.kick.reach+Math.max(0,p.dx)*(flight-p.air)){
  return [0,null,false]
 }
 // Grounded reaction independent of the regular decision timer.
 const incoming=attacks[p.state]
 const reaction=p.state==='kick'?p.t===attacks.kick.start-parry.perfect:p.t===3
 const chance=p.state==='kick'?.12+.075*i:.02+.05*i
 if(!p.air&&incoming&&!p.used&&reaction&&c.left<=1&&
    Math.abs(c.x-p.x-p.dx)<=incoming.reach&&rand()<chance){
  ai.move=0
  ai.low=rand()<.67+.035*i?p.low:!p.low
  return [0,'parry',ai.low]
 }
 if(--ai.wait>0)return [ai.move,null,ai.low]
 ai.wait=Math.floor(20-i*1.4+rand()*9)
 ai.low=false
 let attack
 const threat=attacks[p.state]&&!p.used&&(p.air||p.t<attacks[p.state].end)
 const opening=(p.state==='parry'&&p.t>=parry.active)||p.state==='stun'||(!p.air&&attacks[p.state]&&p.t>attacks[p.state].end)
 const aggression=[.35,.45,.85,.42,.3,.7,.5,.85,.48,.72][i]
 if(threat&&d<185&&rand()<.18+i*.076){
  ai.move=-1
  ai.low=rand()<.55+i*.045?p.low:!p.low
  // The incoming attack advances one tick before collision is checked.
  const move=attacks[p.state]
  const untilContact=move.start-p.t-1
  if(!p.air&&c.left<=1&&d<=move.reach&&untilContact<parry.active&&rand()<.05+i*.065+(p.state==='kick'?.15:0)){
   ai.move=0
   attack='parry'
  }
 }
 else if(!c.left&&!threat&&d>200&&d<285&&rand()<.08+i*.015){
  ai.airAttack=rand()<.6?'strike':'kick'
  ai.move=0
  return [0,null,false,1]
 }
 else if(d>170+(i%3)*6)ai.move=1
 else if((opening||rand()<aggression)&&d<165){
  ai.move=0
  attack=d>134||p.state==='stun'||rand()<.36?'kick':'strike'
  ai.low=p.state==='guard'&&rand()<.3+i*.065?!p.low:rand()<.4
  ai.link=rand()<.08+i*.095?Math.floor(9+rand()*10):99
 }else ai.move=rand()<.38&&c.x<925?-1:1
 if(ai.move<0&&!threat)ai.low=rand()<.35
 return [ai.move,attack,ai.low]
}
