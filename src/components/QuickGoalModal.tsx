import {useState} from 'react';
import {X} from 'lucide-react';

interface QuickGoalModalProps {
  open: boolean;
  onClose: () => void;
  onSubmitToCompanion: (goalText: string) => void;
}

export function QuickGoalModal({
  open,
  onClose,
  onSubmitToCompanion,
}: QuickGoalModalProps) {
  const [goal, setGoal] = useState('');
  const [deadline, setDeadline] = useState('');

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!goal.trim()) return;
    const prompt = deadline.trim()
      ? `My goal is: "${goal.trim()}" with a target deadline of ${deadline.trim()}. Treat it as achievable, give me a numbered time-blocked checklist with exact schedules, and hold me accountable.`
      : `My goal is: "${goal.trim()}". Treat it as completely achievable and give me a numbered step-by-step checklist with exact time blocks and deadlines starting today.`;
    onSubmitToCompanion(prompt);
    setGoal('');
    setDeadline('');
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="quick-goal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4"
    >
      <div className="w-full max-w-lg bg-white border border-slate-200 rounded-xl p-6 space-y-4">
        <div className="flex items-center justify-between gap-4">
          <h2 id="quick-goal-title" className="text-base font-semibold text-slate-900">
            Turn a Dream into Time-Blocked Steps
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="p-1 text-slate-400 hover:text-slate-700 rounded-lg"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <p className="text-xs text-slate-600 leading-relaxed">
          Share what you want to finish or build. Veralith and Temporaex will break it into a numbered schedule with exact times and deadlines.
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              What is the goal or dream?
            </label>
            <textarea
              required
              rows={3}
              value={goal}
              onChange={(e) => setGoal(e.target.value)}
              placeholder="e.g., Finish my pitch deck and send it to 5 partners without procrastinating"
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:outline-none focus:border-slate-400"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1">
              Target Deadline (Optional)
            </label>
            <input
              type="text"
              value={deadline}
              onChange={(e) => setDeadline(e.target.value)}
              placeholder="e.g., Today by 6:00 PM or Friday Nov 30"
              className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:outline-none focus:border-slate-400"
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-medium text-slate-600 hover:text-slate-900 rounded-lg"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-xs font-medium text-white bg-slate-900 hover:bg-slate-800 rounded-lg"
            >
              Build Schedule with Veralith
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
