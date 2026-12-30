import { useState } from 'react';
import { isPreview } from '../router';
import { useDesk } from './play';
import type { WorkStep } from './types';
import { Foot, Java, Quiet, Result, Text } from './ui';

/** Real Java in your own editor. The game can't see it, so the file prints a word when all is green. */
export function WorkView({ step }: { step: WorkStep }) {
  const desk = useDesk();
  const [typed, setTyped] = useState('');
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);
  const [look, setLook] = useState<'file' | 'answer' | null>(null);
  const [fails, setFails] = useState(0);
  const right = typed.trim().toUpperCase() === step.word;

  const copy = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setMessage({ ok: true, text: 'Copied. Paste it into a file called Main.java.' });
    } catch {
      setLook('file');
      setMessage({ ok: false, text: 'Your browser doesn’t let me copy. Mark the text below and copy it.' });
    }
  };
  const save = () => {
    const url = URL.createObjectURL(new Blob([step.file], { type: 'text/plain' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = 'Main.java';
    link.click();
    URL.revokeObjectURL(url);
  };
  const check = () => {
    if (right) return desk.next();
    setFails(fails + 1);
    setMessage({ ok: false, text: 'That isn’t the word. It is on the last line, when every test is green.' });
  };
  return (
    <>
      <h2>
        <Text>{step.title}</Text>
      </h2>
      <p>
        <Text>{step.lead}</Text>
      </p>
      <ol className="todo">
        <li>
          Take the file.
          <div className="buttons">
            <button type="button" className="option" onClick={() => void copy(step.file)}>
              <span>Copy it</span>
            </button>
            {isPreview ? (
              <button
                type="button"
                className="option"
                onClick={() => setLook(look === 'file' ? null : 'file')}
              >
                <span>{look === 'file' ? 'Hide it' : 'Look at it'}</span>
              </button>
            ) : (
              <button type="button" className="option" onClick={save}>
                <span>Save it</span>
              </button>
            )}
          </div>
        </li>
        <li>
          Open it in your editor as <code>Main.java</code>, and run it: <code>java Main.java</code>. Some
          tests are red.
        </li>
        <li>Change only your part, until all are green. Then type the word that it prints.</li>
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
          <Java code={look === 'file' ? step.file : step.answer} />
        </pre>
      )}
      {look !== 'answer' && (
        <Quiet
          onClick={() => {
            desk.usedHelp();
            setLook('answer');
          }}
        >
          I’m stuck. Show me one good answer
        </Quiet>
      )}
      <Foot label="All green" disabled={!typed.trim()} onClick={check}>
        <Quiet onClick={desk.next}>No editor here. I’ll do it later</Quiet>
      </Foot>
    </>
  );
}
