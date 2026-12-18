import { 
  MistakeItem, TopicMastery, MasteryLevel, MistakeCategory, ProofOfLearning, 
  ConfidenceLevel, WrittenAnswerEvaluation 
} from '../types';

const MISTAKES_STORAGE_KEY = 'solo_leveling_mistakes_v2';
const MASTERY_STORAGE_KEY = 'solo_leveling_mastery_v2';
const EVALUATIONS_STORAGE_KEY = 'solo_leveling_evaluations_v2';

export const INITIAL_KNOWLEDGE_GRAPH: TopicMastery[] = [
  {
    id: 'optics-lens',
    subject: 'Physics',
    chapter: 'Ray Optics & Light',
    topic: 'Thin Convex & Concave Lenses',
    level: 'Learning',
    score: 65,
    accuracy: 72,
    totalAttempts: 14,
    successfulRecalls: 9,
    lastPracticed: new Date().toISOString(),
    nextReviewDate: new Date(Date.now() + 86400000 * 2).toISOString(),
    intervalDays: 2,
    easeFactor: 2.5,
    whyWeak: 'Virtual image distance Cartesian sign convention errors.',
    recommendedAction: 'Solve 5 lens equation numerical problems using cartesian sign convention.',
    relatedFormulas: ['1/f = 1/v - 1/u', 'm = v/u = h_i/h_o'],
    mistakeCount: 2
  },
  {
    id: 'electricity-ohms-law',
    subject: 'Physics',
    chapter: 'Current Electricity',
    topic: "Ohm's Law & Potential Gradient",
    level: 'Strong',
    score: 85,
    accuracy: 88,
    totalAttempts: 20,
    successfulRecalls: 17,
    lastPracticed: new Date().toISOString(),
    nextReviewDate: new Date(Date.now() + 86400000 * 5).toISOString(),
    intervalDays: 5,
    easeFactor: 2.6,
    whyWeak: 'Internal resistance in series vs parallel circuits.',
    recommendedAction: 'Practice electric potential gradient and battery internal resistance circuits.',
    relatedFormulas: ['V = IR', 'P = VI = I²R = V²/R', 'E = V + Ir'],
    mistakeCount: 1
  },
  {
    id: 'semiconductors-pn-junction',
    subject: 'Physics',
    chapter: 'Semiconductor Electronics',
    topic: 'P-N Junction & Depletion Barrier',
    level: 'Weak',
    score: 42,
    accuracy: 50,
    totalAttempts: 10,
    successfulRecalls: 4,
    lastPracticed: new Date(Date.now() - 86400000 * 3).toISOString(),
    nextReviewDate: new Date().toISOString(),
    intervalDays: 1,
    easeFactor: 2.1,
    whyWeak: 'Confusing reverse breakdown voltage with forward barrier potential.',
    recommendedAction: 'Review P-N junction forward and reverse bias diagrams and solve 10 MCQs.',
    relatedFormulas: ['V_bi = (kT/q) ln(N_A N_D / n_i²)', 'W ∝ √(V_bi ± V_a)'],
    mistakeCount: 4
  },
  {
    id: 'cell-biology-organelles',
    subject: 'Biology',
    chapter: 'Cell Structure & Function',
    topic: 'Eukaryotic Cell Organelles & Membranes',
    level: 'Strong',
    score: 90,
    accuracy: 94,
    totalAttempts: 25,
    successfulRecalls: 23,
    lastPracticed: new Date().toISOString(),
    nextReviewDate: new Date(Date.now() + 86400000 * 7).toISOString(),
    intervalDays: 7,
    easeFactor: 2.8,
    whyWeak: 'Cristae structure vs thylakoid membrane functions.',
    recommendedAction: 'Do rapid diagram labeling recall on mitochondria and chloroplasts.',
    relatedFormulas: ['Surface Area to Volume Ratio = 3/r'],
    mistakeCount: 1
  },
  {
    id: 'chemistry-distillation',
    subject: 'Chemistry',
    chapter: 'Separation & Purification',
    topic: 'Fractional Distillation & Boiling Points',
    level: 'Learning',
    score: 60,
    accuracy: 68,
    totalAttempts: 12,
    successfulRecalls: 8,
    lastPracticed: new Date(Date.now() - 86400000).toISOString(),
    nextReviewDate: new Date(Date.now() + 86400000 * 2).toISOString(),
    intervalDays: 2,
    easeFactor: 2.4,
    whyWeak: 'Liebig condenser water flow direction and fractionating column packing.',
    recommendedAction: 'Practice distillation diagram annotation and Azeotropic mixture MCQs.',
    relatedFormulas: ['Raoult\'s Law: P_total = P_A° X_A + P_B° X_B'],
    mistakeCount: 2
  }
];

