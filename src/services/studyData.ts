import heroStudyAtelier from '@/assets/images/hero_study_atelier_1798189742332.jpg';
import mathArtwork from '@/assets/images/subject_mathematics_1798189739064.jpg';
import physicsArtwork from '@/assets/images/subject_physics_1798189741912.jpg';
import chemistryArtwork from '@/assets/images/subject_chemistry_1798189744516.jpg';
import biologyArtwork from '@/assets/images/subject_biology_1798189742323.jpg';
import csArtwork from '@/assets/images/subject_computer_science_1798191082517.jpg';
import historyArtwork from '@/assets/images/subject_history_1798191083943.jpg';
import englishArtwork from '@/assets/images/subject_english_1798191084905.jpg';
import geographyArtwork from '@/assets/images/subject_geography_1798191083892.jpg';

export const HERO_IMAGE = heroStudyAtelier;

export type SubjectKey =
  | 'Mathematics'
  | 'Physics'
  | 'Chemistry'
  | 'Biology'
  | 'Computer Science'
  | 'History'
  | 'English'
  | 'Geography';

export interface SyllabusTopic {
  id: string;
  title: string;
  summary: string;
  estimatedMinutes: number;
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctAnswer: number;
  explanation: string;
  topic: string;
}

export interface FormulaItem {
  name: string;
  formula: string;
  note: string;
}

export interface SubjectDefinition {
  key: SubjectKey;
  title: string;
  shortTitle: string;
  subtitle: string;
  accentHex: string;
  accentDarkHex: string;
  softBgClass: string;
  textAccentClass: string;
  image: string;
  progressPath: string;
  activityPath: string;
  activityRouteId: string;
  activityLabel: string;
  activityType: 'Quiz' | 'Lesson';
  baseMinutes: number;
  weeklyGoalHours: number;
  syllabus: SyllabusTopic[];
  formulas: FormulaItem[];
}

