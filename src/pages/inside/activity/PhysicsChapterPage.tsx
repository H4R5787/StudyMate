import React, { useState } from 'react';
import {
  CheckCircle2,
  Circle,
  ChevronDown,
  ChevronUp,
  Calculator,
  Sparkles,
  ArrowRight,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Colors } from '../../../constants/theme';
import { useTheme } from '../../../hooks/useTheme';
import { AppHeader } from '../../../components/AppHeader';
import { StorageService } from '../../../services/storage';

const CHAPTER_DATA = {
  title: 'Chapter 2: Classical Mechanics',
  course: 'Physics • Dynamics & Conservation Laws',
  sections: [
    {
      id: '2.1',
      title: "Newton's Laws of Motion",
      content: [
        'First Law (Inertia): An object remains in its state of rest or uniform motion in a straight line unless acted upon by a net external resultant force.',
        'Second Law (Momentum & Force): The rate of change of momentum is directly proportional to the applied force: F = ma.',
        'Third Law (Action & Reaction): To every action force, there is an equal and opposite reaction force occurring simultaneously on different bodies.',
      ],
      equations: [
        { formula: 'F_net = m · a', desc: 'Net force equals mass times acceleration' },
        { formula: 'p = m · v', desc: 'Linear momentum equals mass times velocity' },
      ],
    },
    {
      id: '2.2',
      title: 'Work, Kinetic Energy & Work-Energy Theorem',
      content: [
        'Work is defined as force multiplied by displacement in the direction of the force: W = F · d · cos(θ).',
        'Kinetic Energy (KE) represents the energy possessed by an object due to its motion: KE = ½mv².',
        'Work-Energy Theorem: The net work done by all forces equals the change in kinetic energy: W_net = ΔKE.',
      ],
      equations: [
        { formula: 'W = F · d · cos(θ)', desc: 'Work done by constant force' },
        { formula: 'KE = ½ · m · v²', desc: 'Translational kinetic energy' },
        { formula: 'PE = m · g · h', desc: 'Gravitational potential energy near Earth' },
      ],
    },
    {
      id: '2.3',
      title: 'Conservation Laws & Collisions',
      content: [
        'Conservation of Mechanical Energy: In an isolated system with conservative forces, E_total = KE + PE remains constant.',
        'Conservation of Linear Momentum: In any closed collision where no net external force acts, total initial momentum equals total final momentum.',
        'Elastic vs Inelastic: Kinetic energy is conserved in perfectly elastic collisions, whereas energy is converted into heat or sound in inelastic collisions.',
      ],
      equations: [
        { formula: 'E_initial = E_final', desc: 'Total mechanical energy conservation' },
        { formula: "m₁v₁ + m₂v₂ = m₁v₁' + m₂v₂'", desc: '1D collision momentum conservation' },
      ],
    },
  ],
};

