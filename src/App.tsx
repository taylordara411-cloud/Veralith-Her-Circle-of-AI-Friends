import {useEffect, useState} from 'react';
import {CalendarCheck, HeartPulse, MessageCircle, ShieldCheck, Sparkles} from 'lucide-react';
import {
  ChatMessage,
  MealEntry,
  PersonaId,
  ScheduleTask,
  SuggestedChecklist,
  WellnessState,
  WellnessUpdate,
  WinEntry,
  WorkspaceView,
} from './types';
import {PERSONA_LIST} from './personas';
import {Avatar} from './components/Avatar';
import {ChatView} from './components/ChatView';
import {ScheduleView} from './components/ScheduleView';
import {WellnessView} from './components/WellnessView';
import {WinsGroundingView} from './components/WinsGroundingView';
import {QuickGoalModal} from './components/QuickGoalModal';

const STORAGE_KEY = 'veralith_workspace_v1';

const INITIAL_MESSAGES: ChatMessage[] = [
  {
    id: 'welcome-1',
    role: 'assistant',
    timestamp: 'Now',
    turns: [
      {
        speaker: 'veralith',
        message:
          "I'm Veralith, and I'm in your corner. If today feels heavy, we slow down and breathe first—no judgment. Once you're steady, I will give you the unvarnished truth so you stop hiding behind excuses and actually build the life you keep talking about.\n\nWhenever we need specialized backup, my circle is right here: Lumenisra for calm emotional grounding, Temporaex for hour-by-hour time-blocked schedules, and Vitalorin for steady, sustainable weight and nutrition habits. What's weighing on your mind—or what dream are we turning into a schedule today?",
      },
    ],
  },
];

const INITIAL_TASKS: ScheduleTask[] = [
  {
    id: 'task-1',
    goalTitle: 'Daily Foundation',
    stepNumber: 1,
    title: 'Drink 500 ml water and step outside for 10 minutes of daylight',
    timeBlock: '08:00 – 08:20',
    deadline: 'Today 08:20',
    completed: true,
    createdAt: new Date().toISOString(),
  },
  {
    id: 'task-2',
    goalTitle: 'Deep Focus Sprint',
    stepNumber: 2,
    title: 'Complete 45 minutes of uninterrupted work on your top priority',
    timeBlock: '14:00 – 14:45',
    deadline: 'Today 14:45',
    completed: false,
    createdAt: new Date().toISOString(),
  },
  {
    id: 'task-3',
    goalTitle: 'Evening Reset',
    stepNumber: 3,
    title: 'Prepare balanced dinner and close screens 30 minutes before sleep',
    timeBlock: '21:00 – 22:00',
    deadline: 'Today 22:00',
    completed: false,
    createdAt: new Date().toISOString(),
  },
];

const INITIAL_WELLNESS: WellnessState = {
  currentWeightKg: 72.4,
  targetWeightKg: 66.0,
  waterMl: 1000,
  waterTargetMl: 2400,
  dailyCalorieTarget: 1850,
  movementTarget: '30 min brisk walk',
  movementCompleted: false,
  weightHistory: [
    {id: 'w-1', date: 'Nov 14', weightKg: 73.2, note: 'Baseline'},
    {id: 'w-2', date: 'Nov 21', weightKg: 72.8, note: 'Consistent hydration'},
    {id: 'w-3', date: 'Nov 28', weightKg: 72.4, note: 'Steady morning log'},
  ],
  meals: [
    {
      id: 'm-1',
      time: '08:30',
      description: 'Two eggs, sourdough toast, spinach & berries',
      quality: 'balanced',
    },
  ],
};

const INITIAL_WINS: WinEntry[] = [
  {
    id: 'win-1',
    title: 'Showed up on a hard day instead of quitting completely',
    strengthUsed: 'Resilience',
    date: 'Nov 26',
  },
  {
    id: 'win-2',
    title: 'Completed a full week of morning hydration before coffee',
    strengthUsed: 'Self-Discipline',
    date: 'Nov 24',
  },
];

interface PersistedState {
  messages: ChatMessage[];
  tasks: ScheduleTask[];
  wellness: WellnessState;
  wins: WinEntry[];
  activePersona: PersonaId;
}

