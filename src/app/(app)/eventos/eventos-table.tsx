"use client";

import Link from "next/link";
import { type ColumnDef } from "@tanstack/react-table";
import { calcularIndicadoresEvento } from "@/lib/indicadores";
import { formatCurrency, formatDate } from "@/lib/utils";
import { DataTable } from "@/components/data/data-table";
import { Button } from "@/components/ui/button";
import { deleteEvento } from "./actions";

export type EventoRow = {
  id: string;
  nome: string;
  municipio: string;
  data: Date;
  custoPrevisto: string;
  custoRealizado: string;
  publicoPresente: number;
  apoiadoresCadastradosEvento: number;
};

// Construída no client component porque ColumnDef.cell é função — ver liderancas-table.tsx.
export function EventosTable({
  rows,
  podeEscrever,
  podeExcluir,
}: {
  rows: EventoRow[];
  podeEscrever: boolean;
  podeExcluir: boolean;
}) {
  const columns: ColumnDef<EventoRow, unknown>[] = [
    { header: "Nome", accessorKey: "nome" },
    { header: "Município", accessorKey: "municipio" },
    { header: "Data", cell: ({ row }) => formatDate(row.original.data) },
    { header: "Custo previsto", cell: ({ row }) => formatCurrency(row.original.custoPrevisto) },
    { header: "Custo realizado", cell: ({ row }) => formatCurrency(row.original.custoRealizado) },
    {
      header: "Diferença",
      cell: ({ row }) => {
        const { diferencaOrcamento } = calcularIndicadoresEvento({
          custoPrevisto: Number(row.original.custoPrevisto),
          custoRealizado: Number(row.original.custoRealizado),
          publicoPresente: row.original.publicoPresente,
          apoiadoresCadastradosEvento: row.original.apoiadoresCadastradosEvento,
        });
        return (
          <span className={diferencaOrcamento > 0 ? "text-red-600" : "text-emerald-600"}>
            {diferencaOrcamento > 0 ? "+" : ""}
            {formatCurrency(diferencaOrcamento)}
          </span>
        );
      },
    },
    {
      header: "Custo/presença",
      cell: ({ row }) => {
        const { custoPorPresenca } = calcularIndicadoresEvento({
          custoPrevisto: Number(row.original.custoPrevisto),
          custoRealizado: Number(row.original.custoRealizado),
          publicoPresente: row.original.publicoPresente,
          apoiadoresCadastradosEvento: row.original.apoiadoresCadastradosEvento,
        });
        return custoPorPresenca === null ? "—" : formatCurrency(custoPorPresenca);
      },
    },
    ...(podeEscrever || podeExcluir
      ? [
          {
            header: "Ações",
            cell: ({ row }: { row: { original: EventoRow } }) => (
              <div className="flex gap-2">
                {podeEscrever && (
                  <Link href={`/eventos/${row.original.id}/editar`}>
                    <Button type="button" variant="outline" size="sm">
                      Editar
                    </Button>
                  </Link>
                )}
                {podeExcluir && (
                  <form action={deleteEvento.bind(null, row.original.id)}>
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

  return <DataTable columns={columns} data={rows} emptyMessage="Nenhum evento cadastrado." />;
}
