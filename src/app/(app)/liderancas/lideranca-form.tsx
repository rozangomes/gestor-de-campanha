"use client";

import { useState, useTransition } from "react";
import { unstable_rethrow } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { liderancaSchema, type LiderancaFormInput, type LiderancaFormOutput } from "./schema";
import { createLideranca, updateLideranca } from "./actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

const DEFAULT_VALUES: LiderancaFormInput = {
  nome: "",
  fotoUrl: "",
  municipio: "",
  bairro: "",
  telefone: "",
  partido: "",
  cargo: "",
  grauInfluencia: 3,
  votosHistoricos: 0,
  observacoes: "",
};

export function LiderancaForm({
  liderancaId,
  defaultValues,
}: {
  liderancaId?: string;
  defaultValues?: Partial<LiderancaFormInput>;
}) {
  const [pending, startTransition] = useTransition();
  const [serverError, setServerError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LiderancaFormInput, unknown, LiderancaFormOutput>({
    resolver: zodResolver(liderancaSchema),
    defaultValues: { ...DEFAULT_VALUES, ...defaultValues },
  });

  function onSubmit(values: LiderancaFormOutput) {
    setServerError(null);
    startTransition(async () => {
      try {
        if (liderancaId) {
          await updateLideranca(liderancaId, values);
        } else {
          await createLideranca(values);
        }
      } catch (error) {
        // redirect()/notFound() do Next.js sinalizam via throw + error.digest, não são erros
        // reais — unstable_rethrow relança esses casos para o framework processar a navegação.
        unstable_rethrow(error);
        setServerError(error instanceof Error ? error.message : "Erro inesperado ao salvar.");
      }
    });
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-5">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="flex flex-col gap-1.5 sm:col-span-2">
          <Label htmlFor="nome">Nome *</Label>
          <Input id="nome" {...register("nome")} />
          {errors.nome && <p className="text-xs text-red-600">{errors.nome.message}</p>}
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="municipio">Município *</Label>
          <Input id="municipio" {...register("municipio")} />
          {errors.municipio && <p className="text-xs text-red-600">{errors.municipio.message}</p>}
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="bairro">Bairro</Label>
          <Input id="bairro" {...register("bairro")} />
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="telefone">Telefone</Label>
          <Input id="telefone" {...register("telefone")} />
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="partido">Partido</Label>
          <Input id="partido" {...register("partido")} />
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="cargo">Cargo ou função política</Label>
          <Input id="cargo" {...register("cargo")} />
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="fotoUrl">URL da foto</Label>
          <Input id="fotoUrl" placeholder="https://..." {...register("fotoUrl")} />
          {errors.fotoUrl && <p className="text-xs text-red-600">{errors.fotoUrl.message}</p>}
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="grauInfluencia">Grau de influência (1 a 5) *</Label>
          <Input id="grauInfluencia" type="number" min={1} max={5} {...register("grauInfluencia")} />
          {errors.grauInfluencia && (
            <p className="text-xs text-red-600">{errors.grauInfluencia.message}</p>
          )}
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="votosHistoricos">Votos históricos</Label>
          <Input id="votosHistoricos" type="number" min={0} {...register("votosHistoricos")} />
        </div>

        <div className="flex flex-col gap-1.5 sm:col-span-2">
          <Label htmlFor="observacoes">Observações</Label>
          <Textarea id="observacoes" {...register("observacoes")} />
        </div>
      </div>

      {serverError && <p className="text-sm text-red-600">{serverError}</p>}

      <div className="flex gap-2">
        <Button type="submit" disabled={pending}>
          {pending ? "Salvando..." : "Salvar"}
        </Button>
      </div>
    </form>
  );
}