function loadState(): PersistedState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<PersistedState>;
      return {
        messages:
          Array.isArray(parsed.messages) && parsed.messages.length > 0
            ? parsed.messages
            : INITIAL_MESSAGES,
        tasks: Array.isArray(parsed.tasks) ? parsed.tasks : INITIAL_TASKS,
        wellness: parsed.wellness || INITIAL_WELLNESS,
        wins: Array.isArray(parsed.wins) ? parsed.wins : INITIAL_WINS,
        activePersona: parsed.activePersona || 'veralith',
      };
    }
  } catch {
    // ignore storage errors
  }
  return {
    messages: INITIAL_MESSAGES,
    tasks: INITIAL_TASKS,
    wellness: INITIAL_WELLNESS,
    wins: INITIAL_WINS,
    activePersona: 'veralith',
  };
}

function formatShortTime(): string {
  return new Date().toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
  });
}

function formatShortDate(): string {
  return new Date().toLocaleDateString([], {
    month: 'short',
    day: 'numeric',
  });
}

export default function App() {
  const initial = loadState();
  const [view, setView] = useState<WorkspaceView>('chat');
  const [activePersona, setActivePersona] = useState<PersonaId>(
    initial.activePersona
  );
  const [messages, setMessages] = useState<ChatMessage[]>(initial.messages);
  const [tasks, setTasks] = useState<ScheduleTask[]>(initial.tasks);
  const [wellness, setWellness] = useState<WellnessState>(initial.wellness);
  const [wins, setWins] = useState<WinEntry[]>(initial.wins);
  const [isLoading, setIsLoading] = useState(false);
  const [goalModalOpen, setGoalModalOpen] = useState(false);

  useEffect(() => {
    try {
      const payload: PersistedState = {
        messages: messages.slice(-40),
        tasks,
        wellness,
        wins,
        activePersona,
      };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // ignore quota errors
    }
  }, [messages, tasks, wellness, wins, activePersona]);

  const sendMessage = async (text: string, overridePersona?: PersonaId) => {
    const personaToUse = overridePersona || activePersona;
    if (overridePersona) {
      setActivePersona(overridePersona);
    }
    setView('chat');

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      timestamp: formatShortTime(),
      userText: text,
    };

    const nextMessages = [...messages, userMsg];
    setMessages(nextMessages);
    setIsLoading(true);

    const historyPayload = nextMessages.slice(-10).map((m) => ({
      role: m.role,
      text:
        m.role === 'user'
          ? m.userText || ''
          : (m.turns || []).map((t) => `[${t.speaker}]: ${t.message}`).join('\n'),
    }));

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: {'Content-Type': 'application/json'},
        body: JSON.stringify({
          message: text,
          activePersona: personaToUse,
          history: historyPayload,
          userContext: {
            localTime: new Date().toLocaleString(),
            tasks: tasks.map((t) => ({
              goalTitle: t.goalTitle,
              stepNumber: t.stepNumber,
              title: t.title,
              timeBlock: t.timeBlock,
              deadline: t.deadline,
              completed: t.completed,
            })),
            wellness: {
              currentWeightKg: wellness.currentWeightKg,
              targetWeightKg: wellness.targetWeightKg,
              waterMl: wellness.waterMl,
              waterTargetMl: wellness.waterTargetMl,
              dailyCalorieTarget: wellness.dailyCalorieTarget,
              movementTarget: wellness.movementTarget,
              movementCompleted: wellness.movementCompleted,
              recentMeals: wellness.meals.slice(-5).map((m) => m.description),
            },
            wins: wins.slice(0, 6).map((w) => ({
              title: w.title,
              strengthUsed: w.strengthUsed,
              date: w.date,
            })),
          },
        }),
      });

      const data = (await res.json()) as {
        turns?: ChatMessage['turns'];
        suggestedChecklist?: SuggestedChecklist;
        wellnessUpdate?: WellnessUpdate;
        winCaptured?: string;
        crisisDetected?: boolean;
        error?: string;
      };

      if (!res.ok || data.error) {
        throw new Error(data.error || `Request failed (${res.status})`);
      }

      if (data.winCaptured) {
        const capturedTitle = data.winCaptured;
        setWins((prev) => [
          {
            id: `win-${Date.now()}`,
            title: capturedTitle,
            strengthUsed: 'Self-Belief',
            date: formatShortDate(),
          },
          ...prev,
        ]);
      }

      const assistantMsg: ChatMessage = {
        id: `ai-${Date.now()}`,
        role: 'assistant',
        timestamp: formatShortTime(),
        turns: data.turns || [],
        suggestedChecklist: data.suggestedChecklist,
        wellnessUpdate: data.wellnessUpdate,
        winCaptured: data.winCaptured,
        crisisDetected: Boolean(data.crisisDetected),
      };

      setMessages((prev) => [...prev, assistantMsg]);
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Unable to reach Veralith right now.';
      setMessages((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          role: 'assistant',
          timestamp: formatShortTime(),
          error: message,
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleApplyChecklist = (
    messageId: string,
    checklist: SuggestedChecklist
  ) => {
    const newTasks: ScheduleTask[] = checklist.steps.map((s) => ({
      id: `task-${Date.now()}-${s.stepNumber}`,
      goalTitle: checklist.goalTitle,
      stepNumber: s.stepNumber,
      title: s.title,
      timeBlock: s.timeBlock,
      deadline: s.deadline,
      completed: false,
      createdAt: new Date().toISOString(),
    }));
    setTasks((prev) => [...prev, ...newTasks]);
    setMessages((prev) =>
      prev.map((m) =>
        m.id === messageId ? {...m, checklistApplied: true} : m
      )
    );
  };

  const handleApplyWellness = (messageId: string, update: WellnessUpdate) => {
    setWellness((prev) => {
      const nextWeight =
        typeof update.weightLoggedKg === 'number'
          ? update.weightLoggedKg
          : prev.currentWeightKg;
      const nextHistory =
        typeof update.weightLoggedKg === 'number'
          ? [
              ...prev.weightHistory,
              {
                id: `w-${Date.now()}`,
                date: formatShortDate(),
                weightKg: update.weightLoggedKg,
                note: 'Logged via chat',
              },
            ]
          : prev.weightHistory;
      const nextMeals = update.mealNote
        ? [
            {
              id: `m-${Date.now()}`,
              time: formatShortTime(),
              description: update.mealNote,
              quality: 'balanced' as const,
            },
            ...prev.meals,
          ]
        : prev.meals;

      return {
        ...prev,
        waterMl: Math.max(0, prev.waterMl + (update.waterAddedMl || 0)),
        currentWeightKg: nextWeight,
        dailyCalorieTarget:
          update.dailyCalorieTarget || prev.dailyCalorieTarget,
        movementTarget: update.movementTarget || prev.movementTarget,
        weightHistory: nextHistory,
        meals: nextMeals,
      };
    });

    setMessages((prev) =>
      prev.map((m) => (m.id === messageId ? {...m, wellnessApplied: true} : m))
    );
  };

  const handleToggleTask = (id: string) => {
    setTasks((prev) =>
      prev.map((t) => (t.id === id ? {...t, completed: !t.completed} : t))
    );
  };

  const handleAddTask = (
    task: Omit<ScheduleTask, 'id' | 'completed' | 'createdAt'>
  ) => {
    setTasks((prev) => [
      ...prev,
      {
        ...task,
        id: `task-${Date.now()}`,
        completed: false,
        createdAt: new Date().toISOString(),
      },
    ]);
  };

  const handleDeleteTask = (id: string) => {
    setTasks((prev) => prev.filter((t) => t.id !== id));
  };

  const handleAddWater = (deltaMl: number) => {
    setWellness((prev) => ({
      ...prev,
      waterMl: Math.max(0, prev.waterMl + deltaMl),
    }));
  };

  const handleLogWeight = (weightKg: number, note?: string) => {
    setWellness((prev) => ({
      ...prev,
      currentWeightKg: weightKg,
      weightHistory: [
        ...prev.weightHistory,
        {
          id: `w-${Date.now()}`,
          date: formatShortDate(),
          weightKg,
          note,
        },
      ],
    }));
  };

  const handleUpdateTargets = (
    targetWeightKg: number,
    waterTargetMl: number,
    dailyCalorieTarget: number,
    movementTarget: string
  ) => {
    setWellness((prev) => ({
      ...prev,
      targetWeightKg,
      waterTargetMl,
      dailyCalorieTarget,
      movementTarget,
    }));
  };

  const handleAddMeal = (
    description: string,
    quality: MealEntry['quality']
  ) => {
    setWellness((prev) => ({
      ...prev,
      meals: [
        {
          id: `m-${Date.now()}`,
          time: formatShortTime(),
          description,
          quality,
        },
        ...prev.meals,
      ],
    }));
  };

  const handleToggleMovement = () => {
    setWellness((prev) => ({
      ...prev,
      movementCompleted: !prev.movementCompleted,
    }));
  };

  const handleAddWin = (title: string, strengthUsed: string) => {
    setWins((prev) => [
      {
        id: `win-${Date.now()}`,
        title,
        strengthUsed,
        date: formatShortDate(),
      },
      ...prev,
    ]);
  };

  const openTasksCount = tasks.filter((t) => !t.completed).length;

  const navItems: Array<{id: WorkspaceView; label: string}> = [
    {id: 'chat', label: 'Companion Chat'},
    {id: 'schedule', label: 'Time-Blocked Plan'},
    {id: 'wellness', label: 'Weight & Wellness'},
    {id: 'wins', label: 'Wins & Grounding'},
  ];

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-900">
      {/* Top Bar Contract: 3 zones separated by gap-8 */}
      <header className="h-16 bg-white border-b border-slate-200 px-6 flex items-center justify-between gap-8 shrink-0">
        {/* Zone 1: Single-line brand wordmark */}
        <button
          type="button"
          onClick={() => setView('chat')}
          className="text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0"
        >
          Veralith
        </button>

        {/* Zone 2: 4 concise single-line nav links */}
        <nav
          aria-label="Workspace sections"
          className="hidden md:flex items-center gap-7 text-sm font-medium"
        >
          {navItems.map((item) => {
            const active = view === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setView(item.id)}
                className={`py-1 transition-colors whitespace-nowrap shrink-0 border-b-2 ${
                  active
                    ? 'border-slate-900 text-slate-900'
                    : 'border-transparent text-slate-500 hover:text-slate-900'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: 1 primary action */}
        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={() => setGoalModalOpen(true)}
            className="px-4 py-2 text-xs font-medium text-white bg-slate-900 hover:bg-slate-800 rounded-lg transition-colors whitespace-nowrap shrink-0"
          >
            Plan a Goal
          </button>
        </div>
      </header>

      {/* Mobile Compact Navigation Row */}
      <div className="md:hidden bg-white border-b border-slate-200 px-4 py-2 flex items-center gap-2 overflow-x-auto">
        {navItems.map((item) => {
          const active = view === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => setView(item.id)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md whitespace-nowrap shrink-0 ${
                active
                  ? 'bg-slate-900 text-white'
                  : 'text-slate-600 hover:bg-slate-100'
              }`}
            >
              {item.label}
            </button>
          );
        })}
      </div>

      {/* Main Workspace Canvas */}
      <div className="flex-1 flex min-h-0 overflow-hidden">
        {/* Left Companion Sidebar */}
        <aside className="hidden lg:flex flex-col w-72 border-r border-slate-200 bg-white shrink-0 justify-between overflow-y-auto">
          <div className="p-5 space-y-6">
            {/* Your Circle */}
            <div>
              <h2 className="text-xs font-semibold text-slate-500 mb-3">
                Your Circle of Companions
              </h2>
              <div className="space-y-1.5">
                {PERSONA_LIST.map((p) => {
                  const selected = view === 'chat' && activePersona === p.id;
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => {
                        setActivePersona(p.id);
                        setView('chat');
                      }}
                      className={`w-full text-left p-2.5 rounded-lg flex items-center gap-3 transition-colors ${
                        selected
                          ? 'bg-slate-100 text-slate-900'
                          : 'hover:bg-slate-50 text-slate-700'
                      }`}
                    >
                      <Avatar personaId={p.id} size="sm" />
                      <div className="min-w-0">
                        <div className="text-sm font-semibold text-slate-900 truncate">
                          {p.name}
                        </div>
                        <div className="text-xs text-slate-500 truncate">
                          {p.role}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Today's Accountability Snapshot */}
            <div className="border-t border-slate-200 pt-5 space-y-3">
              <h2 className="text-xs font-semibold text-slate-500">
                Today&apos;s Accountability
              </h2>
              <div className="space-y-2.5 text-xs">
                <button
                  type="button"
                  onClick={() => setView('schedule')}
                  className="w-full flex items-center justify-between text-slate-700 hover:text-slate-900"
                >
                  <span className="inline-flex items-center gap-2">
                    <CalendarCheck className="w-3.5 h-3.5 text-slate-400" />
                    Open Time Blocks
                  </span>
                  <span className="font-mono tabular-nums font-medium text-slate-900">
                    {openTasksCount}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setView('wellness')}
                  className="w-full flex items-center justify-between text-slate-700 hover:text-slate-900"
                >
                  <span className="inline-flex items-center gap-2">
                    <HeartPulse className="w-3.5 h-3.5 text-slate-400" />
                    Hydration
                  </span>
                  <span className="font-mono tabular-nums font-medium text-slate-900">
                    {wellness.waterMl} / {wellness.waterTargetMl} ml
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setView('wins')}
                  className="w-full flex items-center justify-between text-slate-700 hover:text-slate-900"
                >
                  <span className="inline-flex items-center gap-2">
                    <Sparkles className="w-3.5 h-3.5 text-slate-400" />
                    Recorded Wins
                  </span>
                  <span className="font-mono tabular-nums font-medium text-slate-900">
                    {wins.length}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() =>
                    sendMessage(
                      'Check in on my current time-blocked checklist and daily wellness numbers. Hold me accountable gently where I am slipping.',
                      'veralith'
                    )
                  }
                  className="w-full mt-2 inline-flex items-center justify-center gap-2 px-3 py-2 text-xs font-medium text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors"
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                  Run Honesty Check-In
                </button>
              </div>
            </div>
          </div>

          {/* Safety Boundary Footer */}
          <div className="p-5 border-t border-slate-200 bg-slate-50/70">
            <div className="flex items-start gap-2 text-[11px] text-slate-500 leading-relaxed">
              <ShieldCheck className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
              <p>
                Veralith and her circle are AI companions, not licensed therapists or medical doctors. In severe crisis or medical emergencies, contact a real human professional or dial <span className="font-mono font-medium text-slate-700">988</span> / <span className="font-mono font-medium text-slate-700">911</span>.
              </p>
            </div>
          </div>
        </aside>

        {/* Main Viewport */}
        <main className="flex-1 min-w-0 overflow-y-auto h-[calc(100vh-4rem)]">
          {view === 'chat' && (
            <ChatView
              messages={messages}
              activePersona={activePersona}
              onSelectPersona={setActivePersona}
              onSendMessage={sendMessage}
              isLoading={isLoading}
              onApplyChecklist={handleApplyChecklist}
              onApplyWellness={handleApplyWellness}
              onOpenView={(v) => setView(v)}
            />
          )}

          {view === 'schedule' && (
            <ScheduleView
              tasks={tasks}
              onToggleTask={handleToggleTask}
              onAddTask={handleAddTask}
              onDeleteTask={handleDeleteTask}
              onAskAccountability={() =>
                sendMessage(
                  'Review my current time-blocked plan. Call out anything I have left undone and help me tighten the schedule for the rest of today.',
                  'temporaex'
                )
              }
            />
          )}

          {view === 'wellness' && (
            <WellnessView
              wellness={wellness}
              onAddWater={handleAddWater}
              onLogWeight={handleLogWeight}
              onUpdateTargets={handleUpdateTargets}
              onAddMeal={handleAddMeal}
              onToggleMovement={handleToggleMovement}
              onAskVitalorin={() =>
                sendMessage(
                  'Look at my current weight, ideal target, water intake, and logged meals today. Give me straight-talking, sustainable adjustments without extreme dieting.',
                  'vitalorin'
                )
              }
            />
          )}

          {view === 'wins' && (
            <WinsGroundingView
              wins={wins}
              onAddWin={handleAddWin}
              onAskLumenisra={() =>
                sendMessage(
                  'Help me ground myself right now and remind me of my real strengths using my past wins.',
                  'lumenisra'
                )
              }
            />
          )}
        </main>
      </div>

      <QuickGoalModal
        open={goalModalOpen}
        onClose={() => setGoalModalOpen(false)}
        onSubmitToCompanion={(prompt) => sendMessage(prompt, 'veralith')}
      />
    </div>
  );
}
