import React, { useState, useEffect, useRef } from 'react';
import {
  Clock,
  CheckCircle2,
  XCircle,
  ArrowRight,
  RotateCcw,
  Trophy,
  FlaskConical,
  Leaf,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { Colors } from '../../../constants/theme';
import { useTheme } from '../../../hooks/useTheme';
import { AppHeader } from '../../../components/AppHeader';
import { StorageService } from '../../../services/storage';
import { ValidationUtils } from '../../../utils/validation';

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctAnswer: string;
  explanation: string;
}

export interface QuizConfig {
  routeId: string;
  headerTitle: string;
  savedTitle: string;
  subject: string;
  durationLabel: string;
  initialSeconds: number;
  accentColor: string;
  accentBg: string;
  resultsTitle: string;
  retryLabel: string;
  submitLabel: string;
  icon: 'trophy' | 'flask' | 'leaf';
  questions: QuizQuestion[];
}

export const MATH_QUIZ: QuizConfig = {
  routeId: '1',
  headerTitle: 'Mathematics Quiz',
  savedTitle: 'Mathematics Mastery Quiz',
  subject: 'Mathematics',
  durationLabel: '15 mins',
  initialSeconds: 300,
  accentColor: '#4361ee',
  accentBg: 'rgba(67, 97, 238, 0.12)',
  resultsTitle: 'Quiz Completed!',
  retryLabel: 'Try Again',
  submitLabel: 'Submit Quiz',
  icon: 'trophy',
  questions: [
    {
      id: '1',
      question: 'What is the value of π (pi) rounded to two decimal places?',
      options: ['3.14', '3.16', '3.12', '3.18'],
      correctAnswer: '3.14',
      explanation:
        "π is an irrational constant representing the ratio of a circle's circumference to its diameter, approximately 3.14159...",
    },
    {
      id: '2',
      question: 'Solve for x: 2x + 5 = 15',
      options: ['5', '10', '7.5', '2.5'],
      correctAnswer: '5',
      explanation: 'Subtract 5 from both sides: 2x = 10, then divide by 2: x = 5.',
    },
    {
      id: '3',
      question: 'What is the area of a rectangle with length 8 cm and width 5 cm?',
      options: ['13 cm²', '40 cm²', '26 cm²', '30 cm²'],
      correctAnswer: '40 cm²',
      explanation: 'Area of a rectangle = length × width = 8 × 5 = 40 cm².',
    },
    {
      id: '4',
      question: 'Calculate 7² + 3³',
      options: ['76', '85', '49', '58'],
      correctAnswer: '76',
      explanation: '7² = 49 and 3³ = 27. 49 + 27 = 76.',
    },
    {
      id: '5',
      question: 'What is the square root of 144?',
      options: ['12', '14', '16', '18'],
      correctAnswer: '12',
      explanation: '12 × 12 = 144, so √144 = 12.',
    },
  ],
};

export const CHEMISTRY_QUIZ: QuizConfig = {
  routeId: '3',
  headerTitle: 'Chemistry Assessment',
  savedTitle: 'Chemistry Stoichiometry & Formula Quiz',
  subject: 'Chemistry',
  durationLabel: '20 mins',
  initialSeconds: 600,
  accentColor: '#f72585',
  accentBg: 'rgba(247, 37, 133, 0.12)',
  resultsTitle: 'Chemistry Test Completed!',
  retryLabel: 'Retry Test',
  submitLabel: 'Submit Test',
  icon: 'flask',
  questions: [
    {
      id: '1',
      question: 'What does the atomic number of an element strictly represent?',
      options: [
        'Number of protons in the nucleus',
        'Number of neutrons in the nucleus',
        'Total number of nucleons',
        'Valence electrons only',
      ],
      correctAnswer: 'Number of protons in the nucleus',
      explanation:
        'The atomic number (Z) defines the identity of an element by the count of protons in its nucleus.',
    },
    {
      id: '2',
      question: 'When balancing a chemical reaction, which component are you permitted to modify?',
      options: [
        'Coefficients in front of formulas',
        'Subscripts within formulas',
        'Superscripts denoting charge',
        'Elemental symbols',
      ],
      correctAnswer: 'Coefficients in front of formulas',
      explanation:
        'Altering subscripts changes the chemical identity of the compound, which violates the Law of Conservation of Mass.',
    },
    {
      id: '3',
      question:
        'What is the molarity of a solution containing 0.5 moles of NaCl dissolved in 2.0 L of solution?',
      options: ['0.25 M', '1.00 M', '2.50 M', '4.00 M'],
      correctAnswer: '0.25 M',
      explanation:
        'Molarity = moles of solute / volume in liters = 0.5 mol / 2.0 L = 0.25 M.',
    },
    {
      id: '4',
      question:
        'Which group in the Periodic Table contains the noble gases with complete valence octets?',
      options: ['Group 18', 'Group 17', 'Group 2', 'Group 1'],
      correctAnswer: 'Group 18',
      explanation:
        'Group 18 elements (He, Ne, Ar, Kr, Xe, Rn) possess full valence shells making them chemically inert.',
    },
    {
      id: '5',
      question: 'Identify the reaction type: 2H₂ + O₂ → 2H₂O',
      options: [
        'Synthesis (Combination)',
        'Single Displacement',
        'Decomposition',
        'Acid-Base Neutralization',
      ],
      correctAnswer: 'Synthesis (Combination)',
      explanation:
        'Two simpler reactants combine directly to form a single chemical product (water).',
    },
  ],
};

