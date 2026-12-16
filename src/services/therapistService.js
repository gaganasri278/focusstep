import { GAMES } from '../constants/theme.js';
import { BADGES } from '../constants/badges.js';
import { ACHIEVEMENT_RANKS } from '../constants/ranks.js';

/**
 * Therapist Service Module
 * Abstracts therapist-scoped queries and aggregations so local offline storage
 * can later be replaced by secure cloud storage / multi-device API calls.
 */
export function getAssignedChildrenSummaries(state, therapistAccount) {
  const assignedIds = therapistAccount?.linkedChildIds || [];
  return assignedIds
    .map((childId) => {
      const profile = state.children[childId];
      const progress = state.progressByChild[childId];
      if (!profile || !progress) return null;
      const sessions = state.sessions.filter((s) => s.childId === childId);
      return {
        profile,
        progress,
        sessionsCount: sessions.length,
        lastActiveAt: sessions[0]?.completedAt || null,
      };
    })
    .filter(Boolean);
}

export function buildProgressOverTimeSeries(childSessions = []) {
  const chronological = [...childSessions].sort(
    (a, b) => new Date(a.completedAt) - new Date(b.completedAt)
  );

  let cumulativeStars = 0;
  return chronological.map((sess, idx) => {
    cumulativeStars += sess.starsEarned || 0;
    const gameMeta = GAMES[sess.gameId];
    return {
      sessionLabel: `S${idx + 1}`,
      dateLabel: new Date(sess.completedAt).toLocaleDateString(),
      gameTitle: gameMeta?.title || sess.gameId,
      level: sess.level,
      accuracy: sess.accuracy,
      starsEarned: sess.starsEarned,
      cumulativeSessionStars: cumulativeStars,
    };
  });
}

export function buildStarAndBadgeHistory(progress, childSessions = []) {
  const badgeHistory = (progress?.earnedBadges || [])
    .map((entry) => {
      const meta = BADGES.find((b) => b.id === entry.badgeId);
      if (!meta) return null;
      return {
        id: `badge-${entry.badgeId}`,
        kind: 'badge',
        title: `Badge Earned: ${meta.name}`,
        detail: meta.description,
        timestamp: entry.earnedAt,
        highlight: '🏅',
      };
    })
    .filter(Boolean);

  const starHistory = childSessions.map((sess) => {
    const gameMeta = GAMES[sess.gameId];
    const rankMeta = sess.rankUpTo
      ? ACHIEVEMENT_RANKS.find((r) => r.id === sess.rankUpTo)
      : null;
    return {
      id: `star-${sess.id}`,
      kind: 'stars',
      title: `${gameMeta?.title || sess.gameId} — Level ${sess.level}`,
      detail: rankMeta
        ? `Earned ${sess.starsEarned} ⭐ • Reached Rank: ${rankMeta.name}`
        : `Earned ${sess.starsEarned} ⭐ (${sess.accuracy}% comfort)`,
      timestamp: sess.completedAt,
      highlight: `${sess.starsEarned} ⭐`,
    };
  });

  return [...badgeHistory, ...starHistory].sort(
    (a, b) => new Date(b.timestamp) - new Date(a.timestamp)
  );
}
