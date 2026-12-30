// Two steps for hands and head: small sums, and a search by hand.
import { useState } from 'react';
import { useDesk } from './play';
import type { SearchStep, SumStep } from './types';
import { Foot, Quiet, Result, Text } from './ui';

/** Reads “1,000,000 / 86400” or a plain number. Undefined when it is neither. */
export function work(text: string): number | undefined {
  const parts = text
    .replace(/[,\s_]/g, '')
    .replace(/[x×]/gi, '*')
    .replace(/[÷:]/g, '/')
    .match(/^\d+(\.\d+)?([*/+-]\d+(\.\d+)?)*$/)?.[0]
    .match(/[*/+-]|[\d.]+/g);
  if (!parts) return undefined;
  // First times and divided by, then plus and minus.
  const sums: number[] = [Number(parts[0])];
  for (let i = 1; i < parts.length; i += 2) {
    const n = Number(parts[i + 1]);
    if (parts[i] === '*') sums.push(sums.pop()! * n);
    else if (parts[i] === '/') sums.push(sums.pop()! / n);
    else sums.push(parts[i] === '+' ? n : -n);
  }
  const all = sums.reduce((a, b) => a + b, 0);
  return Number.isFinite(all) ? all : undefined;
}
const pretty = (n: number) => (n >= 100 ? Math.round(n) : Math.round(n * 100) / 100).toLocaleString('en-IN');

export function SumView({ step }: { step: SumStep }) {
  const desk = useDesk();
  const [at, setAt] = useState(0);
  const [text, setText] = useState('');
  const [fails, setFails] = useState(0);
  const [said, setSaid] = useState<{ ok: boolean; text: string } | null>(null);
  const sum = step.sums[at];
  const value = work(text);
  const check = () => {
    if (said?.ok) {
      if (at === step.sums.length - 1) return desk.next();
      setAt(at + 1);
      setText('');
      setFails(0);
      return setSaid(null);
    }
    if (value === undefined)
      return setSaid({ ok: false, text: 'Type a number, or a sum like `1000000 / 86400`.' });
    if (Math.abs(value - sum.answer) <= sum.answer * sum.near) return setSaid({ ok: true, text: sum.means });
    setFails(fails + 1);
    setSaid({ ok: false, text: `You have ${pretty(value)}. ${value < sum.answer ? sum.low : sum.high}` });
  };
  return (
    <>
      <h2>
        <Text>{step.title}</Text>
      </h2>
      <p>
        <Text>{step.lead}</Text>
      </p>
      <label className="field sum">
        <Text>{sum.ask}</Text>
        <span>
          <input
            key={at}
            value={text}
            inputMode="text"
            autoComplete="off"
            readOnly={said?.ok}
            onChange={(e) => {
              setText(e.target.value);
              setSaid(null);
            }}
            onKeyDown={(e) => e.key === 'Enter' && text.trim() && check()}
          />
          <small>{sum.unit}</small>
        </span>
      </label>
      {/[*/+x×÷-]/.test(text) && value !== undefined && !said && <p className="small">= {pretty(value)}</p>}
      {said && (
        <Result ok={said.ok}>
          <Text>{said.text}</Text>
        </Result>
      )}
      <Foot
        label={!said?.ok ? 'Check' : at < step.sums.length - 1 ? 'Next one' : 'Go on'}
        disabled={!text.trim()}
        onClick={check}
      >
        {fails > 1 && !said?.ok && (
          <Quiet
            onClick={() => {
              desk.usedHelp();
              setText(pretty(sum.answer));
              setSaid({ ok: true, text: sum.means });
            }}
          >
            Show me the number
          </Quiet>
        )}
      </Foot>
    </>
  );
}

export function SearchView({ step }: { step: SearchStep }) {
  const desk = useDesk();
  const [open, setOpen] = useState<number[]>([]);
  const found = open.some((i) => step.names[i] === step.find);
  return (
    <>
      <h2>
        <Text>{step.title}</Text>
      </h2>
      <p>
        <Text>{step.lead}</Text>
      </p>
      <p className="coins" role="status">
        <span>
          <b>{open.length}</b> {open.length === 1 ? 'look' : 'looks'}
        </span>
      </p>
      <div className="deck">
        {step.names.map((name, i) => (
          <button
            key={name}
            type="button"
            className={`${open.includes(i) ? 'up' : ''} ${open.includes(i) && name === step.find ? 'hit' : ''}`}
            disabled={found || open.includes(i)}
            aria-label={open.includes(i) ? name : `Card ${i + 1}`}
            onClick={() => setOpen([...open, i])}
          >
            {open.includes(i) ? name : ''}
          </button>
        ))}
      </div>
      {found && (
        <Result ok>
          <Text>{step.done(open.length)}</Text>
        </Result>
      )}
      <Foot label={found ? 'Go on' : `Find ${step.find}`} disabled={!found} onClick={desk.next}>
        {!found && open.length > 11 && (
          <Quiet onClick={() => setOpen([...open, step.names.indexOf(step.find)])}>I have seen enough</Quiet>
        )}
      </Foot>
    </>
  );
}
