import {useState} from 'react';
import {
  CheckCircle2,
  Circle,
  Clock,
  MessageSquare,
  Plus,
  Trash2,
} from 'lucide-react';
import {ScheduleTask} from '../types';

interface ScheduleViewProps {
  tasks: ScheduleTask[];
  onToggleTask: (id: string) => void;
  onAddTask: (task: Omit<ScheduleTask, 'id' | 'completed' | 'createdAt'>) => void;
  onDeleteTask: (id: string) => void;
  onAskAccountability: () => void;
}

export function ScheduleView({
  tasks,
  onToggleTask,
  onAddTask,
  onDeleteTask,
  onAskAccountability,
}: ScheduleViewProps) {
  const [filter, setFilter] = useState<'all' | 'open' | 'completed'>('all');
  const [goalTitle, setGoalTitle] = useState('');
  const [title, setTitle] = useState('');
  const [timeBlock, setTimeBlock] = useState('');
  const [deadline, setDeadline] = useState('');
  const [showForm, setShowForm] = useState(false);

  const openCount = tasks.filter((t) => !t.completed).length;
  const completedCount = tasks.filter((t) => t.completed).length;

  const filteredTasks = tasks.filter((t) => {
    if (filter === 'open') return !t.completed;
    if (filter === 'completed') return t.completed;
    return true;
  });

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !timeBlock.trim()) return;
    const targetGoal = goalTitle.trim() || 'Daily Execution';
    const nextStepNumber =
      tasks.filter((t) => t.goalTitle === targetGoal).length + 1;

    onAddTask({
      goalTitle: targetGoal,
      stepNumber: nextStepNumber,
      title: title.trim(),
      timeBlock: timeBlock.trim(),
      deadline: deadline.trim() || 'Today',
    });

    setTitle('');
    setTimeBlock('');
    setDeadline('');
    setShowForm(false);
  };

  return (
    <div className="p-6 md:p-8 max-w-5xl mx-auto space-y-6">
      {/* Header Row */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">
            Time-Blocked Accountability Plan
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Every dream turns into numbered steps, exact time blocks, and firm deadlines.
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onAskAccountability}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap shrink-0"
          >
            <MessageSquare className="w-3.5 h-3.5" />
            Check In with Temporaex
          </button>
          <button
            type="button"
            onClick={() => setShowForm((v) => !v)}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors whitespace-nowrap shrink-0"
          >
            <Plus className="w-3.5 h-3.5" />
            Add Time Block
          </button>
        </div>
      </div>

      {/* Summary Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="border border-slate-200 bg-white rounded-xl p-4">
          <div className="text-xs text-slate-500">Total Scheduled Steps</div>
          <div className="text-2xl font-semibold text-slate-900 font-mono tabular-nums mt-1">
            {tasks.length}
          </div>
        </div>
        <div className="border border-slate-200 bg-white rounded-xl p-4">
          <div className="text-xs text-slate-500">Open Commitments</div>
          <div className="text-2xl font-semibold text-amber-700 font-mono tabular-nums mt-1">
            {openCount}
          </div>
        </div>
        <div className="border border-slate-200 bg-white rounded-xl p-4">
          <div className="text-xs text-slate-500">Completed Steps</div>
          <div className="text-2xl font-semibold text-emerald-700 font-mono tabular-nums mt-1">
            {completedCount}
          </div>
        </div>
      </div>

      {/* Optional Add Task Drawer */}
      {showForm && (
        <form
          onSubmit={handleCreate}
          className="border border-slate-200 bg-white rounded-xl p-5 space-y-4"
        >
          <h2 className="text-sm font-semibold text-slate-900">
            Schedule a Numbered Step
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">
                Goal or Dream
              </label>
              <input
                type="text"
                value={goalTitle}
                onChange={(e) => setGoalTitle(e.target.value)}
                placeholder="e.g., Launch Portfolio Site"
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:outline-none focus:border-slate-400"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">
                Action Step
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., Draft case study copy without editing"
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-900 focus:outline-none focus:border-slate-400"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">
                Exact Time Block
              </label>
              <input
                type="text"
                required
                value={timeBlock}
                onChange={(e) => setTimeBlock(e.target.value)}
                placeholder="e.g., 14:30 – 15:15"
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm font-mono text-slate-900 focus:outline-none focus:border-slate-400"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">
                Deadline
              </label>
              <input
                type="text"
                value={deadline}
                onChange={(e) => setDeadline(e.target.value)}
                placeholder="e.g., Today 15:15"
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm font-mono text-slate-900 focus:outline-none focus:border-slate-400"
              />
            </div>
          </div>
          <div className="flex items-center justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="px-4 py-2 text-xs font-medium text-slate-600 hover:text-slate-900 rounded-lg"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-xs font-medium text-white bg-slate-900 hover:bg-slate-800 rounded-lg"
            >
              Save Step
            </button>
          </div>
        </form>
      )}

      {/* Segmented Filter Bar */}
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <div className="inline-flex items-center gap-1 p-1 bg-slate-200/70 rounded-lg">
          {(
            [
              {id: 'all', label: `All (${tasks.length})`},
              {id: 'open', label: `Open (${openCount})`},
              {id: 'completed', label: `Completed (${completedCount})`},
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                filter === tab.id
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Checklist Table */}
      {filteredTasks.length === 0 ? (
        <div className="border border-slate-200 bg-white rounded-xl p-10 text-center space-y-3">
          <Clock className="w-7 h-7 text-slate-400 mx-auto" />
          <h3 className="text-sm font-semibold text-slate-900">
            No scheduled steps in this view
          </h3>
          <p className="text-sm text-slate-500 max-w-md mx-auto">
            Share any big dream or daily priority with Veralith or Temporaex, and they will generate a numbered, time-blocked checklist you can add right here.
          </p>
          <button
            type="button"
            onClick={() => setShowForm(true)}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-white bg-slate-900 hover:bg-slate-800 rounded-lg"
          >
            <Plus className="w-3.5 h-3.5" />
            Add First Time Block
          </button>
        </div>
      ) : (
        <div className="border border-slate-200 bg-white rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-xs font-medium text-slate-500">
                  <th className="py-3 pl-4 pr-2 w-12">Done</th>
                  <th className="py-3 px-2 w-12">Step</th>
                  <th className="py-3 px-3">Action &amp; Goal</th>
                  <th className="py-3 px-3">Time Schedule</th>
                  <th className="py-3 px-3">Deadline</th>
                  <th className="py-3 px-3">Status</th>
                  <th className="py-3 pl-2 pr-4 w-12 text-right">Remove</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-sm">
                {filteredTasks.map((task) => (
                  <tr
                    key={task.id}
                    className="hover:bg-slate-50/80 transition-colors"
                  >
                    <td className="py-3 pl-4 pr-2">
                      <button
                        type="button"
                        onClick={() => onToggleTask(task.id)}
                        aria-label={
                          task.completed
                            ? `Mark ${task.title} incomplete`
                            : `Mark ${task.title} complete`
                        }
                        className="text-slate-500 hover:text-teal-700 transition-colors flex items-center justify-center"
                      >
                        {task.completed ? (
                          <CheckCircle2 className="w-5 h-5 text-emerald-700" />
                        ) : (
                          <Circle className="w-5 h-5" />
                        )}
                      </button>
                    </td>
                    <td className="py-3 px-2 font-mono tabular-nums text-xs text-slate-400">
                      {String(task.stepNumber).padStart(2, '0')}
                    </td>
                    <td className="py-3 px-3">
                      <div
                        className={`font-medium ${
                          task.completed
                            ? 'line-through text-slate-400'
                            : 'text-slate-900'
                        }`}
                      >
                        {task.title}
                      </div>
                      <div className="text-xs text-slate-500 mt-0.5">
                        {task.goalTitle}
                      </div>
                    </td>
                    <td className="py-3 px-3 font-mono tabular-nums text-xs text-slate-700 whitespace-nowrap">
                      {task.timeBlock}
                    </td>
                    <td className="py-3 px-3 font-mono tabular-nums text-xs text-slate-600 whitespace-nowrap">
                      {task.deadline}
                    </td>
                    <td className="py-3 px-3 text-xs whitespace-nowrap">
                      {task.completed ? (
                        <span className="text-emerald-700 font-medium">
                          Completed
                        </span>
                      ) : (
                        <span className="text-amber-700 font-medium">
                          Scheduled
                        </span>
                      )}
                    </td>
                    <td className="py-3 pl-2 pr-4 text-right">
                      <button
                        type="button"
                        onClick={() => onDeleteTask(task.id)}
                        aria-label={`Delete ${task.title}`}
                        className="text-slate-400 hover:text-red-600 transition-colors p-1"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
