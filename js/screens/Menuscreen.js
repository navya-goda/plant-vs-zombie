

var MenuScreen = (function () {

  // Menu items
  var ITEMS = ['Start Game'];
  var selectedItem = 0;
  var pulse        = 0;
  var helpVisible  = false;
  var credVisible  = false;

  // ── Draw helpers ────────────────────────────────────────────
  function _roundRect(c, x, y, w, h, r) {
    c.beginPath();
    c.moveTo(x+r,y); c.lineTo(x+w-r,y);
    c.quadraticCurveTo(x+w,y,x+w,y+r);
    c.lineTo(x+w,y+h-r);
    c.quadraticCurveTo(x+w,y+h,x+w-r,y+h);
    c.lineTo(x+r,y+h);
    c.quadraticCurveTo(x,y+h,x,y+h-r);
    c.lineTo(x,y+r);
    c.quadraticCurveTo(x,y,x+r,y);
    c.closePath();
  }

  function _drawNightBg() {
    var W = canvas.width, H = canvas.height;
    if (titleBgImage.complete && titleBgImage.naturalWidth > 0) {
      ctx.drawImage(titleBgImage, 0, 0, W, H);
      return;
    }
  }

  function _drawLogo() {
    var W = canvas.width;
    var y = canvas.height * 0.2;
    ctx.save();
    ctx.textBaseline='alphabetic'; ctx.lineJoin='round';
  }

  function _drawMenuItem(label, x, y, w, h, isSelected) {
    ctx.save();
    var glow = isSelected ? (0.6 + Math.sin(pulse)*0.4) : 0;

    // Shadow
    // ctx.fillStyle='rgba(0,0,0,0.2)';
    // _roundRect(ctx,x+1,y+1,w,h,5); ctx.fill();

    // Body gradient
    var bg = ctx.createLinearGradient(x,y,x,y+h);
    if (isSelected) {
      bg.addColorStop(0,'#b8c8d8'); bg.addColorStop(0.5,'#8898a8'); bg.addColorStop(1,'#607080');
    } else {
      bg.addColorStop(0,'#6a7a8a'); bg.addColorStop(0.5,'#4a5a6a'); bg.addColorStop(1,'#384858');
    }
    ctx.fillStyle=bg; _roundRect(ctx,x,y,w,h,10); ctx.fill();

    // Border
    ctx.strokeStyle=isSelected?'#d8e8f8':'#606878'; ctx.lineWidth=isSelected?3:2;
    _roundRect(ctx,x,y,w,h,10); ctx.stroke();

    // Glow
    if (isSelected) { ctx.shadowBlur=18*glow; ctx.shadowColor='rgba(180,220,255,0.9)'; }

    // Arrow indicator
    if (isSelected) {
      ctx.fillStyle='#ffe066';
      ctx.font='bold 26px Changa One,cursive';
      ctx.textAlign='left'; ctx.textBaseline='middle';
      ctx.fillText('▶', x+14, y+h/2);
    }

    // Label
    // ctx.font='bold 32px Changa One,cursive';
    // ctx.textAlign='center'; ctx.textBaseline='middle';
    // ctx.strokeStyle='#001122'; ctx.lineWidth=5; ctx.lineJoin='round';
    // ctx.strokeText(label, x+w/2, y+h/2);
    // ctx.fillStyle=isSelected?'#ffffff':'#aabbc0';
    // ctx.fillText(label, x+w/2, y+h/2);

    ctx.restore();
  }



  // ── Public API ───────────────────────────────────────────────
  function draw() {
    pulse += 0.07;
    var W = canvas.width, H = canvas.height;

    _drawNightBg();
    _drawLogo();

    if (helpVisible)   { _drawHelp();    return; }
    if (credVisible)   { _drawCredits(); return; }

    // Menu panel background
    var panelW=360, panelH=ITEMS.length*80+40;
    var panelX=W/2-panelW/2, panelY=H*0.42;
    ctx.save();
    ctx.fillStyle='rgba(0,0,0,0.48)';
    _roundRect(ctx,panelX-10,panelY-10,panelW+20,panelH+20,14);
    ctx.fill();
    ctx.restore();

    // Draw each menu item
    for (var i=0;i<ITEMS.length;i++) {
      _drawMenuItem(ITEMS[i], panelX, panelY+i*80, panelW, 64, i===selectedItem);
    }
  }

  function onKey(e) {
    if (gameState !== 'menu') return;

    if (helpVisible || credVisible) {
      if (e.key==='Escape'||e.key==='Enter'||e.key===' ') { helpVisible=false; credVisible=false; }
      return;
    }

    if (e.key==='ArrowUp'||e.key==='w'||e.key==='W') {
      selectedItem=(selectedItem-1+ITEMS.length)%ITEMS.length;
    } else if (e.key==='ArrowDown'||e.key==='s'||e.key==='S') {
      selectedItem=(selectedItem+1)%ITEMS.length;
    } else if (e.key==='Enter'||e.key===' ') {
      _select();
    }
  }

  function onClick(cx, cy) {
    if (gameState !== 'menu') return;
    if (helpVisible||credVisible) { helpVisible=false; credVisible=false; return; }

    var W=canvas.width, H=canvas.height;
    var panelW=360, panelH=ITEMS.length*80+40;
    var panelX=W/2-panelW/2, panelY=H*0.42;
    for (var i=0;i<ITEMS.length;i++) {
      var ix=panelX, iy=panelY+i*80, iw=panelW, ih=64;
      if (cx>=ix&&cx<=ix+iw&&cy>=iy&&cy<=iy+ih) {
        selectedItem=i;
        _select();
        return;
      }
    }
  }

  function _select() {
    if (selectedItem===0) {
      // Start Game → go to map select
      gameState='mapSelect';
      MapSelectScreen.reset();
    } else if (selectedItem===1) {
      helpVisible=true;
    } else if (selectedItem===2) {
      credVisible=true;
    }
  }

  function reset() {
    selectedItem=0; pulse=0; helpVisible=false; credVisible=false;
  }

  return { draw:draw, onKey:onKey, onClick:onClick, reset:reset };
}());