/**
 * Maps Cognito / Amplify auth errors to user-facing Spanish messages.
 */
const MESSAGES: Record<string, string> = {
  UserNotFoundException: "Correo o contraseña incorrectos.",
  NotAuthorizedException: "Correo o contraseña incorrectos.",
  UsernameExistsException: "Ya existe una cuenta con este correo.",
  InvalidPasswordException:
    "La contraseña debe tener al menos 8 caracteres, con mayúsculas, minúsculas, números y símbolos.",
  InvalidParameterException: "Revisa los datos ingresados.",
  CodeMismatchException: "El código no es válido.",
  ExpiredCodeException: "El código expiró. Solicita uno nuevo.",
  LimitExceededException: "Demasiados intentos. Intenta de nuevo más tarde.",
  TooManyRequestsException: "Demasiados intentos. Intenta de nuevo más tarde.",
  TooManyFailedAttemptsException:
    "Demasiados intentos fallidos. Intenta de nuevo más tarde.",
  UserNotConfirmedException: "Debes verificar tu correo antes de continuar.",
  UserAlreadyAuthenticatedException: "Ya has iniciado sesión.",
  NetworkError: "Sin conexión. Revisa tu internet e intenta de nuevo.",
};

const DEFAULT_MESSAGE = "Ocurrió un error. Intenta de nuevo.";

export function getAuthErrorMessage(error: unknown): string {
  if (error && typeof error === "object" && "name" in error) {
    const name = String((error as { name: unknown }).name);
    return MESSAGES[name] ?? DEFAULT_MESSAGE;
  }
  return DEFAULT_MESSAGE;
}
