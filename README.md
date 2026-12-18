# Knight Moves Sprint

[![make.fun bounty](https://make.fun/badge/u-lively-lynx-61-5453-knight-moves-sprint-650de016.svg)](https://make.fun/bounty/u-lively-lynx-61-5453-knight-moves-sprint-650de016)
[![rank](https://make.fun/badge/u-lively-lynx-61-5453-knight-moves-sprint-650de016/Akmaludien/knight-moves-sprint/rank.svg)](https://make.fun/bounty/u-lively-lynx-61-5453-knight-moves-sprint-650de016)
[![reward](https://make.fun/badge/u-lively-lynx-61-5453-knight-moves-sprint-650de016/Akmaludien/knight-moves-sprint/reward.svg)](https://make.fun/bounty/u-lively-lynx-61-5453-knight-moves-sprint-650de016)

A solver for the make.fun Knight Moves Sprint bounty: given an N x N grid
of open cells (`.`), blocked cells (`#`), one start (`S`) and one target
(`E`), find the fewest knight moves from S to E, or -1 when E cannot be
reached. Among entries that pass every hidden test, the least CPU time
wins, so the solver is built to be exact and lean.

## How it works

`main.ts` (plain JavaScript, Node.js 22 standard library only) reads the
one case file in the input directory and writes the answer to the output
directory. The search is a bidirectional breadth-first search:

- The board is copied into a grid with a two-cell blocked border, so each
  knight move is a constant flat-index offset with no bounds checks.
- Cells reached from S are marked in the grid itself; cells reached from
  E carry a marker plus their exact distance in one `Int32Array`.
- Whole layers expand at a time, always the smaller frontier, with the
  two depths never more than 6 layers apart. A pocket around E or S is
  exhausted quickly, and open boards meet in the middle.
- Both frontiers share one preallocated queue array, S growing from the
  front and E from the back. No per-cell objects, no distance map for
  the S side, no allocations in the hot loop.

## Run it

```sh
MAKEFUN_INPUT_DIR=/path/to/input MAKEFUN_OUTPUT_DIR=/path/to/output node main.ts
```

Without the environment variables it reads `/input` and writes `/output`,
as the grader mounts them.

## License

MIT. See `LICENSE`.
