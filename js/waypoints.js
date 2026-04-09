
const GRID_COLS      = 9;
const GRID_ROWS      = 5;
const GRID_ORIGIN_X  = 230;   // left edge of lawn grid
const GRID_ORIGIN_Y  = 260;   // top edge of lawn grid
const CELL_W         = 64;
const CELL_H         = 64;

// Public row Y centres (used by Enemy / Plant placement)
const ROW_Y = [];
for (let r = 0; r < GRID_ROWS; r++) {
  ROW_Y.push(GRID_ORIGIN_Y + r * CELL_H + CELL_H / 2);
}

// Per-row waypoints: spawn off-screen right → walk left off-screen
function getRowWaypoints(row) {
  const y = ROW_Y[row];
  return [
    { x: 1340, y },           // spawn point (off right edge)
    { x: GRID_ORIGIN_X - 80, y } // exit point  (past left edge = house)
  ];
}



