import React, { useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import LevelSelector from '../components/common/LevelSelector.jsx';
import SessionCelebration from '../components/common/SessionCelebration.jsx';
import FocusGameView from '../components/games/FocusGameView.jsx';
import MemoryGameView from '../components/games/MemoryGameView.jsx';
import PatternGameView from '../components/games/PatternGameView.jsx';
import { GAMES } from '../constants/theme.js';
import { useApp } from '../context/AppContext.jsx';

export default function GamePlayPage() {
  const {
    state,
    currentUser,
    activeGameLaunch,
    setActiveView,
    recordGameCompletion,
  } = useApp();

  const gameId = activeGameLaunch?.gameId || 'memory';
  const [selectedLevel, setSelectedLevel] = useState(activeGameLaunch?.level || null);
  const [completionResult, setCompletionResult] = useState(null);
  const [runNonce, setRunNonce] = useState(0);

  const childId = currentUser?.linkedChildIds?.[0] || 'child-leo';
  const childProfile = state.children[childId];
  const progress = state.progressByChild[childId];
  const gameMeta = GAMES[gameId];
  const assignedLevel =
    childProfile?.assignedNext?.gameId === gameId ? childProfile.assignedNext.level : null;

  const handleStartLevel = (lvl) => {
    setSelectedLevel(lvl);
    setCompletionResult(null);
    setRunNonce((n) => n + 1);
  };

  const handleGameComplete = (metrics) => {
    const outcome = recordGameCompletion({
      childId,
      gameId,
      level: selectedLevel,
      ...metrics,
    });
    setCompletionResult(outcome);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => {
            if (selectedLevel) {
              setSelectedLevel(null);
              setCompletionResult(null);
            } else {
              setActiveView('dashboard');
            }
          }}
          className="inline-flex items-center gap-2 rounded-2xl border border-[#E2E8F0] bg-white px-4 py-2 text-sm font-semibold text-[#334155] hover:bg-[#F8FAFC]"
        >
          <ArrowLeft className="h-4 w-4" />
          <span>{selectedLevel ? `Back to ${gameMeta.title} Levels` : 'Back to Dashboard'}</span>
        </button>

        <div className="rounded-2xl bg-white px-4 py-2 text-sm font-semibold text-[#334155] border border-[#E2E8F0]">
          Skill Focus: <span className="font-bold text-[#1E293B]">{gameMeta.skillName}</span>
        </div>
      </div>

      {!selectedLevel && (
        <LevelSelector
          gameId={gameId}
          levelsState={progress?.levels?.[gameId]}
          assignedLevel={assignedLevel}
          onSelectLevel={handleStartLevel}
        />
      )}

      {selectedLevel && !completionResult && (
        <div key={`${gameId}-${selectedLevel}-${runNonce}`}>
          {gameId === 'memory' && (
            <MemoryGameView level={selectedLevel} onComplete={handleGameComplete} />
          )}
          {gameId === 'focus' && (
            <FocusGameView level={selectedLevel} onComplete={handleGameComplete} />
          )}
          {gameId === 'pattern' && (
            <PatternGameView level={selectedLevel} onComplete={handleGameComplete} />
          )}
        </div>
      )}

      {selectedLevel && completionResult && (
        <SessionCelebration
          gameId={gameId}
          level={selectedLevel}
          session={completionResult.completedSession}
          rewardsSummary={completionResult.rewardsSummary}
          onPlayNextLevel={(nextLvl) => handleStartLevel(nextLvl)}
          onReplay={() => handleStartLevel(selectedLevel)}
          onBackToLevels={() => {
            setSelectedLevel(null);
            setCompletionResult(null);
          }}
          onBackHome={() => setActiveView('dashboard')}
        />
      )}
    </div>
  );
}
