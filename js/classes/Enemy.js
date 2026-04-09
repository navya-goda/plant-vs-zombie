// Enemy.js v6
function Enemy(opts) {
  this.row   = opts.row;
  this.wave  = opts.wave || 1;
  this.state = 'walk';
  this.alive = true;
  this.dying = false;
  this.deathDone    = false;
  this._rewardGiven = false;

  // Spawn off right edge
  var startX = GRID_ORIGIN_X + GRID_COLS * CELL_W + 100 + Math.random() * 200;

  // Scale: walk frame is 40×51 px — scale to fill a cell nicely
  this.scale  = 2.7;
  // Drawn size based on walk-frame source dimensions × scale
  this.width  = 40 * this.scale;   // 120 px
  this.height = 51 * this.scale;   // 153 px

  // Anchor zombie so its FEET sit at the bottom of the grid row
  var cellBottom = GRID_ORIGIN_Y + (opts.row + 1) * CELL_H;  // bottom of the cell
  var posY       = cellBottom - this.height;                  // top-left Y so feet hit cell bottom

  this.position = { x: startX, y: posY };
  this.center   = {
    x: this.position.x + this.width  / 2,
    y: this.position.y + this.height / 2,
  };
  this.radius = 40;   // hit radius

  // Stats
  this.health    = 150 + this.wave * 50;
  this.maxHealth = this.health;
  this.baseSpeed = 0.55 + this.wave * 0.07 + Math.random() * 0.2;
  this.speed     = this.baseSpeed;

  this.target         = null;
  this.attackCooldown = 0;
  this.attackDamage   = 30;
  this._headSpawned   = false;

  this.image     = new Image();
  this.image.src = 'img/zombie.png';

  this._anim        = 'walk';
  this._frame       = 0;
  this._elapsed     = 0;
  this._hold        = 5;
  this._playingOnce = false;
  this._onAnimDone  = null;
}

Enemy.prototype._frames = function () {
  return ZOMBIE_ANIM[this._anim] || ZOMBIE_ANIM.walk;
};

Enemy.prototype._setAnim = function (name) {
  if (this._anim === name && !this._playingOnce) return;
  this._anim        = name;
  this._frame       = 0;
  this._elapsed     = 0;
  this._playingOnce = false;
  this._onAnimDone  = null;
};

Enemy.prototype._playOnce = function (name, cb) {
  this._anim        = name;
  this._frame       = 0;
  this._elapsed     = 0;
  this._playingOnce = true;
  this._onAnimDone  = cb || null;
};

Enemy.prototype._tickAnim = function () {
  this._elapsed++;
  if (this._elapsed % this._hold !== 0) return;
  var frames = this._frames();
  this._frame++;
  if (this._frame >= frames.length) {
    if (this._playingOnce) {
      this._frame = frames.length - 1;
      if (this._onAnimDone) {
        var cb = this._onAnimDone;
        this._onAnimDone  = null;
        this._playingOnce = false;
        cb();
      }
    } else {
      this._frame = 0;
    }
  }
};

Enemy.prototype._drawSprite = function (ctx) {
  if (!this.image.complete || !this.image.naturalWidth) return;
  var frames = this._frames();
  if (!frames || !frames.length) return;
  var f = frames[this._frame] || frames[0];
  ctx.drawImage(
    this.image,
    f.x, f.y, f.width, f.height,
    this.position.x, this.position.y,
    f.width * this.scale, f.height * this.scale
  );
};

Enemy.prototype.takeDamage = function (amount) {
  if (this.state !== 'walk' && this.state !== 'eat') return;
  this.health -= amount;
};

Enemy.prototype.triggerExplosionDeath = function () {
  if (this.state === 'dying' || this.state === 'exploded' || this.state === 'done') return;
  this.state = 'exploded';
  this.alive = false;
  this.dying = true;
  var self = this;
  this._playOnce('after_explosion', function () {
    self.state     = 'done';
    self.deathDone = true;
  });
};

Enemy.prototype._startDie = function () {
  this.alive = false;
  this.dying = true;
  this.state = 'dying';
  var self = this;
  this._playOnce('die', function () {
    if (!self._headSpawned) {
      self._headSpawned = true;
      flyingHeads.push(new ZombieHead(self.center.x, self.center.y));
    }
    self.state     = 'done';
    self.deathDone = true;
  });
};

