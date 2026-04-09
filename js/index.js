// ═══════════════════════════════════════════════════════════════
//  index.js v8  –  state machine: menu → mapSelect → running
// ═══════════════════════════════════════════════════════════════

// ── Shared round-rect helper (also used by MenuScreen) ────────
function _roundRect(c, x, y, w, h, r) {
  c.beginPath();
  c.moveTo(x+r,y); c.lineTo(x+w-r,y);
  c.quadraticCurveTo(x+w,y,x+w,y+r); c.lineTo(x+w,y+h-r);
  c.quadraticCurveTo(x+w,y+h,x+w-r,y+h); c.lineTo(x+r,y+h);
  c.quadraticCurveTo(x,y+h,x,y+h-r); c.lineTo(x,y+r);
  c.quadraticCurveTo(x,y,x+r,y); c.closePath();
}

// ─────────────────────────────────────────────────────────────
//  MASTER LOOP  (routes to correct screen)
// ─────────────────────────────────────────────────────────────
function _masterLoop() {
  if (gameState === 'menu') {
    MenuScreen.draw();
    animId = requestAnimationFrame(_masterLoop);
  } else if (gameState === 'mapSelect') {
    MapSelectScreen.draw();
    animId = requestAnimationFrame(_masterLoop);
  } else if (gameState === 'running') {
    _gameLoop();   // has its own rAF at the bottom
  }
  // 'gameover' / 'victory' are handled by overlay divs — no canvas loop needed
}

// ─────────────────────────────────────────────────────────────
//  PLANT PLACEMENT  (called from ui.js)
// ─────────────────────────────────────────────────────────────
function tryPlantAt(cx, cy, type) {
  if (gameState !== 'running') return;
  var tile = null;
  for (var i=0;i<placementTiles.length;i++) {
    if (placementTiles[i].containsPoint(cx,cy)) { tile=placementTiles[i]; break; }
  }
  if (!tile||tile.isOccupied) return;
  var def=PLANT_DEFS[type];
  if (!def||sun<def.cost) return;
  if (Date.now()<(cardCooldownEnd[type]||0)) return;

  sun-=def.cost; refreshHUD();
  var plant;
  if (type==='sunflower') {
    plant=new Sunflower({row:tile.row,col:tile.col,sunDropsRef:sunDrops});
  } else if (type==='cherrybomb') {
    (function(t){
      plant=new CherryBomb({
        row:t.row,col:t.col,
        enemiesRef:enemies,particlesRef:particles,explosionsRef:explosions,
        onExplode:function(){
          triggerExplosionFlash();
          placementGrid[t.row][t.col]=null;
          t.isOccupied=false;
        },
      });
    }(tile));
  } else {
    plant=new Plant({row:tile.row,col:tile.col,type:type,enemiesRef:enemies,projectilesRef:projectiles});
  }
  plants.push(plant);
  placementGrid[tile.row][tile.col]=plant;
  tile.isOccupied=true;
  cardCooldownEnd[type]=Date.now()+CARD_COOLDOWNS[type];
  refreshCards();
}

// ─────────────────────────────────────────────────────────────
//  LAWNMOWERS
// ─────────────────────────────────────────────────────────────
function _buildLawnmowers() {
  lawnmowers=[];
  for (var r=0;r<GRID_ROWS;r++) lawnmowers.push(new Lawnmower(r));
}

// ─────────────────────────────────────────────────────────────
//  WAVE
// ─────────────────────────────────────────────────────────────
function _buildWave(waveNum) {
  var count=3+waveNum*2;
  waveQueue=[];
  for (var i=0;i<count;i++) {
    waveQueue.push({row:Math.floor(Math.random()*GRID_ROWS),delay:i*95+Math.floor(Math.random()*45)});
  }
  waveQueue.sort(function(a,b){return a.delay-b.delay;});
  waveTimer=0; betweenWaves=false;
}

