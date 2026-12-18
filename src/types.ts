export type Rank = 'E' | 'D' | 'C' | 'B' | 'A' | 'S' | 'National' | 'Monarch';

export interface UserStats {
  strength: number;
  intelligence: number;
  discipline: number;
  focus: number;
  knowledge: number;
  consistency: number;
}

export type MasteryLevel = 'Weak' | 'Learning' | 'Strong' | 'Mastered';

export type MistakeCategory = 
  | 'knowledge_gap' 
  | 'careless_mistake' 
  | 'calculation_error' 
  | 'misunderstood_concept' 
  | 'terminology_problem' 
  | 'guessed_answer';

export interface ProofOfLearning {
  type: 'quiz_score' | 'solved_numerical_count' | 'written_answer' | 'diagram_labeling_result' | 'recall_result' | 'concept_explanation';
  description: string;
  score?: number;
  maxScore?: number;
  textProof?: string;
  timestamp: string;
  verified: boolean;
}

export interface MistakeItem {
  id: string;
  subject: string;
  chapter?: string;
  topic: string;
  concept: string;
  question: string;
  studentAnswer: string;
  correctAnswer: string;
  whyWrong: string;
  misconception?: string;
  mistakeType: MistakeCategory;
  date: string;
  repeats: number;
  lastCorrectAttempt?: string;
  nextReviewDate: string;
  mastered: boolean;
  confidenceAtAttempt?: number;
}

export interface TopicMastery {
  id: string;
  subject: string;
  chapter: string;
  topic: string;
  level: MasteryLevel;
  score: number; // 0 - 100
  accuracy: number; // percentage
  totalAttempts: number;
  successfulRecalls: number;
  lastPracticed?: string;
  nextReviewDate?: string;
  intervalDays: number;
  easeFactor: number;
  whyWeak?: string;
  recommendedAction?: string;
  relatedFormulas?: string[];
  mistakeCount: number;
}

export type ConfidenceLevel = 25 | 50 | 75 | 100;

export type QuestionType = 
  | 'mcq' 
  | 'short_answer' 
  | 'very_short_answer' 
  | 'fill_blanks' 
  | 'true_false' 
  | 'match_columns' 
  | 'numerical' 
  | 'diagram_labeling' 
  | 'long_answer';

export interface ExtendedQuizQuestion {
  id: string;
  question: string;
  type?: QuestionType;
  options?: string[];
  correctAnswer: string;
  explanation: string;
  whyCorrect?: string;
  whyIncorrect?: Record<string, string>;
  topic?: string;
  chapter?: string;
  subject?: string;
  concept?: string;
  diagramRef?: string;
  numericalDetails?: {
    given?: string;
    formula?: string;
    working?: string;
  };
  matchingPairs?: { left: string; right: string }[];
  diagramLabels?: { id: string; name: string; x: number; y: number }[];
}

export interface WrittenAnswerEvaluation {
  id: string;
  question: string;
  studentAnswer: string;
  subject: string;
  rubricName?: string;
  factualAccuracyScore: number; // 0-10
  requiredPointsFound: string[];
  missingPoints: string[];
  keyKeywordsFound: string[];
  missingKeywords: string[];
  structureClarityScore: number; // 0-10
  completenessScore: number; // 0-10
  estimatedMarks: number;
  maxMarks: number;
  feedback: string;
  modelAnswer: string;
  improvementTip: string;
  timestamp: string;
}

export interface ActionPlan {
  id: string;
  title: string;
  description: string;
  actions: {
    type: string;
    description: string;
    isDestructive?: boolean;
    payload?: any;
  }[];
  status: 'proposed' | 'confirmed' | 'cancelled' | 'executed';
  canUndo?: boolean;
  timestamp: number;
}

export interface RoutineTask {
  id: string;
  title: string;
  description: string;
  difficulty: 'E' | 'D' | 'C' | 'B' | 'A' | 'S';
  priority?: 'Low' | 'Medium' | 'High' | 'Critical';
  category?: 'Fixed-time' | 'Flexible' | 'Recurring' | 'Emergency' | 'Long-term';
  xpReward: number;
  penalty: number;
  statReward?: keyof UserStats;
  startTime?: string | null;
  endTime?: string | null;
  daysOfWeek: string[];
}

export interface UserProfile {
  level: number;
  rank: Rank;
  xp: number;
  xpNext: number;
  streak: number;
  trustScore: number;
  routineMemory: string;
  routines?: RoutineTask[];
  lastRoutineLoadDate?: string;
  stats: UserStats;
}

export interface MissionStep {
  id: string;
  title: string;
  completed: boolean;
}

export interface Mission {
  id: string;
  title: string;
  description: string;
  priority: 'Low' | 'Medium' | 'High' | 'Critical';
  difficulty: 'E' | 'D' | 'C' | 'B' | 'A' | 'S';
  xpReward: number;
  penalty: number;
  status: 'Pending' | 'Completed' | 'Failed';
  category: 'Fixed-time' | 'Flexible' | 'Recurring' | 'Emergency' | 'Long-term' | 'Study' | 'Practice' | 'Recall' | 'Written' | 'Revision' | 'Test' | 'Error-Fixing';
  statReward?: keyof UserStats;
  startTime?: string;
  endTime?: string;
  deadline?: string;
  dayOfWeek?: string;
  createdAt?: number;
  subject?: string;
  topic?: string;
  objective?: string;
  actionRequired?: string;
  expectedOutcome?: string;
  proofRequired?: boolean;
  proof?: ProofOfLearning;
  progress?: number;
  steps?: MissionStep[];
}

export interface AIFeedback {
  id: string;
  timestamp: number;
  message: string;
  burnoutRisk: 'Low' | 'Medium' | 'High';
  focusScore: number;
}

export type SyncStatus = 'synced' | 'syncing' | 'conflict' | 'error';

export interface ChatMessage {
  id: number | string;
  sender: 'user' | 'ai';
  text: string;
  date?: string;
  file?: {
    data: string;
    mimeType: string;
    name: string;
  };
  files?: Array<{
    data: string;
    mimeType: string;
    name: string;
  }>;
  imageUrl?: string;
  imageMeta?: {
    title?: string;
    model?: string;
    prompt?: string;
  };
  diagram?: any;
  diagramData?: any;
  flashcards?: any;
  stepByStep?: any;
  cheatsheet?: any;
  focusTimer?: any;
  actions?: string[];
  sources?: Array<{ title: string; uri: string }>;
  searchQueries?: string[];
}

export type SubjectKey = 'All' | 'Physics' | 'Chemistry' | 'Mathematics' | 'Biology' | 'History' | 'Geography' | 'Other';

export interface ChatSession {
  id: string;
  title: string;
  subject: Exclude<SubjectKey, 'All'>;
  preview: string;
  date: string;
  timestamp: number;
  isPinned: boolean;
  folder?: string | null;
  isBookmarked?: boolean;
  messages: ChatMessage[];
}


