export const TYPES = Object.freeze({
  normal: { points: 10, speed: 1, radius: 23, color: '#f1ddad' },
  gold: { points: 50, speed: 1.4, radius: 21, color: '#f4c357' },
  pepper: { points: 0, speed: 1.12, radius: 19, color: '#eb735f' },
  herb: { points: 0, speed: .9, radius: 19, color: '#9dd18a' },
});
export function spawnItem(width, random = Math.random) {
  const chance = random();
  const type = chance < .08 ? 'gold' : chance < .33 ? 'pepper' : chance < .39 ? 'herb' : 'normal';
  const spec = TYPES[type];
  return { type, x: spec.radius + random() * (width - spec.radius * 2), y: -spec.radius, radius: spec.radius, drift: random()*Math.PI*2 };
}
export function advanceItem(item, dt, level, slowed) {
  const previousY = item.y;
  item.y += (145 + 32 * (level - 1)) * TYPES[item.type].speed * (slowed ? .55 : 1) * dt;
  return previousY;
}
function dumpling(ctx, gold) {
  const gradient=ctx.createLinearGradient(0,-23,0,20);gradient.addColorStop(0,gold?'#ffeb99':'#fff0c7');gradient.addColorStop(1,gold?'#c8892f':'#c5a16c');
  ctx.fillStyle=gradient;ctx.strokeStyle=gold?'#aa7020':'#927047';ctx.lineWidth=1.5;
  ctx.beginPath();ctx.moveTo(-5,-22);ctx.quadraticCurveTo(0,-26,5,-22);ctx.lineTo(6,-13);ctx.bezierCurveTo(8,-8,26,1,22,11);ctx.quadraticCurveTo(17,22,0,22);ctx.quadraticCurveTo(-17,22,-22,11);ctx.bezierCurveTo(-26,1,-8,-8,-6,-13);ctx.closePath();ctx.fill();ctx.stroke();
  ctx.beginPath();for(const d of [-1,-.38,.38,1]){ctx.moveTo(d*4,-13);ctx.quadraticCurveTo(d*14,1,d*12,15);}ctx.strokeStyle=gold?'#ab7725':'#aa8251';ctx.stroke();
  if(gold){ctx.fillStyle='#fff3a0';ctx.font='15px sans-serif';ctx.fillText('✦',13,-12);}
}
export function drawItem(ctx,item) {
  ctx.save();ctx.translate(item.x,item.y);ctx.rotate(Math.sin(item.y/80+item.drift)*.16);
  if(item.type==='normal'||item.type==='gold') dumpling(ctx,item.type==='gold');
  else if(item.type==='pepper') {ctx.fillStyle='#e96148';ctx.strokeStyle='#8e392e';ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(5,-17);ctx.bezierCurveTo(30,-16,17,15,-20,20);ctx.bezierCurveTo(-2,8,-4,-2,0,-11);ctx.closePath();ctx.fill();ctx.stroke();ctx.strokeStyle='#a4c882';ctx.lineWidth=4;ctx.lineCap='round';ctx.beginPath();ctx.moveTo(8,-16);ctx.quadraticCurveTo(8,-24,15,-25);ctx.stroke();}
  else {ctx.fillStyle='#76a967';ctx.strokeStyle='#bce19d';ctx.lineWidth=1.3;ctx.beginPath();ctx.moveTo(-12,-17);ctx.lineTo(12,-17);ctx.lineTo(9,18);ctx.quadraticCurveTo(0,24,-9,18);ctx.closePath();ctx.fill();ctx.stroke();ctx.fillStyle='#e8f4ba';ctx.fillRect(-8,-24,16,6);ctx.fillStyle='#d5e6a4';ctx.fillRect(-8,-7,16,15);ctx.fillStyle='#476b43';ctx.font='bold 10px sans-serif';ctx.textAlign='center';ctx.fillText('T',0,4);}
  ctx.restore();
}