function _tickWave() {
  if (betweenWaves) {
    betweenTimer++;
    if (betweenTimer>=BETWEEN_WAVE_TICKS) {
      wave++;
      if (wave>TOTAL_WAVES){_endGame(true);return;}
      showWaveBanner(wave>=TOTAL_WAVES?'⚠ FINAL WAVE ⚠':'WAVE '+wave);
      _buildWave(wave); refreshHUD();
    }
    return;
  }
  if (waveQueue.length>0) {
    waveTimer++;
    if (waveTimer>=waveQueue[0].delay) {
      enemies.push(new Enemy({row:waveQueue[0].row,wave:wave}));
      waveQueue.shift(); waveTimer=0;
    }
  } else {
    var alive=0;
    for (var i=0;i<enemies.length;i++){if(!enemies[i].deathDone)alive++;}
    if (alive===0){
      if (wave>=TOTAL_WAVES){_endGame(true);return;}
      betweenWaves=true; betweenTimer=0;
    }
  }
}

// ─────────────────────────────────────────────────────────────
//  SKY SUN
// ─────────────────────────────────────────────────────────────
function _tickSkySun() {
  skySunTimer++;
  if (skySunTimer>=SKY_SUN_INTERVAL){
    skySunTimer=0;
    var x=GRID_ORIGIN_X+40+Math.random()*(GRID_COLS*CELL_W-80);
    sunDrops.push(new SunDrop({position:{x:x,y:GRID_ORIGIN_Y-40},value:25}));
  }
}

// ─────────────────────────────────────────────────────────────
//  PARTICLES
// ─────────────────────────────────────────────────────────────
function _updateParticles() {
  for (var i=particles.length-1;i>=0;i--) {
    var p=particles[i];
    p.x+=p.vx; p.y+=p.vy; p.vy+=0.15; p.life--;
    ctx.save();
    ctx.globalAlpha=Math.max(0,p.life/p.maxLife);
    ctx.fillStyle=p.color;
    ctx.beginPath();ctx.arc(p.x,p.y,p.r,0,Math.PI*2);ctx.fill();
    ctx.restore();
    if (p.life<=0) particles.splice(i,1);
  }
}

// ─────────────────────────────────────────────────────────────
//  PRUNING
// ─────────────────────────────────────────────────────────────
function _pruneDeadPlants() {
  for (var i=plants.length-1;i>=0;i--) {
    var p=plants[i];
    if (p.type==='cherrybomb'){if(p._state==='done')plants.splice(i,1);continue;}
    if (!p.alive){
      placementGrid[p.row][p.col]=null;
      for (var j=0;j<placementTiles.length;j++){
        if(placementTiles[j].row===p.row&&placementTiles[j].col===p.col){placementTiles[j].isOccupied=false;break;}
      }
      plants.splice(i,1);
    }
  }
}
function _pruneDeadEnemies(){for(var i=enemies.length-1;i>=0;i--){if(enemies[i].deathDone)enemies.splice(i,1);}}
function _pruneDeadHeads(){for(var i=flyingHeads.length-1;i>=0;i--){if(!flyingHeads[i].alive)flyingHeads.splice(i,1);}}

// ─────────────────────────────────────────────────────────────
//  ENEMY DEATH REWARDS
// ─────────────────────────────────────────────────────────────
function _checkEnemyDeaths() {
  for (var i=0;i<enemies.length;i++) {
    var e=enemies[i];
    if ((e.state==='walk'||e.state==='eat')&&e.health<=0){
      e.alive=false; e._startDie();
      sun+=25; spawnParticles(e.center.x,e.center.y,'#fdd835',10);
      refreshHUD(); refreshCards();
    }
    if (e.state==='exploded'&&!e._rewardGiven){
      e._rewardGiven=true; sun+=25; refreshHUD(); refreshCards();
    }
  }
}

