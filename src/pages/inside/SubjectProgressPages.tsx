import React from 'react';
import { SubjectProgressView, SubjectProgressConfig } from '../../components/SubjectProgressView';

const mathConfig: SubjectProgressConfig = {
  subjectName: 'Mathematics',
  themeColor: '#4361ee',
  overallProgress: 75,
  studyTime: '18h 30m',
  grade: 'A-',
  weeklyProgress: [
    { day: 'Mon', hours: 2.5 },
    { day: 'Tue', hours: 3.0 },
    { day: 'Wed', hours: 1.5 },
    { day: 'Thu', hours: 4.0 },
    { day: 'Fri', hours: 2.0 },
    { day: 'Sat', hours: 3.5 },
    { day: 'Sun', hours: 2.0 },
  ],
  syllabusTopics: [
    { title: 'Linear Algebra & System of Equations', completed: true, hours: '6h' },
    { title: 'Quadratic Functions & Parabolas', completed: true, hours: '4.5h' },
    { title: 'Calculus: Derivatives & Rates of Change', completed: true, hours: '8h' },
    { title: 'Integrals & Fundamental Theorem', completed: false, hours: '10h' },
    { title: 'Probability & Distributions', completed: false, hours: '6h' },
  ],
  recommendedActivities: [
    { id: '1', title: 'Algebra & Equations Mastery Quiz', duration: '15 mins', type: 'Quiz' },
    { id: '2', title: 'Calculus Applications Reading', duration: '30 mins', type: 'Study Guide' },
  ],
};

const physicsConfig: SubjectProgressConfig = {
  subjectName: 'Physics',
  themeColor: '#06d6a0',
  overallProgress: 60,
  studyTime: '12h 45m',
  grade: 'B+',
  weeklyProgress: [
    { day: 'Mon', hours: 1.5 },
    { day: 'Tue', hours: 2.0 },
    { day: 'Wed', hours: 2.5 },
    { day: 'Thu', hours: 1.0 },
    { day: 'Fri', hours: 3.0 },
    { day: 'Sat', hours: 1.5 },
    { day: 'Sun', hours: 1.0 },
  ],
  syllabusTopics: [
    { title: 'Kinematics: 1D & 2D Motion', completed: true, hours: '4h' },
    { title: "Newton's Laws of Motion & Friction", completed: true, hours: '5h' },
    { title: 'Work, Energy, and Conservation Laws', completed: true, hours: '6h' },
    { title: 'Rotational Dynamics & Torque', completed: false, hours: '8h' },
    { title: 'Electromagnetism & Waves', completed: false, hours: '12h' },
  ],
  recommendedActivities: [
    { id: '2', title: 'Chapter 2: Mechanics & Dynamics', duration: '35 mins', type: 'Chapter Reader' },
    { id: '1', title: 'Physics Numerical Problem Solver', duration: '20 mins', type: 'Practice Quiz' },
  ],
};

const chemistryConfig: SubjectProgressConfig = {
  subjectName: 'Chemistry',
  themeColor: '#f72585',
  overallProgress: 45,
  studyTime: '9h 15m',
  grade: 'B',
  weeklyProgress: [
    { day: 'Mon', hours: 1.0 },
    { day: 'Tue', hours: 1.5 },
    { day: 'Wed', hours: 1.0 },
    { day: 'Thu', hours: 2.0 },
    { day: 'Fri', hours: 1.5 },
    { day: 'Sat', hours: 1.5 },
    { day: 'Sun', hours: 0.5 },
  ],
  syllabusTopics: [
    { title: 'Atomic Structure & Quantum Numbers', completed: true, hours: '3.5h' },
    { title: 'Periodic Trends & Chemical Bonding', completed: true, hours: '4.5h' },
    { title: 'Stoichiometry & Molar Concentrations', completed: false, hours: '5h' },
    { title: 'Chemical Thermodynamics & Kinetics', completed: false, hours: '8h' },
    { title: 'Equilibrium & Acids/Bases', completed: false, hours: '7h' },
  ],
  recommendedActivities: [
    { id: '3', title: 'Periodic Table & Reactions Test', duration: '20 mins', type: 'Timed Test' },
    { id: '1', title: 'Molarity & Balancing Equations', duration: '15 mins', type: 'Practice Drill' },
  ],
};

const biologyConfig: SubjectProgressConfig = {
  subjectName: 'Biology',
  themeColor: '#ffb703',
  overallProgress: 30,
  studyTime: '6h 00m',
  grade: 'B-',
  weeklyProgress: [
    { day: 'Mon', hours: 0.5 },
    { day: 'Tue', hours: 1.0 },
    { day: 'Wed', hours: 1.0 },
    { day: 'Thu', hours: 1.5 },
    { day: 'Fri', hours: 0.5 },
    { day: 'Sat', hours: 1.0 },
    { day: 'Sun', hours: 0.5 },
  ],
  syllabusTopics: [
    { title: 'Cell Structure & Organelle Functions', completed: true, hours: '3h' },
    { title: 'Photosynthesis & Cellular Respiration', completed: true, hours: '4h' },
    { title: 'Mitosis, Meiosis & Cell Cycle', completed: false, hours: '5h' },
    { title: 'Mendelian Genetics & DNA Replication', completed: false, hours: '8h' },
    { title: 'Ecology & Evolutionary Biology', completed: false, hours: '6h' },
  ],
  recommendedActivities: [
    { id: '4', title: 'Cell Biology & Mitosis Assessment', duration: '25 mins', type: 'Timed Test' },
    { id: '2', title: 'Photosynthesis Mechanism Overview', duration: '15 mins', type: 'Study Guide' },
  ],
};

export function MathematicsProgress() {
  return <SubjectProgressView config={mathConfig} />;
}

export function PhysicsProgress() {
  return <SubjectProgressView config={physicsConfig} />;
}

export function ChemistryProgress() {
  return <SubjectProgressView config={chemistryConfig} />;
}

export function BiologyProgress() {
  return <SubjectProgressView config={biologyConfig} />;
}