export const SUBJECTS: Record<SubjectKey, SubjectDefinition> = {
  Mathematics: {
    key: 'Mathematics',
    title: 'Mathematics',
    shortTitle: 'Math',
    subtitle: 'Calculus, algebra, matrices, and probability',
    accentHex: '#1D4ED8',
    accentDarkHex: '#60A5FA',
    softBgClass: 'bg-blue-500/10',
    textAccentClass: 'text-blue-700 dark:text-blue-400',
    image: mathArtwork,
    progressPath: '/inside/progress/Mathematics',
    activityPath: '/inside/activity/1',
    activityRouteId: '1',
    activityLabel: 'Math Practice Quiz',
    activityType: 'Quiz',
    baseMinutes: 340,
    weeklyGoalHours: 6,
    syllabus: [
      { id: 'math-1', title: 'Limits & Continuity', summary: 'One-sided limits and asymptotic behavior.', estimatedMinutes: 40 },
      { id: 'math-2', title: 'Differentiation Rules', summary: 'Power, product, quotient, and chain rule.', estimatedMinutes: 55 },
      { id: 'math-3', title: 'Integration Techniques', summary: 'Substitution, parts, and definite integrals.', estimatedMinutes: 60 },
      { id: 'math-4', title: 'Matrices & Determinants', summary: 'Row reduction, inverse, and determinants.', estimatedMinutes: 45 },
      { id: 'math-5', title: 'Eigenvalues & Vectors', summary: 'Characteristic equation and intuition.', estimatedMinutes: 50 },
      { id: 'math-6', title: 'Probability Basics', summary: 'Mean, variance, and common distributions.', estimatedMinutes: 45 },
    ],
    formulas: [
      { name: 'Power Rule', formula: 'd/dx [xⁿ] = n·xⁿ⁻¹', note: 'For any constant n ≠ 0' },
      { name: 'Product Rule', formula: "(u·v)' = u'v + uv'", note: 'Derivative of a product' },
      { name: 'Quadratic Formula', formula: 'x = (−b ± √(b² − 4ac)) / 2a', note: 'Roots of ax² + bx + c = 0' },
      { name: '2×2 Determinant', formula: 'det [[a,b],[c,d]] = ad − bc', note: 'Invertible if det ≠ 0' },
      { name: 'Integration by Parts', formula: '∫ u dv = uv − ∫ v du', note: 'Reverse of product rule' },
    ],
  },
  Physics: {
    key: 'Physics',
    title: 'Physics',
    shortTitle: 'Physics',
    subtitle: 'Motion, forces, energy, and light waves',
    accentHex: '#0F766E',
    accentDarkHex: '#2DD4BF',
    softBgClass: 'bg-teal-500/10',
    textAccentClass: 'text-teal-700 dark:text-teal-400',
    image: physicsArtwork,
    progressPath: '/inside/progress/Physics',
    activityPath: '/inside/activity/2',
    activityRouteId: '2',
    activityLabel: 'Forces & Motion Lesson',
    activityType: 'Lesson',
    baseMinutes: 295,
    weeklyGoalHours: 5,
    syllabus: [
      { id: 'phys-1', title: 'Motion & Graphs', summary: 'Velocity, acceleration, and projectile paths.', estimatedMinutes: 45 },
      { id: 'phys-2', title: "Newton's Laws", summary: 'Force balance, friction, and tension.', estimatedMinutes: 50 },
      { id: 'phys-3', title: 'Work & Energy', summary: 'Kinetic and gravitational potential energy.', estimatedMinutes: 45 },
      { id: 'phys-4', title: 'Momentum & Collisions', summary: 'Impulse and momentum conservation.', estimatedMinutes: 40 },
      { id: 'phys-5', title: 'Rotation & Torque', summary: 'Spinning motion and angular momentum.', estimatedMinutes: 55 },
      { id: 'phys-6', title: 'Waves & Optics', summary: 'Pendulums, reflection, and refraction.', estimatedMinutes: 45 },
    ],
    formulas: [
      { name: "Newton's Second Law", formula: 'F = m · a', note: 'Force in Newtons (N)' },
      { name: 'Kinetic Energy', formula: 'KE = ½ · m · v²', note: 'Energy of moving objects' },
      { name: 'Potential Energy', formula: 'PE = m · g · h', note: 'g ≈ 9.81 m/s²' },
      { name: 'Linear Momentum', formula: 'p = m · v', note: 'Conserved in collisions' },
      { name: "Snell's Law", formula: 'n₁ sin θ₁ = n₂ sin θ₂', note: 'Light bending across media' },
    ],
  },
  Chemistry: {
    key: 'Chemistry',
    title: 'Chemistry',
    shortTitle: 'Chem',
    subtitle: 'Atoms, reactions, molarity, and acids/bases',
    accentHex: '#B45309',
    accentDarkHex: '#FBBF24',
    softBgClass: 'bg-amber-500/10',
    textAccentClass: 'text-amber-700 dark:text-amber-400',
    image: chemistryArtwork,
    progressPath: '/inside/progress/Chemistry',
    activityPath: '/inside/activity/3',
    activityRouteId: '3',
    activityLabel: 'Chemistry Practice Quiz',
    activityType: 'Quiz',
    baseMinutes: 250,
    weeklyGoalHours: 4.5,
    syllabus: [
      { id: 'chem-1', title: 'Atomic Structure', summary: 'Protons, electrons, and periodic trends.', estimatedMinutes: 35 },
      { id: 'chem-2', title: 'Chemical Bonding', summary: 'Ionic, covalent, and metallic bonds.', estimatedMinutes: 45 },
      { id: 'chem-3', title: 'Balancing Equations', summary: 'Moles, ratios, and limiting reactants.', estimatedMinutes: 50 },
      { id: 'chem-4', title: 'Solutions & Molarity', summary: 'Concentration and dilution problems.', estimatedMinutes: 40 },
      { id: 'chem-5', title: 'Gases & Heat', summary: 'Ideal gas law and heat transfer.', estimatedMinutes: 45 },
      { id: 'chem-6', title: 'Acids & Bases', summary: 'pH scale, neutralizations, and buffers.', estimatedMinutes: 50 },
    ],
    formulas: [
      { name: 'Molarity', formula: 'M = n / V', note: 'Moles per liter of solution' },
      { name: 'Dilution Law', formula: 'M₁V₁ = M₂V₂', note: 'Adding water keeps moles equal' },
      { name: 'Ideal Gas Law', formula: 'PV = nRT', note: 'R = 0.08206 L·atm/(mol·K)' },
      { name: 'pH Scale', formula: 'pH = −log₁₀[H⁺]', note: 'Neutral water is 7.0' },
      { name: 'Heat Transfer', formula: 'q = m · c · ΔT', note: 'Specific heat equation' },
    ],
  },
  Biology: {
    key: 'Biology',
    title: 'Biology',
    shortTitle: 'Bio',
    subtitle: 'Cells, DNA, genetics, and plant systems',
    accentHex: '#15803D',
    accentDarkHex: '#4ADE80',
    softBgClass: 'bg-emerald-500/10',
    textAccentClass: 'text-emerald-700 dark:text-emerald-400',
    image: biologyArtwork,
    progressPath: '/inside/progress/Biology',
    activityPath: '/inside/activity/4',
    activityRouteId: '4',
    activityLabel: 'Biology Quiz & Cards',
    activityType: 'Quiz',
    baseMinutes: 215,
    weeklyGoalHours: 4,
    syllabus: [
      { id: 'bio-1', title: 'Cell Organelles', summary: 'Nucleus, mitochondria, and membranes.', estimatedMinutes: 35 },
      { id: 'bio-2', title: 'Cell Respiration', summary: 'How cells turn glucose into ATP energy.', estimatedMinutes: 50 },
      { id: 'bio-3', title: 'Photosynthesis', summary: 'Light reactions and glucose production.', estimatedMinutes: 45 },
      { id: 'bio-4', title: 'Mitosis Phases', summary: 'Growth and identical cell division.', estimatedMinutes: 40 },
      { id: 'bio-5', title: 'Meiosis & Genetics', summary: 'Inheritance patterns and Punnett squares.', estimatedMinutes: 50 },
      { id: 'bio-6', title: 'DNA & Proteins', summary: 'Transcription and translation basics.', estimatedMinutes: 55 },
    ],
    formulas: [
      { name: 'Photosynthesis', formula: '6CO₂ + 6H₂O → C₆H₁₂O₆ + 6O₂', note: 'Uses sunlight energy' },
      { name: 'Respiration', formula: 'C₆H₁₂O₆ + 6O₂ → 6CO₂ + 6H₂O', note: 'Produces ~30–32 ATP' },
      { name: 'Base Pairing', formula: 'A = T , G = C', note: 'Double-stranded DNA' },
    ],
  },
  'Computer Science': {
    key: 'Computer Science',
    title: 'Computer Science',
    shortTitle: 'CS',
    subtitle: 'Algorithms, data structures, SQL, and web basics',
    accentHex: '#4338CA',
    accentDarkHex: '#818CF8',
    softBgClass: 'bg-indigo-500/10',
    textAccentClass: 'text-indigo-700 dark:text-indigo-400',
    image: csArtwork,
    progressPath: '/inside/progress/Computer-Science',
    activityPath: '/inside/activity/5',
    activityRouteId: '5',
    activityLabel: 'Computer Science Quiz',
    activityType: 'Quiz',
    baseMinutes: 190,
    weeklyGoalHours: 5,
    syllabus: [
      { id: 'cs-1', title: 'Arrays & Strings', summary: 'Indexing, slicing, and two-pointer loops.', estimatedMinutes: 40 },
      { id: 'cs-2', title: 'Stacks, Queues & Hash Maps', summary: 'LIFO, FIFO, and O(1) lookups.', estimatedMinutes: 45 },
      { id: 'cs-3', title: 'Sorting & Searching', summary: 'Binary search, merge sort, and Big-O.', estimatedMinutes: 50 },
      { id: 'cs-4', title: 'Recursion & Trees', summary: 'Base cases and DFS/BFS traversals.', estimatedMinutes: 50 },
      { id: 'cs-5', title: 'Databases & SQL', summary: 'SELECT, JOIN, GROUP BY, and primary keys.', estimatedMinutes: 45 },
      { id: 'cs-6', title: 'Networks & Security', summary: 'HTTP, DNS, HTTPS, and password hashing.', estimatedMinutes: 40 },
    ],
    formulas: [
      { name: 'Binary Search', formula: 'O(log n)', note: 'Requires sorted array' },
      { name: 'Merge Sort', formula: 'O(n log n)', note: 'Divide-and-conquer sort' },
      { name: 'Hash Map Lookup', formula: 'O(1) average', note: 'Key-value dictionary' },
      { name: 'Nested Loop', formula: 'O(n²)', note: 'Pairs comparison time' },
    ],
  },
  History: {
    key: 'History',
    title: 'History',
    shortTitle: 'History',
    subtitle: 'World civilizations, revolutions, and timelines',
    accentHex: '#C2410C',
    accentDarkHex: '#FB923C',
    softBgClass: 'bg-orange-500/10',
    textAccentClass: 'text-orange-700 dark:text-orange-400',
    image: historyArtwork,
    progressPath: '/inside/progress/History',
    activityPath: '/inside/activity/6',
    activityRouteId: '6',
    activityLabel: 'World History Quiz',
    activityType: 'Quiz',
    baseMinutes: 140,
    weeklyGoalHours: 3,
    syllabus: [
      { id: 'hist-1', title: 'Ancient Civilizations', summary: 'Mesopotamia, Egypt, Greece, and Rome.', estimatedMinutes: 40 },
      { id: 'hist-2', title: 'Medieval Trade & Empires', summary: 'Silk Road, feudalism, and cultural exchange.', estimatedMinutes: 35 },
      { id: 'hist-3', title: 'Renaissance & Science', summary: 'Printing press, humanism, and discoveries.', estimatedMinutes: 35 },
      { id: 'hist-4', title: 'Age of Revolutions', summary: 'Industrial, American, and French shifts.', estimatedMinutes: 45 },
      { id: 'hist-5', title: 'World Wars & Diplomacy', summary: 'Causes, treaties, and the United Nations.', estimatedMinutes: 50 },
      { id: 'hist-6', title: 'Modern Global Era', summary: 'Decolonization, space race, and digital age.', estimatedMinutes: 40 },
    ],
    formulas: [
      { name: 'Printing Press', formula: 'c. 1440 CE', note: 'Johannes Gutenberg' },
      { name: 'French Revolution', formula: '1789 – 1799', note: 'End of absolute monarchy' },
      { name: 'World War I', formula: '1914 – 1918', note: 'Treaty of Versailles (1919)' },
      { name: 'World War II', formula: '1939 – 1945', note: 'UN founded in 1945' },
    ],
  },
  English: {
    key: 'English',
    title: 'English',
    shortTitle: 'English',
    subtitle: 'Grammar, reading skills, and essay writing',
    accentHex: '#BE123C',
    accentDarkHex: '#FB7185',
    softBgClass: 'bg-rose-500/10',
    textAccentClass: 'text-rose-700 dark:text-rose-400',
    image: englishArtwork,
    progressPath: '/inside/progress/English',
    activityPath: '/inside/activity/7',
    activityRouteId: '7',
    activityLabel: 'English & Writing Quiz',
    activityType: 'Quiz',
    baseMinutes: 155,
    weeklyGoalHours: 3.5,
    syllabus: [
      { id: 'eng-1', title: 'Parts of Speech & Tenses', summary: 'Active vs. passive voice and agreement.', estimatedMinutes: 30 },
      { id: 'eng-2', title: 'Punctuation Mastery', summary: 'Commas, semicolons, colons, and apostrophes.', estimatedMinutes: 30 },
      { id: 'eng-3', title: 'Reading Comprehension', summary: 'Main ideas, tone, and supporting evidence.', estimatedMinutes: 40 },
      { id: 'eng-4', title: 'Literary Devices', summary: 'Metaphor, simile, irony, and symbolism.', estimatedMinutes: 35 },
      { id: 'eng-5', title: 'Essay Structure', summary: 'Strong thesis, topic sentences, and wrap-up.', estimatedMinutes: 45 },
      { id: 'eng-6', title: 'Vocabulary & Precision', summary: 'Word roots, synonyms, and clear editing.', estimatedMinutes: 30 },
    ],
    formulas: [
      { name: 'PEEL Paragraph', formula: 'Point · Evidence · Explain · Link', note: 'Clear body paragraph structure' },
      { name: 'Active Voice', formula: 'Subject + Verb + Object', note: 'Direct and easy to read' },
      { name: 'Semicolon Rule', formula: 'Independent clause ; Independent clause', note: 'Joins two related sentences' },
    ],
  },
  Geography: {
    key: 'Geography',
    title: 'Geography',
    shortTitle: 'Geo',
    subtitle: 'Earth systems, climate, maps, and countries',
    accentHex: '#0E7490',
    accentDarkHex: '#22D3EE',
    softBgClass: 'bg-cyan-500/10',
    textAccentClass: 'text-cyan-700 dark:text-cyan-400',
    image: geographyArtwork,
    progressPath: '/inside/progress/Geography',
    activityPath: '/inside/activity/8',
    activityRouteId: '8',
    activityLabel: 'Geography Quiz',
    activityType: 'Quiz',
    baseMinutes: 120,
    weeklyGoalHours: 2.5,
    syllabus: [
      { id: 'geo-1', title: 'Maps, Latitude & Longitude', summary: 'Coordinates, scales, and time zones.', estimatedMinutes: 30 },
      { id: 'geo-2', title: 'Plate Tectonics', summary: 'Earthquakes, volcanoes, and mountains.', estimatedMinutes: 40 },
      { id: 'geo-3', title: 'Weather & Climate Zones', summary: 'Monsoons, ocean currents, and biomes.', estimatedMinutes: 40 },
      { id: 'geo-4', title: 'Rivers & Coasts', summary: 'Erosion, deltas, and the water cycle.', estimatedMinutes: 35 },
      { id: 'geo-5', title: 'Population & Cities', summary: 'Migration, density, and urbanization.', estimatedMinutes: 35 },
      { id: 'geo-6', title: 'Resources & Sustainability', summary: 'Renewable energy and conservation.', estimatedMinutes: 35 },
    ],
    formulas: [
      { name: 'Time Zones', formula: '15° longitude = 1 hour', note: '360° ÷ 24 hours' },
      { name: 'Population Density', formula: 'People ÷ Land Area (km²)', note: 'Average crowding measure' },
      { name: 'Equator Latitude', formula: '0° Latitude', note: 'Divides North & South' },
    ],
  },
};

