
class Lawnmower {
  constructor(row) {
    this.row    = row;
    this.active = false;   // false = sitting idle, true = charging
    this.alive  = true;

    // Idle X = just left of the first grid column
    this.idleX = GRID_ORIGIN_X - 50;

    this.x = this.idleX;
    this.y = GRID_ORIGIN_Y + row * CELL_H + CELL_H / 1.8;

    this.width  = 70;
    this.height = 70;

    this.speed   = 8;
   
  }

  // Called by Enemy when it crosses the house boundary
  activate() {
    if (this.active || !this.alive) return;
    this.active = true;
  }

  update(ctx, enemies) {
    if (!this.alive) return;

 

    if (this.active) {
      this.x += this.speed;

      // Kill any enemy on this row that overlaps
      for (var i = 0; i < enemies.length; i++) {
        var e = enemies[i];
        if (e.state === 'done' || e.state === 'dying' || e.state === 'exploded') continue;
        if (e.row !== this.row) continue;
        var ex = e.position.x, ew = e.width;
        // overlap test
        if (ex < this.x + this.width && ex + ew > this.x) {
          e.triggerExplosionDeath();   // reuse the "flatten" death
          spawnParticles(e.center.x, e.center.y, '#ef9a9a', 12);
        }
      }

      // Off right edge → disappear
      if (this.x > GRID_ORIGIN_X + GRID_COLS * CELL_W + 80) {
        this.alive = false;
      }
    }

    this.draw(ctx);
  }

  draw(ctx) {
    if (!this.alive) return;

    var drawX = this.x;
    var drawY = this.y - this.height / 2;

    

    if (lawnmowerImg.complete && lawnmowerImg.naturalWidth > 0) {
      ctx.drawImage(lawnmowerImg, drawX, drawY, this.width, this.height);
    } else {
      
      ctx.save();
      ctx.restore();
    }
  }
}