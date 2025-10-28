import React, { useState, useEffect } from 'react';
import { AppState, Deck } from './types';
import { loadAppState, saveAppState } from './utils/storage';
import { initializeSampleData } from './utils/sampleData';
import HomeScreen from './components/HomeScreen';
import CameraScreen from './components/CameraScreen';
import DeckDetailScreen from './components/DeckDetailScreen';
import StudyScreen from './components/StudyScreen';
import StatisticsScreen from './components/StatisticsScreen';

type Screen = 'home' | 'camera' | 'deck-detail' | 'study' | 'statistics';

function App() {
  const [appState, setAppState] = useState<AppState>(() => {
    // 샘플 데이터 초기화
    initializeSampleData();
    return loadAppState();
  });
  const [currentScreen, setCurrentScreen] = useState<Screen>('home');
  const [selectedDeck, setSelectedDeck] = useState<Deck | null>(null);

  useEffect(() => {
    saveAppState(appState);
  }, [appState]);

  const updateAppState = (updates: Partial<AppState>) => {
    setAppState(prev => ({ ...prev, ...updates }));
  };

  const navigateToScreen = (screen: Screen, deck?: Deck) => {
    setCurrentScreen(screen);
    if (deck) {
      setSelectedDeck(deck);
    }
  };

  const renderCurrentScreen = () => {
    switch (currentScreen) {
      case 'home':
        return (
          <HomeScreen
            appState={appState}
            onNavigate={navigateToScreen}
            onUpdateAppState={updateAppState}
          />
        );
      case 'camera':
        return (
          <CameraScreen
            onNavigate={navigateToScreen}
            onAddWords={(words) => {
              // 새 덱 생성 또는 기존 덱에 단어 추가
              const newDeck: Deck = {
                id: `deck-${Date.now()}`,
                name: '새 단어장',
                description: '카메라로 추가한 단어들',
                color: '#3b82f6',
                icon: 'BookOpen',
                words: words,
                createdAt: new Date(),
              };
              
              updateAppState({
                decks: [...appState.decks, newDeck]
              });
            }}
          />
        );
      case 'deck-detail':
        return selectedDeck ? (
          <DeckDetailScreen
            deck={selectedDeck}
            onNavigate={navigateToScreen}
            onUpdateDeck={(updates) => {
              updateAppState({
                decks: appState.decks.map(d => 
                  d.id === selectedDeck.id ? { ...d, ...updates } : d
                )
              });
            }}
          />
        ) : null;
      case 'study':
        return selectedDeck ? (
          <StudyScreen
            deck={selectedDeck}
            onNavigate={navigateToScreen}
            onUpdateWord={(wordId, updates) => {
              updateAppState({
                decks: appState.decks.map(d => 
                  d.id === selectedDeck.id 
                    ? {
                        ...d,
                        words: d.words.map(w => 
                          w.id === wordId ? { ...w, ...updates } : w
                        )
                      }
                    : d
                )
              });
            }}
          />
        ) : null;
      case 'statistics':
        return (
          <StatisticsScreen
            appState={appState}
            onNavigate={navigateToScreen}
          />
        );
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-white">
      {renderCurrentScreen()}
    </div>
  );
}

export default App;
