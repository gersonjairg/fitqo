import {
  AdminCreateUserCommand,
  AdminLinkProviderForUserCommand,
  AdminSetUserPasswordCommand,
  CognitoIdentityProviderClient,
  ListUsersCommand,
} from "@aws-sdk/client-cognito-identity-provider";
import type { PreSignUpTriggerHandler } from "aws-lambda";
import {
  LINKED_RETRY_MARKER,
  generatePassword,
  maskEmail,
  parseFederatedUserName,
  pickNativeUser,
} from "./helpers.js";

const client = new CognitoIdentityProviderClient({});

/**
 * Cognito creates a separate user for every federated identity, so signing in
 * with Google using an email that already has a native account would create a
 * duplicate user with a different `sub` (and therefore different data).
 *
 * For `PreSignUp_ExternalProvider` we find (or create) the native user for the
 * same email and link the federated identity to it. Cognito cannot continue the
 * current sign-in after linking (the federated user it was about to create is
 * now an alias of the native user), so we throw FITQO_LINKED_RETRY: Cognito
 * aborts the duplicate creation and the app simply restarts the same provider
 * sign-in. On that second pass the identity is already linked, so Cognito
 * signs in as the native user and this trigger is not invoked again.
 *
 * Native sign-ups (`PreSignUp_SignUp`) and any other source are untouched.
 */
export const handler: PreSignUpTriggerHandler = async (event) => {
  if (event.triggerSource !== "PreSignUp_ExternalProvider") return event;

  const identity = parseFederatedUserName(event.userName);
  const email = event.request.userAttributes.email?.trim().toLowerCase();
  // Facebook can omit the email: let Cognito create the federated user as usual.
  if (!identity || !email) return event;

  const userPoolId = event.userPoolId;
  const masked = maskEmail(email);

  const found = await client.send(
    new ListUsersCommand({
      UserPoolId: userPoolId,
      Filter: `email = "${email.replace(/["\\]/g, "")}"`,
      Limit: 10,
    }),
  );
  let nativeUsername = pickNativeUser(found.Users)?.Username;

  if (!nativeUsername) {
    const name = event.request.userAttributes.name;
    const created = await client.send(
      new AdminCreateUserCommand({
        UserPoolId: userPoolId,
        Username: email,
        MessageAction: "SUPPRESS",
        UserAttributes: [
          { Name: "email", Value: email },
          { Name: "email_verified", Value: "true" },
          ...(name ? [{ Name: "name", Value: name }] : []),
        ],
      }),
    );
    // With email as the sign-in attribute Cognito returns the generated sub as username.
    nativeUsername = created.User?.Username ?? email;
    await client.send(
      new AdminSetUserPasswordCommand({
        UserPoolId: userPoolId,
        Username: nativeUsername,
        Password: generatePassword(),
        Permanent: true,
      }),
    );
    console.log(`pre-sign-up: created native user for ${masked}`);
  }

  await client.send(
    new AdminLinkProviderForUserCommand({
      UserPoolId: userPoolId,
      DestinationUser: {
        ProviderName: "Cognito",
        ProviderAttributeValue: nativeUsername,
      },
      SourceUser: {
        ProviderName: identity.providerName,
        ProviderAttributeName: "Cognito_Subject",
        ProviderAttributeValue: identity.providerUserId,
      },
    }),
  );
  console.log(`pre-sign-up: linked ${identity.providerName} identity to native user for ${masked}`);

  throw new Error(LINKED_RETRY_MARKER);
};
