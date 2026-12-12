import type {
  CaseAttachment,
  CaseCategory,
  UserRole,
} from "../types/support";
import { supabase } from "./supabaseClient";

export type CaseRow = {
  case_id: string;
  student_email: string;
  committee_email: string | null;
  description: string;
  status: "queued" | "active" | "resolved";
  created_at: string | null;
  resolved_at: string | null;
  is_emergency: boolean;
  case_tags: Array<{ tag: CaseCategory }>;
};

export type CaseMessageRow = {
  case_id: string;
  sender_email: string;
  message: string | null;
  sent_time: string | null;
  file_name: string | null;
  file_type: string | null;
  path: string | null;
};

export type GuidanceMessageRow = {
  email: string;
  message: string;
  created_at: string | null;
  sender_role: UserRole;
};

type RosterRow = {
  email: string;
  name: string | null;
};

type CreateCaseInput = {
  studentEmail: string;
  description: string;
  categories: CaseCategory[];
  emergency: boolean;
};

export type RealtimeConnectionStatus =
  | "connecting"
  | "connected"
  | "disconnected";

function databaseErrorMessage(error: unknown): string {
  if (error instanceof Error) return error.message;
  if (typeof error === "object" && error !== null) {
    const dbError = error as {
      message?: unknown;
      details?: unknown;
      hint?: unknown;
      code?: unknown;
    };
    const parts = [dbError.message, dbError.details, dbError.hint]
      .filter((value): value is string => typeof value === "string" && Boolean(value));
    if (parts.length > 0) {
      return `${parts.join(" · ")}${
        typeof dbError.code === "string" ? ` (${dbError.code})` : ""
      }`;
    }
  }
  return "Unknown database error";
}

function operationError(operation: string, error: unknown): Error {
  return new Error(`${operation}: ${databaseErrorMessage(error)}`);
}

function requireSupabase() {
  if (!supabase) {
    throw new Error(
      "Supabase is not configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.",
    );
  }
  return supabase;
}

