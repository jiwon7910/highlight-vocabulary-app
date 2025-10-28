export interface Word {
  id: string;
  text: string;
  meaning: string;
  context?: string;
  difficulty: 'easy' | 'medium' | 'hard';
  status: 'new' | 'learning' | 'mastered' | 'difficult';
  createdAt: Date;
  lastReviewed?: Date;
  reviewCount: number;
  correctCount: number;
}

export interface Deck {
  id: string;
  name: string;
  description?: string;
  color: string;
  icon: string;
  words: Word[];
  createdAt: Date;
  lastStudied?: Date;
}

export interface StudySession {
  id: string;
  deckId: string;
  wordsStudied: string[];
  correctAnswers: number;
  totalQuestions: number;
  duration: number; // in minutes
  completedAt: Date;
}

export interface AppState {
  decks: Deck[];
  currentDeck?: Deck;
  studySession?: StudySession;
  settings: {
    dailyGoal: number;
    reminderTime: string;
    difficulty: 'easy' | 'medium' | 'hard';
  };
}
