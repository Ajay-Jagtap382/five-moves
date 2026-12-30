// The short steps: read, ask, follow, pick, trim, say, explain.
import { useMemo, useState } from 'react';
import { progress, useProgress } from '../progress/store';
import { useDesk } from './play';
import type {
  AskStep,
  ExplainStep,
  FollowStep,
  PickStep,
  ReadStep,
  SayLine,
  SayStep,
  TrimStep,
} from './types';
import { Foot, Hint, Java, Option, Quiet, Result, Text, mixed } from './ui';
import { SmallerProblem } from './Smaller';

export function ReadView({ step }: { step: ReadStep }) {
  const desk = useDesk();
  return (
    <>
      <h2>
        <Text>{step.title}</Text>
      </h2>
      {step.text.map((line) => (
        <p key={line}>
          <Text>{line}</Text>
        </p>
      ))}
      {step.code && (
        <pre>
          <Java code={step.code} />
        </pre>
      )}
      <Foot label={step.next ?? 'Go on'} onClick={desk.next} />
    </>
  );
}

// ---------------------------------------------------------------- ask

export function AskView({ step }: { step: AskStep }) {
  const desk = useDesk();
  const [mine, setMine] = useState('');
  const [stage, setStage] = useState<'own' | 'ask' | 'assume' | 'result' | 'smaller'>(
    step.own ? 'own' : 'ask',
  );
  const [asked, setAsked] = useState<number[]>([]);
  const [assumed, setAssumed] = useState<{ question: number; good: boolean } | null>(null);
  const [fails, setFails] = useState(0);
  const [acting, setActing] = useState(false);
  const notes = step.notes;

  const ask = async (i: number) => {
    setAsked([...asked, i]);
    const play = step.questions[i].play;
    if (play) await desk.more(play);
  };

  const restart = () => {
    setAsked([]);
    setAssumed(null);
    setStage('ask');
    void desk.act();
  };

  if (stage === 'own' && step.own) {
    return (
      <>
        <h2>
          <Text>{step.title}</Text>
        </h2>
        <p>
          <Text>{step.own.lead}</Text>
        </p>
        <label className="field">
          Your question
          <textarea
            rows={3}
            value={mine}
            onChange={(e) => setMine(e.target.value)}
            placeholder="Type it as you would say it"
          />
        </label>
        <Foot
          label="Now see six questions"
          disabled={mine.trim().length < 8}
          onClick={() => setStage('ask')}
        />
      </>
    );
  }

  if (stage === 'smaller' && notes) {
    return <SmallerProblem smaller={notes.smaller} onDone={() => restart()} />;
  }

  const covered = [...asked, ...(assumed?.good ? [assumed.question] : [])].filter(
    (i) => step.questions[i].useful,
  );
  const complete =
    notes && covered.length >= notes.need && covered.includes(notes.must) && assumed?.good !== false;

  const build = async (choice: { question: number; good: boolean } | null) => {
    setAssumed(choice);
    setStage('result');
    setActing(true);
    const all = [...asked, ...(choice?.good ? [choice.question] : [])].filter(
      (i) => step.questions[i].useful,
    );
    const good = all.length >= notes!.need && all.includes(notes!.must) && choice?.good !== false;
    const finished = await desk.more(good ? notes!.playGood : notes!.playBad);
    if (!finished) return;
    setActing(false);
    if (!good) setFails((n) => n + 1);
  };

  if (stage === 'result' && notes) {
    if (acting) {
      return (
        <>
          <h2>The builder reads your notes</h2>
          <p>Watch the building at nine in the morning.</p>
        </>
      );
    }
    return (
      <>
        <h2>{complete ? 'Your notes were enough' : 'Something was missing'}</h2>
        <Result ok={!!complete}>
          {complete
            ? notes.good
            : assumed?.good === false
              ? notes.assume.find((a) => a.question === assumed.question)!.careless +
                ' Nobody told you that, and it isn’t true here.'
              : notes.bad}
        </Result>
        {!complete && fails > 1 && (
          <Hint>
            <Text>{notes.hint}</Text>
          </Hint>
        )}
        {complete && <p>{step.own && `Yours was: “${mine.trim()}” ${step.own.compare}`}</p>}
        <Foot
          label={complete ? 'Go on' : fails > 2 ? 'Try a smaller one' : 'Ask again'}
          onClick={complete ? desk.next : fails > 2 ? () => setStage('smaller') : restart}
        />
      </>
    );
  }

  if (stage === 'assume' && notes) {
    const open = notes.assume.filter((a) => !asked.includes(a.question));
    const options = mixed(
      open.flatMap((a) => [
        { text: a.sensible, question: a.question, good: true },
        { text: a.careless, question: a.question, good: false },
      ]),
      step.title + asked.join(),
    );
    return (
      <>
        <h2>One thing you say yourself</h2>
        <p>
          <Text>{notes.assumeLead}</Text>
        </p>
        <div className="options">
          {options.map((o) => (
            <Option key={o.text} onClick={() => void build({ question: o.question, good: o.good })}>
              “{o.text}”
            </Option>
          ))}
        </div>
        <Foot />
      </>
    );
  }

  const left = step.pick - asked.length;
  return (
    <>
      <h2>
        <Text>{step.title}</Text>
      </h2>
      <p>
        <Text>{step.lead}</Text>
      </p>
      <div className="options">
        {step.questions.map((q, i) => {
          const open = asked.includes(i);
          return (
            <button
              key={q.ask}
              type="button"
              className={`option ${open ? 'picked' : ''}`}
              disabled={!open && left <= 0}
              onClick={() => !open && void ask(i)}
            >
              <span>
                {q.ask}
                {open && <em>“{q.answer}”</em>}
              </span>
            </button>
          );
        })}
      </div>
      {left <= 0 && !notes && asked.some((i) => !step.questions[i].useful) && (
        <p className="small">
          One answer changes nothing in the design. In an interview, that question costs you a minute.
        </p>
      )}
      <Foot
        label={left > 0 ? `${left} to ask` : notes ? 'Say one assumption' : 'Go on'}
        disabled={left > 0}
        onClick={() => (notes ? setStage('assume') : desk.next())}
      />
    </>
  );
}

