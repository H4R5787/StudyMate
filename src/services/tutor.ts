export type TutorMode = 'explain' | 'socratic' | 'quiz' | 'summary';

export interface TutorResponse {
  topic: string;
  markdown: string;
}

export const TUTOR_TOPICS: Record<string, string> = {
  newton: `### Newton's Three Laws of Motion

1. **First Law (Inertia):** An object remains at rest or moves at constant velocity unless acted upon by a net external force.
2. **Second Law (\`F = ma\`):** Net force equals mass multiplied by acceleration. Doubling net force doubles acceleration for a constant mass.
3. **Third Law (Action–Reaction):** Whenever object A pushes object B, object B pushes back on object A with an equal and opposite force.

**Worked Example:** A \`4 kg\` crate pushed with a net force of \`20 N\` accelerates at:
\`\`\`
a = F / m = 20 N / 4 kg = 5 m/s²
\`\`\``,

  chemistry_balance: `### Balancing Chemical Equations

1. Write the skeleton formula equation with correct chemical subscripts.
2. Tally atoms of each element on both reactant and product sides.
3. Adjust **coefficients** in front of formulas — never alter subscripts.
4. Balance polyatomic ions as a single unit when unchanged across the arrow.
5. Balance **Hydrogen (H)** and **Oxygen (O)** last, then verify every atom count.

**Example — Combustion of Methane:**
\`\`\`
CH₄ + 2 O₂ → CO₂ + 2 H₂O
\`\`\``,

  molarity: `### Molarity & Dilution Essentials

- **Molarity:** \`M = n / V\`, where \`n\` is moles of solute and \`V\` is total solution volume in **liters**.
- **Converting grams to moles:** \`n = mass (g) / molar mass (g/mol)\`.
- **Dilution Law:** \`M₁V₁ = M₂V₂\` — adding solvent keeps the moles of solute constant.

**Quick Check:** Dissolving \`0.5 mol\` of NaCl in \`2.0 L\` of water gives \`0.25 M\`.`,

  mitosis: `### Mitosis vs. Meiosis

- **Mitosis:** Produces **2 genetically identical diploid** daughter cells for growth and tissue repair through one division cycle: *Prophase → Metaphase → Anaphase → Telophase*.
- **Meiosis:** Produces **4 genetically diverse haploid** gametes across two division cycles, with crossing over occurring during Prophase I.

**Memory Anchor:** **P-MAT** — *Prepare, Middle, Apart, Two.*`,

  calculus: `### Product Rule & Derivatives

To differentiate \`f(x) = x² · sin(x)\`, apply the **Product Rule**:
\`\`\`
d/dx [u · v] = u' · v + u · v'
\`\`\`

1. Set \`u = x²\` → \`u' = 2x\`
2. Set \`v = sin(x)\` → \`v' = cos(x)\`
3. Substitute: \`f'(x) = 2x·sin(x) + x²·cos(x)\`

Factored cleanly: **\`f'(x) = x(2·sin(x) + x·cos(x))\`**.`,

  linear_algebra: `### Eigenvalues & Matrices Quick Guide

- **Determinant (2×2):** For \`[[a, b], [c, d]]\`, \`det(A) = ad − bc\`. A matrix is invertible precisely when \`det(A) ≠ 0\`.
- **Eigenvalues:** Solve the characteristic equation \`det(A − λI) = 0\`.
- **Geometric intuition:** Eigenvectors keep their line of direction under transformation \`A\`; the eigenvalue \`λ\` is their stretch factor.`,

  energy: `### Kinetic & Gravitational Potential Energy

- **Kinetic Energy:** \`KE = ½ m v²\` — doubling speed **quadruples** kinetic energy.
- **Potential Energy:** \`PE = m g h\` (using \`g ≈ 9.81 m/s²\`).
- **Mechanical Conservation:** Without friction or air resistance:
\`\`\`
KE₁ + PE₁ = KE₂ + PE₂
\`\`\``,

  photosynthesis: `### Photosynthesis Equation & Stages

\`\`\`
6 CO₂ + 6 H₂O + light energy → C₆H₁₂O₆ + 6 O₂
\`\`\`

- **Light-Dependent Reactions (Thylakoids):** Capture photons, split water, release \`O₂\`, and synthesize **ATP** and **NADPH**.
- **Calvin Cycle (Stroma):** Uses ATP and NADPH to fix \`CO₂\` into glucose precursors (G3P).`,

  tips: `### Evidence-Based Study Techniques

1. **Active Recall:** Close your notes and reconstruct key definitions or derivations from memory.
2. **Spaced Repetition:** Revisit difficult topics at expanding intervals (Day 1 → Day 3 → Day 7 → Day 14).
3. **Feynman Explanation:** Explain the concept aloud in plain language to reveal hidden gaps immediately.
4. **Focused Intervals:** Pair 25- or 50-minute single-task blocks with short restorative breaks.`,
};

