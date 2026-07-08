"use client";

import { useState, useTransition } from "react";
import { unstable_rethrow } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { contaReceberOrigemEnum, contaReceberStatusEnum } from "@/db/schema";
import {
  CONTA_RECEBER_STATUS_LABELS,
  ORIGEM_LABELS,
  contaReceberSchema,
  type ContaReceberFormInput,
  type ContaReceberFormOutput,
} from "./schema";
import { createContaReceber, updateContaReceber } from "./actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";

const DEFAULT_VALUES: ContaReceberFormInput = {
  descricao: "",
  origem: "outro",
  valor: 0,
  previsaoRecebimento: "",
  status: "previsto",
  comprovanteUrl: "",
};

export function ContaReceberForm({
  contaReceberId,
  defaultValues,
}: {
  contaReceberId?: string;
  defaultValues?: Partial<ContaReceberFormInput>;
}) {
  const [pending, startTransition] = useTransition();
  const [serverError, setServerError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ContaReceberFormInput, unknown, ContaReceberFormOutput>({
    resolver: zodResolver(contaReceberSchema),
    defaultValues: { ...DEFAULT_VALUES, ...defaultValues },
  });

  function onSubmit(values: ContaReceberFormOutput) {
    setServerError(null);
    startTransition(async () => {
      try {
        if (contaReceberId) {
          await updateContaReceber(contaReceberId, values);
        } else {
          await createContaReceber(values);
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
          <Label htmlFor="descricao">Descrição *</Label>
          <Input id="descricao" {...register("descricao")} />
          {errors.descricao && <p className="text-xs text-red-600">{errors.descricao.message}</p>}
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="origem">Origem *</Label>
          <Select id="origem" {...register("origem")}>
            {contaReceberOrigemEnum.enumValues.map((o) => (
              <option key={o} value={o}>
                {ORIGEM_LABELS[o]}
              </option>
            ))}
          </Select>
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="valor">Valor (R$) *</Label>
          <Input id="valor" type="number" step="0.01" min={0.01} {...register("valor")} />
          {errors.valor && <p className="text-xs text-red-600">{errors.valor.message}</p>}
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="previsaoRecebimento">Previsão de recebimento *</Label>
          <Input id="previsaoRecebimento" type="date" {...register("previsaoRecebimento")} />
          {errors.previsaoRecebimento && (
            <p className="text-xs text-red-600">{errors.previsaoRecebimento.message}</p>
          )}
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="status">Status *</Label>
          <Select id="status" {...register("status")}>
            {contaReceberStatusEnum.enumValues.map((s) => (
              <option key={s} value={s}>
                {CONTA_RECEBER_STATUS_LABELS[s]}
              </option>
            ))}
          </Select>
        </div>

        <div className="flex flex-col gap-1.5 sm:col-span-2">
          <Label htmlFor="comprovanteUrl">URL do comprovante</Label>
          <Input id="comprovanteUrl" placeholder="https://..." {...register("comprovanteUrl")} />
          {errors.comprovanteUrl && <p className="text-xs text-red-600">{errors.comprovanteUrl.message}</p>}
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
