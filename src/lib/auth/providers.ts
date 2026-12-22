export type SocialProvider = "Google" | "Facebook";

const API_NAMES: Record<string, SocialProvider> = {
  GOOGLE: "Google",
  FACEBOOK: "Facebook",
};

interface OutputsLike {
  auth?: { oauth?: { identity_providers?: string[] } };
}

/** Social providers enabled in amplify_outputs.json (in Google, Facebook order). */
export function getEnabledSocialProviders(outputs: object): SocialProvider[] {
  const listed = (outputs as OutputsLike).auth?.oauth?.identity_providers ?? [];
  return (Object.keys(API_NAMES) as string[])
    .filter((k) => listed.includes(k))
    .map((k) => API_NAMES[k]);
}
