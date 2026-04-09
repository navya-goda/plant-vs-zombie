// ═══════════════════════════════════════════════════════════════
//  Plant.js  –  Peashooter
// ═══════════════════════════════════════════════════════════════
class Plant {
  constructor({ row, col, type, enemiesRef, projectilesRef }) {
    this.row  = row;
    this.col  = col;
    this.type = type || 'peashooter';
    this.def  = PLANT_DEFS[this.type];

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

    this.health    = this.def.maxHealth;
    this.maxHealth = this.def.maxHealth;
    this.alive     = true;

    this.enemiesRef     = enemiesRef;
    this.projectilesRef = projectilesRef;
    this.fireCooldown   = 12;
    this._currentAnim   = 'idle';

    this.sprite = new Sprite({
      position : { x: this.position.x, y: this.position.y },
      imageSrc : this.def.imageSrc,
      frames   : PEA_SHOOTER_ANIM.idle,
      scale    : this.def.scale,
      hold     : 5,
    });
  }

  _setAnim(name) {
    if (this._currentAnim === name) return;
    this._currentAnim = name;
    this.sprite.setFrames(PEA_SHOOTER_ANIM[name]);
  }

  _findTarget() {
    for (var i = 0; i < this.enemiesRef.length; i++) {
      var e = this.enemiesRef[i];
      if (e.state !== 'walk' && e.state !== 'eat') continue;
      if (e.row !== this.row) continue;
      if (e.center.x > this.center.x - 30) return e;
    }
    return null;
  }

  update(ctx) {
    if (!this.alive) return;

    this.sprite.position.x = this.position.x;
    this.sprite.position.y = this.position.y;

    var target = this._findTarget();
    this._setAnim(target ? 'shoot' : 'idle');

    if (target) {
      this.fireCooldown--;
      if (this.fireCooldown <= 0) {
        this.fireCooldown = this.def.fireRate;
        this.projectilesRef.push(new Projectile({
          position   : { x: this.center.x + 22, y: this.center.y - 4 },
          row        : this.row,
          enemiesRef : this.enemiesRef,
        }));
      }
    } else {
      if (this.fireCooldown > 12) this.fireCooldown = 12;
    }

    this.sprite.update(ctx);
    if (this.health < this.maxHealth) this._drawHealthBar(ctx);
  }

  _drawHealthBar(ctx) {
    var bw = this.width - 10, bh = 5;
    var bx = this.position.x + 5, by = this.position.y - 9;
    var pct= Math.max(0, this.health / this.maxHealth);
    ctx.fillStyle = '#111'; ctx.fillRect(bx,by,bw,bh);
    ctx.fillStyle = pct>0.5?'#4caf50':pct>0.25?'#ff9800':'#f44336';
    ctx.fillRect(bx,by,bw*pct,bh);
  }
}