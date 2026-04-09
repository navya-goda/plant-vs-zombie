// ═══════════════════════════════════════════════════════════════
//  SunDrop.js
// ═══════════════════════════════════════════════════════════════
class SunDrop {
  constructor({ position, value }) {
    this.x        = position.x;
    this.y        = position.y;
    this.targetY  = position.y + 55 + Math.random() * 50;
    this.value    = value || 25;
    this.radius   = 22;
    this.alive    = true;
    this.vy       = 0.6;
    this.falling  = true;
    this.pulse    = Math.random() * Math.PI * 2;
    this.age      = 0;
    this.lifespan = 500;

    this.img = new Image();
    this.img.src = 'img/sundrop.png';
  }

  containsPoint(mx, my) {
    if (!this.alive) return false;
    return Math.hypot(mx - this.x, my - this.y) <= this.radius + 10;
  }

  draw(ctx) {
    if (!this.alive) return;
    const r     = this.radius + Math.sin(this.pulse) * 2;
    const alpha = this.age > this.lifespan - 60 ? (this.lifespan - this.age) / 60 : 1;

    ctx.save();
    ctx.globalAlpha = alpha;

    // Glow
    const halo = ctx.createRadialGradient(this.x, this.y, 0, this.x, this.y, r * 2.2);
    halo.addColorStop(0,   'rgba(253,216,53,0.55)');
    halo.addColorStop(0.5, 'rgba(253,216,53,0.15)');
    halo.addColorStop(1,   'rgba(253,216,53,0)');
    ctx.fillStyle = halo;
    ctx.beginPath(); ctx.arc(this.x, this.y, r * 2.2, 0, Math.PI * 2); ctx.fill();

    // Sun image or fallback circle
    if (this.img.complete && this.img.naturalWidth > 0) {
      ctx.drawImage(this.img, this.x - r, this.y - r, r * 2, r * 2);
    } else {
      ctx.fillStyle = '#fdd835';
      ctx.beginPath(); ctx.arc(this.x, this.y, r, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#fff176';
      ctx.beginPath(); ctx.arc(this.x - r*0.2, this.y - r*0.2, r*0.45, 0, Math.PI*2); ctx.fill();
    }

    // Rays
    ctx.strokeStyle = '#f9a825'; ctx.lineWidth = 2; ctx.lineCap = 'round';
    for (let i = 0; i < 8; i++) {
      const a = i*(Math.PI/4) + this.pulse*0.5;
      ctx.beginPath();
      ctx.moveTo(this.x + Math.cos(a)*(r+3), this.y + Math.sin(a)*(r+3));
      ctx.lineTo(this.x + Math.cos(a)*(r+9), this.y + Math.sin(a)*(r+9));
      ctx.stroke();
    }

    // "+25" label
    ctx.fillStyle = '#5d4037';
    ctx.font = `bold ${Math.round(r*0.68)}px Changa One,cursive`;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('+' + this.value, this.x, this.y + 1);

    ctx.restore();
  }

  update(ctx) {
    if (!this.alive) return;
    this.pulse += 0.12;
    this.age++;

    if (this.falling) {
      this.vy = Math.min(this.vy + 0.08, 4);
      this.y += this.vy;
      if (this.y >= this.targetY) { this.y = this.targetY; this.falling = false; }
    }

    if (this.age >= this.lifespan) { this.alive = false; return; }
    this.draw(ctx);
  }
}