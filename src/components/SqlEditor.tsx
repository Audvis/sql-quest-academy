import { useState, type KeyboardEvent } from 'react';
import { Code2, Play, RotateCcw } from 'lucide-react';

interface SqlEditorProps {
  value: string;
  onChange: (next: string) => void;
  onRun: () => void;
  onReset?: () => void;
  isRunning?: boolean;
  runLabel?: string;
  placeholder?: string;
  fileName?: string;
  embedded?: boolean;
}

const QUICK_KEYWORDS = [
  'SELECT',
  'FROM',
  'WHERE',
  'AND',
  'ORDER BY',
  'GROUP BY',
  'HAVING',
  'INNER JOIN',
  'LEFT JOIN',
  'WITH',
  'OVER ()',
];

export function SqlEditor({
  value,
  onChange,
  onRun,
  onReset,
  isRunning = false,
  runLabel = 'Ejecutar',
  placeholder = '-- Escribe tu consulta SQL aquí...',
  fileName = 'consulta.sql',
  embedded = false,
}: SqlEditorProps) {
  const [showSnippets, setShowSnippets] = useState(false);
  const lineCount = Math.max(8, value.split('\n').length);

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      e.preventDefault();
      onRun();
    }
    if (e.key === 'Tab') {
      e.preventDefault();
      const target = e.currentTarget;
      const start = target.selectionStart;
      const end = target.selectionEnd;
      const updated = `${value.slice(0, start)}  ${value.slice(end)}`;
      onChange(updated);
      requestAnimationFrame(() => {
        target.selectionStart = target.selectionEnd = start + 2;
      });
    }
  };

  const insertKeyword = (kw: string) => {
    const trimmedEnd = value.endsWith(' ') || value.endsWith('\n') || value === '' ? value : `${value} `;
    onChange(`${trimmedEnd}${kw} `);
  };

  return (
    <div
      className={`flex h-full flex-col bg-[#090B0E] ${
        embedded ? '' : 'border border-[#1F2530]'
      }`}
    >
      {/* Minimal IDE Tab Bar */}
      <div className="flex h-10 shrink-0 items-center justify-between border-b border-[#1F2530] bg-[#0F1217] px-3">
        <div className="flex h-full items-center gap-3">
          <div className="relative flex h-full items-center gap-2 font-mono text-xs text-[#E2E8F0]">
            <span className="h-2 w-2 rounded-full bg-[#C6F135]" />
            <span>{fileName}</span>
            <span className="absolute inset-x-0 bottom-0 h-[2px] bg-[#C6F135]" />
          </div>
          <button
            type="button"
            onClick={() => setShowSnippets((s) => !s)}
            className={`inline-flex items-center gap-1 rounded px-2 py-1 text-[11px] font-medium transition ${
              showSnippets
                ? 'bg-[#1A212E] text-[#C6F135]'
                : 'text-[#6B7688] hover:bg-[#161B22] hover:text-[#CBD5E1]'
            }`}
          >
            <Code2 className="h-3 w-3" />
            Cláusulas
          </button>
        </div>

        <div className="flex items-center gap-2">
          {onReset && (
            <button
              type="button"
              onClick={onReset}
              title="Reiniciar consulta"
              className="inline-flex items-center gap-1 rounded px-2 py-1 text-xs font-medium text-[#7F8A9C] transition hover:bg-[#171C26] hover:text-[#F2F4F8]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Reiniciar</span>
            </button>
          )}
          <button
            type="button"
            onClick={onRun}
            disabled={isRunning}
            className="inline-flex items-center gap-1.5 rounded-md bg-[#C6F135] px-3 py-1.5 text-xs font-bold text-[#090B0E] transition hover:bg-[#D5F760] active:scale-[0.98] disabled:opacity-60"
          >
            <Play className="h-3 w-3 fill-current" />
            <span>{isRunning ? 'Ejecutando...' : runLabel}</span>
            <kbd className="hidden rounded bg-[#090B0E]/15 px-1 py-0.5 font-mono text-[10px] font-semibold sm:inline">
              Ctrl↵
            </kbd>
          </button>
        </div>
      </div>

      {/* Optional Snippets Bar (hidden by default for zero visual noise) */}
      {showSnippets && (
        <div className="flex items-center gap-1 overflow-x-auto border-b border-[#1F2530] bg-[#0D1016] px-3 py-1.5">
          {QUICK_KEYWORDS.map((kw) => (
            <button
              key={kw}
              type="button"
              onClick={() => insertKeyword(kw)}
              className="shrink-0 rounded border border-[#1F2530] bg-[#131720] px-2 py-0.5 font-mono text-[11px] text-[#98A2B3] transition hover:border-[#C6F135]/50 hover:text-[#C6F135]"
            >
              {kw}
            </button>
          ))}
        </div>
      )}

      {/* Full-bleed Code Canvas */}
      <div className="relative flex flex-1 overflow-y-auto bg-[#090B0E]">
        <div
          aria-hidden="true"
          className="select-none border-r border-[#171C24] bg-[#0B0E13] px-3 py-3 text-right font-mono text-xs leading-6 text-[#434D5E] tabular-nums"
        >
          {Array.from({ length: lineCount }, (_, i) => (
            <div key={i}>{i + 1}</div>
          ))}
        </div>
        <textarea
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={handleKeyDown}
          spellCheck={false}
          rows={Math.max(8, lineCount)}
          placeholder={placeholder}
          aria-label="Editor de consultas SQL"
          className="sql-editor min-h-[190px] w-full flex-1 resize-none bg-transparent px-4 py-3 text-[13px] leading-6 text-[#E6EDF3] placeholder-[#434D5E] focus:outline-none"
        />
      </div>
    </div>
  );
}
