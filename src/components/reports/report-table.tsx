import type { ReactNode } from "react";

// Tabela simples só de leitura para a tela de Relatórios — sem interatividade (sort/paginação/
// ações), então pode ficar 100% no servidor. Diferente do DataTable (usado nos CRUDs), aqui as
// colunas podem conter funções normais porque nunca atravessam a fronteira Server->Client:
// tanto esta tabela quanto quem a usa (page.tsx dos relatórios) são Server Components.
export interface ReportColumn<T> {
  header: string;
  accessor: (row: T) => ReactNode;
  align?: "left" | "right";
}

export function ReportTable<T>({
  columns,
  data,
  emptyMessage = "Nenhum dado para os filtros selecionados.",
  rowKey,
}: {
  columns: ReportColumn<T>[];
  data: T[];
  emptyMessage?: string;
  rowKey: (row: T, index: number) => string;
}) {
  return (
    <div className="overflow-x-auto rounded-lg border border-slate-200">
      <table className="w-full text-sm">
        <thead className="border-b border-slate-200 bg-slate-50 text-left text-xs font-medium uppercase tracking-wide text-slate-500">
          <tr>
            {columns.map((col) => (
              <th key={col.header} className={`whitespace-nowrap px-3 py-2 ${col.align === "right" ? "text-right" : ""}`}>
                {col.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-100">
          {data.length === 0 && (
            <tr>
              <td colSpan={columns.length} className="px-3 py-6 text-center text-slate-400">
                {emptyMessage}
              </td>
            </tr>
          )}
          {data.map((row, i) => (
            <tr key={rowKey(row, i)} className="hover:bg-slate-50">
              {columns.map((col) => (
                <td key={col.header} className={`whitespace-nowrap px-3 py-2 ${col.align === "right" ? "text-right" : ""}`}>
                  {col.accessor(row)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
