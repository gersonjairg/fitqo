import { defineStorage } from "@aws-amplify/backend";

export const storage = defineStorage({
  name: "fitqo-storage",
  access: (allow) => ({
    "meal-photos/{entity_id}/*": [
      allow.entity("identity").to(["read", "write", "delete"]),
    ],
    "body-photos/{entity_id}/*": [
      allow.entity("identity").to(["read", "write", "delete"]),
    ],
    // Profile photo: copied from Google/Facebook or uploaded, resized on the client.
    "profile-photos/{entity_id}/*": [
      allow.entity("identity").to(["read", "write", "delete"]),
    ],
    "share-cards/{entity_id}/*": [
      allow.entity("identity").to(["read", "write", "delete"]),
    ],
  }),
});
