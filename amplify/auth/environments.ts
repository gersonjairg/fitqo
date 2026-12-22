/**
 * Per-environment auth settings. AWS_BRANCH is set by Amplify Hosting builds
 * (pipeline-deploy); it is undefined in the local sandbox.
 */
const ENVIRONMENTS: Record<string, { domainPrefix: string; appUrl: string }> = {
  main: { domainPrefix: "fitqo", appUrl: "https://main.d24d001swfy0fr.amplifyapp.com" },
  develop: { domainPrefix: "fitqo-dev", appUrl: "https://develop.d24d001swfy0fr.amplifyapp.com" },
};

const env = process.env.AWS_BRANCH ? ENVIRONMENTS[process.env.AWS_BRANCH] : undefined;

/**
 * Cognito hosted domain prefix: https://<prefix>.auth.us-east-1.amazoncognito.com.
 * Sandbox (no branch) and any other branch fall back to the sandbox prefix.
 * Prefixes are unique per region, so each environment needs its own.
 */
export const COGNITO_DOMAIN_PREFIX = env?.domainPrefix ?? "fitqo-sandbox";

/** Where the app runs (OAuth callback/logout URLs are built from these). */
export const APP_URLS = env ? [env.appUrl] : ["http://localhost:3000"];
