import { getAmplifyDataClientConfig } from "@aws-amplify/backend/function/runtime";
import { Amplify } from "aws-amplify";
import { generateClient } from "aws-amplify/data";
import type { Schema } from "../../data/resource.js";
import type { UsageStore } from "./usage.js";

type Client = ReturnType<typeof generateClient<Schema>>;
let client: Promise<Client> | null = null;

/** Amplify data client with the function's own IAM access (see data/resource.ts). */
function getClient(): Promise<Client> {
  if (!client) {
    client = getAmplifyDataClientConfig(process.env as never).then(({ resourceConfig, libraryOptions }) => {
      Amplify.configure(resourceConfig, libraryOptions);
      return generateClient<Schema>();
    });
  }
  return client;
}

/** UsageStore over the AiUsage model (one record per user and day). */
export const aiUsageStore: UsageStore = {
  async get(id) {
    const { data, errors } = await (await getClient()).models.AiUsage.get({ id });
    if (errors?.length) throw new Error(errors[0].message);
    return data ? data.count : null;
  },
  async set(id, count, isNew) {
    const models = (await getClient()).models;
    const { errors } = isNew
      ? await models.AiUsage.create({ id, count })
      : await models.AiUsage.update({ id, count });
    if (errors?.length) throw new Error(errors[0].message);
  },
};
