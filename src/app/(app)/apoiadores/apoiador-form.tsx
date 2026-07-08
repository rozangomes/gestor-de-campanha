"use client";

import { useState, useTransition } from "react";
import { unstable_rethrow } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { apoiadorOrigemEnum, apoiadorStatusEnum } from "@/db/schema";
import {
  ORIGEM_LABELS,
  STATUS_LABELS,
  apoiadorSchema,
  type ApoiadorFormInput,
  type ApoiadorFormOutput,
} from "./schema";
import { createApoiador, updateApoiador } from "./actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select } from "@/components/ui/select";

function today() {
  return new Date().toISOString().slice(0, 10);
}

const DEFAULT_VALUES: ApoiadorFormInput = {
  nome: "",
  telefone: "",
  municipio: "",
  bairro: "",
  liderancaId: "",
  acordoId: "",
  origem: "outro",
  status: "indeciso",
  dataCadastro: today(),
  observacoes: "",
};

export function ApoiadorForm({
  apoiadorId,
  defaultValues,
  liderancasOptions,
  acordosOptions,
}: {
  apoiadorId?: string;
  defaultValues?: Partial<ApoiadorFormInput>;
  liderancasOptions: { id: string; nome: string }[];
  acordosOptions: { id: string; liderancaNome: string; municipio: string }[];
}) {
  const [pending, startTransition] = useTransition();
  const [serverError, setServerError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ApoiadorFormInput, unknown, ApoiadorFormOutput>({
    resolver: zodResolver(apoiadorSchema),
    defaultValues: { ...DEFAULT_VALUES, ...defaultValues },
  });

  function onSubmit(values: ApoiadorFormOutput) {
    setServerError(null);
    startTransition(async () => {
      try {
        if (apoiadorId) {
          await updateApoiador(apoiadorId, values);
        } else {
          await createApoiador(values);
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
          <Label htmlFor="nome">Nome *</Label>
          <Input id="nome" {...register("nome")} />
          {errors.nome && <p className="text-xs text-red-600">{errors.nome.message}</p>}
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="telefone">Telefone</Label>
          <Input id="telefone" {...register("telefone")} />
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
          <Label htmlFor="dataCadastro">Data de cadastro *</Label>
          <Input id="dataCadastro" type="date" {...register("dataCadastro")} />
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="liderancaId">Liderança responsável</Label>
          <Select id="liderancaId" {...register("liderancaId")}>
            <option value="">—</option>
            {liderancasOptions.map((l) => (
              <option key={l.id} value={l.id}>
                {l.nome}
              </option>
            ))}
          </Select>
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="acordoId">Acordo político vinculado</Label>
          <Select id="acordoId" {...register("acordoId")}>
            <option value="">—</option>
            {acordosOptions.map((a) => (
              <option key={a.id} value={a.id}>
                {a.liderancaNome} — {a.municipio}
              </option>
            ))}
          </Select>
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="origem">Origem *</Label>
          <Select id="origem" {...register("origem")}>
            {apoiadorOrigemEnum.enumValues.map((origem) => (
              <option key={origem} value={origem}>
                {ORIGEM_LABELS[origem]}
              </option>
            ))}
          </Select>
        </div>

        <div className="flex flex-col gap-1.5">
          <Label htmlFor="status">Status *</Label>
          <Select id="status" {...register("status")}>
            {apoiadorStatusEnum.enumValues.map((status) => (
              <option key={status} value={status}>
                {STATUS_LABELS[status]}
              </option>
            ))}
          </Select>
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
