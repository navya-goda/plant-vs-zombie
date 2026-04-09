// ═══════════════════════════════════════════════════════════════
//  Projectile.js  –  animated pea using PEA_SHOOTER_ANIM.pea frames
// ═══════════════════════════════════════════════════════════════
class Projectile {
  constructor({ position, row, enemiesRef }) {
    this.position   = { x: position.x, y: position.y };
    this.row        = row;
    this.enemiesRef = enemiesRef;
    this.speed      = 7;
    this.damage     = 20;
    this.radius     = 9;
    this.alive      = true;

    // Use the animated pea frames (4 frames spinning)
    this.sprite = new Sprite({
      position : { x: this.position.x, y: this.position.y },
      imageSrc : 'img/plant.png',
      frames   : PEA_SHOOTER_ANIM.pea,
      scale    : 2.2,
      hold     : 3,
    });
  }

  update(ctx) {
    if (!this.alive) return;

    this.position.x      += this.speed;
    this.sprite.position.x = this.position.x - 20;
    this.sprite.position.y = this.position.y - 26;

    // Hit detection
    for (var i = 0; i < this.enemiesRef.length; i++) {
      var e = this.enemiesRef[i];
      if (!e.alive || e.dying) continue;
      if (e.row !== this.row) continue;
      var dx = e.center.x - this.position.x;
      var dy = e.center.y - this.position.y;
      if (Math.hypot(dx, dy) < e.radius + this.radius) {
        e.takeDamage(this.damage);
        this.alive = false;
        spawnParticles(this.position.x, this.position.y, '#a5d6a7', 6);
        break;
      }
    }

    if (this.position.x > GRID_ORIGIN_X + GRID_COLS * CELL_W + 80) {
      this.alive = false;
    }
    if (this.alive) this.sprite.update(ctx);
  }
}