export const BIOLOGY_QUIZ: QuizConfig = {
  routeId: '4',
  headerTitle: 'Biology Assessment',
  savedTitle: 'Cell Biology & Mitosis Test',
  subject: 'Biology',
  durationLabel: '25 mins',
  initialSeconds: 480,
  accentColor: '#ffb703',
  accentBg: 'rgba(255, 183, 3, 0.15)',
  resultsTitle: 'Biology Test Completed!',
  retryLabel: 'Retry Test',
  submitLabel: 'Submit Test',
  icon: 'leaf',
  questions: [
    {
      id: '1',
      question:
        'Which intracellular organelle is primarily responsible for protein translation and synthesis?',
      options: ['Ribosome', 'Mitochondria', 'Nucleolus', 'Golgi Apparatus'],
      correctAnswer: 'Ribosome',
      explanation:
        'Ribosomes translate messenger RNA (mRNA) into polypeptide amino acid chains during protein synthesis.',
    },
    {
      id: '2',
      question:
        'What is the primary function of chlorophyll pigments located within plant chloroplasts?',
      options: ['Light absorption', 'Water absorption', 'Nutrient transport', 'CO₂ fixation'],
      correctAnswer: 'Light absorption',
      explanation:
        'Chlorophyll absorbs blue and red wavelengths of solar light to excite electrons for the light-dependent reactions of photosynthesis.',
    },
    {
      id: '3',
      question:
        'Which biological transport process describes the net passive movement of solvent water across a semipermeable membrane?',
      options: ['Osmosis', 'Facilitated Diffusion', 'Active Transport', 'Endocytosis'],
      correctAnswer: 'Osmosis',
      explanation:
        'Osmosis is the net diffusion of water molecules from regions of lower solute concentration to higher solute concentration.',
    },
    {
      id: '4',
      question:
        'What is the correct hierarchical order of biological taxonomic classification from broadest to most specific?',
      options: [
        'Domain > Kingdom > Phylum > Class > Order',
        'Kingdom > Class > Phylum > Order > Family',
        'Phylum > Kingdom > Order > Class > Genus',
        'Order > Family > Genus > Species > Domain',
      ],
      correctAnswer: 'Domain > Kingdom > Phylum > Class > Order',
      explanation:
        'The standard Linnaean hierarchy: Domain, Kingdom, Phylum, Class, Order, Family, Genus, Species.',
    },
    {
      id: '5',
      question:
        'During which phase of eukaryotic mitosis are sister chromatids pulled apart toward opposite spindle poles?',
      options: ['Anaphase', 'Metaphase', 'Prophase', 'Telophase'],
      correctAnswer: 'Anaphase',
      explanation:
        'During anaphase, cohesin proteins are cleaved, allowing spindle fibers to shorten and separate sister chromatids to opposite poles.',
    },
  ],
};

