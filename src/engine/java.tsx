// The two steps with Java in them: fill the gaps, and type a line yourself.
import { useState } from 'react';
import { useDesk } from './play';
import type { CodeStep, WriteStep } from './types';
import { Foot, Hint, Java, Option, Quiet, Result, Text, mixed } from './ui';

export function CodeView({ step }: { step: CodeStep }) {
  const desk = useDesk();
  const [filled, setFilled] = useState<string[]>([]);
  const [wrong, setWrong] = useState<number[]>([]);
  const [last, setLast] = useState<{ ok: boolean; text: string } | null>(null);
  const at = filled.length;
  const gap = step.gaps[at];
  const done = !gap;

  const tap = (i: number) => {
    const option = gap.options[i];
    if (!option.right) {
      setWrong([...wrong, i]);
      return setLast({ ok: false, text: option.says });
    }
    setFilled([...filled, option.code]);
    setWrong([]);
    setLast({ ok: true, text: gap.means });
    if (at === step.gaps.length - 1 && step.play) void desk.act(step.play);
  };
  return (
    <>
      <h2>
        <Text>{step.title}</Text>
      </h2>
      <p>
        <Text>{done ? step.done : step.lead}</Text>
      </p>
      <pre>
        {step.code.split(/\[\[(\d)\]\]/).map((part, i) => {
          if (i % 2 === 0) return <Java key={i} code={part} />;
          const n = Number(part);
          return (
            <span key={i} className={`gap ${n === at ? 'now' : ''}`}>
              {filled[n] ?? (n === at ? '?' : '·')}
            </span>
          );
        })}
      </pre>
      {last && (
        <Result ok={last.ok}>
          <Text>{last.text}</Text>
        </Result>
      )}
      {gap && (
        <div className="options">
          {mixed(
            gap.options.map((o, i) => ({ ...o, i })),
            step.title + at,
          ).map((o) => (
            <Option key={o.i} code state={wrong.includes(o.i) ? 'wrong' : 'idle'} onClick={() => tap(o.i)}>
              {o.code}
            </Option>
          ))}
        </div>
      )}
      <Foot label="Go on" disabled={!done} onClick={desk.next} />
    </>
  );
}

/** Takes out spaces that don't matter, and the curly quotes that phones put in. */
export function compact(line: string): string {
  return line
    .replace(/[\u201c\u201d]/g, '"')
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/\s+/g, ' ')
    .replace(/ ?([^\w ]) ?/g, '$1')
    .trim();
}

export function checkLine(
  step: Pick<WriteStep, 'accept' | 'slips'>,
  typed: string,
): { ok: boolean; says: string } {
  const line = compact(typed);
  if (step.accept.some((a) => a.test(line))) return { ok: true, says: '' };
  const slip = step.slips.find((s) => s.test.test(line));
  return {
    ok: false,
    says: slip?.says ?? 'This line doesn’t do it yet. Read it aloud: what does it change, and on whom?',
  };
}

export function WriteView({ step }: { step: WriteStep }) {
  const desk = useDesk();
  const [typed, setTyped] = useState('');
  const [says, setSays] = useState('');
  const [fails, setFails] = useState(0);
  const [phase, setPhase] = useState<'write' | 'look' | 'done'>('write');

  const check = () => {
    const result = checkLine(step, typed);
    if (result.ok) {
      setPhase('done');
      setSays('');
      if (step.play) void desk.act(step.play);
    } else {
      setSays(result.says);
      setFails(fails + 1);
    }
  };
  const look = () => {
    desk.usedHelp();
    setPhase('look');
  };
  return (
    <>
      <h2>{phase === 'look' ? 'The line, word by word' : step.title}</h2>
      <p>
        <Text>
          {phase === 'done' ? 'It works. ' + step.means : phase === 'look' ? step.means : step.lead}
        </Text>
      </p>
      <pre className="write">
        <Java code={step.before} />
        {'\n' + step.indent}
        {phase === 'write' ? (
          <input
            value={typed}
            onChange={(e) => setTyped(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && typed.trim() && check()}
            autoCapitalize="off"
            autoCorrect="off"
            autoComplete="off"
            spellCheck={false}
            aria-label="Your line of Java"
            placeholder="type here"
          />
        ) : (
          <span className="gap">{phase === 'look' ? step.answer : typed.trim()}</span>
        )}
        {'\n'}
        <Java code={step.after} />
      </pre>
      {phase === 'write' && says && (
        <Result ok={false}>
          <Text>{says}</Text>
        </Result>
      )}
      {phase === 'write' && fails > 1 && (
        <Hint>
          <Text>{step.hint}</Text>
        </Hint>
      )}
      {phase === 'look' ? (
        <Foot
          label="Hide it, I’ll write it"
          onClick={() => {
            setTyped('');
            setSays('');
            setPhase('write');
          }}
        />
      ) : phase === 'done' ? (
        <Foot label="Go on" onClick={desk.next} />
      ) : (
        <Foot label="Check my line" disabled={!typed.trim()} onClick={check}>
          {fails > 0 && <Quiet onClick={look}>Show me the line</Quiet>}
        </Foot>
      )}
    </>
  );
}
