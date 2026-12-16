function countCompletedLevels(levelsObj) {
  if (!levelsObj) return 0;
  return Object.values(levelsObj).filter((lvl) => (lvl?.bestStars || 0) > 0).length;
}

function sumGameStars(levelsObj) {
  if (!levelsObj) return 0;
  return Object.values(levelsObj).reduce((acc, lvl) => acc + (lvl?.bestStars || 0), 0);
}

export const BADGES = [
  {
    id: 'first_step',
    name: 'First Step',
    description: 'Completed your very first FocusStep learning activity.',
    hint: 'Complete any level in any game',
    category: 'Milestone',
    iconName: 'Footprints',
    colorBg: 'bg-[#EBF4FF]',
    colorText: 'text-[#234F75]',
    check: (progress, sessions) => (sessions?.length || 0) >= 1 || (progress?.totalStars || 0) >= 1,
  },
  {
    id: 'memory_explorer',
    name: 'Memory Explorer',
    description: 'Completed 3 levels in Memory Challenge.',
    hint: 'Complete 3 levels in Memory Challenge',
    category: 'Working Memory',
    iconName: 'Brain',
    colorBg: 'bg-[#DCEEFF]',
    colorText: 'text-[#234F75]',
    check: (progress) => countCompletedLevels(progress?.levels?.memory) >= 3,
  },
  {
    id: 'focus_finder',
    name: 'Focus Finder',
    description: 'Completed 3 levels in Focus Quest.',
    hint: 'Complete 3 levels in Focus Quest',
    category: 'Attention',
    iconName: 'Target',
    colorBg: 'bg-[#E9F7F0]',
    colorText: 'text-[#1F5C47]',
    check: (progress) => countCompletedLevels(progress?.levels?.focus) >= 3,
  },
  {
    id: 'pattern_detective',
    name: 'Pattern Detective',
    description: 'Completed 3 levels in Pattern Quest.',
    hint: 'Complete 3 levels in Pattern Quest',
    category: 'Pattern Recognition',
    iconName: 'Shapes',
    colorBg: 'bg-[#F1EDFB]',
    colorText: 'text-[#4B3C82]',
    check: (progress) => countCompletedLevels(progress?.levels?.pattern) >= 3,
  },
  {
    id: 'challenge_explorer',
    name: 'Challenge Explorer',
    description: 'Completed at least 1 level in all three learning games.',
    hint: 'Finish 1 level in Memory, Focus, and Pattern',
    category: 'Cross-Skill',
    iconName: 'Compass',
    colorBg: 'bg-[#E8F6F8]',
    colorText: 'text-[#205E64]',
    check: (progress) =>
      countCompletedLevels(progress?.levels?.memory) >= 1 &&
      countCompletedLevels(progress?.levels?.focus) >= 1 &&
      countCompletedLevels(progress?.levels?.pattern) >= 1,
  },
  {
    id: 'super_observer',
    name: 'Super Observer',
    description: 'Earned 15 or more stars in Focus Quest.',
    hint: 'Earn 15 stars in Focus Quest',
    category: 'Attention',
    iconName: 'Eye',
    colorBg: 'bg-[#D6F1E4]',
    colorText: 'text-[#184B39]',
    check: (progress) => sumGameStars(progress?.levels?.focus) >= 15,
  },
  {
    id: 'puzzle_master',
    name: 'Puzzle Master',
    description: 'Earned 15 or more stars in Pattern Quest.',
    hint: 'Earn 15 stars in Pattern Quest',
    category: 'Pattern Recognition',
    iconName: 'Puzzle',
    colorBg: 'bg-[#E5DDF9]',
    colorText: 'text-[#3D306E]',
    check: (progress) => sumGameStars(progress?.levels?.pattern) >= 15,
  },
  {
    id: 'progress_builder',
    name: 'Progress Builder',
    description: 'Collected 20 or more total stars across all games.',
    hint: 'Reach 20 total stars across games',
    category: 'Stars',
    iconName: 'Star',
    colorBg: 'bg-[#FFF5D6]',
    colorText: 'text-[#8C5B12]',
    check: (progress) => (progress?.totalStars || 0) >= 20,
  },
  {
    id: 'consistency_star',
    name: 'Consistency Star',
    description: 'Completed 8 learning sessions with calm effort.',
    hint: 'Complete 8 game sessions across any games',
    category: 'Effort',
    iconName: 'Sparkles',
    colorBg: 'bg-[#D3E8FC]',
    colorText: 'text-[#1B4263]',
    check: (progress, sessions) => (sessions?.length || 0) >= 8,
  },
  {
    id: 'dedicated_learner',
    name: 'Dedicated Learner',
    description: 'Completed a Task Helper plan alongside steady game practice, or 15+ sessions.',
    hint: 'Finish a Task Helper plan with 6+ game sessions (or 15 sessions)',
    category: 'Dedication',
    iconName: 'CheckCircle2',
    colorBg: 'bg-[#E9F7F0]',
    colorText: 'text-[#1F5C47]',
    check: (progress, sessions) =>
      (sessions?.length || 0) >= 15 ||
      ((progress?.completedTasksCount || 0) >= 1 && (sessions?.length || 0) >= 6),
  },
  {
    id: 'learning_champion',
    name: 'Learning Champion',
    description: 'Collected 45 or more total stars across all three games.',
    hint: 'Reach 45 total stars across games',
    category: 'Stars',
    iconName: 'Award',
    colorBg: 'bg-[#FFEEC2]',
    colorText: 'text-[#7A4E0B]',
    check: (progress) => (progress?.totalStars || 0) >= 45,
  },
  {
    id: 'focusstep_champion',
    name: 'FocusStep Champion',
    description: 'Earned 75 or more total stars across FocusStep.',
    hint: 'Reach 75 total stars across all three games',
    category: 'Mastery',
    iconName: 'HeartHandshake',
    colorBg: 'bg-[#FDEEEB]',
    colorText: 'text-[#8C372B]',
    check: (progress) => (progress?.totalStars || 0) >= 75,
  },
];
