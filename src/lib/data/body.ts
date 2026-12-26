import "@/lib/amplify-config";
import { remove, uploadData } from "aws-amplify/storage";
import type { Schema } from "../../../amplify/data/resource";
import { getDataClient, getOwnerId, listAll } from "@/lib/data/profile";
import { forgetSignedUrl } from "@/lib/data/storage-url";
import { type MeasurementKey, PHOTO_ANGLES, type PhotoAngle, sortByDate } from "@/lib/body/stats";
import { resizeImage } from "@/lib/utils/resize-image";

export type BodyRecord = Schema["BodyRecord"]["type"];

/** Progress photos: big enough to compare details, small enough to load fast. */
const PHOTO_MAX_SIDE = 1080;

// Bumped on every save/delete so open screens reload (same pattern as workouts).
let version = 0;
const listeners = new Set<() => void>();

export function subscribeBody(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function getBodyVersion(): number {
  return version;
}

function changed() {
  version += 1;
  cache = null;
  listeners.forEach((l) => l());
}

let cache: Promise<BodyRecord[]> | null = null;

/** All of the user's records, oldest first (a few per month: one query). */
export function listBodyRecords(): Promise<BodyRecord[]> {
  if (!cache) {
    cache = (async () => {
      const owner = await getOwnerId();
      const models = getDataClient().models;
      const records = await listAll((nextToken) =>
        models.BodyRecord.listBodyRecordsByOwnerAndDate({ owner }, { nextToken }),
      );
      return sortByDate(records);
    })().catch((error) => {
      cache = null;
      throw error;
    });
  }
  return cache;
}

export async function getBodyRecord(id: string): Promise<BodyRecord | null> {
  const res = await getDataClient().models.BodyRecord.get({ id });
  if (res.errors?.length) throw new Error(res.errors[0].message);
  return res.data ?? null;
}

export interface BodyInput {
  date: string;
  weight: number;
  measurements: Partial<Record<MeasurementKey, number | null>>;
  notes: string;
}

/** Per angle: a new photo to upload, null to remove it, or absent to keep it. */
export type PhotoChanges = Partial<Record<PhotoAngle, Blob | null>>;

async function uploadPhoto(date: string, angle: PhotoAngle, source: Blob): Promise<string> {
  const photo = await resizeImage(source, { maxSide: PHOTO_MAX_SIDE, quality: 0.82 });
  const { path } = await uploadData({
    path: ({ identityId }) => `body-photos/${identityId}/${date}-${angle}-${Date.now()}.jpg`,
    data: photo,
    options: { contentType: "image/jpeg" },
  }).result;
  return path;
}

function removeQuietly(path: string | null | undefined) {
  forgetSignedUrl(path);
  if (path) remove({ path }).catch(() => {});
}

/**
 * Create or update the record. One record per day: saving a date that already
 * has one updates it. Replaced or removed photos are deleted from storage.
 */
export async function saveBodyRecord(
  input: BodyInput,
  photos: PhotoChanges,
  existing?: BodyRecord | null,
): Promise<BodyRecord> {
  const models = getDataClient().models;
  let current = existing ?? null;
  if (!current || current.date !== input.date) {
    const owner = await getOwnerId();
    const sameDay = await models.BodyRecord.listBodyRecordsByOwnerAndDate({ owner, date: { eq: input.date } });
    if (sameDay.errors?.length) throw new Error(sameDay.errors[0].message);
    const other = sameDay.data.find((r) => r.id !== current?.id);
    if (other && current) {
      // Moving an entry onto a day that already has one: keep a single record.
      throw new Error("DATE_TAKEN");
    }
    current = current ?? other ?? null;
  }

  const photoFields: Partial<Record<PhotoAngle, string | null>> = {};
  const toDelete: (string | null | undefined)[] = [];
  for (const { key } of PHOTO_ANGLES) {
    if (!(key in photos)) continue;
    const next = photos[key];
    photoFields[key] = next ? await uploadPhoto(input.date, key, next) : null;
    toDelete.push(current?.[key]);
  }

  const fields = {
    date: input.date,
    weight: input.weight,
    ...input.measurements,
    notes: input.notes.trim() || null,
    ...photoFields,
  };
  const res = current
    ? await models.BodyRecord.update({ id: current.id, ...fields })
    : await models.BodyRecord.create(fields);
  if (res.errors?.length) throw new Error(res.errors[0].message);
  if (!res.data) throw new Error("No se pudo guardar el registro");
  toDelete.forEach(removeQuietly);
  changed();
  return res.data;
}

export async function deleteBodyRecord(record: BodyRecord): Promise<void> {
  const res = await getDataClient().models.BodyRecord.delete({ id: record.id });
  if (res.errors?.length) throw new Error(res.errors[0].message);
  PHOTO_ANGLES.forEach(({ key }) => removeQuietly(record[key]));
  changed();
}
