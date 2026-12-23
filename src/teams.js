// Eight invented clubs from the cities of BIG HELMETS. The same ones as BIG SNEAKERS. Ratings: spike, block, dig, set, serve, jump (60 to 95).
export const TEAMS = [
  { id: 'PDA', city: 'Port Dismal', name: 'Tugboats', mark: 'anchor', rate: [80, 90, 72, 74, 70, 74], c: { jersey: '#20357a', trim: '#f08a24', num: '#ffffff', paint: '#20357a', apron: '#20357a', word: '#f08a24' } },
  { id: 'CFN', city: 'Cactus Flat', name: 'Spines', mark: 'cactus', rate: [74, 66, 88, 84, 82, 76], c: { jersey: '#1f7a55', trim: '#f59ab0', num: '#ffffff', paint: '#f59ab0', apron: '#1f7a55', word: '#ffffff' } },
  { id: 'CLF', city: 'Coalfield', name: 'Sparks', mark: 'flame', rate: [90, 80, 68, 72, 86, 82], c: { jersey: '#2b2730', trim: '#f0541e', num: '#ffb02e', paint: '#f0541e', apron: '#2b2730', word: '#f0541e' } },
  { id: 'MST', city: 'Mount Static', name: 'Volts', mark: 'bolt', rate: [78, 72, 80, 90, 76, 94], c: { jersey: '#ffcb2e', trim: '#5a2a9a', num: '#3b1870', paint: '#5a2a9a', apron: '#5a2a9a', word: '#ffcb2e' } },
  { id: 'LKG', city: 'Lower Kingdom', name: 'Dukes', mark: 'crown', rate: [88, 82, 82, 86, 80, 84], c: { jersey: '#8a1c4c', trim: '#e7b93c', num: '#ffe69a', paint: '#8a1c4c', apron: '#8a1c4c', word: '#e7b93c' } },
  { id: 'HMN', city: 'Halfmoon', name: 'Howlers', mark: 'moon', rate: [72, 84, 94, 80, 74, 76], c: { jersey: '#3a72c8', trim: '#e8ecf6', num: '#ffffff', paint: '#2a4f96', apron: '#2a4f96', word: '#e8ecf6' } },
  { id: 'SNL', city: 'Snowline', name: 'Yetis', mark: 'paw', rate: [86, 92, 66, 70, 84, 80], c: { jersey: '#1d8a9c', trim: '#ffffff', num: '#ffffff', paint: '#1d8a9c', apron: '#14606e', word: '#ffffff' } },
  { id: 'RWD', city: 'Redwood', name: 'Lumber', mark: 'axe', rate: [82, 78, 84, 78, 90, 72], c: { jersey: '#c4231f', trim: '#ffffff', num: '#ffffff', paint: '#c4231f', apron: '#a01a1c', word: '#ffffff' } },
];
export const MARKS = {
  anchor: ['......###......', '.....#...#.....', '.....#...#.....', '......###......', '...#########...', '...#########...', '......###......', '......###......', '......###......', '#.....###.....#', '##....###....##', '###...###...###', '.####.###.####.', '..###########..', '....#######....'],
  cactus: ['......###......', '.....#####.....', '.....#####.....', '.##..#####.....', '####.#####.....', '####.#####..##.', '####.#####.####', '####.#####.####', '##########.####', '.#########.####', '...#######.####', '.....##########', '.....#########.', '.....#####.....', '.....#####.....'],
  flame: ['.......#.......', '.......##......', '......###......', '.....####...#..', '....#####..##..', '..#.######.##..', '.##.#########..', '.############..', '#####.#######..', '####...#######.', '####....######.', '#####...######.', '.####...#####..', '..####.#####...', '....#######....'],
  bolt: ['......#######..', '.....#######...', '.....######....', '....######.....', '....#####......', '...##########..', '...#########...', '..#########....', '......####.....', '.....####......', '.....###.......', '....###........', '....##.........', '...##..........', '...#...........'],
  crown: ['.......#.......', '......###......', '.......#.......', '#......#......#', '##....###....##', '#.#...###...#.#', '#.##.#####.##.#', '#.###########.#', '###############', '###############', '.#############.', '.#############.', '...............', '.#############.', '.#############.'],
  moon: ['.....#####.....', '...######......', '..#####........', '.#####.........', '.####.......#..', '#####......###.', '#####.......#..', '#####..........', '#####..........', '######........#', '.######......##', '.#############.', '..###########..', '...#########...', '.....#####.....'],
  paw: ['....##...##....', '...####.####...', '...####.####...', '.#.####.####.#.', '###.##...##.###', '####.......####', '####.#####.####', '.##.#######.##.', '...#########...', '..###########..', '..###########..', '..###########..', '..###########..', '...####.####...', '....##...##....'],
  axe: ['....##..##.....', '..####..###....', '.#####..####...', '######..#####..', '######..######.', '############## ', '######..######.', '######..#####..', '.#####..####...', '..####..###....', '....##..##.....', '......##.......', '......##.......', '......##.......', '......##.......'],
};
const NAMES = 'Okafor Varga Lindqvist Baptiste Moss Tanaka Duarte Kowal Reyes Hale Osei Brandt Fontaine Cruz Abara Novak Pike Silva Marsh Tuala Berg Ferro Quist Ames Dorsey Yusuf Lorne Whitlock Sato Ibarra Keane Prado Stokes Mbeki Farrow Galvan Holt Juric Lyle Nunes Achebe Bloom Castellan Dimitrov Easley Fairweather Goss Haddad Ito Jablonski Kemp Laurent Mercer Nkosi Oakes Petrov Quill Rashid Sorensen Toledo Udoh Vance Wexler Zielinski'.split(' ');
// in the order they start: opposite pairs, so there is always a hitter, a middle and a setter or an opposite in front
const POS = ['S', 'OH', 'MB', 'OP', 'OH', 'MB'], JOB = { S: 'Setter', OH: 'Outside', MB: 'Middle', OP: 'Opposite' };
//                 spike block dig  set serve jump height
const SHAPE = { S: [-14, -6, 4, 12, 0, -4, 1.88], OH: [4, -4, 6, -10, 4, 4, 1.96], MB: [2, 10, -12, -16, -8, 2, 2.05], OP: [8, 2, -6, -8, 4, 4, 2] };
export { JOB };
const seeded = s => () => { s = s + 0x6d2b79f5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
export { seeded };
export function roster(id) { // the same club always has the same six people
  const team = TEAMS[id], rng = seeded(id * 613 + 77), used = new Set(), list = [...NAMES]; for (let i = list.length - 1; i > 0; i--) { const j = Math.floor(seeded(8080 + i)() * (i + 1)); [list[i], list[j]] = [list[j], list[i]]; }
  return POS.map((pos, i) => {
    let n; do n = 1 + Math.floor(rng() * 18); while (used.has(n)); used.add(n);
    const s = SHAPE[pos], v = team.rate.map((r, k) => Math.max(40, Math.min(99, Math.round(r + s[k] + (rng() - .5) * 12))));
    return { id: id * 6 + i, club: id, pos, n, name: list[id * 6 + i], skin: Math.floor(rng() * 5), hair: Math.floor(rng() * 6), band: rng() < .25, beard: rng() < .3, h: s[6] + (rng() - .5) * .08, hit: v[0], blk: v[1], dig: v[2], set: v[3], srv: v[4], hop: v[5] };
  });
}
