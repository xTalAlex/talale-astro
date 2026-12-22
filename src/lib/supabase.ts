import { createClient, type SupabaseClient } from "@supabase/supabase-js";

export interface SupabaseConfig {
  url: string;
  client: SupabaseClient;
}

export function getSupabaseProjectUrl(projectId: string): string {
  return `https://${projectId.trim()}.supabase.co`;
}

export function getSupabaseConfig(): SupabaseConfig | null {
  const projectId = import.meta.env.SUPABASE_PROJECT_ID;
  const secret = import.meta.env.SUPABASE_SECRET;
  let config: SupabaseConfig | null = null;

  if (typeof projectId === "string" && projectId.length > 0 && secret) {
    const url = getSupabaseProjectUrl(projectId);
    config = {
      url,
      client: createClient(url, secret, {
        auth: { persistSession: false, autoRefreshToken: false },
      }),
    };
  }

  return config;
}

export function isSupabaseConfigured(): boolean {
  return getSupabaseConfig() !== null;
}
