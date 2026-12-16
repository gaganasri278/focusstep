import test from 'node:test';
import assert from 'node:assert/strict';

import { BADGES } from '../src/constants/badges.js';
import { ACHIEVEMENT_RANKS, getRankForStars } from '../src/constants/ranks.js';
import {
  FOCUS_LEVELS,
  MEMORY_LEVELS,
  PATTERN_LEVELS,
  TOTAL_LEVELS_PER_GAME,
} from '../src/constants/levels.js';
import { createSeedData } from '../src/data/seedData.js';
import { generateMemoryLevel, evaluateMemoryRecall } from '../src/engines/memoryGameEngine.js';
import { generateFocusLevel, evaluateFocusTap } from '../src/engines/focusGameEngine.js';
import { generatePatternLevel, evaluatePatternChoice } from '../src/engines/patternGameEngine.js';
import {
  calculateStarsFromEffort,
  createInitialChildProgress,
  evaluateGameSession,
  evaluateTaskCompletion,
  getParentPracticeSuggestion,
} from '../src/engines/rewardEngine.js';
import { generateStepBreakdown, TASK_TEMPLATES } from '../src/engines/taskBreakdownEngine.js';
import {
  buildProgressOverTimeSeries,
  buildStarAndBadgeHistory,
  getAssignedChildrenSummaries,
} from '../src/services/therapistService.js';
import {
  authService,
  authenticateUser,
  canAccessRoleDashboard,
  getDashboardRouteForRole,
} from '../src/services/authService.js';

test('Pattern Quest spans 12 progressive levels with next-item, missing-middle, instructions, and explanations', () => {
  const puzzleKinds = new Set();
  for (let lvl = 1; lvl <= TOTAL_LEVELS_PER_GAME; lvl += 1) {
    const levelData = generatePatternLevel(lvl);
    const round = levelData.rounds[0];
    puzzleKinds.add(round.puzzleKind);
    assert.ok(round.instruction.length > 0);
    assert.ok(round.choices.length >= 3);
    assert.ok(round.choices.some((c) => c.id === round.answer.id));

    const okEval = evaluatePatternChoice(round.answer, round);
    assert.equal(okEval.isMatch, true);
    assert.ok(okEval.explanation.length > 0);

    const wrongChoice = round.choices.find((c) => c.id !== round.answer.id);
    const hintEval = evaluatePatternChoice(wrongChoice, round);
    assert.equal(hintEval.isMatch, false);
    assert.ok(hintEval.explanation.length > 0);
  }
  assert.ok(puzzleKinds.has('next'));
  assert.ok(puzzleKinds.has('missing'));
});

test('Focus Quest supports 12 progressive levels including shape, colour, and conjunction targets', () => {
  let prevGrid = 0;
  for (let lvl = 1; lvl <= TOTAL_LEVELS_PER_GAME; lvl += 1) {
    const levelData = generateFocusLevel(lvl);
    assert.ok(levelData.config.gridSize >= prevGrid);
    prevGrid = levelData.config.gridSize;
    assert.ok(levelData.rounds[0].instruction.length > 0);
  }

  // Level 2: shape-category matching (any colour with same shape)
  const lv2 = generateFocusLevel(2);
  const lv2Targets = lv2.rounds[0].tiles.filter((t) => t.isTarget);
  const lv2Distractors = lv2.rounds[0].tiles.filter((t) => !t.isTarget);
  assert.ok(lv2.rounds[0].instruction.startsWith('Find all the '));
  assert.ok(lv2Targets.every((t) => t.token.shape === lv2.rounds[0].targetToken.shape));
  assert.ok(lv2Distractors.every((t) => t.token.shape !== lv2.rounds[0].targetToken.shape));

  // Level 3: colour-category matching (any shape with same colour)
  const lv3 = generateFocusLevel(3);
  const lv3Targets = lv3.rounds[0].tiles.filter((t) => t.isTarget);
  const lv3Distractors = lv3.rounds[0].tiles.filter((t) => !t.isTarget);
  assert.ok(lv3Targets.every((t) => t.token.colorId === lv3.rounds[0].targetToken.colorId));
  assert.ok(lv3Distractors.every((t) => t.token.colorId !== lv3.rounds[0].targetToken.colorId));
});

