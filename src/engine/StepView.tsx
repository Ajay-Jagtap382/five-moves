import { useDesk } from './play';
import { DesignView } from './DesignView';
import { CodeView, WriteView } from './java';
import { AskView, ExplainView, FollowView, PickView, ReadView, SayView, TrimView } from './steps';
import type { Step } from './types';
import { SearchView, SumView } from './numbers';
import { RaceView } from './RaceView';
import { FilmView, GateView } from './ToyView';
import { WorkView } from './WorkView';

/** Shows a step with the view that belongs to its type. */
export function StepView({ step }: { step: Step }) {
  const desk = useDesk();
  switch (step.type) {
    case 'read':
      return <ReadView step={step} />;
    case 'ask':
      return <AskView step={step} />;
    case 'follow':
      return <FollowView step={step} />;
    case 'design':
      return <DesignView design={step.design} onDone={desk.next} />;
    case 'pick':
      return <PickView step={step} />;
    case 'code':
      return <CodeView step={step} />;
    case 'write':
      return <WriteView step={step} />;
    case 'trim':
      return <TrimView step={step} />;
    case 'say':
      return <SayView step={step} />;
    case 'sum':
      return <SumView step={step} />;
    case 'search':
      return <SearchView step={step} />;
    case 'race':
      return <RaceView step={step} />;
    case 'work':
      return <WorkView step={step} />;
    case 'film':
      return <FilmView step={step} />;
    case 'gate':
      return <GateView step={step} />;
    case 'explain':
      return <ExplainView step={step} />;
  }
}
