"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { unstable_rethrow } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { categoriaFinanceiraEnum, contaPagarStatusEnum, formaPagamentoEnum, vinculoTipoEnum } from "@/db/schema";
import {
  CATEGORIA_LABELS,
  CONTA_PAGAR_STATUS_LABELS,
  FORMA_PAGAMENTO_LABELS,
  VINCULO_TIPO_LABELS,
  contaPagarSchema,
  type ContaPagarFormInput,
  type ContaPagarFormOutput,
} from "./schema";
import { createContaPagar, updateContaPagar } from "./actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";

const DEFAULT_VALUES: ContaPagarFormInput = {
  descricao: "",
  fornecedor: "",
  categoria: "outros",
  centroCusto: "",
  municipio: "",
  valor: 0,
  vencimento: "",
  status: "aberto",
  formaPagamento: "",
  comprovanteUrl: "",
  vinculoTipo: "",
  vinculoId: "",
};

type VinculoOption = { id: string; label: string };

export function ContaPagarForm({
  contaPagarId,
  defaultValues,
  vinculoOptions,
}: {
  contaPagarId?: string;
  defaultValues?: Partial<ContaPagarFormInput>;
  vinculoOptions: Record<(typeof vinculoTipoEnum.enumValues)[number], VinculoOption[]>;
}) {
  const [pending, startTransition] = useTransition();
  const [serverError, setServerError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<ContaPagarFormInput, unknown, ContaPagarFormOutput>({
    resolver: zodResolver(contaPagarSchema),
    defaultValues: { ...DEFAULT_VALUES, ...defaultValues },
  });

  const vinculoTipo = watch("vinculoTipo");
  const opcoesVinculo = vinculoTipo ? vinculoOptions[vinculoTipo] : [];

  // Zera vinculoId quando o usuário troca o vinculoTipo — mas não no primeiro render, senão
  // apagaria o vinculoId já preenchido ao abrir o formulário de edição.
  const isFirstRender = useRef(true);
  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    setValue("vinculoId", "");
  }, [vinculoTipo, setValue]);

  function onSubmit(values: ContaPagarFormOutput) {
    setServerError(null);
    startTransition(async () => {
      try {
        if (contaPagarId) {
          await updateContaPagar(contaPagarId, values);
        } else {
          await createContaPagar(values);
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
          <Label htmlFor="fornecedor">Fornecedor</Label>
          <Input id="fornecedor" {...register("fornecedor")} />
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="categoria">Categoria *</Label>
          <Select id="categoria" {...register("categoria")}>
            {categoriaFinanceiraEnum.enumValues.map((c) => (
              <option key={c} value={c}>
                {CATEGORIA_LABELS[c]}
              </option>
            ))}
          </Select>
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="centroCusto">Centro de custo</Label>
          <Input id="centroCusto" {...register("centroCusto")} />
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="municipio">Município</Label>
          <Input id="municipio" {...register("municipio")} />
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="valor">Valor (R$) *</Label>
          <Input id="valor" type="number" step="0.01" min={0.01} {...register("valor")} />
          {errors.valor && <p className="text-xs text-red-600">{errors.valor.message}</p>}
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="vencimento">Vencimento *</Label>
          <Input id="vencimento" type="date" {...register("vencimento")} />
          {errors.vencimento && <p className="text-xs text-red-600">{errors.vencimento.message}</p>}
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="status">Status *</Label>
          <Select id="status" {...register("status")}>
            {contaPagarStatusEnum.enumValues.map((s) => (
              <option key={s} value={s}>
                {CONTA_PAGAR_STATUS_LABELS[s]}
              </option>
            ))}
          </Select>
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="formaPagamento">Forma de pagamento</Label>
          <Select id="formaPagamento" {...register("formaPagamento")}>
            <option value="">—</option>
            {formaPagamentoEnum.enumValues.map((f) => (
              <option key={f} value={f}>
                {FORMA_PAGAMENTO_LABELS[f]}
              </option>
            ))}
          </Select>
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="comprovanteUrl">URL do comprovante</Label>
          <Input id="comprovanteUrl" placeholder="https://..." {...register("comprovanteUrl")} />
          {errors.comprovanteUrl && <p className="text-xs text-red-600">{errors.comprovanteUrl.message}</p>}
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="vinculoTipo">Vínculo com</Label>
          <Select id="vinculoTipo" {...register("vinculoTipo")}>
            <option value="">Nenhum</option>
            {vinculoTipoEnum.enumValues.map((v) => (
              <option key={v} value={v}>
                {VINCULO_TIPO_LABELS[v]}
              </option>
            ))}
          </Select>
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="vinculoId">Registro vinculado</Label>
          <Select id="vinculoId" disabled={!vinculoTipo} {...register("vinculoId")}>
            <option value="">—</option>
            {opcoesVinculo.map((opt) => (
              <option key={opt.id} value={opt.id}>
                {opt.label}
              </option>
            ))}
          </Select>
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