export const SUBJECT_LIST: SubjectDefinition[] = [
  SUBJECTS.Mathematics,
  SUBJECTS.Physics,
  SUBJECTS.Chemistry,
  SUBJECTS.Biology,
  SUBJECTS['Computer Science'],
  SUBJECTS.History,
  SUBJECTS.English,
  SUBJECTS.Geography,
];

export const MATH_QUIZ: QuizQuestion[] = [
  { id: 'm1', topic: 'Derivatives', question: 'What is the derivative of f(x) = 3x² + 5x − 2?', options: ['6x + 5', '3x + 5', '6x² + 5', '6x − 2'], correctAnswer: 0, explanation: 'Power rule gives d/dx(3x²) = 6x, d/dx(5x) = 5, and constant derivative is 0.' },
  { id: 'm2', topic: 'Quadratics', question: 'Solve for x: x² − 9 = 0', options: ['x = 3 only', 'x = ±3', 'x = ±9', 'x = 0'], correctAnswer: 1, explanation: 'Factor as (x − 3)(x + 3) = 0, giving x = 3 and x = −3.' },
  { id: 'm3', topic: 'Integrals', question: 'Evaluate the definite integral ∫₀² 2x dx.', options: ['2', '4', '6', '8'], correctAnswer: 1, explanation: 'Antiderivative of 2x is x². Evaluating from 0 to 2 gives 4 − 0 = 4.' },
  { id: 'm4', topic: 'Matrices', question: 'What is the determinant of [[4, 2], [1, 3]]?', options: ['10', '14', '6', '8'], correctAnswer: 0, explanation: 'det = ad − bc = (4)(3) − (2)(1) = 12 − 2 = 10.' },
  { id: 'm5', topic: 'Trigonometry', question: 'Which identity is always true?', options: ['sin²θ − cos²θ = 1', 'sin²θ + cos²θ = 1', 'tanθ = cosθ / sinθ', 'sin(2θ) = sinθ + cosθ'], correctAnswer: 1, explanation: 'Pythagorean identity on the unit circle states sin²θ + cos²θ = 1.' },
  { id: 'm6', topic: 'Product Rule', question: 'What is the derivative of f(x) = x · eˣ?', options: ['eˣ', 'x · eˣ', 'eˣ(x + 1)', 'x · eˣ⁻¹'], correctAnswer: 2, explanation: 'Product rule: (1)·eˣ + x·eˣ = eˣ(x + 1).' },
  { id: 'm7', topic: 'Logarithms', question: 'Simplify log₂(32).', options: ['4', '5', '6', '16'], correctAnswer: 1, explanation: '2⁵ = 32, so log₂(32) = 5.' },
  { id: 'm8', topic: 'Probability', question: 'Two fair coins are tossed. Probability of two heads?', options: ['1/2', '1/3', '1/4', '3/4'], correctAnswer: 2, explanation: 'Independent tosses multiply: (1/2) × (1/2) = 1/4.' },
];

