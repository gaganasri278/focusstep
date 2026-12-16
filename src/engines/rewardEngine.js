import { BADGES } from '../constants/badges.js';
import { TOTAL_LEVELS_PER_GAME } from '../constants/levels.js';
import { getRankForStars } from '../constants/ranks.js';
import { GAMES } from '../constants/theme.js';

export function createInitialGameLevels() {
  const levels = {};
  for (let lvl = 1; lvl <= TOTAL_LEVELS_PER_GAME; lvl += 1) {
    levels[lvl] = {
      level: lvl,
      unlocked: lvl === 1,
      bestStars: 0,
      attempts: 0,
      completions: 0,
      bestAccuracy: 0,
      therapistUnlocked: false,
      therapistLocked: false,
      lastPlayedAt: null,
    };
  }
  return levels;
}

export function createInitialChildProgress(childId) {
  return {
    childId,
    totalStars: 0,
    currentRankId: 'beginner',
    earnedBadges: [],
    completedTasksCount: 0,
    levels: {
      memory: createInitialGameLevels(),
      focus: createInitialGameLevels(),
      pattern: createInitialGameLevels(),
    },
    skills: {
      working_memory: { score: 0, sessions: 0, avgAccuracy: 0, starsEarned: 0 },
      attention: { score: 0, sessions: 0, avgAccuracy: 0, starsEarned: 0 },
      pattern_recognition: { score: 0, sessions: 0, avgAccuracy: 0, starsEarned: 0 },
    },
  };
}

/**
 * Positive-reinforcement star calculation:
 * Completing a level ALWAYS awards at least 1 star for effort.
 * >= 65% accuracy awards 2 stars (unlocks next level).
 * >= 85% accuracy awards 3 stars.
 */
export function calculateStarsFromEffort(accuracy) {
  const safeAcc = Math.max(0, Math.min(100, Number(accuracy) || 0));
  if (safeAcc >= 85) return 3;
  if (safeAcc >= 65) return 2;
  return 1;
}

export function sumGameStars(gameLevels) {
  if (!gameLevels) return 0;
  return Object.values(gameLevels).reduce((sum, item) => sum + (item?.bestStars || 0), 0);
}

export function countUnlockedLevels(gameLevels) {
  if (!gameLevels) return 0;
  return Object.values(gameLevels).filter((item) => Boolean(item?.unlocked)).length;
}

export function countCompletedLevels(gameLevels) {
  if (!gameLevels) return 0;
  return Object.values(gameLevels).filter((item) => (item?.bestStars || 0) > 0).length;
}

