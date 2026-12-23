// The rules of volleyball seen from the side. No picture, no sound, no clock: step() moves everything one sixtieth of a second.
// Metres and seconds. x runs along the court with the net at 0, y from the far line (0) to the near one (9), z up.
import { TEAMS, roster, seeded } from './teams.js';
export const TICK = 1 / 60, G = 9.8, NET = 2.43, HALF = 9, WIDE = 9, R = .13;
export const LEVELS = ['Rookie', 'Pro', 'Legend'], LENGTHS = [{ sets: 1, to: 15 }, { sets: 3, to: 15 }, { sets: 3, to: 25 }, { sets: 5, to: 25 }];
export const PLAYS = { open: 'Open', quick: 'Quick', high: 'High ball', back: 'Back row', dump: 'Dump' };
// how the computer sees: seconds before it moves, how badly it times things, how often it touches the ball well, how often it picks the right shot, handicap
const SKILL = [{ react: .36, err: .15, neat: .15, wit: .2, gift: -.2 }, { react: .25, err: .08, neat: .4, wit: .5, gift: -.05 }, { react: .15, err: .05, neat: .55, wit: .75, gift: 0 }], MATE = { react: .22, err: .07, neat: .35, wit: .5, gift: 0 };
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), sgn = t => t ? 1 : -1, away = t => 1 - t;
const lane = (t, rel) => t ? WIDE - rel : rel; // rel counts from the left hand of the team to the right
export const reach = m => m.h + .5, leap = m => .68 + .3 * m.hopp, rise = m => Math.sqrt(2 * leap(m) / G);
const depth = m => m.x * sgn(m.team);

export function newGame({ teams = [0, 1], humans = [true, false], length = 0, level = 0, seed = 1, short } = {}) {
  const g = { teams, clubs: teams.map(i => TEAMS[i]), humans, level, rule: short ?? LENGTHS[length], rng: seeded(seed), time: 0, score: [0, 0], sets: [0, 0], line: [], set: 1, serving: 0, events: [], phase: 'ready', wait: 1.4, over: false, was: [{}, {}], call: [null, null], lock: [null, null], shift: [0, 0], ctl: [null, null], count: [0, 0], rally: 0, long: 0, ball: { x: 0, y: 4.5, z: 1, vx: 0, vy: 0, vz: 0, kind: 'held', spin: 0 } };
  g.squads = teams.map((id, t) => roster(id).map(p => ({ ...p, team: t, x: sgn(t) * 5, y: 4.5, z: 0, vz: 0, dir: -sgn(t), pose: 'stand', step: 0, busy: 0, wait: 0, swing: 0, swung: false, dive: 0, press: -9, tx: 0, ty: 0, hitp: p.hit / 100, blkp: p.blk / 100, digp: p.dig / 100, setp: p.set / 100, srvp: p.srv / 100, hopp: p.hop / 100, stat: { kill: 0, tries: 0, ace: 0, block: 0, dig: 0, err: 0 } })));
  g.order = [[0, 1, 2, 3, 4, 5], [0, 1, 2, 3, 4, 5]]; g.first = g.rng() < .5 ? 0 : 1; g.serving = g.first; line(g, true); return g;
}
const say = (g, k, o) => g.events.push({ k, ...o }), rnd = (g, a = 1) => (g.rng() + g.rng() - 1) * a;
const brain = (g, t) => g.humans[t] ? MATE : g.humans[1 - t] ? SKILL[g.level] : SKILL[1];
const gift = (g, m) => brain(g, m.team).gift;
export const spot = (g, m) => g.order[m.team].indexOf(g.squads[m.team].indexOf(m)), front = (g, m) => { const p = spot(g, m); return p > 0 && p < 4; };
export const server = g => g.squads[g.serving][g.order[g.serving][0]];
export const target = g => g.set === g.rule.sets && g.rule.sets > 1 ? 15 : g.rule.to;

// ---- where everybody stands
const REL = [7.4, 7.4, 4.5, 1.6, 1.6, 4.5];
function home(g, m) {
  const t = m.team, p = spot(g, m), f = front(g, m), has = g.phase === 'rally' && g.turn === t, rel = REL[p], lean = (rel - 4.5) * .17;
  if (g.phase !== 'rally') { if (t === g.serving) return p === 0 ? [9.5, lane(t, 5.6)] : f ? [1 + (rel - 4.5) * .1, lane(t, rel)] : [6.4 + lean, lane(t, rel)]; if (m.pos === 'S') return [f ? 1.2 : 3.1, lane(t, 6.2)]; return f ? [4.1 + lean, lane(t, rel)] : [6.9 + lean, lane(t, rel)]; }
  const own = f ? { MB: 4.5, OH: 1.6, OP: 7.4, S: 7.4 }[m.pos] : { MB: 1.6, OH: 4.5, OP: 7.4, S: 7.4 }[m.pos], l = (own - 4.5) * .17;
  if (has) { if (m.pos === 'S') return [1, lane(t, 5.6)]; return f ? [3.5 + l, lane(t, own)] : [5.6 + l, lane(t, own)]; }
  const foe = g.plan?.kind === 'attack' ? g.plan : null;
  if (f) { const wall = foe && g.wall?.includes(m); return wall ? [.42, foe.y + (g.wall[0] === m ? 0 : g.wall[0].y > m.y ? -.75 : .75)] : foe ? [3.7, lane(t, own)] : [.8, lane(t, own)]; }
  return [6.5 + l * 1.4 + g.shift[t], lane(t, own)];
}
function line(g, now) { for (const s of g.squads) for (const m of s) { const [d, y] = home(g, m); m.tx = d * sgn(m.team); m.ty = y; if (now) { m.x = m.tx; m.y = m.ty; } } }

