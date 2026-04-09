// ═══════════════════════════════════════════════════════════════
//  MapSelectScreen.js v8
//  State: 'mapSelect'
//  Keyboard left/right to browse maps, Enter to confirm.
// ═══════════════════════════════════════════════════════════════

var MapSelectScreen = (function () {

  // Each map definition
  // imageSrc: the pvzmap image to load as background during gameplay
  // preview : a colour used as a tinted preview card when no screenshot exists
  var MAPS = [
    {
      name       : 'Day Lawn',
      description: 'A sunny suburban garden.\nZombies are weak but plentiful.',
      imageSrc   : 'img/daymap.png',
      previewSrc : 'img/daymap.png',
      tint       : '#4a9932',
      difficulty : 1,
    },
    {
      name       : 'Night Lawn',
      description: 'Darker, harder zombies emerge.\nSunflowers shine in the dark.',
      imageSrc   : 'img/nightmap.png',
      previewSrc : 'img/nightmap.png',
      tint       : '#1a1a4a',
      difficulty : 2,
    },
    {
      name       : 'Fog Garden',
      description: 'Vision is limited.\nOnly nearby zombies are visible.',
      imageSrc   : 'img/greatwalldaymap.png',
      previewSrc : 'img/greatwalldaymap.png',
      tint       : '#2a3a2a',
      difficulty : 3,
      
    },
    {
      name       : 'Fog Garden',
      description: 'Vision is limited.\nOnly nearby zombies are visible.',
      imageSrc   : 'img/greatwallnightmap.png',
      previewSrc : 'img/greatwallnightmap.png',
      tint       : '#2a3a2a',
      difficulty : 3,
      
    },
   
   
  
  ];

  var current = 0;
  var pulse   = 0;

  // Pre-load preview images
  var previewImgs = [];
  for (var i=0;i<MAPS.length;i++) {
    var img = new Image();
    img.src = MAPS[i].previewSrc;
    previewImgs.push(img);
  }

  // ── Draw helpers ────────────────────────────────────────────
  function _roundRect(c,x,y,w,h,r){
    c.beginPath(); c.moveTo(x+r,y); c.lineTo(x+w-r,y);
    c.quadraticCurveTo(x+w,y,x+w,y+r); c.lineTo(x+w,y+h-r);
    c.quadraticCurveTo(x+w,y+h,x+w-r,y+h); c.lineTo(x+r,y+h);
    c.quadraticCurveTo(x,y+h,x,y+h-r); c.lineTo(x,y+r);
    c.quadraticCurveTo(x,y,x+r,y); c.closePath();
  }

  function _drawStars() {
    var W=canvas.width, H=canvas.height;
    // Dark gradient bg
    var bg=ctx.createLinearGradient(0,0,0,H);
    bg.addColorStop(0,'#080820'); bg.addColorStop(1,'#101820');
    ctx.fillStyle=bg; ctx.fillRect(0,0,W,H);
    ctx.fillStyle='rgba(255,255,255,0.6)';
    var s=[[0.05,0.04],[0.15,0.08],[0.28,0.03],[0.42,0.09],[0.6,0.05],
           [0.72,0.12],[0.85,0.07],[0.95,0.04],[0.38,0.16],[0.55,0.14]];
    for(var i=0;i<s.length;i++){ctx.beginPath();ctx.arc(s[i][0]*W,s[i][1]*H,0.7+(i%3)*0.5,0,Math.PI*2);ctx.fill();}
  }

  function _drawTitle() {
    var W=canvas.width;
    ctx.save();
    ctx.font='bold 52px Changa One,Impact,cursive';
    ctx.textAlign='center'; ctx.textBaseline='top';
    ctx.strokeStyle='#001100'; ctx.lineWidth=8; ctx.lineJoin='round';
    ctx.strokeText('SELECT YOUR LAWN',W/2,24);
    var tg=ctx.createLinearGradient(0,24,0,80);
    tg.addColorStop(0,'#aaff44'); tg.addColorStop(1,'#66cc00');
    ctx.fillStyle=tg; ctx.fillText('SELECT YOUR LAWN',W/2,24);
    ctx.restore();
  }

   function _drawDifficulty(stars, x, y) {
    var filled='★', empty='☆';
    ctx.font='22px serif'; ctx.textBaseline='middle';
    for (var i=0;i<3;i++){
      ctx.fillStyle=i<stars?'#ffd600':'#555';
      ctx.fillText(i<stars?filled:empty, x+i*26, y);
    }
  }

  function _drawMapCard(idx, cx, cy, w, h, isSelected) {
    var map = MAPS[idx];
    var img = previewImgs[idx];
    ctx.save();

    var scale = isSelected ? 1.0 : 0.88;
    var dw = w*scale, dh = h*scale;
    var dx = cx-dw/2, dy = cy-dh/2;
    var r  = 14;

    // Glow for selected
    if (isSelected) {
      ctx.shadowBlur  = 30*(0.6+Math.sin(pulse)*0.4);
      ctx.shadowColor = '#aaff44';
    }

    // Card background / preview image
    ctx.save();
    _roundRect(ctx, dx, dy, dw, dh, r);
    ctx.clip();
    if (img.complete && img.naturalWidth > 0) {
      ctx.drawImage(img, dx, dy, dw, dh);
      // Darken non-selected cards
      if (!isSelected) { ctx.fillStyle='rgba(0,0,0,0.45)'; ctx.fillRect(dx,dy,dw,dh); }
    } else {
      // Fallback coloured rect
      ctx.fillStyle = map.tint;
      ctx.fillRect(dx, dy, dw, dh);
      // Grass pattern
      ctx.fillStyle='rgba(255,255,255,0.06)';
      for(var gi=0;gi<8;gi++){
        ctx.fillRect(dx+gi*(dw/8), dy, dw/16, dh);
      }
    }
    ctx.restore();

    // Border
    ctx.strokeStyle = isSelected ? '#aaff44' : '#334433';
    ctx.lineWidth   = isSelected ? 4 : 2;
    _roundRect(ctx, dx, dy, dw, dh, r);
    ctx.stroke();
    ctx.shadowBlur = 0;

    // Map name banner at bottom of card
    var bannerH = 52;
    ctx.save();
    _roundRect(ctx, dx, dy+dh-bannerH, dw, bannerH, r);
    ctx.clip();
    ctx.fillStyle='rgba(0,0,0,0.72)';
    ctx.fillRect(dx, dy+dh-bannerH, dw, bannerH);
    ctx.restore();

    ctx.font='bold 20px Changa One,cursive';
    ctx.textAlign='center'; ctx.textBaseline='top';
    ctx.fillStyle=isSelected?'#aaff44':'#aabbaa';
    ctx.fillText(map.name, cx, dy+dh-bannerH+6);

    // Difficulty stars
    _drawDifficulty(map.difficulty, cx-36, dy+dh-bannerH+30);

    ctx.restore();
  }

  function _drawDescription() {
    var map = MAPS[current];
    var W = canvas.width, H = canvas.height;
    var lines = map.description.split('\n');
    ctx.save();
    ctx.textAlign='center'; ctx.textBaseline='top';
    ctx.font='20px Changa One,cursive';
    for (var i=0;i<lines.length;i++) {
      ctx.fillStyle='rgba(255,255,255,0.75)';
      ctx.fillText(lines[i], W/2, H*0.82+i*28);
    }
    ctx.restore();
  }

  function _drawConfirmButton() {
    var W=canvas.width, H=canvas.height;
    var bw=260, bh=64, bx=W/2-bw/2, by=H*0.89;
    ctx.save();

    ctx.fillStyle='rgba(0,0,0,0.4)';
    _roundRect(ctx,bx+4,by+5,bw,bh,10); ctx.fill();

    var bg=ctx.createLinearGradient(bx,by,bx,by+bh);
    bg.addColorStop(0,'#66bb00'); bg.addColorStop(1,'#3a7a00');
    ctx.fillStyle=bg; _roundRect(ctx,bx,by,bw,bh,10); ctx.fill();

    ctx.strokeStyle='#aaff44'; ctx.lineWidth=3;
    _roundRect(ctx,bx,by,bw,bh,10); ctx.stroke();

    var glow=0.5+Math.sin(pulse*1.5)*0.5;
    ctx.shadowBlur=16*glow; ctx.shadowColor='rgba(100,255,0,0.8)';

    ctx.font='bold 30px Changa One,cursive';
    ctx.textAlign='center'; ctx.textBaseline='middle';
    ctx.strokeStyle='#001100'; ctx.lineWidth=5; ctx.lineJoin='round';
    ctx.strokeText('✔  Play This Map', W/2, by+bh/2);
    ctx.fillStyle='#fff'; ctx.fillText('✔  Play This Map', W/2, by+bh/2);
    ctx.restore();

    return {x:bx,y:by,w:bw,h:bh};
  }

  function _drawNavArrows() {
    var W=canvas.width, H=canvas.height;
    ctx.save();
    var cy=H*0.50;

    // Left arrow
    ctx.fillStyle=current>0?'rgba(255,255,255,0.85)':'rgba(255,255,255,0.2)';
    ctx.font='bold 54px Changa One,cursive';
    ctx.textAlign='center'; ctx.textBaseline='middle';
    ctx.shadowBlur=current>0?10:0; ctx.shadowColor='#aaffaa';
    ctx.fillText('◀', 60, cy);

    // Right arrow
    ctx.fillStyle=current<MAPS.length-1?'rgba(255,255,255,0.85)':'rgba(255,255,255,0.2)';
    ctx.shadowBlur=current<MAPS.length-1?10:0;
    ctx.fillText('▶', W-60, cy);

    // Dots
    for (var i=0;i<MAPS.length;i++) {
      ctx.shadowBlur=0;
      ctx.fillStyle=i===current?'#aaff44':'#445544';
      ctx.beginPath(); ctx.arc(W/2+(i-1)*24, H*0.80, 7, 0, Math.PI*2); ctx.fill();
    }
    ctx.restore();
  }

  // ── Public API ───────────────────────────────────────────────
  var _confirmBtn = null;

  function draw() {
    pulse += 0.06;
    var W=canvas.width, H=canvas.height;

    _drawStars();
    _drawTitle();

    // Three cards: prev (left), current (centre), next (right)
    var cardW=400, cardH=310;
    var centreX=W/2, cardY=H*0.50;

    // Left card (prev)
    if (current>0) {
      ctx.globalAlpha=0.6;
      _drawMapCard(current-1, centreX-460, cardY, cardW, cardH, false);
      ctx.globalAlpha=1;
    }
    // Right card (next)
    if (current<MAPS.length-1) {
      ctx.globalAlpha=0.6;
      _drawMapCard(current+1, centreX+460, cardY, cardW, cardH, false);
      ctx.globalAlpha=1;
    }
    // Centre card (selected)
    _drawMapCard(current, centreX, cardY, cardW+60, cardH+40, true);

    _drawNavArrows();
    _drawDescription();
    _confirmBtn = _drawConfirmButton();

    // Keyboard hint
    ctx.save();
    ctx.globalAlpha=0.4+Math.sin(pulse*1.3)*0.2;
    ctx.fillStyle='#ccffcc';
    ctx.font='15px Changa One,cursive';
    ctx.textAlign='center'; ctx.textBaseline='bottom';
    ctx.fillText('← → or A D to browse   Enter to play   Esc to go back', W/2, H-6);
    ctx.restore();
  }

  function onKey(e) {
    if (gameState !== 'mapSelect') return;
    if (e.key==='ArrowLeft'||e.key==='a'||e.key==='A') {
      if (current>0) current--;
    } else if (e.key==='ArrowRight'||e.key==='d'||e.key==='D') {
      if (current<MAPS.length-1) current++;
    } else if (e.key==='Enter'||e.key===' ') {
      _confirm();
    } else if (e.key==='Escape') {
      gameState='menu';
      MenuScreen.reset();
    }
  }

  function onClick(cx, cy) {
    if (gameState !== 'mapSelect') return;
    var W=canvas.width, H=canvas.height;
    // Left arrow
    if (cx<100) { if(current>0) current--; return; }
    // Right arrow
    if (cx>W-100) { if(current<MAPS.length-1) current++; return; }
    // Confirm button
    if (_confirmBtn&&cx>=_confirmBtn.x&&cx<=_confirmBtn.x+_confirmBtn.w&&
        cy>=_confirmBtn.y&&cy<=_confirmBtn.y+_confirmBtn.h) {
      _confirm();
    }
  }

  function _confirm() {
    selectedMapIndex = current;
    // Load the selected map image
    mapImage = new Image();
    mapImage.src = MAPS[current].imageSrc;
    // Start the game
    if (typeof _startGame === 'function') _startGame();
  }

  function reset() { current=0; pulse=0; }

  function getMapDef(idx) { return MAPS[idx||0]; }

  return { draw:draw, onKey:onKey, onClick:onClick, reset:reset, getMapDef:getMapDef };
}());