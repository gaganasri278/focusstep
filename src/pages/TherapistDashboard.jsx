import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  Award,
  CheckCircle2,
  ClipboardList,
  Edit3,
  Info,
  Lock,
  Plus,
  ShieldCheck,
  Sliders,
  Sparkles,
  Star,
  Trash2,
  TrendingUp,
  Unlock,
  Users,
} from 'lucide-react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import RankProgressCard from '../components/common/RankProgressCard.jsx';
import SkillCharts from '../components/common/SkillCharts.jsx';
import StatCard from '../components/common/StatCard.jsx';
import { TOTAL_LEVELS_PER_GAME } from '../constants/levels.js';
import { getRankForStars } from '../constants/ranks.js';
import { GAME_LIST, GAMES, SKILLS } from '../constants/theme.js';
import { useApp } from '../context/AppContext.jsx';
import {
  countCompletedLevels,
  countUnlockedLevels,
} from '../engines/rewardEngine.js';
import {
  buildProgressOverTimeSeries,
  buildStarAndBadgeHistory,
  getAssignedChildrenSummaries,
} from '../services/therapistService.js';

export default function TherapistDashboard() {
  const {
    state,
    currentUser,
    addTherapistNote,
    updateTherapistNote,
    deleteTherapistNote,
    setChildAssignedNext,
    toggleTherapistLevelAccess,
  } = useApp();

  const assignedSummaries = useMemo(
    () => getAssignedChildrenSummaries(state, currentUser),
    [state, currentUser]
  );

  const [selectedChildId, setSelectedChildId] = useState(
    () => assignedSummaries[0]?.profile.id || 'child-leo'
  );
  const [sessionFilter, setSessionFilter] = useState('all');

  // Session notes state (therapist-owned)
  const [noteContent, setNoteContent] = useState('');
  const [noteSkillTag, setNoteSkillTag] = useState('general');
  const [shareWithParent, setShareWithParent] = useState(false);
  const [noteError, setNoteError] = useState('');
  const [editingNoteId, setEditingNoteId] = useState(null);
  const [editText, setEditText] = useState('');

  // Assignment control state
  const [assignGameId, setAssignGameId] = useState('memory');
  const [assignLevel, setAssignLevel] = useState(1);
  const [assignSavedMsg, setAssignSavedMsg] = useState('');

  const childProfile = state.children[selectedChildId];
  const progress = state.progressByChild[selectedChildId];
  const allChildSessions = useMemo(
    () => state.sessions.filter((s) => s.childId === selectedChildId),
    [state.sessions, selectedChildId]
  );

  const filteredSessions =
    sessionFilter === 'all'
      ? allChildSessions
      : allChildSessions.filter((s) => s.gameId === sessionFilter);

  const childNotes = useMemo(
    () =>
      state.notes.filter(
        (n) => n.childId === selectedChildId && n.therapistId === currentUser?.id
      ),
    [state.notes, selectedChildId, currentUser?.id]
  );

  const progressOverTimeData = useMemo(
    () => buildProgressOverTimeSeries(allChildSessions),
    [allChildSessions]
  );

  const starAndBadgeHistory = useMemo(
    () => buildStarAndBadgeHistory(progress, allChildSessions),
    [progress, allChildSessions]
  );

  const completedLevelsCount =
    countCompletedLevels(progress?.levels?.memory) +
    countCompletedLevels(progress?.levels?.focus) +
    countCompletedLevels(progress?.levels?.pattern);

  const unlockedLevelsCount =
    countUnlockedLevels(progress?.levels?.memory) +
    countUnlockedLevels(progress?.levels?.focus) +
    countUnlockedLevels(progress?.levels?.pattern);

  const handleAddNote = (e) => {
    e.preventDefault();
    if (!noteContent.trim()) {
      setNoteError('Please enter a practice observation note before saving.');
      return;
    }
    setNoteError('');
    addTherapistNote({
      childId: selectedChildId,
      skillTag: noteSkillTag,
      content: noteContent,
      sharedWithParent: shareWithParent,
    });
    setNoteContent('');
    setShareWithParent(false);
  };

  const handleSaveEditedNote = (note) => {
    if (!editText.trim()) return;
    updateTherapistNote(note.id, {
      skillTag: note.skillTag,
      content: editText,
    });
    setEditingNoteId(null);
    setEditText('');
  };

  const handleAssignRecommended = (e) => {
    e.preventDefault();
    setChildAssignedNext(selectedChildId, {
      gameId: assignGameId,
      level: Number(assignLevel),
    });
    setAssignSavedMsg(
      `Assigned ${GAMES[assignGameId].title} Level ${assignLevel} for ${childProfile?.name}.`
    );
    setTimeout(() => setAssignSavedMsg(''), 3500);
  };

  return (
    <div className="space-y-6">
      {/* Therapist Workspace Header & Practice Record Notice */}
      <section className="rounded-3xl border border-[#D2C5F2] bg-gradient-to-r from-[#F4F0FC] to-[#F7F9FC] p-6 shadow-xs">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white text-2xl shadow-xs">
              {currentUser?.avatar}
            </div>
            <div>
              <div className="inline-flex items-center gap-1.5 rounded-full bg-white/90 px-3 py-0.5 text-xs font-bold text-[#4B3C82] border border-[#D2C5F2]">
                <ShieldCheck className="h-3.5 w-3.5" />
                <span>Therapist &amp; Educator Workspace (Separate Account)</span>
              </div>
              <h1 className="mt-1 text-2xl font-bold text-[#1E293B]">
                {currentUser?.name}
              </h1>
              <p className="text-xs font-medium text-[#52637A]">
                {currentUser?.subtitle} • {assignedSummaries.length} Assigned Students
              </p>
            </div>
          </div>
        </div>

        <div className="mt-4 flex items-start gap-2.5 rounded-2xl border border-[#D2C5F2] bg-white/85 px-4 py-2.5 text-xs text-[#475569]">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#58459B]" />
          <span>
            <strong>Practice Records Notice:</strong> This dashboard displays educational practice activity records to support guided learning. Game performance does not diagnose, measure, or treat ADHD or learning disabilities.
          </span>
        </div>
      </section>

      {/* 2. List of Assigned Children */}
      <section className="rounded-3xl border border-[#D2C5F2] bg-white p-5 shadow-xs sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <Users className="h-5 w-5 text-[#58459B]" />
            <h2 className="text-lg font-bold text-[#1E293B]">
              Assigned Students ({assignedSummaries.length})
            </h2>
          </div>
          <span className="text-xs font-semibold text-[#52637A]">
            Select a student to review practice records, notes, and level assignments
          </span>
        </div>

        <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-3">
          {assignedSummaries.map(({ profile, progress: p, sessionsCount }) => {
            const rank = getRankForStars(p.totalStars).current;
            const isSelected = profile.id === selectedChildId;

            return (
              <button
                key={profile.id}
                type="button"
                onClick={() => {
                  setSelectedChildId(profile.id);
                  setAssignSavedMsg('');
                  setEditingNoteId(null);
                }}
                className={`flex items-center justify-between gap-3 rounded-2xl border-2 p-4 text-left transition-colors ${
                  isSelected
                    ? 'border-[#6D5CAE] bg-[#F1EDFB]'
                    : 'border-[#E2E8F0] bg-[#F8FAFC] hover:bg-[#F1F5F9]'
                }`}
              >
                <div className="flex items-center gap-3">
                  <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-2xl shadow-xs">
                    {profile.avatar}
                  </span>
                  <div>
                    <div className="text-base font-bold text-[#1E293B]">
                      {profile.name}{' '}
                      <span className="text-xs font-medium text-[#52637A]">
                        (Age {profile.age})
                      </span>
                    </div>
                    <div className="text-xs font-semibold text-[#4B3C82]">
                      {rank.emoji} {rank.name} • {sessionsCount} sessions
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-sm font-bold text-[#1E293B]">{p.totalStars} ⭐</div>
                  <div className="text-[11px] text-[#52637A]">
                    {p.earnedBadges.length}/12 badges
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* 3. Child Profile & Activity Overview */}
      {childProfile && progress && (
        <>
          <section className="rounded-3xl border border-[#E2E8F0] bg-white p-5 shadow-xs sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3.5">
                <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#F1EDFB] text-3xl">
                  {childProfile.avatar}
                </span>
                <div>
                  <h2 className="text-xl font-bold text-[#1E293B]">
                    {childProfile.name} (Age {childProfile.age}) — Activity Overview
                  </h2>
                  <p className="text-sm text-[#475569]">
                    Practice Focus: {childProfile.focusGoal}
                  </p>
                </div>
              </div>
              <div className="rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] px-4 py-2 text-xs font-semibold text-[#475569]">
                Last Practice:{' '}
                <strong className="text-[#1E293B]">
                  {allChildSessions[0]
                    ? new Date(allChildSessions[0].completedAt).toLocaleDateString()
                    : 'No sessions yet'}
                </strong>
              </div>
            </div>

            <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <StatCard
                icon={Star}
                label="Total Practice Stars"
                value={`${progress.totalStars} / 108`}
                subtext="Across all 3 practice areas"
                bgClass="bg-[#FFF9E8]"
                borderClass="border-[#F2DA91]"
                iconBgClass="bg-white"
                iconColorClass="text-[#C68A12]"
              />
              <StatCard
                icon={CheckCircle2}
                label="Completed & Unlocked"
                value={`${completedLevelsCount} / 36`}
                subtext={`${unlockedLevelsCount} unlocked • ${allChildSessions.length} sessions`}
                bgClass="bg-[#E9F7F0]"
                borderClass="border-[#BBE4CF]"
                iconBgClass="bg-white"
                iconColorClass="text-[#2F8568]"
              />
              <StatCard
                icon={Award}
                label="Badges Unlocked"
                value={`${progress.earnedBadges.length} / 12`}
                subtext={`${progress.completedTasksCount || 0} Task Helper plans`}
                bgClass="bg-[#F1EDFB]"
                borderClass="border-[#D2C5F2]"
                iconBgClass="bg-white"
                iconColorClass="text-[#58459B]"
              />
              <StatCard
                icon={ClipboardList}
                label="Assigned Practice Next"
                value={
                  childProfile.assignedNext
                    ? `Lv ${childProfile.assignedNext.level}`
                    : 'Adaptive'
                }
                subtext={
                  childProfile.assignedNext
                    ? GAMES[childProfile.assignedNext.gameId]?.title
                    : 'No manual override active'
                }
                bgClass="bg-[#EBF4FF]"
                borderClass="border-[#BFD9F2]"
                iconBgClass="bg-white"
                iconColorClass="text-[#3B729F]"
              />
            </div>
          </section>

          <RankProgressCard totalStars={progress.totalStars} compact />

          {/* 4. Skill-Wise Progress Charts */}
          <SkillCharts progress={progress} sessions={allChildSessions} />

          {/* 10. Progress Over Time Chart */}
          <section className="rounded-3xl border border-[#E2E8F0] bg-white p-6 shadow-xs">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <TrendingUp className="h-5 w-5 text-[#2F8568]" />
                <div>
                  <h2 className="text-lg font-bold text-[#1E293B]">
                    Practice Progress Over Time
                  </h2>
                  <p className="text-xs text-[#52637A]">
                    Cumulative stars earned and session comfort (%) across chronological practice sessions.
                  </p>
                </div>
              </div>
            </div>

            {progressOverTimeData.length === 0 ? (
              <p className="mt-4 text-sm text-[#52637A]">
                No practice sessions recorded yet to chart over time.
              </p>
            ) : (
              <div className="mt-4 h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart
                    data={progressOverTimeData}
                    margin={{ top: 10, right: 16, left: -12, bottom: 5 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                    <XAxis dataKey="sessionLabel" tick={{ fontSize: 12, fill: '#475569' }} />
                    <YAxis tick={{ fontSize: 12, fill: '#475569' }} />
                    <Tooltip
                      contentStyle={{
                        borderRadius: '14px',
                        borderColor: '#DCE6F2',
                        fontSize: '13px',
                      }}
                    />
                    <Area
                      type="monotone"
                      dataKey="cumulativeSessionStars"
                      name="Cumulative Stars"
                      stroke="#3B729F"
                      fill="#DCEEFF"
                      strokeWidth={2.5}
                    />
                    <Area
                      type="monotone"
                      dataKey="accuracy"
                      name="Session Comfort %"
                      stroke="#2F8568"
                      fill="#E9F7F0"
                      strokeWidth={2}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            )}
          </section>

          {/* 5 & 9. Completed/Unlocked Levels & Recommended Practice Assignment */}
          <section className="rounded-3xl border border-[#DCE6F2] bg-white p-6 shadow-xs space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <Sliders className="h-5 w-5 text-[#3B729F]" />
                <div>
                  <h2 className="text-lg font-bold text-[#1E293B]">
                    Level Assignment &amp; Completed/Unlocked Overview
                  </h2>
                  <p className="text-xs text-[#52637A]">
                    Assign a recommended practice level for {childProfile.name}, or adjust level access across Levels 2–12.
                  </p>
                </div>
              </div>
            </div>

            <form
              onSubmit={handleAssignRecommended}
              className="flex flex-wrap items-end gap-3 rounded-2xl border border-[#BFD9F2] bg-[#F5FAFF] p-4"
            >
              <div className="w-full min-w-0 sm:w-auto">
                <label className="block text-xs font-bold text-[#234F75]">Practice Game</label>
                <select
                  value={assignGameId}
                  onChange={(e) => setAssignGameId(e.target.value)}
                  className="mt-1 w-full max-w-full rounded-xl border border-[#CBD5E1] bg-white px-3 py-2 text-sm font-semibold text-[#1E293B] sm:w-auto"
                >
                  {GAME_LIST.map((g) => (
                    <option key={g.id} value={g.id}>
                      {g.title} ({g.skillName})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#234F75]">
                  Recommended Level (1–12)
                </label>
                <select
                  value={assignLevel}
                  onChange={(e) => setAssignLevel(Number(e.target.value))}
                  className="mt-1 rounded-xl border border-[#CBD5E1] bg-white px-3 py-2 text-sm font-semibold text-[#1E293B]"
                >
                  {Array.from({ length: TOTAL_LEVELS_PER_GAME }, (_, i) => i + 1).map((lvl) => (
                    <option key={lvl} value={lvl}>
                      Level {lvl}
                    </option>
                  ))}
                </select>
              </div>

              <button
                type="submit"
                className="rounded-xl bg-[#3B729F] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#316188]"
              >
                Assign Recommended Level
              </button>

              {childProfile.assignedNext && (
                <button
                  type="button"
                  onClick={() => setChildAssignedNext(selectedChildId, null)}
                  className="rounded-xl border border-[#CBD5E1] bg-white px-4 py-2.5 text-xs font-bold text-[#52637A] hover:bg-[#F8FAFC]"
                >
                  Clear Assignment
                </button>
              )}

              {assignSavedMsg && (
                <span className="text-xs font-bold text-[#2F8568]">{assignSavedMsg}</span>
              )}
            </form>

            <div className="space-y-3">
              {GAME_LIST.map((game) => {
                const gameLevels = progress.levels[game.id];
                const completedCount = countCompletedLevels(gameLevels);
                const unlockedCount = countUnlockedLevels(gameLevels);

                return (
                  <div
                    key={game.id}
                    className={`rounded-2xl border ${game.cardBorder} ${game.cardBg} p-4`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3 className="text-sm font-bold text-[#1E293B]">
                        {game.title} — Click Levels 2–12 to Toggle Access
                      </h3>
                      <span className="text-xs font-bold text-[#475569]">
                        {completedCount} completed • {unlockedCount}/{TOTAL_LEVELS_PER_GAME} unlocked
                      </span>
                    </div>

                    <div className="mt-3 grid grid-cols-4 gap-2 sm:grid-cols-6 lg:grid-cols-12">
                      {Array.from({ length: TOTAL_LEVELS_PER_GAME }, (_, i) => i + 1).map(
                        (lvl) => {
                          const info = gameLevels[lvl];
                          const isLvl1 = lvl === 1;
                          return (
                            <button
                              key={lvl}
                              type="button"
                              disabled={isLvl1}
                              title={
                                isLvl1
                                  ? 'Level 1 is always open'
                                  : info.unlocked
                                  ? 'Click to lock this level'
                                  : 'Click to unlock this level'
                              }
                              onClick={() =>
                                toggleTherapistLevelAccess(
                                  selectedChildId,
                                  game.id,
                                  lvl,
                                  info.unlocked ? 'lock' : 'unlock'
                                )
                              }
                              className={`flex flex-col items-center rounded-xl border p-2 text-center transition-colors ${
                                info.unlocked
                                  ? 'border-white bg-white shadow-xs hover:bg-[#FFF5F5]'
                                  : 'border-white/50 bg-white/45 opacity-75 hover:bg-white'
                              } ${isLvl1 ? 'cursor-default' : 'cursor-pointer'}`}
                            >
                              <span className="text-xs font-bold text-[#1E293B]">L{lvl}</span>
                              <span className="mt-1 flex items-center gap-0.5 text-[11px] font-semibold">
                                {info.unlocked ? (
                                  <>
                                    <Unlock className="h-3 w-3 text-[#2F8568]" />
                                    <span className="text-[#C68A12]">
                                      {info.bestStars > 0 ? `${info.bestStars}⭐` : 'Open'}
                                    </span>
                                  </>
                                ) : (
                                  <Lock className="h-3.5 w-3.5 text-[#94A3B8]" />
                                )}
                              </span>
                            </button>
                          );
                        }
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* 6, 7 & 8. Recent Game Sessions, Star & Badge History, and Private Session Notes */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            {/* 6. Recent Game Sessions */}
            <section className="rounded-3xl border border-[#E2E8F0] bg-white p-6 shadow-xs lg:col-span-6">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-lg font-bold text-[#1E293B]">Recent Game Sessions</h2>
                <div className="flex flex-wrap gap-1.5">
                  {[
                    { id: 'all', label: 'All' },
                    { id: 'memory', label: 'Memory' },
                    { id: 'focus', label: 'Focus' },
                    { id: 'pattern', label: 'Pattern' },
                  ].map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setSessionFilter(tab.id)}
                      className={`rounded-xl px-3 py-1 text-xs font-bold ${
                        sessionFilter === tab.id
                          ? 'bg-[#3B729F] text-white'
                          : 'bg-[#F1F5F9] text-[#475569]'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>
              </div>

              {filteredSessions.length === 0 ? (
                <p className="mt-4 text-sm text-[#52637A]">
                  No sessions recorded in this filter yet.
                </p>
              ) : (
                <div className="mt-4 max-h-80 divide-y divide-[#F1F5F9] overflow-y-auto pr-1">
                  {filteredSessions.map((sess) => {
                    const g = GAMES[sess.gameId];
                    return (
                      <div key={sess.id} className="flex items-center justify-between gap-3 py-3">
                        <div>
                          <div className="flex items-center gap-2">
                            <span
                              className={`rounded-lg px-2 py-0.5 text-[11px] font-bold ${g.badgeBg} ${g.badgeText}`}
                            >
                              {g.title}
                            </span>
                            <span className="text-sm font-bold text-[#1E293B]">
                              Level {sess.level}
                            </span>
                          </div>
                          <p className="mt-1 text-xs text-[#52637A]">
                            {new Date(sess.completedAt).toLocaleString()} • Comfort{' '}
                            {sess.accuracy}% • {sess.attempts} tries • {sess.durationSeconds}s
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

            {/* 7. Star & Badge History */}
            <section className="rounded-3xl border border-[#E2E8F0] bg-white p-6 shadow-xs lg:col-span-6">
              <div className="flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-[#C68A12]" />
                <div>
                  <h2 className="text-lg font-bold text-[#1E293B]">Star &amp; Badge History</h2>
                  <p className="text-xs text-[#52637A]">
                    Chronological log of stars earned, badges unlocked, and rank milestones.
                  </p>
                </div>
              </div>

              {starAndBadgeHistory.length === 0 ? (
                <p className="mt-4 text-sm text-[#52637A]">No star or badge events yet.</p>
              ) : (
                <div className="mt-4 max-h-80 divide-y divide-[#F1F5F9] overflow-y-auto pr-1">
                  {starAndBadgeHistory.slice(0, 15).map((item) => (
                    <div key={item.id} className="flex items-center justify-between gap-3 py-3">
                      <div>
                        <p className="text-sm font-bold text-[#1E293B]">{item.title}</p>
                        <p className="text-xs text-[#52637A]">
                          {new Date(item.timestamp).toLocaleDateString()} • {item.detail}
                        </p>
                      </div>
                      <span
                        className={`shrink-0 rounded-xl px-2.5 py-1 text-xs font-bold ${
                          item.kind === 'badge'
                            ? 'bg-[#F1EDFB] text-[#4B3C82]'
                            : 'bg-[#FFF8E3] text-[#8C5B12]'
                        }`}
                      >
                        {item.highlight}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>

          {/* 8. Therapist Session Notes (Separate from Child/Parent by default) */}
          <section className="rounded-3xl border border-[#E2E8F0] bg-white p-6 shadow-xs">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-lg font-bold text-[#1E293B]">
                  Session Notes for {childProfile.name}
                </h2>
                <p className="text-xs text-[#52637A]">
                  Private to your Therapist account unless you explicitly choose to share a practice tip with the parent.
                </p>
              </div>
            </div>

            <form onSubmit={handleAddNote} className="mt-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <label className="text-xs font-bold text-[#475569]">Practice Area:</label>
                  <select
                    value={noteSkillTag}
                    onChange={(e) => setNoteSkillTag(e.target.value)}
                    className="rounded-xl border border-[#CBD5E1] bg-[#F8FAFC] px-3 py-1.5 text-xs font-semibold text-[#1E293B]"
                  >
                    <option value="general">General Practice Note</option>
                    <option value="working_memory">Working Memory</option>
                    <option value="attention">Attention</option>
                    <option value="pattern_recognition">Pattern Recognition</option>
                  </select>
                </div>

                <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#475569] cursor-pointer">
                  <input
                    type="checkbox"
                    checked={shareWithParent}
                    onChange={(e) => setShareWithParent(e.target.checked)}
                    className="h-4 w-4 rounded border-[#CBD5E1]"
                  />
                  <span>Also share this guidance tip with Parent view</span>
                </label>
              </div>

              <textarea
                rows={3}
                value={noteContent}
                onChange={(e) => {
                  setNoteContent(e.target.value);
                  setNoteError('');
                }}
                placeholder={`Record practice observations for ${childProfile.name} (non-diagnostic)...`}
                className="w-full rounded-2xl border border-[#CBD5E1] bg-[#F8FAFC] p-3 text-sm text-[#1E293B] focus:border-[#6D5CAE] focus:bg-white focus:outline-none"
              />

              {noteError && (
                <div
                  role="alert"
                  className="flex items-center gap-2 rounded-xl border border-[#F4C2BA] bg-[#FDEEEB] px-3 py-2 text-xs font-semibold text-[#8C372B]"
                >
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  <span>{noteError}</span>
                </div>
              )}

              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-2xl bg-[#6D5CAE] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#5B4B96]"
              >
                <Plus className="h-4 w-4" />
                <span>Save Session Note</span>
              </button>
            </form>

            <div className="mt-5 grid grid-cols-1 gap-3 md:grid-cols-2">
              {childNotes.map((note) => {
                const skillObj = SKILLS[note.skillTag];
                const isEditing = editingNoteId === note.id;

                return (
                  <div
                    key={note.id}
                    className="rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="rounded-lg bg-[#F1EDFB] px-2.5 py-0.5 text-[11px] font-bold text-[#4B3C82]">
                          {skillObj ? skillObj.name : 'General'}
                        </span>
                        <span
                          className={`rounded-lg px-2 py-0.5 text-[10px] font-bold ${
                            note.sharedWithParent
                              ? 'bg-[#E9F7F0] text-[#1F5C47]'
                              : 'bg-white text-[#64748B] border border-[#E2E8F0]'
                          }`}
                        >
                          {note.sharedWithParent ? 'Shared Tip' : 'Therapist Only'}
                        </span>
                      </div>
                      <div className="flex items-center gap-1">
                        <span className="mr-1 text-[11px] text-[#64748B]">
                          {new Date(note.createdAt).toLocaleDateString()}
                        </span>
                        <button
                          type="button"
                          aria-label="Edit note"
                          onClick={() => {
                            setEditingNoteId(note.id);
                            setEditText(note.content);
                          }}
                          className="rounded-lg p-1 text-[#52637A] hover:bg-white"
                        >
                          <Edit3 className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          aria-label="Delete note"
                          onClick={() => deleteTherapistNote(note.id)}
                          className="rounded-lg p-1 text-[#52637A] hover:bg-white hover:text-[#8C372B]"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>

                    {isEditing ? (
                      <div className="mt-2 space-y-2">
                        <textarea
                          rows={2}
                          value={editText}
                          onChange={(e) => setEditText(e.target.value)}
                          className="w-full rounded-xl border border-[#CBD5E1] bg-white p-2 text-sm"
                        />
                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={() => handleSaveEditedNote(note)}
                            className="rounded-xl bg-[#2F8568] px-3 py-1 text-xs font-bold text-white"
                          >
                            Save
                          </button>
                          <button
                            type="button"
                            onClick={() => setEditingNoteId(null)}
                            className="rounded-xl border border-[#CBD5E1] bg-white px-3 py-1 text-xs font-semibold text-[#52637A]"
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    ) : (
                      <p className="mt-2 text-sm text-[#334155]">{note.content}</p>
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        </>
      )}
    </div>
  );
}
