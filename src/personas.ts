import {PersonaId, PersonaInfo} from './types';

export const PERSONAS: Record<PersonaId, PersonaInfo> = {
  veralith: {
    id: 'veralith',
    name: 'Veralith',
    role: 'Best Friend & Anchor',
    tagline: 'Compassionate radical honesty',
    specialty:
      'Holds space when you are overwhelmed, reminds you of your real strength, then calls out excuses so you move forward.',
    avatarUrl: '/src/assets/images/avatar_veralith_1795902088592.jpg',
    accentClass: 'text-teal-800',
    starterPrompts: [
      'I am overwhelmed and falling behind on everything today.',
      'Introduce me to your circle of friends and how each one helps me.',
      'I want to build a big project this month—help me lock in a schedule.',
      'Be brutally honest: I keep skipping my evening habits.',
    ],
  },
  lumenisra: {
    id: 'lumenisra',
    name: 'Lumenisra',
    role: 'Emotional-Resilience Guide',
    tagline: 'Calm grounding & self-esteem',
    specialty:
      'Walks you gently through emotional breakdowns, acute anxiety, and evidence-based self-esteem exercises.',
    avatarUrl: '/src/assets/images/avatar_lumenisra_1795902089209.jpg',
    accentClass: 'text-sky-800',
    starterPrompts: [
      'Walk me through a 2-minute grounding exercise right now.',
      'I feel like I am not good enough to reach my goal.',
      'Help me untangle what is making me anxious tonight.',
    ],
  },
  temporaex: {
    id: 'temporaex',
    name: 'Temporaex',
    role: 'Productivity Planner',
    tagline: 'Hour-by-hour execution',
    specialty:
      'Converts big ambitions into numbered time-blocked checklists, realistic deadlines, and clean daily milestones.',
    avatarUrl: '/src/assets/images/avatar_temporaex_1795902089975.jpg',
    accentClass: 'text-slate-900',
    starterPrompts: [
      'Time-block the rest of my day around my top priority.',
      'Break down a 30-day portfolio launch into weekly deadlines.',
      'Audit my current checklist and tell me where I am slipping.',
    ],
  },
  vitalorin: {
    id: 'vitalorin',
    name: 'Vitalorin',
    role: 'Weight & Wellness Strategist',
    tagline: 'Sustainable numbers & habits',
    specialty:
      'Builds steady meal, hydration, and movement plans with realistic daily targets—zero crash-dieting.',
    avatarUrl: '/src/assets/images/avatar_vitalorin_1795902090152.jpg',
    accentClass: 'text-emerald-800',
    starterPrompts: [
      'Set realistic daily water, movement, and meal targets for me.',
      'I drank 500ml water and had eggs with greens for lunch.',
      'How do I stay consistent toward my ideal weight without burnout?',
    ],
  },
};

export const PERSONA_LIST: PersonaInfo[] = [
  PERSONAS.veralith,
  PERSONAS.lumenisra,
  PERSONAS.temporaex,
  PERSONAS.vitalorin,
];
