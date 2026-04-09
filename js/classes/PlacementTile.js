// ═══════════════════════════════════════════════════════════════
//  PlacementTile.js
// ═══════════════════════════════════════════════════════════════
class PlacementTile {
  constructor({ row, col }) {
    this.row  = row;
    this.col  = col;
    this.x    = GRID_ORIGIN_X + col * CELL_W;
    this.y    = GRID_ORIGIN_Y + row * CELL_H;
    this.w    = CELL_W;
    this.h    = CELL_H;
    this.isOccupied = false;
    this.isHovered  = false;
  }

  containsPoint(px, py) {
    return px >= this.x && px < this.x + this.w &&
           py >= this.y && py < this.y + this.h;
  }

  draw(ctx, canAfford) {
    if (!this.isHovered) return;
    ctx.save();
    if (this.isOccupied) {
      ctx.fillStyle   = 'rgba(220,50,50,0.32)';
      ctx.strokeStyle = 'rgba(220,50,50,0.85)';
    } else if (!canAfford) {
      ctx.fillStyle   = 'rgba(255,140,0,0.28)';
      ctx.strokeStyle = 'rgba(255,140,0,0.75)';
    } else {
      ctx.fillStyle   = 'rgba(100,220,60,0.30)';
      ctx.strokeStyle = 'rgba(139,195,74,0.90)';
    }
    ctx.lineWidth = 3.5;
    ctx.fillRect  (this.x,   this.y,   this.w,   this.h);
    ctx.strokeRect(this.x+1, this.y+1, this.w-2, this.h-2);
    ctx.restore();
  }
}