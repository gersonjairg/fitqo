import { defineAuth, secret } from "@aws-amplify/backend";
import { APP_URLS } from "./environments.js";
import { preSignUp } from "./pre-sign-up/resource.js";

export const auth = defineAuth({
  loginWith: {
    // Passwordless: users sign in with a one-time code sent to their email.
    email: {
      otpLogin: true,
    },
    // Passkeys (Face ID / Touch ID / fingerprint). The relying party resolves
    // to localhost in the sandbox and to <branch>.<appId>.amplifyapp.com in
    // branch deployments; passkeys are bound to that domain.
    webAuthn: true,
    // Social sign-in through the Cognito hosted domain
    // (prefix set in backend.ts, see environments.ts). The OAuth apps must
    // list https://<domain>/oauth2/idpresponse as a redirect URI.
    externalProviders: {
      google: {
        clientId: secret("GOOGLE_CLIENT_ID"),
        clientSecret: secret("GOOGLE_CLIENT_SECRET"),
        scopes: ["openid", "email", "profile"],
        // Map email_verified too: without it Cognito marks the linked user's
        // email as unverified after every Google sign-in.
        // picture: imported once into the profile (copied to our storage).
        attributeMapping: { email: "email", emailVerified: "email_verified", fullname: "name", profilePicture: "picture" },
      },
      facebook: {
        clientId: secret("FACEBOOK_CLIENT_ID"),
        clientSecret: secret("FACEBOOK_CLIENT_SECRET"),
        scopes: ["public_profile", "email"],
        // Facebook's picture arrives as JSON ({"data":{"url":…}}); its URL expires,
        // so the app copies the image to storage (src/lib/profile/photo.ts).
        attributeMapping: { email: "email", fullname: "name", profilePicture: "picture" },
      },
      callbackUrls: APP_URLS.map((url) => `${url}/auth/callback`),
      logoutUrls: APP_URLS.map((url) => `${url}/login`),
    },
  },
  userAttributes: {
    // Set by a signed-in user right before linking Facebook from their profile
    // (epoch ms deadline); read and cleared by the pre sign-up trigger.
    "custom:link_facebook": { dataType: "String", mutable: true, maxLen: 20 },
  },
  // Links social sign-ins to the existing native user (one user per email).
  triggers: { preSignUp },
  access: (allow) => [
    allow.resource(preSignUp).to([
      "listUsers", // cognito-idp:ListUsers
      "createUser", // cognito-idp:AdminCreateUser
      "setUserPassword", // cognito-idp:AdminSetUserPassword
      "manageProviderForUser", // cognito-idp:AdminLinkProviderForUser
      "deleteUser", // cognito-idp:AdminDeleteUser (stale unconfirmed sign-ups)
      "deleteUserAttributes", // cognito-idp:AdminDeleteUserAttributes (pending link)
    ]),
  ],
  // No phone/SMS: it is not free.
});
