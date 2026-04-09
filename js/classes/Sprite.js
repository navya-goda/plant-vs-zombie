// ═══════════════════════════════════════════════════════════════
//  Sprite.js
// ═══════════════════════════════════════════════════════════════
class Sprite {
  constructor({ position, imageSrc, frames, scale, hold }) {
    this.position     = { x: position ? position.x : 0, y: position ? position.y : 0 };
    this.scale        = scale || 1;
    this.hold         = hold  || 6;
    this.frames       = frames || [];
    this.currentFrame = 0;
    this.elapsed      = 0;
    this.image        = new Image();
    this.image.src    = imageSrc || '';
    this._onDoneOnce  = null;   // callback fired once when last frame reached
  }

  draw(ctx) {
    if (!this.image.complete || this.image.naturalWidth === 0) return;
    if (this.frames.length === 0) {
      ctx.drawImage(this.image,
        this.position.x, this.position.y,
        this.image.naturalWidth  * this.scale,
        this.image.naturalHeight * this.scale);
      return;
    }
    var f = this.frames[this.currentFrame];
    if (!f) return;
    ctx.drawImage(this.image,
      f.x, f.y, f.width, f.height,
      this.position.x, this.position.y,
      f.width * this.scale, f.height * this.scale);
  }

  // advance frame; returns true if the animation just completed a full cycle
  update(ctx) {
    this.draw(ctx);
    this.elapsed++;
    var done = false;
    if (this.elapsed % this.hold === 0 && this.frames.length > 0) {
      this.currentFrame++;
      if (this.currentFrame >= this.frames.length) {
        this.currentFrame = 0;
        done = true;
        if (this._onDoneOnce) { this._onDoneOnce(); this._onDoneOnce = null; }
      }
    }
    return done;
  }

  // play frames once, stop on last frame, call cb when finished
  playOnce(newFrames, cb) {
    this.frames       = newFrames;
    this.currentFrame = 0;
    this.elapsed      = 0;
    this._onDoneOnce  = cb || null;
  }

  setFrames(newFrames) {
    if (this.frames === newFrames) return;
    this.frames       = newFrames;
    this.currentFrame = 0;
    this.elapsed      = 0;
  }
}