export const caseService = {
  async loadCases(role: UserRole, email: string): Promise<CaseRow[]> {
    const client = requireSupabase();
    let query = client
      .from("cases")
      .select("*, case_tags(tag)")
      .order("created_at", { ascending: true });

    if (role === "student") {
      query = query.eq("student_email", email);
    }

    const { data, error } = await query.returns<CaseRow[]>();
    if (error) throw operationError("Could not load cases", error);
    return data ?? [];
  },

  async loadRosterNames(emails: string[]): Promise<Map<string, string>> {
    const uniqueEmails = [...new Set(emails)];
    if (uniqueEmails.length === 0) return new Map();

    const client = requireSupabase();
    const { data, error } = await client
      .from("students")
      .select("email, name")
      .in("email", uniqueEmails)
      .returns<RosterRow[]>();

    if (error) throw operationError("Could not load student names", error);
    const names = new Map<string, string>();
    for (const row of data ?? []) {
      if (row.name) names.set(row.email, row.name);
    }
    return names;
  },

  async loadCaseMessages(caseIds: string[]): Promise<CaseMessageRow[]> {
    if (caseIds.length === 0) return [];
    const client = requireSupabase();
    const { data, error } = await client
      .from("case_messages")
      .select(
        "case_id, sender_email, message, sent_time, file_name, file_type, path",
      )
      .in("case_id", caseIds)
      .order("sent_time", { ascending: true })
      .returns<CaseMessageRow[]>();

    if (error) throw operationError("Could not load case messages", error);
    return data ?? [];
  },

  async loadGuidanceMessages(
    role: UserRole,
    email: string,
  ): Promise<GuidanceMessageRow[]> {
    const client = requireSupabase();
    let query = client
      .from("guidance_messages")
      .select("email, message, created_at, sender_role")
      .order("created_at", { ascending: true });

    if (role === "student") {
      query = query.eq("email", email);
    }

    const { data, error } = await query.returns<GuidanceMessageRow[]>();
    if (error) throw operationError("Could not load guidance messages", error);
    return data ?? [];
  },

  async createCase(input: CreateCaseInput): Promise<string> {
    const client = requireSupabase();
    const caseId = crypto.randomUUID();

    const { error: caseError } = await client.from("cases").insert({
      case_id: caseId,
      student_email: input.studentEmail,
      description: input.description,
      status: "queued",
      is_emergency: input.emergency,
    });
    if (caseError) {
      throw operationError("Could not create the case", caseError);
    }

    const { error: tagsError } = await client.from("case_tags").insert(
      input.categories.map((tag) => ({ case_id: caseId, tag })),
    );
    if (tagsError) {
      const { error: cleanupError } = await client
        .from("cases")
        .delete()
        .eq("case_id", caseId);

      if (cleanupError) {
        throw new Error(
          `Could not save case tags: ${databaseErrorMessage(tagsError)}. ` +
            `Case cleanup also failed: ${databaseErrorMessage(cleanupError)}`,
        );
      }
      throw operationError("Could not save case tags", tagsError);
    }

    return caseId;
  },

  async openCase(caseId: string, committeeEmail: string): Promise<void> {
    const client = requireSupabase();
    const { data, error } = await client
      .from("cases")
      .update({ committee_email: committeeEmail, status: "active" })
      .eq("case_id", caseId)
      .eq("status", "queued")
      .is("committee_email", null)
      .select("case_id")
      .maybeSingle();

    if (error) throw operationError("Could not open the case", error);
    if (!data) {
      throw new Error("This case is no longer available to open.");
    }
  },

  async resolveCase(caseId: string): Promise<void> {
    const client = requireSupabase();
    const { data, error } = await client
      .from("cases")
      .update({
        status: "resolved",
        resolved_at: new Date().toISOString(),
      })
      .eq("case_id", caseId)
      .in("status", ["queued", "active"])
      .select("case_id")
      .maybeSingle();

    if (error) throw operationError("Could not resolve the case", error);
    if (!data) {
      throw new Error("This case is no longer available to resolve.");
    }
  },

  async sendCaseMessage(input: {
    caseId: string;
    senderEmail: string;
    message: string | null;
    attachments: CaseAttachment[];
  }): Promise<void> {
    const client = requireSupabase();
    const rows: Array<{
      case_id: string;
      sender_email: string;
      message: string | null;
      file_name: string | null;
      file_type: string | null;
      path: string | null;
    }> = [];

    if (input.message) {
      rows.push({
        case_id: input.caseId,
        sender_email: input.senderEmail,
        message: input.message,
        file_name: null,
        file_type: null,
        path: null,
      });
    }

    for (const attachment of input.attachments) {
      if (!attachment.path) {
        throw new Error(`Attachment "${attachment.name}" has no storage path.`);
      }
      rows.push({
        case_id: input.caseId,
        sender_email: input.senderEmail,
        message: null,
        file_name: attachment.name,
        file_type: attachment.type,
        path: attachment.path,
      });
    }

    if (rows.length === 0) {
      throw new Error("Please enter a message or attach a file.");
    }

    const { error } = await client.from("case_messages").insert(rows);
    if (error) throw operationError("Could not send the case message", error);
  },

  async sendGuidanceMessage(input: {
    email: string;
    senderRole: UserRole;
    message: string;
  }): Promise<void> {
    const client = requireSupabase();
    const { error } = await client.from("guidance_messages").insert({
      email: input.email,
      sender_role: input.senderRole,
      message: input.message,
    });
    if (error) {
      throw operationError("Could not send the guidance message", error);
    }
  },

  subscribeToChanges(
    role: UserRole | null,
    onChange: () => void,
    onConnectionChange: (
      status: RealtimeConnectionStatus,
      error?: string,
    ) => void,
  ): () => void {
    const client = requireSupabase();
    const isCommittee = role === "committee";
    let channel = isCommittee
      ? client.channel("campuscare-case-queue", {
          config: { private: true },
        })
      : client.channel("campuscare-cases-realtime");

    if (!isCommittee) {
      channel = channel.on(
        "postgres_changes",
        { event: "*", schema: "public", table: "cases" },
        () => onChange(),
      );
    } else {
      channel = channel.on(
        "broadcast",
        { event: "case_changed" },
        () => onChange(),
      );
    }

    channel = channel
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "case_tags" },
        () => onChange(),
      )
      .subscribe((status, error) => {
        if (status === "SUBSCRIBED") {
          onConnectionChange("connected");
        } else if (
          status === "CHANNEL_ERROR" ||
          status === "TIMED_OUT" ||
          status === "CLOSED"
        ) {
          onConnectionChange(
            "disconnected",
            error?.message ?? `Realtime channel ${status.toLowerCase()}.`,
          );
        } else {
          onConnectionChange("connecting");
        }
      });

    return () => {
      void client.removeChannel(channel);
    };
  },

  subscribeToMessageChanges(onChange: () => void): () => void {
    const client = requireSupabase();
    const channel = client
      .channel("campuscare-case-message-realtime")
      .on(
        "postgres_changes",
        { event: "*", schema: "public", table: "case_messages" },
        () => onChange(),
      )
      .subscribe();

    return () => {
      void client.removeChannel(channel);
    };
  },

  subscribeToGuidanceChanges(
    role: UserRole,
    email: string,
    onChange: () => void,
  ): () => void {
    const client = requireSupabase();
    let channel = client.channel(
      `campuscare-guidance-realtime-${role}-${email}`,
    );

    if (role === "student") {
      channel = channel
        .on(
          "postgres_changes",
          {
            event: "*",
            schema: "public",
            table: "guidance_messages",
            filter: `email=eq.${email}`,
          },
          () => onChange(),
        )
        .subscribe();
    } else {
      channel = channel
        .on(
          "postgres_changes",
          {
            event: "*",
            schema: "public",
            table: "guidance_messages",
          },
          () => onChange(),
        )
        .subscribe();
    }

    return () => {
      void client.removeChannel(channel);
    };
  },
};
