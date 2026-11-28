import {useEffect, useState} from 'react';
import {MessageSquare, Pause, Play, Plus, RotateCcw, Wind} from 'lucide-react';
import {WinEntry} from '../types';

interface WinsGroundingViewProps {
  wins: WinEntry[];
  onAddWin: (title: string, strengthUsed: string) => void;
  onAskLumenisra: () => void;
}

const PHASES = [
  {label: 'Inhale slowly', seconds: 4},
  {label: 'Hold gently', seconds: 4},
  {label: 'Exhale completely', seconds: 4},
  {label: 'Rest & notice', seconds: 4},
];

export function WinsGroundingView({
  wins,
  onAddWin,
  onAskLumenisra,
}: WinsGroundingViewProps) {
  const [title, setTitle] = useState('');
  const [strength, setStrength] = useState('');

  // Box breathing timer state
  const [running, setRunning] = useState(false);
  const [phaseIdx, setPhaseIdx] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(PHASES[0].seconds);
  const [cycles, setCycles] = useState(0);

  useEffect(() => {
    if (!running) return;
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev > 1) return prev - 1;
        setPhaseIdx((p) => {
          const next = (p + 1) % PHASES.length;
          if (next === 0) setCycles((c) => c + 1);
          setSecondsLeft(PHASES[next].seconds);
          return next;
        });
        return 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [running]);

  const handleResetBreath = () => {
    setRunning(false);
    setPhaseIdx(0);
    setSecondsLeft(PHASES[0].seconds);
    setCycles(0);
  };

  const handleAddWin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    onAddWin(title.trim(), strength.trim() || 'Persistence');
    setTitle('');
    setStrength('');
  };

  return (
    <div className="p-6 md:p-8 max-w-5xl mx-auto space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">
            Strengths, Past Wins &amp; Grounding
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Calm your nervous system first with Lumenisra, then anchor yourself in real proof of what you have already overcome.
          </p>
        </div>

        <button
          type="button"
          onClick={onAskLumenisra}
          className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors whitespace-nowrap shrink-0"
        >
          <MessageSquare className="w-3.5 h-3.5" />
          Talk with Lumenisra
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        {/* Grounding Breath Exercise */}
        <div className="lg:col-span-2 border border-slate-200 bg-white rounded-xl p-6 flex flex-col justify-between space-y-5">
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-sky-800 text-xs font-medium">
              <Wind className="w-4 h-4" />
              <span>Lumenisra · 4-4-4-4 Grounding</span>
            </div>
            <h2 className="text-lg font-semibold text-slate-900">
              Reset Before Reacting
            </h2>
            <p className="text-xs text-slate-600 leading-relaxed">
              Use this 60-second breathing cadence during emotional overwhelm before Veralith helps you tackle the truth.
            </p>
          </div>

          <div className="py-6 border-y border-slate-100 text-center space-y-2">
            <div className="text-sm font-medium text-sky-900">
              {PHASES[phaseIdx].label}
            </div>
            <div className="text-5xl font-semibold font-mono tabular-nums text-slate-900">
              {secondsLeft}s
            </div>
            <div className="text-xs text-slate-500 font-mono tabular-nums">
              Completed cycles: {cycles}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setRunning((r) => !r)}
              className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-medium text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors"
            >
              {running ? (
                <>
                  <Pause className="w-3.5 h-3.5" />
                  Pause
                </>
              ) : (
                <>
                  <Play className="w-3.5 h-3.5" />
                  Start Breathing
                </>
              )}
            </button>
            <button
              type="button"
              onClick={handleResetBreath}
              aria-label="Reset breathing timer"
              className="px-3.5 py-2.5 text-xs font-medium text-slate-700 border border-slate-200 hover:bg-slate-50 rounded-lg"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Past Wins & Strengths Vault */}
        <div className="lg:col-span-3 border border-slate-200 bg-white rounded-xl p-6 space-y-5">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">
              Evidence of Your Strength
            </h2>
            <p className="text-xs text-slate-600 mt-1">
              Veralith draws on these real moments when self-doubt tries to convince you that your dreams are out of reach.
            </p>
          </div>

          <form onSubmit={handleAddWin} className="grid grid-cols-1 sm:grid-cols-3 gap-2">
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="What did you accomplish or survive?"
              className="sm:col-span-2 rounded-lg border border-slate-200 px-3 py-2 text-sm"
            />
            <input
              type="text"
              value={strength}
              onChange={(e) => setStrength(e.target.value)}
              placeholder="Strength (e.g., Grit)"
              className="rounded-lg border border-slate-200 px-3 py-2 text-sm"
            />
            <div className="sm:col-span-3 flex justify-end">
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium text-white bg-slate-900 hover:bg-slate-800 rounded-lg"
              >
                <Plus className="w-3.5 h-3.5" />
                Save Win
              </button>
            </div>
          </form>

          <div className="divide-y divide-slate-100">
            {wins.map((win) => (
              <div
                key={win.id}
                className="py-3 flex items-baseline justify-between gap-4"
              >
                <div className="min-w-0">
                  <div className="text-sm font-medium text-slate-900">
                    {win.title}
                  </div>
                  <div className="text-xs text-slate-500 mt-0.5">
                    Strength demonstrated: <span className="text-slate-700 font-medium">{win.strengthUsed}</span>
                  </div>
                </div>
                <span className="text-xs font-mono tabular-nums text-slate-400 shrink-0">
                  {win.date}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