test('Memory Challenge spans 12 progressive levels across objects, numbers, shapes, and mixed modes', () => {
  const modesSeen = new Set();
  let prevLen = 0;
  for (let lvl = 1; lvl <= TOTAL_LEVELS_PER_GAME; lvl += 1) {
    const levelData = generateMemoryLevel(lvl);
    modesSeen.add(levelData.config.mode);
    assert.ok(levelData.config.length >= prevLen);
    prevLen = levelData.config.length;
    assert.equal(levelData.rounds.length, levelData.config.rounds);
  }
  assert.ok(modesSeen.has('objects'));
  assert.ok(modesSeen.has('numbers'));
  assert.ok(modesSeen.has('shapes'));
  assert.ok(modesSeen.has('mixed'));

  // Replaying with lower accuracy must never deduct bestStars
  let progress = createInitialChildProgress('child-mem');
  const firstRun = evaluateGameSession({
    progress,
    childSessions: [],
    sessionInput: {
      childId: 'child-mem',
      gameId: 'memory',
      level: 1,
      roundsCompleted: 3,
      totalRounds: 3,
      attempts: 3,
      firstTryMatches: 3,
      accuracy: 100,
      durationSeconds: 30,
    },
  });
  progress = firstRun.updatedProgress;
  assert.equal(progress.levels.memory[1].bestStars, 3);

  const secondRun = evaluateGameSession({
    progress,
    childSessions: [firstRun.completedSession],
    sessionInput: {
      childId: 'child-mem',
      gameId: 'memory',
      level: 1,
      roundsCompleted: 3,
      totalRounds: 3,
      attempts: 6,
      firstTryMatches: 0,
      accuracy: 30,
      durationSeconds: 60,
    },
  });
  assert.equal(secondRun.rewardsSummary.starsEarned, 1);
  assert.equal(secondRun.updatedProgress.levels.memory[1].bestStars, 3);
});

test('All 3 games have exactly 12 valid playable levels', () => {
  assert.equal(TOTAL_LEVELS_PER_GAME, 12);
  assert.equal(MEMORY_LEVELS.length, 12);
  assert.equal(FOCUS_LEVELS.length, 12);
  assert.equal(PATTERN_LEVELS.length, 12);
  for (let lvl = 1; lvl <= TOTAL_LEVELS_PER_GAME; lvl += 1) {
    const mem = generateMemoryLevel(lvl);
    assert.equal(mem.config.level, lvl);
    assert.ok(mem.rounds.length >= 3);
    assert.ok(mem.rounds[0].sequence.length >= 2);
    const recallOk = evaluateMemoryRecall(mem.rounds[0].sequence, mem.rounds[0].sequence);
    assert.equal(recallOk.isExactMatch, true);

    const foc = generateFocusLevel(lvl);
    assert.equal(foc.config.level, lvl);
    assert.ok(foc.rounds.length >= 3);
    const targetTiles = foc.rounds[0].tiles.filter((t) => t.isTarget);
    assert.equal(targetTiles.length, foc.rounds[0].targetCount);
    assert.equal(evaluateFocusTap(targetTiles[0], foc.rounds[0].targetToken).isMatch, true);

    const pat = generatePatternLevel(lvl);
    assert.equal(pat.config.level, lvl);
    assert.ok(pat.rounds.length >= 3);
    const patRound = pat.rounds[0];
    assert.ok(patRound.choices.some((c) => c.id === patRound.answer.id));
    assert.equal(evaluatePatternChoice(patRound.answer, patRound).isMatch, true);
  }
});

