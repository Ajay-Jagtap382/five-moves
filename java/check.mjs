// Runs every Java task twice: as the player gets it (some tests must be red), and with our answer (all green).
// The answers of the interview hall that have no tests are compiled, so that they are real Java.
import { execFile } from 'node:child_process';
import { mkdtempSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { promisify } from 'node:util';
const here = new URL('.', import.meta.url).pathname;
const text = (...path) => readFileSync(join(here, ...path), 'utf8');
const javaFiles = (...path) => readdirSync(join(here, ...path)).filter((f) => f.endsWith('.java'));
const start = async (program, code) => {
  const dir = mkdtempSync(join(tmpdir(), 'five-moves-'));
  writeFileSync(join(dir, 'Main.java'), code);
  return (await promisify(execFile)(program, ['Main.java'], { cwd: dir, timeout: 60000 })).stdout;
};

const tail = text('hall', 'code', 'tail.java');
const code = javaFiles('hall', 'code').filter((f) => f !== 'tail.java');
const tasks = [
  ...javaFiles().map((f) => ({ name: f, file: text(f), answer: text('answers', f) })),
  ...code.map((f) => ({
    name: 'hall ' + f,
    file: text('hall', 'code', f) + tail,
    answer: text('hall', f.replace('-late', '')),
  })),
];
const jobs = tasks.map((task) => async () => {
  const full = task.file.replace(
    /(==== your part ====\n)[^]*(\/\/ ==== end of your part)/,
    (_, a, b) => a + task.answer + b,
  );
  const [first, last] = [await start('java', task.file), await start('java', full)];
  const ok = first.includes('RED') && !last.includes('RED') && last.includes('All green');
  console.log(
    ok ? 'ok  ' : 'FAIL',
    task.name,
    `${(first.match(/^RED/gm) ?? []).length} red at the start,`,
    last.trim().split('\n').at(-1),
  );
  if (!ok) console.log(first, last);
  return ok;
});
const imports = 'import java.time.*;import java.util.*;import java.util.concurrent.*;import java.util.concurrent.atomic.*;\n'; // prettier-ignore
for (const f of javaFiles('hall').filter((f) => !code.includes(f)))
  jobs.push(async () => {
    await start('javac', imports + text('hall', f));
    console.log('ok   hall', f, 'compiles');
    return true;
  });

let bad = 0;
await Promise.all(
  [0, 1, 2, 3].map(async () => {
    while (jobs.length) {
      const ok = await jobs.shift()().catch((error) => console.log('FAIL', error.message));
      if (!ok) bad++;
    }
  }),
);
process.exit(bad ? 1 : 0);
