(()=>{
const $=s=>document.querySelector(s),ctx=$('canvas').getContext('2d')
const stages=8
let W,H,gate,exitKey,wallColor,stagePoints=0
// Carve a connected tree, then join dead ends to form alternate escape routes.
function buildMaze(stage){
 const size=Math.floor((stage-1)/4)
 W=29+size*4;H=17+size*2
 gate=2*Math.floor(H/4)+1
 exitKey=(H-2)*W+W-2
 wallColor='hsl('+((249+stage*37)%360)+' 92% 69%)'
 $('canvas').width=W*40
 $('canvas').height=H*40
 let seed=stage*17389
 function random(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
 const grid=Array.from({length:H},()=>Array(W).fill('#'))
 const stack=[[1,1]]
 grid[1][1]=' '
 while(stack.length){
  const [x,y]=stack.at(-1)
  const choices=dirs.filter(([dx,dy])=>grid[y+2*dy]?.[x+2*dx]==='#')
  if(!choices.length){stack.pop();continue}
  const [dx,dy]=choices[Math.floor(random()*choices.length)]
  grid[y+dy][x+dx]=grid[y+2*dy][x+2*dx]=' '
  stack.push([x+2*dx,y+2*dy])
 }
 for(let y=1;y<H-1;y+=2)for(let x=1;x<W-1;x+=2){
  const closed=dirs.filter(([dx,dy])=>grid[y+2*dy]?.[x+2*dx]===' '&&grid[y+dy][x+dx]==='#')
  const degree=dirs.filter(([dx,dy])=>grid[y+dy][x+dx]===' ').length
  if(closed.length&&(degree===1||random()<.16)){
   const [dx,dy]=closed[Math.floor(random()*closed.length)]
   grid[y+dy][x+dx]=' '
  }
 }
 grid[gate][2]=grid[gate][W-3]=' '
 for(const [x,y] of [[W-2,1],[1,H-2],[7,5],[W-8,H-6]])grid[y][x]='*'
 return grid
}
const dirs=[[0,-1],[-1,0],[0,1],[1,0]], cyan='#56faff',gold='#ffe333'
let hero,bots,gems,rings,shield,lives,state='ready',last=0,total
let map,level=1,points=0,chain=0,fx=[],audio,enabled=false,record=0
try{record=Number(localStorage.getItem('courierBest'))||0}catch{}
function tone(f){
 if(!enabled)return
 const o=audio.createOscillator(),gain=audio.createGain()
 o.type='triangle';o.frequency.value=f
 gain.gain.value=.055;gain.gain.exponentialRampToValueAtTime(.001,audio.currentTime+.14)
 o.connect(gain);gain.connect(audio.destination);o.start();o.stop(audio.currentTime+.15)
}
$('#audio').onclick=()=>{
 audio??=new AudioContext();audio.resume();enabled=!enabled
 $('#audio').textContent=enabled?'Эффекты вкл.':'Эффекты выкл.'
 $('#audio').setAttribute('aria-pressed',String(enabled));tone(610)
}
const playlist=[
 ['hammer.m4a','Hammer of Justice'],
 ['rude.mp3','Rude Buster'],
 ['world.mp3','THE WORLD REVOLVING'],
 ['petal.mp3','Petal Dance']
]
const player=new Audio()
player.preload='none'
let track=0,musicOn=true,failures=0
const volume=$('#volume')
function setVolume(){
 player.volume=Number(volume.value)/100
 $('#percent').textContent=volume.value+'%'
}
volume.oninput=setVolume
setVolume()
function selectTrack(i){
 track=i%playlist.length
 player.src='music/'+playlist[track][0]
 $('#track').textContent=playlist[track][1]
}
function soundtrack(){
 if(!musicOn||state!=='running'){player.pause();return}
 player.play().catch(err=>{
  if(err.name==='NotAllowedError'){
   $('#track').textContent='Нажми ♫ для запуска'
   setMusic(false)
  }
 })
}
function setMusic(on){
 musicOn=on
 $('#music').textContent=on?'♫ Музыка вкл.':'♫ Музыка выкл.'
 $('#music').setAttribute('aria-pressed',String(on))
 if(on)$('#track').textContent=playlist[track][1]
 soundtrack()
}
function nextTrack(){selectTrack(track+1);soundtrack()}
player.onended=nextTrack
player.onplaying=()=>{failures=0}
player.onerror=()=>{
 if(++failures<playlist.length){nextTrack();return}
 setMusic(false)
 $('#track').textContent='Проверь музыку и перезапусти start.cmd'
}
$('#skip').onclick=()=>{failures=0;nextTrack()}
$('#music').onclick=()=>{
 if(failures>=playlist.length){failures=0;selectTrack(track)}
 setMusic(!musicOn)
}
selectTrack(0)
function award(n,u){
 points+=n;fx.push({p:pos(u),n,t:0})
 tone(n===10?460+points%190:850)
 if(points>record){record=points;try{localStorage.setItem('courierBest',record)}catch{}}
}
function unit(x,y,d=-1){return {x,y,d,next:d,t:0}}
function spawn(){
 hero=unit(1,1)
 bots=[unit(W-4,1,1),unit(5,H-4,0),unit(W-4,gate,3)]
 // Clyde is the fourth sprite row and joins from level five.
 if(level>=5)bots.push(unit(W-6,H-4,0))
}
function reset(stage=1,retry=false){
 level=stage
 if(retry){points=stagePoints;lives=3}
 else if(stage===1){points=0;lives=3}
 else lives=Math.min(5,lives+1)
 stagePoints=points
 fx=[];chain=0
 map=buildMaze(stage)
 spawn();shield=0;gems=new Set();rings=new Set()
 map.forEach((row,y)=>row.forEach((c,x)=>{
  const k=y*W+x
  if(c==='*')rings.add(k)
  else if(c===' '&&k!==W+1&&k!==exitKey)gems.add(k)
 }))
 total=gems.size
}
function free(u,d){
 if(d<0)return false
 const [x,y]=dirs[d]
 return map[u.y+y][u.x+x]!=='#'
}
function move(u,speed){
 if(!u.t){
 if(u===hero){
 if(free(u,u.next))u.d=u.next
 if(u.y===gate&&u.x===1&&u.next===1){u.x=W-2;u.d=1;tone(300);return}
 else if(u.y===gate&&u.x===W-2&&u.next===3){u.x=1;u.d=3;tone(300);return}
 }
 else{
 const possible=[0,1,2,3].filter(d=>free(u,d)&&d!==(u.d+2)%4)
 if(!possible.length)u.d=(u.d+2)%4
 else{
 const index=bots.indexOf(u),[dx,dy]=dirs[hero.d]||[0,0]
 const lead=index===1?3:index===2?-2:0
 const dist=d=>(shield?-1:1)*(Math.abs(u.x+dirs[d][0]-hero.x-lead*dx)+Math.abs(u.y+dirs[d][1]-hero.y-lead*dy))
 u.d=Math.random()<(.65+.022*level)?possible.sort((a,b)=>dist(a)-dist(b))[0]:possible[Math.floor(Math.random()*possible.length)]
 }
 }
 if(!free(u,u.d))return
 }
 u.t+=speed
 if(u.t>=1){u.x+=dirs[u.d][0];u.y+=dirs[u.d][1];u.t=0}
}
function pos(u){const [x,y]=dirs[u.d]||[0,0];return [(u.x+x*u.t)*40+20,(u.y+y*u.t)*40+20]}
function polygon(x,y,r,n,color,angle=0){
 ctx.fillStyle=color;ctx.beginPath()
 for(let i=0;i<n;i++){
 let a=i*2*Math.PI/n+angle
 ctx.lineTo(x+r*Math.cos(a),y+r*Math.sin(a))
 }
 ctx.fill()
}
// PAC-MAN arcade frames extracted from The Spriters Resource, sheet 52631.
const arcadeSprites=new Image()
arcadeSprites.onload=()=>draw()
arcadeSprites.src='arcade-sprites.png'
const pacRows=[2,1,3,0]
const ghostColumns=[4,2,6,0]
const mouthFrames=[0,1,2,1]
function paintActor(actor,ghostIndex){
 if(!arcadeSprites.complete||!arcadeSprites.naturalWidth)return
 const [x,y]=pos(actor)
 const direction=actor.d<0?3:actor.d
 const time=performance.now()
 let column, row
 if(ghostIndex===undefined){
  column=actor.t>0?mouthFrames[Math.floor(time/80)%mouthFrames.length]:1
  row=pacRows[direction]
 }else{
  const step=Math.floor(time/125)%2
  column=(shield?8:ghostColumns[direction])+step
  row=shield?4:4+ghostIndex
 }
 ctx.save()
 ctx.imageSmoothingEnabled=false
 ctx.drawImage(arcadeSprites,column*16,row*16,16,16,Math.round(x)-18,Math.round(y)-18,36,36)
 ctx.restore()
}
function draw(){
 ctx.clearRect(0,0,W*40,H*40)
 map.forEach((row,y)=>[...row].forEach((c,x)=>{
 if(c==='#'){
 ctx.lineCap='round'
 for(const [a,b] of dirs){
 if(!map[y+b]?.[x+a]||map[y+b][x+a]==='#')continue
 const X=x*40+20+a*20,Y=y*40+20+b*20
 ctx.beginPath()
 ctx.moveTo(X+b*20,Y+a*20);ctx.lineTo(X-b*20,Y-a*20)
 ctx.strokeStyle=wallColor
 ctx.lineWidth=4;ctx.stroke()
 }
 }
 }))
 const t=performance.now()/260
 ctx.font='bold 30px Arial';ctx.fillStyle='#eb85ff'
 ctx.fillText('«',11,gate*40+30);ctx.fillText('»',W*40-29,gate*40+30)
 for(const k of gems)polygon(k%W*40+20,Math.floor(k/W)*40+20,4.7,4,cyan)
 for(const k of rings){
 const x=k%W*40+20,y=Math.floor(k/W)*40+20
 polygon(x,y,14+2*Math.sin(t),12,gold);polygon(x,y,8,12,'#06051a')
 }
 ctx.fillStyle=gems.size?'#80759c':'#43ff96';ctx.font='bold 30px Arial';ctx.fillText('⇥',W*40-73,H*40-50)
 for(const b of bots){
 if(b.wait>0)continue
 const i=bots.indexOf(b)
 paintActor(b,i)
 }
 const [x,y]=pos(hero)
 if(shield){polygon(x,y,20,16,gold);polygon(x,y,17,16,'#080929')}
 paintActor(hero)
 for(const f of fx){
 ctx.globalAlpha=Math.max(0,1-f.t*2)
 ctx.font='bold 18px monospace';ctx.fillStyle=gold
 ctx.fillText('+'+f.n,f.p[0]-12,f.p[1]-10-f.t*55)
 ctx.globalAlpha=1
 }
 const info='Маршрут '+level+'/'+stages+'  •  '+points+' очков  •  Рекорд '+record+'\n◆ '+gems.size+'/'+total+'  •  '+'♥'.repeat(lives)+'  •  Щит '+Math.ceil(shield)+' с'
 if($('#score').textContent!==info)$('#score').textContent=info
 $('#victory').hidden=state!=='won'
 $('#notice').textContent=({ready:'Нажми «Играть» и выбери направление',paused:'Пауза',won:'Поздравляем! Все '+stages+' уровней пройдены. Торт твой!',lost:'Повтори маршрут '+level})[state]||(!gems.size?'Выход открыт!':hero.d<0?'Выбери направление':'')
 $('#go').textContent=({ready:'▶ Играть',paused:'▶ Продолжить',running:'Ⅱ Пауза',lost:'↻ Повторить маршрут'})[state]||'↻ Ещё раз'
}
function tick(dt){
 shield=Math.max(0,shield-dt)
 move(hero,dt*6.3)
 const k=hero.y*W+hero.x
 fx.forEach(f=>f.t+=dt);fx=fx.filter(f=>f.t<.5)
 if(!hero.t&&gems.delete(k))award(10,hero)
 if(!hero.t&&rings.delete(k)){shield=6;chain=0;award(60,hero)}
 if(!hero.t&&!gems.size&&k===exitKey){award(500,hero);if(level===stages)state='won';else reset(level+1);return}
 const [x,y]=pos(hero)
 for(const b of bots){
 if(b.wait>0){b.wait-=dt;continue}
 if(hero.d>=0)move(b,dt*(shield?2.8:3.55+.12*level))
 const [bx,by]=pos(b)
 if(Math.hypot(x-bx,y-by)<27){
 if(shield){award(100*++chain,b);b.wait=5;Object.assign(b,unit(W-4,gate,1));continue}
 tone(130)
 if(--lives===0)state='lost'
 else{spawn();shield=2;chain=0}
 break
 }
 }
}
function frame(now){
 if(state==='running'){tick(Math.min(.04,(now-last)/1000));draw();if(state!=='running')soundtrack()}
 last=now;requestAnimationFrame(frame)
}
function toggle(){
 if(state==='lost')reset(level,true)
 else if(state==='won')reset()
 state=state==='running'?'paused':'running';soundtrack();draw()
}
$('#go').onclick=toggle
function steer(d){
 if(state==='ready')toggle()
 if(state==='running'){
 if(hero.t&&d===(hero.d+2)%4){
 hero.x+=dirs[hero.d][0];hero.y+=dirs[hero.d][1];hero.t=1-hero.t;hero.d=d
 }
 hero.next=d
 }
}
let touch
$('canvas').onpointerdown=e=>{touch=[e.clientX,e.clientY];e.target.setPointerCapture(e.pointerId)}
$('canvas').onpointermove=e=>{
 if(!touch)return
 const dx=e.clientX-touch[0],dy=e.clientY-touch[1]
 if(Math.max(Math.abs(dx),Math.abs(dy))<18)return
 steer(Math.abs(dx)>Math.abs(dy)?(dx>0?3:1):(dy>0?2:0))
 touch=[e.clientX,e.clientY]
}
$('canvas').onpointerup=$('canvas').onpointercancel=()=>touch=null
document.querySelectorAll('[data-dir]').forEach(btn=>btn.onclick=()=>steer(+btn.dataset.dir))
window.addEventListener('keydown',e=>{
 if(e.target.matches('input,textarea')&&e.target!==volume||e.target===volume&&e.code.startsWith('Arrow')||e.ctrlKey||e.altKey||e.metaKey)return
 const r=$('canvas').getBoundingClientRect()
 if(r.bottom<100||r.top>innerHeight-100)return
 const d=['ArrowUp','ArrowLeft','ArrowDown','ArrowRight','KeyW','KeyA','KeyS','KeyD'].indexOf(e.code)
 if(d>=0){e.preventDefault();steer(d%4)}
 if(e.code==='Space'){e.preventDefault();if(!e.repeat)toggle()}
})
function pause(){if(state==='running')toggle()}
window.addEventListener('blur',pause)
new IntersectionObserver(entries=>{if(!entries[0].isIntersecting)pause()}).observe($('canvas'))
reset();draw();requestAnimationFrame(frame)
})()
