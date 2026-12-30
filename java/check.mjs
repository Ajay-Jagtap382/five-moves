// Runs every Java task twice: as the player gets it (some tests must be red), and with our answer (all green).
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
const here = new URL('.', import.meta.url).pathname;
const run = (code) => {
  const dir = mkdtempSync(join(tmpdir(), 'five-moves-'));
  writeFileSync(join(dir, 'Main.java'), code);
  return execFileSync('java', ['Main.java'], { cwd: dir, encoding: 'utf8', timeout: 60000 });
};
let bad = 0;
for (const file of readdirSync(here).filter((f) => f.endsWith('.java'))) {
  const start = readFileSync(join(here, file), 'utf8');
  const answer = readFileSync(join(here, 'answers', file), 'utf8');
  const full = start.replace(
    /(==== your part ====\n)[^]*(\/\/ ==== end of your part)/,
    (_, a, b) => a + answer + b,
  );
  const [first, last] = [run(start), run(full)];
  const ok = first.includes('RED') && !last.includes('RED') && last.includes('All green');
  if (!ok) bad++;
  console.log(
    ok ? 'ok  ' : 'FAIL',
    file,
    `${(first.match(/^RED/gm) ?? []).length} red at the start,`,
    last.trim().split('\n').at(-1),
  );
  if (!ok) console.log(first, last);
}
process.exit(bad ? 1 : 0);
