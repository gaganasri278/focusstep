import React, { useMemo, useState } from 'react';
import {
  Award,
  CheckCircle2,
  Clock,
  Compass,
  FileText,
  Info,
  ListChecks,
  Lock,
  Sparkles,
  Star,
} from 'lucide-react';
import BadgeGrid from '../components/common/BadgeGrid.jsx';
import RankProgressCard from '../components/common/RankProgressCard.jsx';
import SkillCharts from '../components/common/SkillCharts.jsx';
import StatCard from '../components/common/StatCard.jsx';
import { TOTAL_LEVELS_PER_GAME } from '../constants/levels.js';
import { GAME_LIST, GAMES, SKILLS } from '../constants/theme.js';
import { useApp } from '../context/AppContext.jsx';
import {
  countCompletedLevels,
  countUnlockedLevels,
  getParentPracticeSuggestion,
  sumGameStars,
} from '../engines/rewardEngine.js';

export default function ParentDashboard() {
  const { state, currentUser } = useApp();
  const [historyFilter, setHistoryFilter] = useState('all'); // 'all' | 'games' | 'tasks'

  const childId = currentUser?.linkedChildIds?.[0] || 'child-leo';
  const childProfile = state.children[childId];
  const progress = state.progressByChild[childId];
  const childSessions = state.sessions.filter((s) => s.childId === childId);
  const childNotes = state.notes.filter(
    (n) => n.childId === childId && n.sharedWithParent === true
  );
  const childTasks = state.tasks.filter((t) => t.childId === childId);
  const completedTasks = childTasks.filter((t) => t.status === 'completed');

  const completedLevelsCount =
    countCompletedLevels(progress?.levels?.memory) +
    countCompletedLevels(progress?.levels?.focus) +
    countCompletedLevels(progress?.levels?.pattern);

  const unlockedLevelsCount =
    countUnlockedLevels(progress?.levels?.memory) +
    countUnlockedLevels(progress?.levels?.focus) +
    countUnlockedLevels(progress?.levels?.pattern);

  const suggestion = useMemo(
    () => getParentPracticeSuggestion(childProfile, progress, childSessions),
    [childProfile, progress, childSessions]
  );

  const combinedActivityHistory = useMemo(() => {
    const gameItems = childSessions.map((sess) => ({
      id: sess.id,
      kind: 'games',
      title: `${GAMES[sess.gameId]?.title} — Level ${sess.level}`,
      subtitle: `${GAMES[sess.gameId]?.skillName} • Comfort/Accuracy ${sess.accuracy}% • ${sess.durationSeconds}s`,
      badgeText: `${sess.starsEarned} ⭐`,
      timestamp: sess.completedAt,
    }));

    const taskItems = completedTasks.map((task) => ({
      id: task.id,
      kind: 'tasks',
      title: `Task Helper: ${task.title}`,
      subtitle: `Completed all ${task.steps.length} manageable steps`,
      badgeText: 'Task Done ✓',
      timestamp: task.completedAt || task.createdAt,
    }));

    const merged = [...gameItems, ...taskItems].sort(
      (a, b) => new Date(b.timestamp) - new Date(a.timestamp)
    );

    if (historyFilter === 'all') return merged;
    return merged.filter((item) => item.kind === historyFilter);
  }, [childSessions, completedTasks, historyFilter]);

  const skillSummaryCards = [
    {
      skillId: 'working_memory',
      game: GAMES.memory,
      data: progress?.skills?.working_memory || { score: 0, sessions: 0, avgAccuracy: 0 },
      completed: countCompletedLevels(progress?.levels?.memory),
      stars: sumGameStars(progress?.levels?.memory),
    },
    {
      skillId: 'attention',
      game: GAMES.focus,
      data: progress?.skills?.attention || { score: 0, sessions: 0, avgAccuracy: 0 },
      completed: countCompletedLevels(progress?.levels?.focus),
      stars: sumGameStars(progress?.levels?.focus),
    },
    {
      skillId: 'pattern_recognition',
      game: GAMES.pattern,
      data: progress?.skills?.pattern_recognition || { score: 0, sessions: 0, avgAccuracy: 0 },
      completed: countCompletedLevels(progress?.levels?.pattern),
      stars: sumGameStars(progress?.levels?.pattern),
    },
  ];

  return (
    <div className="space-y-7">
      {/* 1. Child Profile & Educational Practice Notice */}
      <section className="rounded-3xl border border-[#BFD9F2] bg-gradient-to-r from-[#EDF5FD] to-[#F4F8FC] p-6 shadow-xs sm:p-7">
        <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-center">
          <div className="flex items-center gap-4">
            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-3xl bg-white text-3xl shadow-xs">
              {childProfile?.avatar}
            </div>
            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-[#234F75]">
                Child Practice Profile • Parent View
              </p>
              <h1 className="text-2xl font-bold text-[#1E293B]">
                {childProfile?.name}{' '}
                <span className="text-base font-semibold text-[#52637A]">
                  (Age {childProfile?.age})
                </span>
              </h1>
              <p className="text-sm text-[#475569]">{childProfile?.focusGoal}</p>
            </div>
          </div>

          {/* 10. Suggested Next Practice Activity */}
          <div className="max-w-md rounded-2xl border border-[#BFD9F2] bg-white p-4 shadow-xs">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#3B729F]">
              <Compass className="h-4 w-4" />
              <span>Suggested Next Practice</span>
            </div>
            <p className="mt-1 text-base font-bold text-[#1E293B]">
              {suggestion.gameTitle} — Level {suggestion.level} ({suggestion.skillName})
            </p>
            <p className="mt-1 text-xs leading-relaxed text-[#475569]">
              {suggestion.reason}
            </p>
          </div>
        </div>

        <div className="mt-4 flex items-start gap-2 rounded-2xl border border-white/80 bg-white/75 px-4 py-2.5 text-xs text-[#475569]">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#3B729F]" />
          <span>
            This summary shows everyday practice effort and comfort levels in plain language. FocusStep is an educational practice tool and does not provide medical conclusions or diagnostic labels.
          </span>
        </div>
      </section>

      {/* 2, 3, 4. Total Stars, Completed Levels, Earned Badges, Activities */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          icon={Star}
          label="Total Stars Earned"
          value={`${progress?.totalStars || 0} / 108`}
          subtext="Shared across all 3 learning games"
          bgClass="bg-[#FFF9E8]"
          borderClass="border-[#F2DA91]"
          iconBgClass="bg-white"
          iconColorClass="text-[#C68A12]"
        />
        <StatCard
          icon={CheckCircle2}
          label="Total Completed Levels"
          value={`${completedLevelsCount} / 36`}
          subtext={`${unlockedLevelsCount} of 36 levels unlocked`}
          bgClass="bg-[#E9F7F0]"
          borderClass="border-[#BBE4CF]"
          iconBgClass="bg-white"
          iconColorClass="text-[#2F8568]"
        />
        <StatCard
          icon={Award}
          label="Earned Badges"
          value={`${progress?.earnedBadges?.length || 0} / 12`}
          subtext="Unlocked by steady practice"
          bgClass="bg-[#F1EDFB]"
          borderClass="border-[#D2C5F2]"
          iconBgClass="bg-white"
          iconColorClass="text-[#58459B]"
        />
        <StatCard
          icon={Sparkles}
          label="Practice Activities"
          value={childSessions.length + completedTasks.length}
          subtext={`${childSessions.length} game sessions • ${completedTasks.length} task plans`}
          bgClass="bg-[#EBF4FF]"
          borderClass="border-[#BFD9F2]"
          iconBgClass="bg-white"
          iconColorClass="text-[#3B729F]"
        />
      </section>

      {/* 3. Current Achievement Rank & Progress Towards Next Rank */}
      <RankProgressCard totalStars={progress?.totalStars || 0} />

      {/* 5. Skill-Wise Progress Cards + Simple Recharts */}
      <section className="space-y-4">
        <div>
          <h2 className="text-lg font-bold text-[#1E293B]">
            Skill-Wise Practice Progress
          </h2>
          <p className="text-xs text-[#52637A]">
            Plain-language overview of Working Memory, Attention, and Pattern Recognition practice.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {skillSummaryCards.map(({ skillId, game, data, completed, stars }) => (
            <div
              key={skillId}
              className={`rounded-3xl border ${game.cardBorder} ${game.cardBg} p-5 shadow-xs`}
            >
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-base font-bold text-[#1E293B]">{game.skillName}</h3>
                <span className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${game.badgeBg} ${game.badgeText}`}>
                  {data.score}% Progress
                </span>
              </div>
              <p className="mt-0.5 text-xs text-[#52637A]">Practised in {game.title}</p>

              <div className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-white/85">
                <div
                  className="h-full rounded-full transition-all duration-300"
                  style={{ width: `${data.score}%`, backgroundColor: game.chartColor }}
                />
              </div>

              <div className="mt-3 grid grid-cols-3 gap-2 rounded-2xl bg-white/75 p-2.5 text-center text-xs">
                <div>
                  <span className="block text-[10px] font-semibold text-[#52637A]">Levels</span>
                  <span className="font-bold text-[#1E293B]">{completed}/12</span>
                </div>
                <div>
                  <span className="block text-[10px] font-semibold text-[#52637A]">Stars</span>
                  <span className="font-bold text-[#1E293B]">{stars}/36 ⭐</span>
                </div>
                <div>
                  <span className="block text-[10px] font-semibold text-[#52637A]">Comfort</span>
                  <span className="font-bold text-[#1E293B]">{data.avgAccuracy}%</span>
                </div>
              </div>
            </div>
          ))}
        </div>

        <SkillCharts progress={progress} sessions={childSessions} />
      </section>

      {/* 8. Unlocked & Completed Levels (1-12 per Game) */}
      <section className="rounded-3xl border border-[#E2E8F0] bg-white p-6 shadow-xs space-y-5">
        <div>
          <h2 className="text-lg font-bold text-[#1E293B]">
            Unlocked &amp; Completed Levels (1–12 per Game)
          </h2>
          <p className="text-xs text-[#52637A]">
            Levels unlock smoothly once {childProfile?.name} earns at least 2 stars on the level before it.
          </p>
        </div>

        <div className="space-y-4">
          {GAME_LIST.map((game) => {
            const gameLevels = progress?.levels?.[game.id] || {};
            return (
              <div
                key={game.id}
                className={`rounded-2xl border ${game.cardBorder} ${game.cardBg} p-4`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-base font-bold text-[#1E293B]">
                    {game.title} ({game.skillName})
                  </h3>
                  <span className="text-xs font-bold text-[#475569]">
                    {countCompletedLevels(gameLevels)} completed • {countUnlockedLevels(gameLevels)}/{TOTAL_LEVELS_PER_GAME} unlocked
                  </span>
                </div>

                <div className="mt-3 grid grid-cols-4 gap-2 sm:grid-cols-6 lg:grid-cols-12">
                  {Array.from({ length: TOTAL_LEVELS_PER_GAME }, (_, idx) => idx + 1).map(
                    (lvl) => {
                      const info = gameLevels[lvl] || { unlocked: lvl === 1, bestStars: 0 };
                      return (
                        <div
                          key={lvl}
                          className={`flex flex-col items-center rounded-xl border p-2 text-center ${
                            info.unlocked
                              ? 'border-white bg-white shadow-xs'
                              : 'border-white/50 bg-white/45 opacity-65'
                          }`}
                        >
                          <span className="text-xs font-bold text-[#1E293B]">L{lvl}</span>
                          {info.unlocked ? (
                            <span className="mt-1 text-xs font-semibold text-[#C68A12]">
                              {info.bestStars > 0 ? `${info.bestStars}⭐` : 'Open'}
                            </span>
                          ) : (
                            <Lock className="mt-1.5 h-3.5 w-3.5 text-[#94A3B8]" />
                          )}
                        </div>
                      );
                    }
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 7. Earned Badges */}
      <section className="space-y-3">
        <div>
          <h2 className="text-lg font-bold text-[#1E293B]">
            Earned &amp; Upcoming Badges ({progress?.earnedBadges?.length || 0} / 12)
          </h2>
          <p className="text-xs text-[#52637A]">
            Earned badges celebrate consistency, curiosity, and effort across all games.
          </p>
        </div>
        <BadgeGrid earnedBadges={progress?.earnedBadges || []} showLocked />
      </section>

      {/* 6 & 9. Recent Gaming Sessions + Combined Activity History */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <section className="rounded-3xl border border-[#E2E8F0] bg-white p-6 shadow-xs">
          <h2 className="text-lg font-bold text-[#1E293B]">Recent Gaming Sessions</h2>
          <p className="text-xs text-[#52637A]">
            Latest rounds completed in Memory Challenge, Focus Quest, and Pattern Quest.
          </p>
          {childSessions.length === 0 ? (
            <p className="mt-3 text-sm text-[#52637A]">No gaming sessions recorded yet.</p>
          ) : (
            <div className="mt-4 divide-y divide-[#F1F5F9]">
              {childSessions.slice(0, 6).map((sess) => {
                const g = GAMES[sess.gameId];
                return (
                  <div
                    key={sess.id}
                    className="flex flex-wrap items-center justify-between gap-2 py-3"
                  >
                    <div>
                      <p className="text-sm font-bold text-[#1E293B]">
                        {g.title} — Level {sess.level}
                      </p>
                      <p className="flex items-center gap-2 text-xs text-[#52637A]">
                        <Clock className="h-3.5 w-3.5" />
                        <span>{new Date(sess.completedAt).toLocaleDateString()}</span>
                        <span>• {g.skillName}</span>
                        <span>• {sess.accuracy}% comfort</span>
                      </p>
                    </div>
                    <span className="rounded-xl bg-[#FFF8E3] px-3 py-1 text-xs font-bold text-[#8C5B12]">
                      {sess.starsEarned} ⭐
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        <section className="rounded-3xl border border-[#E2E8F0] bg-white p-6 shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-lg font-bold text-[#1E293B]">Activity History</h2>
              <p className="text-xs text-[#52637A]">
                All recent game sessions and Task Helper steps together.
              </p>
            </div>
            <div className="flex gap-1.5">
              {[
                { id: 'all', label: 'All' },
                { id: 'games', label: 'Games' },
                { id: 'tasks', label: 'Tasks' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setHistoryFilter(tab.id)}
                  className={`rounded-xl px-3 py-1 text-xs font-bold ${
                    historyFilter === tab.id
                      ? 'bg-[#3B729F] text-white'
                      : 'bg-[#F1F5F9] text-[#475569]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {combinedActivityHistory.length === 0 ? (
            <p className="mt-4 text-sm text-[#52637A]">No activity history in this filter yet.</p>
          ) : (
            <div className="mt-4 max-h-80 divide-y divide-[#F1F5F9] overflow-y-auto pr-1">
              {combinedActivityHistory.slice(0, 12).map((item) => (
                <div key={item.id} className="flex items-center justify-between gap-3 py-3">
                  <div className="flex items-start gap-2.5">
                    <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-xl bg-[#F0F5FA] text-[#3B729F]">
                      {item.kind === 'tasks' ? (
                        <ListChecks className="h-4 w-4 text-[#2F8568]" />
                      ) : (
                        <Sparkles className="h-4 w-4" />
                      )}
                    </span>
                    <div>
                      <p className="text-sm font-bold text-[#1E293B]">{item.title}</p>
                      <p className="text-xs text-[#52637A]">
                        {new Date(item.timestamp).toLocaleDateString()} • {item.subtitle}
                      </p>
                    </div>
                  </div>
                  <span className="shrink-0 rounded-xl bg-[#F8FAFC] px-2.5 py-1 text-xs font-bold text-[#334155] border border-[#E2E8F0]">
                    {item.badgeText}
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      {/* Supportive Educator/Therapist Notes */}
      <section className="rounded-3xl border border-[#E2E8F0] bg-white p-6 shadow-xs">
        <div className="flex items-center gap-2">
          <FileText className="h-5 w-5 text-[#58459B]" />
          <h2 className="text-lg font-bold text-[#1E293B]">Practice Guidance Notes</h2>
        </div>
        {childNotes.length === 0 ? (
          <p className="mt-3 text-sm text-[#52637A]">No guidance notes added yet.</p>
        ) : (
          <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2">
            {childNotes.map((note) => {
              const skillInfo = SKILLS[note.skillTag];
              return (
                <div
                  key={note.id}
                  className="rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-4"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold text-[#4B3C82]">
                      {skillInfo ? skillInfo.name : 'General Practice Tip'}
                    </span>
                    <span className="text-[11px] text-[#64748B]">
                      {new Date(note.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                  <p className="mt-1.5 text-sm text-[#334155]">{note.content}</p>
                  <p className="mt-1 text-[11px] font-medium text-[#64748B]">
                    — {note.therapistName}
                  </p>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
