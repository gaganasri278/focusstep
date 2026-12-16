import React from 'react';
import { ACHIEVEMENT_RANKS, getRankForStars } from '../../constants/ranks.js';

export default function RankProgressCard({ totalStars, compact = false }) {
  const { current, next, starsToNext } = getRankForStars(totalStars);
  const rangeSpan = next ? next.minStars - current.minStars : 18;
  const progressed = next ? Math.max(0, totalStars - current.minStars) : rangeSpan;
  const pct = next ? Math.min(100, Math.round((progressed / rangeSpan) * 100)) : 100;

  return (
    <div className={`rounded-3xl border ${current.borderClass} ${current.bgClass} p-5 shadow-xs`}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white/85 text-3xl shadow-xs">
            {current.emoji}
          </div>
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[#52637A]">
              Rank {current.order} of {ACHIEVEMENT_RANKS.length}
            </p>
            <h3 className={`text-xl font-bold ${current.textClass}`}>{current.name}</h3>
            <p className="text-sm text-[#475569]">{current.description}</p>
          </div>
        </div>

        <div className="rounded-2xl bg-white/80 px-4 py-2 text-right">
          <p className="text-xs font-semibold text-[#52637A]">Total Stars</p>
          <p className="text-xl font-bold text-[#1E293B]">{totalStars} / 108 ⭐</p>
        </div>
      </div>

      <div className="mt-4">
        <div className="mb-1.5 flex items-center justify-between text-xs font-semibold text-[#475569]">
          <span>
            {next ? `Next Rank: ${next.emoji} ${next.name}` : 'Highest Rank Achieved!'}
          </span>
          <span>
            {next ? `${starsToNext} more star${starsToNext === 1 ? '' : 's'} to go` : 'Max Rank'}
          </span>
        </div>
        <div className="h-3 w-full overflow-hidden rounded-full bg-white/80">
          <div
            className="h-full rounded-full bg-[#3B729F] transition-all duration-300"
            style={{ width: `${pct}%` }}
          />
        </div>
      </div>

      {!compact && (
        <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
          {ACHIEVEMENT_RANKS.map((rank) => {
            const reached = totalStars >= rank.minStars;
            return (
              <div
                key={rank.id}
                className={`rounded-2xl border px-2.5 py-2 text-center transition-colors ${
                  rank.id === current.id
                    ? 'border-[#3B729F] bg-white shadow-xs'
                    : reached
                    ? 'border-white/80 bg-white/70'
                    : 'border-white/50 bg-white/35 opacity-70'
                }`}
              >
                <div className="text-lg">{rank.emoji}</div>
                <div className="mt-0.5 text-xs font-bold text-[#1E293B] leading-tight">
                  {rank.name}
                </div>
                <div className="text-[11px] font-medium text-[#52637A]">
                  {rank.minStars}+ ⭐
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
