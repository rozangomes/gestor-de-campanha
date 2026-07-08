"use client";

import Link from "next/link";
import { type ColumnDef } from "@tanstack/react-table";
import { type acordoStatusEnum } from "@/db/schema";
import { calcularIndicadoresAcordo } from "@/lib/indicadores";
import { formatCurrency } from "@/lib/utils";
import { DataTable } from "@/components/data/data-table";
import { Button } from "@/components/ui/button";
import { ACORDO_STATUS_LABELS } from "./schema";
import { deleteAcordo } from "./actions";

export type AcordoRow = {
  id: string;
  liderancaNome: string;
  municipio: string;
  status: (typeof acordoStatusEnum.enumValues)[number];
  valorNegociado: string;
  votosPrometidos: number;
  apoiadoresPrometidos: number;
  eventosPrevistos: number;
  grauInfluencia: number;
  votosHistoricos: number;
  apoiadoresCadastrados: number;
  eventosRealizados: number;
};

const STATUS_BADGE: Record<AcordoRow["status"], string> = {
  em_negociacao: "bg-amber-100 text-amber-700",
  fechado: "bg-blue-100 text-blue-700",
  ativo: "bg-emerald-100 text-emerald-700",
  pausado: "bg-slate-200 text-slate-700",
  concluido: "bg-indigo-100 text-indigo-700",
  cancelado: "bg-red-100 text-red-700",
};

// Construída no client component porque ColumnDef.cell é função — ver liderancas-table.tsx.
export function AcordosTable({
  rows,
  podeEscrever,
  podeExcluir,
}: {
  rows: AcordoRow[];
  podeEscrever: boolean;
  podeExcluir: boolean;
}) {
  const columns: ColumnDef<AcordoRow, unknown>[] = [
    { header: "Liderança", accessorKey: "liderancaNome" },
    { header: "Município", accessorKey: "municipio" },
    {
      header: "Status",
      cell: ({ row }) => (
        <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${STATUS_BADGE[row.original.status]}`}>
          {ACORDO_STATUS_LABELS[row.original.status]}
        </span>
      ),
    },
    {
      header: "Valor negociado",
      cell: ({ row }) => formatCurrency(row.original.valorNegociado),
    },
    {
      header: "% Entrega",
      cell: ({ row }) => {
        const { percentualEntrega } = calcularIndicadoresAcordo({
          valorNegociado: Number(row.original.valorNegociado),
          apoiadoresCadastrados: row.original.apoiadoresCadastrados,
          apoiadoresPrometidos: row.original.apoiadoresPrometidos,
          votosPrometidos: row.original.votosPrometidos,
          eventosRealizados: row.original.eventosRealizados,
          eventosPrevistos: row.original.eventosPrevistos,
          grauInfluencia: row.original.grauInfluencia,
          votosHistoricos: row.original.votosHistoricos,
        });
        return `${percentualEntrega.toFixed(0)}%`;
      },
    },
    {
      header: "Índice de eficiência",
      cell: ({ row }) => {
        const { indiceEficienciaPolitica } = calcularIndicadoresAcordo({
          valorNegociado: Number(row.original.valorNegociado),
          apoiadoresCadastrados: row.original.apoiadoresCadastrados,
          apoiadoresPrometidos: row.original.apoiadoresPrometidos,
          votosPrometidos: row.original.votosPrometidos,
          eventosRealizados: row.original.eventosRealizados,
          eventosPrevistos: row.original.eventosPrevistos,
          grauInfluencia: row.original.grauInfluencia,
          votosHistoricos: row.original.votosHistoricos,
        });
        return <span className="font-semibold text-slate-900">{indiceEficienciaPolitica}/100</span>;
      },
    },
    ...(podeEscrever || podeExcluir
      ? [
          {
            header: "Ações",
            cell: ({ row }: { row: { original: AcordoRow } }) => (
              <div className="flex gap-2">
                {podeEscrever && (
                  <Link href={`/acordos/${row.original.id}/editar`}>
                    <Button type="button" variant="outline" size="sm">
                      Editar
                    </Button>
                  </Link>
                )}
                {podeExcluir && (
                  <form action={deleteAcordo.bind(null, row.original.id)}>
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

  return <DataTable columns={columns} data={rows} emptyMessage="Nenhum acordo político cadastrado." />;
}
