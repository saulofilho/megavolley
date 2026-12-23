// The numbers a volleyball court has to respect.
import { newGame, step, over, serveGood, NET } from '../src/sim.js';
import { TEAMS, roster } from '../src/teams.js'; import { season } from './averages.mjs';
const ok = (c, s) => { console.log(c ? '  ok  ' : '  FAIL', s); if (!c) process.exitCode = 1; };
const g = newGame({ seed: 2 }); let narrow = 1; for (const t of TEAMS.keys()) for (const m of roster(t).map(p => ({ ...p, hopp: p.hop / 100 }))) for (const k of ['float', 'jump', 'under']) { let n = 0; for (let i = 0; i <= 1; i += .01) n += serveGood(m, k, i); narrow = Math.min(narrow, n / 100); }
ok(narrow > .1, `everybody has a serve that goes in (tightest window ${Math.round(narrow * 100)}% of the bar)`); ok(over(3.2, 1, 4, 17) > NET && over(2.7, 1, 4, 17) < NET, 'a steep spike needs a high contact'); ok(over(3.2, 3.4, 4, 17) < NET, 'nobody hits steep from the back row');
const r = season(8), p = k => (r.c['p:' + k] ?? 0) / r.pts; console.log(`        ${r.pts} points, ${r.touches.toFixed(1)} touches a rally: kills ${Math.round((p('kill') + p('tool')) * 100)}%, blocks ${Math.round(p('stuff') * 100)}%, aces ${Math.round(p('ace') * 100)}%, faults ${Math.round(p('fault') * 100)}%`);
ok(r.touches > 6 && r.touches < 14, 'rallies are neither ping-pong nor for ever'); ok(p('kill') + p('tool') > .28, 'the attack wins more points than anything else'); ok(p('ace') < .18 && p('stuff') < .28, 'serve and block do not run the game');