export function recomputeChildProgress(progress, childSessions = []) {
  const next = structuredClone(progress);

  // Sync unlock states for each game
  for (const gameId of ['memory', 'focus', 'pattern']) {
    if (!next.levels[gameId]) {
      next.levels[gameId] = createInitialGameLevels();
    }
    const gameLevels = next.levels[gameId];
    gameLevels[1].unlocked = true;

    for (let lvl = 1; lvl < TOTAL_LEVELS_PER_GAME; lvl += 1) {
      const curr = gameLevels[lvl];
      const nextLvl = gameLevels[lvl + 1];
      if (nextLvl.therapistLocked) {
        nextLvl.unlocked = false;
      } else if (nextLvl.therapistUnlocked || (curr?.bestStars || 0) >= 2 || nextLvl.unlocked) {
        nextLvl.unlocked = true;
      }
    }
  }

  // Total stars across all 3 games (max 108)
  const memoryStars = sumGameStars(next.levels.memory);
  const focusStars = sumGameStars(next.levels.focus);
  const patternStars = sumGameStars(next.levels.pattern);
  next.totalStars = memoryStars + focusStars + patternStars;

  // Current rank among the 6 achievement ranks
  const rankInfo = getRankForStars(next.totalStars);
  next.currentRankId = rankInfo.current.id;

  // Skill mastery calculation across all 3 games
  const skillMap = [
    { gameId: 'memory', skillId: 'working_memory', stars: memoryStars },
    { gameId: 'focus', skillId: 'attention', stars: focusStars },
    { gameId: 'pattern', skillId: 'pattern_recognition', stars: patternStars },
  ];

  for (const { gameId, skillId, stars } of skillMap) {
    const relevant = childSessions.filter((s) => s.gameId === gameId);
    const sessionsCount = relevant.length;
    const avgAccuracy =
      sessionsCount > 0
        ? Math.round(relevant.reduce((acc, s) => acc + (s.accuracy || 0), 0) / sessionsCount)
        : 0;
    const starRatio = stars / (TOTAL_LEVELS_PER_GAME * 3);
    const score =
      sessionsCount === 0 && stars === 0
        ? 0
        : Math.min(100, Math.round(starRatio * 45 + (avgAccuracy / 100) * 55));

    next.skills[skillId] = {
      score,
      sessions: sessionsCount,
      avgAccuracy,
      starsEarned: stars,
    };
  }

  // Evaluate 12 collectible badges — NEVER remove previously earned badges
  const validBadgeIds = new Set(BADGES.map((b) => b.id));
  const legacyMap = {
    memory_spark: 'memory_explorer',
    triple_explorer: 'challenge_explorer',
    pattern_spotter: 'pattern_detective',
    calm_observer: 'super_observer',
    pattern_architect: 'puzzle_master',
    starlight_seeker: 'progress_builder',
    constellation_hero: 'learning_champion',
    task_helper_hero: 'dedicated_learner',
    steady_learner: 'consistency_star',
  };
  const existingMap = new Map();
  for (const b of next.earnedBadges || []) {
    const mappedId = validBadgeIds.has(b.badgeId) ? b.badgeId : legacyMap[b.badgeId];
    if (mappedId && !existingMap.has(mappedId)) {
      existingMap.set(mappedId, b.earnedAt);
    }
  }
  const nowIso = new Date().toISOString();
  const updatedBadges = [];

  for (const badge of BADGES) {
    if (existingMap.has(badge.id)) {
      updatedBadges.push({ badgeId: badge.id, earnedAt: existingMap.get(badge.id) });
    } else if (badge.check(next, childSessions)) {
      updatedBadges.push({ badgeId: badge.id, earnedAt: nowIso });
    }
  }
  next.earnedBadges = updatedBadges;

  return next;
}

