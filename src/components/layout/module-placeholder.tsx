export function ModulePlaceholder({ title, description }: { title: string; description: string }) {
  return (
    <div className="flex flex-col gap-2">
      <h1 className="text-xl font-semibold text-slate-900">{title}</h1>
      <p className="text-sm text-slate-500">{description}</p>
      <div className="mt-4 flex h-48 items-center justify-center rounded-xl border border-dashed border-slate-300 text-sm text-slate-400">
        Módulo em construção — chega na próxima fase
      </div>
    </div>
  );
}
