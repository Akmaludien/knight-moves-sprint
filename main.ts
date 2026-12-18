// Knight Moves Sprint: fewest knight moves from S to E on a blocked grid,
// or -1 when E cannot be reached. Reads the one case in the input directory
// (<id>.in) and writes the answer to <id>.out in the output directory.
//
// Method: bidirectional breadth-first search, one whole layer at a time.
// The board is copied into a grid with a two-cell blocked border, so every
// knight move is a constant flat-index offset and needs no bounds check.
// Byte values in the grid: '#' (35) blocked or already reached from S,
// '.' (46) open and unreached, 'B' (66) reached from E. Only the E side
// stores per-cell distances (distB, distance + 1); the S side needs none
// because its layer number is the distance. A meeting is detected when the
// S side expands next to a 'B' cell, giving an exact candidate path length.
// The search stops once the two layer depths sum to at least the best
// candidate: any shorter path would already have produced a candidate.
// Each step expands the smaller frontier, but never lets the two depths
// drift more than 6 layers apart, so a pocket around E (or S) is exhausted
// quickly while open boards still meet in the middle. Both frontiers share
// one queue array, S growing from the front and E from the back.
import { readFileSync, writeFileSync, readdirSync, mkdirSync } from 'node:fs';

const inputDir = process.env.MAKEFUN_INPUT_DIR || '/input';
const outputDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';
const caseFile = readdirSync(inputDir).find((name) => name.endsWith('.in'));
const buf = readFileSync(inputDir + '/' + caseFile);

// First line is N; then N rows of N characters, each row ending in LF.
let pos = 0;
let n = 0;
while (buf[pos] !== 10) {
  n = n * 10 + (buf[pos] - 48);
  pos++;
}
const gridStart = pos + 1;
const rowStride = n + 1;
const w = n + 4; // padded width: two border cells on each side
const grid = new Uint8Array(w * (n + 4));
grid.fill(35, 0, 2 * w);
grid.fill(35, (n + 2) * w);
for (let r = 0; r < n; r++) {
  const dst = (r + 2) * w;
  grid[dst] = 35;
  grid[dst + 1] = 35;
  grid[dst + w - 2] = 35;
  grid[dst + w - 1] = 35;
  buf.copy(grid, dst + 2, gridStart + r * rowStride, gridStart + r * rowStride + n);
}
const sAt = buf.indexOf(83, gridStart) - gridStart; // 'S'
const eAt = buf.indexOf(69, gridStart) - gridStart; // 'E'
const start = ((sAt / rowStride) | 0) * w + (sAt % rowStride) + 2 * w + 2;
const target = ((eAt / rowStride) | 0) * w + (eAt % rowStride) + 2 * w + 2;

// The eight knight moves as flat offsets in the padded grid.
const o1 = 2 * w - 1;
const o2 = 2 * w + 1;
const o3 = w - 2;
const o4 = w + 2;

const cells = n * n;
const queue = new Int32Array(cells);
const distB = new Int32Array(w * (n + 4));
let headA = 0;
let tailA = 0;
let headB = cells;
let tailB = cells;
let depthA = 0;
let depthB = 0;
let best = Infinity;
let bExhausted = false;

grid[start] = 35;
queue[tailA++] = start;
grid[target] = 66;
distB[target] = 1;
queue[--tailB] = target;

while (headA < tailA) {
  if (best <= depthA + depthB || bExhausted) break;
  const frontA = tailA - headA;
  const frontB = headB - tailB;
  let expandA;
  if (frontB === 0) expandA = true;
  else if (depthA - depthB >= 6) expandA = false;
  else if (depthB - depthA >= 6) expandA = true;
  else expandA = frontA <= frontB;

  if (expandA) {
    const layerEnd = tailA;
    depthA++;
    while (headA < layerEnd) {
      const idx = queue[headA++];
      let m = idx - o1;
      let b = grid[m];
      if (b === 46) { grid[m] = 35; queue[tailA++] = m; }
      else if (b === 66) { const c = depthA + distB[m] - 1; if (c < best) best = c; }
      m = idx - o2; b = grid[m];
      if (b === 46) { grid[m] = 35; queue[tailA++] = m; }
      else if (b === 66) { const c = depthA + distB[m] - 1; if (c < best) best = c; }
      m = idx - o3; b = grid[m];
      if (b === 46) { grid[m] = 35; queue[tailA++] = m; }
      else if (b === 66) { const c = depthA + distB[m] - 1; if (c < best) best = c; }
      m = idx - o4; b = grid[m];
      if (b === 46) { grid[m] = 35; queue[tailA++] = m; }
      else if (b === 66) { const c = depthA + distB[m] - 1; if (c < best) best = c; }
      m = idx + o3; b = grid[m];
      if (b === 46) { grid[m] = 35; queue[tailA++] = m; }
      else if (b === 66) { const c = depthA + distB[m] - 1; if (c < best) best = c; }
      m = idx + o4; b = grid[m];
      if (b === 46) { grid[m] = 35; queue[tailA++] = m; }
      else if (b === 66) { const c = depthA + distB[m] - 1; if (c < best) best = c; }
      m = idx + o1; b = grid[m];
      if (b === 46) { grid[m] = 35; queue[tailA++] = m; }
      else if (b === 66) { const c = depthA + distB[m] - 1; if (c < best) best = c; }
      m = idx + o2; b = grid[m];
      if (b === 46) { grid[m] = 35; queue[tailA++] = m; }
      else if (b === 66) { const c = depthA + distB[m] - 1; if (c < best) best = c; }
    }
    // One S layer after the E side runs out decides reachability: if a path
    // existed, that layer would expand next to an E-side cell.
    if (headB === tailB) bExhausted = true;
  } else {
    const layerEnd = tailB;
    depthB++;
    const storedDepth = depthB + 1;
    while (headB > layerEnd) {
      const idx = queue[--headB];
      let m = idx - o1;
      if (grid[m] === 46) { grid[m] = 66; distB[m] = storedDepth; queue[--tailB] = m; }
      m = idx - o2;
      if (grid[m] === 46) { grid[m] = 66; distB[m] = storedDepth; queue[--tailB] = m; }
      m = idx - o3;
      if (grid[m] === 46) { grid[m] = 66; distB[m] = storedDepth; queue[--tailB] = m; }
      m = idx - o4;
      if (grid[m] === 46) { grid[m] = 66; distB[m] = storedDepth; queue[--tailB] = m; }
      m = idx + o3;
      if (grid[m] === 46) { grid[m] = 66; distB[m] = storedDepth; queue[--tailB] = m; }
      m = idx + o4;
      if (grid[m] === 46) { grid[m] = 66; distB[m] = storedDepth; queue[--tailB] = m; }
      m = idx + o1;
      if (grid[m] === 46) { grid[m] = 66; distB[m] = storedDepth; queue[--tailB] = m; }
      m = idx + o2;
      if (grid[m] === 46) { grid[m] = 66; distB[m] = storedDepth; queue[--tailB] = m; }
    }
  }
}

const answer = best === Infinity ? -1 : best;
const outputPath = outputDir + '/' + caseFile.slice(0, -3) + '.out';
try {
  // The grader mounts the output directory, so the common path needs no
  // directory creation at all; only a missing directory pays for mkdir.
  writeFileSync(outputPath, answer + '\n');
} catch {
  mkdirSync(outputDir, { recursive: true });
  writeFileSync(outputPath, answer + '\n');
}
