export const ACHIEVEMENT_RANKS = [
  {
    id: 'beginner',
    order: 1,
    name: 'Beginner',
    minStars: 0,
    maxStars: 9,
    emoji: '🌱',
    description: 'Starting your calm FocusStep learning journey!',
    bgClass: 'bg-[#E9F7F0]',
    textClass: 'text-[#1F5C47]',
    borderClass: 'border-[#BBE4CF]',
  },
  {
    id: 'explorer',
    order: 2,
    name: 'Explorer',
    minStars: 10,
    maxStars: 24,
    emoji: '🧭',
    description: 'Discovering new memory, focus, and pattern challenges.',
    bgClass: 'bg-[#E6F4EA]',
    textClass: 'text-[#20603D]',
    borderClass: 'border-[#B6DEC2]',
  },
  {
    id: 'learner',
    order: 3,
    name: 'Learner',
    minStars: 25,
    maxStars: 44,
    emoji: '📘',
    description: 'Building strong thinking habits step by step.',
    bgClass: 'bg-[#EBF4FF]',
    textClass: 'text-[#234F75]',
    borderClass: 'border-[#BFD9F2]',
  },
  {
    id: 'achiever',
    order: 4,
    name: 'Achiever',
    minStars: 45,
    maxStars: 69,
    emoji: '🏅',
    description: 'Reaching big milestones across all three games.',
    bgClass: 'bg-[#F1EDFB]',
    textClass: 'text-[#4B3C82]',
    borderClass: 'border-[#D2C5F2]',
  },
  {
    id: 'champion',
    order: 5,
    name: 'Champion',
    minStars: 70,
    maxStars: 89,
    emoji: '🏆',
    description: 'Showing calm confidence across advanced levels!',
    bgClass: 'bg-[#FFF5D6]',
    textClass: 'text-[#8C5B12]',
    borderClass: 'border-[#F2DA91]',
  },
  {
    id: 'master',
    order: 6,
    name: 'Master',
    minStars: 90,
    maxStars: 108,
    emoji: '🌟',
    description: 'An inspiring master of calm, steady FocusStep learning!',
    bgClass: 'bg-[#FDEEEB]',
    textClass: 'text-[#8C372B]',
    borderClass: 'border-[#F4C2BA]',
  },
];

export function getRankForStars(totalStars) {
  const safeStars = Math.max(0, Number(totalStars) || 0);
  let matched = ACHIEVEMENT_RANKS[0];
  for (const rank of ACHIEVEMENT_RANKS) {
    if (safeStars >= rank.minStars) {
      matched = rank;
    }
  }
  const nextRank =
    ACHIEVEMENT_RANKS.find((r) => r.order === matched.order + 1) || null;
  return {
    current: matched,
    next: nextRank,
    starsToNext: nextRank ? Math.max(0, nextRank.minStars - safeStars) : 0,
  };
}
