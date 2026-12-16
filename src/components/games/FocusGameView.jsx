import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight, CheckCircle2, Clock, Sparkles } from 'lucide-react';
import { evaluateFocusTap, generateFocusLevel } from '../../engines/focusGameEngine.js';
import { soundService } from '../../services/soundService.js';
import VisualToken from './VisualToken.jsx';

function formatElapsed(sec) {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export default function FocusGameView({ level, onComplete }) {
  const [levelData, setLevelData] = useState(() => generateFocusLevel(level));
  const [roundIdx, setRoundIdx] = useState(0);
  const [foundTileIds, setFoundTileIds] = useState([]);
  const [gentleTriedIds, setGentleTriedIds] = useState([]);
  const [feedbackMsg, setFeedbackMsg] = useState('Take a calm look and tap every matching target.');
  const [totalTaps, setTotalTaps] = useState(0);
  const [firstTryRoundScore, setFirstTryRoundScore] = useState(0);
  const [completedRoundsCount, setCompletedRoundsCount] = useState(0);
  const [hadDistractorThisRound, setHadDistractorThisRound] = useState(false);
  const [showOptionalTimer, setShowOptionalTimer] = useState(false);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const startedAtRef = useRef(Date.now());

  useEffect(() => {
    setLevelData(generateFocusLevel(level));
    setRoundIdx(0);
    setFoundTileIds([]);
    setGentleTriedIds([]);
    setFeedbackMsg('Take a calm look and tap every matching target.');
    setTotalTaps(0);
    setFirstTryRoundScore(0);
    setCompletedRoundsCount(0);
    setHadDistractorThisRound(false);
    setElapsedSeconds(0);
    startedAtRef.current = Date.now();
  }, [level]);

  useEffect(() => {
    if (!showOptionalTimer) return undefined;
    const timer = setInterval(() => {
      setElapsedSeconds(Math.round((Date.now() - startedAtRef.current) / 1000));
    }, 1000);
    return () => clearInterval(timer);
  }, [showOptionalTimer]);

  const currentRound = levelData.rounds[roundIdx];
  if (!currentRound) return null;

  const roundComplete = foundTileIds.length >= currentRound.targetCount;

  const handleTileClick = (tile) => {
    if (roundComplete) return;
    if (foundTileIds.includes(tile.tileId)) return;

    setTotalTaps((prev) => prev + 1);
    const outcome = evaluateFocusTap(
      tile,
      currentRound.targetToken,
      currentRound.instruction
    );

    if (outcome.isMatch) {
      soundService.playSuccess();
      const updatedFound = [...foundTileIds, tile.tileId];
      setFoundTileIds(updatedFound);
      if (updatedFound.length >= currentRound.targetCount) {
        setCompletedRoundsCount((prev) => prev + 1);
        if (!hadDistractorThisRound) {
          setFirstTryRoundScore((prev) => prev + 1);
        }
        setFeedbackMsg('Awesome focus! You found all the matching items in this round.');
      } else {
        setFeedbackMsg(outcome.feedbackMessage);
      }
    } else {
      soundService.playGentleHint();
      setHadDistractorThisRound(true);
      if (!gentleTriedIds.includes(tile.tileId)) {
        setGentleTriedIds((prev) => [...prev, tile.tileId]);
      }
      setFeedbackMsg(outcome.feedbackMessage);
    }
  };

  const handleAdvance = () => {
    soundService.playTap();
    if (roundIdx + 1 < levelData.rounds.length) {
      setRoundIdx((prev) => prev + 1);
      setFoundTileIds([]);
      setGentleTriedIds([]);
      setHadDistractorThisRound(false);
      setFeedbackMsg('New round ready! Scan calmly at your own pace.');
    } else {
      const totalRounds = levelData.rounds.length;
      const totalTargets = levelData.rounds.reduce((sum, r) => sum + r.targetCount, 0);
      const accuracy = Math.min(
        100,
        Math.round((totalTargets / Math.max(totalTargets, totalTaps)) * 100)
      );
      const durationSeconds = Math.max(1, Math.round((Date.now() - startedAtRef.current) / 1000));
      soundService.playCelebration();
      onComplete({
        roundsCompleted: totalRounds,
        totalRounds,
        attempts: Math.max(totalTargets, totalTaps),
        firstTryMatches: firstTryRoundScore,
        accuracy,
        durationSeconds,
      });
    }
  };

  const gridColsClass =
    currentRound.gridSize >= 20
      ? 'grid-cols-4 sm:grid-cols-5'
      : currentRound.gridSize >= 12
      ? 'grid-cols-3 sm:grid-cols-4'
      : 'grid-cols-3';

  return (
    <div className="mx-auto max-w-3xl rounded-3xl border border-[#BBE4CF] bg-white p-5 shadow-xs sm:p-8">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E2E8F0] pb-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-[#E9F7F0] px-3 py-1 text-xs font-bold text-[#1F5C47]">
              Level {level} of 12: {levelData.config.title}
            </span>
            <span className="rounded-full bg-[#EBF4FF] px-3 py-1 text-xs font-bold text-[#234F75]">
              Rounds Completed: {completedRoundsCount} / {levelData.rounds.length}
            </span>
          </div>
          <h2 className="mt-2 text-xl font-bold text-[#1E293B]">
            Round {currentRound.roundNumber} of {levelData.rounds.length}
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setElapsedSeconds(Math.round((Date.now() - startedAtRef.current) / 1000));
              setShowOptionalTimer((v) => !v);
            }}
            className="inline-flex items-center gap-1.5 rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 py-2 text-xs font-bold text-[#475569] hover:bg-[#EEF2F7]"
          >
            <Clock className="h-4 w-4 text-[#2F8568]" />
            <span>
              {showOptionalTimer
                ? `Pace Timer: ${formatElapsed(elapsedSeconds)}`
                : 'Optional Timer: Off'}
            </span>
          </button>

          <div className="rounded-2xl border border-[#BBE4CF] bg-[#E9F7F0] px-4 py-2 text-right">
            <p className="text-xs font-semibold text-[#1F5C47]">Found Targets</p>
            <p className="text-lg font-bold text-[#1E293B]">
              {foundTileIds.length} / {currentRound.targetCount}
            </p>
          </div>
        </div>
      </div>

      {/* Target Instruction Banner */}
      <div className="mt-5 flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-[#DCE6F2] bg-[#F7FAFD] p-4">
        <div className="flex items-center gap-4">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-[#BBE4CF] bg-white shadow-xs">
            <VisualToken token={currentRound.targetToken} size="md" />
          </div>
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[#2F8568]">
              Target Instruction ({currentRound.targetCount} to find)
            </p>
            <p className="text-xl font-bold text-[#1E293B]">
              {currentRound.instruction}
            </p>
            <p className="text-xs text-[#52637A]">
              No time limit — take a calm breath and scan row by row.
            </p>
          </div>
        </div>
      </div>

      {/* Immediate Encouraging Feedback */}
      <div
        className={`mt-4 flex items-center gap-2.5 rounded-2xl px-4 py-3 text-sm font-medium ${
          roundComplete
            ? 'border border-[#BBE4CF] bg-[#E9F7F0] text-[#1F5C47]'
            : 'border border-[#E2E8F0] bg-[#F8FAFC] text-[#334155]'
        }`}
      >
        {roundComplete ? (
          <Sparkles className="h-5 w-5 shrink-0 text-[#2F8568]" />
        ) : (
          <CheckCircle2 className="h-5 w-5 shrink-0 text-[#3B729F]" />
        )}
        <span>{feedbackMsg}</span>
      </div>

      {/* Visual Object Grid */}
      <div className={`mt-5 grid ${gridColsClass} gap-3`}>
        {currentRound.tiles.map((tile) => {
          const isFound = foundTileIds.includes(tile.tileId);
          const wasTried = gentleTriedIds.includes(tile.tileId);

          return (
            <button
              key={tile.tileId}
              type="button"
              disabled={isFound || roundComplete}
              onClick={() => handleTileClick(tile)}
              aria-label={tile.token.label}
              className={`relative flex min-h-[100px] flex-col items-center justify-center rounded-2xl border-2 p-3 transition-colors ${
                isFound
                  ? 'border-[#2F8568] bg-[#E9F7F0] shadow-xs'
                  : wasTried
                  ? 'border-[#E2D4B7] bg-[#FFFDF7] opacity-65'
                  : 'border-[#DCE6F2] bg-white hover:border-[#6CC4A1] hover:bg-[#F6FBF8] cursor-pointer'
              }`}
            >
              <VisualToken token={tile.token} size="md" />
              {isFound && (
                <span className="mt-1 inline-flex items-center gap-1 rounded-full bg-white px-2 py-0.5 text-[11px] font-bold text-[#1F5C47]">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Found
                </span>
              )}
            </button>
          );
        })}
      </div>

      {roundComplete && (
        <div className="mt-6 flex justify-center">
          <button
            type="button"
            onClick={handleAdvance}
            className="inline-flex items-center gap-2 rounded-2xl bg-[#2F8568] px-7 py-3.5 text-sm font-bold text-white transition-colors hover:bg-[#266E55]"
          >
            <span>
              {roundIdx + 1 < levelData.rounds.length ? 'Continue to Next Round' : 'Complete Level'}
            </span>
            <ArrowRight className="h-4 w-4" />
          </button>
        </div>
      )}
    </div>
  );
}