// ---------------------------------------------------------------- follow

export function FollowView({ step }: { step: FollowStep }) {
  const desk = useDesk();
  const [at, setAt] = useState(0);
  const [wrong, setWrong] = useState<number[]>([]);
  const [last, setLast] = useState<number | null>(null);
  const [got, setGot] = useState<string[]>([]);
  const stop = step.stops[at];
  const options = useMemo(
    () =>
      mixed(
        stop.options.map((o, i) => ({ ...o, i })),
        stop.title,
      ),
    [stop],
  );
  const found = got.length > at;

  const tap = (i: number) => {
    const option = stop.options[i];
    if (option.right) {
      setGot([...got, option.label]);
      setLast(null);
    } else {
      setWrong([...wrong, i]);
      setLast(i);
    }
  };
  const go = () => {
    if (at === step.stops.length - 1) return desk.next();
    const play = step.stops[at + 1].play;
    setAt(at + 1);
    setWrong([]);
    setLast(null);
    if (play) void desk.more(play);
  };

  return (
    <>
      <h2>
        <Text>{stop.title}</Text>
      </h2>
      <p>{stop.question}</p>
      <div className="options wrap">
        {options.map((o) => (
          <Option
            key={o.i}
            state={wrong.includes(o.i) ? 'wrong' : found && o.right ? 'right' : 'idle'}
            disabled={found && !o.right}
            onClick={() => !found && tap(o.i)}
          >
            <Text>{o.label}</Text>
          </Option>
        ))}
      </div>
      {last !== null && (
        <Result ok={false}>
          <Text>{stop.options[last].says ?? ''}</Text>
        </Result>
      )}
      <div className="slip">
        <small>What we must write down</small>
        <div className="tray">
          {got
            .filter((_, i) => step.stops[i].note !== false)
            .map((g) => (
              <span className="fact" key={g}>
                <Text>{g}</Text>
              </span>
            ))}
        </div>
      </div>
      <Foot label={at === step.stops.length - 1 ? 'Go on' : 'Next stop'} disabled={!found} onClick={go} />
    </>
  );
}

// ---------------------------------------------------------------- pick