export const CHEMISTRY_QUIZ: QuizQuestion[] = [
  { id: 'c1', topic: 'Atoms', question: 'Which particle defines an element’s atomic number?', options: ['Neutron', 'Proton', 'Electron', 'Photon'], correctAnswer: 1, explanation: 'Atomic number Z equals the number of protons in the nucleus.' },
  { id: 'c2', topic: 'pH Scale', question: 'What is the pH of pure neutral water at 25°C?', options: ['0', '5.5', '7.0', '14.0'], correctAnswer: 2, explanation: 'Pure water has equal H⁺ and OH⁻ ions, giving pH 7.0.' },
  { id: 'c3', topic: 'Elements', question: 'Which element has the symbol K?', options: ['Krypton', 'Potassium', 'Calcium', 'Cobalt'], correctAnswer: 1, explanation: 'Potassium comes from the Latin name Kalium (symbol K).' },
  { id: 'c4', topic: 'Bonding', question: 'Sharing electrons between two nonmetals forms a:', options: ['Ionic bond', 'Covalent bond', 'Metallic bond', 'Weak pull'], correctAnswer: 1, explanation: 'Covalent bonds share pairs of valence electrons.' },
  { id: 'c5', topic: 'Molarity', question: '0.5 mol of solute in 2.0 L of water gives what molarity?', options: ['0.25 M', '1.0 M', '2.5 M', '4.0 M'], correctAnswer: 0, explanation: 'M = n / V = 0.5 / 2.0 = 0.25 M.' },
  { id: 'c6', topic: 'Reactions', question: 'In 2 H₂ + O₂ → 2 H₂O, 4 mol H₂ makes how many mol H₂O?', options: ['2 mol', '4 mol', '6 mol', '8 mol'], correctAnswer: 1, explanation: 'The ratio is 2:2 (1:1), so 4 mol H₂ produces 4 mol H₂O.' },
  { id: 'c7', topic: 'Gases', question: 'At constant temperature, halving gas volume will:', options: ['Halve pressure', 'Double pressure', 'Keep pressure same', 'Stop molecules'], correctAnswer: 1, explanation: 'Boyle’s law: P₁V₁ = P₂V₂ (inversely proportional).' },
  { id: 'c8', topic: 'Trends', question: 'Which element has the highest electronegativity?', options: ['Oxygen', 'Nitrogen', 'Fluorine', 'Chlorine'], correctAnswer: 2, explanation: 'Fluorine is the most electronegative element (3.98).' },
];

