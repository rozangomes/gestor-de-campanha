"use client";

import { useState, useTransition } from "react";
import { unstable_rethrow } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { estruturaTipoEnum, statusContratacaoEnum, tipoValorEnum } from "@/db/schema";
import {
  STATUS_CONTRATACAO_LABELS,
  TIPO_LABELS,
  TIPO_VALOR_LABELS,
  estruturaSchema,
  type EstruturaFormInput,
  type EstruturaFormOutput,
} from "./schema";
import { createEstrutura, updateEstrutura } from "./actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select } from "@/components/ui/select";

const DEFAULT_VALUES: EstruturaFormInput = {
  tipo: "outro",
  nomeDescricao: "",
  municipio: "",
  bairro: "",
  responsavel: "",
  valor: 0,
  tipoValor: "total",
  dataInicio: "",
  dataFim: "",
  status: "ativo",
  observacoes: "",
};

export function EstruturaForm({
  estruturaId,
  defaultValues,
}: {
  estruturaId?: string;
  defaultValues?: Partial<EstruturaFormInput>;
}) {
  const [pending, startTransition] = useTransition();
  const [serverError, setServerError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<EstruturaFormInput, unknown, EstruturaFormOutput>({
    resolver: zodResolver(estruturaSchema),
    defaultValues: { ...DEFAULT_VALUES, ...defaultValues },
  });

  function onSubmit(values: EstruturaFormOutput) {
    setServerError(null);
    startTransition(async () => {
      try {
        if (estruturaId) {
          await updateEstrutura(estruturaId, values);
        } else {
          await createEstrutura(values);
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
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="tipo">Tipo *</Label>
          <Select id="tipo" {...register("tipo")}>
            {estruturaTipoEnum.enumValues.map((tipo) => (
              <option key={tipo} value={tipo}>
                {TIPO_LABELS[tipo]}
              </option>
            ))}
          </Select>
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="nomeDescricao">Nome ou descrição *</Label>
          <Input id="nomeDescricao" {...register("nomeDescricao")} />
          {errors.nomeDescricao && <p className="text-xs text-red-600">{errors.nomeDescricao.message}</p>}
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
          <Label htmlFor="responsavel">Responsável</Label>
          <Input id="responsavel" {...register("responsavel")} />
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="status">Status *</Label>
          <Select id="status" {...register("status")}>
            {statusContratacaoEnum.enumValues.map((status) => (
              <option key={status} value={status}>
                {STATUS_CONTRATACAO_LABELS[status]}
              </option>
            ))}
          </Select>
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="valor">Valor (R$) *</Label>
          <Input id="valor" type="number" step="0.01" min={0} {...register("valor")} />
          {errors.valor && <p className="text-xs text-red-600">{errors.valor.message}</p>}
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="tipoValor">Valor é *</Label>
          <Select id="tipoValor" {...register("tipoValor")}>
            {tipoValorEnum.enumValues.map((tv) => (
              <option key={tv} value={tv}>
                {TIPO_VALOR_LABELS[tv]}
              </option>
            ))}
          </Select>
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="dataInicio">Data de início</Label>
          <Input id="dataInicio" type="date" {...register("dataInicio")} />
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="dataFim">Data de término</Label>
          <Input id="dataFim" type="date" {...register("dataFim")} />
          {errors.dataFim && <p className="text-xs text-red-600">{errors.dataFim.message}</p>}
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
