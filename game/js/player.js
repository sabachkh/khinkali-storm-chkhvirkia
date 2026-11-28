export class Player {
  constructor(width, height) {
    this.width = 104; this.height = 20; this.x = (width - this.width) / 2;
    this.y = height - 42; this.speed = 510; this.boundary = width;
  }
  update(dt, direction) {
    this.x = Math.max(0, Math.min(this.boundary - this.width, this.x + direction * this.speed * dt));
  }
  catches(item, previousY) {
    return item.x + item.radius >= this.x && item.x - item.radius <= this.x + this.width &&
      previousY - item.radius <= this.y + this.height && item.y + item.radius >= this.y;
  }
  draw(ctx) {
    const cx = this.x + this.width / 2, cy = this.y + 7;
    ctx.save(); ctx.translate(cx, cy);
    ctx.fillStyle = '#0005'; ctx.beginPath(); ctx.ellipse(0, 12, 56, 12, 0, 0, Math.PI*2); ctx.fill();
    ctx.fillStyle = '#a98456'; ctx.beginPath(); ctx.ellipse(0, 4, 52, 15, 0, 0, Math.PI*2); ctx.fill();
    ctx.fillStyle = '#f5e2b1'; ctx.strokeStyle = '#fff0c5'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(0, 0, 52, 13, 0, 0, Math.PI*2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#aa895c'; ctx.beginPath(); ctx.ellipse(0, 0, 39, 7, 0, 0, Math.PI*2); ctx.fill();
    ctx.strokeStyle = '#d9b478'; ctx.beginPath(); ctx.ellipse(0, 0, 43, 9, 0, 0, Math.PI*2); ctx.stroke(); ctx.restore();
  }
}
