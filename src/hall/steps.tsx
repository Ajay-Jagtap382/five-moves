// The screens of a round, one for each part. Nobody helps here: no hints, no answers.
import { useState } from 'react';
import type { ReactNode } from 'react';
import { useDesk } from '../engine/play';
import type { Play } from '../engine/types';
import { Foot, Option, Quiet, Result, Text, mixed } from '../engine/ui';
import { WorkFile } from '../engine/WorkView';
import { build, inTurn, phones } from '../levels/stage5/map';
import { IDLE } from './index';
import { hasNumber, hasRequest, hasTable, holds, minutesOf } from './round';
import type { Asked, Round } from './round';
import { PARTS } from './rules';
import type { Part } from './rules';
import type { CodeQuestion, Push, Question, SystemQuestion, TalkQuestion } from './types';

export interface StepProps<Q extends Question = Question> {
  question: Q;
  round: Round;
  change: (part: Partial<Round>) => void;
  next: (part?: Partial<Round>) => void;
}
const words = (text: string) => text.trim().split(/\s+/).filter(Boolean).length;

/** The names of the player's classes, on the board in the picture. */
export const onBoard =
  (names: string[]): Play =>
  (s) => {
    for (let i = 0; i < 6; i++) {
      const name = names.filter(Boolean)[i];
      if (name) {
        s.text('nt' + i, name.length > 9 ? name.slice(0, 8) + '…' : name);
        s.show('n' + i);
      } else s.hide('n' + i);
    }
  };
export const mapOf = (parts: Part[]) =>
  build({
    servers: parts.includes('two') ? 2 : 1,
    cache: parts.includes('cache'),
    db: parts.includes('db') || parts.includes('split') ? 'small' : 'none',
    copies: parts.includes('copy') ? 1 : 0,
    queue: parts.includes('queue'),
    worker: parts.includes('worker'),
    files: parts.includes('files'),
    cdn: parts.includes('cdn'),
    side: parts.includes('side'),
  });

function Field(props: {
  label: string;
  value: string;
  onChange: (text: string) => void;
  rows?: number;
  hint?: string;
}) {
  return (
    <label className="field">
      {props.label}
      <textarea
        rows={props.rows ?? 5}
        value={props.value}
        onChange={(e) => props.onChange(e.target.value)}
        placeholder={props.hint}
      />
    </label>
  );
}

/** What the interviewer has told you. It stays at hand while you work. */
export function Notes({ question, round }: { question: Question; round: Round }) {
  if (!round.asked.some((a) => a.fact !== undefined)) return null;
  return (
    <details className="notes">
      <summary>What you know</summary>
      <ul>
        {round.asked.map((a) => (
          <li key={a.own}>
            {a.own} <b>{replyTo(question, a)}</b>
          </li>
        ))}
      </ul>
    </details>
  );
}
const replyTo = (question: Question, asked: Asked) =>
  asked.fact === undefined
    ? ''
    : asked.fact < 0
      ? `I assume: ${asked.assume ?? '…'}`
      : ([...question.facts, ...IDLE][asked.fact]?.[1] ?? '');

export function StartStep({ question, change, next, round }: StepProps) {
  const minutes = minutesOf(question.room);
  return (
    <>
      <h2>“{question.ask}”</h2>
      <p>
        That’s all you hear, the rest you have to ask for.{' '}
        {question.room === 'code'
          ? 'You write Java that runs, so you need a laptop with an editor.'
          : 'Speak aloud while you type.'}{' '}
        No hints. One good answer comes after the round.
      </p>
      <div className="options">
        <Option state={round.clock ? 'idle' : 'picked'} onClick={() => change({ clock: false })}>
          Without a clock
          <em>Right for your first rounds</em>
        </Option>
        <Option state={round.clock ? 'picked' : 'idle'} onClick={() => change({ clock: true })}>
          With a clock
          <em>{minutes} minutes. It only shows the time, nothing stops you</em>
        </Option>
      </div>
      <Foot label="Begin" onClick={() => next()} />
    </>
  );
}

