// Somebody at the keyboard: sees where the ball goes, presses near the right moment, with a hand as steady as you say.
import { newGame, step, serveGood, server } from '../src/sim.js'; import { seeded } from '../src/teams.js';
export function person(g, t, { hand = .06, lazy = false, seed = 9 } = {}) {
  const rng = seeded(seed), s = t ? 1 : -1; let plan = null, off = 0, aim = null, call = null, shot = null, hold = 0;
  return () => {
    const i = { x: 0, y: 0, hit: false, touch: false }; if (lazy) return i; const p = g.plan; if (p !== plan) { plan = p; off = (rng() + rng() - 1) * hand * 2; shot = rng(); hold = 0; }
    if (g.phase === 'serve' && g.serving === t && !g.fired) { if (aim === null) { const ok = []; for (let k = 0; k <= 1; k += .01) if (serveGood(server(g), g.kind, k)) ok.push(k); aim = ok[ok.length * .6 | 0] + (rng() + rng() - 1) * hand * 1.4; } i.hit = g.meter < aim; if (!i.hit) aim = null; return i; }
    if (!p || g.phase !== 'rally') { call = null; return i; }
    if (p.man.team === t) {
      if (['dig', 'over', 'save'].includes(p.kind)) { const d = p.x - p.man.x; if (Math.abs(d) > .12 && !p.leave) i.x = Math.sign(d); if (p.t < off + .05 && p.t > -.2 && !p.leave) i.hit = true; }
      if (p.kind === 'set') { call ??= ['quick', 'high', 'open', 'back'][rng() * 4 | 0]; if (call === 'quick') i.x = -s; if (call === 'back') i.x = s; if (call === 'high') i.y = -1; } else call = null;
      if (p.kind === 'attack') { const m = p.man; if (m.z === 0 && !m.jumped) i.hit = p.t < .4 + off * .5; else if (!m.swung) { i.hit = p.t < .03 + off && m.z > .1; if (!i.hit) i.hit = false; if (shot < .4) i.y = 1; else if (shot > .85 && i.hit) { i.hit = false; i.touch = true; } } }
    } else if (p.kind === 'attack') i.hit = p.t < .36 + off;
    return i;
  };
}
export function game(o, who = {}) { const g = newGame({ humans: [true, false], ...o }), p = person(g, 0, who); let n = 0; while (g.phase !== 'over' && n++ < 60 * 2400) step(g, [p()]); return g; }
