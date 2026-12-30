import { useState } from 'react';
import type { ReactNode } from 'react';
import { isPreview } from '../router';
import { useDesk } from './play';
import type { WorkStep } from './types';
import { Foot, Java, Quiet, Result, Text } from './ui';

interface FileProps {
  file: string;
  word: string;
  /** What to do with it, after it was taken. */
  how: ReactNode;
  onDone: () => void;
  /** A way on without the word. */
  other?: ReactNode;
  children?: ReactNode;
}
/** Real Java in your own editor. The game can't see it, so the file prints a word when all is green. */
export function WorkFile({ file, word, how, onDone, other, children }: FileProps) {
  const [typed, setTyped] = useState('');
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);
  const [look, setLook] = useState(false);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(file);
      setMessage({ ok: true, text: 'Copied. Paste it into a file called Main.java.' });
    } catch {
      setLook(true);
      setMessage({ ok: false, text: 'Your browser doesn’t let me copy. Mark the text below and copy it.' });
    }
  };
  const save = () => {
    const url = URL.createObjectURL(new Blob([file], { type: 'text/plain' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = 'Main.java';
    link.click();
    URL.revokeObjectURL(url);
  };
  const check = () => {
    if (typed.trim().toUpperCase() === word) return onDone();
    setMessage({ ok: false, text: 'That isn’t the word. It is on the last line, when every test is green.' });
  };
  return (
    <>
      <ol className="todo">
        <li>
          Take the file.
          <div className="buttons">
            <button type="button" className="option" onClick={() => void copy()}>
              <span>Copy it</span>
            </button>
            {isPreview ? (
              <button type="button" className="option" onClick={() => setLook(!look)}>
                <span>{look ? 'Hide it' : 'Look at it'}</span>
              </button>
            ) : (
              <button type="button" className="option" onClick={save}>
                <span>Save it</span>
              </button>
            )}
          </div>
        </li>
        {how}
      </ol>
      <label className="field">
        The word
        <input
          value={typed}
          onChange={(e) => setTyped(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && typed.trim() && check()}
          autoCapitalize="characters"
          autoComplete="off"
          spellCheck={false}
        />
      </label>
      {message && (
        <Result ok={message.ok}>
          <Text>{message.text}</Text>
        </Result>
      )}
      {look && (
        <pre>
          <Java code={file} />
        </pre>
      )}
      {children}
      <Foot label="All green" disabled={!typed.trim()} onClick={check}>
        {other}
      </Foot>
    </>
  );
}

export function WorkView({ step }: { step: WorkStep }) {
  const desk = useDesk();
  const [answer, setAnswer] = useState(false);
  return (
    <>
      <h2>
        <Text>{step.title}</Text>
      </h2>
      <p>
        <Text>{step.lead}</Text>
      </p>
      <WorkFile
        file={step.file}
        word={step.word}
        onDone={desk.next}
        how={
          <>
            <li>
              Open it in your editor as <code>Main.java</code>, and run it: <code>java Main.java</code>. Some
              tests are red.
            </li>
            <li>Change only your part, until all are green. Then type the word that it prints.</li>
          </>
        }
        other={<Quiet onClick={desk.next}>No editor here. I’ll do it later</Quiet>}
      >
        {answer ? (
          <pre>
            <Java code={step.answer} />
          </pre>
        ) : (
          <Quiet
            onClick={() => {
              desk.usedHelp();
              setAnswer(true);
            }}
          >
            I’m stuck. Show me one good answer
          </Quiet>
        )}
      </WorkFile>
    </>
  );
}
