// After the round: you mark yourself, and then you see one good answer.
import { useState } from 'react';
import { MOVES } from '../engine/types';
import type { Move } from '../engine/types';
import { Foot, Java, Option, Quiet, Result, Text } from '../engine/ui';
import { holds, missing, pushes } from './round';
import type { Grade, Phase, Round } from './round';
import type { StepProps } from './steps';
import { TALKS } from './talks';
import type { Talk } from './talks';
import type { Question } from './types';

/** What an interviewer calls weak, fair and strong. */
export const STANDARD: Record<Move, [weak: string, fair: string, strong: string]> = {
  Ask: [
    'I started to design, or I asked things that change nothing',
    'Two or three questions that change the design, and I said what I assume',
    'Also: what must never go wrong, and what may be left out',
  ],
  Follow: [
    'I named classes or boxes first',
    'I walked through one normal case',
    'I also walked through one that goes wrong, such as a lost reply',
  ],
  Place: [
    'I have a “manager”, or a pattern without a reason',
    '“There is one of these for each …, so it belongs here”',
    'Also: where else it could have gone, and why not there',
  ],
  Break: [
    'I waited until they found it',
    'I found the weakest point when they asked',
    'I named it first, with a number or an exact moment',
  ],
  Explain: [
    '“It’s cleaner”, “it scales better”',
    'A choice, a reason from this problem, and a cost',
    'Also: at which size or change I would choose the other one',
  ],
};
/** Where to train a move again. */
const TRAIN: Record<Move, string> = {
  Ask: '1.6',
  Follow: '2.10',
  Place: '2.4',
  Break: '3.6',
  Explain: '3.9',
};

export function MarkStep({ question, round, change, next }: StepProps) {
  const [at, setAt] = useState(0);
  const all = pushes(question, round);
  const [key, push] = all[at];
  const said = round.said[key] ?? [];
  return (
    <>
      <p className="small">
        The round is over. Now be honest, {at + 1} of {all.length}
      </p>
      <h2>
        <Text>{push.ask}</Text>
      </h2>
      <div className="quote">
        <small>You</small>
        <p>{round.replies[key]}</p>
      </div>
      <fieldset className="ticks column">
        <legend>Tick only what your words really say.</legend>
        {push.points.map((point, i) => (
          <label key={point}>
            <input
              type="checkbox"
              checked={said.includes(i)}
              onChange={() =>
                change({
                  said: {
                    ...round.said,
                    [key]: said.includes(i) ? said.filter((x) => x !== i) : [...said, i],
                  },
                })
              }
            />
            <Text>{point}</Text>
          </label>
        ))}
      </fieldset>
      <details key={key}>
        <summary>One good answer</summary>
        <p>
          <Text>{push.good}</Text>
        </p>
      </details>
      <Foot label="Go on" onClick={() => (at + 1 < all.length ? setAt(at + 1) : next())} />
    </>
  );
}

const wordsFor = (question: Question, round: Round, move: Move): string[] => {
  if (move === 'Ask') return round.asked.map((a) => (a.assume ? `${a.own} I assume: ${a.assume}` : a.own));
  if (move === 'Follow') return [round.follow];
  if (move === 'Place')
    return question.room === 'system'
      ? [round.numbers.number, round.numbers.table]
      : round.sheets
          .filter((s) => s.name.trim())
          .map((s) => `${s.name}: ${s.text.trim().split('\n').join(', ')}`);
  if (move === 'Break') return [round.replies.board, round.replies.push].filter((t) => t !== undefined);
  return [round.replies.explain ?? ''];
};

export function MovesStep({ question, round, next, change }: StepProps) {
  const move = MOVES.find((m) => round.grades[m] === undefined) ?? 'Explain';
  const grade = (g: Grade) => {
    const grades = { ...round.grades, [move]: g };
    if (MOVES.every((m) => grades[m] !== undefined)) next({ grades });
    else change({ grades });
  };
  return (
    <>
      <h2>{move}</h2>
      <div className="quote">
        <small>You</small>
        {wordsFor(question, round, move).map((line, i) => (
          <p key={i}>{line}</p>
        ))}
      </div>
      <p>Which of these is it?</p>
      <div className="options">
        {STANDARD[move].map((text, i) => (
          <Option key={text} onClick={() => grade(i as Grade)}>
            {text}
            <em>{['Weak', 'Fair', 'Strong'][i]}</em>
          </Option>
        ))}
      </div>
      <Foot />
    </>
  );
}

export function TalkView({ talk }: { talk: Talk }) {
  return (
    <>
      {talk.turns.map((turn, i) => (
        <p key={turn} className={i % 2 ? 'turn you' : 'turn'}>
          <small>{i % 2 ? 'You' : 'Interviewer'}</small> {turn}
        </p>
      ))}
      <p>
        <b>Why it is good:</b> {talk.why}
      </p>
    </>
  );
}