export function PickView({ step }: { step: PickStep }) {
  const desk = useDesk();
  const [wrong, setWrong] = useState<number[]>([]);
  const [chosen, setChosen] = useState<number | null>(null);
  const options = useMemo(
    () =>
      mixed(
        step.options.map((o, i) => ({ ...o, i })),
        step.title,
      ),
    [step],
  );
  const right = chosen !== null && step.options[chosen].right;

  const tap = (i: number) => {
    setChosen(i);
    if (!step.options[i].right) setWrong([...wrong, i]);
    const play = step.options[i].play;
    if (play) void desk.act(play);
  };
  return (
    <>
      <h2>
        <Text>{step.title}</Text>
      </h2>
      {step.lead && (
        <p>
          <Text>{step.lead}</Text>
        </p>
      )}
      {step.code && (
        <pre>
          <Java code={step.code} />
        </pre>
      )}
      <div className="options">
        {options.map((o) => (
          <Option
            key={o.i}
            state={wrong.includes(o.i) ? 'wrong' : right && o.right ? 'right' : 'idle'}
            disabled={!!right && !o.right}
            onClick={() => !right && tap(o.i)}
          >
            <Text>{o.label}</Text>
          </Option>
        ))}
      </div>
      {chosen !== null && (
        <Result ok={!!right}>
          <Text>{step.options[chosen].says}</Text>
        </Result>
      )}
      <Foot label="Go on" disabled={!right} onClick={desk.next} />
    </>
  );
}

// ---------------------------------------------------------------- trim

export function TrimView({ step }: { step: TrimStep }) {
  const desk = useDesk();
  const [gone, setGone] = useState<string[]>([]);
  const [last, setLast] = useState<string | null>(null);
  const [wrong, setWrong] = useState(0);
  const extra = step.parts.filter((p) => !p.needed);
  const ready = extra.every((p) => gone.includes(p.name));
  const lastPart = step.parts.find((p) => p.name === last);

  const take = (name: string) => {
    const part = step.parts.find((p) => p.name === name)!;
    setLast(name);
    if (part.needed) {
      setWrong(wrong + 1);
      if (wrong + 1 >= 2) desk.usedHelp();
    } else setGone([...gone, name]);
  };
  return (
    <>
      <h2>
        <Text>{step.title}</Text>
      </h2>
      <p>
        <Text>{ready ? step.done : step.lead}</Text>
      </p>
      <div className="parts">
        {step.parts
          .filter((p) => !gone.includes(p.name))
          .map((p) => (
            <button key={p.name} type="button" className="part" disabled={ready} onClick={() => take(p.name)}>
              <b>
                <Text>{p.name}</Text>
              </b>
              <small>
                <Text>{p.note}</Text>
              </small>
            </button>
          ))}
      </div>
      {lastPart && (
        <Result ok={!lastPart.needed}>
          {lastPart.needed ? <b>Red. It comes back. </b> : <b>Still green. </b>}
          {lastPart.says}
        </Result>
      )}
      {!ready && wrong > 1 && (
        <Hint>
          <Text>{step.hint}</Text>
        </Hint>
      )}
      <Foot
        label={ready ? 'Go on' : `${extra.length - gone.length} can still go`}
        disabled={!ready}
        onClick={desk.next}
      />
    </>
  );
}

// ---------------------------------------------------------------- say

const SPOKEN = ['a choice', 'a reason', 'a cost'];

export function SayView({ step }: { step: SayStep }) {
  const desk = useDesk();
  return <SayIt title={step.title} lines={step.lines} onDone={desk.next} doneLabel="Go on" />;
}

/** Read it aloud, then with the reasons hidden, then with only the five moves left. */
export function SayIt({
  title,
  lines,
  onDone,
  doneLabel,
}: {
  title: string;
  lines: SayLine[];
  onDone: () => void;
  doneLabel: string;
}) {
  const [round, setRound] = useState(0);
  const [quiet, setQuiet] = useState(false);
  const [ticks, setTicks] = useState<string[]>([]);
  if (quiet) return <QuietSay lines={lines} onDone={onDone} doneLabel={doneLabel} />;
  const lead = [
    'Read it aloud, slowly.',
    'Say it again. Fill in the reasons yourself.',
    'Now from memory, in your own words.',
  ][round];
  return (
    <>
      <h2>{title}</h2>
      <p>{lead}</p>
      <ol className="say">
        {lines.map((line) => (
          <li key={line.move + line.claim}>
            <b>{line.move}</b>
            <span>
              {round < 2 ? line.claim : <i className="blank wide" />}{' '}
              {line.reason &&
                (round === 0 ? <em>{line.reason}</em> : round === 1 ? <i className="blank" /> : null)}
            </span>
          </li>
        ))}
      </ol>
      {round === 2 && (
        <fieldset className="ticks">
          <legend>Tick what you really said</legend>
          {SPOKEN.map((t) => (
            <label key={t}>
              <input
                type="checkbox"
                checked={ticks.includes(t)}
                onChange={() => setTicks(ticks.includes(t) ? ticks.filter((x) => x !== t) : [...ticks, t])}
              />
              {t}
            </label>
          ))}
        </fieldset>
      )}
      {round === 2 && ticks.length < 3 && (
        <p className="small">Something was missing? Look at it once more, then say it again.</p>
      )}
      <Foot
        label={round === 0 ? 'Hide the reasons' : round === 1 ? 'Hide everything' : doneLabel}
        onClick={() => (round < 2 ? setRound(round + 1) : onDone())}
      >
        {round === 0 && <Quiet onClick={() => setQuiet(true)}>I can’t speak now</Quiet>}
        {round === 2 && ticks.length < 3 && (
          <Quiet
            onClick={() => {
              setRound(0);
              setTicks([]);
            }}
          >
            Look once more
          </Quiet>
        )}
      </Foot>
    </>
  );
}

