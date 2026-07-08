"use client";

import Link from "next/link";
import { type ColumnDef } from "@tanstack/react-table";
import { type contaReceberOrigemEnum, type contaReceberStatusEnum } from "@/db/schema";
import { formatCurrency, formatDate } from "@/lib/utils";
import { DataTable } from "@/components/data/data-table";
import { Button } from "@/components/ui/button";
import { CONTA_RECEBER_STATUS_LABELS, ORIGEM_LABELS } from "./schema";
import { deleteContaReceber } from "./actions";

export type ContaReceberRow = {
  id: string;
  descricao: string;
  origem: (typeof contaReceberOrigemEnum.enumValues)[number];
  valor: string;
  previsaoRecebimento: string;
  status: (typeof contaReceberStatusEnum.enumValues)[number];
};

const STATUS_BADGE: Record<ContaReceberRow["status"], string> = {
  previsto: "bg-slate-200 text-slate-700",
  recebido: "bg-emerald-100 text-emerald-700",
  atrasado: "bg-red-100 text-red-700",
  cancelado: "bg-slate-200 text-slate-500 line-through",
};

// Construída no client component porque ColumnDef.cell é função — ver liderancas-table.tsx.
export function ContasReceberTable({
  rows,
  podeEscrever,
  podeExcluir,
}: {
  rows: ContaReceberRow[];
  podeEscrever: boolean;
  podeExcluir: boolean;
}) {
  const columns: ColumnDef<ContaReceberRow, unknown>[] = [
    { header: "Descrição", accessorKey: "descricao" },
    { header: "Origem", cell: ({ row }) => ORIGEM_LABELS[row.original.origem] },
    { header: "Valor", cell: ({ row }) => formatCurrency(row.original.valor) },
    { header: "Previsão", cell: ({ row }) => formatDate(row.original.previsaoRecebimento) },
    {
      header: "Status",
      cell: ({ row }) => (
        <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${STATUS_BADGE[row.original.status]}`}>
          {CONTA_RECEBER_STATUS_LABELS[row.original.status]}
        </span>
      ),
    },
    ...(podeEscrever || podeExcluir
      ? [
          {
            header: "Ações",
            cell: ({ row }: { row: { original: ContaReceberRow } }) => (
              <div className="flex gap-2">
                {podeEscrever && (
                  <Link href={`/financeiro/contas-receber/${row.original.id}/editar`}>
                    <Button type="button" variant="outline" size="sm">
                      Editar
                    </Button>
                  </Link>
                )}
                {podeExcluir && (
                  <form action={deleteContaReceber.bind(null, row.original.id)}>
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

  return <DataTable columns={columns} data={rows} emptyMessage="Nenhuma conta a receber cadastrada." />;
}