// ─────────────────────────────────────────────────────────────
//  BACKGROUND
// ─────────────────────────────────────────────────────────────
function _drawBackground() {
  if (mapImage.complete&&mapImage.naturalWidth>0) {
    ctx.drawImage(mapImage,0,0,canvas.width,canvas.height);
  } else {
    ctx.fillStyle='#87ceeb'; ctx.fillRect(0,0,canvas.width,GRID_ORIGIN_Y);
    ctx.fillStyle='#8b6914'; ctx.fillRect(0,GRID_ORIGIN_Y,canvas.width,GRID_ROWS*CELL_H+40);
    for (var r=0;r<GRID_ROWS;r++){
      for (var c=0;c<GRID_COLS;c++){
        ctx.fillStyle=(r+c)%2===0?'#4a9932':'#429030';
        ctx.fillRect(GRID_ORIGIN_X+c*CELL_W,GRID_ORIGIN_Y+r*CELL_H,CELL_W,CELL_H);
      }
    }
    ctx.fillStyle='#7a5c2e'; ctx.fillRect(0,GRID_ORIGIN_Y,GRID_ORIGIN_X,GRID_ROWS*CELL_H);
  }
  ctx.save(); ctx.strokeStyle='rgba(0,0,0,0.08)'; ctx.lineWidth=0.8;
  for (var r2=0;r2<=GRID_ROWS;r2++){
    ctx.beginPath();
    ctx.moveTo(GRID_ORIGIN_X,GRID_ORIGIN_Y+r2*CELL_H);
    ctx.lineTo(GRID_ORIGIN_X+GRID_COLS*CELL_W,GRID_ORIGIN_Y+r2*CELL_H);
    ctx.stroke();
  }
  for (var c2=0;c2<=GRID_COLS;c2++){
    ctx.beginPath();
    ctx.moveTo(GRID_ORIGIN_X+c2*CELL_W,GRID_ORIGIN_Y);
    ctx.lineTo(GRID_ORIGIN_X+c2*CELL_W,GRID_ORIGIN_Y+GRID_ROWS*CELL_H);
    ctx.stroke();
  }
  ctx.restore();
}

// ─────────────────────────────────────────────────────────────
//  GAME LIFECYCLE
// ─────────────────────────────────────────────────────────────
function _startGame() {
  if (gameState==='running') return;
  document.getElementById('seedTray').style.display='flex';
  document.getElementById('hudRight').style.display='flex';

  sun=150; hearts=5; wave=1; gameState='running';
  plants.length=0; enemies.length=0; projectiles.length=0;
  sunDrops.length=0; particles.length=0; explosions.length=0; flyingHeads.length=0;

  placementTiles.length=0; placementGrid.length=0;
  for (var r=0;r<GRID_ROWS;r++){
    placementGrid[r]=[];
    for (var c=0;c<GRID_COLS;c++){
      placementGrid[r][c]=null;
      placementTiles.push(new PlacementTile({row:r,col:c}));
    }
  }
  _buildLawnmowers();
  skySunTimer=0; waveTimer=0; waveQueue=[]; betweenWaves=false; betweenTimer=0;
  var keys=Object.keys(cardCooldownEnd);
  for (var k=0;k<keys.length;k++) delete cardCooldownEnd[keys[k]];

  refreshHUD(); refreshCards();
  showWaveBanner('WAVE 1');
  _buildWave(1);

  if (animId) cancelAnimationFrame(animId);
  animId=requestAnimationFrame(_gameLoop);
}

function _endGame(victory) {
  gameState=victory?'victory':'gameover';
  cancelAnimationFrame(animId);
  document.getElementById(victory?'victoryScreen':'gameOverScreen').style.display='flex';
}

function _resetGame() {
  document.getElementById('gameOverScreen').style.display='none';
  document.getElementById('victoryScreen').style.display='none';
  document.getElementById('seedTray').style.display='none';
  document.getElementById('hudRight').style.display='none';

  gameState='menu';
  MenuScreen.reset();
  if (animId) cancelAnimationFrame(animId);
  animId=requestAnimationFrame(_masterLoop);
}

