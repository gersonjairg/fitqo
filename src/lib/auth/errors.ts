/**
 * Maps Cognito / Amplify auth errors to user-facing Spanish messages.
 */
const MESSAGES: Record<string, string> = {
  UserNotFoundException: "No pudimos iniciar sesión. Intenta de nuevo.",
  NotAuthorizedException: "El código no es válido o expiró.",
  UsernameExistsException: "Ya existe una cuenta con este correo.",
  InvalidParameterException: "Revisa el correo ingresado.",
  CodeMismatchException: "El código no es válido.",
  ExpiredCodeException: "El código expiró. Solicita uno nuevo.",
  LimitExceededException: "Demasiados intentos. Intenta de nuevo más tarde.",
  TooManyRequestsException: "Demasiados intentos. Intenta de nuevo más tarde.",
  TooManyFailedAttemptsException:
    "Demasiados intentos fallidos. Intenta de nuevo más tarde.",
  UserNotConfirmedException: "Debes verificar tu correo con el código que te enviamos.",
  UserAlreadyAuthenticatedException: "Ya has iniciado sesión.",
  // Amplify passkey errors (PasskeyErrorCode) and the browser's own WebAuthn error.
  PasskeyAuthenticationCanceled: "Se canceló Face ID.",
  PasskeyRegistrationCanceled: "Se canceló Face ID.",
  PasskeyOperationAborted: "Se canceló Face ID.",
  NotAllowedError: "Se canceló Face ID.",
  AbortError: "Se canceló Face ID.",
  PasskeyNotSupported: "Este dispositivo o navegador no admite Face ID o huella.",
  PasskeyAlreadyExists: "Ya activaste Face ID o huella en este dispositivo.",
  InvalidStateError: "Ya activaste Face ID o huella en este dispositivo.",
  PasskeyRegistrationFailed: "No pudimos activar Face ID. Intenta de nuevo.",
  PasskeyRetrievalFailed: "No pudimos usar Face ID. Usa el código por correo.",
  RelyingPartyMismatch: "Face ID no está disponible en esta dirección web.",
  WebAuthnRelyingPartyMismatchException: "Face ID no está disponible en esta dirección web.",
  WebAuthnOriginNotAllowedException: "Face ID no está disponible en esta dirección web.",
  WebAuthnNotEnabledException: "Face ID aún no está disponible. Usa el código por correo.",
  WebAuthnCredentialNotSupportedException: "Este dispositivo no admite Face ID o huella.",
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
