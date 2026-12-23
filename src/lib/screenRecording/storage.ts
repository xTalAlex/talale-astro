import type { SupabaseClient } from "@supabase/supabase-js";
import { getSecret } from "astro:env/server";

import { getSupabaseConfig } from "@src/lib/supabase";

/** Metadata of an object stored in the screen recording bucket. */
export interface UploadedScreenRecordingInfo {
  sizeBytes: number;
  mimeType: string;
}

interface ScreenRecordingStorageContext {
  client: SupabaseClient;
  bucket: string;
}

function getScreenRecordingStorage(): ScreenRecordingStorageContext | null {
  const config = getSupabaseConfig();
  const bucket = getSecret("SUPABASE_BUCKET")?.trim() ?? "";
  const context =
    config !== null && bucket.length > 0
      ? { client: config.client, bucket }
      : null;

  return context;
}

/** Returns the storage context or throws when Supabase env is missing. */
function getScreenRecordingStorageOrThrow(): ScreenRecordingStorageContext {
  const storage = getScreenRecordingStorage();

  if (storage === null) {
    throw new Error("Screen recording storage is not configured");
  }

  return storage;
}

/** Checks whether Supabase storage environment variables are configured. */
export function isScreenRecordingStorageConfigured(): boolean {
  return getScreenRecordingStorage() !== null;
}

/** Creates a short-lived signed URL for uploading a screen recording object. */
export async function createSignedScreenRecordingUploadUrl(
  path: string,
): Promise<string> {
  const { client, bucket } = getScreenRecordingStorageOrThrow();
  const { data, error } = await client.storage
    .from(bucket)
    .createSignedUploadUrl(path);
  let uploadUrl = "";

  if (error !== null) {
    throw new Error(`Supabase signed upload failed: ${error.message}`);
  } else if (!data?.signedUrl) {
    throw new Error("Supabase signed upload failed");
  } else {
    uploadUrl = data.signedUrl;
  }

  return uploadUrl;
}

/** Lists a prefix in the bucket and returns metadata for the given file. */
export async function getUploadedScreenRecordingInfo(
  prefix: string,
  fileName: string,
): Promise<UploadedScreenRecordingInfo | null> {
  const { client, bucket } = getScreenRecordingStorageOrThrow();
  const { data, error } = await client.storage
    .from(bucket)
    .list(prefix, { limit: 10 });

  if (error !== null) {
    throw new Error(`Supabase object list failed: ${error.message}`);
  }

  const entry = data?.find((item) => item.name === fileName);
  const metadata = entry?.metadata as
    { size?: number; mimetype?: string } | null | undefined;
  const info: UploadedScreenRecordingInfo | null = entry
    ? {
        sizeBytes: Number(metadata?.size ?? 0),
        mimeType: String(metadata?.mimetype ?? ""),
      }
    : null;

  return info;
}

/** Deletes a screen recording object from the bucket. */
export async function deleteScreenRecordingObject(path: string): Promise<void> {
  const { client, bucket } = getScreenRecordingStorageOrThrow();
  const { error } = await client.storage.from(bucket).remove([path]);

  if (error !== null) {
    throw new Error(`Supabase object delete failed: ${error.message}`);
  }
}

/** Builds the public URL of a screen recording object. */
export function getPublicScreenRecordingUrl(path: string): string {
  const { client, bucket } = getScreenRecordingStorageOrThrow();
  const { data } = client.storage.from(bucket).getPublicUrl(path);
  return data.publicUrl;
}