export const BIOLOGY_QUIZ: QuizQuestion[] = [
  { id: 'b1', topic: 'Cells', question: 'Which organelle makes most of a cell’s ATP energy?', options: ['Golgi body', 'Ribosome', 'Mitochondrion', 'Lysosome'], correctAnswer: 2, explanation: 'Mitochondria carry out aerobic respiration to make ATP.' },
  { id: 'b2', topic: 'Plants', question: 'Which pigment absorbs light during photosynthesis?', options: ['Melanin', 'Hemoglobin', 'Chlorophyll', 'Keratin'], correctAnswer: 2, explanation: 'Chlorophyll captures red and blue light inside chloroplasts.' },
  { id: 'b3', topic: 'DNA', question: 'In DNA, Adenine (A) always pairs with:', options: ['Cytosine (C)', 'Guanine (G)', 'Thymine (T)', 'Uracil (U)'], correctAnswer: 2, explanation: 'A pairs with T in DNA (Uracil replaces T in RNA).' },
  { id: 'b4', topic: 'Mitosis', question: 'Chromosomes line up in the middle during:', options: ['Prophase', 'Metaphase', 'Anaphase', 'Telophase'], correctAnswer: 1, explanation: 'Metaphase = Middle alignment.' },
  { id: 'b5', topic: 'Meiosis', question: 'One round of meiosis produces:', options: ['2 diploid cells', '2 haploid cells', '4 haploid cells', '4 diploid cells'], correctAnswer: 2, explanation: 'Two divisions create 4 genetically diverse haploid gametes.' },
  { id: 'b6', topic: 'Transcription', question: 'Which enzyme builds mRNA from DNA?', options: ['Helicase', 'RNA polymerase', 'ATP synthase', 'Lipase'], correctAnswer: 1, explanation: 'RNA polymerase reads DNA and constructs complementary mRNA.' },
  { id: 'b7', topic: 'Transport', question: 'Movement of water across a membrane without energy is:', options: ['Active transport', 'Exocytosis', 'Osmosis', 'Endocytosis'], correctAnswer: 2, explanation: 'Osmosis is passive diffusion of water molecules.' },
  { id: 'b8', topic: 'Respiration', question: 'Where does glycolysis happen?', options: ['Cytosol', 'Mitochondria', 'Nucleus', 'Smooth ER'], correctAnswer: 0, explanation: 'Glycolysis breaks glucose into pyruvate in the cytosol.' },
];

