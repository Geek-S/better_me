import { useData, LEVELS } from '#/lib/store';

export default function XPBar({ compact = false }: { compact?: boolean }) {
  const { data, currentLevel, nextLevel, progress } = useData();

  if (compact) {
    return (
      <div className="flex items-center gap-2">
        <span className="text-lg">{currentLevel.emoji}</span>
        <div className="flex-1 h-2 bg-white/30 rounded-full overflow-hidden">
          <div
            className="h-full rounded-full bg-gradient-to-r from-brand-lavender via-brand-rose to-brand-honey transition-all duration-700 ease-out"
            style={{ width: `${Math.min(progress, 100)}%` }}
          />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-2.5">
      {/* Level badge */}
      <div className="flex items-center gap-3">
        <div className="relative">
          <div className="absolute inset-0 rounded-full bg-brand-honey/25 blur-xl animate-glow-pulse" />
          <div className="relative w-16 h-16 rounded-full bg-gradient-to-br from-brand-honey/20 to-brand-peach/15 flex items-center justify-center text-3xl ring-2 ring-brand-honey/25">
            {currentLevel.emoji}
          </div>
        </div>
        <div className="flex-1">
          <div className="font-bold text-gray-800 text-lg leading-tight">{currentLevel.name}</div>
          <div className="text-xs text-gray-400 mt-0.5">Lv.{currentLevel.level} · {data.totalXP} XP</div>
        </div>
        {nextLevel && (
          <div className="text-right">
            <div className="text-xs text-gray-400">下一级</div>
            <div className="text-sm font-semibold text-gray-500 flex items-center gap-0.5">
              {nextLevel.emoji} {nextLevel.name}
            </div>
          </div>
        )}
      </div>

      {/* Progress bar */}
      <div className="relative">
        <div className="h-3 bg-gray-100/80 rounded-full overflow-hidden">
          <div
            className="h-full rounded-full bg-gradient-to-r from-brand-lavender via-brand-rose to-brand-honey transition-all duration-700 ease-out relative"
            style={{ width: `${Math.min(progress, 100)}%` }}
          >
            <div
              className="absolute inset-0 rounded-full opacity-40"
              style={{
                background: 'linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.7) 50%, transparent 100%)',
                backgroundSize: '200% 100%',
                animation: 'shimmer 2.5s linear infinite',
              }}
            />
          </div>
        </div>
        {nextLevel && (
          <div className="text-[10px] text-gray-400 text-center mt-1.5">
            还需 {nextLevel.xp - data.totalXP} XP 到达 {nextLevel.name}
          </div>
        )}
      </div>

      {/* Level milestones */}
      <div className="flex justify-between px-1">
        {LEVELS.slice(0, 7).map(l => (
          <div
            key={l.level}
            className={`text-base transition-all duration-300 ${
              data.totalXP >= l.xp ? 'grayscale-0 scale-105' : 'grayscale opacity-25 scale-90'
            }`}
            title={`${l.name} (${l.xp} XP)`}
          >
            {l.emoji}
          </div>
        ))}
      </div>
    </div>
  );
}
