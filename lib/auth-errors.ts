const TEXT: Record<string, string> = {
  INVALID_EMAIL_OR_PASSWORD: "El correo o la contraseña no coinciden.",
  INVALID_EMAIL: "Revisa el correo: no parece válido.",
  USER_ALREADY_EXISTS_USE_ANOTHER_EMAIL: "Ese correo ya tiene cuenta. Ingresa con tu contraseña.",
  PASSWORD_TOO_SHORT: "La contraseña necesita 10 caracteres o más.",
  PASSWORD_TOO_LONG: "La contraseña es demasiado larga.",
  EMAIL_NOT_VERIFIED: "Falta confirmar tu correo. Te enviamos un enlace nuevo: revisa también la carpeta de spam.",
  INVALID_TOKEN: "El enlace venció o ya se usó. Pide uno nuevo.",
};
export function authError(e: { code?: string; status?: number; retryAfter?: number; message?: string }): string {
  if (e.code === "over_request_rate_limit") return `Demasiados intentos. Espera ${e.retryAfter ?? 60} segundos.`;
  if (e.status === 0) return "No hay conexión con el servidor. Revisa tu internet e inténtalo otra vez.";
  return TEXT[(e.code ?? "").toUpperCase()] ?? "No se pudo completar. Inténtalo otra vez en unos minutos.";
}
