import Link from "next/link";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { categoriaFinanceiraEnum } from "@/db/schema";
import { CATEGORIA_LABELS } from "../financeiro/contas-pagar/schema";

export function RelatoriosFilters({
  searchParams,
  liderancasOptions,
}: {
  searchParams: Record<string, string | undefined>;
  liderancasOptions: { id: string; nome: string }[];
}) {
  const hasFilters = Object.values(searchParams).some(Boolean);

  return (
    <form
      action="/relatorios"
      method="GET"
      className="flex flex-wrap items-end gap-3 rounded-lg border border-slate-200 bg-white p-4 print:hidden"
    >
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="dataInicio">Período de</Label>
        <Input id="dataInicio" type="date" name="dataInicio" defaultValue={searchParams.dataInicio ?? ""} />
      </div>
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="dataFim">até</Label>
        <Input id="dataFim" type="date" name="dataFim" defaultValue={searchParams.dataFim ?? ""} />
      </div>
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="municipio">Município</Label>
        <Input id="municipio" name="municipio" placeholder="Todos" defaultValue={searchParams.municipio ?? ""} />
      </div>
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="liderancaId">Liderança</Label>
        <Select id="liderancaId" name="liderancaId" defaultValue={searchParams.liderancaId ?? ""}>
          <option value="">Todas</option>
          {liderancasOptions.map((l) => (
            <option key={l.id} value={l.id}>
              {l.nome}
            </option>
          ))}
        </Select>
      </div>
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="categoria">Categoria</Label>
        <Select id="categoria" name="categoria" defaultValue={searchParams.categoria ?? ""}>
          <option value="">Todas</option>
          {categoriaFinanceiraEnum.enumValues.map((c) => (
            <option key={c} value={c}>
              {CATEGORIA_LABELS[c]}
            </option>
          ))}
        </Select>
      </div>
      <Button type="submit" variant="outline" size="sm">
        Filtrar
      </Button>
      {hasFilters && (
        <Link href="/relatorios" className="text-xs text-slate-500 underline">
          Limpar filtros
        </Link>
      )}
    </form>
  );
}
