import {useEffect, useRef, useState} from 'react';
import {
  AlertTriangle,
  ArrowUp,
  CalendarPlus,
  Check,
  Droplets,
  Sparkles,
  Users,
} from 'lucide-react';
import {
  ChatMessage,
  PersonaId,
  SuggestedChecklist,
  WellnessUpdate,
} from '../types';
import {PERSONAS, PERSONA_LIST} from '../personas';
import {Avatar} from './Avatar';

interface ChatViewProps {
  messages: ChatMessage[];
  activePersona: PersonaId;
  onSelectPersona: (id: PersonaId) => void;
  onSendMessage: (text: string, overridePersona?: PersonaId) => Promise<void>;
  isLoading: boolean;
  onApplyChecklist: (messageId: string, checklist: SuggestedChecklist) => void;
  onApplyWellness: (messageId: string, update: WellnessUpdate) => void;
  onOpenView: (view: 'schedule' | 'wellness' | 'wins') => void;
}

export function ChatView({
  messages,
  activePersona,
  onSelectPersona,
  onSendMessage,
  isLoading,
  onApplyChecklist,
  onApplyWellness,
  onOpenView,
}: ChatViewProps) {
  const [draft, setDraft] = useState('');
  const bottomRef = useRef<HTMLDivElement>(null);
  const currentPersona = PERSONAS[activePersona];

  useEffect(() => {
    bottomRef.current?.scrollIntoView({behavior: 'smooth'});
  }, [messages.length, isLoading]);

  const handleSubmit = async (e?: React.FormEvent) => {
    e?.preventDefault();
    const trimmed = draft.trim();
    if (!trimmed || isLoading) return;
    setDraft('');
    await onSendMessage(trimmed);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  return (
    <div className="flex flex-col h-full">
      {/* Active Companion Focus Bar */}
      <div className="border-b border-slate-200 bg-white px-6 py-4 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3.5 min-w-0">
          <Avatar personaId={activePersona} size="lg" />
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="text-base font-semibold text-slate-900">
                {currentPersona.name}
              </h1>
              <span aria-hidden="true" className="text-slate-300">
                ·
              </span>
              <span className="text-xs font-medium text-slate-600">
                {currentPersona.role}
              </span>
              <span aria-hidden="true" className="text-slate-300">
                ·
              </span>
              <span className="text-xs text-slate-500">
                {currentPersona.tagline}
              </span>
            </div>
            <p className="text-sm text-slate-600 mt-0.5 line-clamp-1">
              {currentPersona.specialty}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() =>
              onSendMessage(
                'Introduce me to your circle of friends—Lumenisra, Temporaex, and Vitalorin—and let each of them speak directly about how they support me.',
                'veralith'
              )
            }
            disabled={isLoading}
            className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0 disabled:opacity-50"
          >
            <Users className="w-3.5 h-3.5" />
            Meet the Circle
          </button>
        </div>
      </div>

      {/* Conversation Stream */}
      <div className="flex-1 overflow-y-auto px-6 py-6">
        <div className="max-w-3xl mx-auto space-y-6">
          {/* Circle Quick Switcher inside empty/fresh area */}
          {messages.length <= 1 && (
            <div className="border border-slate-200 bg-white rounded-xl p-5">
              <div className="flex items-center justify-between gap-4 mb-3">
                <h2 className="text-sm font-semibold text-slate-900">
                  Your Circle of AI Friends
                </h2>
                <span className="text-xs text-slate-500">
                  Select a companion or ask Veralith to hand off anytime
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {PERSONA_LIST.map((p) => {
                  const isSelected = p.id === activePersona;
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => onSelectPersona(p.id)}
                      className={`text-left p-3.5 rounded-lg border transition-colors flex items-start gap-3 ${
                        isSelected
                          ? 'border-teal-700 bg-slate-50'
                          : 'border-slate-200 hover:border-slate-300 bg-white'
                      }`}
                    >
                      <Avatar personaId={p.id} size="md" />
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span className="text-sm font-semibold text-slate-900">
                            {p.name}
                          </span>
                          <span className="text-slate-300" aria-hidden="true">
                            ·
                          </span>
                          <span className="text-xs text-slate-500 truncate">
                            {p.role}
                          </span>
                        </div>
                        <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                          {p.specialty}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {messages.map((msg) => {
            if (msg.role === 'user') {
              return (
                <div key={msg.id} className="flex justify-end">
                  <div className="max-w-xl bg-slate-900 text-white rounded-xl px-4 py-3 text-sm leading-relaxed">
                    <p className="whitespace-pre-wrap">{msg.userText}</p>
                    <div className="text-[11px] text-slate-400 mt-1.5 text-right font-mono tabular-nums">
                      {msg.timestamp}
                    </div>
                  </div>
                </div>
              );
            }

            return (
              <div key={msg.id} className="space-y-4">
                {msg.crisisDetected && (
                  <div
                    role="alert"
                    className="border border-red-300 bg-red-50 rounded-xl p-4 flex items-start gap-3"
                  >
                    <AlertTriangle className="w-5 h-5 text-red-700 shrink-0 mt-0.5" />
                    <div className="text-sm text-red-950 space-y-1">
                      <p className="font-semibold">
                        Please reach out to a real human professional right now
                      </p>
                      <p className="text-red-900 leading-relaxed">
                        Veralith and her circle are AI companions, not licensed therapists or medical doctors. If you are in immediate crisis or having a medical emergency, call <span className="font-mono font-semibold">911</span> (or your local emergency number), or call/text <span className="font-mono font-semibold">988</span> for the Suicide &amp; Crisis Lifeline (US &amp; Canada), or reach out to a trusted person near you.
                      </p>
                    </div>
                  </div>
                )}

                {msg.error ? (
                  <div className="border border-red-200 bg-red-50 rounded-xl px-4 py-3 text-sm text-red-800">
                    {msg.error}
                  </div>
                ) : (
                  msg.turns?.map((turn, idx) => {
                    const speakerInfo = PERSONAS[turn.speaker] || PERSONAS.veralith;
                    return (
                      <div
                        key={`${msg.id}-turn-${idx}`}
                        className="flex items-start gap-3.5"
                      >
                        <Avatar personaId={speakerInfo.id} size="md" />
                        <div className="flex-1 min-w-0 border border-slate-200 bg-white rounded-xl px-4 py-3.5">
                          <div className="flex items-center gap-2 mb-1.5">
                            <span className="text-sm font-semibold text-slate-900">
                              {speakerInfo.name}
                            </span>
                            <span className="text-slate-300" aria-hidden="true">
                              ·
                            </span>
                            <span className="text-xs text-slate-500">
                              {speakerInfo.role}
                            </span>
                            <span className="text-slate-300 ml-auto" aria-hidden="true">
                              ·
                            </span>
                            <span className="text-xs font-mono tabular-nums text-slate-400">
                              {msg.timestamp}
                            </span>
                          </div>
                          <div className="text-sm text-slate-800 leading-relaxed whitespace-pre-wrap">
                            {turn.message}
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}

                {/* Inline Time-Blocked Checklist Suggestion */}
                {msg.suggestedChecklist && (
                  <div className="ml-13 border border-slate-200 bg-white rounded-xl p-4 space-y-3">
                    <div className="flex items-center justify-between gap-4 flex-wrap">
                      <div>
                        <span className="text-xs font-medium text-teal-800">
                          Time-Blocked Action Plan
                        </span>
                        <h3 className="text-sm font-semibold text-slate-900">
                          {msg.suggestedChecklist.goalTitle}
                        </h3>
                      </div>
                      {msg.checklistApplied ? (
                        <button
                          type="button"
                          onClick={() => onOpenView('schedule')}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-lg whitespace-nowrap shrink-0"
                        >
                          <Check className="w-3.5 h-3.5" />
                          Added to Plan · View
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() =>
                            onApplyChecklist(msg.id, msg.suggestedChecklist!)
                          }
                          className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-medium text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors whitespace-nowrap shrink-0"
                        >
                          <CalendarPlus className="w-3.5 h-3.5" />
                          Add to Time-Blocked Plan
                        </button>
                      )}
                    </div>

                    <div className="divide-y divide-slate-100 border-t border-slate-100">
                      {msg.suggestedChecklist.steps.map((step) => (
                        <div
                          key={step.stepNumber}
                          className="py-2.5 flex items-baseline justify-between gap-4 text-sm"
                        >
                          <div className="flex items-baseline gap-2.5 min-w-0">
                            <span className="font-mono tabular-nums text-xs text-slate-400 shrink-0">
                              {String(step.stepNumber).padStart(2, '0')}.
                            </span>
                            <span className="text-slate-800 font-medium">
                              {step.title}
                            </span>
                          </div>
                          <div className="text-xs font-mono tabular-nums text-slate-500 shrink-0 text-right">
                            <span>{step.timeBlock}</span>
                            <span className="mx-1.5 text-slate-300">·</span>
                            <span>Due {step.deadline}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Inline Wellness Extraction */}
                {msg.wellnessUpdate &&
                  (msg.wellnessUpdate.waterAddedMl ||
                    msg.wellnessUpdate.weightLoggedKg ||
                    msg.wellnessUpdate.mealNote ||
                    msg.wellnessUpdate.dailyCalorieTarget ||
                    msg.wellnessUpdate.movementTarget) && (
                    <div className="ml-13 border border-slate-200 bg-white rounded-xl p-4 flex items-center justify-between gap-4 flex-wrap">
                      <div className="flex items-center gap-3 text-xs text-slate-700 flex-wrap">
                        <Droplets className="w-4 h-4 text-teal-700 shrink-0" />
                        <span className="font-semibold text-slate-900">
                          Wellness Update Ready:
                        </span>
                        {msg.wellnessUpdate.waterAddedMl ? (
                          <span className="font-mono tabular-nums">
                            +{msg.wellnessUpdate.waterAddedMl} ml water
                          </span>
                        ) : null}
                        {msg.wellnessUpdate.weightLoggedKg ? (
                          <span className="font-mono tabular-nums">
                            Weight {msg.wellnessUpdate.weightLoggedKg} kg
                          </span>
                        ) : null}
                        {msg.wellnessUpdate.mealNote ? (
                          <span>Meal: {msg.wellnessUpdate.mealNote}</span>
                        ) : null}
                        {msg.wellnessUpdate.dailyCalorieTarget ? (
                          <span className="font-mono tabular-nums">
                            Target {msg.wellnessUpdate.dailyCalorieTarget} kcal
                          </span>
                        ) : null}
                        {msg.wellnessUpdate.movementTarget ? (
                          <span>Move: {msg.wellnessUpdate.movementTarget}</span>
                        ) : null}
                      </div>

                      {msg.wellnessApplied ? (
                        <button
                          type="button"
                          onClick={() => onOpenView('wellness')}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-emerald-800 bg-emerald-50 border border-emerald-200 rounded-lg whitespace-nowrap shrink-0"
                        >
                          <Check className="w-3.5 h-3.5" />
                          Logged · View
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() =>
                            onApplyWellness(msg.id, msg.wellnessUpdate!)
                          }
                          className="px-3.5 py-1.5 text-xs font-medium text-white bg-teal-800 hover:bg-teal-900 rounded-lg transition-colors whitespace-nowrap shrink-0"
                        >
                          Log to Wellness
                        </button>
                      )}
                    </div>
                  )}

                {/* Win Captured Note */}
                {msg.winCaptured && (
                  <div className="ml-13 flex items-center justify-between gap-3 px-4 py-2.5 border border-slate-200 bg-slate-50 rounded-xl text-xs text-slate-700">
                    <div className="flex items-center gap-2 min-w-0">
                      <Sparkles className="w-3.5 h-3.5 text-teal-700 shrink-0" />
                      <span className="truncate">
                        Win saved to your vault: <strong className="font-medium text-slate-900">{msg.winCaptured}</strong>
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => onOpenView('wins')}
                      className="text-teal-800 font-medium hover:underline whitespace-nowrap shrink-0"
                    >
                      Open Vault
                    </button>
                  </div>
                )}
              </div>
            );
          })}

          {isLoading && (
            <div className="flex items-start gap-3.5">
              <Avatar personaId={activePersona} size="md" />
              <div className="border border-slate-200 bg-white rounded-xl px-4 py-3.5 text-sm text-slate-500">
                {currentPersona.name} is thinking…
              </div>
            </div>
          )}

          <div ref={bottomRef} />
        </div>
      </div>

      {/* Starter Prompts & Composer */}
      <div className="border-t border-slate-200 bg-white px-6 py-4">
        <div className="max-w-3xl mx-auto space-y-3">
          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            {currentPersona.starterPrompts.map((prompt) => (
              <button
                key={prompt}
                type="button"
                disabled={isLoading}
                onClick={() => onSendMessage(prompt)}
                className="px-3 py-1.5 text-xs text-slate-600 bg-slate-100 hover:bg-slate-200 hover:text-slate-900 rounded-lg transition-colors whitespace-nowrap shrink-0 disabled:opacity-50"
              >
                {prompt}
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit} className="flex items-end gap-3">
            <textarea
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              onKeyDown={handleKeyDown}
              rows={2}
              placeholder={`Talk to ${currentPersona.name}—share how you feel, a dream, a schedule, or today's numbers…`}
              className="flex-1 resize-none rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:bg-white focus:border-slate-400"
            />
            <button
              type="submit"
              disabled={!draft.trim() || isLoading}
              aria-label="Send message"
              className="h-11 px-5 inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 text-white text-sm font-medium hover:bg-slate-800 disabled:opacity-40 transition-colors whitespace-nowrap shrink-0"
            >
              <span>Send</span>
              <ArrowUp className="w-4 h-4" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
