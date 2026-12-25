const canvas=document.querySelector('canvas'),g=canvas.getContext('2d')
const ink='#101629',cream='#fff2d6',mint='#52ead4',red='#ff7058'
function rect(x,y,w,h,color){g.fillStyle=color;g.fillRect(x,y,w,h)}
function label(s,x,y,size,color=cream,align='center'){
 g.font='900 '+size+'px monospace';g.textAlign=align;g.fillStyle=color;g.fillText(s,x,y)
}
function line(color,w,...pts){
 g.beginPath();g.strokeStyle=color;g.lineWidth=w;g.lineJoin='round';g.lineCap='square'
 for(let i=0;i<pts.length;i+=2)g.lineTo(pts[i],pts[i+1])
 g.stroke()
}
// Downtown Houston from the bayou, composed around the sunset.
function houstonSkyline(){
 const city='#302642',rim='#624060',light='#ffac77'
 function roof(color,...points){
  g.fillStyle=color
  g.beginPath()
  g.moveTo(points[0],329)
  for(let i=0;i<points.length;i+=2)g.lineTo(points[i],points[i+1])
  g.lineTo(points[points.length-2],329)
  g.closePath();g.fill()
 }
 function tower(x,y,w,color=city){
  rect(x,y,w,329-y,color)
 }
 // Hazy outer blocks, then the downtown cluster.
 for(let i=0;i<38;i++){
  const x=i*27,y=282-(i*47%51)
  tower(x,y,31,'#ae5466')
  rect(x+4,y-6,15,6,'#ae5466')
 }
 for(const [x,y,w] of [[0,237,65],[63,212,42],[116,248,50],[254,190,48],[352,210,48],[391,255,32],[428,274,56],[524,262,50],[571,218,37],[669,202,48],[779,243,65],[855,199,47],[918,238,64],[974,214,26]])tower(x,y,w,rim)
 // TC Energy Center's three ascending gables and twin finials.
 for(let i=0;i<3;i++){
  const x=151+i*27,y=193-i*20
  roof(city,x,y+23,x+19,y,x+38,y+23)
  rect(x+17,y-6,4,10,city)
  line(rim,2,x+19,y+3,x+37,y+25)
 }
 // Chase Tower, with its cut corner facing the setting sun.
 roof(city,283,135,326,135,345,142,345,329)
 tower(326,140,15,'#46304e')
 rect(286,129,35,6,city)
 rect(315,112,2,18,city);rect(315,110,3,3,light)
 tower(362,221,38);tower(367,215,27)
 tower(100,260,65);tower(0,273,91)
 // Heritage Plaza's stepped crown.
 tower(598,207,84)
 for(let i=0;i<5;i++)rect(603+i*6,196-i*10,74-i*12,12,city)
 rect(631,150,18,7,city)
 rect(607,204,66,3,rim)
 tower(687,234,29)
 // Rounded glass shoulders of Wells Fargo Plaza.
 tower(719,147,62);tower(725,143,51);tower(733,140,34)
 tower(722,151,6,'#503453');tower(731,147,3,'#503453')
 tower(773,175,14)
 tower(809,215,47);tower(816,209,33)
 tower(877,258,71);tower(944,229,56)
 for(const [x,y,w] of [[163,222,56],[291,154,29],[367,229,25],[608,216,66],[740,159,31],[815,226,36],[951,240,39]]){
  for(let j=0;j<6;j++)if(j!==2)rect(x,y+j*12,w,2,'#ffac7738')
  rect(x,y+12,9,2,light)
 }
 for(let i=0;i<46;i++){
  const x=i*22,y=318-i*31%29
  tower(x,y,23,'#251f39')
  if(i%3)rect(x+4,y+5,8,2,'#ffad7988')
 }
}
function arena(stage){
 const sky=g.createLinearGradient(0,70,0,337)
 sky.addColorStop(0,['#775386','#43498a','#923f65'][stage%3]);sky.addColorStop(.56,'#fc8262');sky.addColorStop(1,'#ffcc81')
 rect(0,0,1000,500,sky)
 for(let y=-75;y<=75;y+=3){
 const w=Math.sqrt(75*75-y*y)
 if(y<12||y%12!==0)rect(500-w,224+y,w*2,3,'#ffdf94')
 }
 for(let i=0;i<23;i++)rect(i*173%1000,100+i*49%145,35+i*31%130,3,'#ffbc893d')
 houstonSkyline()
 rect(0,329,1000,70,'#292941')
 for(let i=0;i<130;i++)rect(i*223%1000,330+i*17%60,25,2,'#b6666944')
 for(const side of [0,1]){
 g.save();g.translate(side*1000,0);g.scale(side?-1:1,1);g.translate(-35,0)
 rect(86,119,14,275,ink);rect(35,148,111,8,ink)
 line(ink,3,0,174,93,121)
 line(ink,2,0,203,93,152)
 rect(67,174,50,26,ink);rect(71,178,42,3,red)
 g.restore()
 }
 for(let x=0;x<1000;x+=80)rect(x,351,6,46,ink)
 rect(0,350,1000,6,ink);rect(0,374,1000,3,ink)
 rect(0,393,1000,107,ink);rect(0,394,1000,54,'#38364c')
 for(let x=-200;x<1300;x+=100)line(ink,3,x,394,x+(x-500)*.23,447)
 rect(0,414,1000,3,ink);rect(0,446,1000,3,'#fe9464')
}
// Sprite replacement point. Local origin is floor between feet, facing right.
// Choose a frame from f.state and f.t (60 ticks per second).
function drawFallback(f,color,time){
 const s=f.state,a=attacks[s],kick=s==='kick',hit=s==='stun',block=s==='guard'||s==='block'
 const extend=f.air&&a?(airExtended(f)?1:0):a?Math.max(0,Math.min(1,1+(f.t-a.start)/4,1+(a.end-f.t)/8)):0
 const stride=s==='walk'||s==='guard'?Math.sin(f.t*.24)*12:0
 g.save();g.translate(f.x,410);g.scale(f.dir,1)
 rect(-55,-4,110,7,'#11132399')
 g.translate(0,-(f.height||0))
 if(s==='ko'){g.translate(35,0);g.rotate(-1.51)}
 const x=hit?-30:kick?-16:extend*20,y=Math.round(Math.sin(time*.1)*3)+(block?6:0)
 function limb(c,w,...p){line(ink,w+6,...p);line(c,w,...p)}
 const pants='#323954',skin='#f3ab77'
 limb(pants,18,-5,-61,-26,-36,-37+stride,-10)
 rect(-49+stride,-13,31,13,ink)
 const e=kick?extend:0,foot=35-stride+103*e,fy=-11-75*e
 limb(pants,19,2,-61,31+33*e,-41-(kick?43:0),foot,fy)
 rect(foot-10,fy-9,32,19,ink);rect(foot-8,fy+5,29,4,color)
 limb(color,32,0,-70,x,-98+y)
 rect(-20,-72,41,9,ink)
 limb(skin,11,x+9,-107+y,x+30,-85+y,x+38,block?-129:-111)
 rect(x+27,block?-141:-124,22,24,ink)
 rect(x-15,-145+y,34,35,ink);rect(x-7,-134+y,26,21,skin)
 rect(x-18,-147+y,32,16,ink);rect(x-22,-141+y,40,6,color)
 rect(x+10,-129+y,9,4,ink)
 line(color,5,x-20,-139+y,x-44,-133,x-58,-138+y)
 const sweep=parrySweep(f)
 const punch=s==='strike'?extend:sweep*.78
 const hx=block?25:13+86*punch,hy=sweep?-99+(f.low?54:-48)*sweep:block?-125:-99-10*punch
 limb(skin,13,x-14,-103+y,x-25+60*punch,-78-29*punch,hx,hy)
 rect(hx-12,hy-13,26,26,ink);rect(hx-8,hy-10,18,13,color)
 g.restore()
}


