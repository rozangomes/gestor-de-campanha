import Link from "next/link";
import { Button } from "@/components/ui/button";

export const PAGE_SIZE = 20;

export function buildHref(
  basePath: string,
  searchParams: Record<string, string | undefined>,
  overrides: Record<string, string | number | undefined>,
) {
  const params = new URLSearchParams();
  Object.entries({ ...searchParams, ...overrides }).forEach(([key, value]) => {
    if (value !== undefined && value !== "") params.set(key, String(value));
  });
  const query = params.toString();
  return query ? `${basePath}?${query}` : basePath;
}

export function Pagination({
  page,
  totalCount,
  basePath,
  searchParams,
}: {
  page: number;
  totalCount: number;
  basePath: string;
  searchParams: Record<string, string | undefined>;
}) {
  const pageCount = Math.max(1, Math.ceil(totalCount / PAGE_SIZE));
  if (pageCount <= 1) return null;

  return (
    <div className="flex items-center justify-between border-t border-slate-200 px-4 py-3 text-sm text-slate-500">
      <span>
        Página {page} de {pageCount} · {totalCount} registro(s)
      </span>
      <div className="flex gap-2">
        {page > 1 ? (
          <Link href={buildHref(basePath, searchParams, { page: page - 1 })}>
            <Button type="button" variant="outline" size="sm">
              Anterior
            </Button>
          </Link>
        ) : (
          <Button type="button" variant="outline" size="sm" disabled>
            Anterior
          </Button>
        )}
        {page < pageCount ? (
          <Link href={buildHref(basePath, searchParams, { page: page + 1 })}>
            <Button type="button" variant="outline" size="sm">
              Próxima
            </Button>
          </Link>
        ) : (
          <Button type="button" variant="outline" size="sm" disabled>
            Próxima
          </Button>
        )}
      </div>
    </div>
  );
}
