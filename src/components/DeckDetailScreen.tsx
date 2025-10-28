import React from 'react';
import { Deck } from '../types';
import { ArrowLeft, Play, BarChart3, Settings, BookOpen, Heart, Star, Clock } from 'lucide-react';

interface DeckDetailScreenProps {
  deck: Deck;
  onNavigate: (screen: string, deck?: Deck) => void;
  onUpdateDeck: (updates: Partial<Deck>) => void;
}

const DeckDetailScreen: React.FC<DeckDetailScreenProps> = ({ 
  deck, 
  onNavigate, 
  onUpdateDeck 
}) => {
  const masteredWords = deck.words.filter(word => word.status === 'mastered').length;
  const difficultWords = deck.words.filter(word => word.status === 'difficult').length;
  const learningWords = deck.words.filter(word => word.status === 'learning').length;
  const newWords = deck.words.filter(word => word.status === 'new').length;

  const deckProgress = deck.words.length > 0 
    ? Math.round((masteredWords + (difficultWords * 0.5)) / deck.words.length * 100)
    : 0;

  const dueCards = deck.words.filter(word => {
    if (word.status === 'mastered') return false;
    if (!word.lastReviewed) return true;
    const daysSinceReview = (Date.now() - word.lastReviewed.getTime()) / (1000 * 60 * 60 * 24);
    return daysSinceReview >= 1;
  }).length;

  const CircularProgress: React.FC<{ percentage: number; size?: number }> = ({ 
    percentage, 
    size = 100 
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
            strokeWidth="6"
          />
          <circle
            className="progress"
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke="#3b82f6"
            strokeWidth="6"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
          />
        </svg>
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="text-center">
            <div className="text-lg font-bold text-gray-900">{percentage}%</div>
          </div>
        </div>
      </div>
    );
  };

  const StatCard: React.FC<{ 
    title: string; 
    value: number; 
    icon: React.ReactNode; 
    color: string;
  }> = ({ title, value, icon, color }) => (
    <div className="bg-white rounded-xl p-4 shadow-sm">
      <div className="flex items-center justify-between mb-2">
        <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${color}`}>
          {icon}
        </div>
        <span className="text-2xl font-bold text-gray-900">{value}</span>
      </div>
      <p className="text-sm text-gray-600">{title}</p>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="flex items-center justify-between">
          <button 
            className="p-2 hover:bg-gray-100 rounded-lg"
            onClick={() => onNavigate('home')}
          >
            <ArrowLeft size={24} />
          </button>
          <h1 className="text-lg font-semibold text-gray-900">{deck.name}</h1>
          <button className="p-2 hover:bg-gray-100 rounded-lg">
            <Settings size={20} />
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div className="p-6">
        {/* Deck Info */}
        <div className="bg-white rounded-2xl p-6 mb-6 shadow-sm">
          <div className="flex items-center gap-4 mb-6">
            <div 
              className="w-16 h-16 rounded-2xl flex items-center justify-center text-white"
              style={{ backgroundColor: deck.color }}
            >
              <BookOpen size={32} />
            </div>
            <div className="flex-1">
              <h2 className="text-xl font-bold text-gray-900 mb-1">{deck.name}</h2>
              {deck.description && (
                <p className="text-gray-600">{deck.description}</p>
              )}
              <div className="flex items-center gap-4 mt-2 text-sm text-gray-500">
                <span>{deck.words.length} 단어</span>
                <span>•</span>
                <span>{deckProgress}% 완료</span>
                {dueCards > 0 && (
                  <>
                    <span>•</span>
                    <span className="text-blue-600 font-medium">{dueCards}개 복습 필요</span>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* Progress Circle */}
          <div className="flex items-center justify-center mb-6">
            <CircularProgress percentage={deckProgress} size={120} />
          </div>

          {/* Action Buttons */}
          <div className="flex gap-3">
            <button 
              className="btn btn-primary flex-1"
              onClick={() => onNavigate('study', deck)}
              disabled={deck.words.length === 0}
            >
              <Play size={20} className="mr-2" />
              학습 시작
            </button>
            <button 
              className="btn btn-secondary"
              onClick={() => onNavigate('statistics')}
            >
              <BarChart3 size={20} />
            </button>
          </div>
        </div>

        {/* Statistics Grid */}
        <div className="grid grid-cols-2 gap-4 mb-6">
          <StatCard
            title="완전히 외움"
            value={masteredWords}
            icon={<Heart size={16} className="text-white" />}
            color="bg-red-500"
          />
          <StatCard
            title="어려운 단어"
            value={difficultWords}
            icon={<Star size={16} className="text-white" />}
            color="bg-yellow-500"
          />
          <StatCard
            title="학습 중"
            value={learningWords}
            icon={<Clock size={16} className="text-white" />}
            color="bg-blue-500"
          />
          <StatCard
            title="새로운 단어"
            value={newWords}
            icon={<BookOpen size={16} className="text-white" />}
            color="bg-green-500"
          />
        </div>

        {/* Recent Words */}
        <div className="bg-white rounded-2xl p-6 shadow-sm">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">최근 추가된 단어</h3>
          {deck.words.length === 0 ? (
            <div className="text-center py-8">
              <BookOpen size={48} className="mx-auto text-gray-300 mb-4" />
              <p className="text-gray-500">아직 단어가 없습니다</p>
            </div>
          ) : (
            <div className="space-y-3">
              {deck.words
                .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
                .slice(0, 5)
                .map(word => (
                  <div key={word.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div className="flex-1">
                      <div className="font-medium text-gray-900">{word.text}</div>
                      {word.meaning && (
                        <div className="text-sm text-gray-600">{word.meaning}</div>
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      {word.status === 'mastered' && (
                        <Heart size={16} className="text-red-500" />
                      )}
                      {word.status === 'difficult' && (
                        <Star size={16} className="text-yellow-500" />
                      )}
                      <span className={`text-xs px-2 py-1 rounded-full ${
                        word.status === 'mastered' ? 'bg-red-100 text-red-600' :
                        word.status === 'difficult' ? 'bg-yellow-100 text-yellow-600' :
                        word.status === 'learning' ? 'bg-blue-100 text-blue-600' :
                        'bg-gray-100 text-gray-600'
                      }`}>
                        {word.status === 'mastered' ? '완료' :
                         word.status === 'difficult' ? '어려움' :
                         word.status === 'learning' ? '학습중' : '새로운'}
                      </span>
                    </div>
                  </div>
                ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default DeckDetailScreen;