export function AskStep({ question, round, change, next }: StepProps) {
  const desk = useDesk();
  const [text, setText] = useState(round.asked.map((a) => a.own).join('\n'));
  const [matching, setMatching] = useState(round.asked.length > 0);
  const [answered, setAnswered] = useState(false);
  const [assume, setAssume] = useState('');
  const lines = [...new Set(text.split('\n').map((l) => l.trim()).filter((l) => l.length > 5))].slice(0, 6); // prettier-ignore

  if (!matching)
    return (
      <>
        <h2>“{question.ask}”</h2>
        <p>What must you know before you design? Write your questions, one on each line. Two to six.</p>
        <Field label="Your questions" value={text} onChange={setText} rows={6} />
        <Foot
          label={lines.length < 2 ? 'Write at least two' : `Ask these ${lines.length}`}
          disabled={lines.length < 2}
          onClick={() => {
            change({ asked: lines.map((own) => ({ own })) });
            setMatching(true);
          }}
        />
      </>
    );

  const at = answered ? round.asked.findLastIndex((a) => a.fact !== undefined) : round.asked.findIndex((a) => a.fact === undefined || (a.fact < 0 && !a.assume)); // prettier-ignore
  const now = round.asked[at];
  if (!now) {
    // Every question has its answer already: the page was opened again here.
    return (
      <>
        <h2>You have your answers</h2>
        <Notes question={question} round={round} />
        <Foot label="Go on" onClick={() => next()} />
      </>
    );
  }
  const all = [...question.facts, ...IDLE];
  const taken = round.asked.map((a) => a.fact);
  const set = (part: Partial<Asked>) =>
    change({ asked: round.asked.map((a, i) => (i === at ? { ...a, ...part } : a)) });
  const goOn = () => {
    setAnswered(false);
    setAssume('');
    void desk.more((s) => s.say('lead'));
    if (round.asked.every((a) => a.fact !== undefined)) next();
  };

  if (now.fact !== undefined && now.fact < 0)
    return (
      <>
        <h2>“You decide. What do you assume?”</h2>
        <div className="quote">
          <small>You asked</small>
          <p>{now.own}</p>
        </div>
        <Field label="I assume that …" value={assume} onChange={setAssume} rows={2} />
        <Foot
          label="Say it"
          disabled={words(assume) < 2}
          onClick={() => {
            const asked = round.asked.map((a, i) => (i === at ? { ...a, assume: assume.trim() } : a));
            setAssume('');
            if (asked.every((a) => a.fact !== undefined)) next({ asked });
            else change({ asked });
          }}
        />
      </>
    );

  if (answered)
    return (
      <>
        <h2>“{replyTo(question, now)}”</h2>
        <div className="quote">
          <small>You asked</small>
          <p>{now.own}</p>
        </div>
        <Foot
          label={round.asked.some((a) => a.fact === undefined) ? 'My next question' : 'That’s all I need'}
          onClick={goOn}
        />
      </>
    );

  return (
    <>
      <h2>“{now.own}”</h2>
      <p>The game can’t read. Which of these is nearest to your question?</p>
      <div className="options">
        {mixed(
          all.map((_, i) => i),
          question.id,
        )
          .filter((i) => !taken.includes(i))
          .map((i) => (
            <Option
              key={i}
              onClick={() => {
                set({ fact: i });
                setAnswered(true);
                void desk.more((s) => {
                  s.pose('lead', 'reach');
                  s.say('lead', all[i][1]);
                });
              }}
            >
              {all[i][0]}
            </Option>
          ))}
        <Option onClick={() => set({ fact: -1 })}>None of these. It was something else</Option>
      </div>
      <Foot />
    </>
  );
}

export function FollowStep({ question, round, change, next }: StepProps) {
  return (
    <>
      <h2>Walk through it once</h2>
      <p>
        Before you draw {question.room === 'system' ? 'a map' : 'a class'}: tell one case from start to end.
        Then one that goes wrong.
      </p>
      <Field
        label="Your words"
        value={round.follow}
        onChange={(follow) => change({ follow })}
        hint="First … then … And if …"
      />
      <Notes question={question} round={round} />
      <Foot
        label={words(round.follow) < 10 ? 'Write two or three sentences' : 'Go on'}
        disabled={words(round.follow) < 10}
        onClick={() => next()}
      />
    </>
  );
}

