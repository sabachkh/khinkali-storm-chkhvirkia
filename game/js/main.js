import { Player } from './player.js';
import { TYPES, spawnItem, advanceItem, drawItem } from './items.js';
import { LeaderboardUI } from './ui.js';
import { api } from './api.js';

const ui = new LeaderboardUI(api);
const canvas = document.getElementById('canvas');
const ctx = canvas.getContext('2d');
const W = canvas.width, H = canvas.height;
const keys = new Set();
const left = ['ArrowLeft','KeyA'], right = ['ArrowRight','KeyD'];
let player, items, effects, state, frame, lastTime, spawnTimer, name;
let mode = 'menu';
const direction = () => Number(right.some(k=>keys.has(k))) - Number(left.some(k=>keys.has(k)));
const levelFor = score => Math.floor(score / 200) + 1;
const multiplierFor = streak => Math.min(3, 1 + Math.floor(streak / 3));

function start(playerName) {
  name = playerName; player = new Player(W,H); items=[];effects=[];
  state={score:0,lives:3,level:1,streak:0,slow:0};
  keys.clear();spawnTimer=.25;lastTime=0;mode='playing';
  ui.show('play');ui.setPaused(false);ui.update(state,multiplierFor(0));
  draw();cancelAnimationFrame(frame);frame=requestAnimationFrame(loop);
}
function addEffect(item,text,color) {effects.push({x:item.x,y:Math.min(item.y,player.y-18),text,color,age:0});}
function catchItem(item) {
  const spec=TYPES[item.type];
  if(item.type==='pepper'){state.lives--;state.streak=0;addEffect(item,'−1 ♥',spec.color);}
  else if(item.type==='herb'){state.slow=5;addEffect(item,'SLOW · 5s',spec.color);}
  else {const earned=spec.points*multiplierFor(state.streak);state.score+=earned;state.streak++;addEffect(item,`+${earned}`,spec.color);state.level=levelFor(state.score);}
}
function update(dt) {
  state.slow=Math.max(0,state.slow-dt);player.update(dt,direction());
  spawnTimer-=dt;
  if(spawnTimer<=0){items.push(spawnItem(W));spawnTimer=Math.max(.27,.84-(state.level-1)*.055);}
  const survivors=[];
  for(const item of items){
    const before=advanceItem(item,dt,state.level,state.slow>0);
    if(player.catches(item,before)){catchItem(item);if(state.lives===0){finish();return;}}
    else if(item.y-item.radius>H){if(item.type==='normal'||item.type==='gold')state.streak=0;}
    else survivors.push(item);
  }
  items=survivors;effects=effects.filter(e=>(e.age+=dt)<.8);ui.update(state,multiplierFor(state.streak));
}
function draw() {
  const grad=ctx.createLinearGradient(0,0,0,H);grad.addColorStop(0,'#243326');grad.addColorStop(1,'#172219');ctx.fillStyle=grad;ctx.fillRect(0,0,W,H);
  ctx.strokeStyle='#b3c39a12';ctx.lineWidth=1;for(let x=20;x<W;x+=40){ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,H);ctx.stroke();}for(let y=20;y<H;y+=40){ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(W,y);ctx.stroke();}
  ctx.fillStyle='#d6e0b90b';ctx.textAlign='center';ctx.font='bold 76px sans-serif';ctx.fillText('KHINKALI',W/2,H/2-5);ctx.font='bold 45px sans-serif';ctx.fillText('STORM',W/2,H/2+45);
  ctx.fillStyle='#b0bf9220';ctx.fillRect(0,player.y+25,W,2);
  for(const item of items)drawItem(ctx,item);player.draw(ctx);
  for(const e of effects){ctx.save();ctx.globalAlpha=1-e.age/.8;ctx.fillStyle=e.color;ctx.font='bold 20px sans-serif';ctx.textAlign='center';ctx.fillText(e.text,e.x,e.y-35*e.age);ctx.restore();}
}
function loop(now){if(mode!=='playing')return;const dt=lastTime?Math.min((now-lastTime)/1000,.04):0;lastTime=now;update(dt);if(mode==='playing'){draw();frame=requestAnimationFrame(loop);}}
function finish(){mode='over';keys.clear();cancelAnimationFrame(frame);ui.update(state,multiplierFor(state.streak));ui.finish(name,state.score);}
function togglePause(){
  if(mode==='playing'){mode='paused';keys.clear();cancelAnimationFrame(frame);ui.setPaused(true);}
  else if(mode==='paused'){mode='playing';lastTime=0;ui.setPaused(false);frame=requestAnimationFrame(loop);}
}
window.addEventListener('keydown',e=>{if(!['playing','paused'].includes(mode))return;if([...left,...right,'KeyP','Escape'].includes(e.code))e.preventDefault();if(['KeyP','Escape'].includes(e.code)&&!e.repeat){togglePause();return;}if(mode==='playing'&&[...left,...right].includes(e.code))keys.add(e.code);});
window.addEventListener('keyup',e=>keys.delete(e.code));window.addEventListener('blur',()=>{keys.clear();if(mode==='playing')togglePause();});
for(const button of document.querySelectorAll('[data-direction]')){const key=button.dataset.direction==='left'?'ArrowLeft':'ArrowRight';button.addEventListener('pointerdown',e=>{if(mode==='playing'){button.setPointerCapture(e.pointerId);keys.add(key);}});for(const event of ['pointerup','pointercancel','lostpointercapture'])button.addEventListener(event,()=>keys.delete(key));}
ui.bind({start,restart:()=>start(name),menu:()=>{mode='menu';keys.clear();ui.show('menu');},pause:togglePause});
ui.show('menu');
