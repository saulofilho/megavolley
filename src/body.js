// Volleyball players made of ellipsoids and rods, seen from the side and drawn straight into pixels: flat tones and an ink line.
// Local space: f forward, s to the right hand, u up. One unit is one pixel in the arena; a player stands about 51 tall.
const INK = [27, 18, 34], SKIN = ['#f2c49c', '#d59a68', '#a86a40', '#7c4a30', '#54332a'], HAIR = ['#2a1a1c', '#1d1620', '#3a2318', '#15121c', '#8a5226', '#d9a441'];
const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], norm = v => { const l = Math.hypot(...v) || 1; return v.map(x => x / l); }, SUN = norm([-.35, -.6, .8]), EYE = norm([0, -1, .16]), UP = norm([0, .16, 1]);
export const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)); const mix = (a, b, k) => a.map((v, i) => Math.round(v + (b[i] - v) * k));
const ramps = new Map(), ramp = c => { let r = ramps.get(c); if (!r) { const v = rgb(c); ramps.set(c, r = [mix(v, [34, 18, 74], .6), mix(v, [44, 22, 92], .32), v, mix(v, [255, 246, 214], .5)]); } return r; };
const DIGIT = ['###|#.#|#.#|#.#|###', '.#.|##.|.#.|.#.|###', '###|..#|###|#..|###', '###|..#|.##|..#|###', '#.#|#.#|###|..#|..#', '###|#..|###|..#|###', '###|#..|###|#.#|###', '###|..#|..#|.#.|.#.', '###|#.#|###|#.#|###', '###|#.#|###|..#|###'].map(s => s.split('|'));

