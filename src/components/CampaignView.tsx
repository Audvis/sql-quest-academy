import { useEffect, useState } from 'react';
import {
  AlertCircle,
  BookOpen,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Database,
  Eye,
  HelpCircle,
  ListTree,
  Star,
  X,
} from 'lucide-react';
import { MISSIONS } from '../data/missions';
import { WORLDS } from '../data/worlds';
import { getExpectedResultForMission, validateMissionQuery } from '../engine/sqlEngine';
import type { Mission, PlayerProgress, QueryResultTable, ValidationFeedback } from '../types/sql';
import { ResultTable } from './ResultTable';
import { SchemaExplorer } from './SchemaExplorer';
import { SqlEditor } from './SqlEditor';

interface CampaignViewProps {
  progress: PlayerProgress;
  selectedMissionId: string;
  onSelectMission: (missionId: string) => void;
  onMissionSuccess: (mission: Mission, sql: string, hintsUsed: number) => void;
  onMissionFailure: () => void;
  onOpenTheory: () => void;
}

function renderInlineCode(text: string) {
  const parts = text.split(/(`[^`]+`)/g);
  return parts.map((part, idx) =>
    part.startsWith('`') && part.endsWith('`') ? (
      <code
        key={idx}
        className="rounded bg-[#171C26] px-1.5 py-0.5 font-mono text-[0.85em] font-medium text-[#C6F135]"
      >
        {part.slice(1, -1)}
      </code>
    ) : (
      <span key={idx}>{part}</span>
    )
  );
}

export function CampaignView({
  progress,
  selectedMissionId,
  onSelectMission,
  onMissionSuccess,
  onMissionFailure,
  onOpenTheory,
}: CampaignViewProps) {
  const mission = MISSIONS.find((m) => m.id === selectedMissionId) ?? MISSIONS[0];
  const world = WORLDS.find((w) => w.id === mission.worldId) ?? WORLDS[0];
  const missionIndex = MISSIONS.findIndex((m) => m.id === mission.id);
  const prevMission = MISSIONS[missionIndex - 1] ?? null;
  const nextMission = MISSIONS[missionIndex + 1] ?? null;

  const savedProgress = progress.missions[mission.id];

  const [sql, setSql] = useState(savedProgress?.bestSql ?? mission.starterSql);
  const [isRunning, setIsRunning] = useState(false);
  const [feedback, setFeedback] = useState<ValidationFeedback | null>(null);
  const [expectedPreview, setExpectedPreview] = useState<QueryResultTable | undefined>();
  const [resultTab, setResultTab] = useState<'user' | 'expected'>('user');
  const [leftTab, setLeftTab] = useState<'briefing' | 'schema' | 'theory' | 'hints'>('briefing');
  const [revealedHints, setRevealedHints] = useState(0);
  const [showSolution, setShowSolution] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => {
    const saved = progress.missions[mission.id];
    setSql(saved?.bestSql ?? mission.starterSql);
    setFeedback(null);
    setResultTab('user');
    setLeftTab('briefing');
    setRevealedHints(0);
    setShowSolution(false);

    let cancelled = false;
    getExpectedResultForMission(mission)
      .then((res) => {
        if (!cancelled) setExpectedPreview(res);
      })
      .catch(() => {
        if (!cancelled) setExpectedPreview(undefined);
      });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mission.id]);

  const handleRun = async () => {
    setIsRunning(true);
    const result = await validateMissionQuery(mission, sql);
    setIsRunning(false);
    setFeedback(result);
    setResultTab('user');

    if (result.passed) {
      onMissionSuccess(mission, sql, revealedHints + (showSolution ? 2 : 0));
    } else {
      onMissionFailure();
    }
  };

  const handleInsertSnippet = (text: string) => {
    setSql((prev) => `${prev}${prev.endsWith(' ') || prev.endsWith('\n') || prev === '' ? '' : ' '}${text}`);
  };

  const difficultyColor =
    mission.difficulty === 'Básico'
      ? 'text-[#4ADE80]'
      : mission.difficulty === 'Intermedio'
        ? 'text-[#38BDF8]'
        : mission.difficulty === 'Avanzado'
          ? 'text-[#F5A524]'
          : 'text-[#FB7185]';

  return (
    <div className="relative flex flex-col md:h-[calc(100vh-52px)] md:flex-row md:overflow-hidden">
      {/* SLIDE-OVER MISSION MAP DRAWER */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-black/70 backdrop-blur-[2px]"
            onClick={() => setDrawerOpen(false)}
          />
          <aside className="animate-pop-in relative z-10 flex h-full w-full max-w-sm flex-col border-r border-[#1F2530] bg-[#0C0F14] shadow-2xl">
            <div className="flex h-[52px] items-center justify-between border-b border-[#1F2530] px-4">
              <div className="flex items-center gap-2">
                <ListTree className="h-4 w-4 text-[#C6F135]" />
                <span className="font-display text-sm font-bold text-[#F2F4F8]">
                  Campaña · 24 Misiones
                </span>
              </div>
              <button
                type="button"
                onClick={() => setDrawerOpen(false)}
                aria-label="Cerrar mapa"
                className="rounded p-1 text-[#7F8A9C] hover:bg-[#171C26] hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex-1 divide-y divide-[#1A202B] overflow-y-auto">
              {WORLDS.map((w) => {
                const worldMissions = MISSIONS.filter((m) => m.worldId === w.id);
                const doneInWorld = worldMissions.filter((m) => progress.missions[m.id]?.completed).length;
                return (
                  <div key={w.id} className="p-3.5">
                    <div className="mb-2 flex items-center justify-between">
                      <div>
                        <div className="font-mono text-[10px] uppercase tracking-wider text-[#6B7688]">
                          Mundo 0{w.order} · {w.difficulty}
                        </div>
                        <div className="font-display text-xs font-bold text-[#F2F4F8]">
                          {w.name.replace(/^Mundo \d+:\s*/, '')}
                        </div>
                      </div>
                      <span className="font-mono text-[11px] text-[#7F8A9C] tabular-nums">
                        {doneInWorld}/{worldMissions.length}
                      </span>
                    </div>

                    <div className="space-y-0.5">
                      {worldMissions.map((m) => {
                        const mp = progress.missions[m.id];
                        const isSelected = m.id === mission.id;
                        return (
                          <button
                            key={m.id}
                            type="button"
                            onClick={() => {
                              onSelectMission(m.id);
                              setDrawerOpen(false);
                            }}
                            className={`flex w-full items-center justify-between gap-2 rounded px-2.5 py-2 text-left text-xs transition ${
                              isSelected
                                ? 'bg-[#C6F135]/12 text-[#C6F135]'
                                : 'text-[#A0AAB8] hover:bg-[#151A23] hover:text-[#F2F4F8]'
                            }`}
                          >
                            <div className="flex min-w-0 items-center gap-2.5">
                              {mp?.completed ? (
                                <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[#C6F135]" />
                              ) : (
                                <span className="w-4 shrink-0 font-mono text-[11px] text-[#5D6778] tabular-nums">
                                  {String(m.number).padStart(2, '0')}
                                </span>
                              )}
                              <span className="truncate font-medium">{m.title}</span>
                            </div>
                            {mp?.completed && (
                              <span className="flex shrink-0 items-center gap-0.5 text-[#F5A524]">
                                {Array.from({ length: mp.stars }).map((_, i) => (
                                  <Star key={i} className="h-2.5 w-2.5 fill-current" />
                                ))}
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </aside>
        </div>
      )}

      {/* LEFT DOCKED PANE: Mission Briefing / Schema (on <xl) / Theory / Hints */}
      <section className="flex flex-col border-b border-[#1F2530] bg-[#0D1015] md:w-[38%] md:max-w-[420px] md:shrink-0 md:border-b-0 md:border-r">
        {/* Mission Switcher Bar */}
        <div className="flex h-10 shrink-0 items-center justify-between border-b border-[#1F2530] bg-[#0F1217] px-3">
          <button
            type="button"
            onClick={() => setDrawerOpen(true)}
            className="inline-flex items-center gap-2 rounded px-2 py-1 text-xs font-medium text-[#E2E8F0] transition hover:bg-[#181E29]"
          >
            <ListTree className="h-3.5 w-3.5 text-[#C6F135]" />
            <span className="font-mono tabular-nums">
              {String(mission.number).padStart(2, '0')} / {MISSIONS.length}
            </span>
            <span className="text-[#6B7688]">·</span>
            <span className="truncate max-w-[140px] text-[#98A2B3]">
              {world.name.replace(/^Mundo \d+:\s*/, '')}
            </span>
          </button>

          <div className="flex items-center gap-0.5">
            <button
              type="button"
              disabled={!prevMission}
              onClick={() => prevMission && onSelectMission(prevMission.id)}
              aria-label="Misión anterior"
              className="rounded p-1 text-[#7F8A9C] transition hover:bg-[#181E29] hover:text-white disabled:opacity-30"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              type="button"
              disabled={!nextMission}
              onClick={() => nextMission && onSelectMission(nextMission.id)}
              aria-label="Siguiente misión"
              className="rounded p-1 text-[#7F8A9C] transition hover:bg-[#181E29] hover:text-white disabled:opacity-30"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Underline Tabs inside Left Pane */}
        <div className="flex shrink-0 items-center gap-1 border-b border-[#1F2530] bg-[#0B0E13] px-3">
          <button
            type="button"
            onClick={() => setLeftTab('briefing')}
            className={`relative px-2.5 py-2.5 text-xs font-medium transition ${
              leftTab === 'briefing' ? 'text-[#F2F4F8]' : 'text-[#6B7688] hover:text-[#CBD5E1]'
            }`}
          >
            Misión
            {leftTab === 'briefing' && <span className="absolute inset-x-1 bottom-0 h-[2px] bg-[#C6F135]" />}
          </button>
          <button
            type="button"
            onClick={() => setLeftTab('schema')}
            className={`relative flex items-center gap-1 px-2.5 py-2.5 text-xs font-medium transition xl:hidden ${
              leftTab === 'schema' ? 'text-[#F2F4F8]' : 'text-[#6B7688] hover:text-[#CBD5E1]'
            }`}
          >
            <Database className="h-3 w-3" />
            Esquema
            {leftTab === 'schema' && <span className="absolute inset-x-1 bottom-0 h-[2px] bg-[#C6F135]" />}
          </button>
          <button
            type="button"
            onClick={() => setLeftTab('theory')}
            className={`relative flex items-center gap-1 px-2.5 py-2.5 text-xs font-medium transition ${
              leftTab === 'theory' ? 'text-[#F2F4F8]' : 'text-[#6B7688] hover:text-[#CBD5E1]'
            }`}
          >
            <BookOpen className="h-3 w-3" />
            Teoría
            {leftTab === 'theory' && <span className="absolute inset-x-1 bottom-0 h-[2px] bg-[#C6F135]" />}
          </button>
          <button
            type="button"
            onClick={() => setLeftTab('hints')}
            className={`relative flex items-center gap-1 px-2.5 py-2.5 text-xs font-medium transition ${
              leftTab === 'hints' ? 'text-[#F2F4F8]' : 'text-[#6B7688] hover:text-[#CBD5E1]'
            }`}
          >
            <HelpCircle className="h-3 w-3" />
            Pistas
            <span className="font-mono text-[10px] text-[#5D6778] tabular-nums">
              {revealedHints}/{mission.hints.length}
            </span>
            {leftTab === 'hints' && <span className="absolute inset-x-1 bottom-0 h-[2px] bg-[#C6F135]" />}
          </button>
        </div>

        {/* Left Pane Body */}
        <div className="flex-1 overflow-y-auto">
          {leftTab === 'briefing' && (
            <div className="space-y-6 p-5">
              {/* Clean Editorial Header */}
              <div>
                <div className="flex items-center gap-2.5 font-mono text-[11px] uppercase tracking-wider">
                  <span className={`font-semibold ${difficultyColor}`}>{mission.difficulty}</span>
                  <span className="text-[#2C3545]">/</span>
                  <span className="text-[#F5A524] tabular-nums">+{mission.xpReward} XP</span>
                  {savedProgress?.completed && (
                    <>
                      <span className="text-[#2C3545]">/</span>
                      <span className="inline-flex items-center gap-1 text-[#C6F135]">
                        <CheckCircle2 className="h-3 w-3" /> Completada
                      </span>
                    </>
                  )}
                </div>
                <h1 className="mt-2 font-display text-2xl font-bold tracking-tight text-[#F2F4F8]">
                  {mission.title}
                </h1>
                <p className="mt-2.5 text-sm leading-relaxed text-[#98A2B3]">{mission.story}</p>
              </div>

              {/* Objective Block — Left Accent Rail instead of nested card */}
              <div className="border-l-2 border-[#C6F135] pl-4">
                <div className="font-mono text-[10px] font-semibold uppercase tracking-widest text-[#C6F135]">
                  Objetivo
                </div>
                <p className="mt-1.5 text-[14px] leading-relaxed text-[#F2F4F8]">
                  {renderInlineCode(mission.objective)}
                </p>
              </div>

              {/* Concepts */}
              <div className="border-t border-[#1A202B] pt-4">
                <div className="mb-2 font-mono text-[10px] uppercase tracking-widest text-[#5D6778]">
                  Cláusulas en práctica
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {mission.concepts.map((c) => (
                    <span
                      key={c}
                      className="rounded border border-[#1F2530] bg-[#12161E] px-2 py-0.5 font-mono text-[11px] text-[#38BDF8]"
                    >
                      {c}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          )}

          {leftTab === 'schema' && (
            <SchemaExplorer datasetId={mission.datasetId} onInsertSnippet={handleInsertSnippet} embedded />
          )}

          {leftTab === 'theory' && (
            <div className="space-y-4 p-5">
              <div className="flex items-center justify-between">
                <h2 className="font-display text-base font-bold text-[#F2F4F8]">
                  {mission.theorySnippet.title}
                </h2>
                <button
                  type="button"
                  onClick={onOpenTheory}
                  className="text-xs font-medium text-[#C6F135] hover:underline"
                >
                  Guía completa →
                </button>
              </div>
              <p className="text-sm leading-relaxed text-[#98A2B3]">{mission.theorySnippet.explanation}</p>
              <pre className="overflow-x-auto border border-[#1F2530] bg-[#090B0E] p-3.5 font-mono text-xs leading-relaxed text-[#38BDF8]">
                {mission.theorySnippet.syntax}
              </pre>
            </div>
          )}

          {leftTab === 'hints' && (
            <div className="space-y-4 p-5">
              <p className="text-xs leading-relaxed text-[#7F8A9C]">
                Resolver sin pistas otorga 3 estrellas. Desbloquea pistas progresivas solo si las necesitas.
              </p>

              <div className="space-y-2.5">
                {mission.hints.slice(0, revealedHints).map((hint, i) => (
                  <div
                    key={i}
                    className="border-l-2 border-[#F5A524] bg-[#141820] px-3.5 py-2.5 text-xs leading-relaxed text-[#E2E8F0]"
                  >
                    <span className="font-mono text-[10px] font-bold uppercase text-[#F5A524]">
                      Pista 0{i + 1} ·{' '}
                    </span>
                    {hint}
                  </div>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-2 pt-1">
                {revealedHints < mission.hints.length && (
                  <button
                    type="button"
                    onClick={() => setRevealedHints((h) => h + 1)}
                    className="rounded-md border border-[#F5A524]/40 bg-[#F5A524]/10 px-3 py-1.5 text-xs font-semibold text-[#F5A524] transition hover:bg-[#F5A524]/20"
                  >
                    Mostrar pista {revealedHints + 1}
                  </button>
                )}
                {!showSolution ? (
                  <button
                    type="button"
                    onClick={() => setShowSolution(true)}
                    className="inline-flex items-center gap-1.5 rounded-md border border-[#1F2530] px-3 py-1.5 text-xs font-medium text-[#98A2B3] transition hover:bg-[#161B22] hover:text-white"
                  >
                    <Eye className="h-3.5 w-3.5" /> Ver solución
                  </button>
                ) : (
                  <div className="w-full space-y-2 border border-[#1F2530] bg-[#090B0E] p-3">
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-[10px] uppercase tracking-wider text-[#C6F135]">
                        Referencia
                      </span>
                      <button
                        type="button"
                        onClick={() => setSql(mission.solutionSql)}
                        className="text-xs font-medium text-[#38BDF8] hover:underline"
                      >
                        Cargar en editor
                      </button>
                    </div>
                    <pre className="overflow-x-auto font-mono text-xs text-[#E2E8F0]">
                      {mission.solutionSql}
                    </pre>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* CENTER WORKBENCH: Top = SQL Editor, Bottom = Live Results */}
      <section className="flex min-w-0 flex-1 flex-col md:overflow-hidden">
        {/* Editor Pane */}
        <div className="flex min-h-[220px] flex-1 flex-col border-b border-[#1F2530] md:h-[48%] md:flex-none">
          <SqlEditor
            value={sql}
            onChange={setSql}
            onRun={handleRun}
            onReset={() => {
              setSql(mission.starterSql);
              setFeedback(null);
            }}
            isRunning={isRunning}
            fileName={`mision_${String(mission.number).padStart(2, '0')}.sql`}
            embedded
          />
        </div>

        {/* Results Console Pane */}
        <div className="flex min-h-[220px] flex-1 flex-col bg-[#0B0E13] md:overflow-hidden">
          {/* Console Header */}
          <div className="flex h-10 shrink-0 items-center justify-between border-b border-[#1F2530] bg-[#0F1217] px-3">
            <div className="flex h-full items-center gap-1">
              <button
                type="button"
                onClick={() => setResultTab('user')}
                className={`relative flex h-full items-center px-2.5 text-xs font-medium transition ${
                  resultTab === 'user' ? 'text-[#F2F4F8]' : 'text-[#6B7688] hover:text-[#CBD5E1]'
                }`}
              >
                Tu Resultado
                {resultTab === 'user' && <span className="absolute inset-x-1 bottom-0 h-[2px] bg-[#C6F135]" />}
              </button>
              <button
                type="button"
                onClick={() => setResultTab('expected')}
                className={`relative flex h-full items-center px-2.5 text-xs font-medium transition ${
                  resultTab === 'expected' ? 'text-[#F2F4F8]' : 'text-[#6B7688] hover:text-[#CBD5E1]'
                }`}
              >
                Resultado Esperado
                {resultTab === 'expected' && (
                  <span className="absolute inset-x-1 bottom-0 h-[2px] bg-[#38BDF8]" />
                )}
              </button>
            </div>

            {feedback && (
              <span className="flex items-center gap-1 font-mono text-[11px] text-[#6B7688] tabular-nums">
                <Clock className="h-3 w-3" /> {feedback.executionTimeMs} ms
              </span>
            )}
          </div>

          {/* Inline Status Strip (only when feedback exists) */}
          {feedback && (
            <div
              className={`animate-pop-in flex flex-wrap items-center justify-between gap-3 border-b px-4 py-2.5 text-xs ${
                feedback.passed
                  ? 'border-[#C6F135]/30 bg-[#C6F135]/10 text-[#E8FAD0]'
                  : 'border-[#FB7185]/30 bg-[#FB7185]/10 text-[#FFE4E6]'
              }`}
            >
              <div className="flex items-start gap-2">
                {feedback.passed ? (
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#C6F135]" />
                ) : (
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#FB7185]" />
                )}
                <div>
                  <div className="font-semibold">{feedback.message}</div>
                  {feedback.error && (
                    <div className="mt-0.5 font-mono text-[11px] text-[#FDA4AF]">{feedback.error}</div>
                  )}
                  {feedback.details && feedback.details.length > 0 && (
                    <div className="mt-0.5 text-[11px] opacity-90">{feedback.details.join(' ')}</div>
                  )}
                </div>
              </div>

              {feedback.passed && nextMission && (
                <button
                  type="button"
                  onClick={() => onSelectMission(nextMission.id)}
                  className="inline-flex items-center gap-1 rounded-md bg-[#C6F135] px-3 py-1.5 text-xs font-bold text-[#090B0E] transition hover:bg-[#D5F760]"
                >
                  Misión #{nextMission.number}
                  <ChevronRight className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          )}

          {/* Table Output */}
          <div className="flex-1 overflow-y-auto p-3">
            {resultTab === 'user' ? (
              feedback?.userResult ? (
                <ResultTable
                  data={feedback.userResult}
                  highlightVariant={feedback.passed ? 'success' : 'default'}
                />
              ) : (
                <div className="flex h-full min-h-[140px] flex-col items-center justify-center text-center">
                  <p className="text-xs text-[#6B7688]">
                    Ejecuta tu consulta con{' '}
                    <kbd className="rounded border border-[#232B38] bg-[#12161E] px-1.5 py-0.5 font-mono text-[10px] text-[#CBD5E1]">
                      Ctrl + Enter
                    </kbd>{' '}
                    o inspecciona el{' '}
                    <button
                      type="button"
                      onClick={() => setResultTab('expected')}
                      className="font-medium text-[#38BDF8] hover:underline"
                    >
                      Resultado Esperado
                    </button>
                    .
                  </p>
                </div>
              )
            ) : expectedPreview ? (
              <ResultTable data={expectedPreview} highlightVariant="expected" />
            ) : (
              <div className="py-8 text-center text-xs text-[#6B7688]">Cargando vista esperada...</div>
            )}
          </div>
        </div>
      </section>

      {/* RIGHT DOCKED SCHEMA INSPECTOR (Always visible on xl: desktops) */}
      <aside className="hidden w-[290px] shrink-0 border-l border-[#1F2530] xl:block">
        <SchemaExplorer datasetId={mission.datasetId} onInsertSnippet={handleInsertSnippet} embedded />
      </aside>
    </div>
  );
}
