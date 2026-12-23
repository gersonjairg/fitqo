import {
  AdminCreateUserCommand,
  AdminDeleteUserAttributesCommand,
  AdminDeleteUserCommand,
  AdminLinkProviderForUserCommand,
  AdminSetUserPasswordCommand,
  CognitoIdentityProviderClient,
  ListUsersCommand,
} from "@aws-sdk/client-cognito-identity-provider";
import type { PreSignUpTriggerHandler } from "aws-lambda";
import {
  FACEBOOK_NOT_LINKED_MARKER,
  LINKED_RETRY_MARKER,
  PENDING_FACEBOOK_LINK_ATTRIBUTE,
  decideLink,
  generatePassword,
  maskEmail,
  parseFederatedUserName,
} from "./helpers.js";

const client = new CognitoIdentityProviderClient({});

/**
 * Cognito creates a separate user for every federated identity, so signing in
 * with Google using an email that already has a native account would create a
 * duplicate user with a different `sub` (and therefore different data).
 *
 * For `PreSignUp_ExternalProvider` we link the federated identity to the
 * native user for the same email, but only when the user's ownership of that
 * email is proven (see decideLink): a Google-verified email, or a Facebook
 * link the signed-in user requested from their profile. Anything else is
 * rejected with a marker the app turns into a message.
 *
 * Cognito cannot continue the current sign-in after linking (the federated
 * user it was about to create is now an alias of the native user), so we throw
 * FITQO_LINKED_RETRY: Cognito aborts the duplicate creation and the app simply
 * restarts the same provider sign-in. On that second pass the identity is
 * already linked, so Cognito signs in as the native user and this trigger is
 * not invoked again.
 *
 * Native sign-ups (`PreSignUp_SignUp`) and any other source are untouched.
 */
export const handler: PreSignUpTriggerHandler = async (event) => {
  if (event.triggerSource !== "PreSignUp_ExternalProvider") return event;

  const identity = parseFederatedUserName(event.userName);
  const email = event.request.userAttributes.email?.trim().toLowerCase();
  // No email (Facebook can omit it) or an unknown provider: nothing to link
  // safely, and no social-only accounts either.
  if (!identity || !email) throw new Error(FACEBOOK_NOT_LINKED_MARKER);

  const userPoolId = event.userPoolId;
  const masked = maskEmail(email);

  const found = await client.send(
    new ListUsersCommand({
      UserPoolId: userPoolId,
      Filter: `email = "${email.replace(/["\\]/g, "")}"`,
      Limit: 10,
    }),
  );
  const decision = decideLink({
    providerName: identity.providerName,
    emailVerified: event.request.userAttributes.email_verified,
    users: found.Users,
    now: Date.now(),
  });

  if (decision.action === "reject") {
    console.log(`pre-sign-up: ${identity.providerName} sign-in for ${masked} rejected (${decision.marker})`);
    throw new Error(decision.marker);
  }

  let nativeUsername: string;
  if (decision.action === "create-and-link") {
    // Unconfirmed sign-ups for this email may have been started by someone else.
    for (const username of decision.deleteUsernames) {
      await client.send(new AdminDeleteUserCommand({ UserPoolId: userPoolId, Username: username }));
    }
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
  } else {
    nativeUsername = decision.nativeUsername;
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
  if (decision.action === "link" && decision.clearPendingLink) {
    // One link per request.
    await client.send(
      new AdminDeleteUserAttributesCommand({
        UserPoolId: userPoolId,
        Username: nativeUsername,
        UserAttributeNames: [PENDING_FACEBOOK_LINK_ATTRIBUTE],
      }),
    );
  }
  console.log(`pre-sign-up: linked ${identity.providerName} identity to native user for ${masked}`);

  throw new Error(LINKED_RETRY_MARKER);
};