// ─────────────────────────────────────────────────────────────
//  GAME LOOP
// ─────────────────────────────────────────────────────────────
var _shopTimer=0;

function _gameLoop() {
  if (gameState!=='running') return;
  _drawBackground();

  var canAfford=dragType?(sun>=(PLANT_DEFS[dragType]?PLANT_DEFS[dragType].cost:999)):true;
  for (var ti=0;ti<placementTiles.length;ti++) placementTiles[ti].draw(ctx,canAfford);

  // Lawnmowers
  for (var li=0;li<lawnmowers.length;li++) lawnmowers[li].update(ctx,enemies);
  for (var lj=lawnmowers.length-1;lj>=0;lj--){if(!lawnmowers[lj].alive)lawnmowers.splice(lj,1);}

  // Sun drops
  for (var si=sunDrops.length-1;si>=0;si--){
    sunDrops[si].update(ctx);
    if(!sunDrops[si].alive)sunDrops.splice(si,1);
  }

  // Plants
  plants.sort(function(a,b){return a.position.y-b.position.y;});
  for (var pi=0;pi<plants.length;pi++) plants[pi].update(ctx);

  // Projectiles
  for (var pri=projectiles.length-1;pri>=0;pri--){
    projectiles[pri].update(ctx);
    if(!projectiles[pri].alive)projectiles.splice(pri,1);
  }

  // Enemies
  for (var ei=enemies.length-1;ei>=0;ei--) {
    var e=enemies[ei];
    var result=e.update(ctx,plants);
    if (result==='reached') {
      var mowerFound=null;
      for (var mi=0;mi<lawnmowers.length;mi++){
        if(lawnmowers[mi].row===e.row&&lawnmowers[mi].alive&&!lawnmowers[mi].active){
          mowerFound=lawnmowers[mi]; break;
        }
      }
      if (mowerFound) {
        mowerFound.activate();
      } else {
        if (e.state!=='dying'&&e.state!=='exploded'&&e.state!=='done'){
          e.deathDone=true; hearts--; refreshHUD();
          if (hearts<=0){_endGame(false);return;}
        }
      }
    }
  }

  // Flying heads
  for (var hi=flyingHeads.length-1;hi>=0;hi--) flyingHeads[hi].update(ctx);

  _checkEnemyDeaths();
  _pruneDeadPlants();
  _pruneDeadEnemies();
  _pruneDeadHeads();
  _updateParticles();
  _tickWave();
  _tickSkySun();

  _shopTimer++;
  if (_shopTimer%10===0) refreshCards();

  animId=requestAnimationFrame(_gameLoop);
}

// ─────────────────────────────────────────────────────────────
//  INPUT  (keyboard + mouse, all states handled here)
// ─────────────────────────────────────────────────────────────
document.addEventListener('keydown', function(e) {
  if (gameState==='menu')      { MenuScreen.onKey(e); return; }
  if (gameState==='mapSelect') { MapSelectScreen.onKey(e); return; }
  if (gameState==='running') {
    // Escape during game → back to menu
    if (e.key==='Escape') { _resetGame(); }
  }
});

canvas.addEventListener('click', function(e) {
  var r=canvas.getBoundingClientRect();
  var cx=(e.clientX-r.left)*(canvas.width/r.width);
  var cy=(e.clientY-r.top)*(canvas.height/r.height);

  if (gameState==='menu')      { MenuScreen.onClick(cx,cy); return; }
  if (gameState==='mapSelect') { MapSelectScreen.onClick(cx,cy); return; }
  // running: sun collection handled in ui.js
});

// Game Over / Victory buttons
document.getElementById('btnRestart').addEventListener('click',   _resetGame);
document.getElementById('btnPlayAgain').addEventListener('click', _resetGame);

// ─────────────────────────────────────────────────────────────
//  BOOT
// ─────────────────────────────────────────────────────────────
gameState = 'menu';
MenuScreen.reset();
animId = requestAnimationFrame(_masterLoop);