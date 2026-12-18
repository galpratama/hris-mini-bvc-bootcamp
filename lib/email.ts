const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const normalizeEmail = (value: unknown) => String(value ?? "").trim().toLowerCase();

export const isEmail = (value: string) => value.length <= 254 && EMAIL.test(value);

export const isUniqueEmailError = (error: unknown) =>
  String((error as { cause?: unknown })?.cause ?? error).includes("UNIQUE constraint failed: users.email");
