import { useState } from 'react';
import { BookOpen, Brain, Flame, FlaskConical, Terminal, Trophy } from 'lucide-react';
import { AchievementsModal } from './components/AchievementsModal';
import { CampaignView } from './components/CampaignView';
import { QuizView } from './components/QuizView';
import { SandboxView } from './components/SandboxView';
import { TheoryView } from './components/TheoryView';
import type { DatasetDefinition } from './data/datasets';
import { MISSIONS } from './data/missions';
import { getPlayerRank } from './data/quizzesAndAchievements';
import { useProgress } from './hooks/useProgress';

type ActiveTab = 'campaign' | 'theory' | 'quiz' | 'sandbox';

export function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('campaign');
  const [selectedMissionId, setSelectedMissionId] = useState<string>(MISSIONS[0].id);
  const [sandboxPreset, setSandboxPreset] = useState<{ datasetId: DatasetDefinition['id']; sql?: string }>({
    datasetId: 'academy',
  });
  const [achievementsOpen, setAchievementsOpen] = useState(false);

  const {
    progress,
    recentToast,
    recordMissionSuccess,
    recordMissionFailure,
    recordQuizSuccess,
    resetProgress,
  } = useProgress();

  const rank = getPlayerRank(progress.xp);
  const completedCount = Object.values(progress.missions).filter((m) => m.completed).length;

  const handleTryInSandbox = (datasetId: DatasetDefinition['id'], sql: string) => {
    setSandboxPreset({ datasetId, sql });
    setActiveTab('sandbox');
  };

  const handleStartWorldMissions = (worldId: string) => {
    const firstInWorld = MISSIONS.find((m) => m.worldId === worldId);
    if (firstInWorld) {
      setSelectedMissionId(firstInWorld.id);
    }
    setActiveTab('campaign');
  };

  const navItems: { id: ActiveTab; label: string; icon: typeof Terminal }[] = [
    { id: 'campaign', label: 'Aventura', icon: Terminal },
    { id: 'theory', label: 'Teoría', icon: BookOpen },
    { id: 'quiz', label: 'Quiz', icon: Brain },
    { id: 'sandbox', label: 'Laboratorio', icon: FlaskConical },
  ];

  return (
    <div className="flex min-h-screen flex-col bg-[#090B0E] text-[#F2F4F8]">
      {/* Precision Carbon Top Bar (52px) */}
      <header className="sticky top-0 z-40 flex h-[52px] shrink-0 items-center justify-between border-b border-[#1F2530] bg-[#0B0E13]/95 px-4 backdrop-blur-md">
        {/* Left: Geometric Emblem + Wordmark + Nav */}
        <div className="flex h-full items-center gap-6">
          <button
            type="button"
            onClick={() => setActiveTab('campaign')}
            className="flex items-center gap-2.5 text-left focus:outline-none"
          >
            <span className="flex h-7 w-7 items-center justify-center rounded-md bg-[#C6F135] text-[#090B0E]">
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                <rect x="2" y="2.5" width="12" height="3" rx="0.8" fill="currentColor" />
                <rect x="2" y="6.8" width="8" height="2.6" rx="0.8" fill="currentColor" opacity="0.78" />
                <rect x="2" y="10.8" width="12" height="2.7" rx="0.8" fill="currentColor" />
              </svg>
            </span>
            <span className="font-display text-[15px] font-bold tracking-tight text-[#F2F4F8]">
              SQL<span className="text-[#C6F135]">Quest</span>
            </span>
          </button>

          <div className="hidden h-4 w-px bg-[#1F2530] sm:block" />

          <nav aria-label="Navegación principal" className="flex h-full items-center gap-1">
            {navItems.map(({ id, label, icon: Icon }) => {
              const active = activeTab === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => setActiveTab(id)}
                  className={`relative flex h-full items-center gap-1.5 px-3 text-xs font-medium transition-colors ${
                    active ? 'text-[#F2F4F8]' : 'text-[#7F8A9C] hover:text-[#D0D7E2]'
                  }`}
                >
                  <Icon className={`h-3.5 w-3.5 ${active ? 'text-[#C6F135]' : ''}`} />
                  <span>{label}</span>
                  {active && (
                    <span className="absolute inset-x-2 bottom-0 h-[2px] rounded-full bg-[#C6F135]" />
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Right: Minimal Progress & Rank HUD */}
        <div className="flex items-center gap-3">
          <div className="hidden items-center gap-2 font-mono text-[11px] text-[#7F8A9C] md:flex tabular-nums">
            <span>{completedCount}/{MISSIONS.length} misiones</span>
            <span className="h-1 w-1 rounded-full bg-[#2C3545]" />
            <span className="flex items-center gap-1 text-[#F5A524]">
              <Flame className="h-3.5 w-3.5" />
              {progress.streak}
            </span>
          </div>

          <button
            type="button"
            onClick={() => setAchievementsOpen(true)}
            className="flex items-center gap-2.5 rounded-md border border-[#1F2530] bg-[#10141B] px-2.5 py-1.5 text-xs transition hover:border-[#2E384A] hover:bg-[#161B24]"
          >
            <Trophy className="h-3.5 w-3.5 text-[#C6F135]" />
            <span className="hidden font-medium text-[#E2E8F0] sm:inline">{rank.current.name}</span>
            <span className="font-mono text-[11px] font-semibold text-[#C6F135] tabular-nums">
              {progress.xp} XP
            </span>
          </button>
        </div>
      </header>

      {/* Toast Notification */}
      {recentToast && (
        <div className="animate-pop-in fixed bottom-5 right-5 z-50 flex items-center gap-2 rounded-md border border-[#C6F135]/40 bg-[#10141B] px-4 py-2.5 text-xs font-medium text-[#F2F4F8] shadow-2xl">
          <span className="h-2 w-2 rounded-full bg-[#C6F135]" />
          {recentToast}
        </div>
      )}

      {/* Main Workspace */}
      <main className="flex-1">
        {activeTab === 'campaign' && (
          <CampaignView
            progress={progress}
            selectedMissionId={selectedMissionId}
            onSelectMission={setSelectedMissionId}
            onMissionSuccess={recordMissionSuccess}
            onMissionFailure={recordMissionFailure}
            onOpenTheory={() => setActiveTab('theory')}
          />
        )}

        {activeTab === 'theory' && (
          <TheoryView
            onTryInSandbox={handleTryInSandbox}
            onStartWorldMissions={handleStartWorldMissions}
          />
        )}

        {activeTab === 'quiz' && (
          <QuizView
            completedQuizIds={progress.completedQuizzes}
            onQuizCorrect={recordQuizSuccess}
          />
        )}

        {activeTab === 'sandbox' && (
          <SandboxView
            initialDatasetId={sandboxPreset.datasetId}
            initialSql={sandboxPreset.sql}
          />
        )}
      </main>

      {/* Profile & Achievements Modal */}
      <AchievementsModal
        isOpen={achievementsOpen}
        onClose={() => setAchievementsOpen(false)}
        progress={progress}
        onResetProgress={resetProgress}
      />
    </div>
  );
}

export default App;