// ---- the ball
const fall = (z, vz, h) => { const D = vz * vz + 2 * G * (z - h); return D < 0 ? null : (vz + Math.sqrt(D)) / G; };
function lob(g, x, y, z, peak) { const b = g.ball; peak = Math.max(peak, b.z + .15, z + .15); b.vz = Math.sqrt(2 * G * (peak - b.z)); const T = (b.vz + Math.sqrt(2 * G * (peak - z))) / G; b.vx = (x - b.x) / T; b.vy = (y - b.y) / T; }
function drive(g, x, y, speed) { const b = g.ball, T = Math.abs(x - b.x) / speed; b.vx = (x - b.x) / T; b.vy = (y - b.y) / T; b.vz = (R - b.z) / T + G * T / 2; }
export function over(z, d, land, speed) { const T = (d + land) / speed, vz = (R - z) / T + G * T / 2, t = d / speed; return z + vz * t - G * t * t / 2; } // height of a driven ball as it passes the net
function touch(g, m, kind) { g.last = m.team; g.lastMan = m; g.count[m.team]++; g.count[1 - m.team] = 0; g.ball.kind = kind; g.rally++; }
function track(g, delay = true) { // after every touch: where is it going, and whose is it now
  const b = g.ball, T = fall(b.z, b.vz, R) ?? 0; g.land = { x: b.x + b.vx * T, y: b.y + b.vy * T, t: T }; const t = Math.abs(g.land.x) < .02 ? b.x < 0 ? 0 : 1 : g.land.x < 0 ? 0 : 1;
  if (t !== g.turn) { g.turn = t; g.count[t] = 0; g.call[t] = null; } if (delay) for (const m of g.squads[t]) m.wait = Math.max(m.wait, brain(g, t).react * (.7 + g.rng() * .6) * ({ spike: 1.75, tip: 3, stuff: 2.1, tool: 1.5 }[b.kind] ?? .5)); assign(g);
}
const run = m => 4.3 + m.hopp * 1.3;
export const out = g => Math.abs(g.land.x) > HALF + R || g.land.y < -R || g.land.y > WIDE + R;
function assign(g) {
  const t = g.turn, c = g.count[t], b = g.ball; g.plan = null; if (c >= 3) return; const men = g.squads[t].filter(m => m !== g.lastMan || c === 0);
  const at = h => { const T = fall(b.z, b.vz, h); return T === null ? null : { t: T, x: b.x + b.vx * T, y: b.y + b.vy * T }; }, late = (m, p) => Math.max(0, Math.abs(p.x - m.x) - .4) / run(m) + m.wait + (m.z > 0 ? .4 : 0) - p.t;
  if (c === 1) { const p = at(2.25), s = men.find(m => m.pos === 'S') ?? men.reduce((a, m) => Math.abs(m.x - b.x) < Math.abs(a.x - b.x) ? m : a); if (p && late(s, p) < .05) { g.plan = { kind: 'set', man: s, ...p, z: 2.25 }; return; } }
  const p = at(.8) ?? { t: g.land.t, x: g.land.x, y: g.land.y }, best = [...men].sort((m, n) => late(m, p) + (m.pos === 'S' && c === 0 ? .25 : 0) - late(n, p) - (n.pos === 'S' && c === 0 ? .25 : 0) || Math.abs(m.x - p.x) + Math.abs(m.y - p.y) * .3 - Math.abs(n.x - p.x) - Math.abs(n.y - p.y) * .3)[0];
  g.plan = { kind: c === 2 ? 'over' : c === 1 ? 'save' : 'dig', man: best, ...p, z: .8 };
}

