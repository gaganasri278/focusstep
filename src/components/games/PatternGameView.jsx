import React, { useEffect, useRef, useState } from 'react';
import { ArrowRight, HelpCircle, Play, Sparkles } from 'lucide-react';
import { evaluatePatternChoice, generatePatternLevel } from '../../engines/patternGameEngine.js';
import { soundService } from '../../services/soundService.js';
import VisualToken from './VisualToken.jsx';

export default function PatternGameView({ level, onComplete }) {
  const [levelData, setLevelData] = useState(() => generatePatternLevel(level));
  const [phase, setPhase] = useState('intro'); // 'intro' | 'play'
  const [roundIdx, setRoundIdx] = useState(0);
  const [solved, setSolved] = useState(false);
  const [triedIds, setTriedIds] = useState([]);
  const [feedback, setFeedback] = useState(null);
  const [attempts, setAttempts] = useState(0);
  const [firstTryMatches, setFirstTryMatches] = useState(0);
  const [completedRoundsCount, setCompletedRoundsCount] = useState(0);
  const [hadHintThisRound, setHadHintThisRound] = useState(false);
  const startedAtRef = useRef(Date.now());

  useEffect(() => {
    setLevelData(generatePatternLevel(level));
    setPhase('intro');
    setRoundIdx(0);
    setSolved(false);
    setTriedIds([]);
    setFeedback(null);
    setAttempts(0);
    setFirstTryMatches(0);
    setCompletedRoundsCount(0);
    setHadHintThisRound(false);
    startedAtRef.current = Date.now();
  }, [level]);

  const currentRound = levelData.rounds[roundIdx];
  if (!currentRound) return null;

  const handleStartLevel = () => {
    soundService.playTap();
    startedAtRef.current = Date.now();
    setPhase('play');
  };

  const handleChooseOption = (choice) => {
    if (solved) return;
    setAttempts((prev) => prev + 1);
    const outcome = evaluatePatternChoice(choice, currentRound);

    if (outcome.isMatch) {
      soundService.playSuccess();
      setSolved(true);
      setCompletedRoundsCount((prev) => prev + 1);
      if (!hadHintThisRound) {
        setFirstTryMatches((prev) => prev + 1);
      }
      setFeedback({
        type: 'success',
        message: outcome.feedbackMessage,
        explanation: outcome.explanation,
      });
    } else {
      soundService.playGentleHint();
      setHadHintThisRound(true);
      if (!triedIds.includes(choice.id)) {
        setTriedIds((prev) => [...prev, choice.id]);
      }
      setFeedback({
        type: 'hint',
        message: outcome.feedbackMessage,
        explanation: outcome.explanation,
      });
    }
  };

  const handleAdvance = () => {
    soundService.playTap();
    if (roundIdx + 1 < levelData.rounds.length) {
      setRoundIdx((prev) => prev + 1);
      setSolved(false);
      setTriedIds([]);
      setFeedback(null);
      setHadHintThisRound(false);
    } else {
      const totalRounds = levelData.rounds.length;
      const accuracy = Math.min(
        100,
        Math.round((totalRounds / Math.max(totalRounds, attempts)) * 100)
      );
      const durationSeconds = Math.max(1, Math.round((Date.now() - startedAtRef.current) / 1000));
      soundService.playCelebration();
      onComplete({
        roundsCompleted: totalRounds,
        totalRounds,
        attempts: Math.max(totalRounds, attempts),
        firstTryMatches,
        accuracy,
        durationSeconds,
      });
    }
  };

  return (
    <div className="mx-auto max-w-3xl rounded-3xl border border-[#D2C5F2] bg-white p-5 shadow-xs sm:p-8">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E2E8F0] pb-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-[#F1EDFB] px-3 py-1 text-xs font-bold text-[#4B3C82]">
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
                i < roundIdx || (i === roundIdx && solved)
                  ? 'bg-[#2F8568]'
                  : i === roundIdx
                  ? 'bg-[#6D5CAE]'
                  : 'bg-[#E2E8F0]'
              }`}
            />
          ))}
        </div>
      </div>

      {phase === 'intro' ? (
        <div className="mt-6 rounded-3xl border border-[#E5DDF9] bg-[#FAF8FE] p-6 text-center sm:p-8">
          <span className="inline-block rounded-full bg-white px-3.5 py-1 text-xs font-bold text-[#58459B] shadow-xs">
            Activity Instructions
          </span>
          <h3 className="mt-3 text-2xl font-bold text-[#1E293B]">
            {levelData.config.title} ({levelData.config.subtitle})
          </h3>
          <p className="mx-auto mt-2 max-w-lg text-base text-[#475569]">
            Look at the shapes, colours, and symbols in each sequence. Spot the repeating rule, then tap the answer choice that belongs in the <strong>?</strong> spot.
          </p>
          <p className="mt-2 text-xs font-semibold text-[#2F8568]">
            You will get friendly pattern clues whenever you need them — no negative scores!
          </p>
          <button
            type="button"
            onClick={handleStartLevel}
            className="mt-6 inline-flex items-center gap-2.5 rounded-2xl bg-[#6D5CAE] px-8 py-4 text-base font-bold text-white shadow-xs transition-colors hover:bg-[#5B4B96]"
          >
            <Play className="h-5 w-5 fill-current" />
            <span>Start Pattern Activity</span>
          </button>
        </div>
      ) : (
        <div className="mt-6">
          <div className="rounded-2xl border border-[#E5DDF9] bg-[#FAF8FE] px-4 py-3 text-center">
            <p className="text-base font-bold text-[#1E293B]">
              {currentRound.instruction}
            </p>
          </div>

          {/* Pattern Sequence Display */}
          <div className="mt-5 flex flex-wrap items-center justify-center gap-2.5 rounded-3xl border border-[#E5DDF9] bg-[#FAF8FE] p-5 sm:gap-3">
            {currentRound.sequence.map((token, idx) => {
              const isMissingSlot = idx === currentRound.missingIndex;
              const displayToken = isMissingSlot && solved ? currentRound.answer : token;

              return (
                <div
                  key={idx}
                  className={`flex min-h-[92px] min-w-[82px] flex-col items-center justify-center rounded-2xl border-2 px-3 py-3 ${
                    isMissingSlot
                      ? solved
                        ? 'border-[#2F8568] bg-[#E9F7F0]'
                        : 'border-dashed border-[#6D5CAE] bg-white'
                      : 'border-[#E2E8F0] bg-white'
                  }`}
                >
                  {displayToken ? (
                    <VisualToken token={displayToken} size="md" showLabel />
                  ) : (
                    <div className="flex flex-col items-center gap-1 text-[#6D5CAE]">
                      <HelpCircle className="h-8 w-8" />
                      <span className="text-xs font-bold">?</span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {feedback && (
            <div
              className={`mt-4 rounded-2xl border px-4 py-3.5 text-sm ${
                feedback.type === 'success'
                  ? 'border-[#BBE4CF] bg-[#E9F7F0] text-[#1F5C47]'
                  : 'border-[#F2DA91] bg-[#FFF8E3] text-[#7A4E0B]'
              }`}
            >
              <div className="flex items-center gap-2 font-bold">
                <Sparkles className="h-5 w-5 shrink-0" />
                <span>{feedback.message}</span>
              </div>
              {feedback.explanation && (
                <p className="mt-1 pl-7 text-xs font-medium opacity-95">
                  <strong>Pattern Rule:</strong> {feedback.explanation}
                </p>
              )}
            </div>
          )}

          {/* Answer Options */}
          <div className="mt-6">
            <p className="text-sm font-bold text-[#475569]">Choose the matching piece:</p>
            <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {currentRound.choices.map((choice) => {
                const wasTried = triedIds.includes(choice.id);
                const isSolvedChoice = solved && choice.id === currentRound.answer.id;
                return (
                  <button
                    key={choice.id}
                    type="button"
                    disabled={solved || wasTried}
                    onClick={() => handleChooseOption(choice)}
                    className={`flex min-h-[112px] flex-col items-center justify-center rounded-2xl border-2 p-3 transition-colors ${
                      isSolvedChoice
                        ? 'border-[#2F8568] bg-[#E9F7F0]'
                        : wasTried
                        ? 'border-[#E2E8F0] bg-[#F8FAFC] opacity-50 cursor-not-allowed'
                        : 'border-[#D2C5F2] bg-white hover:border-[#6D5CAE] hover:bg-[#F6F3FC] cursor-pointer'
                    }`}
                  >
                    <VisualToken token={choice} size="md" showLabel />
                  </button>
                );
              })}
            </div>
          </div>

          {solved && (
            <div className="mt-6 flex justify-center">
              <button
                type="button"
                onClick={handleAdvance}
                className="inline-flex items-center gap-2 rounded-2xl bg-[#6D5CAE] px-7 py-3.5 text-sm font-bold text-white transition-colors hover:bg-[#5B4B96]"
              >
                <span>
                  {roundIdx + 1 < levelData.rounds.length ? 'Next Pattern' : 'Finish Level'}
                </span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