export const CS_QUIZ: QuizQuestion[] = [
  { id: 'csq1', topic: 'Big-O', question: 'What is the time complexity of Binary Search on a sorted list?', options: ['O(1)', 'O(log n)', 'O(n)', 'O(n²)'], correctAnswer: 1, explanation: 'Each step cuts the remaining search range in half, giving O(log n).' },
  { id: 'csq2', topic: 'Data Structures', question: 'Which structure works on LIFO (Last In, First Out)?', options: ['Queue', 'Stack', 'Linked List', 'Graph'], correctAnswer: 1, explanation: 'A stack pushes and pops items from the top (LIFO).' },
  { id: 'csq3', topic: 'SQL', question: 'Which SQL keyword filters rows based on a condition?', options: ['ORDER BY', 'WHERE', 'JOIN', 'INSERT'], correctAnswer: 1, explanation: 'WHERE filters records before returning results.' },
  { id: 'csq4', topic: 'Web', question: 'Which HTTP status code means "Not Found"?', options: ['200', '301', '404', '500'], correctAnswer: 2, explanation: '404 indicates the requested resource could not be found.' },
  { id: 'csq5', topic: 'Data Structures', question: 'Average lookup time in a hash map (dictionary) is:', options: ['O(1)', 'O(log n)', 'O(n)', 'O(n log n)'], correctAnswer: 0, explanation: 'Hashing maps a key directly to its bucket in constant average time.' },
  { id: 'csq6', topic: 'Recursion', question: 'Every recursive function must include a:', options: ['For loop', 'Base case', 'Global variable', 'Class'], correctAnswer: 1, explanation: 'A base case stops recursion from running forever.' },
  { id: 'csq7', topic: 'Networks', question: 'What does DNS translate domain names into?', options: ['HTML files', 'IP addresses', 'Passwords', 'SQL tables'], correctAnswer: 1, explanation: 'DNS acts like the internet’s phone book, turning names into IPs.' },
  { id: 'csq8', topic: 'Sorting', question: 'Which sorting algorithm divides the array and merges sorted halves?', options: ['Bubble Sort', 'Merge Sort', 'Selection Sort', 'Linear Sort'], correctAnswer: 1, explanation: 'Merge Sort splits recursively and merges in O(n log n).' },
];

export const HISTORY_QUIZ: QuizQuestion[] = [
  { id: 'hq1', topic: 'Inventions', question: 'Who invented the movable-type printing press in Europe?', options: ['Galileo Galilei', 'Johannes Gutenberg', 'Leonardo da Vinci', 'Isaac Newton'], correctAnswer: 1, explanation: 'Gutenberg introduced it around 1440, transforming literacy.' },
  { id: 'hq2', topic: 'Ancient World', question: 'Which river sustained Ancient Egyptian civilization?', options: ['Tigris', 'Nile', 'Danube', 'Amazon'], correctAnswer: 1, explanation: 'Annual Nile floods provided fertile soil for farming.' },
  { id: 'hq3', topic: 'Revolutions', question: 'In what year did the French Revolution begin?', options: ['1776', '1789', '1815', '1848'], correctAnswer: 1, explanation: 'The storming of the Bastille took place in July 1789.' },
  { id: 'hq4', topic: 'Trade', question: 'The ancient network linking East Asia and the Mediterranean was the:', options: ['Spice Road', 'Silk Road', 'Amber Way', 'Royal Path'], correctAnswer: 1, explanation: 'The Silk Road carried silk, paper, spices, and ideas.' },
  { id: 'hq5', topic: 'World Wars', question: 'Which organization was created in 1945 to keep world peace?', options: ['NATO', 'United Nations', 'World Bank', 'European Union'], correctAnswer: 1, explanation: 'The UN was founded right after World War II ended.' },
  { id: 'hq6', topic: 'Modern Era', question: 'Which treaty formally ended World War I with Germany?', options: ['Treaty of Paris', 'Treaty of Versailles', 'Magna Carta', 'Treaty of Rome'], correctAnswer: 1, explanation: 'Signed in June 1919 at the Palace of Versailles.' },
  { id: 'hq7', topic: 'Ancient Greece', question: 'Which Greek city-state is known as the birthplace of democracy?', options: ['Sparta', 'Athens', 'Corinth', 'Thebes'], correctAnswer: 1, explanation: 'Athens allowed citizens to vote directly in the assembly.' },
  { id: 'hq8', topic: 'Medieval', question: 'The Magna Carta (1215) limited the power of the:', options: ['Pope', 'King of England', 'Roman Senate', 'Merchants'], correctAnswer: 1, explanation: 'King John signed it, establishing early rule-of-law principles.' },
];