export class LearningLoopService {
  // Load saved mistakes from storage
  static getMistakes(): MistakeItem[] {
    try {
      const data = localStorage.getItem(MISTAKES_STORAGE_KEY);
      return data ? JSON.parse(data) : [];
    } catch {
      return [];
    }
  }

  // Save mistakes to storage
  static saveMistakes(mistakes: MistakeItem[]) {
    try {
      localStorage.setItem(MISTAKES_STORAGE_KEY, JSON.stringify(mistakes));
    } catch (e) {
      console.error('Error saving mistakes:', e);
    }
  }

  // Record a new mistake from a quiz or test
  static recordMistake(params: {
    subject: string;
    chapter?: string;
    topic: string;
    concept: string;
    question: string;
    studentAnswer: string;
    correctAnswer: string;
    whyWrong: string;
    misconception?: string;
    mistakeType?: MistakeCategory;
    confidenceAtAttempt?: number;
  }): MistakeItem {
    const mistakes = this.getMistakes();
    const existingIndex = mistakes.findIndex(
      m => m.question.trim().toLowerCase() === params.question.trim().toLowerCase()
    );

    const now = new Date().toISOString();
    // Default next review to 24 hours
    const nextReview = new Date(Date.now() + 86400000).toISOString();

    let item: MistakeItem;

    if (existingIndex >= 0) {
      item = {
        ...mistakes[existingIndex],
        repeats: mistakes[existingIndex].repeats + 1,
        studentAnswer: params.studentAnswer,
        whyWrong: params.whyWrong,
        misconception: params.misconception || mistakes[existingIndex].misconception,
        mistakeType: params.mistakeType || mistakes[existingIndex].mistakeType,
        date: now,
        nextReviewDate: nextReview,
        mastered: false,
        confidenceAtAttempt: params.confidenceAtAttempt
      };
      mistakes[existingIndex] = item;
    } else {
      item = {
        id: crypto.randomUUID(),
        subject: params.subject,
        chapter: params.chapter || 'General',
        topic: params.topic,
        concept: params.concept,
        question: params.question,
        studentAnswer: params.studentAnswer,
        correctAnswer: params.correctAnswer,
        whyWrong: params.whyWrong,
        misconception: params.misconception,
        mistakeType: params.mistakeType || 'misunderstood_concept',
        date: now,
        repeats: 1,
        nextReviewDate: nextReview,
        mastered: false,
        confidenceAtAttempt: params.confidenceAtAttempt
      };
      mistakes.unshift(item);
    }

    this.saveMistakes(mistakes);
    this.updateTopicMasteryOnError(params.subject, params.topic, params.concept);
    return item;
  }

  // Mark a mistake as successfully resolved/mastered
  static resolveMistake(id: string): MistakeItem | null {
    const mistakes = this.getMistakes();
    const index = mistakes.findIndex(m => m.id === id);
    if (index >= 0) {
      const now = new Date().toISOString();
      mistakes[index].mastered = true;
      mistakes[index].lastCorrectAttempt = now;
      // Schedule spaced review in 4 days
      mistakes[index].nextReviewDate = new Date(Date.now() + 86400000 * 4).toISOString();
      this.saveMistakes(mistakes);
      this.updateTopicMasteryOnSuccess(mistakes[index].subject, mistakes[index].topic);
      return mistakes[index];
    }
    return null;
  }

  // Get unmastered mistakes due for review
  static getDueMistakes(): MistakeItem[] {
    const mistakes = this.getMistakes();
    const now = new Date().toISOString();
    return mistakes.filter(m => !m.mastered || m.nextReviewDate <= now);
  }

  // Load knowledge graph & mastery list
  static getMasteryList(): TopicMastery[] {
    try {
      const data = localStorage.getItem(MASTERY_STORAGE_KEY);
      return data ? JSON.parse(data) : INITIAL_KNOWLEDGE_GRAPH;
    } catch {
      return INITIAL_KNOWLEDGE_GRAPH;
    }
  }

  static saveMasteryList(list: TopicMastery[]) {
    try {
      localStorage.setItem(MASTERY_STORAGE_KEY, JSON.stringify(list));
    } catch (e) {
      console.error('Error saving mastery list:', e);
    }
  }