export function evaluateGameSession({ progress, childSessions, sessionInput }) {
  const {
    childId,
    gameId,
    level,
    roundsCompleted,
    totalRounds,
    attempts,
    firstTryMatches,
    accuracy,
    durationSeconds,
  } = sessionInput;

  const gameMeta = GAMES[gameId];
  const prevRankId = progress.currentRankId;
  const prevBadgeIds = new Set((progress.earnedBadges || []).map((b) => b.badgeId));

  const starsEarned = calculateStarsFromEffort(accuracy);
  const nowIso = new Date().toISOString();

  const updated = structuredClone(progress);
  const currentLvl = updated.levels[gameId][level];
  currentLvl.attempts += Math.max(1, attempts || totalRounds || 1);
  currentLvl.completions += 1;
  currentLvl.bestStars = Math.max(currentLvl.bestStars || 0, starsEarned);
  currentLvl.bestAccuracy = Math.max(currentLvl.bestAccuracy || 0, Math.round(accuracy || 0));
  currentLvl.lastPlayedAt = nowIso;

  let newlyUnlockedLevel = null;
  if (starsEarned >= 2 && level < TOTAL_LEVELS_PER_GAME) {
    const nextLvl = updated.levels[gameId][level + 1];
    if (!nextLvl.unlocked && !nextLvl.therapistLocked) {
      nextLvl.unlocked = true;
      newlyUnlockedLevel = level + 1;
    }
  }

  const sessionRecord = {
    id: `sess-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    childId,
    gameId,
    skillId: gameMeta.skillId,
    level,
    roundsCompleted,
    totalRounds,
    attempts,
    firstTryMatches,
    accuracy: Math.round(accuracy),
    starsEarned,
    durationSeconds: Math.max(1, Math.round(durationSeconds || 1)),
    newlyUnlockedLevel,
    newlyEarnedBadges: [],
    rankUpTo: null,
    completedAt: nowIso,
  };

  const allChildSessions = [sessionRecord, ...childSessions];
  const recomputed = recomputeChildProgress(updated, allChildSessions);

  const newlyEarnedBadges = recomputed.earnedBadges
    .filter((b) => !prevBadgeIds.has(b.badgeId))
    .map((b) => b.badgeId);

  const rankUpTo =
    recomputed.currentRankId !== prevRankId ? recomputed.currentRankId : null;

  sessionRecord.newlyEarnedBadges = newlyEarnedBadges;
  sessionRecord.rankUpTo = rankUpTo;

  return {
    updatedProgress: recomputed,
    completedSession: sessionRecord,
    rewardsSummary: {
      starsEarned,
      previousBestStars: progress.levels[gameId][level]?.bestStars || 0,
      totalStars: recomputed.totalStars,
      newlyUnlockedLevel,
      newlyEarnedBadges,
      rankUpTo,
      currentRankId: recomputed.currentRankId,
    },
  };
}

export function evaluateTaskCompletion({ progress, childSessions }) {
  const prevBadgeIds = new Set((progress.earnedBadges || []).map((b) => b.badgeId));
  const updated = structuredClone(progress);
  updated.completedTasksCount = (updated.completedTasksCount || 0) + 1;

  const recomputed = recomputeChildProgress(updated, childSessions);
  const newlyEarnedBadges = recomputed.earnedBadges
    .filter((b) => !prevBadgeIds.has(b.badgeId))
    .map((b) => b.badgeId);

  return {
    updatedProgress: recomputed,
    newlyEarnedBadges,
  };
}

export function getRecommendedNextStep(childProfile, progress) {
  if (childProfile?.assignedNext) {
    const { gameId, level } = childProfile.assignedNext;
    const lvlState = progress?.levels?.[gameId]?.[level];
    if (lvlState?.unlocked) {
      return { gameId, level, assignedByTherapist: true };
    }
  }

  // Otherwise pick the highest unlocked un-3-starred level across games, prioritizing lowest completion
  const candidates = [];
  for (const gameId of ['memory', 'focus', 'pattern']) {
    const gameLevels = progress?.levels?.[gameId];
    if (!gameLevels) continue;
    let nextPlayable = 1;
    for (let lvl = 1; lvl <= TOTAL_LEVELS_PER_GAME; lvl += 1) {
      if (gameLevels[lvl]?.unlocked) {
        nextPlayable = lvl;
        if ((gameLevels[lvl]?.bestStars || 0) < 2) {
          break;
        }
      }
    }
    candidates.push({
      gameId,
      level: nextPlayable,
      stars: sumGameStars(gameLevels),
    });
  }

  candidates.sort((a, b) => a.stars - b.stars);
  return {
    gameId: candidates[0]?.gameId || 'memory',
    level: candidates[0]?.level || 1,
    assignedByTherapist: false,
  };
}

export function getParentPracticeSuggestion(childProfile, progress, childSessions = []) {
  const rec = getRecommendedNextStep(childProfile, progress);
  const game = GAMES[rec.gameId];
  const levelInfo = progress?.levels?.[rec.gameId]?.[rec.level];
  const lastSession = childSessions[0] || null;

  if (rec.assignedByTherapist) {
    return {
      ...rec,
      gameTitle: game.title,
      skillName: game.skillName,
      reason: `Suggested next by your therapist to keep steady momentum in ${game.skillName}.`,
    };
  }

  if ((levelInfo?.bestStars || 0) === 1) {
    return {
      ...rec,
      gameTitle: game.title,
      skillName: game.skillName,
      reason: `${childProfile?.name || 'Your child'} earned 1 star on Level ${rec.level}. One more calm playthrough to reach 2 stars will unlock Level ${Math.min(12, rec.level + 1)}!`,
    };
  }

  if ((levelInfo?.bestStars || 0) === 0) {
    const contextPhrase =
      lastSession && lastSession.gameId !== rec.gameId
        ? `helping balance ${game.skillName} alongside ${GAMES[lastSession.gameId]?.title}`
        : `building smoothly on recent ${game.skillName} practice`;
    return {
      ...rec,
      gameTitle: game.title,
      skillName: game.skillName,
      reason: `Level ${rec.level} in ${game.title} is unlocked and ready to try, ${contextPhrase}.`,
    };
  }

  return {
    ...rec,
    gameTitle: game.title,
    skillName: game.skillName,
    reason: `Great steady progress! Replaying ${game.title} Level ${rec.level} is a calm way to reinforce ${game.skillName}.`,
  };
}
