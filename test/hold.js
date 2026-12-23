// Paste-in helpers for driving the page by hand: no pausing on blur, and time in jumps.
for (const [t, n] of [[window, 'blur'], [document, 'visibilitychange']]) t.addEventListener(n, e => e.stopImmediatePropagation(), true);
window.run = s => { for (let i = 0; i < s * 20 && bk.state === 'play'; i++) { bk.advance(.05); bk.stage.look(bk.g, .05); } };
window.until = f => { let n = 0; while (!f() && n++ < 9000 && bk.state === 'play') run(.05); return n; };
