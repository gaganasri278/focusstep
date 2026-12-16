import React from 'react';
import {
  ArrowRight,
  Award,
  Brain,
  Clock,
  Eye,
  ListChecks,
  Play,
  Shapes,
  Sparkles,
  Star,
} from 'lucide-react';
import BadgeGrid from '../components/common/BadgeGrid.jsx';
import RankProgressCard from '../components/common/RankProgressCard.jsx';
import StatCard from '../components/common/StatCard.jsx';
import { TOTAL_LEVELS_PER_GAME } from '../constants/levels.js';
import { GAME_LIST, GAMES } from '../constants/theme.js';
import { useApp } from '../context/AppContext.jsx';
import {
  countCompletedLevels,
  countUnlockedLevels,
  getRecommendedNextStep,
  sumGameStars,
} from '../engines/rewardEngine.js';

const GAME_ICONS = {
  memory: Brain,
  focus: Eye,
  pattern: Shapes,
};

export default function ChildDashboard() {
  const { state, currentUser, openGame, setActiveView } = useApp();
  const childId = currentUser?.linkedChildIds?.[0] || 'child-leo';
  const childProfile = state.children[childId];
  const progress = state.progressByChild[childId];
  const childSessions = state.sessions.filter((s) => s.childId === childId);
  const recentSessions = childSessions.slice(0, 5);

  const recommended = getRecommendedNextStep(childProfile, progress);
  const recommendedGame = GAMES[recommended.gameId];

  const totalCompletedLevels =
    countCompletedLevels(progress?.levels?.memory) +
    countCompletedLevels(progress?.levels?.focus) +
    countCompletedLevels(progress?.levels?.pattern);

  return (
    <div className="space-y-7">
      {/* Welcome & Continue Learning Hero */}
      <section className="rounded-3xl border border-[#BFD9F2] bg-gradient-to-br from-[#EDF5FD] via-[#F7FAFE] to-[#EDF8F2] p-6 shadow-xs sm:p-8">
        <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-center">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full bg-white/85 px-3.5 py-1 text-xs font-bold text-[#234F75] border border-[#DCE6F2]">
              <span>{childProfile?.avatar}</span>
              <span>Welcome back, {childProfile?.name}!</span>
            </div>
            <h1 className="mt-3 text-2xl font-bold text-[#1E293B] sm:text-3xl">
              Ready for a calm step forward today?
            </h1>
            <p className="mt-1.5 max-w-2xl text-sm text-[#475569] sm:text-base">
              Take your time, enjoy each puzzle, and collect stars across all three learning adventures.
            </p>
            {childProfile?.focusGoal && (
              <p className="mt-2 text-xs font-semibold text-[#2F8568]">
                Today&apos;s Focus: {childProfile.focusGoal}
              </p>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => openGame(recommended.gameId, recommended.level)}
              className="inline-flex items-center gap-2.5 rounded-2xl bg-[#3B729F] px-6 py-4 text-base font-bold text-white shadow-xs transition-colors hover:bg-[#316188]"
            >
              <Play className="h-5 w-5 fill-current" />
              <span>
                Continue Learning: {recommendedGame.title} Lv {recommended.level}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setActiveView('task-helper')}
              className="inline-flex items-center gap-2 rounded-2xl border border-[#BBE4CF] bg-white px-5 py-4 text-sm font-bold text-[#1F5C47] transition-colors hover:bg-[#E9F7F0]"
            >
              <ListChecks className="h-5 w-5" />
              <span>Open Task Helper</span>
            </button>
          </div>
        </div>
      </section>

      {/* Summary Stats */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard
          icon={Star}
          label="Total Stars Earned"
          value={`${progress?.totalStars || 0} ⭐`}
          subtext="Shared across all 3 learning games"
          bgClass="bg-[#FFF9E8]"
          borderClass="border-[#F2DA91]"
          iconBgClass="bg-white"
          iconColorClass="text-[#C68A12]"
        />
        <StatCard
          icon={Award}
          label="Badges Collected"
          value={`${progress?.earnedBadges?.length || 0} / 12`}
          subtext="Keep exploring to unlock more"
          bgClass="bg-[#F1EDFB]"
          borderClass="border-[#D2C5F2]"
          iconBgClass="bg-white"
          iconColorClass="text-[#58459B]"
        />
        <StatCard
          icon={Sparkles}
          label="Levels Completed"
          value={`${totalCompletedLevels} / 36`}
          subtext={`${childSessions.length} learning sessions completed`}
          bgClass="bg-[#E9F7F0]"
          borderClass="border-[#BBE4CF]"
          iconBgClass="bg-white"
          iconColorClass="text-[#2F8568]"
        />
      </section>

      {/* Shared Rank Progress */}
      <section>
        <RankProgressCard totalStars={progress?.totalStars || 0} />
      </section>

      {/* Three Learning Games */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-xl font-bold text-[#1E293B]">Learning Games</h2>
            <p className="text-sm text-[#52637A]">
              Each game has 12 calm levels. All stars go straight into your shared rank &amp; badges!
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
          {GAME_LIST.map((game) => {
            const Icon = GAME_ICONS[game.id];
            const gameLevels = progress?.levels?.[game.id];
            const unlockedCount = countUnlockedLevels(gameLevels);
            const stars = sumGameStars(gameLevels);
            const isAssigned = childProfile?.assignedNext?.gameId === game.id;

            return (
              <div
                key={game.id}
                className={`flex flex-col justify-between rounded-3xl border ${game.cardBorder} ${game.cardBg} p-6 shadow-xs`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold ${game.badgeBg} ${game.badgeText}`}>
                      <Icon className="h-3.5 w-3.5" />
                      {game.skillName}
                    </span>
                    {isAssigned && (
                      <span className="rounded-full bg-[#3B729F] px-2.5 py-0.5 text-[11px] font-bold text-white">
                        Therapist Pick
                      </span>
                    )}
                  </div>

                  <h3 className="mt-4 text-xl font-bold text-[#1E293B]">{game.title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#475569]">
                    {game.description}
                  </p>

                  <div className="mt-4 grid grid-cols-2 gap-2 rounded-2xl bg-white/75 p-3 text-center">
                    <div>
                      <p className="text-[11px] font-semibold text-[#52637A]">Unlocked</p>
                      <p className="text-sm font-bold text-[#1E293B]">
                        {unlockedCount} / {TOTAL_LEVELS_PER_GAME} Levels
                      </p>
                    </div>
                    <div>
                      <p className="text-[11px] font-semibold text-[#52637A]">Game Stars</p>
                      <p className="text-sm font-bold text-[#1E293B]">{stars} / 36 ⭐</p>
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => openGame(game.id, null)}
                  className={`mt-5 inline-flex w-full items-center justify-center gap-2 rounded-2xl ${game.accentBg} ${game.accentHover} px-5 py-3 text-sm font-bold text-white transition-colors`}
                >
                  <span>Choose Level</span>
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            );
          })}
        </div>
      </section>

      {/* Earned Badges */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-xl font-bold text-[#1E293B]">
              Badge Collection ({progress?.earnedBadges?.length || 0} / 12)
            </h2>
            <p className="text-sm text-[#52637A]">
              Collect all 12 badges by playing games and completing Task Helper plans.
            </p>
          </div>
        </div>
        <BadgeGrid earnedBadges={progress?.earnedBadges || []} showLocked />
      </section>

      {/* Recent Activities */}
      <section className="rounded-3xl border border-[#E2E8F0] bg-white p-6 shadow-xs">
        <h2 className="text-lg font-bold text-[#1E293B]">Recent Learning Activity</h2>
        {recentSessions.length === 0 ? (
          <p className="mt-3 text-sm text-[#52637A]">
            No sessions yet — tap any game above to begin Level 1!
          </p>
        ) : (
          <div className="mt-4 divide-y divide-[#F1F5F9]">
            {recentSessions.map((sess) => {
              const g = GAMES[sess.gameId];
              return (
                <div
                  key={sess.id}
                  className="flex flex-wrap items-center justify-between gap-3 py-3"
                >
                  <div className="flex items-center gap-3">
                    <span className={`rounded-xl px-3 py-1.5 text-xs font-bold ${g.badgeBg} ${g.badgeText}`}>
                      {g.title}
                    </span>
                    <div>
                      <p className="text-sm font-bold text-[#1E293B]">
                        Level {sess.level} Completed
                      </p>
                      <p className="flex items-center gap-2 text-xs text-[#52637A]">
                        <Clock className="h-3.5 w-3.5" />
                        <span>{new Date(sess.completedAt).toLocaleDateString()}</span>
                        <span>• Accuracy {sess.accuracy}%</span>
                      </p>
                    </div>
                  </div>
                  <div className="rounded-xl bg-[#FFF8E3] px-3 py-1 text-sm font-bold text-[#8C5B12]">
                    {sess.starsEarned} ⭐
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
