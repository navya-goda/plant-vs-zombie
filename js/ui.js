// ui.js v8
var elSunCount  = document.getElementById('sunCountText');
var elHearts    = document.getElementById('hudHearts');
var elWave      = document.getElementById('hudWave');
var elBanner    = document.getElementById('waveBanner');
var gameWrapper = document.getElementById('gameWrapper');
var dragGhost   = document.getElementById('dragGhost');
var ghostCanvas = document.getElementById('dragGhostCanvas');
var ghostCtx    = ghostCanvas.getContext('2d');

function refreshHUD() {
  elSunCount.textContent=sun; elHearts.textContent=hearts; elWave.textContent=wave;
}
function showWaveBanner(text) {
  elBanner.textContent=text; elBanner.style.opacity='1';
  setTimeout(function(){elBanner.style.opacity='0';},2500);
}
function triggerExplosionFlash() {
  var ov=document.getElementById('explosionOverlay');
  ov.style.opacity='1'; setTimeout(function(){ov.style.opacity='0';},100);
}
function spawnFloatText(text,canvasX,canvasY) {
  var cRect=canvas.getBoundingClientRect(),wRect=gameWrapper.getBoundingClientRect();
  var sx=cRect.width/canvas.width, sy=cRect.height/canvas.height;
  var el=document.createElement('div');
  el.className='float-text'; el.textContent=text;
  el.style.left=(cRect.left-wRect.left+canvasX*sx)+'px';
  el.style.top =(cRect.top-wRect.top+canvasY*sy-22)+'px';
  gameWrapper.appendChild(el);
  setTimeout(function(){el.remove();},1000);
}

// Card previews
var CARD_PREVIEW = {
  peashooter:{src:'img/plant.png',      frames:null},
  sunflower :{src:'img/sunflower.png',  frames:null},
  cherrybomb:{src:'img/cherrybomb.png', frames:null},
};
function _initCardPreviews() {
  CARD_PREVIEW.peashooter.frames = PEA_SHOOTER_ANIM.seed_packet;
  CARD_PREVIEW.sunflower.frames  = SUN_FLOWER_ANIM.seed_packet;
  CARD_PREVIEW.cherrybomb.frames = CHERRY_BOMB_ANIM.seed_packet;
  ['peashooter','sunflower','cherrybomb'].forEach(function(type){
    var info=CARD_PREVIEW[type], cc=document.getElementById('cc-'+type);
    if(!cc)return;
    var cctx=cc.getContext('2d'), img=new Image();
    img.onload=function(){
      cctx.clearRect(0,0,cc.width,cc.height);
      if(info.frames&&info.frames.length>0){
        var f=info.frames[0];
        cctx.drawImage(img,f.x,f.y,f.width,f.height,0,0,cc.width,cc.height);
      } else { cctx.drawImage(img,0,0,cc.width,cc.height); }
    };
    img.src=info.src;
  });
}
_initCardPreviews();

function refreshCards() {
  var now=Date.now();
  ['peashooter','sunflower','cherrybomb'].forEach(function(type){
    var card=document.getElementById('card-'+type);
    var cdEl=document.getElementById('cd-'+type);
    if(!card||!cdEl)return;
    var def=PLANT_DEFS[type];
    var cdEnd=cardCooldownEnd[type]||0;
    var cdLeft=Math.max(0,cdEnd-now);
    var cdFrac=cdLeft/CARD_COOLDOWNS[type];
    var disabled=(sun<def.cost)||(cdLeft>0);
    card.classList.toggle('disabled',disabled);
    cdEl.style.height=Math.round(cdFrac*72)+'px';
  });
}

// Ghost
function _drawGhostForType(type) {
  ghostCtx.clearRect(0,0,ghostCanvas.width,ghostCanvas.height);
  var info=CARD_PREVIEW[type]; if(!info)return;
  var img=new Image();
  img.onload=function(){
    ghostCtx.clearRect(0,0,ghostCanvas.width,ghostCanvas.height);
    if(info.frames&&info.frames.length>0){
      var f=info.frames[0];
      ghostCtx.drawImage(img,f.x,f.y,f.width,f.height,0,0,ghostCanvas.width,ghostCanvas.height);
    } else { ghostCtx.drawImage(img,0,0,ghostCanvas.width,ghostCanvas.height); }
  };
  img.src=info.src;
}

// Drag
function _getCanvasPoint(clientX,clientY){
  var r=canvas.getBoundingClientRect();
  return{x:(clientX-r.left)*(canvas.width/r.width),y:(clientY-r.top)*(canvas.height/r.height)};
}
function _updateHoverTile(clientX,clientY){
  if(gameState!=='running')return;
  var pt=_getCanvasPoint(clientX,clientY);
  hoverTile=null;
  for(var i=0;i<placementTiles.length;i++){
    placementTiles[i].isHovered=placementTiles[i].containsPoint(pt.x,pt.y);
    if(placementTiles[i].isHovered)hoverTile=placementTiles[i];
  }
}
function _clearHover(){
  hoverTile=null;
  for(var i=0;i<placementTiles.length;i++)placementTiles[i].isHovered=false;
}
function _startDrag(type){ dragType=type; _drawGhostForType(type); dragGhost.style.display='block'; }
function _moveDragGhost(cx,cy){ dragGhost.style.left=cx+'px'; dragGhost.style.top=cy+'px'; }
function _endDrag(clientX,clientY){
  dragGhost.style.display='none';
  if(dragType&&gameState==='running'){
    var pt=_getCanvasPoint(clientX,clientY);
    tryPlantAt(pt.x,pt.y,dragType);
  }
  dragType=null; _clearHover();
}

(function(){
  ['peashooter','sunflower','cherrybomb'].forEach(function(type){
    var card=document.getElementById('card-'+type); if(!card)return;
    card.addEventListener('mousedown',function(e){
      if(card.classList.contains('disabled')||gameState!=='running')return;
      e.preventDefault(); _startDrag(type); _moveDragGhost(e.clientX,e.clientY);
    });
    card.addEventListener('touchstart',function(e){
      if(card.classList.contains('disabled')||gameState!=='running')return;
      e.preventDefault(); _startDrag(type);
      var t=e.touches[0]; _moveDragGhost(t.clientX,t.clientY);
    },{passive:false});
  });
})();

document.addEventListener('mousemove',function(e){
  if(!dragType)return; _moveDragGhost(e.clientX,e.clientY); _updateHoverTile(e.clientX,e.clientY);
});
document.addEventListener('mouseup',function(e){ if(!dragType)return; _endDrag(e.clientX,e.clientY); });
document.addEventListener('touchmove',function(e){
  if(!dragType)return; e.preventDefault();
  var t=e.touches[0]; _moveDragGhost(t.clientX,t.clientY); _updateHoverTile(t.clientX,t.clientY);
},{passive:false});
document.addEventListener('touchend',function(e){
  if(!dragType)return; e.preventDefault();
  var t=e.changedTouches[0]; _endDrag(t.clientX,t.clientY);
},{passive:false});

// Sun click
canvas.addEventListener('click',function(e){
  if(gameState!=='running')return;
  var pt=_getCanvasPoint(e.clientX,e.clientY);
  for(var i=sunDrops.length-1;i>=0;i--){
    if(sunDrops[i].containsPoint(pt.x,pt.y)){
      sun+=sunDrops[i].value;
      spawnFloatText('+'+sunDrops[i].value,pt.x,pt.y);
      sunDrops[i].alive=false; refreshHUD(); refreshCards(); return;
    }
  }
});