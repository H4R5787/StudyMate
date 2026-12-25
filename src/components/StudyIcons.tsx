import React from 'react';
import {
  Atom,
  BookOpen,
  BookText,
  Calculator,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  Code2,
  Dna,
  FlaskConical,
  Globe2,
  Landmark,
} from 'lucide-react';
import { SubjectKey } from '@/services/studyData';

export function getSubjectIcon(subject: string) {
  switch (subject) {
    case 'Mathematics':
      return Calculator;
    case 'Physics':
      return Atom;
    case 'Chemistry':
      return FlaskConical;
    case 'Biology':
      return Dna;
    case 'Computer Science':
      return Code2;
    case 'History':
      return Landmark;
    case 'English':
      return BookText;
    case 'Geography':
      return Globe2;
    default:
      return BookOpen;
  }
}

export function getSubjectColorClass(subject: string): string {
  switch (subject) {
    case 'Mathematics':
      return 'text-blue-700 bg-blue-500/10 dark:text-blue-400';
    case 'Physics':
      return 'text-teal-700 bg-teal-500/10 dark:text-teal-400';
    case 'Chemistry':
      return 'text-amber-700 bg-amber-500/10 dark:text-amber-400';
    case 'Biology':
      return 'text-emerald-700 bg-emerald-500/10 dark:text-emerald-400';
    case 'Computer Science':
      return 'text-indigo-700 bg-indigo-500/10 dark:text-indigo-400';
    case 'History':
      return 'text-orange-700 bg-orange-500/10 dark:text-orange-400';
    case 'English':
      return 'text-rose-700 bg-rose-500/10 dark:text-rose-400';
    case 'Geography':
      return 'text-cyan-700 bg-cyan-500/10 dark:text-cyan-400';
    default:
      return 'text-accent bg-accent-soft';
  }
}

export function getActivityKindMeta(kind: 'quiz' | 'chapter' | 'focus' | 'session') {
  switch (kind) {
    case 'quiz':
      return {
        icon: ClipboardCheck,
        label: 'Quiz',
        colorClass: 'text-blue-700 bg-blue-500/10 dark:text-blue-400',
      };
    case 'chapter':
      return {
        icon: BookOpen,
        label: 'Lesson',
        colorClass: 'text-teal-700 bg-teal-500/10 dark:text-teal-400',
      };
    case 'focus':
      return {
        icon: Clock,
        label: 'Study Timer',
        colorClass: 'text-emerald-700 bg-emerald-500/10 dark:text-emerald-400',
      };
    default:
      return {
        icon: CheckCircle2,
        label: 'Session',
        colorClass: 'text-amber-700 bg-amber-500/10 dark:text-amber-400',
      };
  }
}

export const SubjectIconBadge: React.FC<{ subject: SubjectKey | string; size?: 'sm' | 'md' }> = ({
  subject,
  size = 'md',
}) => {
  const Icon = getSubjectIcon(subject);
  const color = getSubjectColorClass(subject);
  const box = size === 'sm' ? 'h-7 w-7 rounded-md' : 'h-9 w-9 rounded-lg';
  const iconSize = size === 'sm' ? 'h-3.5 w-3.5' : 'h-4.5 w-4.5';
  return (
    <span className={`inline-flex shrink-0 items-center justify-center ${box} ${color}`}>
      <Icon className={iconSize} strokeWidth={2} />
    </span>
  );
};
