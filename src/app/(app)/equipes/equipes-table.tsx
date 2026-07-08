"use client";

import Link from "next/link";
import { type ColumnDef } from "@tanstack/react-table";
import { type equipeFuncaoEnum, type statusContratacaoEnum } from "@/db/schema";
import { formatCurrency } from "@/lib/utils";
import { DataTable } from "@/components/data/data-table";
import { Button } from "@/components/ui/button";
import { FUNCAO_LABELS, STATUS_CONTRATACAO_LABELS } from "./schema";
import { deleteEquipe } from "./actions";

export type EquipeRow = {
  id: string;
  nome: string;
  funcao: (typeof equipeFuncaoEnum.enumValues)[number];
  municipio: string;
  supervisorNome: string | null;
  liderancaNome: string | null;
  valorContratado: string;
  status: (typeof statusContratacaoEnum.enumValues)[number];
};

const STATUS_BADGE: Record<EquipeRow["status"], string> = {
  ativo: "bg-emerald-100 text-emerald-700",
  pausado: "bg-amber-100 text-amber-700",
  concluido: "bg-indigo-100 text-indigo-700",
  cancelado: "bg-red-100 text-red-700",
};

// Construída no client component porque ColumnDef.cell é função — ver liderancas-table.tsx.
export function EquipesTable({
  rows,
  podeEscrever,
  podeExcluir,
}: {
  rows: EquipeRow[];
  podeEscrever: boolean;
  podeExcluir: boolean;
}) {
  const columns: ColumnDef<EquipeRow, unknown>[] = [
    { header: "Nome", accessorKey: "nome" },
    { header: "Função", cell: ({ row }) => FUNCAO_LABELS[row.original.funcao] },
    { header: "Município", accessorKey: "municipio" },
    { header: "Supervisor", cell: ({ row }) => row.original.supervisorNome ?? "—" },
    { header: "Liderança", cell: ({ row }) => row.original.liderancaNome ?? "—" },
    { header: "Valor contratado", cell: ({ row }) => formatCurrency(row.original.valorContratado) },
    {
      header: "Status",
      cell: ({ row }) => (
        <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${STATUS_BADGE[row.original.status]}`}>
          {STATUS_CONTRATACAO_LABELS[row.original.status]}
        </span>
      ),
    },
    ...(podeEscrever || podeExcluir
      ? [
          {
            header: "Ações",
            cell: ({ row }: { row: { original: EquipeRow } }) => (
              <div className="flex gap-2">
                {podeEscrever && (
                  <Link href={`/equipes/${row.original.id}/editar`}>
                    <Button type="button" variant="outline" size="sm">
                      Editar
                    </Button>
                  </Link>
                )}
                {podeExcluir && (
                  <form action={deleteEquipe.bind(null, row.original.id)}>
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

  return <DataTable columns={columns} data={rows} emptyMessage="Nenhum membro de equipe cadastrado." />;
}
