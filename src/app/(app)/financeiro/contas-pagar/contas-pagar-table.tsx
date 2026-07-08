"use client";

import Link from "next/link";
import { type ColumnDef } from "@tanstack/react-table";
import { type categoriaFinanceiraEnum, type contaPagarStatusEnum } from "@/db/schema";
import { formatCurrency, formatDate } from "@/lib/utils";
import { DataTable } from "@/components/data/data-table";
import { Button } from "@/components/ui/button";
import { CATEGORIA_LABELS, CONTA_PAGAR_STATUS_LABELS } from "./schema";
import { deleteContaPagar } from "./actions";

export type ContaPagarRow = {
  id: string;
  descricao: string;
  fornecedor: string | null;
  categoria: (typeof categoriaFinanceiraEnum.enumValues)[number];
  valor: string;
  vencimento: string;
  status: (typeof contaPagarStatusEnum.enumValues)[number];
};

const STATUS_BADGE: Record<ContaPagarRow["status"], string> = {
  aberto: "bg-slate-200 text-slate-700",
  pago: "bg-emerald-100 text-emerald-700",
  vencido: "bg-red-100 text-red-700",
  cancelado: "bg-slate-200 text-slate-500 line-through",
};

// Construída no client component porque ColumnDef.cell é função — ver liderancas-table.tsx.
export function ContasPagarTable({
  rows,
  podeEscrever,
  podeExcluir,
}: {
  rows: ContaPagarRow[];
  podeEscrever: boolean;
  podeExcluir: boolean;
}) {
  const columns: ColumnDef<ContaPagarRow, unknown>[] = [
    { header: "Descrição", accessorKey: "descricao" },
    { header: "Fornecedor", cell: ({ row }) => row.original.fornecedor ?? "—" },
    { header: "Categoria", cell: ({ row }) => CATEGORIA_LABELS[row.original.categoria] },
    { header: "Valor", cell: ({ row }) => formatCurrency(row.original.valor) },
    { header: "Vencimento", cell: ({ row }) => formatDate(row.original.vencimento) },
    {
      header: "Status",
      cell: ({ row }) => (
        <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${STATUS_BADGE[row.original.status]}`}>
          {CONTA_PAGAR_STATUS_LABELS[row.original.status]}
        </span>
      ),
    },
    ...(podeEscrever || podeExcluir
      ? [
          {
            header: "Ações",
            cell: ({ row }: { row: { original: ContaPagarRow } }) => (
              <div className="flex gap-2">
                {podeEscrever && (
                  <Link href={`/financeiro/contas-pagar/${row.original.id}/editar`}>
                    <Button type="button" variant="outline" size="sm">
                      Editar
                    </Button>
                  </Link>
                )}
                {podeExcluir && (
                  <form action={deleteContaPagar.bind(null, row.original.id)}>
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

  return <DataTable columns={columns} data={rows} emptyMessage="Nenhuma conta a pagar cadastrada." />;
}
