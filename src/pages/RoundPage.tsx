import { useCallback, useEffect, useState } from 'react';
import type { Play } from '../engine/types';
import { findQuestion } from '../hall';
import type { Question } from '../hall/types';
import HallPage from './HallPage';
import { MarkStep, MovesStep, ReportStep } from '../hall/report';
import { PLAN, after, farOf, keepRound, missing, moveOf, newRound, openRound, pushes } from '../hall/round';
import type { Round } from '../hall/round';
import { AskStep, AttackStep, ClassesStep, CodeStep, FollowStep, MapStep, NumbersStep, ReplyStep, StartStep, mapOf, onBoard } from '../hall/steps'; // prettier-ignore
import { build, phones } from '../levels/stage5/map';
import { progress } from '../progress/store';
import { go } from '../router';
import { Table } from './Table';

const LATE_WORDS: Partial<Record<Round['phase'], string>> = {
  board: 'The interviewer looks at your design.',
  change: 'Halfway, something changes.',
  push: 'They push.',
  explain: 'Two minutes are left.',
};

const nothing = () => {};

/** One round in the interview hall, from the vague sentence to the report. */
function RoundView({ question }: { question: Question }) {
  const [round, setRound] = useState<Round>(() => openRound(question.id) ?? newRound(question.id));
  const { phase } = round;
  const plan = PLAN[question.room][phase];

  // Only a round that has begun is kept, so that a look at the door doesn't push out another one.
  useEffect(() => {
    if (phase !== 'start') keepRound(round);
  }, [round, phase]);
  useEffect(() => {
    if (!plan) return;
    const timer = setInterval(
      () => setRound((r) => ({ ...r, spent: { ...r.spent, [phase]: (r.spent[phase] ?? 0) + 1 } })),
      1000,
    );
    return () => clearInterval(timer);
  }, [phase, plan]);

  const change = useCallback((part: Partial<Round>) => setRound((r) => ({ ...r, ...part })), []);
  const next = (part: Partial<Round> = {}) => {
    const now = { ...round, ...part, phase: after(question, phase) };
    if (now.phase === 'report') progress.round(question.id, missing(question, now).length === 0);
    if (phase === 'explain') progress.note(`hall/${question.title}`, (now.replies.explain ?? '').trim());
    setRound(now);
  };
  const reply = (key: keyof Round['replies'], ask: string, hint?: string) => (
    <ReplyStep
      key={key}
      push={{ ask }}
      about={LATE_WORDS[phase] ?? ''}
      hint={hint}
      value={round.replies[key] ?? ''}
      onChange={(text) => change({ replies: { ...round.replies, [key]: text } })}
      onDone={() => next()}
    />
  );
  const props = { question, round, change, next };

  const screen = () => {
    switch (phase) {
      case 'start':
        return <StartStep {...props} />;
      case 'ask':
        return <AskStep {...props} />;
      case 'follow':
        return <FollowStep {...props} />;
      case 'numbers':
        return <NumbersStep {...props} />;
      case 'place':
        return question.room === 'system' ? (
          <MapStep {...props} question={question} />
        ) : (
          <ClassesStep {...props} />
        );
      case 'attacks':
        return question.room === 'code' ? null : <AttackStep {...props} question={question} />;
      case 'code':
      case 'late':
        return question.room === 'code' ? (
          <CodeStep key={phase} {...props} question={question} late={phase === 'late'} />
        ) : null;
      case 'board':
        return reply('board', pushes(question, round)[0][1].ask);
      case 'change':
        return reply('change', question.change.ask, 'What changes, and what stays?');
      case 'push':
        return reply('push', question.push.ask);
      case 'explain':
        return reply(
          'explain',
          'What have you built, and why like this?',
          'I chose … because … The cost is …',
        );
      case 'mark':
        return <MarkStep {...props} />;
      case 'moves':
        return <MovesStep {...props} />;
      case 'report':
        return (
          <ReportStep
            question={question}
            round={round}
            onAgain={() => setRound(newRound(question.id, round.clock))}
            onLeave={() => go('/hall')}
          />
        );
    }
  };

  const onMap = question.room === 'system' && (phase === 'place' || phase === 'report');
  const setup: Play = async (s) => {
    if (onMap) {
      await (phase === 'report' ? build(question.map) : mapOf(round.parts))(s);
      return phones('…', '…')(s);
    }
    const labels: Partial<Record<string, string>> = { two: 'Servers', cache: 'Cache', db: 'Database', copy: 'Copy', split: 'Split', queue: 'Queue', worker: 'Workers', files: 'Files', cdn: 'CDN', side: 'Search' }; // prettier-ignore
    const names = question.room === 'system' ? round.parts.map((p) => labels[p]!) : round.sheets.map((c) => c.name.trim()); // prettier-ignore
    onBoard(names)(s);
    s.turn('me', phase === 'report' ? 'front' : 'back');
    if (phase === 'report' && !missing(question, round).length) s.pose(['me', 'lead'], 'happy');
  };

  const left = (plan ?? 0) * 60 - (round.spent[phase] ?? 0);
  const clock = `${left < 0 ? '+' : ''}${Math.floor(Math.abs(left) / 60)}:${String(Math.abs(left) % 60).padStart(2, '0')}`;
  return (
    <Table
      levelId={`hall/${question.id}`}
      title={question.title}
      place={onMap ? 'net2' : 'hall'}
      stepKey={`${question.id}/${phase}/${phase === 'start'}`}
      move={moveOf(phase)}
      far={farOf(question, phase)}
      setup={setup}
      onNext={nothing}
      onHelp={nothing}
      home="#/hall"
      corner={
        round.clock && plan ? (
          <b
            className={`clock ${left < 0 ? 'over' : ''}`}
            aria-label={left < 0 ? 'Over the time for this part' : 'Left for this part'}
          >
            {clock}
          </b>
        ) : undefined
      }
    >
      {screen()}
    </Table>
  );
}

export default function RoundPage({ id }: { id: string }) {
  const question = findQuestion(id);
  return question ? <RoundView question={question} /> : <HallPage />;
}