function matchTopic(query: string): string | null {
  const lower = query.toLowerCase();
  if (lower.includes('newton') || lower.includes('law of motion') || lower.includes('inertia') || lower.includes('f=ma') || lower.includes('f = ma')) {
    return TUTOR_TOPICS.newton;
  }
  if (lower.includes('molarity') || lower.includes('dilution') || lower.includes('m1v1') || lower.includes('ideal gas')) {
    return TUTOR_TOPICS.molarity;
  }
  if (lower.includes('balance') || lower.includes('chemical equation') || lower.includes('stoichiometry')) {
    return TUTOR_TOPICS.chemistry_balance;
  }
  if (lower.includes('mitosis') || lower.includes('meiosis') || lower.includes('cell division') || lower.includes('prophase')) {
    return TUTOR_TOPICS.mitosis;
  }
  if (lower.includes('photosynthesis') || lower.includes('calvin') || lower.includes('chloroplast')) {
    return TUTOR_TOPICS.photosynthesis;
  }
  if (lower.includes('eigen') || lower.includes('determinant') || lower.includes('matrix')) {
    return TUTOR_TOPICS.linear_algebra;
  }
  if (lower.includes('derivative') || lower.includes('calculus') || lower.includes('product rule') || lower.includes('integral')) {
    return TUTOR_TOPICS.calculus;
  }
  if (lower.includes('kinetic') || lower.includes('energy') || lower.includes('potential')) {
    return TUTOR_TOPICS.energy;
  }
  if (lower.includes('tip') || lower.includes('study') || lower.includes('exam') || lower.includes('pomodoro')) {
    return TUTOR_TOPICS.tips;
  }
  return null;
}

export function getOfflineTutorResponse(
  query: string,
  mode: TutorMode = 'explain',
  subject = 'General'
): string {
  const clean = (query || '').trim();
  if (!clean) {
    return 'Ask a question about your coursework, a formula, or a problem you want to unpack step by step.';
  }

  const matched = matchTopic(clean);

  if (mode === 'socratic') {
    return `### Socratic Hint · ${subject}

Let's work through **"${clean}"** step by step before jumping to the final result:

1. **Identify what is given:** List the known quantities, definitions, or rules mentioned in the prompt.
2. **Name the governing principle:** Which single law, formula, or cellular mechanism connects the knowns to what you need?
3. **First step:** Write down that relationship symbolically before substituting any numbers.

Reply with what you think the governing principle is, and I will check your reasoning.`;
  }

  if (mode === 'quiz') {
    return `### Quick Practice · ${subject}

Test yourself on **"${clean}"**:

1. **Concept Check:** State the core rule or definition behind this topic in one clear sentence without looking at notes.
2. **Application:** What happens to the outcome if you double the primary input variable while holding other factors constant?
3. **Edge Case:** Identify one common mistake students make when applying this concept on exams.

### Study Approach
Once you draft your three answers, use the **Focus Timer** or switch to **Step-by-step** mode to verify each point.`;
  }

  if (mode === 'summary') {
    if (matched) {
      return `${matched}\n\n---\n**Exam Checklist:** Confirm units, sign conventions, and state assumptions explicitly in written solutions.`;
    }
    return `### Quick Summary · ${subject}

- **Topic:** ${clean}
- **Core Rule:** Isolate the primary governing definition or equation first.
- **Units & Checks:** Verify dimensional consistency and boundary cases (e.g., \`0\`, negative values, or limits).
- **Recall Prompt:** Try reproducing the main equation from memory in 10 minutes without glancing back.`;
  }

  if (matched) {
    return matched;
  }

  return `### Study Guide Breakdown · ${subject}

Here is a reliable framework to solve **"${clean}"**:

1. **Define the Core Principle:** Rewrite the concept in your own words without technical filler.
2. **Map Variables & Constraints:** List every given value, its unit, and the target quantity.
3. **Solve Symbolically First:** Rearrange the governing formula before plugging in numbers to avoid rounding errors.
4. **Verify Reality:** Check units, magnitude, and sign against physical or mathematical intuition.

*Tip: Connect a live server-side Gemini API key in **Settings > Secrets** to unlock dynamic, tailored AI tutoring for any question.*`;
}