export function NumbersStep({ question, round, change, next }: StepProps) {
  const n = round.numbers;
  const set = (part: Partial<Round['numbers']>) => change({ numbers: { ...n, ...part } });
  const ready = hasNumber(n.number) && hasRequest(n.request) && hasTable(n.table);
  return (
    <>
      <h2>A number, a request, a table</h2>
      <p>Not all of them, only the ones that decide something. How they look, for a tea stall:</p>
      <Field
        label="A number, and what it means"
        value={n.number}
        onChange={(number) => set({ number })}
        rows={2}
        hint="500 teas a day are one a minute, so …"
      />
      <Field
        label="The most important requests"
        value={n.request}
        onChange={(request) => set({ request })}
        rows={2}
        hint="POST /orders"
      />
      <Field
        label="The most important table"
        value={n.table}
        onChange={(table) => set({ table })}
        rows={2}
        hint="orders (id, customer, state)"
      />
      <Notes question={question} round={round} />
      <Foot
        label={
          !hasNumber(n.number)
            ? 'The number is missing'
            : !hasRequest(n.request)
              ? 'A request has a word and an address'
              : !hasTable(n.table)
                ? 'A table needs two facts or more'
                : 'Go on'
        }
        disabled={!ready}
        onClick={() => next()}
      />
    </>
  );
}

export function ClassesStep({ question, round, change, next }: StepProps) {
  const desk = useDesk();
  const sheets = round.sheets;
  const set = (i: number, part: Partial<(typeof sheets)[number]>) =>
    change({ sheets: sheets.map((s, k) => (k === i ? { ...s, ...part } : s)) });
  const ready = sheets.filter((s) => s.name.trim() && s.text.trim()).length;
  const need = question.room === 'code' ? 1 : 2;
  return (
    <>
      <h2>The board is empty</h2>
      <p>
        Your classes. Below each name, one line for each thing that it knows or does. Things that it does end
        in <code>()</code>.
      </p>
      <div className="own-cards">
        {sheets.map((sheet, i) => (
          <div className="card" key={i}>
            <input
              value={sheet.name}
              onChange={(e) => set(i, { name: e.target.value })}
              onBlur={() => void desk.more(onBoard(sheets.map((s) => s.name.trim())))}
              placeholder="Name"
              aria-label={`Name of class ${i + 1}`}
              autoCapitalize="words"
              autoComplete="off"
              spellCheck={false}
            />
            <textarea
              rows={4}
              value={sheet.text}
              onChange={(e) => set(i, { text: e.target.value })}
              placeholder={'what it knows\nwhat it does()'}
              aria-label={`What class ${i + 1} knows and does`}
              autoCapitalize="none"
              spellCheck={false}
            />
          </div>
        ))}
        {sheets.length < 8 && (
          <button
            type="button"
            className="option"
            onClick={() => change({ sheets: [...sheets, { name: '', text: '' }] })}
          >
            <span>One more class</span>
          </button>
        )}
      </div>
      <Notes question={question} round={round} />
      <Foot
        label={
          ready >= need
            ? question.room === 'code'
              ? 'Now the code'
              : 'My design is ready'
            : `Write ${need - ready} more`
        }
        disabled={ready < need}
        onClick={() => next()}
      />
    </>
  );
}

export function MapStep({ question, round, change, next }: StepProps<SystemQuestion>) {
  const desk = useDesk();
  const toggle = (part: Part) => {
    const parts = round.parts.includes(part) ? round.parts.filter((p) => p !== part) : [...round.parts, part];
    change({ parts });
    void desk.act(inTurn(mapOf(parts), phones('…', '…')));
  };
  return (
    <>
      <h2>Your map</h2>
      <p>One server stands there already. Tap what you need, and only that. Say aloud why.</p>
      <div className="options wrap">
        {PARTS.map(([id, label]) => (
          <Option key={id} state={round.parts.includes(id) ? 'picked' : 'idle'} onClick={() => toggle(id)}>
            {label}
          </Option>
        ))}
      </div>
      <Notes question={question} round={round} />
      <Foot label="My design is ready" disabled={round.parts.length < 2} onClick={() => next()} />
    </>
  );
}

