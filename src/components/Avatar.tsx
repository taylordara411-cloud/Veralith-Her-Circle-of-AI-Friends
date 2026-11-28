import {useState} from 'react';
import {PersonaId} from '../types';
import {PERSONAS} from '../personas';

interface AvatarProps {
  personaId: PersonaId;
  size?: 'sm' | 'md' | 'lg';
}

const SIZE_CLASSES: Record<'sm' | 'md' | 'lg', string> = {
  sm: 'w-8 h-8 text-xs',
  md: 'w-10 h-10 text-sm',
  lg: 'w-12 h-12 text-base',
};

const FALLBACK_BG: Record<PersonaId, string> = {
  veralith: 'bg-slate-800 text-white',
  lumenisra: 'bg-sky-900 text-white',
  temporaex: 'bg-zinc-800 text-white',
  vitalorin: 'bg-emerald-900 text-white',
};

export function Avatar({personaId, size = 'md'}: AvatarProps) {
  const persona = PERSONAS[personaId];
  const [failed, setFailed] = useState(false);

  if (failed || !persona.avatarUrl) {
    return (
      <div
        className={`${SIZE_CLASSES[size]} ${FALLBACK_BG[personaId]} rounded-full flex items-center justify-center font-semibold shrink-0 select-none`}
        aria-label={persona.name}
      >
        {persona.name.slice(0, 2).toUpperCase()}
      </div>
    );
  }

  return (
    <img
      src={persona.avatarUrl}
      alt={`${persona.name} — ${persona.role}`}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={`${SIZE_CLASSES[size]} rounded-full object-cover border border-slate-200 shrink-0 bg-slate-100`}
    />
  );
}
