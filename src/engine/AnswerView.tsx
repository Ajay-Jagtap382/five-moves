// One good answer, in four steps: compare, see why, say it, build it again.
import { useState } from 'react';
import type { Names } from './Board';
import { NOBODY, goodDesign, judge, opening } from './judge';
import { useDesk } from './play';
import { SayIt } from './steps';
import type { Design, Placed } from './types';
import { Foot, Quiet, Result, Text } from './ui';

interface Props {
  design: Design;
  placed: Placed;
  names: Names;
  /** After the second build there is no third one today. */
  lastOne: boolean;
  onDone: () => void;
}

export function AnswerView({ design, placed, names, lastOne, onDone }: Props) {
  const desk = useDesk();
  const [part, setPart] = useState<'compare' | 'why' | 'say'>('compare');
  const [acting, setActing] = useState(false);
  const good = goodDesign(design);
  const failures = judge(design, placed);
  const wrong = new Set(failures.map((f) => f.fact));
  const right = design.facts.length - wrong.size;

  const watch = async (mine: boolean) => {
    setActing(true);
    const wave = failures[0]?.wave ?? 0;
    const play = mine ? failures.find((f) => f.wave === wave && f.play)?.play : design.waves[wave].play;
    if (await desk.act(opening(design, mine ? placed : good))) if (play) await desk.more(play);
    setActing(false);
  };

  if (part === 'say') {
    const short = design.say.filter((l) => l.move === 'Place' || l.move === 'Explain');
    const lines = short.length > 1 ? short : design.say;
    return (
      <SayIt
        title="Say the good one"
        lines={lines}
        onDone={onDone}
        doneLabel={lastOne ? 'Tomorrow, alone' : 'Build it again, with something new'}
      />
    );
  }

  if (part === 'why') {
    return (
      <>
        <h2>Why</h2>
        {failures.length === 0 && <p>Yours holds too. Then the difference is only taste.</p>}
        {failures.map((f) => (
          <Result ok={false} key={f.fact}>
            <b>
              <Text>{f.see}</Text>
            </b>{' '}
            <Text>{f.why}</Text>
          </Result>
        ))}
        <div className="pair">
          <button
            type="button"
            className="option"
            disabled={acting || !failures.length}
            onClick={() => void watch(true)}
          >
            <span>Play yours</span>
          </button>
          <button type="button" className="option" disabled={acting} onClick={() => void watch(false)}>
            <span>Play the good one</span>
          </button>
        </div>
        <Foot
          label="Now say it aloud"
          onClick={() => {
            void desk.act(opening(design, good));
            setPart('say');
          }}
        >
          <Quiet onClick={() => setPart('compare')}>Compare again</Quiet>
        </Foot>
      </>
    );
  }

  const column = (title: string, where: Placed, mine: boolean) => (
    <div className="side">
      <h3>{title}</h3>
      {design
        .cards!.concat(NOBODY)
        .filter((c) => Object.values(where).includes(c.id))
        .map((c) => (
          <div key={c.id} className="card small">
            <b>{mine ? c.name || names[c.id] : (c.ourName ?? c.name)}</b>
            {design.facts
              .filter((f) => where[f.id] === c.id)
              .map((f) => (
                <span key={f.id} className={`fact ${wrong.has(f.id) ? (mine ? 'bad' : 'good') : 'dim'}`}>
                  <Text>{f.label}</Text>
                </span>
              ))}
          </div>
        ))}
    </div>
  );
  return (
    <>
      <h2>
        {right} of {design.facts.length} were right
      </h2>
      <p>This is one good answer. There can be others.</p>
      {design.cards ? (
        <div className="sides">
          {column('Yours', placed, true)}
          {column('One good answer', good, false)}
        </div>
      ) : (
        <dl className="compare">
          {design.facts.map((f) => {
            const name = (id: string) => f.choices!.find((c) => c.id === id)?.label ?? 'Not decided';
            return (
              <div key={f.id} className={wrong.has(f.id) ? 'differs' : ''}>
                <dt>
                  <Text>{f.label}</Text>
                </dt>
                {wrong.has(f.id) && (
                  <dd className="mine">
                    <Text>{name(placed[f.id])}</Text>
                  </dd>
                )}
                <dd>
                  <Text>{name(good[f.id])}</Text>
                </dd>
              </div>
            );
          })}
        </dl>
      )}
      <Foot label="Show me why" onClick={() => setPart('why')} />
    </>
  );
}
