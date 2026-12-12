import { supabase } from "./supabaseClient";

export const MAX_CASE_FILE_SIZE = 5 * 1024 * 1024;
const CASE_FILES_BUCKET = "case_files";

function requireSupabase() {
  if (!supabase) {
    throw new Error(
      "Supabase is not configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.",
    );
  }
  return supabase;
}

function safeFileName(fileName: string): string {
  const normalized = fileName.normalize("NFKD");
  const safe = normalized
    .replace(/[^a-zA-Z0-9._-]+/g, "_")
    .replace(/^_+|_+$/g, "");
  return (safe || "attachment").slice(-140);
}

export const caseFileService = {
  async upload(caseId: string, file: File): Promise<string> {
    if (file.size > MAX_CASE_FILE_SIZE) {
      throw new Error("Attachments must be 5 MB or smaller.");
    }

    const client = requireSupabase();
    const path = `${caseId}/${crypto.randomUUID()}-${safeFileName(file.name)}`;
    const { error } = await client.storage
      .from(CASE_FILES_BUCKET)
      .upload(path, file, {
        cacheControl: "3600",
        upsert: false,
        contentType: file.type || "application/octet-stream",
      });

    if (error) {
      throw new Error(`Could not upload "${file.name}": ${error.message}`);
    }
    return path;
  },

  async download(path: string, fileName: string): Promise<void> {
    const client = requireSupabase();
    const { data, error } = await client.storage
      .from(CASE_FILES_BUCKET)
      .download(path);

    if (error) {
      throw new Error(`Could not download "${fileName}": ${error.message}`);
    }

    const url = URL.createObjectURL(data);
    const link = document.createElement("a");
    link.href = url;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
  },

  async getBlob(path: string): Promise<Blob> {
    const client = requireSupabase();
    const { data, error } = await client.storage
      .from(CASE_FILES_BUCKET)
      .download(path);

    if (error) {
      throw new Error(`Could not retrieve "${path}": ${error.message}`);
    }
    return data;
  },
};
