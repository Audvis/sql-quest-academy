import { useState } from 'react';
import { AlertTriangle, ArrowRight, Check, Code2, Lightbulb, Play } from 'lucide-react';
import { WORLDS } from '../data/worlds';
import type { DatasetDefinition } from '../data/datasets';

interface TheoryViewProps {
  onTryInSandbox: (datasetId: DatasetDefinition['id'], sql: string) => void;
  onStartWorldMissions: (worldId: string) => void;
}

export function TheoryView({ onTryInSandbox, onStartWorldMissions }: TheoryViewProps) {
  const [selectedWorldId, setSelectedWorldId] = useState(WORLDS[0].id);
  const currentWorld = WORLDS.find((w) => w.id === selectedWorldId) ?? WORLDS[0];

  return (
    <div className="flex flex-col lg:h-[calc(100vh-52px)] lg:flex-row lg:overflow-hidden">
      {/* Left Curriculum Index */}
      <aside className="border-b border-[#1F2530] bg-[#0D1015] lg:w-[280px] lg:shrink-0 lg:border-b-0 lg:border-r lg:overflow-y-auto">
        <div className="border-b border-[#1F2530] px-4 py-3.5">
          <div className="font-mono text-[10px] uppercase tracking-widest text-[#C6F135]">
            Plan de Estudios
          </div>
          <h1 className="mt-1 font-display text-lg font-bold text-[#F2F4F8]">Guía de Teoría SQL</h1>
        </div>

        <nav className="divide-y divide-[#171C24]">
          {WORLDS.map((world) => {
            const active = world.id === currentWorld.id;
            return (
              <button
                key={world.id}
                type="button"
                onClick={() => setSelectedWorldId(world.id)}
                className={`flex w-full items-start justify-between gap-3 px-4 py-3.5 text-left transition ${
                  active
                    ? 'border-l-2 border-[#C6F135] bg-[#131822]'
                    : 'border-l-2 border-transparent hover:bg-[#11151C]'
                }`}
              >
                <div className="min-w-0">
                  <div className="font-mono text-[10px] uppercase tracking-wider text-[#6B7688] tabular-nums">
                    0{world.order} · {world.difficulty}
                  </div>
                  <div
                    className={`mt-0.5 text-xs font-semibold ${
                      active ? 'text-[#F2F4F8]' : 'text-[#98A2B3]'
                    }`}
                  >
                    {world.name.replace(/^Mundo \d+:\s*/, '')}
                  </div>
                </div>
                <span className="font-mono text-[10px] text-[#5D6778] tabular-nums">
                  {world.theory.length}
                </span>
              </button>
            );
          })}
        </nav>
      </aside>

      {/* Right Reading Canvas */}
      <div className="flex-1 overflow-y-auto bg-[#090B0E] px-6 py-8 sm:px-10">
        <div className="mx-auto max-w-4xl">
          {/* World Header */}
          <div className="flex flex-col gap-4 border-b border-[#1F2530] pb-6 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <div className="font-mono text-[11px] uppercase tracking-widest text-[#C6F135]">
                Mundo 0{currentWorld.order} · {currentWorld.difficulty}
              </div>
              <h2 className="mt-1.5 font-display text-3xl font-bold tracking-tight text-[#F2F4F8]">
                {currentWorld.name.replace(/^Mundo \d+:\s*/, '')}
              </h2>
              <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#98A2B3]">
                {currentWorld.description}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onStartWorldMissions(currentWorld.id)}
              className="inline-flex shrink-0 items-center gap-2 self-start rounded-md bg-[#C6F135] px-4 py-2 text-xs font-bold text-[#090B0E] transition hover:bg-[#D5F760] sm:self-auto"
            >
              Practicar misiones
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>

          {/* Theory Sections */}
          <div className="divide-y divide-[#1F2530]">
            {currentWorld.theory.map((section, idx) => (
              <article key={section.id} className="py-8">
                <div className="mb-5">
                  <span className="font-mono text-[11px] text-[#5D6778] tabular-nums">
                    {String(idx + 1).padStart(2, '0')}
                  </span>
                  <h3 className="mt-1 font-display text-xl font-bold text-[#F2F4F8]">{section.title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#98A2B3]">{section.summary}</p>
                </div>

                <div className="grid gap-8 lg:grid-cols-2">
                  {/* Left: Key Points + Callouts */}
                  <div className="space-y-5">
                    <ul className="space-y-2.5">
                      {section.keyPoints.map((pt, i) => (
                        <li key={i} className="flex items-start gap-2.5 text-sm leading-relaxed text-[#D0D7E2]">
                          <Check className="mt-1 h-3.5 w-3.5 shrink-0 text-[#C6F135]" />
                          <span>{pt}</span>
                        </li>
                      ))}
                    </ul>

                    {section.proTip && (
                      <div className="border-l-2 border-[#F5A524] bg-[#11151C] px-3.5 py-3 text-xs leading-relaxed text-[#D0D7E2]">
                        <div className="mb-1 flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-wider text-[#F5A524]">
                          <Lightbulb className="h-3.5 w-3.5" /> Pro Tip
                        </div>
                        {section.proTip}
                      </div>
                    )}

                    {section.commonMistake && (
                      <div className="border-l-2 border-[#FB7185] bg-[#141117] px-3.5 py-3 text-xs leading-relaxed text-[#D0D7E2]">
                        <div className="mb-1 flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-wider text-[#FB7185]">
                          <AlertTriangle className="h-3.5 w-3.5" /> Error Común
                        </div>
                        {section.commonMistake}
                      </div>
                    )}
                  </div>

                  {/* Right: Syntax + Runnable Examples */}
                  <div className="space-y-4">
                    <div>
                      <div className="mb-2 flex items-center gap-1.5 font-mono text-[10px] font-semibold uppercase tracking-widest text-[#38BDF8]">
                        <Code2 className="h-3.5 w-3.5" /> Sintaxis
                      </div>
                      <pre className="overflow-x-auto border border-[#1F2530] bg-[#0D1015] p-3.5 font-mono text-xs leading-relaxed text-[#38BDF8]">
                        {section.syntax}
                      </pre>
                    </div>

                    <div className="space-y-3">
                      <div className="font-mono text-[10px] font-semibold uppercase tracking-widest text-[#6B7688]">
                        Ejemplos ejecutables
                      </div>
                      {section.examples.map((ex, eIdx) => (
                        <div key={eIdx} className="border border-[#1F2530] bg-[#0D1015]">
                          <div className="flex items-center justify-between border-b border-[#1A202B] px-3 py-2">
                            <span className="text-xs font-medium text-[#E2E8F0]">{ex.title}</span>
                            <button
                              type="button"
                              onClick={() => onTryInSandbox(currentWorld.datasetId, ex.sql)}
                              className="inline-flex items-center gap-1 font-mono text-[11px] font-semibold text-[#C6F135] hover:underline"
                            >
                              <Play className="h-3 w-3 fill-current" />
                              Probar
                            </button>
                          </div>
                          <pre className="overflow-x-auto bg-[#090B0E] p-3 font-mono text-xs text-[#E2E8F0]">
                            {ex.sql}
                          </pre>
                          <p className="border-t border-[#1A202B] px-3 py-2 text-xs text-[#7F8A9C]">
                            {ex.explanation}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
