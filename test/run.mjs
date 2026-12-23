// Five pieces side by side: the rules, the numbers, and one for each level.
import { spawn } from 'node:child_process';
const jobs = [['rules'], ['physics'], ['levels', 0], ['levels', 1], ['levels', 2]];
const code = await Promise.all(jobs.map(([f, level]) => new Promise(done => { let s = ''; const p = spawn(process.execPath, [new URL(`./${f}.mjs`, import.meta.url).pathname], { env: { ...process.env, ...(level === undefined ? {} : { LEVEL: level }) } }); p.stdout.on('data', d => s += d); p.stderr.on('data', d => s += d); p.on('close', c => { console.log(`\n${f}\n${s.trimEnd()}`); done(c); }); })));
process.exitCode = code.some(Boolean) ? 1 : 0;