class Clay {
  constructor(w, h, ox, oy, k) { Object.assign(this, { w, h, ox, oy, k, rgb: new Array(w * h), z: new Float32Array(w * h).fill(-1e9), id: new Uint8Array(w * h) }); }
  blob(c, r, basis, paint, part) { // c: centre, r: radii along the basis F, S, U
    const { k, w, h } = this, [F, S, U] = basis, rad = Math.max(...r) * k + 1, X = this.ox + c[0] * k, Y = this.oy - dot(c, UP) * k, into = v => [dot(v, F) / r[0], dot(v, S) / r[1], dot(v, U) / r[2]], e = into(EYE), ee = dot(e, e), far = dot(c, EYE);
    for (let y = Math.max(0, Math.floor(Y - rad)); y <= Math.min(h - 1, Y + rad); y++) for (let x = Math.max(0, Math.floor(X - rad)); x <= Math.min(w - 1, X + rad); x++) {
      const dx = (x + .5 - X) / k, dy = (Y - y - .5) / k, q = into([dx, dy * UP[1], dy * UP[2]]), b = dot(q, e), D = b * b - ee * (dot(q, q) - 1); if (D < 0) continue; const t = (-b + Math.sqrt(D)) / ee, depth = t + far, i = y * w + x; if (depth <= this.z[i]) continue;
      const m = [q[0] + e[0] * t, q[1] + e[1] * t, q[2] + e[2] * t], col = typeof paint === 'string' ? paint : paint(m[0], m[1], m[2]); if (!col) continue; const n = norm([0, 1, 2].map(j => F[j] * m[0] / r[0] + S[j] * m[1] / r[1] + U[j] * m[2] / r[2])), l = dot(n, SUN); this.z[i] = depth; this.id[i] = part; this.rgb[i] = ramp(col)[l > .9 ? 3 : l > .3 ? 2 : l > -.25 ? 1 : 0];
    }
  }
  rod(a, b, r0, r1, basis, paint, part) { const n = Math.max(1, Math.ceil(Math.hypot(...a.map((v, i) => v - b[i])) / (Math.min(r0, r1) * .6))); for (let i = 0; i <= n; i++) { const r = r0 + (r1 - r0) * i / n; this.blob(a.map((v, j) => v + (b[j] - v) * i / n), [r, r, r], basis, paint, part); } }
  canvas(inner = 2.4) {
    const { w, h, z, id } = this, c = Object.assign(document.createElement('canvas'), { width: w, height: h }), g = c.getContext('2d'), im = g.createImageData(w, h);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x; let col = this.rgb[i], ink = false; for (const j of [x ? i - 1 : -1, x < w - 1 ? i + 1 : -1, y ? i - w : -1, y < h - 1 ? i + w : -1]) if (j >= 0 && this.rgb[j] && (!col || (id[i] !== id[j] && z[j] - z[i] > inner))) ink = true; if (ink) col = INK; if (col) im.data.set([...col, 255], i * 4); }
    g.putImageData(im, 0, 0); return c;
  }
}
// hip and feet are [forward, up]; hands are [forward, side, up]; left first. Heights are for somebody 1.95 tall.
export const RUN = 6;
function posture(name, step) {
  const a = step / RUN * Math.PI * 2, s = Math.sin(a), c = Math.cos(a), odd = step % 2, P = (hip, lean, feet, hands, more) => ({ hip, lean, feet, hands, ...more });
  switch (name) {
    case 'run': return P([0, 22.5 + Math.abs(c) * 1.4], .3, [[s * 9 + 1, Math.max(0, c) * 7], [-s * 9 + 1, Math.max(0, -c) * 7]], [[-s * 8 + 5, -5, 29], [s * 8 + 5, 5, 29]], { elbow: -1 });
    case 'ready': return P([-4.5, 17 - odd * .7], .6, [[3, 0], [-3, 0]], [[7.5, -3.5, 19 - odd * .7], [6, 4.5, 19 - odd * .7]]);
    case 'wall': return P([-1.5, 21 - odd * .7], .16, [[1.5, 0], [-2, 0]], [[7, -4, 45], [7, 4, 45]]);
    case 'bump': return P([-5, 16.5], .5, [[5, 0], [-6, 0]], [[15, -1.2, 23], [15, 1.2, 23]], { straight: 1 });
    case 'dive': return P([-9, 7], 1.38, [[-28, 5], [-31, 2.4]], [[25, -2, 4], [25, 2, 5]], { straight: 1 });
    case 'set': return P([0, 23], -.05, [[2.5, 0], [-2.5, 0]], [[4.5, -3, 55], [4.5, 3, 55]], { up: .25 });
    case 'load': return P([-2, 16.5], .55, [[4, 0], [-4, 0]], [[-10, -6, 31], [-10, 6, 31]]);
    case 'rise': return P([0, 25], -.22, [[-7, 7], [-9, 12]], [[9, -4, 55], [-7, 5, 47]], { up: .1 });
    case 'hit': return P([-1, 24.5], .28, [[-3, 1], [-7, 6]], [[6, -5, 29], [13, 3, 56]], { up: .1 });
    case 'tip': return P([0, 25], .06, [[-3, 1], [-6, 5]], [[5, -5, 34], [8, 2, 60]]);
    case 'block': return P([0, 25], .1, [[-1, 0], [-3, 1.5]], [[7, -4, 60], [7, 4, 60]], { straight: 1, up: .15 });
    case 'hold': return P([0, 23.5], .08, [[2, 0], [-2, 0]], [[9, -2, 29], [9, 2, 29]]);
    case 'toss': return P([0, 23], -.12, [[5, 0], [-4, 0]], [[9, -3, 52], [-8, 5, 43]], { up: .3 });
    case 'cheer': return P([0, 23 + odd * 2], -.06, [[3, odd * 2], [-3, odd * 2]], [[3, -8, 54 + odd * 2], [3, 8, 54 + odd * 2]], { up: .15 });
    case 'sad': return P([-1, 23.5], .3, [[2, 0], [-2, 0]], [[2, -5, 24], [2, 5, 24]], { up: -.5 });
    case 'pose': return P([0, 23.8], 0, [[2.4, 0], [-2.4, 0]], [[1.5, -6.6, 22], [8, 5.2, 28]], { ball: [11, 6, 28] });
    default: return P([0, 24], .03, [[1.8, 0], [-1.8, 0]], [[1.5, -6, 22], [1.5, 6, 22]]);
  }
}
const frame = (angle, tilt = 0) => { const fx = Math.cos(angle), fy = Math.sin(angle), c = Math.cos(tilt), s = Math.sin(tilt); return [[fx * c, fy * c, -s], [fy, -fx, 0], [fx * s, fy * s, c]]; };
function bend(a, b, l, way) { // where the joint goes between two ends
  const d = b.map((v, i) => v - a[i]), L = Math.hypot(...d) || 1, half = Math.min(L / 2, l), off = Math.sqrt(Math.max(0, l * l - half * half)), u = d.map(v => v / L), k = dot(way, u), n = norm(way.map((v, i) => v - u[i] * k)), end = a.map((v, i) => v + u[i] * Math.min(L, l * 2)); return [a.map((v, i) => v + u[i] * half + n[i] * off), end];
}
export function sculpt(kit, m = {}, { right = true, pose = 'stand', step = 0, k = 1, size, foot = 8, turn = .42 } = {}) {
  const p = posture(pose, step), big = k > 1.8, W = size?.[0] ?? 84, H = size?.[1] ?? 80, K = k * (m.h ?? 1.95) / 1.95, cl = new Clay(W, H, W / 2, H - foot * k, K), angle = right ? -turn : Math.PI + turn, B = frame(angle), T = frame(angle, p.lean), sk = SKIN[m.skin ?? 1], hc = HAIR[(m.skin ?? 1) < 1 ? (m.n ?? 0) % 6 : (m.n ?? 0) % 4];
  const at = (f, s, u) => [0, 1, 2].map(i => B[0][i] * f + B[1][i] * s + B[2][i] * u), add = (o, X, f, s, u) => o.map((v, i) => v + X[0][i] * f + X[1][i] * s + X[2][i] * u), hip = at(p.hip[0], 0, p.hip[1]), sleeve = kit.jersey, PAD = '#f7f4ea';
  p.feet.forEach(([f, u], i) => { const e = i ? 1 : -1, h = add(hip, B, 0, e * 2.3, -1), ank = at(f, e * 2.9, u + 3.2), [knee, end] = bend(h, ank, 11.2, at(1, 0, .15)), part = 1 + i; cl.rod(h, knee, 3.1, 2.4, B, sk, part); cl.rod(h, h.map((v, j) => v + (knee[j] - v) * .45), 3.6, 3.4, B, kit.shorts ?? kit.trim, part); cl.rod(knee, end, 2.3, 1.8, B, sk, part); cl.rod(knee.map((v, j) => v + (end[j] - v) * .55), end, 2.1, 1.9, B, '#f4f1ea', part); // sock
    cl.blob(knee, [3.3, 3.2, 3.9], B, big ? (a, b, c) => Math.abs(c) > .78 ? '#cfc8ba' : PAD : PAD, 12 + i); const flex = pose === 'dive' || u > 5 ? 1 : 0; cl.blob(add(end, flex ? frame(angle, .9) : B, 1.5, 0, -1.7), [3.9, 2, 1.7], flex ? frame(angle, .9) : B, (a, b, c) => c < -.4 ? '#d8d2c4' : Math.abs(a) < .25 ? kit.jersey : '#ffffff', 10 + i); });
  cl.blob(add(hip, T, 0, 0, .6), [3.7, 4.3, 3.4], T, kit.shorts ?? kit.trim, 3);
  const digits = String(m.n ?? ''), wd = digits.length * 4 - 1, shirt = (f, s, u) => { if (u > .86) return kit.trim; if (Math.abs(s) > .86) return kit.trim; if (Math.abs(f) > .15 && u > -.5 && u < .45) { const x = Math.floor(((f > 0 ? -s : s) / 1.5 * (big ? 1 : 1.1) + .5) * wd), y = Math.floor((.45 - u) / .95 * 5); if (x >= 0 && x < wd && DIGIT[digits[x >> 2]][y]?.[x & 3] === '#') return kit.num; } return kit.jersey; };
  cl.blob(add(hip, T, .1, 0, 5), [3.5, 4.2, 5], T, kit.jersey, 4); cl.blob(add(hip, T, .3, 0, 10.2), [4, 5.2, 6.4], T, shirt, 4);
  p.hands.forEach((h, i) => { const e = i ? 1 : -1, sh = add(hip, T, .2, e * 5, 14.2), to = at(...h), [el, end] = bend(sh, to, 9.6, p.straight ? at(0, e * .2, -1) : at(p.elbow ?? -.7, e * .8, -.8)), part = 5 + i; cl.blob(sh, [2.6, 2.4, 2.6], T, sleeve, part); cl.rod(sh, sh.map((v, j) => v + (el[j] - v) * .55), 2.3, 2.1, T, (a, b, c) => sleeve, part); cl.rod(sh, el, 1.9, 1.7, T, sk, part); cl.rod(el, end, 1.7, 1.35, T, m.band && i ? kit.trim : sk, part); cl.blob(end, [1.9, 1.5, 1.9], T, sk, part); });
  const Hd = frame(angle, p.lean * .35 - (p.up ?? 0)), neck = add(hip, T, .2, 0, 16), hd = add(neck, Hd, .9, 0, 5.4), on = (f, s, u) => add(hd, Hd, f, s, u); cl.rod(neck, hd, 1.9, 1.9, T, sk, 9);
  cl.blob(hd, [4.5, 4, 4.9], Hd, (f, s, u) => { const as = Math.abs(s); if (m.band && u > .3 && u < .52) return kit.trim; if (f > .3) { if (big) { if (as > .22 && as < .58 && u > -.1 && u < .18) return as > .3 && as < .48 && u < .13 ? '#1b1222' : '#ffffff'; if (as > .18 && as < .6 && u > .24 && u < .36) return hc; if (as < .3 && u > -.58 && u < -.46) return '#8a3038'; } else if (as > .24 && as < .6 && u > -.14 && u < .2) return '#1b1222'; } if (m.beard && u < -.32 && f > -.2 && !(big && as < .32 && u > -.62 && f > .5)) return hc; if (m.hair !== 0 && (u > .5 || (f < -.05 && u > -.4))) return hc; return sk; }, 9);
  cl.blob(on(1.2, 0, -.6).map((v, i) => v + Hd[0][i] * 3.4), [1.2, .8, .9], Hd, sk, 9); for (const e of [-1, 1]) cl.blob(on(-.3, e * 3.9, -.3), [.9, .7, 1.3], Hd, sk, 9);
  if (m.hair === 2) cl.blob(on(-1, 0, 2), [5, 4.9, 4.4], Hd, (f, s, u) => f > .5 && u < .2 ? null : hc, 9); if (m.hair === 3) cl.blob(on(-.2, 0, 4.6), [3.9, 3.5, 2.6], Hd, hc, 9); if (m.hair === 4) { cl.rod(on(-3.8, 0, 1.6), on(-8, 0, -3), 1.7, 1.1, Hd, hc, 9); } if (m.hair === 5) for (const f of [-3.4, -1.4, .6, 2.6]) cl.blob(on(f, 0, 4.6 - f * f * .14), [1.5, 1.3, 1.9], Hd, hc, 9);
  if (p.ball) leather(cl, at(...p.ball), B, 7, 2.9);
  return cl.canvas(big ? 2 : 2.4);
}
const leather = (cl, c, b, part, r) => cl.blob(c, [r, r, r], b, (f, s, u) => { const a = Math.abs(f), t = Math.abs(s), v = Math.abs(u); return a > t && a > v ? Math.abs(s) < .16 ? '#c9c2b4' : '#ffffff' : t > v ? Math.abs(u) < .16 ? '#d99f16' : '#ffcf2e' : Math.abs(f) < .16 ? '#1e4f9c' : '#3f7fd6'; }, part);
export function ballArt(spin, k = 1, stretch = 0) { // hit hard, it stops being round
  const r = 3.4 * k, n = Math.ceil(r * 2 + 4 + stretch * 6 * k), cl = new Clay(n, n, n / 2, n / 2, 1), a = spin * Math.PI / 6; leather(cl, [0, 0, 0], [[Math.cos(a), .3, Math.sin(a)], [0, 1, 0], [-Math.sin(a), 0, Math.cos(a)]].map(norm), 1, r); return cl.canvas();
}