test('Shared reward engine enforces 1-star effort floor, 2-star unlock, 6 ranks, and 12 badges', () => {
  assert.equal(ACHIEVEMENT_RANKS.length, 6);
  assert.equal(BADGES.length, 12);

  let progress = createInitialChildProgress('child-test');
  let sessions = [];

  // Level 1 unlocked initially; Level 2 locked
  assert.equal(progress.levels.memory[1].unlocked, true);
  assert.equal(progress.levels.memory[2].unlocked, false);

  // Low accuracy still awards 1 star (never 0, never negative) and does not unlock Level 2
  assert.equal(calculateStarsFromEffort(20), 1);
  let res1 = evaluateGameSession({
    progress,
    childSessions: sessions,
    sessionInput: {
      childId: 'child-test',
      gameId: 'memory',
      level: 1,
      roundsCompleted: 3,
      totalRounds: 3,
      attempts: 6,
      firstTryMatches: 1,
      accuracy: 40,
      durationSeconds: 50,
    },
  });
  progress = res1.updatedProgress;
  sessions = [res1.completedSession, ...sessions];
  assert.equal(res1.rewardsSummary.starsEarned, 1);
  assert.equal(progress.levels.memory[2].unlocked, false);
  assert.ok(res1.rewardsSummary.newlyEarnedBadges.includes('first_step'));

  // Replaying Level 1 with >= 65% awards 2+ stars and unlocks Level 2
  let res2 = evaluateGameSession({
    progress,
    childSessions: sessions,
    sessionInput: {
      childId: 'child-test',
      gameId: 'memory',
      level: 1,
      roundsCompleted: 3,
      totalRounds: 3,
      attempts: 3,
      firstTryMatches: 3,
      accuracy: 92,
      durationSeconds: 40,
    },
  });
  progress = res2.updatedProgress;
  sessions = [res2.completedSession, ...sessions];
  assert.equal(res2.rewardsSummary.starsEarned, 3);
  assert.equal(progress.levels.memory[2].unlocked, true);
  assert.equal(progress.totalStars, 3);

  // Play Focus and Pattern Level 1 -> unlocks challenge_explorer badge
  for (const gameId of ['focus', 'pattern']) {
    const out = evaluateGameSession({
      progress,
      childSessions: sessions,
      sessionInput: {
        childId: 'child-test',
        gameId,
        level: 1,
        roundsCompleted: 3,
        totalRounds: 3,
        attempts: 3,
        firstTryMatches: 3,
        accuracy: 90,
        durationSeconds: 35,
      },
    });
    progress = out.updatedProgress;
    sessions = [out.completedSession, ...sessions];
  }
  assert.equal(progress.totalStars, 9);
  assert.ok(progress.earnedBadges.some((b) => b.badgeId === 'challenge_explorer'));

  // Play 3 more sessions + complete a Task Helper plan -> unlocks dedicated_learner badge without removing any prior stars/badges
  for (const gameId of ['memory', 'focus', 'pattern']) {
    const out = evaluateGameSession({
      progress,
      childSessions: sessions,
      sessionInput: {
        childId: 'child-test',
        gameId,
        level: 2,
        roundsCompleted: 3,
        totalRounds: 3,
        attempts: 3,
        firstTryMatches: 3,
        accuracy: 90,
        durationSeconds: 35,
      },
    });
    progress = out.updatedProgress;
    sessions = [out.completedSession, ...sessions];
  }
  const taskOutcome = evaluateTaskCompletion({ progress, childSessions: sessions });
  progress = taskOutcome.updatedProgress;
  assert.ok(taskOutcome.newlyEarnedBadges.includes('dedicated_learner'));
  assert.ok(progress.earnedBadges.some((b) => b.badgeId === 'first_step'));

  // Rank thresholds check across all 6 ranks
  assert.equal(getRankForStars(0).current.name, 'Beginner');
  assert.equal(getRankForStars(10).current.name, 'Explorer');
  assert.equal(getRankForStars(25).current.name, 'Learner');
  assert.equal(getRankForStars(45).current.name, 'Achiever');
  assert.equal(getRankForStars(70).current.name, 'Champion');
  assert.equal(getRankForStars(90).current.name, 'Master');

  // Parent practice suggestion always provides a clear game, level, and reason
  const suggestion = getParentPracticeSuggestion(
    { id: 'child-test', name: 'Leo', assignedNext: null },
    progress,
    sessions
  );
  assert.ok(['memory', 'focus', 'pattern'].includes(suggestion.gameId));
  assert.ok(suggestion.level >= 1 && suggestion.level <= 12);
  assert.ok(suggestion.reason.length > 0);
});

