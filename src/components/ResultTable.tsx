import type { QueryResultTable } from '../types/sql';

interface ResultTableProps {
  data: QueryResultTable;
  compact?: boolean;
  highlightVariant?: 'default' | 'success' | 'expected';
}

export function ResultTable({ data, compact = false, highlightVariant = 'default' }: ResultTableProps) {
  const accentColHeader =
    highlightVariant === 'success'
      ? 'text-[#C6F135]'
      : highlightVariant === 'expected'
        ? 'text-[#38BDF8]'
        : 'text-[#98A2B3]';

  return (
    <div className="w-full overflow-x-auto border border-[#1F2530] bg-[#0B0E13]">
      <table className="w-full border-collapse text-left font-mono text-xs tabular-nums">
        <thead>
          <tr className="border-b border-[#1F2530] bg-[#10141B]">
            <th className="w-10 select-none border-r border-[#1A202B] px-2.5 py-2 text-right text-[10px] font-normal text-[#4E5869]">
              #
            </th>
            {data.columns.map((col, idx) => (
              <th
                key={`${col}-${idx}`}
                className={`whitespace-nowrap border-r border-[#1A202B]/60 last:border-r-0 font-semibold ${accentColHeader} ${
                  compact ? 'px-2.5 py-1.5 text-[11px]' : 'px-3 py-2 text-[11px]'
                }`}
              >
                {col}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-[#171C24]">
          {data.values.length === 0 ? (
            <tr>
              <td
                colSpan={data.columns.length + 1}
                className="px-4 py-6 text-center font-sans text-xs text-[#6B7688]"
              >
                La consulta devolvió 0 filas.
              </td>
            </tr>
          ) : (
            data.values.map((row, rIdx) => (
              <tr
                key={rIdx}
                className="transition-colors odd:bg-transparent even:bg-[#0E1117]/60 hover:bg-[#161C26]"
              >
                <td className="select-none border-r border-[#1A202B] px-2.5 py-1.5 text-right text-[10px] text-[#4E5869]">
                  {rIdx + 1}
                </td>
                {row.map((cell, cIdx) => (
                  <td
                    key={cIdx}
                    className={`whitespace-nowrap border-r border-[#1A202B]/40 last:border-r-0 ${
                      compact ? 'px-2.5 py-1.5 text-[11px]' : 'px-3 py-1.5 text-xs'
                    } text-[#E2E8F0]`}
                  >
                    {cell === null || cell === undefined ? (
                      <span className="font-mono text-[10px] italic text-[#5D6778]">NULL</span>
                    ) : typeof cell === 'number' ? (
                      <span className="text-[#38BDF8]">{cell}</span>
                    ) : (
                      String(cell)
                    )}
                  </td>
                ))}
              </tr>
            ))
          )}
        </tbody>
      </table>
      <div className="flex items-center justify-between border-t border-[#1F2530] bg-[#0F1217] px-3 py-1 font-mono text-[10px] text-[#6B7688] tabular-nums">
        <span>
          {data.values.length} {data.values.length === 1 ? 'fila' : 'filas'} · {data.columns.length}{' '}
          {data.columns.length === 1 ? 'col' : 'cols'}
        </span>
      </div>
    </div>
  );
}
