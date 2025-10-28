import React from 'react';
import { AppState } from '../types';
import { ArrowLeft, Calendar, Target, TrendingUp, Award, Clock } from 'lucide-react';

interface StatisticsScreenProps {
  appState: AppState;
  onNavigate: (screen: string, deck?: any) => void;
}

const StatisticsScreen: React.FC<StatisticsScreenProps> = ({ appState, onNavigate }) => {
  // 전체 통계 계산
  const totalWords = appState.decks.reduce((sum, deck) => sum + deck.words.length, 0);
  const masteredWords = appState.decks.reduce((sum, deck) => 
    sum + deck.words.filter(word => word.status === 'mastered').length, 0
  );
  const difficultWords = appState.decks.reduce((sum, deck) => 
    sum + deck.words.filter(word => word.status === 'difficult').length, 0
  );
  const learningWords = appState.decks.reduce((sum, deck) => 
    sum + deck.words.filter(word => word.status === 'learning').length, 0
  );

  // 학습률 계산 (완전히 외운 단어 + 어려운 단어의 50%)
  const learningProgress = totalWords > 0 
    ? Math.round((masteredWords + (difficultWords * 0.5)) / totalWords * 100)
    : 0;

  // 최근 7일간의 학습 활동 (임시 데이터)
  const recentActivity = [
    { date: '2024-01-15', cards: 16 },
    { date: '2024-01-14', cards: 12 },
    { date: '2024-01-13', cards: 8 },
    { date: '2024-01-12', cards: 20 },
    { date: '2024-01-11', cards: 15 },
    { date: '2024-01-10', cards: 18 },
    { date: '2024-01-09', cards: 14 },
  ];

  const todayCards = recentActivity[0]?.cards || 0;
  const averageCards = Math.round(recentActivity.reduce((sum, day) => sum + day.cards, 0) / recentActivity.length);
  const maxCards = Math.max(...recentActivity.map(day => day.cards));
  const maxCardsDate = recentActivity.find(day => day.cards === maxCards)?.date;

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

  const StatCard: React.FC<{ 
    title: string; 
    value: string | number; 
    subtitle?: string;
    icon: React.ReactNode; 
    color: string;
    trend?: 'up' | 'down' | 'neutral';
  }> = ({ title, value, subtitle, icon, color, trend }) => (
    <div className="bg-white rounded-xl p-4 shadow-sm">
      <div className="flex items-center justify-between mb-2">
        <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${color}`}>
          {icon}
        </div>
        {trend && (
          <div className={`flex items-center gap-1 text-sm ${
            trend === 'up' ? 'text-green-600' : 
            trend === 'down' ? 'text-red-600' : 'text-gray-500'
          }`}>
            <TrendingUp size={16} className={trend === 'down' ? 'rotate-180' : ''} />
            <span>+12%</span>
          </div>
        )}
      </div>
      <div className="text-2xl font-bold text-gray-900 mb-1">{value}</div>
      <p className="text-sm text-gray-600">{title}</p>
      {subtitle && <p className="text-xs text-gray-500 mt-1">{subtitle}</p>}
    </div>
  );

  const HeatmapDay: React.FC<{ cards: number; date: string }> = ({ cards, date }) => {
    const intensity = Math.min(cards / 20, 1); // 최대 20개 기준으로 강도 계산
    const bgColor = intensity === 0 ? 'bg-gray-100' :
                   intensity < 0.25 ? 'bg-blue-100' :
                   intensity < 0.5 ? 'bg-blue-200' :
                   intensity < 0.75 ? 'bg-blue-300' : 'bg-blue-400';

    return (
      <div 
        className={`w-4 h-4 rounded-sm ${bgColor} cursor-pointer hover:opacity-80`}
        title={`${date}: ${cards} cards`}
      />
    );
  };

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
          <h1 className="text-lg font-semibold text-gray-900">통계</h1>
          <div className="w-10" /> {/* Spacer */}
        </div>
      </div>

      {/* Main Content */}
      <div className="p-6">
        {/* Overall Progress */}
        <div className="bg-white rounded-2xl p-6 mb-6 shadow-sm">
          <div className="flex items-center justify-center mb-6">
            <CircularProgress percentage={learningProgress} />
          </div>
          <div className="text-center">
            <h2 className="text-lg font-semibold text-gray-900 mb-2">전체 학습률</h2>
            <p className="text-sm text-gray-600">
              완전히 외운 단어와 어려운 단어를 반영한 학습률입니다
            </p>
          </div>
        </div>

        {/* Statistics Grid */}
        <div className="grid grid-cols-2 gap-4 mb-6">
          <StatCard
            title="오늘 학습"
            value={todayCards}
            subtitle="cards"
            icon={<Target size={16} className="text-white" />}
            color="bg-blue-500"
            trend="up"
          />
          <StatCard
            title="평균 학습량"
            value={averageCards}
            subtitle="cards/day"
            icon={<Clock size={16} className="text-white" />}
            color="bg-green-500"
          />
          <StatCard
            title="최고 기록"
            value={maxCards}
            subtitle={maxCardsDate}
            icon={<Award size={16} className="text-white" />}
            color="bg-yellow-500"
          />
          <StatCard
            title="총 단어 수"
            value={totalWords}
            subtitle="words"
            icon={<Calendar size={16} className="text-white" />}
            color="bg-purple-500"
          />
        </div>

        {/* Learning Activity Heatmap */}
        <div className="bg-white rounded-2xl p-6 shadow-sm mb-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">최근 7일 학습 활동</h3>
          <div className="space-y-4">
            <div className="flex gap-1 justify-end">
              {recentActivity.map((day, index) => (
                <HeatmapDay key={index} cards={day.cards} date={day.date} />
              ))}
            </div>
            <div className="flex items-center justify-between text-sm text-gray-500">
              <span>Less</span>
              <div className="flex gap-1">
                <div className="w-3 h-3 bg-gray-100 rounded-sm"></div>
                <div className="w-3 h-3 bg-blue-100 rounded-sm"></div>
                <div className="w-3 h-3 bg-blue-200 rounded-sm"></div>
                <div className="w-3 h-3 bg-blue-300 rounded-sm"></div>
                <div className="w-3 h-3 bg-blue-400 rounded-sm"></div>
              </div>
              <span>More</span>
            </div>
          </div>
        </div>

        {/* Word Status Breakdown */}
        <div className="bg-white rounded-2xl p-6 shadow-sm mb-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">단어 상태별 분포</h3>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-4 h-4 bg-red-500 rounded"></div>
                <span className="text-gray-700">완전히 외움</span>
              </div>
              <span className="font-semibold">{masteredWords}개</span>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-4 h-4 bg-yellow-500 rounded"></div>
                <span className="text-gray-700">어려운 단어</span>
              </div>
              <span className="font-semibold">{difficultWords}개</span>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-4 h-4 bg-blue-500 rounded"></div>
                <span className="text-gray-700">학습 중</span>
              </div>
              <span className="font-semibold">{learningWords}개</span>
            </div>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-4 h-4 bg-gray-400 rounded"></div>
                <span className="text-gray-700">새로운 단어</span>
              </div>
              <span className="font-semibold">
                {totalWords - masteredWords - difficultWords - learningWords}개
              </span>
            </div>
          </div>
        </div>

        {/* Deck Performance */}
        <div className="bg-white rounded-2xl p-6 shadow-sm">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">단어장별 성과</h3>
          <div className="space-y-3">
            {appState.decks.map(deck => {
              const deckMastered = deck.words.filter(w => w.status === 'mastered').length;
              const deckProgress = deck.words.length > 0 
                ? Math.round((deckMastered + (deck.words.filter(w => w.status === 'difficult').length * 0.5)) / deck.words.length * 100)
                : 0;

              return (
                <div key={deck.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div className="flex items-center gap-3">
                    <div 
                      className="w-8 h-8 rounded-lg flex items-center justify-center text-white"
                      style={{ backgroundColor: deck.color }}
                    >
                      <Calendar size={16} />
                    </div>
                    <div>
                      <div className="font-medium text-gray-900">{deck.name}</div>
                      <div className="text-sm text-gray-500">{deck.words.length} 단어</div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-lg font-bold text-gray-900">{deckProgress}%</div>
                    <div className="text-sm text-gray-500">{deckMastered} 완료</div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

export default StatisticsScreen;
