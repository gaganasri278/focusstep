import React, { useEffect, useRef, useState } from 'react';
import { Check, CheckCircle2, Eye, Play, RotateCcw, Sparkles } from 'lucide-react';
import { evaluateMemoryRecall, generateMemoryLevel } from '../../engines/memoryGameEngine.js';
import { soundService } from '../../services/soundService.js';
import VisualToken from './VisualToken.jsx';

function getRoundInstruction(config) {
  if (config.mode === 'numbers') {
    return `Look closely at the ${config.length} numbers in order, then tap them back in the same order.`;
  }
  if (config.mode === 'shapes') {
    return `Watch the ${config.length} coloured shapes from left to right, then rebuild their exact order.`;
  }
  if (config.mode === 'mixed') {
    return `Observe the ${config.length} mixed symbols, numbers, and shapes calmly, then place them back in order.`;
  }
  return `Look at the ${config.length} friendly objects in order, then tap them back from first to last.`;
}

export default function MemoryGameView({ level, onComplete }) {
  const [levelData, setLevelData] = useState(() => generateMemoryLevel(level));
  const [roundIdx, setRoundIdx] = useState(0);
  const [phase, setPhase] = useState('ready'); // 'ready' | 'observe' | 'recall' | 'feedback'
  const [selected, setSelected] = useState([]);
  const [feedback, setFeedback] = useState(null);
  const [attempts, setAttempts] = useState(0);
  const [firstTryMatches, setFirstTryMatches] = useState(0);
  const [roundTried, setRoundTried] = useState(false);
  const [completedRoundsCount, setCompletedRoundsCount] = useState(0);
  const [roundAccuracies, setRoundAccuracies] = useState([]);
  const [observeProgress, setObserveProgress] = useState(100);
  const [pauseTimer, setPauseTimer] = useState(false);
  const startedAtRef = useRef(Date.now());

  useEffect(() => {
    setLevelData(generateMemoryLevel(level));
    setRoundIdx(0);
    setPhase('ready');
    setSelected([]);
    setFeedback(null);
    setAttempts(0);
    setFirstTryMatches(0);
    setRoundTried(false);
    setCompletedRoundsCount(0);
    setRoundAccuracies([]);
    setObserveProgress(100);
    setPauseTimer(false);
    startedAtRef.current = Date.now();
  }, [level]);

  const currentRound = levelData.rounds[roundIdx];

  useEffect(() => {
    if (phase !== 'observe' || pauseTimer || !currentRound) return undefined;

    const totalMs = currentRound.observeMs;
    const intervalMs = 100;
    const start = Date.now();

    const timer = setInterval(() => {
      const elapsed = Date.now() - start;
      const remainingPct = Math.max(0, 100 - (elapsed / totalMs) * 100);
      setObserveProgress(remainingPct);
      if (elapsed >= totalMs) {
        clearInterval(timer);
        setPhase('recall');
      }
    }, intervalMs);

    return () => clearInterval(timer);
  }, [phase, pauseTimer, currentRound]);

  if (!currentRound) return null;

  const handleBeginObserve = () => {
    soundService.playTap();
    setObserveProgress(100);
    setPauseTimer(false);
    setPhase('observe');
  };

  const handleStartRecallNow = () => {
    soundService.playTap();
    setPhase('recall');
  };

  const handlePeekAgain = () => {
    soundService.playTap();
    setPauseTimer(false);
    setObserveProgress(100);
    setPhase('observe');
  };

  const handleSelectChoice = (token) => {
    if (selected.length >= currentRound.sequence.length) return;
    soundService.playTap();
    setSelected((prev) => [...prev, token]);
  };

  const handleRemoveSlotAt = (slotIdx) => {
    if (!selected[slotIdx]) return;
    soundService.playTap();
    setSelected((prev) => prev.filter((_, idx) => idx !== slotIdx));
  };

  const handleUndoSlot = () => {
    soundService.playTap();
    setSelected((prev) => prev.slice(0, -1));
  };

  const handleCheckAnswer = () => {
    const result = evaluateMemoryRecall(currentRound.sequence, selected);
    setAttempts((prev) => prev + 1);
    if (!roundTried) {
      if (result.isExactMatch) {
        setFirstTryMatches((prev) => prev + 1);
      }
      setCompletedRoundsCount((prev) => prev + 1);
    }
    setRoundTried(true);
    setRoundAccuracies((prev) => {
      const copy = [...prev];
      copy[roundIdx] = Math.max(copy[roundIdx] || 0, result.roundAccuracy);
      return copy;
    });

    if (result.isExactMatch) {
      soundService.playSuccess();
    } else {
      soundService.playGentleHint();
    }

    setFeedback({
      ...result,
      submittedSequence: [...selected],
    });
    setPhase('feedback');
  };

  const handleRetryRound = () => {
    soundService.playTap();
    setSelected([]);
    setFeedback(null);
    setObserveProgress(100);
    setPauseTimer(false);
    setPhase('observe');
  };

  const handleNextRound = () => {
    soundService.playTap();
    if (roundIdx + 1 < levelData.rounds.length) {
      setRoundIdx((prev) => prev + 1);
      setSelected([]);
      setFeedback(null);
      setRoundTried(false);
      setObserveProgress(100);
      setPauseTimer(false);
      setPhase('ready');
    } else {
      const totalRounds = levelData.rounds.length;
      const sumAcc = roundAccuracies.reduce((acc, v) => acc + v, 0);
      const avgAcc = Math.round(sumAcc / Math.max(1, totalRounds));
      const durationSeconds = Math.max(1, Math.round((Date.now() - startedAtRef.current) / 1000));
      soundService.playCelebration();
      onComplete({
        roundsCompleted: totalRounds,
        totalRounds,
        attempts: Math.max(totalRounds, attempts),
        firstTryMatches,
        accuracy: avgAcc,
        durationSeconds,
      });
    }
  };

  return (
    <div className="mx-auto max-w-3xl rounded-3xl border border-[#BFD9F2] bg-white p-5 shadow-xs sm:p-8">
      {/* Header & Level/Round Progress */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E2E8F0] pb-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-[#EBF4FF] px-3 py-1 text-xs font-bold text-[#234F75]">
              Level {level} of 12: {levelData.config.title}
            </span>
            <span className="rounded-full bg-[#E9F7F0] px-3 py-1 text-xs font-bold text-[#1F5C47]">
              Rounds Completed: {completedRoundsCount} / {levelData.rounds.length}
            </span>
          </div>
          <h2 className="mt-2 text-xl font-bold text-[#1E293B]">
            Round {currentRound.roundNumber} of {levelData.rounds.length}
          </h2>
        </div>

        <div className="flex items-center gap-2" aria-label="Round progress">
          {levelData.rounds.map((r, i) => (
            <span
              key={r.roundNumber}
              className={`h-3 w-8 rounded-full transition-colors ${
                i < roundIdx || (i === roundIdx && roundTried)
                  ? 'bg-[#2F8568]'
                  : i === roundIdx
                  ? 'bg-[#3B729F]'
                  : 'bg-[#E2E8F0]'
              }`}
            />
          ))}
        </div>
      </div>

      {/* Phase 1: Simple Pre-Round Instructions */}
      {phase === 'ready' && (
        <div className="mt-6 rounded-3xl border border-[#DCE6F2] bg-[#F5FAFF] p-6 text-center sm:p-8">
          <span className="inline-block rounded-full bg-white px-3.5 py-1 text-xs font-bold text-[#3B729F] shadow-xs">
            Round {currentRound.roundNumber} Instructions
          </span>
          <h3 className="mt-3 text-2xl font-bold text-[#1E293B]">
            Remember {levelData.config.length} Items in Order
          </h3>
          <p className="mx-auto mt-2 max-w-lg text-base text-[#475569]">
            {getRoundInstruction(levelData.config)}
          </p>
          <p className="mt-2 text-xs font-semibold text-[#2F8568]">
            No rush and no penalties — every try helps your memory grow!
          </p>

          <button
            type="button"
            onClick={handleBeginObserve}
            className="mt-6 inline-flex items-center gap-2.5 rounded-2xl bg-[#3B729F] px-8 py-4 text-base font-bold text-white shadow-xs transition-colors hover:bg-[#316188]"
          >
            <Play className="h-5 w-5 fill-current" />
            <span>Show Sequence</span>
          </button>
        </div>
      )}

      {/* Phase 2: Observe Sequence */}
      {phase === 'observe' && (
        <div className="mt-6 text-center">
          <p className="text-lg font-bold text-[#1E293B]">
            Look calmly and remember this order:
          </p>
          <p className="mt-1 text-sm text-[#52637A]">
            Read from #1 to #{currentRound.sequence.length} at your own pace.
          </p>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-3 sm:gap-4">
            {currentRound.sequence.map((token, idx) => (
              <div
                key={`${token.id}-${idx}`}
                className="flex min-w-[92px] flex-col items-center rounded-3xl border-2 border-[#BFD9F2] bg-[#F4F9FF] px-4 py-4 shadow-xs"
              >
                <span className="mb-2 rounded-full bg-white px-2.5 py-0.5 text-xs font-bold text-[#3B729F]">
                  #{idx + 1}
                </span>
                <VisualToken token={token} size="md" showLabel />
              </div>
            ))}
          </div>

          <div className="mx-auto mt-6 max-w-md">
            <div className="h-3 w-full overflow-hidden rounded-full bg-[#E2E8F0]">
              <div
                className="h-full rounded-full bg-[#3B729F] transition-all duration-100"
                style={{ width: `${observeProgress}%` }}
              />
            </div>
            <p className="mt-1.5 text-xs font-medium text-[#52637A]">
              {pauseTimer ? 'Paused — take all the time you need' : 'Sequence will hide softly when the bar finishes'}
            </p>
          </div>

          <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={handleStartRecallNow}
              className="rounded-2xl bg-[#3B729F] px-6 py-3.5 text-sm font-bold text-white transition-colors hover:bg-[#316188]"
            >
              Hide &amp; Answer Now
            </button>
            <button
              type="button"
              onClick={() => setPauseTimer((p) => !p)}
              className="rounded-2xl border border-[#CBD5E1] bg-white px-5 py-3.5 text-sm font-semibold text-[#475569] hover:bg-[#F8FAFC]"
            >
              {pauseTimer ? 'Resume Timer' : 'Pause to Look Longer'}
            </button>
          </div>
        </div>
      )}

      {/* Phase 3: Recall Sequence */}
      {phase === 'recall' && (
        <div className="mt-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-lg font-bold text-[#1E293B]">
                Tap the items in the order you saw:
              </p>
              <p className="text-sm text-[#52637A]">
                Picked {selected.length} of {currentRound.sequence.length} (tap any filled box to remove it)
              </p>
            </div>
            <button
              type="button"
              onClick={handlePeekAgain}
              className="inline-flex items-center gap-1.5 rounded-xl border border-[#BFD9F2] bg-[#EBF4FF] px-4 py-2.5 text-xs font-bold text-[#234F75] hover:bg-[#DCEEFF]"
            >
              <Eye className="h-4 w-4" />
              <span>See Sequence Again</span>
            </button>
          </div>

          {/* Target Slots */}
          <div className="mt-4 flex flex-wrap items-center justify-center gap-3 rounded-3xl border border-[#E2E8F0] bg-[#F8FAFC] p-4">
            {currentRound.sequence.map((_, idx) => {
              const chosen = selected[idx];
              return (
                <button
                  key={idx}
                  type="button"
                  disabled={!chosen}
                  onClick={() => handleRemoveSlotAt(idx)}
                  aria-label={chosen ? `Remove ${chosen.label} from position ${idx + 1}` : `Empty slot ${idx + 1}`}
                  className={`flex h-24 w-24 flex-col items-center justify-center rounded-2xl border-2 p-2 transition-colors ${
                    chosen
                      ? 'border-[#3B729F] bg-white shadow-xs hover:bg-[#F4F9FF] cursor-pointer'
                      : 'border-dashed border-[#CBD5E1] bg-white/60 cursor-default'
                  }`}
                >
                  <span className="mb-1 text-[11px] font-bold text-[#64748B]">#{idx + 1}</span>
                  {chosen ? (
                    <VisualToken token={chosen} size="sm" />
                  ) : (
                    <span className="text-lg font-bold text-[#94A3B8]">?</span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Choice Pool */}
          <p className="mt-5 text-sm font-bold text-[#475569]">Choose from these items:</p>
          <div className="mt-2 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
            {currentRound.choices.map((choice) => {
              const alreadyPicked = selected.some((s) => s.id === choice.id);
              return (
                <button
                  key={choice.id}
                  type="button"
                  disabled={alreadyPicked || selected.length >= currentRound.sequence.length}
                  onClick={() => handleSelectChoice(choice)}
                  className={`flex min-h-[100px] flex-col items-center justify-center rounded-2xl border-2 p-3 transition-colors ${
                    alreadyPicked
                      ? 'border-[#E2E8F0] bg-[#F1F5F9] opacity-45 cursor-not-allowed'
                      : 'border-[#DCE6F2] bg-white hover:border-[#3B729F] hover:bg-[#F4F9FF] cursor-pointer'
                  }`}
                >
                  <VisualToken token={choice} size="sm" showLabel />
                </button>
              );
            })}
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
            <div className="flex gap-2">
              <button
                type="button"
                disabled={selected.length === 0}
                onClick={handleUndoSlot}
                className="inline-flex items-center gap-1.5 rounded-2xl border border-[#CBD5E1] bg-white px-4 py-3 text-sm font-semibold text-[#475569] disabled:opacity-45 hover:bg-[#F8FAFC]"
              >
                <RotateCcw className="h-4 w-4" />
                <span>Undo Last</span>
              </button>
              <button
                type="button"
                disabled={selected.length === 0}
                onClick={() => setSelected([])}
                className="rounded-2xl border border-[#CBD5E1] bg-white px-4 py-3 text-sm font-semibold text-[#475569] disabled:opacity-45 hover:bg-[#F8FAFC]"
              >
                Clear All
              </button>
            </div>

            <button
              type="button"
              disabled={selected.length !== currentRound.sequence.length}
              onClick={handleCheckAnswer}
              className="inline-flex items-center gap-2 rounded-2xl bg-[#2F8568] px-7 py-3.5 text-sm font-bold text-white transition-colors disabled:bg-[#CBD5E1] disabled:text-[#64748B] hover:bg-[#266E55]"
            >
              <Check className="h-4 w-4" />
              <span>Check My Order</span>
            </button>
          </div>
        </div>
      )}

      {/* Phase 4: Positive Feedback */}
      {phase === 'feedback' && feedback && (
        <div className="mt-6 text-center">
          <div
            className={`mx-auto max-w-xl rounded-3xl border p-5 ${
              feedback.isExactMatch
                ? 'border-[#BBE4CF] bg-[#E9F7F0]'
                : 'border-[#F2DA91] bg-[#FFF8E3]'
            }`}
          >
            <div className="flex items-center justify-center gap-2 text-lg font-bold text-[#1E293B]">
              <Sparkles className="h-5 w-5 text-[#2F8568]" />
              <span>{feedback.isExactMatch ? 'Wonderful Memory!' : 'Great Effort!'}</span>
            </div>
            <p className="mt-1 text-sm text-[#334155]">{feedback.feedbackMessage}</p>
          </div>

          <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-4">
              <p className="text-xs font-bold uppercase tracking-wider text-[#52637A]">
                Your Order
              </p>
              <div className="mt-2.5 flex flex-wrap items-center justify-center gap-2">
                {feedback.submittedSequence.map((token, idx) => {
                  const matched = token.id === currentRound.sequence[idx]?.id;
                  return (
                    <div
                      key={`${token.id}-${idx}`}
                      className={`flex flex-col items-center rounded-2xl border-2 px-3 py-2 ${
                        matched
                          ? 'border-[#2F8568] bg-[#E9F7F0]'
                          : 'border-[#F2DA91] bg-[#FFFDF7]'
                      }`}
                    >
                      <VisualToken token={token} size="sm" />
                      {matched && <CheckCircle2 className="mt-1 h-3.5 w-3.5 text-[#2F8568]" />}
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="rounded-2xl border border-[#BFD9F2] bg-[#F4F9FF] p-4">
              <p className="text-xs font-bold uppercase tracking-wider text-[#234F75]">
                Target Order
              </p>
              <div className="mt-2.5 flex flex-wrap items-center justify-center gap-2">
                {currentRound.sequence.map((token, idx) => (
                  <div
                    key={`${token.id}-${idx}`}
                    className="flex flex-col items-center rounded-2xl border border-[#BFD9F2] bg-white px-3 py-2"
                  >
                    <VisualToken token={token} size="sm" />
                    <span className="mt-1 text-[10px] font-bold text-[#3B729F]">#{idx + 1}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
            {!feedback.isExactMatch && (
              <button
                type="button"
                onClick={handleRetryRound}
                className="inline-flex items-center gap-2 rounded-2xl border border-[#CBD5E1] bg-white px-5 py-3.5 text-sm font-bold text-[#1E293B] hover:bg-[#F1F5F9]"
              >
                <RotateCcw className="h-4 w-4" />
                <span>Try This Round Again</span>
              </button>
            )}
            <button
              type="button"
              onClick={handleNextRound}
              className="rounded-2xl bg-[#3B729F] px-7 py-3.5 text-sm font-bold text-white hover:bg-[#316188]"
            >
              {roundIdx + 1 < levelData.rounds.length ? 'Continue to Next Round' : 'Finish Level'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
