// Two computers play a lot of volleyball: node test/averages.mjs
import { newGame, step } from '../src/sim.js';
export function season(n, o = {}) {
  const c = {}, add = (k, v = 1) => c[k] = (c[k] ?? 0) + v; let touches = 0, pts = 0, time = 0;
  for (let i = 0; i < n; i++) { const g = newGame({ teams: [i % 8, (i * 3 + 1) % 8 === i % 8 ? (i + 1) % 8 : (i * 3 + 1) % 8], humans: [false, false], length: 1, seed: i + 5, ...o }); let k = 0; while (g.phase !== 'over' && k++ < 60 * 3600) for (const e of step(g)) { add('e:' + e.k); if (e.k === 'point') { pts++; touches += e.rally; add('p:' + e.how); } if (e.k === 'spike') add('s:' + e.shot); if (e.k === 'set') add('set:' + e.play); } time += g.time; if (g.phase !== 'over') { console.log('unfinished', g.phase, g.score, g.sets); break; } }
  return { c, pts, touches: touches / pts, time: time / n };
}
if (process.argv[1].endsWith('averages.mjs')) { const r = season(+process.argv[2] || 10); console.log('points', r.pts, 'touches a rally', r.touches.toFixed(1), 'minutes a match', (r.time / 60).toFixed(1)); for (const [k, v] of Object.entries(r.c).sort()) console.log(k.padEnd(14), v, (v / r.pts * 100).toFixed(0) + '%'); }
