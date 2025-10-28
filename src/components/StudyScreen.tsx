import React, { useState, useEffect } from 'react';
import { Deck, Word } from '../types';
import { ArrowLeft, X, RotateCcw, Check, Heart, Star, Volume2 } from 'lucide-react';

interface StudyScreenProps {
  deck: Deck;
  onNavigate: (screen: string, deck?: Deck) => void;
  onUpdateWord: (wordId: string, updates: Partial<Word>) => void;
}

const StudyScreen: React.FC<StudyScreenProps> = ({ deck, onNavigate, onUpdateWord }) => {
  const [currentWordIndex, setCurrentWordIndex] = useState(0);
  const [showAnswer, setShowAnswer] = useState(false);
  const [studyMode, setStudyMode] = useState<'all' | 'due' | 'difficult'>('all');
  const [completedWords, setCompletedWords] = useState<Set<string>>(new Set());
  const [sessionStats, setSessionStats] = useState({
    correct: 0,
    incorrect: 0,
    total: 0
  });

  // 필터링된 단어 목록
  const filteredWords = React.useMemo(() => {
    let words = deck.words;
    
    switch (studyMode) {
      case 'due':
        words = words.filter(word => {
          if (word.status === 'mastered') return false;
          if (!word.lastReviewed) return true;
          const daysSinceReview = (Date.now() - word.lastReviewed.getTime()) / (1000 * 60 * 60 * 24);
          return daysSinceReview >= 1;
        });
        break;
      case 'difficult':
        words = words.filter(word => word.status === 'difficult');
        break;
      default:
        words = words.filter(word => word.status !== 'mastered');
        break;
    }
    
    return words;
  }, [deck.words, studyMode]);

  const currentWord = filteredWords[currentWordIndex];
  const progress = filteredWords.length > 0 ? ((currentWordIndex + 1) / filteredWords.length) * 100 : 0;

  useEffect(() => {
    if (filteredWords.length === 0) {
      // 학습할 단어가 없으면 덱 상세 화면으로 돌아가기
      onNavigate('deck-detail', deck);
    }
  }, [filteredWords.length, onNavigate, deck]);

  const handleAnswer = (isCorrect: boolean) => {
    if (!currentWord) return;

    const newStats = {
      ...sessionStats,
      total: sessionStats.total + 1,
      correct: isCorrect ? sessionStats.correct + 1 : sessionStats.correct,
      incorrect: isCorrect ? sessionStats.incorrect : sessionStats.incorrect + 1
    };
    setSessionStats(newStats);

    // 단어 상태 업데이트
    const updates: Partial<Word> = {
      lastReviewed: new Date(),
      reviewCount: currentWord.reviewCount + 1,
      correctCount: isCorrect ? currentWord.correctCount + 1 : currentWord.correctCount,
    };

    if (isCorrect) {
      // 정답인 경우 상태 업데이트
      if (currentWord.status === 'new') {
        updates.status = 'learning';
      } else if (currentWord.status === 'learning' && currentWord.correctCount >= 2) {
        updates.status = 'mastered';
      }
    } else {
      // 오답인 경우 어려운 단어로 표시
      updates.status = 'difficult';
    }

    onUpdateWord(currentWord.id, updates);
    setCompletedWords(prev => new Set([...prev, currentWord.id]));

    // 다음 단어로 이동
    if (currentWordIndex < filteredWords.length - 1) {
      setCurrentWordIndex(prev => prev + 1);
      setShowAnswer(false);
    } else {
      // 모든 단어 완료
      setShowAnswer(true);
    }
  };

  const handleNext = () => {
    if (currentWordIndex < filteredWords.length - 1) {
      setCurrentWordIndex(prev => prev + 1);
      setShowAnswer(false);
    } else {
      // 학습 완료
      onNavigate('deck-detail', deck);
    }
  };

  const handleRestart = () => {
    setCurrentWordIndex(0);
    setShowAnswer(false);
    setCompletedWords(new Set());
    setSessionStats({ correct: 0, incorrect: 0, total: 0 });
  };

  const speakText = (text: string) => {
    if ('speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'en-US';
      speechSynthesis.speak(utterance);
    }
  };

  if (filteredWords.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <Check size={32} className="text-green-500" />
          </div>
          <h2 className="text-xl font-semibold text-gray-900 mb-2">학습할 단어가 없습니다</h2>
          <p className="text-gray-600 mb-6">모든 단어를 완료했거나 복습할 단어가 없습니다.</p>
          <button
            className="btn btn-primary"
            onClick={() => onNavigate('deck-detail', deck)}
          >
            덱으로 돌아가기
          </button>
        </div>
      </div>
    );
  }

  if (currentWordIndex >= filteredWords.length) {
    // 학습 완료 화면
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="bg-white rounded-2xl p-8 max-w-md w-full mx-4 shadow-lg">
          <div className="text-center">
            <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <Check size={40} className="text-green-500" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-4">학습 완료!</h2>
            <div className="space-y-3 mb-8">
              <div className="flex justify-between">
                <span className="text-gray-600">정답률</span>
                <span className="font-semibold">
                  {sessionStats.total > 0 
                    ? Math.round((sessionStats.correct / sessionStats.total) * 100)
                    : 0}%
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">학습한 단어</span>
                <span className="font-semibold">{sessionStats.total}개</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">정답</span>
                <span className="font-semibold text-green-600">{sessionStats.correct}개</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">오답</span>
                <span className="font-semibold text-red-600">{sessionStats.incorrect}개</span>
              </div>
            </div>
            <div className="flex gap-3">
              <button
                className="btn btn-secondary flex-1"
                onClick={handleRestart}
              >
                다시 학습
              </button>
              <button
                className="btn btn-primary flex-1"
                onClick={() => onNavigate('deck-detail', deck)}
              >
                덱으로 돌아가기
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="flex items-center justify-between">
          <button 
            className="p-2 hover:bg-gray-100 rounded-lg"
            onClick={() => onNavigate('deck-detail', deck)}
          >
            <ArrowLeft size={24} />
          </button>
          <div className="text-center">
            <h1 className="text-lg font-semibold text-gray-900">
              {studyMode === 'all' ? '전체 학습' :
               studyMode === 'due' ? '복습' : '어려운 단어'}
            </h1>
            <p className="text-sm text-gray-500">
              {currentWordIndex + 1} / {filteredWords.length}
            </p>
          </div>
          <button className="p-2 hover:bg-gray-100 rounded-lg">
            <X size={20} />
          </button>
        </div>
        
        {/* Progress Bar */}
        <div className="mt-4">
          <div className="progress-bar">
            <div 
              className="progress-fill"
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="p-6">
        <div className="bg-white rounded-2xl p-8 shadow-sm min-h-[400px] flex flex-col justify-center">
          {currentWord && (
            <>
              {/* Word Display */}
              <div className="text-center mb-8">
                <div className="flex items-center justify-center gap-3 mb-4">
                  <h2 className="text-3xl font-bold text-gray-900">{currentWord.text}</h2>
                  <button
                    className="p-2 hover:bg-gray-100 rounded-lg"
                    onClick={() => speakText(currentWord.text)}
                  >
                    <Volume2 size={20} className="text-gray-500" />
                  </button>
                </div>
                
                {showAnswer && (
                  <div className="space-y-4">
                    {currentWord.meaning && (
                      <div className="text-lg text-gray-700 bg-gray-50 rounded-lg p-4">
                        {currentWord.meaning}
                      </div>
                    )}
                    {currentWord.context && (
                      <div className="text-sm text-gray-600 italic">
                        "{currentWord.context}"
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Action Buttons */}
              {!showAnswer ? (
                <div className="text-center">
                  <button
                    className="btn btn-primary w-full mb-4"
                    onClick={() => setShowAnswer(true)}
                  >
                    답 보기
                  </button>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="text-center mb-6">
                    <p className="text-gray-600 mb-4">이 단어를 얼마나 잘 알고 있나요?</p>
                  </div>
                  
                  <div className="flex gap-3">
                    <button
                      className="btn btn-danger flex-1"
                      onClick={() => handleAnswer(false)}
                    >
                      <X size={20} className="mr-2" />
                      어려움
                    </button>
                    <button
                      className="btn btn-secondary flex-1"
                      onClick={() => {
                        setShowAnswer(false);
                        handleNext();
                      }}
                    >
                      <RotateCcw size={20} className="mr-2" />
                      다시 보기
                    </button>
                    <button
                      className="btn btn-success flex-1"
                      onClick={() => handleAnswer(true)}
                    >
                      <Check size={20} className="mr-2" />
                      완벽함
                    </button>
                  </div>
                </div>
              )}
            </>
          )}
        </div>

        {/* Study Mode Selector */}
        <div className="mt-6 bg-white rounded-xl p-4 shadow-sm">
          <h3 className="text-sm font-medium text-gray-700 mb-3">학습 모드</h3>
          <div className="flex gap-2">
            {[
              { key: 'all', label: '전체', count: deck.words.filter(w => w.status !== 'mastered').length },
              { key: 'due', label: '복습', count: deck.words.filter(w => {
                if (w.status === 'mastered') return false;
                if (!w.lastReviewed) return true;
                const daysSinceReview = (Date.now() - w.lastReviewed.getTime()) / (1000 * 60 * 60 * 24);
                return daysSinceReview >= 1;
              }).length },
              { key: 'difficult', label: '어려운', count: deck.words.filter(w => w.status === 'difficult').length }
            ].map(mode => (
              <button
                key={mode.key}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  studyMode === mode.key
                    ? 'bg-blue-100 text-blue-700'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
                onClick={() => {
                  setStudyMode(mode.key as any);
                  setCurrentWordIndex(0);
                  setShowAnswer(false);
                }}
              >
                {mode.label} ({mode.count})
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default StudyScreen;
