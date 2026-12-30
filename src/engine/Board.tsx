import { useState } from 'react';
import { NOBODY } from './judge';
import type { Design, Placed } from './types';
import { Option, Text } from './ui';

export type Names = Record<string, string>;

/** "tag for shoes" becomes TagForShoes, the way classes are written in Java. */
export const className = (text: string) =>
  text
    .split(/[^\p{L}\p{N}]+/u)
    .filter(Boolean)
    .map((w) => w[0].toUpperCase() + w.slice(1))
    .join('');

interface Props {
  design: Design;
  placed: Placed;
  names: Names;
  onPlace: (fact: string, card: string) => void;
  onName: (card: string, name: string) => void;
}

/** Cards and facts. Tap a fact, then tap its card. A placed fact can be moved the same way. */
export function Board({ design, placed, names, onPlace, onName }: Props) {
  const [picked, setPicked] = useState<string | null>(null);
  const cards = design.facts.some((f) => f.good === NOBODY.id) ? [...design.cards!, NOBODY] : design.cards!;

  const put = (card: string) => {
    if (!picked) return;
    onPlace(picked, card);
    setPicked(null);
  };
  const fact = (id: string, label: string, home?: string) => (
    <button
      key={id}
      type="button"
      className={`fact ${picked === id ? 'picked' : ''}`}
      aria-pressed={picked === id}
      onClick={(e) => {
        e.stopPropagation();
        if (picked && picked !== id && home) put(home);
        else setPicked(picked === id ? null : id);
      }}
    >
      {label}
    </button>
  );
  const loose = design.facts.filter((f) => placed[f.id] === undefined);
  return (
    <>
      {loose.length > 0 && (
        <div className={`tray board ${loose.length > 6 ? 'many' : ''}`}>
          {loose.map((f) => fact(f.id, f.label))}
        </div>
      )}
      <div className={`cards ${cards.length === 2 ? 'two' : ''} ${picked ? 'waiting' : ''}`}>
        {cards.map((card) => (
          <div
            key={card.id}
            className={`card ${card.id === NOBODY.id ? 'nobody' : ''}`}
            onClick={() => put(card.id)}
          >
            {card.name ? (
              <button
                type="button"
                className="card-head"
                onClick={(e) => {
                  e.stopPropagation();
                  put(card.id);
                }}
                disabled={!picked}
              >
                <b>
                  <Text>{card.name}</Text>
                </b>
                {card.note && (
                  <small>
                    <Text>{card.note}</Text>
                  </small>
                )}
              </button>
            ) : (
              <div className="card-head">
                <input
                  value={names[card.id] ?? ''}
                  onClick={(e) => {
                    if (!picked) e.stopPropagation();
                  }}
                  onChange={(e) => onName(card.id, e.target.value)}
                  onBlur={(e) => onName(card.id, className(e.target.value))}
                  placeholder="Name it"
                  aria-label={`Name for ${card.note}`}
                  autoCapitalize="words"
                  autoComplete="off"
                  spellCheck={false}
                />
                <small>
                  <Text>{card.note}</Text>
                </small>
              </div>
            )}
            {design.facts.filter((f) => placed[f.id] === card.id).map((f) => fact(f.id, f.label, card.id))}
          </div>
        ))}
      </div>
    </>
  );
}

/** Decisions that have their own answers. */
export function Switches({ design, placed, onPlace }: Pick<Props, 'design' | 'placed' | 'onPlace'>) {
  return (
    <>
      {design.facts.map((f) => (
        <fieldset key={f.id} className="switch">
          <legend>
            <Text>{f.label}</Text>
          </legend>
          <div className="options tight">
            {f.choices!.map((c) => (
              <Option
                key={c.id}
                state={placed[f.id] === c.id ? 'picked' : 'idle'}
                onClick={() => onPlace(f.id, c.id)}
              >
                <Text>{c.label}</Text>
              </Option>
            ))}
          </div>
        </fieldset>
      ))}
    </>
  );
}
