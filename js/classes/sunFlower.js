// ═══════════════════════════════════════════════════════════════
//  Sunflower.js
// ═══════════════════════════════════════════════════════════════
class Sunflower {
  constructor({ row, col, sunDropsRef }) {
    this.row  = row;
    this.col  = col;
    this.type = 'sunflower';
    this.def  = PLANT_DEFS.sunflower;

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

    this.sunDropsRef  = sunDropsRef;
    this.sunTimer     = 0;
    this._currentAnim = 'idle';

    this.sprite = new Sprite({
      position : { x: this.position.x, y: this.position.y },
      imageSrc : 'img/sunflower.png',
      frames   : SUN_FLOWER_ANIM.idle,
      scale    : this.def.scale,
      hold     : 6,
    });
  }

  _setAnim(name) {
    if (this._currentAnim === name) return;
    this._currentAnim = name;
    this.sprite.setFrames(SUN_FLOWER_ANIM[name]);
  }

  _produceSun() {
    this.sunDropsRef.push(new SunDrop({
      position: {
        x: this.center.x + (Math.random() - 0.5) * 30,
        y: this.position.y + 10,
      },
      value: 25,
    }));
  }

  update(ctx) {
    if (!this.alive) return;

    this.sprite.position.x = this.position.x;
    this.sprite.position.y = this.position.y;

    this.sunTimer++;
    var glowing = this.sunTimer > this.def.sunRate - 80;
    this._setAnim(glowing ? 'glow' : 'idle');

    if (this.sunTimer >= this.def.sunRate) {
      this.sunTimer = 0;
      this._produceSun();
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