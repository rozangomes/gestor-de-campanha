"use client";

import Link from "next/link";
import { type ColumnDef } from "@tanstack/react-table";
import { type apoiadorOrigemEnum, type apoiadorStatusEnum } from "@/db/schema";
import { formatDate } from "@/lib/utils";
import { DataTable } from "@/components/data/data-table";
import { Button } from "@/components/ui/button";
import { ORIGEM_LABELS, STATUS_LABELS } from "./schema";
import { deleteApoiador } from "./actions";

export type ApoiadorRow = {
  id: string;
  nome: string;
  telefone: string | null;
  municipio: string;
  bairro: string | null;
  liderancaNome: string | null;
  origem: (typeof apoiadorOrigemEnum.enumValues)[number];
  status: (typeof apoiadorStatusEnum.enumValues)[number];
  dataCadastro: string;
};

const STATUS_BADGE: Record<ApoiadorRow["status"], string> = {
  ativo: "bg-emerald-100 text-emerald-700",
  indeciso: "bg-amber-100 text-amber-700",
  convertido: "bg-blue-100 text-blue-700",
  inativo: "bg-slate-200 text-slate-700",
};

// Construída no client component porque ColumnDef.cell é função — ver liderancas-table.tsx.
export function ApoiadoresTable({
  rows,
  podeEscrever,
  podeExcluir,
}: {
  rows: ApoiadorRow[];
  podeEscrever: boolean;
  podeExcluir: boolean;
}) {
  const columns: ColumnDef<ApoiadorRow, unknown>[] = [
    { header: "Nome", accessorKey: "nome" },
    {
      header: "Localização",
      cell: ({ row }) => `${row.original.municipio}${row.original.bairro ? " · " + row.original.bairro : ""}`,
    },
    { header: "Liderança", cell: ({ row }) => row.original.liderancaNome ?? "—" },
    { header: "Origem", cell: ({ row }) => ORIGEM_LABELS[row.original.origem] },
    {
      header: "Status",
      cell: ({ row }) => (
        <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${STATUS_BADGE[row.original.status]}`}>
          {STATUS_LABELS[row.original.status]}
        </span>
      ),
    },
    { header: "Cadastro", cell: ({ row }) => formatDate(row.original.dataCadastro) },
    ...(podeEscrever || podeExcluir
      ? [
          {
            header: "Ações",
            cell: ({ row }: { row: { original: ApoiadorRow } }) => (
              <div className="flex gap-2">
                {podeEscrever && (
                  <Link href={`/apoiadores/${row.original.id}/editar`}>
                    <Button type="button" variant="outline" size="sm">
                      Editar
                    </Button>
                  </Link>
                )}
                {podeExcluir && (
                  <form action={deleteApoiador.bind(null, row.original.id)}>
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

  return <DataTable columns={columns} data={rows} emptyMessage="Nenhum apoiador cadastrado." />;
}
