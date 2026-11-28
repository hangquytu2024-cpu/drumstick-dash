// The three stages, farmyard to kitchen, as tile maps plus their difficulty numbers.
// Legend: # wall, . floor, S start, E exit gate, H hiding spot (hay bale / tablecloth),
// L low fence (jump over it, the farmer cannot), M mud or spilled gravy (slow),
// O oven (shoots flames), K carving knife on a rail, C corn, F farmer, P farmer patrol point,
// D guard dog's kennel.

export const STAGES = [
  {
    name: 'The Farmyard',
    theme: 'farm',
    tip: 'Hide in hay (E), jump low fences (Space). The guard dog smells you: feed it corn!',
    patrolSpeed: 2.1,
    chaseSpeed: 3.5,
    visionRange: 5.5,
    knifeSpeed: 3,
    ovenPeriod: 3.2,
    map: [
      '##############################',
      '#S.....C...#.......P.....C..E#',
      '#..........#............D....#',
      '#..HH......#....MMMM.....HH..#',
      '#..........L....MMMM.........#',
      '#....C.....#.................#',
      '######LL####......####LL######',
      '#.........P.......#..........#',
      '#..C.......F......#....C.....#',
      '#.....HH..........L..........#',
      '#.................#.....HH...#',
      '#...MMM...........#..........#',
      '####..########LL#####..#######',
      '#.........C.................P#',
      '#..HH..............MMM.......#',
      '#........P.......C.......HH..#',
      '#..C.....................C...#',
      '##############################',
    ],
  },
  {
    name: 'The Barn',
    theme: 'barn',
    tip: 'Carving knives slide on rails. Jump them! Click to toss corn as a decoy.',
    patrolSpeed: 2.3,
    chaseSpeed: 3.8,
    visionRange: 6,
    knifeSpeed: 3.6,
    ovenPeriod: 3,
    map: [
      '##############################',
      '#S..#.....C......#.....P...C.#',
      '#...#..HH........#...........#',
      '#...L........K...L....MM.....#',
      '#...#............#....MM..HH.#',
      '#C..####..########...........#',
      '#.......P...........#####L####',
      '#..HH..............O#.......C#',
      '#.......MMM....F....#..HH....#',
      '####L#######.......P#........#',
      '#..........#..K.....L....P...#',
      '#..C..HH...#........#........#',
      '#..........##L######....######',
      '#....P.....#.........C.......#',
      '#..MM......L....HH.......K...#',
      '#.......C..#.........D.......#',
      '#....HH....#..P...........C.E#',
      '##############################',
    ],
  },
  {
    name: 'The Kitchen',
    theme: 'kitchen',
    tip: 'Ovens blast fire when they glow. One more door to freedom!',
    patrolSpeed: 2.5,
    chaseSpeed: 4.1,
    visionRange: 6.5,
    knifeSpeed: 4.2,
    ovenPeriod: 2.6,
    map: [
      '##############################',
      '#S...O.....C....O.......O...C#',
      '#............................#',
      '#..HH.....K.......####...HH..#',
      '#.........##L##...#..........#',
      '#....C....#...#...#...P...C..#',
      '##L####...#.P.#...L..........#',
      '#......O..#...#...####..O#####',
      '#..P......##L##........K.....#',
      '#.........................HH.#',
      '#..HH..MM.....F.....P........#',
      '####L#####..O..########L######',
      '#.........K..................#',
      '#..C.......................C.#',
      '#......O#.....HH......#O.....#',
      '#.P.....#..........P..#......#',
      '#...HH..#...C.........#.....E#',
      '##############################',
    ],
  },
];

const OVEN_DIRS = [[0, 1], [0, -1], [1, 0], [-1, 0]];

// Turns a stage's map into a grid of terrain plus lists of the things standing on it.
export function parseStage(def) {
  const grid = [];
  const level = { grid, start: null, exit: null, farmers: [], patrol: [], corn: [], knives: [], ovens: [], dogs: [] };
  def.map.forEach((row, y) => {
    const line = [];
    [...row].forEach((ch, x) => {
      const at = { x: x + 0.5, y: y + 0.5 };
      let terrain = '.';
      if ('#HLMOE'.includes(ch)) terrain = ch;
      if (ch === 'S') level.start = at;
      if (ch === 'E') level.exit = at;
      if (ch === 'F') level.farmers.push(at);
      if (ch === 'P') level.patrol.push(at);
      if (ch === 'C') level.corn.push({ ...at, taken: false });
      if (ch === 'K') level.knives.push({ ...at });
      if (ch === 'D') level.dogs.push(at);
      if (ch === 'O') level.ovens.push({ tx: x, ty: y });
      line.push(terrain);
    });
    grid.push(line);
  });
  level.ovens.forEach((oven, i) => {
    const dir = OVEN_DIRS.find(([dx, dy]) => grid[oven.ty + dy]?.[oven.tx + dx] === '.') || [0, 1];
    oven.dx = dir[0];
    oven.dy = dir[1];
    oven.offset = (i * 1.37) % def.ovenPeriod;
  });
  return level;
}