/** On a bus: put each reason back in its line instead of saying it. */
function QuietSay({ lines, onDone, doneLabel }: { lines: SayLine[]; onDone: () => void; doneLabel: string }) {
  const withReason = lines.filter((l) => l.reason);
  const [at, setAt] = useState(0);
  const [miss, setMiss] = useState<string[]>([]);
  const reasons = useMemo(
    () =>
      mixed(
        withReason.map((l) => l.reason!),
        withReason[0].claim,
      ),
    [lines],
  ); // eslint-disable-line react-hooks/exhaustive-deps
  const done = at >= withReason.length;
  const now = withReason[at];
  return (
    <>
      <h2>{done ? 'All reasons are back' : 'Which reason belongs here?'}</h2>
      <ol className="say">
        {withReason.slice(0, at + 1).map((line, i) => (
          <li key={line.claim}>
            <b>{line.move}</b>
            <span>
              {line.claim} {i < at ? <em>{line.reason}</em> : <i className="blank" />}
            </span>
          </li>
        ))}
      </ol>
      {!done && (
        <div className="options">
          {reasons
            .filter((r) => !withReason.slice(0, at).some((l) => l.reason === r))
            .map((r) => (
              <Option
                key={r}
                state={miss.includes(r) ? 'wrong' : 'idle'}
                onClick={() => {
                  if (r === now.reason) {
                    setAt(at + 1);
                    setMiss([]);
                  } else setMiss([...miss, r]);
                }}
              >
                {r}
              </Option>
            ))}
        </div>
      )}
      {done && <p>Say it aloud tonight, when nobody minds. Speaking is what an interview tests.</p>}
      <Foot label={doneLabel} disabled={!done} onClick={onDone} />
    </>
  );
}

// ---------------------------------------------------------------- explain

export function ExplainView({ step }: { step: ExplainStep }) {
  const desk = useDesk();
  const notes = useProgress().notes;
  const key = `${desk.levelId}/${step.title}`;
  const [text, setText] = useState(notes[key]?.text ?? '');
  const [open, setOpen] = useState(false);
  const words = text.trim().split(/\s+/).filter(Boolean).length;
  if (open) {
    return (
      <>
        <h2>Compare the two</h2>
        <div className="quote">
          <small>You</small>
          <p>{text.trim()}</p>
        </div>
        <div className="quote good">
          <small>One good answer</small>
          <p>
            <Text>{step.good}</Text>
          </p>
        </div>
        <p className="small">
          Look for three things in yours: a choice, a reason from this story, and a cost.
        </p>
        <Foot label="Mine has all three" onClick={desk.next}>
          <Quiet onClick={() => setOpen(false)}>Change my words</Quiet>
        </Foot>
      </>
    );
  }
  return (
    <>
      <h2>
        <Text>{step.title}</Text>
      </h2>
      <p>
        <Text>{step.lead}</Text>
      </p>
      <label className="field">
        Your words
        <textarea
          rows={4}
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="I chose … because … The cost is …"
        />
      </label>
      <Foot
        label={words < 8 ? 'Write one or two sentences' : 'Compare'}
        disabled={words < 8}
        onClick={() => {
          progress.note(key, text.trim());
          setOpen(true);
        }}
      />
    </>
  );
}
