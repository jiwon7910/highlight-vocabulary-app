import { AppState, Deck, Word } from '../types';

const STORAGE_KEY = 'highlight-vocabulary-app';

export const loadAppState = (): AppState => {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      // Convert date strings back to Date objects
      parsed.decks = parsed.decks.map((deck: any) => ({
        ...deck,
        createdAt: new Date(deck.createdAt),
        lastStudied: deck.lastStudied ? new Date(deck.lastStudied) : undefined,
        words: deck.words.map((word: any) => ({
          ...word,
          createdAt: new Date(word.createdAt),
          lastReviewed: word.lastReviewed ? new Date(word.lastReviewed) : undefined,
        })),
      }));
      return parsed;
    }
  } catch (error) {
    console.error('Failed to load app state:', error);
  }
  
  return {
    decks: [],
    settings: {
      dailyGoal: 20,
      reminderTime: '20:00',
      difficulty: 'medium',
    },
  };
};

export const saveAppState = (state: AppState): void => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (error) {
    console.error('Failed to save app state:', error);
  }
};

export const addDeck = (deck: Deck): void => {
  const state = loadAppState();
  state.decks.push(deck);
  saveAppState(state);
};

export const updateDeck = (deckId: string, updates: Partial<Deck>): void => {
  const state = loadAppState();
  const deckIndex = state.decks.findIndex(d => d.id === deckId);
  if (deckIndex !== -1) {
    state.decks[deckIndex] = { ...state.decks[deckIndex], ...updates };
    saveAppState(state);
  }
};

export const addWordToDeck = (deckId: string, word: Word): void => {
  const state = loadAppState();
  const deckIndex = state.decks.findIndex(d => d.id === deckId);
  if (deckIndex !== -1) {
    state.decks[deckIndex].words.push(word);
    saveAppState(state);
  }
};

export const updateWord = (deckId: string, wordId: string, updates: Partial<Word>): void => {
  const state = loadAppState();
  const deckIndex = state.decks.findIndex(d => d.id === deckId);
  if (deckIndex !== -1) {
    const wordIndex = state.decks[deckIndex].words.findIndex(w => w.id === wordId);
    if (wordIndex !== -1) {
      state.decks[deckIndex].words[wordIndex] = { 
        ...state.decks[deckIndex].words[wordIndex], 
        ...updates 
      };
      saveAppState(state);
    }
  }
};