  // Update topic mastery on error
  static updateTopicMasteryOnError(subject: string, topic: string, concept?: string) {
    const list = this.getMasteryList();
    const index = list.findIndex(
      t => t.topic.toLowerCase() === topic.toLowerCase() || t.id === topic.toLowerCase()
    );

    if (index >= 0) {
      const item = list[index];
      const newAttempts = item.totalAttempts + 1;
      const newScore = Math.max(15, Math.round(item.score * 0.85));
      const newAccuracy = Math.round((item.successfulRecalls / newAttempts) * 100);
      const newLevel: MasteryLevel = newScore < 50 ? 'Weak' : newScore < 75 ? 'Learning' : 'Strong';
      
      list[index] = {
        ...item,
        totalAttempts: newAttempts,
        score: newScore,
        accuracy: newAccuracy,
        level: newLevel,
        intervalDays: 1,
        easeFactor: Math.max(1.3, item.easeFactor - 0.2),
        nextReviewDate: new Date(Date.now() + 86400000).toISOString(),
        mistakeCount: item.mistakeCount + 1,
        whyWeak: concept ? `Recent error in ${concept}. Needs targeted reinforcement.` : item.whyWeak
      };
      this.saveMasteryList(list);
    } else {
      // Add new topic
      const newTopic: TopicMastery = {
        id: topic.toLowerCase().replace(/\s+/g, '-'),
        subject,
        chapter: 'Core Chapter',
        topic,
        level: 'Weak',
        score: 40,
        accuracy: 45,
        totalAttempts: 2,
        successfulRecalls: 0,
        lastPracticed: new Date().toISOString(),
        nextReviewDate: new Date(Date.now() + 86400000).toISOString(),
        intervalDays: 1,
        easeFactor: 2.1,
        whyWeak: concept ? `Errors identified in ${concept}.` : 'Identified from recent assessments.',
        recommendedAction: `Review ${topic} formulas and practice 10 questions.`,
        mistakeCount: 1
      };
      list.push(newTopic);
      this.saveMasteryList(list);
    }
  }

  // Update topic mastery on success
  static updateTopicMasteryOnSuccess(subject: string, topic: string, confidence: ConfidenceLevel = 75) {
    const list = this.getMasteryList();
    const index = list.findIndex(
      t => t.topic.toLowerCase() === topic.toLowerCase() || t.id === topic.toLowerCase()
    );

    if (index >= 0) {
      const item = list[index];
      const newAttempts = item.totalAttempts + 1;
      const newRecalls = item.successfulRecalls + 1;
      const confidenceBonus = confidence === 100 ? 10 : confidence === 75 ? 6 : 3;
      const newScore = Math.min(100, Math.round(item.score + confidenceBonus));
      const newAccuracy = Math.round((newRecalls / newAttempts) * 100);
      
      const newLevel: MasteryLevel = 
        newScore >= 85 && newAccuracy >= 80 ? 'Mastered' :
        newScore >= 70 ? 'Strong' :
        newScore >= 50 ? 'Learning' : 'Weak';

      // Calculate adaptive spaced interval
      const newInterval = Math.round(item.intervalDays * (item.easeFactor + (confidence / 100)));
      const nextDate = new Date(Date.now() + 86400000 * Math.max(2, newInterval)).toISOString();

      list[index] = {
        ...item,
        totalAttempts: newAttempts,
        successfulRecalls: newRecalls,
        score: newScore,
        accuracy: newAccuracy,
        level: newLevel,
        intervalDays: Math.max(2, newInterval),
        easeFactor: Math.min(3.0, item.easeFactor + 0.1),
        lastPracticed: new Date().toISOString(),
        nextReviewDate: nextDate,
        mistakeCount: Math.max(0, item.mistakeCount - 1)
      };
      this.saveMasteryList(list);
    }
  }

  // Written Evaluations Storage
  static getWrittenEvaluations(): WrittenAnswerEvaluation[] {
    try {
      const data = localStorage.getItem(EVALUATIONS_STORAGE_KEY);
      return data ? JSON.parse(data) : [];
    } catch {
      return [];
    }
  }

  static saveWrittenEvaluation(evalData: WrittenAnswerEvaluation) {
    const list = this.getWrittenEvaluations();
    list.unshift(evalData);
    try {
      localStorage.setItem(EVALUATIONS_STORAGE_KEY, JSON.stringify(list.slice(0, 50)));
    } catch (e) {
      console.error('Error saving written eval:', e);
    }
  }

  // Generate an Adaptive Spaced Schedule for a student topic
  static calculateNextReview(topic: TopicMastery, qualityRating: 0 | 1 | 2 | 3 | 4 | 5): {
    intervalDays: number;
    easeFactor: number;
    nextReviewDate: string;
  } {
    let ef = topic.easeFactor + (0.1 - (5 - qualityRating) * (0.08 + (5 - qualityRating) * 0.02));
    if (ef < 1.3) ef = 1.3;

    let interval = 1;
    if (qualityRating < 3) {
      interval = 1;
    } else {
      if (topic.intervalDays === 1) interval = 2;
      else if (topic.intervalDays === 2) interval = 5;
      else interval = Math.round(topic.intervalDays * ef);
    }

    const nextDate = new Date(Date.now() + 86400000 * interval).toISOString();
    return {
      intervalDays: interval,
      easeFactor: Number(ef.toFixed(2)),
      nextReviewDate: nextDate
    };
  }
}