// ---- touches
function bump(g, m) {
  const b = g.ball, B = brain(g, m.team), sp = Math.hypot(b.vx, b.vz), gap = Math.abs(m.x - b.x), me = g.humans[m.team], late = g.time - m.press; let q = .47 + (m.digp + gift(g, m)) * .42 - Math.max(0, sp - 7) * .07 - gap * .42 - (m.dive > 0 ? .16 : 0) - (b.float ? .1 : 0) + rnd(g, .22), grade = '';
  if (me && late < .26) { grade = late < .1 ? 'Perfect' : 'Good'; q += late < .1 ? .3 : .16; } else if (!me && g.rng() < B.neat) q += .18;
  const kind = g.plan.kind, t = m.team, hard = b.kind === 'spike'; touch(g, m, 'pass'); b.float = false; m.pose = m.dive > 0 ? 'dive' : 'bump'; m.busy = m.dive > 0 ? .6 : .3; if (hard) m.stat.dig++; b.z = Math.max(b.z, .5);
  if (q < .14) { b.vx = rnd(g, 9) + sgn(t) * 2.5; b.vz = 3.5 + g.rng() * 4; b.vy = rnd(g, 2); say(g, 'shank', { m }); } else if (kind === 'over') { lob(g, -sgn(t) * clamp(6 + rnd(g, 3) * (1.4 - q), 2, 8.6), 2 + g.rng() * 5, R, 5); b.kind = 'free'; say(g, 'free', { m }); }
  else if (kind === 'save') { set(g, m, 'high', clamp(q, .2, .8)); return; } else { const e = Math.max(0, .95 - q); lob(g, sgn(t) * Math.max(.35, .95 + Math.abs(rnd(g, 5.5)) * e + e * 1.3), clamp(lane(t, 5.6) + rnd(g, 4) * e, .8, 8.2), 2.25, 4.5 + g.rng() * .5 + (1 - q) * .6); g.lock[t] = { x: g.was[t].x, y: g.was[t].y }; g.call[t] = null; say(g, 'dig', { m, hard, grade, dive: m.dive > 0 }); }
  track(g, false);
}
const SPOT = { open: [1.15, 7.6, 1.35], quick: [.85, 4.5, .4], high: [1.2, 1.4, 2.5], back: [3.4, 5.4, 1.7] };
export function hitters(g, t) { const f = g.squads[t].filter(m => front(g, m) && m !== g.lastMan), b = g.squads[t].filter(m => !front(g, m) && m !== g.lastMan && m.pos !== 'S'), by = (l, ...p) => p.map(k => l.find(m => m.pos === k)).find(Boolean); return { quick: by(f, 'MB'), high: by(f, 'OH', 'OP'), open: by(f, 'OP', 'OH'), back: by(b, 'OP', 'OH', 'MB') }; }
function set(g, m, kind, q = 1) {
  const t = m.team, b = g.ball; if (kind === 'dump') { touch(g, m, 'tip'); m.pose = 'tip'; m.busy = .4; m.stat.tries++; lob(g, -sgn(t) * (2 + g.rng() * 1.4), clamp(b.y + rnd(g, 4), 1, 8), R, 3.05); g.hitter = m; say(g, 'dump', { m }); return track(g); }
  if (g.count[t] === 1 || q === 1) { touch(g, m, 'set'); if (m.pose !== 'bump' && m.pose !== 'dive') m.pose = 'set'; m.busy = .3; } else b.kind = 'set'; const h = hitters(g, t); if (Math.abs(b.x) > 3 && kind === 'quick') kind = 'high'; let man = h[kind] ?? h.high ?? h.open ?? h.back; if (!man) man = g.squads[t].find(p => p !== m); if (!h[kind]) kind = Object.keys(h).find(k => h[k] === man) ?? 'high';
  const [d, rel, up] = SPOT[kind], e = (1.15 - m.setp - gift(g, m) * .5) * (2 - q), z = reach(man) + leap(man) - .07; lob(g, sgn(t) * Math.max(.45, d + rnd(g, .9) * e), lane(t, rel) + rnd(g, .5) * e, z, z + up + rnd(g, .3) * e);
  const T = fall(b.z, b.vz, z); g.turn = t; g.land = { x: b.x + b.vx * fall(b.z, b.vz, R), y: b.y, t: 9 }; g.plan = { kind: 'attack', play: kind, man, t: T, x: b.x + b.vx * T, y: b.y + b.vy * T, z, off: rnd(g, brain(g, t).err * 1.6) }; man.swung = false; man.jumped = false; say(g, 'set', { m, play: kind, man });
  const o = 1 - t, men = g.squads[o].filter(p => front(g, p)).sort((a, c) => Math.abs(a.y - g.plan.y) - Math.abs(c.y - g.plan.y)); g.wall = men.slice(0, kind === 'high' || kind === 'open' ? 2 : 1); g.wall.forEach((p, i) => { p.jumped = false; const B = brain(g, o); p.leapAt = T - rise(p) + .05 + rnd(g, B.err * 1.8); p.lazy = kind === 'quick' ? g.rng() > .35 + B.wit * .4 : kind === 'back' ? g.rng() > .5 : g.rng() > .75 + B.wit * .2; });
}
function strike(g, m, shot, q) {
  const b = g.ball, t = m.team, o = -sgn(t); if (!g.humans[t] && ['deep', 'steep'].includes(shot) && b.z < 2.72 && g.rng() < .1 + brain(g, t).wit * .3) shot = 'roll'; const pw = clamp(m.hitp + gift(g, m), .3, 1), e = (1.35 - pw) * (1.7 - q), v = 12.6 + 6.4 * pw * (.45 + q * .55); touch(g, m, 'spike'); g.hitter = m; m.stat.tries++; m.pose = 'hit'; m.busy = .3; const y = clamp(b.y + (WIDE / 2 - b.y) * g.rng() * 1.3 + rnd(g, 2.5), .8, 8.2);
  if (shot === 'tip') { b.kind = 'tip'; m.pose = 'tip'; lob(g, o * (2.3 + rnd(g, 1.2) * e), y, R, Math.max(b.z + .26, NET + .36)); } else if (shot === 'roll') { b.kind = 'tip'; lob(g, o * (7.5 + rnd(g, 2) * e), y, R, b.z + 1.1); } else { let d = shot === 'steep' ? 3.6 : 7.3; while (d < 8.6 && over(b.z, Math.abs(b.x), d, v) < NET + .16) d += .1; drive(g, o * Math.max(2.8, d + rnd(g, 3) * e), y, v); }
  say(g, 'spike', { m, shot, v, grade: q > .86 ? 'Perfect' : q > .6 ? 'Good' : 'Late' }); track(g);
}
function wallCheck(g, at, y) { // hands above the net?
  const b = g.ball, o = b.vx > 0 ? 1 : 0; if (!['spike', 'tip', 'serve'].includes(b.kind) || b.kind === 'serve' || g.last === o) return false;
  for (const m of g.squads[o]) { if (m.z < .2 || Math.abs(m.x) > .9 || Math.abs(m.y - y) > .65) continue; const top = reach(m) + .06 + m.z, gap = top - at; if (gap < -.02) continue; const bl = m.blkp + gift(g, m), a = g.hitter; if (g.rng() < .3 + (a.hitp + gift(g, a)) * .35 - bl * .2) continue; const r = g.rng(), stuff = clamp(.06 + gap * .65 + (bl - a.hitp) * .5, .08, .7);
    m.busy = .3; b.x = sgn(o) * .02; b.z = at; g.last = o; g.lastMan = m; if (r < stuff) { b.kind = 'stuff'; b.x = -sgn(o) * .05; b.vx = -sgn(o) * (3.5 + g.rng() * 4); b.vz = -4 - g.rng() * 3; g.count = [0, 0]; g.stuffed = m; say(g, 'block', { m, on: a }); } else if (r < stuff + (1 - stuff) * .68) { b.kind = 'touch'; g.count = [0, 0]; b.vx = sgn(o) * (2.2 + g.rng() * 2.4); b.vz = 4.5 + g.rng() * 2; b.vy *= .3; say(g, 'soft', { m }); } else { b.kind = 'tool'; g.count = [0, 0]; b.vx = sgn(o) * (8 + g.rng() * 3); b.vz = 4 + g.rng() * 2; say(g, 'tool', { m, on: a }); }
    g.turn = -1; track(g); return true; }
  return false;
}
function fly(g) {
  const b = g.ball, x0 = b.x; b.vz -= G * TICK; if (b.float) { b.vx += Math.sin(g.time * 9 + b.float) * 3.2 * TICK; const t = g.serving; if (g.humans[t]) b.vx += (g.was[t].x || 0) * 2.2 * TICK; } b.x += b.vx * TICK; b.y += b.vy * TICK; b.z += b.vz * TICK - G * TICK * TICK / 2 * -1; b.spin += b.vx * TICK * 1.6;
  if (b.float) { const T = fall(b.z, b.vz, R) ?? 0, dx = b.x + b.vx * T - g.land.x; g.land.x += dx; if (g.plan) g.plan.x += dx; }
  if (x0 * b.x <= 0 && x0 !== b.x) { // passing the net
    const at = b.z, y = b.y; if (wallCheck(g, at, y)) return;
    if (at < NET + R * .5) { const side = x0 < 0 ? -1 : 1, t = x0 < 0 ? 0 : 1; if (at > NET - .05 && b.vz < 2) { b.vx *= .35; b.vz = Math.max(1.4, -b.vz * .3); b.float = false; say(g, 'tape', {}); g.turn = -1; track(g); return; }
      const by = g.lastMan; b.x = side * R; b.vx = side * (.5 + Math.abs(b.vx) * .05); b.vz = Math.min(b.vz * .2, 0); b.vy *= .2; b.float = false; const was = b.kind; b.kind = 'net'; g.turn = t; if (was === 'serve') g.count[t] = 3; say(g, 'net', { m: by }); const T = fall(b.z, b.vz, R); g.land = { x: b.x + b.vx * T, y: b.y, t: T }; for (const m of g.squads[t]) m.wait = Math.max(m.wait, .1); assign(g); }
  }
  if (b.z <= R) { b.z = R; dead(g); }
}
function dead(g) {
  const b = g.ball, wide = Math.abs(b.x) > HALF + R || b.y < -R || b.y > WIDE + R, w = wide ? 1 - g.last : b.x < 0 ? 1 : 0, m = g.lastMan; let how = 'floor', hero = m;
  const from = b.kind !== 'tool' && g.from && g.from.team === w && g.last !== w && g.count[1 - w] < 2 ? g.from : null; // one bad touch still belongs to whoever hit it
  if (from) { how = from.kind === 'serve' ? 'ace' : 'kill'; hero = from.m; hero.stat[from.kind === 'serve' ? 'ace' : 'kill']++; }
  else if (b.kind === 'net' || (b.kind === 'serve' && wide)) { how = g.rally <= 1 ? 'fault' : 'error'; m.stat.err++; } else if (b.kind === 'serve') { how = 'ace'; m.stat.ace++; } else if (b.kind === 'stuff') { how = 'stuff'; hero = g.stuffed; hero.stat.block++; } else if (b.kind === 'tool') { how = 'tool'; hero = g.hitter; hero.stat.kill++; }
  else if (wide && (b.kind === 'spike' || b.kind === 'tip' || b.kind === 'free')) { how = 'wide'; m.stat.err++; } else if (b.kind === 'spike' || b.kind === 'tip') { how = m.team === w ? 'kill' : 'error'; m.stat[m.team === w ? 'kill' : 'err']++; }
  g.score[w]++; g.long = Math.max(g.long, g.rally); g.phase = 'dead'; g.wait = 2.3; g.winner = w; g.plan = null; b.vz = Math.abs(b.vz) * .5; b.vx *= .6; b.vy *= .5; b.rest = true; say(g, 'floor', { v: b.kind === 'spike' ? 1 : .5, x: b.x, y: b.y }); say(g, 'point', { t: w, how, m: hero, wide, rally: g.rally });
  for (const m of g.squads.flat()) { m.wait = 0; if (m.z === 0 && m.dive <= 0) { m.pose = m.team === w ? 'cheer' : 'sad'; m.busy = 1.5 + g.rng() * .5; } }
  const T = target(g), [a, c] = g.score; if (Math.max(a, c) >= T && Math.abs(a - c) >= 2) { g.sets[w]++; g.line.push([...g.score]); g.over = g.sets[w] > g.rule.sets / 2; g.wait = g.over ? 1.4 : 2.8; say(g, g.over ? 'over' : 'set-won', { t: w }); g.setDone = true; }
}
function next(g) {
  if (g.over) { g.phase = 'over'; return; } if (g.setDone) { g.setDone = false; g.set++; g.score = [0, 0]; g.order = [[0, 1, 2, 3, 4, 5], [0, 1, 2, 3, 4, 5]]; g.first = 1 - g.first; g.serving = g.first; say(g, 'new-set', { set: g.set }); } else if (g.winner !== g.serving) { g.serving = g.winner; g.order[g.serving].push(g.order[g.serving].shift()); }
  g.phase = 'ready'; g.wait = 1.5; g.rally = 0; g.count = [0, 0]; g.from = null; g.wall = null; g.plan = null; g.meter = 0; g.kind = 'float'; g.fired = false; g.call = [null, null]; g.shift = [0, 0]; const s = server(g); say(g, 'server', { m: s }); for (const m of g.squads.flat()) { m.swing = m.dive = m.busy = 0; }
}

