import {useState} from 'react';
import {
  CheckCircle2,
  Circle,
  Droplets,
  MessageSquare,
  Minus,
  Plus,
  Scale,
  Utensils,
} from 'lucide-react';
import {MealEntry, WellnessState} from '../types';

interface WellnessViewProps {
  wellness: WellnessState;
  onAddWater: (deltaMl: number) => void;
  onLogWeight: (weightKg: number, note?: string) => void;
  onUpdateTargets: (
    targetWeightKg: number,
    waterTargetMl: number,
    dailyCalorieTarget: number,
    movementTarget: string
  ) => void;
  onAddMeal: (description: string, quality: MealEntry['quality']) => void;
  onToggleMovement: () => void;
  onAskVitalorin: () => void;
}

export function WellnessView({
  wellness,
  onAddWater,
  onLogWeight,
  onUpdateTargets,
  onAddMeal,
  onToggleMovement,
  onAskVitalorin,
}: WellnessViewProps) {
  const [weightInput, setWeightInput] = useState(
    String(wellness.currentWeightKg)
  );
  const [weightNote, setWeightNote] = useState('');
  const [mealDesc, setMealDesc] = useState('');
  const [mealQuality, setMealQuality] =
    useState<MealEntry['quality']>('balanced');
  const [editingTargets, setEditingTargets] = useState(false);

  const [targetWeightDraft, setTargetWeightDraft] = useState(
    String(wellness.targetWeightKg)
  );
  const [waterTargetDraft, setWaterTargetDraft] = useState(
    String(wellness.waterTargetMl)
  );
  const [calorieTargetDraft, setCalorieTargetDraft] = useState(
    String(wellness.dailyCalorieTarget)
  );
  const [movementDraft, setMovementDraft] = useState(wellness.movementTarget);

  const waterPct = Math.min(
    100,
    Math.round((wellness.waterMl / Math.max(1, wellness.waterTargetMl)) * 100)
  );
  const weightDiff = (
    wellness.currentWeightKg - wellness.targetWeightKg
  ).toFixed(1);

  const handleWeightSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const val = parseFloat(weightInput);
    if (Number.isNaN(val) || val < 30 || val > 300) return;
    onLogWeight(val, weightNote.trim() || undefined);
    setWeightNote('');
  };

  const handleMealSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!mealDesc.trim()) return;
    onAddMeal(mealDesc.trim(), mealQuality);
    setMealDesc('');
  };

  const handleSaveTargets = (e: React.FormEvent) => {
    e.preventDefault();
    const tw = parseFloat(targetWeightDraft);
    const wt = parseInt(waterTargetDraft, 10);
    const ct = parseInt(calorieTargetDraft, 10);
    if (
      Number.isNaN(tw) ||
      Number.isNaN(wt) ||
      Number.isNaN(ct) ||
      !movementDraft.trim()
    ) {
      return;
    }
    onUpdateTargets(tw, wt, ct, movementDraft.trim());
    setEditingTargets(false);
  };

  // Simple SVG weight trend calculation
  const history = wellness.weightHistory.slice(-8);
  const weights = history.map((h) => h.weightKg);
  const minW = Math.min(...weights, wellness.targetWeightKg) - 1;
  const maxW = Math.max(...weights, wellness.targetWeightKg) + 1;
  const rangeW = Math.max(1, maxW - minW);

  const chartPoints = history
    .map((entry, idx) => {
      const x =
        history.length === 1
          ? 160
          : 20 + (idx / (history.length - 1)) * 280;
      const y = 100 - ((entry.weightKg - minW) / rangeW) * 80;
      return `${x},${y}`;
    })
    .join(' ');

  const targetY = 100 - ((wellness.targetWeightKg - minW) / rangeW) * 80;

  return (
    <div className="p-6 md:p-8 max-w-5xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">
            Weight &amp; Sustainable Wellness
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Consistent hydration, balanced nutrition, and steady movement—never extreme crash dieting.
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => setEditingTargets((v) => !v)}
            className="px-4 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg transition-colors whitespace-nowrap shrink-0"
          >
            {editingTargets ? 'Close Targets' : 'Edit Daily Targets'}
          </button>
          <button
            type="button"
            onClick={onAskVitalorin}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors whitespace-nowrap shrink-0"
          >
            <MessageSquare className="w-3.5 h-3.5" />
            Consult Vitalorin
          </button>
        </div>
      </div>

      {/* 4-Column Metric Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="border border-slate-200 bg-white rounded-xl p-4">
          <div className="text-xs text-slate-500">Current Weight</div>
          <div className="text-2xl font-semibold text-slate-900 font-mono tabular-nums mt-1">
            {wellness.currentWeightKg.toFixed(1)} kg
          </div>
          <div className="text-xs text-slate-500 mt-1 font-mono tabular-nums">
            {Number(weightDiff) > 0
              ? `${weightDiff} kg above target`
              : Number(weightDiff) < 0
              ? `${Math.abs(Number(weightDiff)).toFixed(1)} kg below target`
              : 'At target weight'}
          </div>
        </div>

        <div className="border border-slate-200 bg-white rounded-xl p-4">
          <div className="text-xs text-slate-500">Ideal Target Weight</div>
          <div className="text-2xl font-semibold text-teal-800 font-mono tabular-nums mt-1">
            {wellness.targetWeightKg.toFixed(1)} kg
          </div>
          <div className="text-xs text-slate-500 mt-1">
            Safe pace: 0.3–0.5 kg / week
          </div>
        </div>

        <div className="border border-slate-200 bg-white rounded-xl p-4">
          <div className="text-xs text-slate-500">Hydration Today</div>
          <div className="text-2xl font-semibold text-slate-900 font-mono tabular-nums mt-1">
            {wellness.waterMl} / {wellness.waterTargetMl} ml
          </div>
          <div className="text-xs text-slate-500 mt-1 font-mono tabular-nums">
            {waterPct}% of daily goal
          </div>
        </div>

        <div className="border border-slate-200 bg-white rounded-xl p-4">
          <div className="text-xs text-slate-500">Daily Nutrition Target</div>
          <div className="text-2xl font-semibold text-slate-900 font-mono tabular-nums mt-1">
            {wellness.dailyCalorieTarget} kcal
          </div>
          <div className="text-xs text-slate-500 mt-1">
            Balanced protein &amp; whole foods
          </div>
        </div>
      </div>

      {/* Edit Targets Form */}
      {editingTargets && (
        <form
          onSubmit={handleSaveTargets}
          className="border border-slate-200 bg-white rounded-xl p-5 space-y-4"
        >
          <h2 className="text-sm font-semibold text-slate-900">
            Realistic Daily Targets
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">
                Ideal Weight (kg)
              </label>
              <input
                type="number"
                step="0.1"
                value={targetWeightDraft}
                onChange={(e) => setTargetWeightDraft(e.target.value)}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm font-mono tabular-nums"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">
                Water Target (ml)
              </label>
              <input
                type="number"
                step="100"
                value={waterTargetDraft}
                onChange={(e) => setWaterTargetDraft(e.target.value)}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm font-mono tabular-nums"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">
                Daily Intake Target (kcal)
              </label>
              <input
                type="number"
                step="50"
                min="1200"
                value={calorieTargetDraft}
                onChange={(e) => setCalorieTargetDraft(e.target.value)}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm font-mono tabular-nums"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">
                Daily Movement Target
              </label>
              <input
                type="text"
                value={movementDraft}
                onChange={(e) => setMovementDraft(e.target.value)}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setEditingTargets(false)}
              className="px-4 py-2 text-xs font-medium text-slate-600"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 text-xs font-medium text-white bg-slate-900 hover:bg-slate-800 rounded-lg"
            >
              Save Targets
            </button>
          </div>
        </form>
      )}

      {/* Hydration & Daily Movement */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="border border-slate-200 bg-white rounded-xl p-5 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Droplets className="w-4 h-4 text-teal-700" />
              <h2 className="text-sm font-semibold text-slate-900">
                Daily Water Intake
              </h2>
            </div>
            <span className="text-xs font-mono tabular-nums text-slate-500">
              {wellness.waterMl} / {wellness.waterTargetMl} ml
            </span>
          </div>

          <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-teal-700 transition-all duration-200"
              style={{width: `${waterPct}%`}}
            />
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <button
              type="button"
              onClick={() => onAddWater(250)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors whitespace-nowrap"
            >
              <Plus className="w-3.5 h-3.5" />
              250 ml Glass
            </button>
            <button
              type="button"
              onClick={() => onAddWater(500)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap"
            >
              <Plus className="w-3.5 h-3.5" />
              500 ml Bottle
            </button>
            <button
              type="button"
              onClick={() => onAddWater(-250)}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-600 hover:text-slate-900 border border-slate-200 rounded-lg transition-colors whitespace-nowrap"
            >
              <Minus className="w-3.5 h-3.5" />
              250 ml
            </button>
          </div>
        </div>

        {/* Daily Movement & Weight Check-In */}
        <div className="border border-slate-200 bg-white rounded-xl p-5 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Scale className="w-4 h-4 text-slate-700" />
              <h2 className="text-sm font-semibold text-slate-900">
                Movement &amp; Weigh-In
              </h2>
            </div>
            <button
              type="button"
              onClick={onToggleMovement}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-700 hover:text-slate-900"
            >
              {wellness.movementCompleted ? (
                <>
                  <CheckCircle2 className="w-4 h-4 text-emerald-700" />
                  <span className="text-emerald-700">
                    {wellness.movementTarget} Done
                  </span>
                </>
              ) : (
                <>
                  <Circle className="w-4 h-4 text-slate-400" />
                  <span>Mark "{wellness.movementTarget}" Done</span>
                </>
              )}
            </button>
          </div>

          <form onSubmit={handleWeightSubmit} className="flex items-end gap-2 flex-wrap">
            <div className="w-28">
              <label className="block text-xs text-slate-500 mb-1">
                Weight (kg)
              </label>
              <input
                type="number"
                step="0.1"
                value={weightInput}
                onChange={(e) => setWeightInput(e.target.value)}
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm font-mono tabular-nums"
              />
            </div>
            <div className="flex-1 min-w-40">
              <label className="block text-xs text-slate-500 mb-1">
                Optional Note
              </label>
              <input
                type="text"
                value={weightNote}
                onChange={(e) => setWeightNote(e.target.value)}
                placeholder="Morning fasted, felt rested"
                className="w-full rounded-lg border border-slate-200 px-3 py-2 text-sm"
              />
            </div>
            <button
              type="submit"
              className="px-4 py-2 text-xs font-medium text-white bg-slate-900 hover:bg-slate-800 rounded-lg whitespace-nowrap"
            >
              Log Weight
            </button>
          </form>
        </div>
      </div>

      {/* Weight Trend & Nutrition Log */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="border border-slate-200 bg-white rounded-xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-slate-900">
              Steady Weight Trend
            </h2>
            <span className="text-xs font-mono tabular-nums text-slate-500">
              Target line: {wellness.targetWeightKg.toFixed(1)} kg
            </span>
          </div>

          <div className="bg-slate-50 rounded-lg p-3 border border-slate-100">
            <svg viewBox="0 0 320 120" className="w-full h-36 overflow-visible">
              <line
                x1="15"
                y1={targetY}
                x2="305"
                y2={targetY}
                stroke="#0F766E"
                strokeWidth="1"
                strokeDasharray="4 4"
              />
              {history.length > 1 && (
                <polyline
                  fill="none"
                  stroke="#0F172A"
                  strokeWidth="2"
                  points={chartPoints}
                />
              )}
              {history.map((entry, idx) => {
                const x =
                  history.length === 1
                    ? 160
                    : 20 + (idx / (history.length - 1)) * 280;
                const y = 100 - ((entry.weightKg - minW) / rangeW) * 80;
                return (
                  <g key={entry.id}>
                    <circle cx={x} cy={y} r="3.5" fill="#0F172A" />
                    <text
                      x={x}
                      y={y - 8}
                      textAnchor="middle"
                      className="fill-slate-600 text-[9px] font-mono"
                    >
                      {entry.weightKg.toFixed(1)}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>

          <div className="divide-y divide-slate-100 text-xs">
            {wellness.weightHistory
              .slice()
              .reverse()
              .slice(0, 4)
              .map((entry) => (
                <div
                  key={entry.id}
                  className="py-2 flex items-center justify-between gap-2"
                >
                  <span className="font-mono tabular-nums text-slate-500">
                    {entry.date}
                  </span>
                  <span className="text-slate-600 truncate flex-1 px-2">
                    {entry.note || 'Logged check-in'}
                  </span>
                  <span className="font-mono tabular-nums font-medium text-slate-900">
                    {entry.weightKg.toFixed(1)} kg
                  </span>
                </div>
              ))}
          </div>
        </div>

        {/* Nutrition Log */}
        <div className="border border-slate-200 bg-white rounded-xl p-5 space-y-4">
          <div className="flex items-center gap-2">
            <Utensils className="w-4 h-4 text-slate-700" />
            <h2 className="text-sm font-semibold text-slate-900">
              Today&apos;s Nutrition Choices
            </h2>
          </div>

          <form onSubmit={handleMealSubmit} className="space-y-3">
            <div className="flex gap-2">
              <input
                type="text"
                value={mealDesc}
                onChange={(e) => setMealDesc(e.target.value)}
                placeholder="e.g., Grilled salmon, quinoa, steamed greens"
                className="flex-1 rounded-lg border border-slate-200 px-3 py-2 text-sm"
              />
              <select
                value={mealQuality}
                onChange={(e) =>
                  setMealQuality(e.target.value as MealEntry['quality'])
                }
                aria-label="Meal balance category"
                className="rounded-lg border border-slate-200 px-2.5 py-2 text-xs text-slate-700 bg-white"
              >
                <option value="balanced">Balanced</option>
                <option value="light">Light</option>
                <option value="indulgent">Indulgent</option>
              </select>
            </div>
            <button
              type="submit"
              className="px-4 py-2 text-xs font-medium text-white bg-slate-900 hover:bg-slate-800 rounded-lg"
            >
              Log Meal
            </button>
          </form>

          {wellness.meals.length === 0 ? (
            <p className="text-xs text-slate-500 py-4">
              No meals logged today yet. Honest tracking helps Vitalorin spot patterns without guilt.
            </p>
          ) : (
            <div className="divide-y divide-slate-100 text-sm">
              {wellness.meals.map((meal) => (
                <div
                  key={meal.id}
                  className="py-2.5 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <div className="text-slate-900 font-medium truncate">
                      {meal.description}
                    </div>
                    <div className="text-xs text-slate-500 font-mono tabular-nums">
                      {meal.time}
                    </div>
                  </div>
                  <span
                    className={`text-xs font-medium shrink-0 ${
                      meal.quality === 'balanced'
                        ? 'text-emerald-700'
                        : meal.quality === 'light'
                        ? 'text-slate-600'
                        : 'text-amber-700'
                    }`}
                  >
                    {meal.quality === 'balanced'
                      ? 'Balanced Fuel'
                      : meal.quality === 'light'
                      ? 'Light Portion'
                      : 'Indulgent Choice'}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
