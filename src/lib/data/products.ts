import type { Schema } from "../../../amplify/data/resource";
import type { PreparedPhoto } from "@/lib/meals/image";
import type { ProductInfo } from "@/lib/meals/products";
import { AnalysisRateLimitedError } from "./meals";
import { getDataClient, listAll } from "./profile";

export type Product = Schema["Product"]["type"];

/** What readNutritionLabel returns; null when the photo is not a readable label. */
export type LabelReading = ProductInfo;

/** Read a packaged product's nutrition label (one serving) from a photo. */
export async function readNutritionLabel(photo: PreparedPhoto): Promise<LabelReading | null> {
  const { data, errors } = await getDataClient().queries.readNutritionLabel({
    imageBase64: photo.base64,
    mimeType: photo.mimeType,
  });
  if (errors?.some((e) => e.message.includes("AI_RATE_LIMITED"))) throw new AnalysisRateLimitedError();
  if (errors?.length || !data) throw new Error(errors?.[0]?.message ?? "Label reading failed");
  if (!data.isLabel) return null;
  return {
    name: data.name,
    servingGrams: data.servingGrams,
    unitName: data.unitName ?? null,
    unitsPerServing: data.unitsPerServing ?? null,
    calories: data.calories,
    protein: data.protein,
    carbs: data.carbs,
    fat: data.fat,
  };
}

let cache: Promise<Product[]> | null = null;

/** The user's saved products, most recently used first (cached per session). */
export function listProducts(): Promise<Product[]> {
  if (!cache) {
    const models = getDataClient().models;
    cache = listAll((nextToken) => models.Product.list({ nextToken }))
      .then((items) =>
        [...items].sort((a, b) =>
          (b.lastUsedAt ?? b.updatedAt ?? "").localeCompare(a.lastUsedAt ?? a.updatedAt ?? ""),
        ),
      )
      .catch((error) => {
        cache = null;
        throw error;
      });
  }
  return cache;
}

const sameName = (a: string, b: string) =>
  a.trim().toLocaleLowerCase("es") === b.trim().toLocaleLowerCase("es");

/**
 * Remember a product after it is logged. A product with the same name is
 * updated (new label values, last used now) instead of duplicated.
 */
export async function saveProduct(info: ProductInfo, existingId?: string): Promise<void> {
  const products = await listProducts().catch(() => [] as Product[]);
  const id = existingId ?? products.find((p) => sameName(p.name, info.name))?.id;
  const fields = {
    name: info.name.trim(),
    servingGrams: info.servingGrams,
    unitName: info.unitName || null,
    unitsPerServing: info.unitName ? (info.unitsPerServing ?? null) : null,
    calories: info.calories,
    protein: info.protein,
    carbs: info.carbs,
    fat: info.fat,
    lastUsedAt: new Date().toISOString(),
  };
  const models = getDataClient().models;
  const { errors } = id
    ? await models.Product.update({ id, ...fields })
    : await models.Product.create(fields);
  if (errors?.length) throw new Error(errors[0].message);
  cache = null;
}

export async function deleteProduct(id: string): Promise<void> {
  const { errors } = await getDataClient().models.Product.delete({ id });
  if (errors?.length) throw new Error(errors[0].message);
  cache = null;
}