// ---- the serve
export const SERVES = { float: { z: .28, v: 12.6 }, jump: { z: 0, v: 17 }, under: { z: 0, v: 0 } };
const serveZ = (m, k) => k === 'jump' ? reach(m) + leap(m) * .8 : k === 'under' ? 1.1 : reach(m) + .05;
export const serveLand = k => 1.4 + k * 9.2; // the bar runs from the net to past the end line
export function serveGood(m, kind, k) { const d = serveLand(k); return d < HALF - .1 && (kind === 'under' ? d > 1.5 : over(serveZ(m, kind), 9.2, d, SERVES[kind].v) > NET + .12); }
function serve(g) { const m = server(g), t = m.team, b = g.ball, d = serveLand(g.meter) + rnd(g, .5) * (1.25 - m.srvp - gift(g, m)); b.x = sgn(t) * 9.2; b.z = serveZ(m, g.kind); b.y = m.y; g.turn = t; g.count = [0, 0]; touch(g, m, 'serve'); g.phase = 'rally'; g.rally = 1; m.pose = g.kind === 'under' ? 'bump' : 'hit'; m.busy = .3; const y = 1.5 + g.rng() * 6; if (g.kind === 'under') lob(g, -sgn(t) * d, y, R, 5.4); else drive(g, -sgn(t) * d, y, SERVES[g.kind].v); b.float = g.kind === 'float' ? 1 + g.rng() * 5 : false; g.from = { kind: 'serve', m, team: t }; say(g, 'serve', { m, kind: g.kind }); track(g); }
function prepare(g, i) { // hold to fill the bar, let go to serve
  const m = server(g), t = m.team, b = g.ball, B = brain(g, t); m.dir = -sgn(t); if (g.fired) { g.toss -= TICK; b.x = m.x + m.dir * .35; b.z += b.vz * TICK; b.vz -= G * TICK; if (g.kind === 'jump' && !m.jumped && g.toss < rise(m) * .8) { m.jumped = true; m.vz = Math.sqrt(2 * G * leap(m)); m.z = .01; m.pose = 'rise'; m.busy = 1; } m.x += m.dir * .5 * TICK * (g.kind === 'jump' ? 2.4 : 1); if (g.toss <= 0) serve(g); return; }
  b.x = m.x + m.dir * .4; b.y = m.y; b.z = 1.15; b.vx = b.vy = 0; b.kind = 'held'; m.pose = 'hold'; m.busy = .1; let go = false;
  if (g.humans[t]) { const w = g.was[t]; if (i.y && i.y !== w.y && !g.meter) { const l = ['under', 'float', 'jump'], n = clamp(l.indexOf(g.kind) - Math.sign(i.y), 0, 2); if (l[n] !== g.kind) { g.kind = l[n]; say(g, 'pick', {}); } } if (i.hit && (g.meter || !w.hit)) { g.meter += TICK / 1.15; if (g.meter >= 1) { g.meter = 1; go = true; } } else if (g.meter) go = true; }
  else { g.think = (g.think ?? 0) + TICK; if (g.think > .5) { if (!g.goal) { const wild = g.rng(); g.kind = wild < m.srvp - .5 + B.wit * .2 ? 'jump' : wild > .93 - B.wit * .06 ? 'under' : 'float'; let lo = 1, hi = 0; for (let k = 0; k <= 1; k += .01) if (serveGood(m, g.kind, k)) { lo = Math.min(lo, k); hi = k; } g.goal = hi - (hi - lo) * (.2 + g.rng() * .4) + rnd(g, B.err * 2); } g.meter += TICK / 1.15; if (g.meter >= g.goal) go = true; } }
  if (go) { g.fired = true; g.goal = null; g.think = 0; m.jumped = false; m.pose = 'toss'; m.busy = 2; g.toss = g.kind === 'under' ? .28 : .62; b.z = g.kind === 'under' ? 1.1 : 1.9; const z = serveZ(m, g.kind); b.vz = (z - b.z) / g.toss + G * g.toss / 2; say(g, 'toss', { m }); }
}

