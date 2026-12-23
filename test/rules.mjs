// One rule at a time, read from matches the computer plays against itself.
import { newGame, step, LENGTHS } from '../src/sim.js';
import { game } from './player.mjs';
let bad = 0; const ok = (c, s) => { console.log(c ? '  ok  ' : '  FAIL', s); if (!c) { bad++; process.exitCode = 1; } };
const seen = { touches: 0, twice: 0, rot: 0, rotBad: 0, nan: 0, wrongServe: 0, finals: [], sides: [0, 0], plays: new Set(), how: new Set(), backFront: 0, slow: 0, kill: 0 };
for (let n = 0; n < 12; n++) {
  const g = newGame({ teams: [n % 8, (n + 3) % 8], humans: [false, false], length: n % 3 ? 0 : 1, seed: n + 40 }); let last = null, run = 0, orders = JSON.stringify(g.order), serving = g.serving, k = 0;
  while (g.phase !== 'over' && k++ < 60 * 3600) for (const e of step(g)) {
    if (e.k === 'point') { seen.how.add(e.how); if (g.count[0] > 3 || g.count[1] > 3) seen.touches++; last = null; run = 0; var win = e.t, before = JSON.parse(JSON.stringify(g.order)), was = g.serving, setEnd = g.setDone; }
    if (['serve', 'dig', 'shank', 'free', 'set', 'spike', 'dump'].includes(e.k)) { if (last && last === e.m && e.k !== 'serve' && !(e.k === 'set' && run === 'save')) seen.twice++; last = e.m; if (g.count[e.m.team] > 3) seen.touches++; }
    if (['block', 'soft', 'tool'].includes(e.k)) { last = null; if (![1, 2, 3].includes(g.order[e.m.team].indexOf(g.squads[e.m.team].indexOf(e.m)))) seen.backFront++; }
    if (e.k === 'set') seen.plays.add(e.play); if (e.k === 'dump') seen.plays.add('dump');
    if (e.k === 'server' && !setEnd && before) { if (g.serving !== win) seen.wrongServe++; const same = JSON.stringify(g.order[win]) === JSON.stringify(before[win]), turned = JSON.stringify(g.order[win]) === JSON.stringify([...before[win].slice(1), before[win][0]]); seen.rot++; if (was === win ? !same : !turned) seen.rotBad++; }
    if (![g.ball.x, g.ball.y, g.ball.z].every(Number.isFinite)) seen.nan++;
  }
  for (const l of g.line) seen.finals.push(l); seen.sides[g.sets[0] > g.sets[1] ? 0 : 1]++;
}
ok(!seen.nan, 'the ball is always somewhere'); ok(!seen.touches, 'three touches at the most'); ok(!seen.twice, 'nobody touches it twice in a row'); ok(!seen.wrongServe, 'whoever wins the point serves'); ok(seen.rot > 200 && !seen.rotBad, `a side that wins the serve back turns one place (${seen.rot} serves)`); ok(!seen.backFront, 'only the front row blocks');
ok(seen.finals.every(([a, b]) => Math.max(a, b) >= 15 && Math.abs(a - b) >= 2 && (Math.max(a, b) === 15 || Math.abs(a - b) === 2)), 'a set ends at fifteen, two clear'); ok(['open', 'quick', 'high', 'back', 'dump'].every(p => seen.plays.has(p)), 'the setter uses all five plays'); ok(['ace', 'kill', 'stuff', 'tool', 'wide', 'fault', 'error'].every(p => seen.how.has(p)), `points end in every way (${[...seen.how].join(', ')})`); ok(Math.min(...seen.sides) >= 3, `neither end is lucky (${seen.sides.join(' - ')})`);
const a = newGame({ seed: 9, humans: [false, false] }), b = newGame({ seed: 9, humans: [false, false] }); for (let i = 0; i < 9000; i++) { step(a); step(b); } ok(a.ball.x === b.ball.x && a.score.join() === b.score.join(), 'the same seed gives the same match');
const z = game({ teams: [0, 1], level: 0, seed: 4, short: { sets: 1, to: 5 } }, { lazy: true }); ok(z.phase !== 'over' || z.sets[1] === 1, 'somebody who never touches the keyboard does not win');
