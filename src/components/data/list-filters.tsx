import Link from "next/link";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

// Busca e filtros via GET nativo: sem JS, o navegador já monta a query string e o server
// component da listagem lê tudo em `searchParams`. Filtros específicos de cada módulo (selects
// de status, município etc.) são passados como children com `defaultValue` já setado pelo
// caller a partir dos searchParams atuais.
export function ListFilters({
  basePath,
  searchParams,
  searchPlaceholder = "Buscar...",
  children,
}: {
  basePath: string;
  searchParams: Record<string, string | undefined>;
  searchPlaceholder?: string;
  children?: React.ReactNode;
}) {
  const hasFilters = Object.values(searchParams).some(Boolean);

  return (
    <form action={basePath} method="GET" className="flex flex-wrap items-end gap-2">
      <Input
        type="text"
        name="q"
        placeholder={searchPlaceholder}
        defaultValue={searchParams.q ?? ""}
        className="w-full sm:w-64"
      />
      {children}
      <Button type="submit" variant="outline" size="sm">
        Filtrar
      </Button>
      {hasFilters && (
        <Link href={basePath} className="text-xs text-slate-500 underline">
          Limpar filtros
        </Link>
      )}
    </form>
  );
}