export function AttackStep({ question, round, change, next }: StepProps<TalkQuestion | SystemQuestion>) {
  const desk = useDesk();
  const [at, setAt] = useState(() => {
    const open = question.attacks.findIndex((_, i) => !holds(question, round, i) && (round.tried[i]?.length ?? 0) < 2); // prettier-ignore
    return open < 0 ? question.attacks.length - 1 : open;
  });
  const attack = question.attacks[at];
  const tried = round.tried[at] ?? [];
  const held = holds(question, round, at);
  const over = held || tried.length > 1;
  const last = tried.at(-1);
  const choose = (i: number) => {
    const all = [...round.tried];
    all[at] = [...tried, i];
    change({ tried: all });
    const breaks = attack.options[i].breaks;
    void desk.more((s) => s.pose('lead', breaks ? 'sad' : 'happy'));
  };
  const goOn = () => {
    void desk.more((s) => s.pose('lead', 'wait'));
    if (at + 1 < question.attacks.length) setAt(at + 1);
    else next();
  };
  return (
    <>
      <h2>{attack.ask}</h2>
      <p>
        {tried.length === 0
          ? 'Look at your design. Which of these is yours?'
          : over
            ? held
              ? tried.length > 1
                ? 'Now it holds. In a real round this counts too.'
                : 'It holds.'
              : 'This stays broken for today. You’ll see a way that holds at the end.'
            : 'You may change your design once. What do you do now?'}
      </p>
      {last !== undefined && attack.options[last].breaks && (
        <Result ok={false}>
          <Text>{attack.options[last].breaks}</Text>
        </Result>
      )}
      <div className="options">
        {mixed(
          attack.options.map((_, i) => i),
          attack.ask,
        ).map((i) => (
          <Option
            key={i}
            state={!tried.includes(i) ? 'idle' : attack.options[i].breaks ? 'wrong' : 'right'}
            disabled={over}
            onClick={() => choose(i)}
          >
            <Text>{attack.options[i].label}</Text>
          </Option>
        ))}
      </div>
      <Foot label={over ? 'Go on' : undefined} onClick={goOn} />
    </>
  );
}

export function ReplyStep(props: {
  push: Pick<Push, 'ask'>;
  about: string;
  value: string;
  onChange: (text: string) => void;
  onDone: () => void;
  hint?: string;
  children?: ReactNode;
}) {
  const enough = words(props.value) >= 8;
  return (
    <>
      <p className="small">{props.about}</p>
      <h2>
        <Text>{props.push.ask}</Text>
      </h2>
      <Field label="Your answer" value={props.value} onChange={props.onChange} hint={props.hint} />
      {props.children}
      <Foot
        label={enough ? 'Say it' : 'Write one or two sentences'}
        disabled={!enough}
        onClick={props.onDone}
      />
    </>
  );
}

export function CodeStep({ question, round, next, late }: StepProps<CodeQuestion> & { late?: boolean }) {
  const { file, word } = late ? question.late : question.first;
  const done = (typed: string) => next({ words: { ...round.words, [late ? 'late' : 'first']: typed } });
  return (
    <>
      <h2>{late ? 'Now in your code' : 'An empty class, and tests'}</h2>
      <p>
        {late
          ? 'Here is the same file with new tests. Some methods have changed. Bring your own code along.'
          : 'First make the smallest thing run, then the next. Say aloud what you think.'}
      </p>
      <WorkFile
        key={word}
        file={file}
        word={word}
        onDone={() => done(word)}
        how={
          late ? (
            <li>
              Put your part between the two lines where “your part” stands. Then change it, until all tests
              are green, and type the new word.
            </li>
          ) : (
            <li>
              Save it as <code>Main.java</code>, and run it: <code>java Main.java</code>. Write your part.
              When all tests are green, it prints a word. Type it here.
            </li>
          )
        }
        other={<Quiet onClick={() => done('')}>Go on without it. The round won’t count</Quiet>}
      >
        <Notes question={question} round={round} />
      </WorkFile>
    </>
  );
}
