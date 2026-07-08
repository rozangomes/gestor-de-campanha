// Postgres error code 23503 = foreign_key_violation. Usado para dar uma mensagem amigável
// quando alguém tenta excluir um registro que ainda tem outros registros vinculados
// (ex.: liderança com acordos, acordo com apoiadores).
export function isForeignKeyViolation(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    (error as { code?: string }).code === "23503"
  );
}
