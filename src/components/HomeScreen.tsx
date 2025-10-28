import React from 'react';
import { AppState, Deck } from '../types';
import { Home, Plus, Search, BarChart3, BookOpen, Heart, Star } from 'lucide-react';

interface HomeScreenProps {
  appState: AppState;
  onNavigate: (screen: string, deck?: Deck) => void;
  onUpdateAppState: (updates: Partial<AppState>) => void;
}

const HomeScreen: React.FC<HomeScreenProps> = ({ appState, onNavigate }) => {
  const currentTime = new Date().toLocaleTimeString('ko-KR', { 
    hour: 'numeric', 
    minute: '2-digit',
    hour12: true 
  });

  // 전체 학습률 계산 (하트와 별표 반영)
  const totalWords = appState.decks.reduce((sum, deck) => sum + deck.words.length, 0);
  const masteredWords = appState.decks.reduce((sum, deck) => 
    sum + deck.words.filter(word => word.status === 'mastered').length, 0
  );
  const difficultWords = appState.decks.reduce((sum, deck) => 
    sum + deck.words.filter(word => word.status === 'difficult').length, 0
  );
  
  // 학습률 계산 (완전히 외운 단어 + 어려운 단어의 50%)
  const learningProgress = totalWords > 0 
    ? Math.round((masteredWords + (difficultWords * 0.5)) / totalWords * 100)
    : 0;

  // 복습해야 할 카드 수 계산
  const dueCards = appState.decks.reduce((sum, deck) => 
    sum + deck.words.filter(word => {
      if (word.status === 'mastered') return false;
      if (!word.lastReviewed) return true;
      const daysSinceReview = (Date.now() - word.lastReviewed.getTime()) / (1000 * 60 * 60 * 24);
      return daysSinceReview >= 1; // 1일 이상 지난 경우
    }).length, 0
  );

  const CircularProgress: React.FC<{ percentage: number; size?: number }> = ({ 
    percentage, 
    size = 120 
  }) => {
    const radius = (size - 16) / 2;
    const circumference = 2 * Math.PI * radius;
    const strokeDashoffset = circumference - (percentage / 100) * circumference;

    return (
      <div className="circular-progress" style={{ width: size, height: size }}>
        <svg width={size} height={size}>
          <circle
            className="bg"
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke="#e2e8f0"
            strokeWidth="8"
          />
          <circle
            className="progress"
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke="#3b82f6"
            strokeWidth="8"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
          />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="text-center">
            <div className="text-2xl font-bold text-gray-900">{percentage}%</div>
            <div className="text-sm text-gray-500">memorized</div>
          </div>
        </div>
      </div>
    );
  };

  const DeckCard: React.FC<{ deck: Deck }> = ({ deck }) => {
    const deckProgress = deck.words.length > 0 
      ? Math.round((deck.words.filter(w => w.status === 'mastered').length + 
                   deck.words.filter(w => w.status === 'difficult').length * 0.5) / 
                   deck.words.length * 100)
      : 0;

    const dueCardsInDeck = deck.words.filter(word => {
      if (word.status === 'mastered') return false;
      if (!word.lastReviewed) return true;
      const daysSinceReview = (Date.now() - word.lastReviewed.getTime()) / (1000 * 60 * 60 * 24);
      return daysSinceReview >= 1;
    }).length;

    return (
      <div 
        className="card p-4 cursor-pointer hover:shadow-lg transition-all duration-200"
        onClick={() => onNavigate('deck-detail', deck)}
      >
        <div className="flex items-center gap-4">
          <div 
            className="w-12 h-12 rounded-xl flex items-center justify-center text-white"
            style={{ backgroundColor: deck.color }}
          >
            <BookOpen size={24} />
          </div>
          <div className="flex-1">
            <h3 className="font-semibold text-gray-900 mb-1">{deck.name}</h3>
            <div className="flex items-center gap-2 text-sm text-gray-500">
              <span>{deck.words.length} Cards</span>
              {dueCardsInDeck > 0 && (
                <span className="text-blue-600 font-medium">{dueCardsInDeck} Due</span>
              )}
            </div>
          </div>
          <div className="text-right">
            <div className="text-lg font-bold text-gray-900">{deckProgress}%</div>
            <div className="text-xs text-gray-500">progress</div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="text-sm text-gray-500">{currentTime}</div>
          <h1 className="text-xl font-bold text-gray-900">하이라이트 단어장</h1>
          <div className="w-6" /> {/* Spacer */}
        </div>
      </div>

      {/* Main Content */}
      <div className="px-6 py-6">
        {/* Progress Section */}
        <div className="bg-white rounded-2xl p-6 mb-6 shadow-sm">
          <div className="flex items-center justify-between mb-6">
            <div className="flex-1">
              <h2 className="text-lg font-semibold text-gray-900 mb-2">학습 진행률</h2>
              <div className="flex items-center gap-4">
                <CircularProgress percentage={learningProgress} />
                <div className="flex-1">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm text-gray-600">Cards {totalWords}</span>
                    <span className="text-sm text-blue-600 font-medium">
                      Due cards {dueCards}
                    </span>
                  </div>
                  <div className="flex items-center gap-4 text-sm text-gray-500">
                    <div className="flex items-center gap-1">
                      <Heart size={16} className="text-red-500" />
                      <span>{masteredWords} mastered</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Star size={16} className="text-yellow-500" />
                      <span>{difficultWords} difficult</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
          <button 
            className="btn btn-primary w-full"
            onClick={() => onNavigate('study')}
          >
            LEARN
          </button>
        </div>

        {/* Decks Section */}
        <div className="mb-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">단어장</h2>
          <div className="space-y-3">
            {appState.decks.length === 0 ? (
              <div className="text-center py-12">
                <BookOpen size={48} className="mx-auto text-gray-300 mb-4" />
                <p className="text-gray-500 mb-4">아직 단어장이 없습니다</p>
                <p className="text-sm text-gray-400">하단의 + 버튼을 눌러 단어를 추가해보세요</p>
              </div>
            ) : (
              appState.decks.map(deck => (
                <DeckCard key={deck.id} deck={deck} />
              ))
            )}
          </div>
        </div>
      </div>

      {/* Bottom Navigation */}
      <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-gray-200 px-6 py-4">
        <div className="flex items-center justify-between">
          <button 
            className="flex flex-col items-center gap-1 text-blue-600"
            onClick={() => onNavigate('home')}
          >
            <Home size={24} />
            <span className="text-xs font-medium">Home</span>
          </button>
          
          <button 
            className="flex flex-col items-center gap-1 text-gray-400"
            onClick={() => onNavigate('statistics')}
          >
            <BarChart3 size={24} />
            <span className="text-xs font-medium">Statistics</span>
          </button>
          
          <button 
            className="w-14 h-14 bg-blue-600 rounded-full flex items-center justify-center text-white shadow-lg hover:bg-blue-700 transition-colors"
            onClick={() => onNavigate('camera')}
          >
            <Plus size={24} />
          </button>
          
          <button className="flex flex-col items-center gap-1 text-gray-400">
            <Search size={24} />
            <span className="text-xs font-medium">Search</span>
          </button>
          
          <div className="w-6" /> {/* Spacer */}
        </div>
      </div>
    </div>
  );
};

export default HomeScreen;
