"use client";

import { useState, useTransition } from "react";
import { unstable_rethrow } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { eventoSchema, type EventoFormInput, type EventoFormOutput } from "./schema";
import { createEvento, updateEvento } from "./actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select } from "@/components/ui/select";

const DEFAULT_VALUES: EventoFormInput = {
  nome: "",
  municipio: "",
  bairro: "",
  data: "",
  responsavel: "",
  estruturaId: "",
  custoPrevisto: 0,
  custoRealizado: 0,
  publicoEstimado: 0,
  publicoPresente: 0,
  apoiadoresCadastradosEvento: 0,
  observacoes: "",
  liderancasIds: [],
};

export function EventoForm({
  eventoId,
  defaultValues,
  estruturasOptions,
  liderancasOptions,
}: {
  eventoId?: string;
  defaultValues?: Partial<EventoFormInput>;
  estruturasOptions: { id: string; nomeDescricao: string }[];
  liderancasOptions: { id: string; nome: string }[];
}) {
  const [pending, startTransition] = useTransition();
  const [serverError, setServerError] = useState<string | null>(null);
  const mergedDefaults = { ...DEFAULT_VALUES, ...defaultValues };
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<EventoFormInput, unknown, EventoFormOutput>({
    resolver: zodResolver(eventoSchema),
    defaultValues: mergedDefaults,
  });

  function onSubmit(values: EventoFormOutput) {
    setServerError(null);
    startTransition(async () => {
      try {
        if (eventoId) {
          await updateEvento(eventoId, values);
        } else {
          await createEvento(values);
        }
      } catch (error) {
        unstable_rethrow(error);
        setServerError(error instanceof Error ? error.message : "Erro inesperado ao salvar.");
      }
    });
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-5">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="flex flex-col gap-1.5 sm:col-span-2">
          <Label htmlFor="nome">Nome do evento *</Label>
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
          <Label htmlFor="data">Data e hora *</Label>
          <Input id="data" type="datetime-local" {...register("data")} />
          {errors.data && <p className="text-xs text-red-600">{errors.data.message}</p>}
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="responsavel">Responsável</Label>
          <Input id="responsavel" {...register("responsavel")} />
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="estruturaId">Estrutura utilizada</Label>
          <Select id="estruturaId" {...register("estruturaId")}>
            <option value="">—</option>
            {estruturasOptions.map((e) => (
              <option key={e.id} value={e.id}>
                {e.nomeDescricao}
              </option>
            ))}
          </Select>
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="custoPrevisto">Custo previsto (R$)</Label>
          <Input id="custoPrevisto" type="number" step="0.01" min={0} {...register("custoPrevisto")} />
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="custoRealizado">Custo realizado (R$)</Label>
          <Input id="custoRealizado" type="number" step="0.01" min={0} {...register("custoRealizado")} />
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="publicoEstimado">Público estimado</Label>
          <Input id="publicoEstimado" type="number" min={0} {...register("publicoEstimado")} />
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="publicoPresente">Público presente</Label>
          <Input id="publicoPresente" type="number" min={0} {...register("publicoPresente")} />
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="apoiadoresCadastradosEvento">Apoiadores cadastrados no evento</Label>
          <Input
            id="apoiadoresCadastradosEvento"
            type="number"
            min={0}
            {...register("apoiadoresCadastradosEvento")}
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="liderancasIds">Lideranças presentes</Label>
          <Select
            id="liderancasIds"
            multiple
            size={5}
            defaultValue={mergedDefaults.liderancasIds}
            {...register("liderancasIds")}
          >
            {liderancasOptions.map((l) => (
              <option key={l.id} value={l.id}>
                {l.nome}
              </option>
            ))}
          </Select>
          <p className="text-xs text-slate-400">Segure Ctrl (ou Cmd) para selecionar mais de uma.</p>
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
