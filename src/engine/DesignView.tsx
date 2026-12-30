// The heart of the game: place, predict, test, find the cause, change it.
// Help comes in this order: what happened, a hint, a smaller problem, one good answer.
import { useState } from 'react';
import { AnswerView } from './AnswerView';
import { Board, Switches } from './Board';
import type { Names } from './Board';
import { NOBODY, firstBroken, judge, opening } from './judge';
import { useDesk } from './play';
import { SmallerProblem } from './Smaller';
import type { Design, Failure, Placed } from './types';
import { Foot, Hint, Option, Quiet, Result, Text } from './ui';

type Phase = 'place' | 'predict' | 'run' | 'cause' | 'found' | 'smaller' | 'answer' | 'passed';

interface Props {
  design: Design;
  /** `alone` means: held at the first test, and no answer was opened. */
  onDone: (alone: boolean) => void;
  doneLabel?: string;
}

export function DesignView({ design: first, onDone, doneLabel = 'Go on' }: Props) {
  const desk = useDesk();
  const [design, setDesign] = useState(first);
  const [placed, setPlaced] = useState<Placed>({});
  const [names, setNames] = useState<Names>({});
  const [phase, setPhase] = useState<Phase>('place');
  const [guess, setGuess] = useState<number | null>(null);
  const [marks, setMarks] = useState<string[]>([]);
  const [broken, setBroken] = useState<Failure[]>([]);
  const [cause, setCause] = useState<string | null>(null);
  const [missed, setMissed] = useState<string[]>([]);
  /** Fails are counted for each fact, so a hint is always about the thing you are stuck on. */
  const [fails, setFails] = useState<Record<string, number>>({});
  const [tests, setTests] = useState(0);
  const [seen, setSeen] = useState<string[]>([]);
  const [helped, setHelped] = useState(false);

  const again = design !== first;
  const holds = design.waves.length;
  const left = design.facts.filter((f) => placed[f.id] === undefined);
  const unnamed = design.cards?.some(
    (c) => !c.name && !names[c.id]?.trim() && Object.values(placed).includes(c.id),
  );
  const signature = JSON.stringify(design.facts.map((f) => placed[f.id]));
  const labelOf = (factId: string) => {
    const place = placed[factId];
    const fact = design.facts.find((f) => f.id === factId)!;
    if (fact.choices) return fact.choices.find((c) => c.id === place)?.label ?? '';
    if (place === NOBODY.id) return NOBODY.name;
    const card = design.cards!.find((c) => c.id === place)!;
    return card.name || names[place];
  };

  const test = async (prediction: number) => {
    const failures = judge(design, placed);
    const now = failures.length ? firstBroken(failures) : [];
    setGuess(prediction);
    setBroken(now);
    setMissed([]);
    setMarks([]);
    setPhase('run');
    setTests(tests + 1);
    setSeen([...seen, signature]);
    if (!(await desk.act(opening(design, placed), tests ? 0.7 : 1))) return;
    for (let i = 0; i < holds; i++) {
      const fails = now.length > 0 && now[0].wave === i;
      setMarks((m) => [...m.slice(0, i), 'on']);
      const play = fails ? now.find((f) => f.play)?.play : design.waves[i].play;
      if (play && !(await desk.more(play))) return;
      setMarks((m) => [...m.slice(0, i), fails ? 'no' : 'ok']);
      if (!(await desk.more((s) => s.wait(fails ? 900 : 350)))) return;
      if (fails) return setPhase('cause');
    }
    setPhase('passed');
  };

  const blame = (factId: string) => {
    if (!broken.some((f) => f.fact === factId)) return setMissed([...missed, factId]);
    setCause(factId);
    setFails({ ...fails, [factId]: (fails[factId] ?? 0) + 1 });
    setPhase('found');
  };

  const change = () => {
    void desk.act(opening(design, placed));
    setPhase('place');
  };
  const openAnswer = () => {
    desk.usedHelp();
    setHelped(true);
    setPhase('answer');
  };
  const buildAgain = () => {
    if (!design.again) return onDone(false);
    setDesign(design.again);
    setPlaced({});
    setNames({});
    setFails({});
    setSeen([]);
    setTests(0);
    setPhase('place');
    void desk.act(opening(design.again));
  };

  if (phase === 'answer') {
    return (
      <AnswerView
        design={design}
        placed={placed}
        names={names}
        lastOne={again}
        onDone={again ? () => onDone(false) : buildAgain}
      />
    );
  }
  if (phase === 'smaller') {
    return (
      <SmallerProblem
        smaller={design.facts.find((f) => f.id === cause)!.smaller}
        onDone={change}
        doneLabel="Back to my design"
      />
    );
  }

  if (phase === 'predict') {
    const old = seen.includes(signature);
    return (
      <>
        <h2>What breaks it first?</h2>
        <p>
          {old
            ? 'You have tested this design before. Change something, or look again.'
            : 'Think first, then tap. A guess you made yourself is what you remember.'}
        </p>
        <div className="options">
          {design.waves.map((w, i) => (
            <Option key={w.name} onClick={() => void test(i)}>
              {i + 1}. <Text>{w.name}</Text>
            </Option>
          ))}
          <Option onClick={() => void test(holds)}>
            {holds > 1 ? `It holds in all ${holds}` : 'It holds'}
          </Option>
        </div>
        <Foot>
          <Quiet onClick={() => setPhase('place')}>Change it first</Quiet>
        </Foot>
      </>
    );
  }

  if (phase === 'run') {
    return (
      <>
        <h2>Watch</h2>
        <ol className="waves">
          {design.waves.map((w, i) => (
            <li key={w.name} className={marks[i] ?? ''}>
              <Text>{w.name}</Text>
            </li>
          ))}
        </ol>
        <p className="small">Tap the picture to go faster.</p>
        <Foot />
      </>
    );
  }

  if (phase === 'cause') {
    return (
      <>
        <h2>
          <Text>{broken[0].see}</Text>
        </h2>
        <p>{guess === broken[0].wave ? 'You saw that coming. ' : ''}Which of your decisions caused it?</p>
        <div className="options wrap">
          {design.facts.map((f) => (
            <Option key={f.id} state={missed.includes(f.id) ? 'wrong' : 'idle'} onClick={() => blame(f.id)}>
              <Text>{f.label}</Text>
              <em>
                <Text>{labelOf(f.id)}</Text>
              </em>
            </Option>
          ))}
        </div>
        {missed.length > 0 && <p className="small">Not that one. Think of what you just saw.</p>}
        <Foot>
          <Quiet onClick={openAnswer}>Show me one good answer</Quiet>
        </Foot>
      </>
    );
  }

  if (phase === 'found' && cause) {
    const fact = design.facts.find((f) => f.id === cause)!;
    const count = fails[cause];
    const showHint = again || count > 1;
    const stuck = again ? count > 1 : count > 3;
    return (
      <>
        <h2>You found it</h2>
        <Result ok={false}>
          <Text>{broken.find((f) => f.fact === cause)!.see}</Text>{' '}
          <b>
            <Text>{fact.label}</Text>: <Text>{labelOf(cause)}</Text>.
          </b>
        </Result>
        {showHint ? (
          <Hint>
            <Text>{fact.hint}</Text>
          </Hint>
        ) : (
          <p>{fact.choices ? 'What would you decide instead?' : 'Ask it: one for each what?'}</p>
        )}
        {stuck ? (
          <Foot label={again ? 'See the answer once more' : 'See one good answer'} onClick={openAnswer}>
            {again ? (
              <Quiet onClick={() => onDone(false)}>Leave it for tomorrow</Quiet>
            ) : (
              <Quiet onClick={change}>Try once more</Quiet>
            )}
          </Foot>
        ) : count === 3 ? (
          <Foot label="Try a smaller one" onClick={() => setPhase('smaller')}>
            <Quiet onClick={change}>No, change my design</Quiet>
          </Foot>
        ) : (
          <Foot label="Change my design" onClick={change}>
            <Quiet onClick={openAnswer}>Show me one good answer</Quiet>
          </Foot>
        )}
      </>
    );
  }

  if (phase === 'passed') {
    const alone = tests === 1 && !helped;
    return (
      <>
        <h2>{again ? 'You built it again' : holds > 1 ? `It holds in all ${holds}` : 'It holds'}</h2>
        <p>
          {guess === holds ? 'You said so. ' : 'It is stronger than you thought. '}
          <Text>{design.passed}</Text>
        </p>
        {design.others?.map((o) => (
          <details key={o.name}>
            <summary>
              <Text>{o.name}</Text>
            </summary>
            <p>
              <Text>{o.text}</Text>
            </p>
          </details>
        ))}
        <Foot label={doneLabel} onClick={() => onDone(alone)}>
          {design.again && !again && <Quiet onClick={buildAgain}>Once more, with something new</Quiet>}
        </Foot>
      </>
    );
  }

  const cost = design.coins?.count(placed) ?? 0;
  const coins = design.coins && (
    <p className={`coins ${cost > design.coins.limit ? 'over' : ''}`} role="status">
      <span>
        <b>{cost}</b> of {design.coins.limit} coins a day
      </span>
    </p>
  );
  return (
    <>
      <h2>
        <Text>{design.title}</Text>
      </h2>
      <p>
        <Text>{design.lead}</Text>
      </p>
      {design.cards ? (
        <Board
          design={design}
          placed={placed}
          names={names}
          onPlace={(f, c) => setPlaced((p) => ({ ...p, [f]: c }))}
          onName={(c, n) => setNames((x) => ({ ...x, [c]: n }))}
        />
      ) : (
        <>
          {coins}
          <Switches
            design={design}
            placed={placed}
            onPlace={(f, c) => {
              const next = { ...placed, [f]: c };
              setPlaced(next);
              if (design.picture) void desk.act(design.picture(next));
            }}
          />
        </>
      )}
      <Foot
        label={
          left.length
            ? `${left.length} left to ${design.cards ? 'place' : 'decide'}`
            : unnamed
              ? 'Name every class you use'
              : 'Test it'
        }
        disabled={left.length > 0 || unnamed}
        onClick={() => setPhase('predict')}
      >
        {tests > 0 && !again && <Quiet onClick={openAnswer}>Show me one good answer</Quiet>}
      </Foot>
    </>
  );
}