// Each frame specifies source bounds, then the floor anchor in atlas pixels.
// The prone sprite extends into the middle column on both sheets.
function loadSprite(src){
 if(typeof Image==='undefined')return null
 const img=new Image()
 img.src=src
 return img
}
const sheets=["hero.png","rival.png"].map(loadSprite)
const poses=[
 [[45,0,315,403,202,391],[450,0,345,403,620,390],[880,0,310,403,1036,390],
 [30,418,350,410,202,811],[423,418,404,410,568,811],[900,410,270,418,1011,814],
 [10,837,420,417,146,1237],[435,837,320,417,600,1233],[787,1100,467,154,1020,1235]],
 [[40,0,310,405,195,398],[450,0,340,405,618,394],[880,0,330,405,1040,396],
 [30,420,330,413,193,815],[420,420,410,413,567,814],[910,409,255,424,1005,822],
 [0,837,430,417,126,1232],[440,837,315,417,605,1231],[760,1100,494,154,1009,1230]]
]
const steps=['hero-step.png','rival-step.png'].map(loadSprite)
// Horizontal center and grounded sole in each 512px cell.
const anchors=[
 [[257,480],[258,478],[250,478],[252,473],[242,473],[228,475]],
 [[268,482],[267,477],[231,477],[266,475],[246,477],[213,479]]
]
function trackStep(f,previousX){
 const moving=f.state==='walk'||f.state==='guard'
 const distance=Math.abs(f.x-previousX)
 if(!moving||!distance||distance>4)f.stride=0
 else f.stride=((f.t===0?0:f.stride||0)+distance)%64
}
function parrySweep(f){
 if(f.state!=='parry'||f.t>=parry.active)return 0
 return Math.sin(Math.PI*(f.t+1)/(parry.active+1))
}
function airExtended(f){
 return f.t>=airStartup[f.state]&&(!f.used||f.air<flight-3)
}
function poseIndex(f){
 if(f.air&&attacks[f.state])return airExtended(f)?(f.state==='kick'?6:4):5
 if(f.state==='jump')return f.air<5?3:f.air<14?1:f.air<30?5:2
 const t=f.t
 switch(f.state){
 case 'walk':return 0
 case 'parry':return parrySweep(f)>.6?4:t<parry.active+3?3:0
 case 'guard':case 'block':return 2
 case 'strike':return t<6?3:t<13?4:t<19?3:0
 case 'kick':return t<16?5:t<26?6:t<37?5:0
 case 'stun':return 7
 case 'ko':return 8
 default:return 0
 }
}
const crouchSheet=loadSprite('crouch.png')
function drawLow(f,side,n){
 const frame=n===4?2:n===6?3:n===2?1:0
 const edges=[0,400,800,1297,1774]
 const x=edges[frame],y=side?450:0
 const center=[190,599,984,1418][frame]
 const floor=side?858:421
 g.scale(f.dir*.38,.38)
 g.imageSmoothingQuality='high'
 g.drawImage(crouchSheet,x,y,edges[frame+1]-x,437,x-center,y-floor,edges[frame+1]-x,437)
}
const parrySheets=['hero-parry.png','rival-parry.png'].map(loadSprite)
function parryFrame(f){
 if(f.state!=='parry'||f.t>=parry.active+4||!parrySheets[f.dir===1?0:1]?.naturalWidth)return -1
 return f.t<2?0:f.t<parry.active?1:2
}
function drawFighter(f,color,time){
 const side=f.dir===1?0:1,img=sheets[side]
 if(!img?.naturalWidth)return drawFallback(f,color,time)
 const n=poseIndex(f)
 const [x,y,w,h,ax,ay]=poses[side][n]
 const scale=.434
 const offset=n===8?Math.max(-395,Math.min(395,f.x-500-f.dir*35))+500:f.x
 g.save()
 g.translate(offset,410)
 g.fillStyle='#080c1bb0'
 g.beginPath()
 g.ellipse(0,-2,n===8?99:60,7,0,0,Math.PI*2)
 g.fill()
 if(f.state==='land'||(f.state==='jump'&&f.air<=2)){
  if(crouchSheet?.naturalWidth){
   drawLow(f,side,0)
   g.restore()
   return
  }
 }
 if(f.air){
  // Pivot at the hips so the extended limb points down toward the guard.
  const angle=airExtended(f)?.46:f.dx*.029*(1-2*f.air/flight)
  g.translate(0,-f.height-74)
  g.rotate(f.dir*angle)
  g.translate(0,74)
 }
 const frame=parryFrame(f)
 if(frame>=0){
  const floor=side?(f.low?498:506):(f.low?491:503)
  const center=(f.low?[254,237,252]:[255,249,259])[frame]
  const zoom=side?(f.low?.296:.344):(f.low?.31:.343)
  g.scale(f.dir*zoom,zoom)
  g.imageSmoothingQuality='high'
  g.drawImage(parrySheets[side],frame*512,f.low?512:0,512,512,-center,-floor,512,512)
  g.restore()
  return
 }
 // Shorten the reach and pull back over planted feet during the swat.
 const sweep=parrySweep(f)
 if(sweep)g.transform(1-.23*sweep,0,f.dir*.10*sweep,1+(f.low?-.09:.06)*sweep,0,0)
 if(f.low&&crouchSheet?.naturalWidth){
  drawLow(f,side,n)
  g.restore()
  return
 }
 const phase=Math.floor((f.stride||0)/16)
 const sheet=steps[side]
 if((f.state==='walk'||f.state==='guard')&&phase<3&&f.stride&&sheet?.naturalWidth){
  const row=f.state==='guard'?1:0
  const [cx,cy]=anchors[side][row*3+phase]
  const zoom=side?.374:.36
  g.scale(f.dir*zoom,zoom)
  g.imageSmoothingQuality='high'
  g.drawImage(sheet,phase*512,row*512,512,512,-cx,-cy,512,512)
  g.restore()
  return
 }
 const breath=f.state==='idle'?Math.sin(time*.105+side)*.012:0
 g.scale(f.dir*scale,scale*(1+breath))
 g.imageSmoothingQuality='high'
 g.drawImage(img,x,y,w,h,x-ax,y-ay,w,h)
 g.restore()
}

