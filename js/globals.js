// globals.js v8
var canvas       = document.getElementById('gameCanvas');
var ctx          = canvas.getContext('2d');

// Images
var mapImage     = new Image();   // set per selected map
var titleBgImage = new Image();
titleBgImage.src = 'img/titlescreen.png';

var lawnmowerImg = new Image();
lawnmowerImg.src = 'img/lawnmower.png';

// ── Game state ────────────────────────────────────────────────
// 'menu' | 'mapSelect' | 'running' | 'gameover' | 'victory'
var gameState = 'menu';

var sun       = 150;
var hearts    = 5;
var wave      = 1;

// Selected map index (set by MapSelectScreen)
var selectedMapIndex = 0;

// ── Object pools ──────────────────────────────────────────────
var plants       = [];
var enemies      = [];
var projectiles  = [];
var sunDrops     = [];
var particles    = [];
var explosions   = [];
var flyingHeads  = [];
var lawnmowers   = [];

// ── Grid ──────────────────────────────────────────────────────
var placementTiles = [];
var placementGrid  = [];

// ── Cooldowns ─────────────────────────────────────────────────
var cardCooldownEnd = {};

// ── Wave ──────────────────────────────────────────────────────
var waveQueue    = [];
var waveTimer    = 0;
var betweenWaves = false;
var betweenTimer = 0;
var skySunTimer  = 0;

var animId = null;

// ── Drag ──────────────────────────────────────────────────────
var dragType  = null;
var hoverTile = null;

// ── Menu / title animation state ──────────────────────────────
var titleStartPulse = 0;
var titleClickable  = false;
var _titleBtn       = null;
var titleAnimFrame  = 0;

// ── Particle helper ───────────────────────────────────────────
function spawnParticles(x, y, color, count) {
  count = count || 6;
  for (var i = 0; i < count; i++) {
    var angle = Math.random() * Math.PI * 2;
    var spd   = 1.5 + Math.random() * 3;
    particles.push({
      x: x, y: y,
      vx: Math.cos(angle) * spd,
      vy: Math.sin(angle) * spd - 1.2,
      life: 15 + Math.random() * 12,
      maxLife: 27,
      r: 2 + Math.random() * 3,
      color: color,
    });
  }
}