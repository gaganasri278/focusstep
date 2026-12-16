import React from 'react';
import { CheckCircle2, Lock, Play, Star } from 'lucide-react';
import { LEVELS_BY_GAME } from '../../constants/levels.js';
import { GAMES } from '../../constants/theme.js';

export default function LevelSelector({
  gameId,
  levelsState,
  assignedLevel = null,
  onSelectLevel,
}) {
  const game = GAMES[gameId];
  const levelConfigs = LEVELS_BY_GAME[gameId] || [];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-xl font-bold text-[#1E293B]">
            {game.title} — Choose a Level (1–12)
          </h2>
          <p className="text-sm text-[#52637A]">
            Earn at least <strong>2 stars</strong> on a level to unlock the next one. Every completed level earns stars for effort!
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {levelConfigs.map((cfg) => {
          const lvlState = levelsState?.[cfg.level] || {
            unlocked: cfg.level === 1,
            bestStars: 0,
          };
          const unlocked = Boolean(lvlState.unlocked);
          const stars = lvlState.bestStars || 0;
          const isAssigned = assignedLevel === cfg.level;

          return (
            <button
              key={cfg.level}
              type="button"
              disabled={!unlocked}
              onClick={() => unlocked && onSelectLevel(cfg.level)}
              className={`group relative flex flex-col justify-between rounded-3xl border p-4 text-left transition-colors ${
                unlocked
                  ? `${game.cardBg} ${game.cardBorder} hover:brightness-[0.98] cursor-pointer`
                  : 'border-[#E2E8F0] bg-[#F1F5F9] text-[#64748B] cursor-not-allowed opacity-80'
              } ${isAssigned && unlocked ? 'ring-2 ring-[#3B729F]' : ''}`}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-bold ${
                      unlocked ? 'bg-white/85 text-[#1E293B]' : 'bg-white/60 text-[#64748B]'
                    }`}
                  >
                    Level {cfg.level}
                  </span>

                  {isAssigned && (
                    <span className="rounded-full bg-[#3B729F] px-2.5 py-0.5 text-[11px] font-semibold text-white">
                      Assigned Next
                    </span>
                  )}

                  {!isAssigned && !unlocked && (
                    <Lock className="h-4 w-4 text-[#94A3B8]" />
                  )}

                  {!isAssigned && unlocked && stars >= 2 && (
                    <CheckCircle2 className="h-5 w-5 text-[#2F8568]" />
                  )}
                </div>

                <h3 className="mt-3 text-base font-bold text-[#1E293B]">{cfg.title}</h3>
                <p className="mt-0.5 text-xs font-medium text-[#52637A]">{cfg.subtitle}</p>
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-black/5 pt-3">
                <div className="flex items-center gap-1" aria-label={`${stars} of 3 stars`}>
                  {[1, 2, 3].map((idx) => (
                    <Star
                      key={idx}
                      className={`h-4 w-4 ${
                        idx <= stars
                          ? 'fill-[#F3CA62] text-[#D49B1A]'
                          : 'fill-white/70 text-[#CBD5E1]'
                      }`}
                    />
                  ))}
                </div>

                {unlocked ? (
                  <span className="inline-flex items-center gap-1 text-xs font-bold text-[#1E293B]">
                    <Play className="h-3.5 w-3.5 fill-current" />
                    {stars > 0 ? 'Play Again' : 'Start'}
                  </span>
                ) : (
                  <span className="text-[11px] font-medium text-[#64748B]">
                    Need 2⭐ on Lv {cfg.level - 1}
                  </span>
                )}
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}
