import React, { useState } from 'react';
import {
  Award,
  Brain,
  CheckCircle2,
  Compass,
  Eye,
  Footprints,
  HeartHandshake,
  Lock,
  Puzzle,
  Shapes,
  Sparkles,
  Star,
  Target,
} from 'lucide-react';
import { BADGES } from '../../constants/badges.js';

const ICON_MAP = {
  Footprints,
  Brain,
  Sparkles,
  Target,
  Eye,
  Shapes,
  Puzzle,
  Compass,
  Star,
  Award,
  CheckCircle2,
  HeartHandshake,
};

export default function BadgeGrid({ earnedBadges = [], showLocked = true }) {
  const [filter, setFilter] = useState('all'); // 'all' | 'earned' | 'locked'
  const earnedSet = new Map(earnedBadges.map((b) => [b.badgeId, b.earnedAt]));

  const earnedCount = BADGES.filter((b) => earnedSet.has(b.id)).length;
  const lockedCount = BADGES.length - earnedCount;

  const baseItems = showLocked ? BADGES : BADGES.filter((b) => earnedSet.has(b.id));
  const items = baseItems.filter((b) => {
    if (filter === 'earned') return earnedSet.has(b.id);
    if (filter === 'locked') return !earnedSet.has(b.id);
    return true;
  });

  return (
    <div className="space-y-4">
      {showLocked && (
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setFilter('all')}
              className={`rounded-xl px-3.5 py-1.5 text-xs font-bold transition-colors ${
                filter === 'all'
                  ? 'bg-[#3B729F] text-white'
                  : 'border border-[#E2E8F0] bg-white text-[#475569] hover:bg-[#F8FAFC]'
              }`}
            >
              All Badges ({BADGES.length})
            </button>
            <button
              type="button"
              onClick={() => setFilter('earned')}
              className={`rounded-xl px-3.5 py-1.5 text-xs font-bold transition-colors ${
                filter === 'earned'
                  ? 'bg-[#2F8568] text-white'
                  : 'border border-[#BBE4CF] bg-[#E9F7F0] text-[#1F5C47]'
              }`}
            >
              Earned ({earnedCount})
            </button>
            <button
              type="button"
              onClick={() => setFilter('locked')}
              className={`rounded-xl px-3.5 py-1.5 text-xs font-bold transition-colors ${
                filter === 'locked'
                  ? 'bg-[#475569] text-white'
                  : 'border border-[#E2E8F0] bg-[#F8FAFC] text-[#52637A]'
              }`}
            >
              Locked ({lockedCount})
            </button>
          </div>
        </div>
      )}

      {items.length === 0 ? (
        <div className="rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-6 text-center text-sm text-[#52637A]">
          {filter === 'earned'
            ? 'Complete any learning game level to unlock your first badge!'
            : 'All 12 badges have been unlocked — amazing work!'}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {items.map((badge) => {
            const isEarned = earnedSet.has(badge.id);
            const Icon = ICON_MAP[badge.iconName] || Award;
            const earnedDate = earnedSet.get(badge.id);

            return (
              <div
                key={badge.id}
                className={`flex items-start gap-3 rounded-2xl border p-4 transition-colors ${
                  isEarned
                    ? `border-[#DCE6F2] ${badge.colorBg} shadow-xs`
                    : 'border-[#E2E8F0] bg-[#F8FAFC] opacity-85'
                }`}
              >
                <div
                  className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl ${
                    isEarned
                      ? `bg-white/90 ${badge.colorText} shadow-xs`
                      : 'bg-[#E2E8F0] text-[#64748B]'
                  }`}
                >
                  {isEarned ? <Icon className="h-5 w-5" /> : <Lock className="h-4 w-4" />}
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <h4 className="truncate text-sm font-bold text-[#1E293B]">{badge.name}</h4>
                    <span
                      className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold ${
                        isEarned
                          ? 'bg-[#E9F7F0] text-[#1F5C47]'
                          : 'bg-white text-[#64748B] border border-[#E2E8F0]'
                      }`}
                    >
                      {isEarned ? 'Earned' : 'Locked'}
                    </span>
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-[#475569]">
                    {isEarned ? badge.description : `Goal: ${badge.hint}`}
                  </p>
                  <div className="mt-1.5 flex items-center justify-between gap-2">
                    <span className="text-[10px] font-semibold text-[#64748B]">
                      {badge.category}
                    </span>
                    {isEarned && earnedDate && (
                      <span className="text-[11px] font-semibold text-[#2F8568]">
                        {new Date(earnedDate).toLocaleDateString()}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