export const ENGLISH_QUIZ: QuizQuestion[] = [
  { id: 'eq1', topic: 'Grammar', question: 'Which sentence uses the correct homophone?', options: ['Their going to the library.', 'They’re going to the library.', 'There going to the library.', 'Theyre going to the library.'], correctAnswer: 1, explanation: '"They’re" is the contraction for "they are".' },
  { id: 'eq2', topic: 'Devices', question: '"The wind whispered through the trees" is an example of:', options: ['Simile', 'Personification', 'Hyperbole', 'Alliteration'], correctAnswer: 1, explanation: 'Giving human qualities ("whispered") to wind is personification.' },
  { id: 'eq3', topic: 'Punctuation', question: 'Which mark joins two closely related complete sentences?', options: ['Comma alone', 'Semicolon (;)', 'Apostrophe', 'Hyphen'], correctAnswer: 1, explanation: 'A semicolon connects two independent clauses without a conjunction.' },
  { id: 'eq4', topic: 'Writing', question: 'The sentence that states an essay’s main argument is called a:', options: ['Hook', 'Thesis statement', 'Footnote', 'Caption'], correctAnswer: 1, explanation: 'The thesis guides the reader on what the entire essay argues.' },
  { id: 'eq5', topic: 'Grammar', question: 'Which sentence is written in active voice?', options: ['The book was read by Maya.', 'Maya read the book.', 'The cake was eaten.', 'The test was finished.'], correctAnswer: 1, explanation: 'In active voice, the subject ("Maya") performs the action.' },
  { id: 'eq6', topic: 'Devices', question: 'Comparing two things using "like" or "as" is a:', options: ['Metaphor', 'Simile', 'Irony', 'Pun'], correctAnswer: 1, explanation: 'Similes use "like" or "as" directly (e.g., "fast as lightning").' },
  { id: 'eq7', topic: 'Vocabulary', question: 'Which word is a synonym for "concise"?', options: ['Wordy', 'Brief', 'Confusing', 'Loud'], correctAnswer: 1, explanation: 'Concise means short, clear, and to the point.' },
  { id: 'eq8', topic: 'Structure', question: 'What should a strong body paragraph finish with?', options: ['A new unrelated topic', 'A link back to the thesis', 'A dictionary quote', 'Nothing'], correctAnswer: 1, explanation: 'In PEEL structure, the final sentence Links back to the main argument.' },
];

export const GEOGRAPHY_QUIZ: QuizQuestion[] = [
  { id: 'gq1', topic: 'Maps', question: 'What is the latitude of the Equator?', options: ['0°', '23.5° N', '90° N', '180°'], correctAnswer: 0, explanation: 'The Equator lies at 0° latitude between North and South hemispheres.' },
  { id: 'gq2', topic: 'Earth', question: 'What causes most major earthquakes?', options: ['Ocean tides', 'Moving tectonic plates', 'Cloud pressure', 'Tree roots'], correctAnswer: 1, explanation: 'Stress built up along tectonic plate boundaries releases as earthquakes.' },
  { id: 'gq3', topic: 'Continents', question: 'Which is the largest continent by land area?', options: ['Africa', 'North America', 'Asia', 'Europe'], correctAnswer: 2, explanation: 'Asia covers roughly 30% of Earth’s total land area.' },
  { id: 'gq4', topic: 'Time Zones', question: 'Roughly how many degrees of longitude equal 1 hour?', options: ['5°', '15°', '30°', '45°'], correctAnswer: 1, explanation: '360° divided by 24 hours gives 15° per time zone.' },
  { id: 'gq5', topic: 'Oceans', question: 'Which is the deepest ocean on Earth?', options: ['Atlantic', 'Indian', 'Pacific', 'Arctic'], correctAnswer: 2, explanation: 'The Pacific Ocean contains the Mariana Trench (~11 km deep).' },
  { id: 'gq6', topic: 'Rivers', question: 'Fan-shaped land formed where a river slows into the sea is a:', options: ['Canyon', 'Delta', 'Glacier', 'Fjord'], correctAnswer: 1, explanation: 'Deposited silt builds up into a triangular delta.' },
  { id: 'gq7', topic: 'Climate', question: 'Which imaginary line marks the Tropic of Cancer?', options: ['23.5° N', '23.5° S', '66.5° N', '0°'], correctAnswer: 0, explanation: 'The Tropic of Cancer runs at 23.5° North latitude.' },
  { id: 'gq8', topic: 'Population', question: 'Population density is calculated as:', options: ['Births minus deaths', 'People ÷ Land area', 'Cities × Roads', 'Area ÷ People'], correctAnswer: 1, explanation: 'Density measures average people per square kilometer.' },
];

export interface ElementRef {
  number: number;
  symbol: string;
  name: string;
  mass: string;
  group: string;
}