export const QuizView: React.FC<{ config: QuizConfig }> = ({ config }) => {
  const navigate = useNavigate();
  const { colors } = useTheme();

  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<number, string>>({});
  const [score, setScore] = useState(0);
  const [timeRemaining, setTimeRemaining] = useState(config.initialSeconds);
  const [showResults, setShowResults] = useState(false);

  const answersRef = useRef(selectedAnswers);
  useEffect(() => {
    answersRef.current = selectedAnswers;
  }, [selectedAnswers]);

  const finishQuiz = async () => {
    const result = ValidationUtils.calculateQuizScore(answersRef.current, config.questions);
    setScore(result.score);
    setShowResults(true);
    try {
      await StorageService.saveActivity({
        routeId: config.routeId,
        title: config.savedTitle,
        subject: config.subject,
        duration: config.durationLabel,
        date: 'Today',
        score: `${result.score}/${config.questions.length}`,
      });
    } catch (e) {
      console.warn('Failed saving quiz score:', e);
    }
  };

  useEffect(() => {
    if (showResults) return;
    const timer = window.setInterval(() => {
      setTimeRemaining((prev) => {
        if (prev <= 1) {
          window.clearInterval(timer);
          void finishQuiz();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [showResults]);

  const restartQuiz = () => {
    setCurrentIndex(0);
    setSelectedAnswers({});
    setScore(0);
    setTimeRemaining(config.initialSeconds);
    setShowResults(false);
  };

  const handleNext = () => {
    if (currentIndex < config.questions.length - 1) {
      setCurrentIndex((prev) => prev + 1);
    } else {
      void finishQuiz();
    }
  };

  const currentQ = config.questions[currentIndex];
  const userSelected = selectedAnswers[currentIndex];
  const progressPct = ((currentIndex + 1) / config.questions.length) * 100;

  const renderBadgeIcon = () => {
    if (config.icon === 'flask') return <FlaskConical size={44} color={config.accentColor} />;
    if (config.icon === 'leaf') return <Leaf size={44} color={config.accentColor} />;
    return <Trophy size={44} color={config.accentColor} />;
  };

  return (
    <div className="min-h-screen flex flex-col" style={{ backgroundColor: colors.background }}>
      <AppHeader
        title={config.headerTitle}
        subtitle={
          showResults
            ? 'Results & Review'
            : `Question ${currentIndex + 1} of ${config.questions.length}`
        }
      />

      {!showResults && (
        <div
          className="flex items-center px-5 py-3 border-b gap-4"
          style={{ backgroundColor: colors.cardBackground, borderBottomColor: colors.border }}
        >
          <div className="flex items-center gap-1.5 shrink-0">
            <Clock size={16} color={config.accentColor} />
            <span
              className="text-[15px] font-extrabold tabular-nums"
              style={{ color: config.accentColor }}
            >
              {ValidationUtils.formatSeconds(timeRemaining)}
            </span>
          </div>
          <div
            className="flex-1 h-1.5 rounded-[3px] overflow-hidden"
            style={{ backgroundColor: colors.surface }}
          >
            <div
              className="h-full rounded-[3px] transition-all duration-300"
              style={{ width: `${progressPct}%`, backgroundColor: config.accentColor }}
            />
          </div>
        </div>
      )}

      <main className="flex-1 px-5 pt-4 pb-10">
        <div className="max-w-[680px] w-full mx-auto">
          {showResults ? (
            <div
              className="rounded-[20px] p-6 border"
              style={{
                backgroundColor: colors.cardBackground,
                borderColor: colors.border,
                boxShadow: '0 2px 6px rgba(0, 0, 0, 0.04)',
              }}
            >
              <div className="flex flex-col items-center mb-7">
                <div
                  className="w-[84px] h-[84px] rounded-[28px] flex items-center justify-center mb-4"
                  style={{ backgroundColor: config.accentBg }}
                >
                  {renderBadgeIcon()}
                </div>
                <h2 className="text-[26px] font-extrabold mb-1.5 m-0" style={{ color: colors.text }}>
                  {config.resultsTitle}
                </h2>
                <p className="text-[14px] m-0" style={{ color: colors.secondaryText }}>
                  You scored {score} out of {config.questions.length} (
                  {Math.round((score / config.questions.length) * 100)}%)
                </p>
              </div>

              <div className="flex flex-col gap-3 mb-6">
                <h3 className="text-[17px] font-bold mb-1 m-0" style={{ color: colors.text }}>
                  Answers &amp; Explanations
                </h3>
                {config.questions.map((q, idx) => {
                  const wasCorrect = selectedAnswers[idx] === q.correctAnswer;
                  return (
                    <div
                      key={q.id}
                      className="p-4 rounded-[14px] border flex flex-col gap-1.5"
                      style={{
                        backgroundColor: colors.surface,
                        borderColor: wasCorrect ? Colors.light.success : colors.danger,
                      }}
                    >
                      <div className="flex items-center gap-2">
                        <span className="text-[12px] font-bold" style={{ color: colors.secondaryText }}>
                          #{idx + 1}
                        </span>
                        <span className="flex-1 text-[14px] font-semibold" style={{ color: colors.text }}>
                          {q.question}
                        </span>
                        {wasCorrect ? (
                          <CheckCircle2 size={20} color={Colors.light.success} className="shrink-0" />
                        ) : (
                          <XCircle size={20} color={colors.danger} className="shrink-0" />
                        )}
                      </div>

                      <div className="text-[13px]" style={{ color: colors.secondaryText }}>
                        Your answer:{' '}
                        <strong style={{ color: wasCorrect ? Colors.light.success : colors.danger }}>
                          {selectedAnswers[idx] || 'Not answered'}
                        </strong>
                      </div>
                      {!wasCorrect && (
                        <div className="text-[13px]" style={{ color: colors.secondaryText }}>
                          Correct answer:{' '}
                          <strong style={{ color: Colors.light.success }}>{q.correctAnswer}</strong>
                        </div>
                      )}
                      <div className="text-[12px] leading-[18px] mt-1" style={{ color: colors.secondaryText }}>
                        💡 {q.explanation}
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="flex flex-col gap-3">
                <button
                  type="button"
                  onClick={restartQuiz}
                  className="h-[52px] rounded-[14px] flex items-center justify-center gap-2 text-white text-[15px] font-bold border-0 cursor-pointer transition-opacity hover:opacity-90"
                  style={{ backgroundColor: config.accentColor }}
                >
                  <RotateCcw size={18} />
                  {config.retryLabel}
                </button>
                <button
                  type="button"
                  onClick={() => navigate('/inside/Home', { replace: true })}
                  className="h-[50px] rounded-[14px] border flex items-center justify-center text-[15px] font-semibold bg-transparent cursor-pointer"
                  style={{ borderColor: colors.border, color: colors.text }}
                >
                  Return to Dashboard
                </button>
              </div>
            </div>
          ) : (
            <div
              className="rounded-[20px] p-6 border"
              style={{
                backgroundColor: colors.cardBackground,
                borderColor: colors.border,
                boxShadow: '0 2px 6px rgba(0, 0, 0, 0.04)',
              }}
            >
              <div className="mb-6">
                <div
                  className="text-[11px] font-extrabold tracking-[0.8px] mb-2"
                  style={{ color: config.accentColor }}
                >
                  QUESTION {currentIndex + 1}
                </div>
                <h2 className="text-[20px] font-bold leading-7 m-0" style={{ color: colors.text }}>
                  {currentQ.question}
                </h2>
              </div>

              <div className="flex flex-col gap-3 mb-6">
                {currentQ.options.map((option, idx) => {
                  const isSelected = userSelected === option;
                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() =>
                        setSelectedAnswers((prev) => ({ ...prev, [currentIndex]: option }))
                      }
                      className="w-full text-left flex items-center p-4 rounded-[14px] border-[1.5px] gap-3.5 cursor-pointer transition-colors"
                      style={{
                        backgroundColor: isSelected ? config.accentBg : colors.surface,
                        borderColor: isSelected ? config.accentColor : colors.border,
                      }}
                    >
                      <span
                        className="w-8 h-8 rounded-full border-[1.5px] flex items-center justify-center text-[13px] font-bold shrink-0"
                        style={{
                          backgroundColor: isSelected ? config.accentColor : 'transparent',
                          borderColor: isSelected ? config.accentColor : colors.border,
                          color: isSelected ? '#ffffff' : colors.secondaryText,
                        }}
                      >
                        {String.fromCharCode(65 + idx)}
                      </span>
                      <span
                        className="text-[15px] flex-1"
                        style={{
                          color: isSelected ? config.accentColor : colors.text,
                          fontWeight: isSelected ? 700 : 500,
                        }}
                      >
                        {option}
                      </span>
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={handleNext}
                disabled={!userSelected}
                className="w-full h-[52px] rounded-[14px] flex items-center justify-center gap-2 text-white text-[16px] font-bold border-0 cursor-pointer transition-opacity disabled:opacity-60 disabled:cursor-not-allowed"
                style={{
                  backgroundColor: userSelected ? config.accentColor : colors.border,
                }}
              >
                {currentIndex === config.questions.length - 1 ? config.submitLabel : 'Next Question'}
                <ArrowRight size={18} />
              </button>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};
