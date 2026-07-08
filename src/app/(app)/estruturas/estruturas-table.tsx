"use client";

import Link from "next/link";
import { type ColumnDef } from "@tanstack/react-table";
import { type estruturaTipoEnum, type statusContratacaoEnum } from "@/db/schema";
import { formatCurrency } from "@/lib/utils";
import { DataTable } from "@/components/data/data-table";
import { Button } from "@/components/ui/button";
import { STATUS_CONTRATACAO_LABELS, TIPO_LABELS } from "./schema";
import { deleteEstrutura } from "./actions";

export type EstruturaRow = {
  id: string;
  tipo: (typeof estruturaTipoEnum.enumValues)[number];
  nomeDescricao: string;
  municipio: string;
  bairro: string | null;
  responsavel: string | null;
  valor: string;
  tipoValor: "mensal" | "total";
  status: (typeof statusContratacaoEnum.enumValues)[number];
};

const STATUS_BADGE: Record<EstruturaRow["status"], string> = {
  ativo: "bg-emerald-100 text-emerald-700",
  pausado: "bg-amber-100 text-amber-700",
  concluido: "bg-indigo-100 text-indigo-700",
  cancelado: "bg-red-100 text-red-700",
};

// Construída no client component porque ColumnDef.cell é função — ver liderancas-table.tsx.
export function EstruturasTable({
  rows,
  podeEscrever,
  podeExcluir,
}: {
  rows: EstruturaRow[];
  podeEscrever: boolean;
  podeExcluir: boolean;
}) {
  const columns: ColumnDef<EstruturaRow, unknown>[] = [
    { header: "Tipo", cell: ({ row }) => TIPO_LABELS[row.original.tipo] },
    { header: "Nome/Descrição", accessorKey: "nomeDescricao" },
    {
      header: "Localização",
      cell: ({ row }) => `${row.original.municipio}${row.original.bairro ? " · " + row.original.bairro : ""}`,
    },
    { header: "Responsável", cell: ({ row }) => row.original.responsavel ?? "—" },
    {
      header: "Valor",
      cell: ({ row }) => `${formatCurrency(row.original.valor)} (${row.original.tipoValor === "mensal" ? "mensal" : "total"})`,
    },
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
            cell: ({ row }: { row: { original: EstruturaRow } }) => (
              <div className="flex gap-2">
                {podeEscrever && (
                  <Link href={`/estruturas/${row.original.id}/editar`}>
                    <Button type="button" variant="outline" size="sm">
                      Editar
                    </Button>
                  </Link>
                )}
                {podeExcluir && (
                  <form action={deleteEstrutura.bind(null, row.original.id)}>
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

  return <DataTable columns={columns} data={rows} emptyMessage="Nenhuma estrutura cadastrada." />;
}
