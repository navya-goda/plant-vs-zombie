
const GRID_COLS      = 6;
const GRID_ROWS      = 5;
const GRID_ORIGIN_X  = 210;
const GRID_ORIGIN_Y  = 90;
const CELL_W         = 115;
const CELL_H         = 115;

const TOTAL_WAVES        = 3;
const BETWEEN_WAVE_TICKS = 360;
const SKY_SUN_INTERVAL   = 480;

const PLANT_DEFS = {
  peashooter: { cost:100, maxHealth:300, fireRate:90,  sunRate:0,   imageSrc:'img/plant.png',      scale:2.7 },
  sunflower:  { cost:50,  maxHealth:300, fireRate:0,   sunRate:600, imageSrc:'img/sunflower.png',  scale:1.0 },
  cherrybomb: { cost:150, maxHealth:1,   fireRate:0,   sunRate:0,   imageSrc:'img/cherrybomb.png', scale:1.6 },
};

const CARD_COOLDOWNS = {
  peashooter : 7500,
  sunflower  : 7500,
  cherrybomb : 50000,
};

// ── Peashooter (img/plant.png) ────────────────────────────────
const PEA_SHOOTER_ANIM = {
  idle: [
    {x:9,  y:56, width:32,height:29},{x:41, y:56, width:32,height:29},
    {x:73, y:56, width:32,height:29},{x:105,y:56, width:37,height:30},
    {x:142,y:56, width:33,height:30},{x:175,y:56, width:33,height:30},
    {x:208,y:56, width:33,height:30},{x:241,y:56, width:33,height:30},
    {x:274,y:56, width:33,height:30},{x:307,y:56, width:33,height:30},
    {x:340,y:56, width:33,height:30},{x:373,y:56, width:33,height:30},
    {x:406,y:56, width:33,height:30},{x:439,y:56, width:33,height:30},
  ],
  shoot: [
    {x:7,  y:114,width:33,height:30},{x:40, y:114,width:33,height:30},
    {x:73, y:114,width:33,height:30},{x:106,y:114,width:33,height:30},
    {x:139,y:114,width:33,height:30},{x:172,y:114,width:33,height:30},
    {x:205,y:114,width:33,height:30},{x:238,y:114,width:33,height:30},
    {x:271,y:114,width:33,height:30},{x:304,y:114,width:33,height:30},
    {x:337,y:114,width:33,height:30},{x:370,y:114,width:33,height:30},
    {x:403,y:114,width:33,height:30},{x:436,y:114,width:33,height:30},
  ],
  // single still frame for the pea ball (not animated on the plant sheet)
  pea: [
    {x:7, y:172, width:18, height:24}
  ],
  // animated pea projectile frames
  pea_projectile: [
    {x:26,y:171,width:18,height:24},
    {x:51,y:171,width:18,height:24},
    {x:75,y:171,width:18,height:24},
    {x:97,y:171,width:18,height:24},
  ],
  seed_packet: [
    {x:40,y:229,width:26,height:35},
  ],
};

// ── Sunflower (img/sunflower.png) ─────────────────────────────
const SUN_FLOWER_ANIM = {
  idle: [
    {x:51, y:60, width:56,height:66},{x:137,y:60, width:56,height:66},
    {x:219,y:60, width:56,height:66},{x:300,y:60, width:56,height:66},
    {x:382,y:60, width:56,height:66},{x:468,y:60, width:56,height:66},
  ],
  glow: [
    {x:47, y:177,width:56,height:66},
    {x:132,y:177,width:56,height:66},
    {x:217,y:177,width:56,height:66},
  ],
  seed_packet: [
    {x:303,y:171,width:45,height:68},
  ],
};

// ── Zombie (img/zombie.png) ───────────────────────────────────
const ZOMBIE_ANIM = {
  idle: [
    {x:0,  y:0, width:43,height:56},{x:0,  y:0, width:43,height:56},
    {x:43, y:0, width:43,height:56},{x:86, y:0, width:43,height:56},
    {x:128,y:0, width:43,height:56},{x:171,y:0, width:43,height:56},
  ],
  walk: [
    {x:3,  y:65, width:40,height:51},{x:55, y:64, width:40,height:51},
    {x:103,y:64, width:40,height:51},{x:154,y:64, width:40,height:51},
    {x:204,y:64, width:40,height:51},{x:252,y:64, width:40,height:51},
    {x:302,y:64, width:40,height:51},{x:4,  y:125,width:40,height:51},
    {x:48, y:125,width:40,height:51},{x:92, y:125,width:40,height:51},
    {x:137,y:125,width:40,height:51},{x:182,y:125,width:40,height:51},
    {x:226,y:125,width:40,height:51},{x:272,y:125,width:40,height:51},
  ],
  eat: [
    {x:2,  y:227,width:40,height:51},{x:47, y:227,width:40,height:51},
    {x:92, y:227,width:40,height:51},{x:137,y:227,width:40,height:51},
    {x:184,y:227,width:40,height:51},{x:229,y:227,width:40,height:51},
    {x:272,y:227,width:40,height:51},{x:2,  y:286,width:40,height:51},
    {x:47, y:287,width:40,height:51},{x:92, y:287,width:40,height:51},
    {x:137,y:287,width:40,height:51},{x:183,y:287,width:40,height:51},
    {x:229,y:287,width:40,height:51},{x:272,y:287,width:40,height:51},
  ],
  die: [
    {x:1,  y:336,width:35,height:43},{x:43, y:336,width:35,height:43},
    {x:85, y:336,width:35,height:43},{x:124,y:336,width:35,height:43},
    {x:165,y:336,width:35,height:43},{x:17, y:381,width:35,height:43},
    {x:64, y:381,width:35,height:43},{x:115,y:381,width:35,height:43},
    {x:167,y:381,width:35,height:43},{x:218,y:381,width:35,height:43},
    {x:261,y:383,width:40,height:41},{x:313,y:383,width:40,height:41},
    {x:362,y:383,width:40,height:41},{x:414,y:383,width:40,height:41},
  ],
  zombie_head: [
    {x:0, y:422,width:39,height:40},
  ],
  after_explosion: [
    {x:312,y:2, width:31,height:51},
    {x:344,y:2, width:31,height:53},
  ],
};

// ── Cherry Bomb (img/cherrybomb.png) ─────────────────────────
const CHERRY_BOMB_ANIM = {
  idle: [],   // full image drawn when no frames
  exploding: [
    {x:170,y:23, width:32,height:27},{x:205,y:23, width:34,height:26},
    {x:244,y:15, width:44,height:35},{x:291,y:15, width:44,height:35},
    {x:339,y:13, width:50,height:38},{x:392,y:14, width:50,height:38},
  ],
  explosion: [
    {x:171,y:75, width:61,height:57},{x:240,y:67, width:76,height:63},
    {x:324,y:66, width:90,height:64},{x:324,y:66, width:90,height:64},
    {x:419,y:66, width:90,height:64},{x:514,y:66, width:90,height:64},
    {x:607,y:66, width:90,height:64},{x:701,y:67, width:87,height:63},{x:791,y:67, width:86,height:62},
  ],
  seed_packet: [
    {x:1,y:10,width:31,height:32},
  ],
};