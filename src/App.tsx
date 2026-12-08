import { CommandBoard } from './components/CommandBoard';
import { StartScreen } from './components/StartScreen';
import { useNow } from './lib/useNow';
import { useStore } from './state/store';

export default function App() {
  const { operation: op } = useStore();
  const now = useNow(op?.status === 'active');
  return (
    <>
      {op ? <CommandBoard op={op} now={now} /> : <StartScreen />}
      <div className="portrait-warning fixed inset-0 z-[100] items-center justify-center bg-white p-8 text-center text-2xl font-semibold">
        가로 방향으로 돌려 주세요
      </div>
    </>
  );
}
