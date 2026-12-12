import { Award, CheckCircle2, Flame, RotateCcw, Star, Trophy, X } from 'lucide-react';
import { ACHIEVEMENTS, getPlayerRank } from '../data/quizzesAndAchievements';
import { MISSIONS } from '../data/missions';
import type { PlayerProgress } from '../types/sql';

interface AchievementsModalProps {
  isOpen: boolean;
  onClose: () => void;
  progress: PlayerProgress;
  onResetProgress: () => void;
}

export function AchievementsModal({ isOpen, onClose, progress, onResetProgress }: AchievementsModalProps) {
  if (!isOpen) return null;

  const rank = getPlayerRank(progress.xp);
  const completedCount = Object.values(progress.missions).filter((m) => m.completed).length;
  const totalStars = Object.values(progress.missions).reduce((acc, m) => acc + (m.stars || 0), 0);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Perfil y Logros"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-[2px]"
    >
      <div className="animate-pop-in max-h-[90vh] w-full max-w-2xl overflow-y-auto border border-[#1F2530] bg-[#0D1015] shadow-2xl">
        <div className="flex items-center justify-between border-b border-[#1F2530] bg-[#0F1217] px-5 py-3.5">
          <div className="flex items-center gap-2">
            <Trophy className="h-4 w-4 text-[#C6F135]" />
            <h2 className="font-display text-base font-bold text-[#F2F4F8]">Progreso y Logros</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar"
            className="rounded p-1 text-[#7F8A9C] transition hover:bg-[#171C26] hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-6 p-5">
          {/* Rank Strip */}
          <div className="border-l-2 border-[#C6F135] bg-[#12161E] p-4">
            <div className="flex items-end justify-between gap-4">
              <div>
                <div className="font-mono text-[10px] uppercase tracking-widest text-[#7F8A9C]">
                  Rango Actual
                </div>
                <div className="mt-0.5 font-display text-xl font-bold text-[#F2F4F8]">
                  {rank.current.name}
                </div>
              </div>
              <div className="text-right font-mono tabular-nums">
                <div className="text-xl font-bold text-[#C6F135]">{progress.xp} XP</div>
                {rank.next && (
                  <div className="text-[11px] text-[#6B7688]">
                    Siguiente: {rank.next.name} ({rank.next.minXp} XP)
                  </div>
                )}
              </div>
            </div>
            <div className="mt-3 h-1.5 w-full bg-[#1F2530]">
              <div
                className="h-full bg-[#C6F135] transition-all"
                style={{ width: `${rank.progressPct}%` }}
              />
            </div>
          </div>

          {/* Metrics Row */}
          <div className="grid grid-cols-3 divide-x divide-[#1F2530] border border-[#1F2530] bg-[#090B0E] font-mono tabular-nums">
            <div className="p-3.5 text-center">
              <Award className="mx-auto h-4 w-4 text-[#C6F135]" />
              <div className="mt-1.5 text-lg font-bold text-[#F2F4F8]">
                {completedCount}/{MISSIONS.length}
              </div>
              <div className="text-[10px] uppercase tracking-wider text-[#6B7688]">Misiones</div>
            </div>
            <div className="p-3.5 text-center">
              <Star className="mx-auto h-4 w-4 text-[#F5A524]" />
              <div className="mt-1.5 text-lg font-bold text-[#F2F4F8]">
                {totalStars}/{MISSIONS.length * 3}
              </div>
              <div className="text-[10px] uppercase tracking-wider text-[#6B7688]">Estrellas</div>
            </div>
            <div className="p-3.5 text-center">
              <Flame className="mx-auto h-4 w-4 text-[#FB7185]" />
              <div className="mt-1.5 text-lg font-bold text-[#F2F4F8]">{progress.bestStreak}</div>
              <div className="text-[10px] uppercase tracking-wider text-[#6B7688]">Mejor Racha</div>
            </div>
          </div>

          {/* Achievements Grid */}
          <div>
            <div className="mb-3 font-mono text-[10px] uppercase tracking-widest text-[#6B7688]">
              Insignias · {progress.unlockedAchievements.length}/{ACHIEVEMENTS.length}
            </div>
            <div className="grid gap-2 sm:grid-cols-2">
              {ACHIEVEMENTS.map((ach) => {
                const unlocked = progress.unlockedAchievements.includes(ach.id);
                return (
                  <div
                    key={ach.id}
                    className={`flex items-start justify-between gap-3 border p-3 ${
                      unlocked
                        ? 'border-[#C6F135]/40 bg-[#C6F135]/5'
                        : 'border-[#1A202B] bg-[#090B0E] opacity-55'
                    }`}
                  >
                    <div>
                      <div className="text-xs font-semibold text-[#F2F4F8]">{ach.title}</div>
                      <p className="mt-0.5 text-[11px] text-[#8B95A5]">{ach.description}</p>
                      <div className="mt-1.5 font-mono text-[10px] text-[#5D6778]">
                        {unlocked ? 'Desbloqueado' : ach.conditionText}
                      </div>
                    </div>
                    {unlocked && <CheckCircle2 className="h-4 w-4 shrink-0 text-[#C6F135]" />}
                  </div>
                );
              })}
            </div>
          </div>

          <div className="flex items-center justify-between border-t border-[#1F2530] pt-4">
            <button
              type="button"
              onClick={() => {
                if (window.confirm('¿Seguro que deseas reiniciar todo tu progreso de XP y misiones?')) {
                  onResetProgress();
                }
              }}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#FB7185] hover:underline"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reiniciar progreso
            </button>
            <button
              type="button"
              onClick={onClose}
              className="rounded-md bg-[#C6F135] px-4 py-1.5 text-xs font-bold text-[#090B0E] hover:bg-[#D5F760]"
            >
              Continuar
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
