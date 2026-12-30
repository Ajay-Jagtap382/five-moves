import { useEffect, useRef, useState } from 'react';
import { LEVELS } from '../levels';
import { parseProgress } from '../progress/model';
import { hasCloud, leave, prepare, signIn, useAccount } from '../progress/account';
import { progress, useProgress } from '../progress/store';
import type { SyncState } from '../progress/sync';
import { isPreview } from '../router';

const SYNC: Record<SyncState, string> = {
  joining: 'Joining this device with your others.',
  saving: 'Saving.',
  saved: 'All saved. Your other devices have it too.',
  waiting: 'No connection. It is saved here, and goes out by itself later.',
};

function Account() {
  const account = useAccount();
  const [problem, setProblem] = useState('');
  useEffect(() => void prepare()?.catch(() => {}), []);

  if (account.state === 'in')
    return (
      <>
        <p role="status">{SYNC[account.sync]}</p>
        <button type="button" className="quiet" onClick={() => void leave()}>
          Sign out on this device
        </button>
      </>
    );
  const enter = () => {
    setProblem('');
    signIn().catch((error: { code?: string }) =>
      setProblem(
        error.code === 'auth/popup-blocked'
          ? 'Your browser blocked the Google window. Allow it for this page and tap again.'
          : error.code?.includes('popup') || error.code?.includes('cancelled')
            ? 'The Google window was closed before you were in. Nothing has changed.'
            : 'That didn’t work. Check your connection and tap again. Your progress is safe here.',
      ),
    );
  };
  return (
    <>
      <p>
        Sign in with Google on both, and they stay the same by themselves. Only your progress and your own
        words are saved in your record.
      </p>
      <button type="button" className="go" disabled={account.state === 'loading'} onClick={enter}>
        Sign in with Google
      </button>
      {(problem || account.state === 'failed') && (
        <p role="status">{problem || 'No connection. You can go on playing, and sign in later.'}</p>
      )}
    </>
  );
}

/** What you have done, your own words, and your copy of it all. */
export function YouPage() {
  const { levels, notes } = useProgress();
  const file = useRef<HTMLInputElement>(null);
  const [message, setMessage] = useState('');
  const [sure, setSure] = useState(false);
  const checks = LEVELS.flatMap((l) => Object.values(levels[l.id]?.checks ?? {}));
  const rounds = Object.keys(levels)
    .filter((id) => id.startsWith('hall/'))
    .flatMap((id) => Object.values(levels[id].checks));

  const save = () => {
    const url = URL.createObjectURL(
      new Blob([JSON.stringify(progress.get(), null, 2)], { type: 'application/json' }),
    );
    const link = document.createElement('a');
    link.href = url;
    link.download = 'five-moves-progress.json';
    link.click();
    URL.revokeObjectURL(url);
  };
  const load = async (picked: File | undefined) => {
    if (!picked) return;
    const other = parseProgress(await picked.text());
    if (!other) return setMessage('This file isn’t a progress file of this game.');
    progress.open(other);
    setMessage('Done. Both are joined now, and nothing was lost.');
  };

  return (
    <main className="page">
      <header className="page-head">
        <a className="back" href="#/" aria-label="Back to the town">
          ✕
        </a>
        <h1>You</h1>
      </header>
      <dl className="numbers">
        <div>
          <dd>
            {LEVELS.filter((l) => levels[l.id]?.done).length} <small>of {LEVELS.length}</small>
          </dd>
          <dt>levels done</dt>
        </div>
        <div>
          <dd>{checks.filter((c) => c.alone).length}</dd>
          <dt>times alone, on a later day</dt>
        </div>
        {rounds.length > 0 && (
          <div>
            <dd>
              {rounds.filter((r) => r.alone).length} <small>of {rounds.length}</small>
            </dd>
            <dt>rounds in the hall that counted</dt>
          </div>
        )}
      </dl>
      <p className="small">
        The second number is the one that counts. It shows what you still know after days.
      </p>

      <h2>Your own words</h2>
      {Object.keys(notes).length === 0 && (
        <p>Here you find every answer that you wrote yourself. Read them before an interview.</p>
      )}
      {Object.entries(notes).map(([key, note]) => {
        const [id, title] = key.split(/\/(.*)/);
        return (
          <div className="quote" key={key}>
            <small>
              {LEVELS.find((l) => l.id === id)?.title ?? 'Interview hall'}: {title}
            </small>
            <p>{note.text}</p>
          </div>
        );
      })}

      <h2>Phone and laptop</h2>
      {hasCloud && <Account />}
      {isPreview ? (
        <p>
          This is a preview. Your progress stays in this browser. The website itself will keep your phone and
          laptop the same.
        </p>
      ) : (
        <>
          {' '}
          <p>
            {hasCloud
              ? 'You can also keep a copy yourself. A file that you open here is joined with what you have.'
              : 'Your progress is saved in this browser. To take it along, save a file here and open it on the other device. The two are joined, and nothing is lost.'}
          </p>
          <div className="buttons">
            <button type="button" className="option" onClick={save}>
              <span>Save a file</span>
            </button>
            <button type="button" className="option" onClick={() => file.current?.click()}>
              <span>Open a file</span>
            </button>
            <input
              ref={file}
              type="file"
              accept="application/json,.json"
              hidden
              onChange={(e) => void load(e.target.files?.[0])}
            />
          </div>
        </>
      )}
      {message && <p role="status">{message}</p>}

      <h2>Start from zero</h2>
      {sure ? (
        <>
          <p>This erases your levels and your words, on every device that joins later. It can’t be undone.</p>
          <div className="buttons">
            <button
              type="button"
              className="option danger"
              onClick={() => {
                progress.erase();
                setSure(false);
              }}
            >
              <span>Yes, erase it all</span>
            </button>
            <button type="button" className="option" onClick={() => setSure(false)}>
              <span>No, keep it</span>
            </button>
          </div>
        </>
      ) : (
        <button type="button" className="quiet" onClick={() => setSure(true)}>
          Erase my progress
        </button>
      )}
    </main>
  );
}
