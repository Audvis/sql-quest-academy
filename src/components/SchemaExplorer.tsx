import { useState } from 'react';
import { ChevronDown, ChevronRight, Database, Eye, KeyRound, Link2, Plus, Table2 } from 'lucide-react';
import { DATASETS, type DatasetDefinition } from '../data/datasets';
import { getTablePreview } from '../engine/sqlEngine';
import type { QueryResultTable } from '../types/sql';
import { ResultTable } from './ResultTable';

interface SchemaExplorerProps {
  datasetId: DatasetDefinition['id'];
  onInsertSnippet?: (text: string) => void;
  embedded?: boolean;
}

export function SchemaExplorer({ datasetId, onInsertSnippet, embedded = false }: SchemaExplorerProps) {
  const dataset = DATASETS[datasetId];
  const [expandedTables, setExpandedTables] = useState<Record<string, boolean>>(() => {
    const initial: Record<string, boolean> = {};
    dataset.schema.forEach((t, i) => {
      initial[t.name] = i < 3;
    });
    return initial;
  });
  const [previewTable, setPreviewTable] = useState<{ name: string; data: QueryResultTable } | null>(null);
  const [loadingPreview, setLoadingPreview] = useState<string | null>(null);

  const toggleTable = (name: string) => {
    setExpandedTables((prev) => ({ ...prev, [name]: !prev[name] }));
  };

  const handlePreview = async (tableName: string) => {
    if (previewTable?.name === tableName) {
      setPreviewTable(null);
      return;
    }
    setLoadingPreview(tableName);
    const data = await getTablePreview(datasetId, tableName);
    setLoadingPreview(null);
    if (data) {
      setPreviewTable({ name: tableName, data });
    }
  };

  return (
    <div
      className={`flex h-full flex-col bg-[#0D1015] ${
        embedded ? '' : 'border border-[#1F2530]'
      }`}
    >
      {/* Panel Header */}
      <div className="flex items-center justify-between border-b border-[#1F2530] px-3.5 py-2.5">
        <div className="flex items-center gap-2 min-w-0">
          <Database className="h-3.5 w-3.5 shrink-0 text-[#C6F135]" />
          <div className="min-w-0">
            <div className="truncate text-[11px] font-semibold uppercase tracking-wider text-[#E2E8F0]">
              Esquema
            </div>
            <div className="truncate text-[11px] text-[#6B7688]">{dataset.name}</div>
          </div>
        </div>
        <span className="font-mono text-[10px] text-[#5D6778] tabular-nums">
          {dataset.schema.length} tablas
        </span>
      </div>

      {/* Tables Tree */}
      <div className="flex-1 divide-y divide-[#1A202B] overflow-y-auto">
        {dataset.schema.map((table) => {
          const isOpen = Boolean(expandedTables[table.name]);
          const isPreviewing = previewTable?.name === table.name;
          return (
            <div key={table.name}>
              <div className="group flex items-center justify-between px-3 py-2 transition-colors hover:bg-[#131821]">
                <button
                  type="button"
                  onClick={() => toggleTable(table.name)}
                  className="flex min-w-0 flex-1 items-center gap-1.5 text-left"
                >
                  {isOpen ? (
                    <ChevronDown className="h-3.5 w-3.5 shrink-0 text-[#5D6778]" />
                  ) : (
                    <ChevronRight className="h-3.5 w-3.5 shrink-0 text-[#5D6778]" />
                  )}
                  <Table2 className="h-3.5 w-3.5 shrink-0 text-[#38BDF8]" />
                  <span className="truncate font-mono text-xs font-semibold text-[#F2F4F8]">
                    {table.name}
                  </span>
                </button>
                <div className="flex items-center gap-1">
                  {onInsertSnippet && (
                    <button
                      type="button"
                      onClick={() => onInsertSnippet(table.name)}
                      title={`Insertar "${table.name}"`}
                      className="rounded p-1 text-[#5D6778] transition hover:bg-[#1E2532] hover:text-[#C6F135]"
                    >
                      <Plus className="h-3 w-3" />
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => handlePreview(table.name)}
                    title="Ver filas de ejemplo"
                    className={`flex items-center gap-1 rounded px-1.5 py-0.5 text-[10px] font-medium transition ${
                      isPreviewing
                        ? 'bg-[#C6F135]/15 text-[#C6F135]'
                        : 'text-[#7F8A9C] hover:bg-[#1E2532] hover:text-[#E2E8F0]'
                    }`}
                  >
                    <Eye className="h-3 w-3" />
                    {loadingPreview === table.name ? '...' : 'Datos'}
                  </button>
                </div>
              </div>

              {isOpen && (
                <div className="bg-[#090B0E]/60 px-3 pb-2.5 pt-1">
                  <ul className="space-y-0.5 border-l border-[#1F2530] pl-2.5">
                    {table.columns.map((col) => (
                      <li
                        key={col.name}
                        className="flex items-center justify-between gap-2 rounded px-1.5 py-1 font-mono text-[11px] transition-colors hover:bg-[#141922]"
                      >
                        <button
                          type="button"
                          onClick={() => onInsertSnippet?.(col.name)}
                          className="flex min-w-0 items-center gap-1.5 text-left text-[#CBD5E1] hover:text-[#C6F135]"
                        >
                          {col.pk ? (
                            <KeyRound className="h-3 w-3 shrink-0 text-[#F5A524]" aria-label="Primary Key" />
                          ) : col.fk ? (
                            <Link2 className="h-3 w-3 shrink-0 text-[#A78BFA]" aria-label={`FK: ${col.fk}`} />
                          ) : (
                            <span className="h-1 w-1 shrink-0 rounded-full bg-[#3A4456]" />
                          )}
                          <span className="truncate">{col.name}</span>
                        </button>
                        <span className="shrink-0 text-[10px] text-[#5D6778]">
                          {col.type}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {isPreviewing && previewTable && (
                <div className="border-t border-[#1F2530] bg-[#090B0E] p-2.5">
                  <div className="mb-1.5 flex items-center justify-between">
                    <span className="font-mono text-[10px] uppercase tracking-wider text-[#C6F135]">
                      {table.name} · muestra
                    </span>
                    <button
                      type="button"
                      onClick={() => setPreviewTable(null)}
                      className="text-[10px] text-[#7F8A9C] hover:text-[#F2F4F8]"
                    >
                      Cerrar
                    </button>
                  </div>
                  <ResultTable data={previewTable.data} compact />
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