Enemy.prototype.update = function (ctx, plants) {
  // ── Death / exploded animations ───────────────────────────────
  if (this.state === 'dying' || this.state === 'exploded') {
    this._tickAnim();
    this._drawSprite(ctx);
    return null;
  }
  if (this.state === 'done') return null;

  // ── Find blocking plant on same row ──────────────────────────
  this.target = null;
  for (var i = 0; i < plants.length; i++) {
    var p = plants[i];
    if (!p.alive || p.row !== this.row) continue;
    // Overlap: plant right edge is ahead of zombie left edge
    var pRight = p.position.x + p.width;
    if (pRight >= this.position.x - 4 && p.position.x < this.position.x + this.width) {
      this.target = p;
      break;
    }
  }

  // ── Move or eat ───────────────────────────────────────────────
  if (this.target) {
    this._setAnim('eat');
    this.attackCooldown--;
    if (this.attackCooldown <= 0) {
      this.attackCooldown       = 90;
      this.target.health       -= this.attackDamage;
      spawnParticles(this.target.center.x, this.target.center.y, '#ef9a9a', 5);
      if (this.target.health <= 0) {
        this.target.alive = false;
        this.target       = null;
        this.state        = 'walk';
      }
    }
  } else {
    this._setAnim('walk');
    this.position.x -= this.speed;
  }

  // ── Health-triggered death ────────────────────────────────────
  if (this.health <= 0 && this.state !== 'dying') {
    this._startDie();
    return null;
  }

  // ── Update centre ─────────────────────────────────────────────
  this.center.x = this.position.x + this.width  / 2;
  this.center.y = this.position.y + this.height / 2;

  // ── Draw ──────────────────────────────────────────────────────
  this._tickAnim();
  this._drawSprite(ctx);
  if (this.health < this.maxHealth) this._drawHealthBar(ctx);

  // ── Reached left boundary of lawn → trigger lawnmower check ──
  // "reached" when zombie crosses the LEFT edge of column 0
  if (this.position.x + this.width < GRID_ORIGIN_X) {
    return 'reached';
  }
  return null;
};

Enemy.prototype._drawHealthBar = function (ctx) {
  var bw  = 54;
  var bh  = 6;
  var bx  = this.position.x + (this.width - bw) / 2;
  var by  = this.position.y - 12;
  var pct = Math.max(0, this.health / this.maxHealth);
  ctx.fillStyle = 'rgba(0,0,0,0.55)';
  ctx.fillRect(bx - 1, by - 1, bw + 2, bh + 2);
  ctx.fillStyle = '#333';
  ctx.fillRect(bx, by, bw, bh);
  ctx.fillStyle = pct > 0.5 ? '#4caf50' : pct > 0.25 ? '#ff9800' : '#f44336';
  ctx.fillRect(bx, by, bw * pct, bh);
};

// ── ZombieHead (flies off when zombie dies) ───────────────────
function ZombieHead(x, y) {
  this.x   = x;
  this.y   = y;
  this.vx  = -2 - Math.random() * 2;
  this.vy  = -6 - Math.random() * 3;
  this.gravity   = 0.28;
  this.spin      = 0;
  this.spinSpeed = (Math.random() - 0.5) * 0.28;
  this.alive  = true;
  this.alpha  = 1;
  this.image  = new Image();
  this.image.src = 'img/zombie.png';
  this.frame  = ZOMBIE_ANIM.zombie_head[0];
  this.scale  = 3.0;
}
ZombieHead.prototype.update = function (ctx) {
  if (!this.alive) return;
  this.x   += this.vx;
  this.y   += this.vy;
  this.vy  += this.gravity;
  this.spin += this.spinSpeed;
  this.alpha -= 0.014;
  if (this.alpha <= 0 || this.y > GRID_ORIGIN_Y + GRID_ROWS * CELL_H + 80) {
    this.alive = false;
    return;
  }
  if (!this.image.complete || !this.frame) return;
  var f = this.frame;
  ctx.save();
  ctx.globalAlpha = Math.max(0, this.alpha);
  ctx.translate(this.x, this.y);
  ctx.rotate(this.spin);
  ctx.drawImage(
    this.image,
    f.x, f.y, f.width, f.height,
    -f.width * this.scale / 2, -f.height * this.scale / 2,
    f.width * this.scale, f.height * this.scale
  );
  ctx.restore();
};