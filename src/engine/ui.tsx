// Small parts that many steps share.
import { useEffect, useRef, type ReactNode } from 'react';

/** The one blue button. It always stands at the bottom. */
export function Foot({
  label,
  onClick,
  disabled,
  children,
}: {
  label?: string;
  onClick?: () => void;
  disabled?: boolean;
  children?: ReactNode;
}) {
  return (
    <div className="foot">
      {children}
      {label && (
        <button type="button" className="go" onClick={onClick} disabled={disabled}>
          {label}
        </button>
      )}
    </div>
  );
}

export function Quiet({ children, onClick }: { children: ReactNode; onClick: () => void }) {
  return (
    <button type="button" className="quiet" onClick={onClick}>
      {children}
    </button>
  );
}

/** A result: a small mark, then plain words. */
export function Result({ ok, children }: { ok: boolean; children: ReactNode }) {
  const box = useRef<HTMLDivElement>(null);
  // On a phone it may be below the fold, behind the button.
  useEffect(() => {
    // In braces: some browsers give back a promise, and React would take it for a clean-up.
    void box.current?.scrollIntoView({ block: 'nearest' });
  }, [children]);
  return (
    <div ref={box} className={ok ? 'result ok' : 'result no'} role="status">
      <i aria-hidden="true">{ok ? '✓' : '✕'}</i>
      <div>{children}</div>
    </div>
  );
}

export function Hint({ children }: { children: ReactNode }) {
  return (
    <p className="hint" role="status">
      <b>Hint</b> {children}
    </p>
  );
}

export type OptionState = 'idle' | 'picked' | 'right' | 'wrong';
export function Option({
  state = 'idle',
  onClick,
  disabled,
  children,
  code,
}: {
  state?: OptionState;
  onClick: () => void;
  disabled?: boolean;
  children: ReactNode;
  code?: boolean;
}) {
  return (
    <button
      type="button"
      className={`option ${state} ${code ? 'code' : ''}`}
      onClick={onClick}
      disabled={disabled || state === 'wrong'}
      aria-pressed={state === 'picked' || state === 'right'}
    >
      <span>{children}</span>
    </button>
  );
}

/** Turns `code` and **bold** inside a sentence into real ones. */
export function Text({ children }: { children: string }) {
  return (
    <>
      {children.split(/(`[^`]+`|\*\*[^*]+\*\*)/).map((part, i) =>
        part.startsWith('`') ? (
          <code key={i}>{part.slice(1, -1)}</code>
        ) : part.startsWith('**') ? (
          <b key={i}>
            <Text>{part.slice(2, -2)}</Text>
          </b>
        ) : (
          part
        ),
      )}
    </>
  );
}

const JAVA =
  /(\/\/.*|\/\*[^]*?\*\/|"[^"]*"|\b(?:class|interface|implements|extends|private|public|final|static|void|int|boolean|String|return|new|if|for|else|true|false|this|null|import|long|double|static|synchronized|throw|try|catch|switch|case|default|enum|record|SELECT|FROM|WHERE|AND|UPDATE|SET|INSERT|INTO|VALUES|CREATE|INDEX|UNIQUE|ON|GET|POST|BEGIN|COMMIT|ROLLBACK)\b)/;
/** Java with quiet colours. */
export function Java({ code }: { code: string }) {
  return (
    <>
      {code.split(JAVA).map((part, i) => {
        if (i % 2 === 0) return part;
        const kind = /^\/[/*]/.test(part) ? 'note' : part.startsWith('"') ? 'text' : 'word';
        return (
          <span key={i} className={`java-${kind}`}>
            {part}
          </span>
        );
      })}
    </>
  );
}

/** The same mixed order for the same question, so that the right answer isn't always first. */
export function mixed<T>(list: T[], seed: string): T[] {
  let h = 2166136261;
  for (const c of seed) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return list
    .map((item, i) => {
      h = Math.imul(h ^ (h >>> 13), 1274126177) ^ (i * 7919);
      return { item, key: (h >>> 0) % 9973 };
    })
    .sort((a, b) => a.key - b.key)
    .map((x) => x.item);
}