const TIMES: [string, Phase[]][] = [
  ['Ask', ['ask']],
  ['Follow', ['follow', 'numbers']],
  ['Place', ['place', 'code']],
  ['Break', ['attacks', 'board', 'change', 'late', 'push']],
  ['Explain', ['explain']],
];

export function ReportStep({
  question,
  round,
  onAgain,
  onLeave,
}: {
  question: Question;
  round: Round;
  onAgain: () => void;
  onLeave: () => void;
}) {
  // prettier-ignore
  const gaps = missing(question, round);
  const counts = gaps.length === 0;
  const found = new Set(round.asked.map((a) => a.fact).filter((f) => f !== undefined && f >= 0 && f < 6));
  const all = pushes(question, round);
  const points = all.reduce((n, [key]) => n + (round.said[key]?.length ?? 0), 0);
  const talk = TALKS.find((t) => t.id === question.id);
  const weakest = [...MOVES].sort((a, b) => (round.grades[a] ?? 0) - (round.grades[b] ?? 0))[0];
  const minutes = (phases: Phase[]) => Math.round(phases.reduce((n, p) => n + (round.spent[p] ?? 0), 0) / 60);
  return (
    <>
      <h2>{counts ? 'This round counts' : 'Not yet'}</h2>
      {counts ? (
        <p>Your design held, and your words said why. You marked the words yourself, so ask a friend too.</p>
      ) : (
        gaps.map((gap) => (
          <Result ok={false} key={gap}>
            <Text>{gap}</Text>
          </Result>
        ))
      )}
      <dl className="numbers">
        <div>
          <dd>
            {found.size} <small>of 6</small>
          </dd>
          <dt>facts you asked for yourself</dt>
        </div>
        {question.room === 'code' ? (
          <div>
            <dd>
              {[round.words.first, round.words.late].filter(Boolean).length} <small>of 2</small>
            </dd>
            <dt>files all green</dt>
          </div>
        ) : (
          <div>
            <dd>
              {question.attacks.filter((_, i) => holds(question, round, i)).length} <small>of 3</small>
            </dd>
            <dt>attacks held</dt>
          </div>
        )}
        <div>
          <dd>
            {points} <small>of {all.length * 3}</small>
          </dd>
          <dt>points in your replies</dt>
        </div>
      </dl>
      {round.clock && (
        <p className="small">Minutes: {TIMES.map(([name, p]) => `${name} ${minutes(p)}`).join(', ')}.</p>
      )}
      <p>
        <b>Train next:</b> {weakest}. <a href={`#/play/${TRAIN[weakest]}`}>Level {TRAIN[weakest]}</a> is about
        that. Play this question again in three days, not today: today you would only remember it.
      </p>

      <h3>One good answer</h3>
      <dl className="compare">
        {question.parts.map(([name, what]) => (
          <div key={name}>
            <dt>
              <b>{name}</b>
            </dt>
            <dd className="plain">
              <Text>{what}</Text>
            </dd>
          </div>
        ))}
      </dl>
      <ul className="say">
        {MOVES.map((m) => (
          <li key={m}>
            <b>{m}</b>
            <span>
              <Text>{question.say[m]}</Text>
            </span>
          </li>
        ))}
      </ul>
      {question.room === 'system' && (
        <details>
          <summary>Numbers, requests, tables</summary>
          {[question.numbers, question.requests, question.tables].map((t) => (
            <p key={t}>
              <Text>{t}</Text>
            </p>
          ))}
        </details>
      )}
      {question.room !== 'code' && (
        <details>
          <summary>What holds against the three attacks</summary>
          {question.attacks.map((a) => (
            <p key={a.ask}>
              <b>{a.ask}</b>{' '}
              <Text>
                {a.options
                  .filter((o) => !o.breaks)
                  .map((o) => o.label)
                  .join('. Or: ')}
              </Text>
              .
            </p>
          ))}
        </details>
      )}
      <details>
        <summary>What you could have asked</summary>
        {question.facts.map(([ask, answer, changes], i) => (
          <p key={ask}>
            {found.has(i) ? '✓ ' : ''}
            <b>{ask}</b> {answer} {changes}
          </p>
        ))}
      </details>
      <details>
        <summary>If they go on asking</summary>
        {question.deeper.map(([ask, good]) => (
          <p key={ask}>
            <b>
              <Text>{ask}</Text>
            </b>{' '}
            <Text>{good}</Text>
          </p>
        ))}
      </details>
      {question.room === 'system' ? (
        <details>
          <summary>For a senior round</summary>
          {question.senior.map((t) => (
            <p key={t}>
              <Text>{t}</Text>
            </p>
          ))}
          <p>Words they may use: {question.words}.</p>
        </details>
      ) : (
        <details>
          <summary>In Java</summary>
          <pre>
            <Java code={question.java} />
          </pre>
        </details>
      )}
      {talk && (
        <details>
          <summary>The same question, as a talk</summary>
          <TalkView talk={talk} />
        </details>
      )}
      <Foot label="Back to the hall" onClick={onLeave}>
        <Quiet onClick={onAgain}>Play it again</Quiet>
      </Foot>
    </>
  );
}
