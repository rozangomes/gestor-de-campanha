"use client";

import Link from "next/link";
import { type ColumnDef } from "@tanstack/react-table";
import { DataTable } from "@/components/data/data-table";
import { Button } from "@/components/ui/button";
import { deleteLideranca } from "./actions";

export type LiderancaRow = {
  id: string;
  nome: string;
  municipio: string;
  bairro: string | null;
  partido: string | null;
  cargo: string | null;
  telefone: string | null;
  grauInfluencia: number;
  apoiadoresVinculados: number;
  acordosVinculados: number;
};

// Construída no client component porque ColumnDef.cell é função — funções não podem atravessar
// a fronteira Server -> Client Component como prop (só Server Actions podem).
export function LiderancasTable({
  rows,
  podeEscrever,
  podeExcluir,
}: {
  rows: LiderancaRow[];
  podeEscrever: boolean;
  podeExcluir: boolean;
}) {
  const columns: ColumnDef<LiderancaRow, unknown>[] = [
    { header: "Nome", accessorKey: "nome" },
    {
      header: "Localização",
      cell: ({ row }) => `${row.original.municipio}${row.original.bairro ? " · " + row.original.bairro : ""}`,
    },
    { header: "Partido", accessorKey: "partido", cell: ({ row }) => row.original.partido ?? "—" },
    { header: "Cargo", accessorKey: "cargo", cell: ({ row }) => row.original.cargo ?? "—" },
    { header: "Influência", cell: ({ row }) => `${row.original.grauInfluencia}/5` },
    { header: "Apoiadores", accessorKey: "apoiadoresVinculados" },
    { header: "Acordos", accessorKey: "acordosVinculados" },
    ...(podeEscrever || podeExcluir
      ? [
          {
            header: "Ações",
            cell: ({ row }: { row: { original: LiderancaRow } }) => (
              <div className="flex gap-2">
                {podeEscrever && (
                  <Link href={`/liderancas/${row.original.id}/editar`}>
                    <Button type="button" variant="outline" size="sm">
                      Editar
                    </Button>
                  </Link>
                )}
                {podeExcluir && (
                  <form action={deleteLideranca.bind(null, row.original.id)}>
                    <Button type="submit" variant="destructive" size="sm">
                      Excluir
                    </Button>
                  </form>
                )}
              </div>
            ),
          },
        ]
      : []),
  ];

  return <DataTable columns={columns} data={rows} emptyMessage="Nenhuma liderança cadastrada." />;
}