export const COMMON_ELEMENTS: ElementRef[] = [
  { number: 1, symbol: 'H', name: 'Hydrogen', mass: '1.008', group: 'Nonmetal' },
  { number: 6, symbol: 'C', name: 'Carbon', mass: '12.011', group: 'Nonmetal' },
  { number: 7, symbol: 'N', name: 'Nitrogen', mass: '14.007', group: 'Nonmetal' },
  { number: 8, symbol: 'O', name: 'Oxygen', mass: '15.999', group: 'Nonmetal' },
  { number: 9, symbol: 'F', name: 'Fluorine', mass: '18.998', group: 'Halogen' },
  { number: 11, symbol: 'Na', name: 'Sodium', mass: '22.990', group: 'Alkali' },
  { number: 12, symbol: 'Mg', name: 'Magnesium', mass: '24.305', group: 'Alkaline' },
  { number: 16, symbol: 'S', name: 'Sulfur', mass: '32.06', group: 'Nonmetal' },
  { number: 17, symbol: 'Cl', name: 'Chlorine', mass: '35.45', group: 'Halogen' },
  { number: 19, symbol: 'K', name: 'Potassium', mass: '39.098', group: 'Alkali' },
  { number: 20, symbol: 'Ca', name: 'Calcium', mass: '40.078', group: 'Alkaline' },
  { number: 26, symbol: 'Fe', name: 'Iron', mass: '55.845', group: 'Transition' },
];

export interface FlashcardItem {
  id: string;
  phase: string;
  front: string;
  back: string;
  keyCue: string;
}

export const BIOLOGY_FLASHCARDS: FlashcardItem[] = [
  { id: 'fc-1', phase: 'Step 1', front: 'Prophase', back: 'Chromatin condenses into chromosomes and the nuclear membrane dissolves.', keyCue: 'Prepare & condense' },
  { id: 'fc-2', phase: 'Step 2', front: 'Metaphase', back: 'Chromosomes line up neatly along the center equator of the cell.', keyCue: 'Line up in middle' },
  { id: 'fc-3', phase: 'Step 3', front: 'Anaphase', back: 'Sister chromatids are pulled apart to opposite ends of the cell.', keyCue: 'Pull apart' },
  { id: 'fc-4', phase: 'Step 4', front: 'Telophase & Cytokinesis', back: 'Two new nuclei form and the cell splits into two identical cells.', keyCue: 'Two cells formed' },
  { id: 'fc-5', phase: 'Energy', front: 'Chloroplast vs. Mitochondrion', back: 'Chloroplasts make sugar from sunlight; mitochondria turn sugar into ATP.', keyCue: 'Make vs. use sugar' },
  { id: 'fc-6', phase: 'Genetics', front: 'Central Dogma', back: 'Information moves from DNA → mRNA → Protein.', keyCue: 'DNA → RNA → Protein' },
];

export interface PhysicsChapterSection {
  id: string;
  number: string;
  title: string;
  readMinutes: number;
  summary: string;
  formula?: { expression: string; legend: string };
  content: string[];
  takeaway: string;
}

export const PHYSICS_CHAPTER_SECTIONS: PhysicsChapterSection[] = [
  {
    id: '2.1',
    number: '2.1',
    title: "Newton's Laws of Motion",
    readMinutes: 4,
    summary: 'Inertia, force = mass × acceleration, and equal opposite pairs.',
    formula: { expression: 'F_net = m · a', legend: 'Force (N) = mass (kg) × acceleration (m/s²).' },
    content: [
      'Objects keep doing what they are doing (rest or steady motion) unless a net force pushes them.',
      'Add all forces together first to get F_net, then divide by mass to find acceleration.',
      'Action and reaction forces push on two different objects, so they never cancel each other.',
    ],
    takeaway: 'Draw the forces first, pick + and − directions, then apply F = ma.',
  },
  {
    id: '2.2',
    number: '2.2',
    title: 'Projectiles & Motion Graphs',
    readMinutes: 5,
    summary: 'Horizontal steady speed combined with vertical gravity.',
    formula: { expression: 'Δx = v₀t + ½at²', legend: 'Distance covered under steady acceleration a.' },
    content: [
      'Sideways speed stays steady (no air drag), while gravity pulls vertically at 9.81 m/s².',
      'Both directions share the exact same flight time t.',
      'At the highest point, vertical speed is 0 while sideways speed continues.',
    ],
    takeaway: 'Find time in the air using the vertical drop, then multiply by sideways speed.',
  },
  {
    id: '2.3',
    number: '2.3',
    title: 'Work & Energy Conservation',
    readMinutes: 5,
    summary: 'Switching between height energy and motion energy.',
    formula: { expression: 'KE + PE = ½mv² + mgh', legend: 'Total energy stays constant without friction.' },
    content: [
      'Kinetic energy grows with v² — doubling speed makes energy four times larger.',
      'Potential energy depends on mass, gravity, and height above the ground.',
      'If friction exists, some energy turns into heat.',
    ],
    takeaway: 'Compare start and finish energy to solve problems quickly.',
  },
  {
    id: '2.4',
    number: '2.4',
    title: 'Momentum & Impulse',
    readMinutes: 4,
    summary: 'How collisions and impact times change forces.',
    formula: { expression: 'J = F_avg · Δt = Δp', legend: 'Impulse equals change in momentum (m · v).' },
    content: [
      'Total momentum stays the same in every isolated collision.',
      'Airbags stretch the stopping time Δt so peak force on the body drops sharply.',
      'Keep careful track of + and − signs for opposite directions.',
    ],
    takeaway: 'Always set a positive direction before adding momentum.',
  },
];
