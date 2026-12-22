import { defineFunction } from "@aws-amplify/backend";

/**
 * Cognito Pre sign-up trigger: links social sign-ins to the existing native
 * (email) user so there is one Cognito user per email.
 */
export const preSignUp = defineFunction({
  name: "pre-sign-up",
  entry: "./handler.ts",
  // This account caps Lambda memory at 512 MB (see backend.ts).
  memoryMB: 256,
  timeoutSeconds: 10,
  // Part of the auth stack: avoids a circular dependency with the user pool.
  resourceGroupName: "auth",
});