// ---- people
function jump(g, m) { if (m.z > 0 || m.dive > 0) return; m.vz = Math.sqrt(2 * G * leap(m)); m.z = .01; m.jumped = true; m.pose = 'rise'; m.busy = 9; say(g, 'jump', { m }); }
function choose(g, m, B) { // the computer looks at the hands in front of it
  const p = g.plan, up = (g.wall ?? []).filter(w => w.z > .3 && Math.abs(w.y - p.y) < .9).length; if (p.play === 'back') return g.rng() < .12 ? 'roll' : 'deep'; if (g.rng() > B.wit) return ['deep', 'deep', 'steep', 'tip', 'roll'][g.rng() * 5 | 0]; return up > 1 ? ['tip', 'roll', 'deep', 'tip'][g.rng() * 4 | 0] : up ? ['deep', 'tip', 'deep', 'steep'][g.rng() * 4 | 0] : g.rng() < .75 ? 'steep' : 'deep';
}
function plays(g, t, q) { // which ball the computer's setter gives
  const B = brain(g, t), h = hitters(g, t), r = g.rng(); if (Math.abs(g.ball.x) > 2.6) return 'high'; if (r < .05) return 'dump'; if (h.quick && r < .32 + B.wit * .1) return 'quick'; if (h.back && r > .84) return 'back'; return g.rng() < .5 ? 'high' : 'open';
}
function attack(g, i) {
  const p = g.plan, m = p.man, t = m.team, b = g.ball, me = g.humans[t], B = brain(g, t), w = g.was[t], tap = i.hit && !w.hit, soft = i.touch && !w.touch, hand = reach(m) + m.z, auto = me && g.level === 0;
  if (m.z === 0 && !m.jumped && m.dive <= 0) { const wait = p.t - rise(m), gap = Math.abs(p.x + sgn(t) * .32 - m.x); if (wait < gap / 5.6 + .12 || p.play === 'quick') { m.tx = p.x + sgn(t) * .32; m.ty = p.y; m.rush = true; } if (gap < .35 && wait < .2 && wait > 0) { m.pose = 'load'; m.busy = .05; } if (me && !auto ? (tap || soft) && p.t < .95 : wait <= (me ? 0 : p.off)) { m.x += clamp(p.x + sgn(t) * .32 - m.x, -.5, .5); jump(g, m); return; } }
  else if (m.z > 0) { m.x += clamp(b.x + sgn(t) * .3 - m.x, -1.6 * TICK, 1.6 * TICK); if (!m.swung) { if (me ? tap || soft : Math.abs(b.z - hand) < .2 + rnd(g, B.err) && p.t < .12) { m.swung = true; m.swing = .16; m.soft = soft; m.shot = me ? null : choose(g, m, B); m.pose = 'hit'; } } }
  if (m.swing > 0) { m.swing -= TICK; const gap = Math.abs(b.z - hand); if (gap < .42 && Math.abs(b.x - m.x) < .95) { const fwd = (i.x || 0) * -sgn(t), shot = m.shot ?? (m.soft || i.touch ? 'tip' : i.y > .4 || fwd < -.4 ? 'steep' : i.y < -.4 ? 'roll' : 'deep'); return strike(g, m, shot, clamp(1.08 - gap * 1.15 - (1 - m.z / leap(m)) * .55, .1, 1)); } }
  if (b.z < 1.9 && b.vz < 0) { g.plan = null; assign(g); if (g.plan) { g.plan.kind = 'over'; if (m.z === 0 && !m.swing) g.plan.man = m; } }
}
function people(g, inp) {
  const p = g.plan;
  for (const m of g.squads.flat()) {
    const t = m.team, i = inp[t], me = g.humans[t], w = g.was[t], mine = p && p.man === m && ['dig', 'over', 'save'].includes(p.kind); m.rush = false; m.wait = Math.max(0, m.wait - TICK); m.busy = Math.max(0, m.busy - TICK); if (m.dive > 0) { m.dive -= TICK; m.x += m.dir * TICK * 5 * Math.max(0, m.dive - .35); if (m.dive <= 0) m.dive = 0; }
    if (m.z > 0) { m.z += m.vz * TICK; m.vz -= G * TICK; if (m.z <= 0) { m.z = 0; m.busy = .12; m.pose = 'load'; m.wait = Math.max(m.wait, .1); say(g, 'land', { m }); } }
    let by = null; if (g.phase === 'rally' && mine) {
      const gap = p.x - m.x, press = i.hit && !w.hit || i.touch && !w.touch; if (me) { if (press) m.press = g.time; if (i.x) by = i.x; if (press && Math.abs(gap) > .55 && Math.abs(gap) < 2.3 && p.t < .5 && m.z === 0 && m.dive <= 0) { m.dive = .75; m.dir = Math.sign(gap); m.pose = 'dive'; m.busy = .9; say(g, 'dive', { m }); } }
      else if (!out(g) && m.wait <= 0 && Math.abs(gap) > .7 && Math.abs(gap) < 1.6 && p.t < .16 && m.z === 0 && m.dive <= 0) { m.dive = .75; m.dir = Math.sign(gap); m.pose = 'dive'; m.busy = .9; }
      const leave = out(g) && g.ball.kind !== 'touch' && g.last !== t && !(me && g.time - m.press < .3); if (by === null) { m.tx = leave ? m.x : p.x; m.ty = p.y; } p.leave = leave;
    } else if (g.phase === 'rally' && p?.kind === 'set' && p.man === m) { m.tx = p.x + sgn(t) * .15; m.ty = p.y; } else if (!(p?.kind === 'attack' && p.man === m)) { const [d, y] = home(g, m); m.tx = d * sgn(t); m.ty = y; }
    if (g.phase === 'dead' || m === server(g) && g.phase === 'serve') continue; if (m.z > 0 || m.dive > 0) continue; let moving = 0; const v = run(m) * (m.rush ? 1.12 : 1) * (g.phase === 'ready' ? .75 : 1);
    if (by !== null) { m.x += by * v * 1.05 * TICK; m.x = sgn(t) * clamp(Math.abs(m.x), .3, 13); moving = by; } else if (m.wait <= 0 && !(m.busy > 0 && ['bump', 'dive', 'hit'].includes(m.pose))) { const dx = m.tx - m.x, k = me && mine ? [.95, .7, .5][g.level] : 1; if (Math.abs(dx) > .05) { const s = clamp(dx, -v * k * TICK, v * k * TICK); m.x += s; moving = Math.abs(dx) > .12 ? Math.sign(dx) : 0; } }
    if (m.wait <= 0 || by !== null) { const dy = m.ty - m.y; m.y += clamp(dy, -3.6 * TICK, 3.6 * TICK); if (Math.abs(dy) > .15 && !moving) moving = .5 * m.dir; }
    if (m.busy <= 0) { if (moving) { m.pose = 'run'; m.step += TICK * 11 * Math.max(.6, Math.abs(moving)); m.dir = Math.sign(moving); } else { m.dir = -sgn(t); m.pose = g.phase === 'ready' && g.wait > .7 ? 'stand' : front(g, m) && g.phase === 'rally' && g.turn !== t && depth(m) < 1.2 ? 'wall' : 'ready'; } }
  }
}
function control(g) { // the one with the arrow over his head
  for (const t of [0, 1]) { const p = g.plan; let m = null; if (g.phase === 'ready' || g.phase === 'serve') m = t === g.serving ? server(g) : null; else if (g.phase === 'rally' && p) { if (p.man.team === t) m = p.kind === 'set' ? null : p.man; else if (p.kind === 'attack') m = g.wall?.[0] ?? null; } g.ctl[t] = m; }
}
const IDLE = { x: 0, y: 0, hit: false, touch: false };
export function step(g, inputs = []) {
  g.events = []; if (g.phase === 'over') return g.events; g.time += TICK; const inp = [0, 1].map(t => g.humans[t] && inputs[t] || IDLE);
  if (g.phase === 'ready') { g.wait -= TICK; const b = g.ball, s = server(g); b.x = s.x - sgn(s.team) * .4; b.y = s.y; b.z = 1.15; b.kind = 'held'; b.rest = false; b.vx = b.vz = b.vy = 0; if (g.wait <= 0 && Math.abs(Math.abs(s.x) - 9.5) < .1) { g.phase = 'serve'; g.meter = 0; g.kind = 'float'; g.fired = false; g.goal = null; say(g, 'whistle', {}); } } else if (g.phase === 'serve') prepare(g, inp[g.serving]);
  else if (g.phase === 'dead') { const b = g.ball; b.vz -= G * TICK; b.x += b.vx * TICK; b.y += b.vy * TICK; b.z += b.vz * TICK; b.spin += b.vx * TICK * 1.6; if (b.z < R) { b.z = R; b.vz = Math.abs(b.vz) > 1 ? Math.abs(b.vz) * .55 : 0; b.vx *= .8; } g.wait -= TICK; if (g.wait <= 0) next(g); }
  if (g.phase === 'rally') {
    for (const t of [0, 1]) { const i = inp[t], fwd = (i.x || 0) * -sgn(t), L = g.lock[t]; if (g.humans[t]) { if (L && L.x === i.x && L.y === i.y && (i.x || i.y)) ; else { g.lock[t] = null; if (g.turn === t && g.count[t] === 1 && (i.x || i.y)) g.call[t] = Math.abs(i.y) > Math.abs(i.x) ? i.y < 0 ? 'high' : 'dump' : fwd > 0 ? 'quick' : 'back'; } const foe = g.plan?.kind === 'attack' && g.plan.man.team !== t; g.shift[t] = foe ? fwd * -1.5 : 0; if (foe && (i.hit && !g.was[t].hit || i.touch && !g.was[t].touch) && g.wall?.[0] && !g.wall[0].jumped) { jump(g, g.wall[0]); g.wall[0].pose = 'block'; } } else if (g.plan?.kind === 'attack' && g.plan.man.team !== t) g.shift[t] = g.plan.play === 'back' ? .8 : 0; else g.shift[t] = 0; }
    if (g.plan) g.plan.t -= TICK; const p = g.plan;
    if (p?.kind === 'attack') { for (const m of g.wall ?? []) { if (g.humans[m.team] && m === g.wall[0]) continue; m.leapAt -= TICK; if (!m.lazy && !m.jumped && m.leapAt <= 0 && Math.abs(m.y - p.y) < 1.2) { jump(g, m); m.pose = 'block'; } } attack(g, inp[p.man.team]); }
    else if (p) { const m = p.man, b = g.ball, gap = Math.abs(m.x - b.x); if (p.kind === 'set') { if (p.t <= 0) { if (gap < .75 && m.z === 0 && m.dive <= 0) { const t = m.team; set(g, m, g.humans[t] ? g.call[t] ?? 'open' : plays(g, t)); } else assign(g); } } else if (p.t <= .02 && !p.leave && (gap < .55 || m.dive > 0 && gap < 1.05) && m.z < .1 && b.z < 1.3 && b.z > .16 && (g.humans[m.team] || m.wait <= 0 || gap < .45)) bump(g, m); else if (g.humans[m.team] && p.kind === 'dig' && p.t < -.05 && b.z > .3 && gap > 1.3) { /* gone past him */ } }
    const k = g.ball.kind; if ((k === 'spike' || k === 'tip') && g.last !== null && g.lastMan === g.hitter) g.from = { kind: 'spike', m: g.hitter, team: g.hitter.team }; else if (g.count[g.last] >= 2) g.from = null; if (g.phase === 'rally') fly(g);
  }
  people(g, inp); control(g); g.was = inp.map(i => ({ ...i })); return g.events;
}