test('Full progression unlocks all 12 badges and reaches Master rank (90+ stars) with zero negative deductions', () => {
  let progress = createInitialChildProgress('child-full');
  let sessions = [];

  // Complete Levels 1..10 across all 3 games with 3 stars each (30 * 3 = 90 stars)
  for (const gameId of ['memory', 'focus', 'pattern']) {
    for (let lvl = 1; lvl <= 10; lvl += 1) {
      assert.equal(progress.levels[gameId][lvl].unlocked, true);
      const out = evaluateGameSession({
        progress,
        childSessions: sessions,
        sessionInput: {
          childId: 'child-full',
          gameId,
          level: lvl,
          roundsCompleted: 3,
          totalRounds: 3,
          attempts: 3,
          firstTryMatches: 3,
          accuracy: 95,
          durationSeconds: 30,
        },
      });
      progress = out.updatedProgress;
      sessions = [out.completedSession, ...sessions];
    }
  }

  const taskRes = evaluateTaskCompletion({ progress, childSessions: sessions });
  progress = taskRes.updatedProgress;

  assert.equal(progress.totalStars, 90);
  assert.equal(getRankForStars(progress.totalStars).current.name, 'Master');
  assert.equal(progress.earnedBadges.length, 12);

  // Empty task breakdown check returns [] safely
  assert.deepEqual(generateStepBreakdown('   '), []);
});

test('Task breakdown engine, PIN auth, and role dashboard guards work offline', async () => {
  const mathSteps = generateStepBreakdown('Complete mathematics homework');
  assert.ok(mathSteps.length >= 3);
  assert.ok(TASK_TEMPLATES.length >= 4);
  const customSplit = generateStepBreakdown('Open workbook, solve 3 problems, then pack bag');
  assert.equal(customSplit.length, 3);

  const seed = createSeedData();
  const badPin = authenticateUser({ accounts: seed.accounts, accountId: 'child-leo', pin: '0000' });
  assert.equal(badPin.ok, false);

  const wrongRole = authenticateUser({
    accounts: seed.accounts,
    accountId: 'parent-elena',
    pin: '4321',
    expectedRole: 'child',
  });
  assert.equal(wrongRole.ok, false);

  const childOk = await authService.loginWithPin({
    accounts: seed.accounts,
    accountId: 'child-leo',
    pin: '1234',
    expectedRole: 'child',
  });
  assert.equal(childOk.ok, true);
  assert.equal(childOk.account.role, 'child');
  assert.equal(childOk.redirectRoute, '#/child');

  // Role guard prevents child from opening parent or therapist dashboards
  assert.equal(canAccessRoleDashboard(childOk.account, 'child').allowed, true);
  assert.equal(canAccessRoleDashboard(childOk.account, 'parent').allowed, false);
  assert.equal(canAccessRoleDashboard(childOk.account, 'therapist').allowed, false);
  assert.equal(canAccessRoleDashboard(null, 'child').allowed, false);

  const parentOk = authenticateUser({ accounts: seed.accounts, accountId: 'parent-elena', pin: '4321' });
  assert.equal(parentOk.ok, true);
  assert.equal(getDashboardRouteForRole(parentOk.account.role), '#/parent');

  const therapistOk = authenticateUser({ accounts: seed.accounts, accountId: 'therapist-priya', pin: '9999' });
  assert.equal(therapistOk.ok, true);
  assert.equal(getDashboardRouteForRole(therapistOk.account.role), '#/therapist');

  // Therapist service aggregations
  const assigned = getAssignedChildrenSummaries(seed, therapistOk.account);
  assert.equal(assigned.length, 3);
  const leoSessions = seed.sessions.filter((s) => s.childId === 'child-leo');
  const timeSeries = buildProgressOverTimeSeries(leoSessions);
  assert.equal(timeSeries.length, leoSessions.length);
  assert.ok(timeSeries[timeSeries.length - 1].cumulativeSessionStars >= timeSeries[0].cumulativeSessionStars);
  const starBadges = buildStarAndBadgeHistory(seed.progressByChild['child-leo'], leoSessions);
  assert.ok(starBadges.some((item) => item.kind === 'badge'));
  assert.ok(starBadges.some((item) => item.kind === 'stars'));
});
