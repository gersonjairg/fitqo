import { ConditionalCheckFailedException, DynamoDBClient, UpdateItemCommand } from "@aws-sdk/client-dynamodb";
import type { UsageStore } from "./usage.js";

const db = new DynamoDBClient({});

function tableName(): string {
  const name = process.env.AI_USAGE_TABLE;
  if (!name) throw new Error("AI_USAGE_TABLE is not configured");
  return name;
}

/**
 * UsageStore over the AiUsage table (one item per user and day), written
 * directly with conditional updates so the daily cap holds under parallel
 * requests. The function has read/write access to this table only (see
 * backend.ts); it has no access to the rest of the data API.
 */
export const aiUsageStore: UsageStore = {
  async incrementBelow(id, limit) {
    const now = new Date().toISOString();
    try {
      await db.send(
        new UpdateItemCommand({
          TableName: tableName(),
          Key: { id: { S: id } },
          UpdateExpression:
            "ADD #count :one SET #typename = :typename, #updatedAt = :now, #createdAt = if_not_exists(#createdAt, :now)",
          ConditionExpression: "attribute_not_exists(#count) OR #count < :limit",
          ExpressionAttributeNames: {
            "#count": "count",
            "#typename": "__typename",
            "#createdAt": "createdAt",
            "#updatedAt": "updatedAt",
          },
          ExpressionAttributeValues: {
            ":one": { N: "1" },
            ":limit": { N: String(limit) },
            ":typename": { S: "AiUsage" },
            ":now": { S: now },
          },
        }),
      );
      return true;
    } catch (error) {
      if (error instanceof ConditionalCheckFailedException) return false;
      throw error;
    }
  },
  async decrement(id) {
    try {
      await db.send(
        new UpdateItemCommand({
          TableName: tableName(),
          Key: { id: { S: id } },
          UpdateExpression: "ADD #count :minus SET #updatedAt = :now",
          ConditionExpression: "#count > :zero",
          ExpressionAttributeNames: { "#count": "count", "#updatedAt": "updatedAt" },
          ExpressionAttributeValues: {
            ":minus": { N: "-1" },
            ":zero": { N: "0" },
            ":now": { S: new Date().toISOString() },
          },
        }),
      );
    } catch (error) {
      if (!(error instanceof ConditionalCheckFailedException)) throw error;
    }
  },
};
