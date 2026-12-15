export const UNIQUE_VIOLATION = "23505";
export const FOREIGN_KEY_VIOLATION = "23503";
export const RESTRICT_VIOLATION = "23001";

type PostgresError = {
  code: string;
  constraint: string | undefined;
};

export function findPostgresError(error: unknown): PostgresError | undefined {
  let current: unknown = error;

  while (current instanceof Error) {
    if ("code" in current && typeof current.code === "string") {
      const constraint =
        "constraint" in current && typeof current.constraint === "string"
          ? current.constraint
          : undefined;

      return { code: current.code, constraint };
    }

    current = current.cause;
  }

  return undefined;
}

export function findUniqueViolation(error: unknown) {
  const postgresError = findPostgresError(error);

  if (postgresError?.code !== UNIQUE_VIOLATION) {
    return undefined;
  }

  return postgresError.constraint;
}
