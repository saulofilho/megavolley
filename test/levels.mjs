// The same two people, a clumsy one and a steady one, at each level. LEVEL=0, 1 or 2 plays only one of them.
import { game } from './player.mjs';
import { LEVELS } from '../src/sim.js';
const N = +process.env.N || 24, out = [];
const only = process.env.LEVEL, levels = only ? [+only] : [0, 1, 2]; for (const level of levels) for (const [name, who] of [['clumsy', { hand: .13 }], ['steady', { hand: .05 }]]) { let won = 0, f = 0, a = 0, ov = 0; for (let i = 0; i < N; i++) { const g = game({ teams: [i % 8, (i + 1 + i % 7) % 8], level, seed: i * 7 + 3 }, { ...who, seed: i + 1 }); if (g.phase !== 'over') ov++; won += g.sets[0] > g.sets[1]; f += g.line[0]?.[0] ?? 0; a += g.line[0]?.[1] ?? 0; } out.push([level, name, won / N]); console.log(LEVELS[level].padEnd(8), name.padEnd(8), `${Math.round(won / N * 100)}% won`, `${(f / N).toFixed(1)} - ${(a / N).toFixed(1)}`, ov ? `${ov} unfinished` : ''); }
const at = (l, n) => out.find(o => o[0] === l && o[1] === n)?.[2], ok = (c, s) => { if (!c) { console.log('  FAIL', s); process.exitCode = 1; } };
if (levels.includes(0)) { ok(at(0, 'steady') > .7, 'a steady hand should win on Rookie'); ok(at(0, 'clumsy') >= .45, 'Rookie should forgive a clumsy hand'); }
if (levels.includes(1)) ok(at(1, 'steady') > at(1, 'clumsy') + .3, 'on Pro the hand should matter');
if (levels.includes(2)) { ok(at(2, 'clumsy') < .35, 'Legend should not forgive'); ok(at(2, 'steady') < .7, 'Legend should be hard for a steady hand'); }