// Tapered ink strokes in local attack coordinates.
function slash(color,x,y,cx,cy,endX,endY,width){
 g.fillStyle=color
 g.beginPath()
 g.moveTo(x,y)
 g.quadraticCurveTo(cx,cy,endX,endY)
 g.quadraticCurveTo(cx+width*.45,cy+width,x,y)
 g.fill()
}
function motion(f,color){
 if(parryFrame(f)>=0)return
 const sweep=parrySweep(f)
 if(sweep){
  const phase=f.t/(parry.active-1)
  g.save()
  g.translate(f.x,410+(f.low?-72:-115))
  g.scale(f.dir,f.low?-1:1)
  g.globalAlpha=.4+.6*sweep
  const y=38-92*phase
  slash(color,29,47,115,42,74,y-15,24)
  slash(cream,38,48,112,34,74,y-15,8)
  g.restore()
  return
 }
 const move=attacks[f.state]
 if(!move)return
 const kick=f.state==='kick',age=f.t-(f.air?airStartup[f.state]:move.start)
 if(age<0||age>=(kick?10:7))return
 g.save()
 g.translate(f.x,410-(f.height||0))
 g.scale(f.dir,1)
 if(f.air){g.translate(0,-74);g.rotate(.46);g.translate(0,74)}
 g.globalAlpha=1-age/(kick?10:7)
 if(f.low){
  const y=kick?-20:-55
  slash(color,-34,y+5,65,y-18,135,y,24)
  slash(cream,0,y+6,80,y-10,133,y,8)
 }else if(kick){
  slash(color,12,-10,141,-20,132,-146,42)
  slash('#fffcec',39,-10,147,-39,131,-143,14)
  slash(color,75,-10,152,-36,149,-109,7)
  slash(cream,35,-36,123,-52,123,-124,6)
 }else{
  slash(color,-49,-103,36,-143,115,-125,25)
  slash(cream,-31,-110,61,-140,115,-125,8)
  slash(color,-12,-145,44,-143,96,-136,7)
  slash(cream,6,-98,74,-108,104,-116,5)
 }
 for(let i=0;i<4;i++){
  const x=-30-i*13-age*4
  slash(i%2?cream:color,x,0,x-15,-3,x-25,-5-i*4,7)
 }
 g.restore()
}
function impact(kind,x,y,age,low){
 if(age>=29)return
 const perfect=kind==='PERFECT PARRY',block=kind==='BLOCK'||kind.endsWith('PARRY'),ko=kind==='K.O.',broken=kind==='GUARD BREAK',clash=kind==='CLASH'
 const hue=perfect?'#65ffad':block?'#78eaff':clash?'#d2a1ff':broken?'#ff8864':'#ffdf61'
 const size=perfect?1.35:ko?1.55:broken?1.2:block?.8:1
 const t=Math.min(1,age/21)
 g.save()
 g.translate(x,y)
 g.scale(size,size)
 g.globalAlpha=Math.min(1,3*(1-t))
 if(block||broken||clash){
  for(let i=0;i<6;i++){
   g.rotate(Math.PI/3)
   const r=18+Math.sqrt(t)*34
   g.strokeStyle=i%2?hue:'#fff'
   g.lineWidth=5*(1-t)+.1
   g.beginPath()
   g.arc(0,0,r,0,broken?.55:1.02)
   g.stroke()
  }
 }
 for(let i=0;i<16;i++){
  g.save()
  g.rotate(i*2.4+.16)
  const r=6+(40+i*17%65)*Math.sqrt(t)
  const length=(i%3?19:53)*(1-t)
  slash(i%2?hue:'#fff',r,-2,r+length*.3,-4,r+length,0,i%3?7:12)
  g.restore()
 }
 if(age<10){
  g.scale(1-age/10,1-age/10)
  for(const [r,color] of [[39,block?hue:clash?hue:'#ff693e'],[31,hue],[20,'#fff']]){
   g.fillStyle=color
   g.beginPath()
   for(let i=0;i<24;i++){
    const a=i*Math.PI/12+.15,len=r*(i%2?.33:i%4?1:1.55)
    g.lineTo(len*Math.cos(a),len*Math.sin(a))
   }
   g.fill()
  }
 }
 g.restore()
 g.save()
 g.globalAlpha=Math.min(1,(29-age)/7)
 g.translate(Math.max(145,Math.min(855,x)),204-Math.min(age,15))
 g.rotate(-.085)
 g.transform(1,0,-.17,1,0,0)
 if(low!==undefined&&!clash&&!perfect)kind=(low?'LOW ':'HIGH ')+kind
 const w=kind.length*11+22
 slash(ink,-w-18,1,-5,-39,w+18,-8,76)
 g.font='1000 '+(ko?48:30)+'px Arial'
 g.textAlign='center'
 g.lineJoin='round'
 g.lineWidth=7
 g.strokeStyle=ink
 g.strokeText(kind,0,9)
 g.fillStyle=hue
 g.fillText(kind,0,9)
 g.restore()
}
const reducedMotion=window.matchMedia?.('(prefers-reduced-motion: reduce)')
function drawIntro(ticks){
 const t=reducedMotion?.matches?100:ticks
 const enter=start=>Math.pow(Math.max(0,1-Math.max(0,t-start)/24),3)
 g.save()
 rect(0,0,1000,500,'#160e3266')
 // Split the skyline into two angled portrait panels.
 for(const side of [0,1]){
  const color=side?red:mint
  g.save()
  g.translate(side*1000,0)
  g.scale(side?-1:1,1)
  g.translate(-enter(side*6)*310,0)
  g.beginPath()
  g.moveTo(0,0);g.lineTo(350,0);g.lineTo(185,500);g.lineTo(0,500)
  g.closePath();g.clip()
  const panel=g.createLinearGradient(0,0,0,500)
  panel.addColorStop(0,side?'#87223c':'#134a78')
  panel.addColorStop(.55,color);panel.addColorStop(1,ink)
  rect(0,0,350,500,panel)
  for(let i=0;i<22;i++){
   const y=(i*127+t*1.8)%560
   line('#ffffff40',2+i%5,0,y,340,y-118)
  }
  const img=sheets[side]
  if(img?.naturalWidth){
   const [x,y,w,h,ax]=poses[side][0]
   const size=2.05
   g.drawImage(img,x,y,w,h,105+(x-ax)*size,27,w*size,h*size)
  }
  line(ink,20,350,0,185,500)
  line(color,9,350,0,185,500)
  g.restore()
 }
 const shade=g.createLinearGradient(0,300,0,500)
 shade.addColorStop(0,'#10162900');shade.addColorStop(1,'#090c1cfa')
 rect(0,300,1000,200,shade)
 for(let i=0;i<55;i++){
  const x=(i*163+t*.45)%1000,y=500-(i*71+t*(.5+i%4*.12))%500
  line(i%2?'#ffbf70':'#fff3c6',i%3+1,x,y,x+3,y-5)
 }
 g.save()
 g.translate(500,231)
 g.rotate(-.07)
 g.transform(1,0,-.19,1,0,0)
 g.textAlign='center'
 g.lineJoin='round'
 g.font='1000 130px Arial Black, Arial'
 for(const bottom of [0,1]){
  const word=bottom?'LINE':'BREAK'
  const y=bottom?87:-7
  const x=(bottom?1:-1)*enter(13+bottom*6)*820
  g.strokeStyle=ink;g.lineWidth=17
  g.strokeText(word,x,y+9,470)
  g.strokeText(word,x,y,470)
  const fill=g.createLinearGradient(0,y-94,0,y)
  fill.addColorStop(0,bottom?'#ffcd72':'#ffffff')
  fill.addColorStop(.55,bottom?'#ff7548':'#fff1c0')
  fill.addColorStop(1,bottom?'#ed3155':'#ffbf69')
  g.fillStyle=fill;g.fillText(word,x,y,470)
 }
 g.restore()
 if(t>=32&&t<52){
  g.globalAlpha=(52-t)/20
  slash('#fff7e2',0,290,480,223,1000,149,20)
  g.globalAlpha=1
 }
 for(let y=0;y<500;y+=4)rect(0,y,1000,1,'#080d2124')
 rect(0,0,1000,25,ink);rect(0,475,1000,25,ink)
 rect(363,53,274,33,ink)
 label('HOUSTON  /  AFTER DARK',500,76,18,cream)
 label('10 RIVALS   /   ONE CLEAN KICK',500,375,20,cream)
 g.globalAlpha=.88+.12*Math.sin(t*.09)
 rect(307,397,386,51,ink)
 rect(311,401,378,43,mint)
 label('PRESS ENTER OR TAP TO START',500,430,22,ink)
 g.restore()
}
