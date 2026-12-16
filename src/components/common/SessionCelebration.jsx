import React from 'react';
import { ArrowRight, Award, RotateCcw, Sparkles, Star, Unlock } from 'lucide-react';
import { BADGES } from '../../constants/badges.js';
import { ACHIEVEMENT_RANKS } from '../../constants/ranks.js';
import { GAMES, POSITIVE_MESSAGES } from '../../constants/theme.js';

export default function SessionCelebration({
  gameId,
  level,
  session,
  rewardsSummary,
  onPlayNextLevel,
  onReplay,
  onBackToLevels,
  onBackHome,
}) {
  const game = GAMES[gameId];
  const earnedStars = rewardsSummary?.starsEarned || 1;
  const encouragement =
    POSITIVE_MESSAGES[(level + earnedStars) % POSITIVE_MESSAGES.length];
  const unlockedBadgeObjs = (rewardsSummary?.newlyEarnedBadges || [])
    .map((id) => BADGES.find((b) => b.id === id))
    .filter(Boolean);
  const rankObj = rewardsSummary?.rankUpTo
    ? ACHIEVEMENT_RANKS.find((r) => r.id === rewardsSummary.rankUpTo)
    : null;

  return (
    <div className="mx-auto max-w-2xl rounded-3xl border border-[#DCE6F2] bg-white p-6 shadow-sm sm:p-8">
      <div className="text-center">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-3xl bg-[#FFF5D6] text-[#B7791F]">
          <Sparkles className="h-8 w-8" />
        </div>

        <p className="mt-3 text-sm font-bold uppercase tracking-wide text-[#52637A]">
          {game.title} • Level {level} Complete!
        </p>
        <h2 className="mt-1 text-2xl font-bold text-[#1E293B] sm:text-3xl">
          Great Job!
        </h2>
        <p className="mt-2 text-base text-[#475569]">{encouragement}</p>

        <div className="mt-6 flex items-center justify-center gap-3">
          {[1, 2, 3].map((idx) => (
            <div
              key={idx}
              className={`flex h-16 w-16 items-center justify-center rounded-2xl border-2 transition-colors ${
                idx <= earnedStars
                  ? 'border-[#F2DA91] bg-[#FFF5D6]'
                  : 'border-[#E2E8F0] bg-[#F8FAFC]'
              }`}
            >
              <Star
                className={`h-9 w-9 ${
                  idx <= earnedStars
                    ? 'fill-[#F3CA62] text-[#C68A12]'
                    : 'text-[#CBD5E1]'
                }`}
              />
            </div>
          ))}
        </div>
        <p className="mt-2 text-sm font-bold text-[#1E293B]">
          You earned {earnedStars} star{earnedStars > 1 ? 's' : ''}! Total Stars:{' '}
          {rewardsSummary?.totalStars} ⭐
        </p>
      </div>

      <div className="mt-6 grid grid-cols-2 gap-3 rounded-2xl bg-[#F8FAFC] p-4 text-center sm:grid-cols-3">
        <div>
          <p className="text-xs font-semibold text-[#52637A]">Rounds Finished</p>
          <p className="text-lg font-bold text-[#1E293B]">
            {session.roundsCompleted} / {session.totalRounds}
          </p>
        </div>
        <div>
          <p className="text-xs font-semibold text-[#52637A]">Steady Accuracy</p>
          <p className="text-lg font-bold text-[#1E293B]">{session.accuracy}%</p>
        </div>
        <div className="col-span-2 sm:col-span-1">
          <p className="text-xs font-semibold text-[#52637A]">Time Taken</p>
          <p className="text-lg font-bold text-[#1E293B]">{session.durationSeconds}s</p>
        </div>
      </div>

      {rewardsSummary?.newlyUnlockedLevel && (
        <div className="mt-4 flex items-center gap-3 rounded-2xl border border-[#BBE4CF] bg-[#E9F7F0] p-4">
          <Unlock className="h-6 w-6 shrink-0 text-[#2F8568]" />
          <p className="text-sm font-semibold text-[#1F5C47]">
            Level {rewardsSummary.newlyUnlockedLevel} is now unlocked in {game.title}!
          </p>
        </div>
      )}

      {!rewardsSummary?.newlyUnlockedLevel && earnedStars < 2 && level < 12 && (
        <div className="mt-4 rounded-2xl border border-[#DCE6F2] bg-[#F0F5FA] p-4 text-sm text-[#334155]">
          You earned 1 star for completing Level {level}! Play again anytime to reach 2 stars and unlock Level {level + 1}.
        </div>
      )}

      {rankObj && (
        <div className="mt-4 flex items-center gap-3 rounded-2xl border border-[#D2C5F2] bg-[#F1EDFB] p-4">
          <span className="text-2xl">{rankObj.emoji}</span>
          <div>
            <p className="text-xs font-bold uppercase text-[#58459B]">Rank Up!</p>
            <p className="text-sm font-bold text-[#1E293B]">
              You reached {rankObj.name}!
            </p>
          </div>
        </div>
      )}

      {unlockedBadgeObjs.length > 0 && (
        <div className="mt-4 rounded-2xl border border-[#F2DA91] bg-[#FFF8E3] p-4">
          <div className="flex items-center gap-2 text-sm font-bold text-[#8C5B12]">
            <Award className="h-5 w-5" />
            <span>New Badge{unlockedBadgeObjs.length > 1 ? 's' : ''} Unlocked!</span>
          </div>
          <div className="mt-2 flex flex-wrap gap-2">
            {unlockedBadgeObjs.map((badge) => (
              <span
                key={badge.id}
                className="rounded-xl bg-white px-3 py-1.5 text-xs font-bold text-[#1E293B] shadow-xs"
              >
                🏅 {badge.name}
              </span>
            ))}
          </div>
        </div>
      )}

      <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
        {rewardsSummary?.newlyUnlockedLevel && onPlayNextLevel && (
          <button
            type="button"
            onClick={() => onPlayNextLevel(rewardsSummary.newlyUnlockedLevel)}
            className="inline-flex items-center gap-2 rounded-2xl bg-[#2F8568] px-5 py-3 text-sm font-bold text-white transition-colors hover:bg-[#266E55]"
          >
            <span>Play Level {rewardsSummary.newlyUnlockedLevel}</span>
            <ArrowRight className="h-4 w-4" />
          </button>
        )}

        <button
          type="button"
          onClick={onReplay}
          className="inline-flex items-center gap-2 rounded-2xl border border-[#CBD5E1] bg-white px-5 py-3 text-sm font-bold text-[#1E293B] transition-colors hover:bg-[#F1F5F9]"
        >
          <RotateCcw className="h-4 w-4" />
          <span>Play Again</span>
        </button>

        <button
          type="button"
          onClick={onBackToLevels}
          className="inline-flex items-center gap-2 rounded-2xl border border-[#BFD9F2] bg-[#EBF4FF] px-5 py-3 text-sm font-bold text-[#234F75] transition-colors hover:bg-[#DCEEFF]"
        >
          <span>All 12 Levels</span>
        </button>

        <button
          type="button"
          onClick={onBackHome}
          className="inline-flex items-center gap-2 rounded-2xl px-4 py-3 text-sm font-semibold text-[#52637A] transition-colors hover:bg-[#F1F5F9]"
        >
          <span>Dashboard</span>
        </button>
      </div>
    </div>
  );
}