export default function PhysicsChapterPage() {
  const navigate = useNavigate();
  const { colors } = useTheme();
  const [completedSections, setCompletedSections] = useState<Set<string>>(new Set(['2.1']));
  const [expandedSection, setExpandedSection] = useState<string>('2.1');
  const totalSections = CHAPTER_DATA.sections.length;
  const progressPct = (completedSections.size / totalSections) * 100;

  const toggleComplete = (id: string) => {
    setCompletedSections((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
        if (next.size === totalSections) {
          StorageService.saveActivity({
            routeId: '2',
            title: 'Physics Mechanics: Chapter 2',
            subject: 'Physics',
            duration: '35 mins',
            date: 'Today',
            score: '100%',
          }).catch((e) => console.warn('Failed saving activity:', e));
        }
      }
      return next;
    });
  };

  return (
    <div className="min-h-screen flex flex-col" style={{ backgroundColor: colors.background }}>
      <AppHeader title={CHAPTER_DATA.title} subtitle={CHAPTER_DATA.course} />

      <div
        className="px-5 py-3.5 border-b"
        style={{ backgroundColor: colors.cardBackground, borderBottomColor: colors.border }}
      >
        <div className="max-w-[720px] w-full mx-auto">
          <div className="flex justify-between items-center mb-2">
            <span className="text-[13px] font-bold" style={{ color: colors.text }}>
              Chapter Progress
            </span>
            <span className="text-[13px] font-bold" style={{ color: colors.primary }}>
              {completedSections.size} of {totalSections} completed
            </span>
          </div>
          <div
            className="h-1.5 rounded-[3px] overflow-hidden"
            style={{ backgroundColor: colors.surface }}
          >
            <div
              className="h-full rounded-[3px] transition-all duration-300"
              style={{ width: `${progressPct}%`, backgroundColor: colors.primary }}
            />
          </div>
        </div>
      </div>

      <main className="flex-1 px-5 pt-4 pb-10">
        <div className="max-w-[720px] w-full mx-auto flex flex-col gap-4">
          {CHAPTER_DATA.sections.map((section) => {
            const isExpanded = expandedSection === section.id;
            const isCompleted = completedSections.has(section.id);
            return (
              <div
                key={section.id}
                className="rounded-[18px] border-[1.5px] overflow-hidden"
                style={{
                  backgroundColor: colors.cardBackground,
                  borderColor: isCompleted ? Colors.light.success : colors.border,
                  boxShadow: '0 2px 6px rgba(0, 0, 0, 0.04)',
                }}
              >
                <button
                  type="button"
                  onClick={() => setExpandedSection((prev) => (prev === section.id ? '' : section.id))}
                  className="w-full flex items-center justify-between p-[18px] bg-transparent border-0 cursor-pointer text-left"
                >
                  <div className="flex items-center flex-1 mr-2.5">
                    <span className="mr-2.5 shrink-0">
                      {isCompleted ? (
                        <CheckCircle2 size={22} color={Colors.light.success} />
                      ) : (
                        <Circle size={22} color={colors.secondaryText} />
                      )}
                    </span>
                    <span className="text-[16px] font-bold" style={{ color: colors.text }}>
                      {section.id}. {section.title}
                    </span>
                  </div>
                  {isExpanded ? (
                    <ChevronUp size={20} color={colors.secondaryText} />
                  ) : (
                    <ChevronDown size={20} color={colors.secondaryText} />
                  )}
                </button>

                {isExpanded && (
                  <div className="px-[18px] pb-[18px]">
                    <div className="flex flex-col gap-2.5 mb-4">
                      {section.content.map((p, idx) => (
                        <div key={idx} className="flex items-start">
                          <span
                            className="text-[18px] mr-2 leading-[22px]"
                            style={{ color: colors.primary }}
                          >
                            •
                          </span>
                          <span className="flex-1 text-[14px] leading-[22px]" style={{ color: colors.text }}>
                            {p}
                          </span>
                        </div>
                      ))}
                    </div>

                    <div
                      className="rounded-[14px] border p-3.5 mb-4 flex flex-col gap-2.5"
                      style={{ backgroundColor: colors.surface, borderColor: colors.border }}
                    >
                      <div className="flex items-center gap-1.5">
                        <Calculator size={16} color={colors.primary} />
                        <span
                          className="text-[13px] font-bold uppercase tracking-[0.5px]"
                          style={{ color: colors.primary }}
                        >
                          Key Formulas
                        </span>
                      </div>
                      {section.equations.map((eq, idx) => (
                        <div
                          key={idx}
                          className="pl-2.5"
                          style={{ borderLeft: '3px solid #4361ee' }}
                        >
                          <div
                            className="text-[15px] font-bold font-mono mb-0.5"
                            style={{ color: colors.text }}
                          >
                            {eq.formula}
                          </div>
                          <div className="text-[12px]" style={{ color: colors.secondaryText }}>
                            {eq.desc}
                          </div>
                        </div>
                      ))}
                    </div>

                    <button
                      type="button"
                      onClick={() => toggleComplete(section.id)}
                      className="w-full h-12 rounded-[12px] border flex items-center justify-center gap-2 text-[14px] font-bold cursor-pointer transition-opacity hover:opacity-90"
                      style={{
                        backgroundColor: isCompleted
                          ? 'rgba(16, 185, 129, 0.12)'
                          : colors.primary,
                        borderColor: isCompleted ? Colors.light.success : colors.primary,
                        color: isCompleted ? Colors.light.success : '#ffffff',
                      }}
                    >
                      <CheckCircle2 size={18} />
                      {isCompleted ? 'Marked as Understood ✓' : 'Mark Section as Understood'}
                    </button>
                  </div>
                )}
              </div>
            );
          })}

          <button
            type="button"
            onClick={() => navigate('/inside/ai-pages')}
            className="w-full text-left flex items-center p-4 rounded-[18px] border gap-3.5 mt-2 cursor-pointer transition-opacity hover:opacity-85"
            style={{ backgroundColor: colors.cardBackground, borderColor: colors.border }}
          >
            <div
              className="w-11 h-11 rounded-[14px] flex items-center justify-center shrink-0"
              style={{ backgroundColor: colors.primaryLight, color: colors.primary }}
            >
              <Sparkles size={22} />
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-[15px] font-bold mb-0.5" style={{ color: colors.text }}>
                Need Concept Clarification?
              </div>
              <div className="text-[12px] leading-4" style={{ color: colors.secondaryText }}>
                Ask StudyMate AI to explain any physics equation in plain language.
              </div>
            </div>
            <ArrowRight size={18} color={colors.primary} className="shrink-0" />
          </button>
        </div>
      </main>
    </div>
  );
}
