// ═══════════════════════════════════════════════════════════════
//  CherryBomb.js  –  fuse → exploding anim → explosion anim → done
// ═══════════════════════════════════════════════════════════════
class CherryBomb {
  constructor({ row, col, enemiesRef, particlesRef, explosionsRef, onExplode }) {
    this.row  = row;
    this.col  = col;
    this.type = 'cherrybomb';
    this.def  = PLANT_DEFS.cherrybomb;

    this.position = {
      x: GRID_ORIGIN_X + col * CELL_W,
      y: GRID_ORIGIN_Y + row * CELL_H,
    };
    this.width  = CELL_W;
    this.height = CELL_H;
    this.center = {
      x: this.position.x + this.width  / 2,
      y: this.position.y + this.height / 2,
    };

    this.health = 1;
    this.alive  = true;

    this.enemiesRef    = enemiesRef;
    this.particlesRef  = particlesRef;
    this.explosionsRef = explosionsRef;
    this.onExplode     = onExplode || function(){};

    // State: 'fuse' | 'exploding' | 'explosion' | 'done'
    this._state     = 'fuse';
    this.fuseTimer  = 120;   // 2 s
    this.fusePulse  = 0;

    this.EXPLODE_RADIUS = CELL_W * 1.65;

    // Bomb image (the cherry bomb sprite sheet)
    this.image = new Image();
    this.image.src = 'img/cherrybomb.png';

    // Frames for each phase
    this._frame   = 0;
    this._elapsed = 0;
    this._hold    = 4;

    // Scale for displaying during fuse (use seed_packet frame as preview size)
    this.scale = this.def.scale;
  }

  // ── draw the current frame ────────────────────────────────────
  _drawFrame(ctx, frames, cx, cy, extraScale) {
    if (!this.image.complete || this.image.naturalWidth === 0) return;
    extraScale = extraScale || 1;
    if (!frames || frames.length === 0) {
      // Full image centred on cx,cy
      var iw = this.image.naturalWidth  * this.scale * extraScale;
      var ih = this.image.naturalHeight * this.scale * extraScale;
      ctx.drawImage(this.image, cx - iw/2, cy - ih/2, iw, ih);
      return;
    }
    var f = frames[this._frame] || frames[frames.length - 1];
    var w = f.width  * this.scale * extraScale;
    var h = f.height * this.scale * extraScale;
    ctx.drawImage(this.image, f.x, f.y, f.width, f.height, cx - w/2, cy - h/2, w, h);
  }

  _advanceFrame(frames) {
    this._elapsed++;
    if (this._elapsed % this._hold !== 0) return false;
    this._frame++;
    if (this._frame >= frames.length) {
      this._frame = frames.length - 1;
      return true;   // animation finished
    }
    return false;
  }

  // ── update ────────────────────────────────────────────────────
  update(ctx) {
    if (this._state === 'done') return;

    var cx = this.center.x;
    var cy = this.center.y;
    this.fusePulse += 0.2;

    if (this._state === 'fuse') {
      this.fuseTimer--;

      // Bounce using full-image with a slight bob
      var bob = Math.abs(Math.sin(this.fusePulse)) * 6;
      if (this.image.complete && this.image.naturalWidth > 0) {
        // Use seed_packet frame as the "resting" bomb image
        var sf = CHERRY_BOMB_ANIM.seed_packet[0];
        var sw = sf.width  * 3.2;
        var sh = sf.height * 3.2;
        ctx.drawImage(this.image, sf.x, sf.y, sf.width, sf.height,
          cx - sw/2, cy - sh/2 - bob, sw, sh);
      }

      // Fuse label
      var secsLeft = Math.ceil(this.fuseTimer / 60);
      var pulse    = 0.6 + Math.sin(this.fusePulse * 5) * 0.4;
      ctx.save();
      ctx.globalAlpha  = pulse;
      ctx.fillStyle    = secsLeft <= 1 ? '#f44336' : '#ff9800';
      ctx.font         = 'bold 16px Changa One,cursive';
      ctx.textAlign    = 'center';
      ctx.textBaseline = 'middle';
      ctx.shadowBlur   = 8;
      ctx.shadowColor  = ctx.fillStyle;
      ctx.fillText('BOOM ' + secsLeft + 's', cx, this.position.y - 16);
      ctx.restore();

      if (this.fuseTimer <= 0) {
        this._state   = 'exploding';
        this._frame   = 0;
        this._elapsed = 0;
        // Damage enemies NOW
        this._damageEnemies();
        this.onExplode(cx, cy);
      }
      return;
    }

    if (this._state === 'exploding') {
      this._drawFrame(ctx, CHERRY_BOMB_ANIM.exploding, cx, cy, 2.5);
      var done = this._advanceFrame(CHERRY_BOMB_ANIM.exploding);
      if (done) {
        this._state   = 'explosion';
        this._frame   = 0;
        this._elapsed = 0;
        this.alive    = false;   // tile freed by onExplode already
      }
      return;
    }

    if (this._state === 'explosion') {
      this._drawFrame(ctx, CHERRY_BOMB_ANIM.explosion, cx, cy, 3.0);
      var done2 = this._advanceFrame(CHERRY_BOMB_ANIM.explosion);
      if (done2) {
        this._state = 'done';
      }
      return;
    }
  }

  _damageEnemies() {
    var cx = this.center.x, cy = this.center.y;
    var R  = this.EXPLODE_RADIUS;
    for (var i = 0; i < this.enemiesRef.length; i++) {
      var e = this.enemiesRef[i];
      if (e.state === 'done') continue;
      if (Math.hypot(e.center.x - cx, e.center.y - cy) < R + 60) {
        // Use the special explosion-death path which plays after_explosion anim
        e.triggerExplosionDeath();
      }
    }

    // Visual ring particles
    for (var j = 0; j < 60; j++) {
      var angle = Math.random() * Math.PI * 2;
      var spd   = 3 + Math.random() * 10;
      this.particlesRef.push({
        x:cx, y:cy,
        vx: Math.cos(angle)*spd, vy: Math.sin(angle)*spd - 4,
        life:30+Math.random()*20, maxLife:50,
        r:3+Math.random()*5,
        color:['#ff6f00','#ffd600','#f44336','#ff8f00','#fff176'][Math.floor(Math.random()*5)],
      });
    }
  }
}