import type {
  CommitteeProfile,
  GuidanceMessage,
  StudentProfile,
} from "../types/support";

/**
 * Shared frontend persistence layer using browser LocalStorage.
 *
 * IMPORTANT INTEGRATION NOTE:
 * Guidance messages and profile preferences live in browser storage.
 * Formal cases are persisted in Supabase and are not stored by this service.
 *
 * Initial state rule: ZERO preloaded/fictional cases, guidance chats, or fake histories.
 */

const KEYS = {
  GUIDANCE: "sscs_guidance_messages_v1",
  STUDENT_PROFILE: "sscs_student_profile_v1",
  COMMITTEE_PROFILE: "sscs_committee_profile_v1",
} as const;

export const DEFAULT_STUDENT_PROFILE: StudentProfile = {
  id: "student-account-01",
  role: "student",
  fullName: "",
  email: "",
  studentId: "2024CS1042",
  department: "Computer Science & Engineering",
  course: "B.Tech Computer Science",
  yearOfStudy: "2nd Year",
};

export const DEFAULT_COMMITTEE_PROFILE: CommitteeProfile = {
  id: "committee-account-01",
  role: "committee",
  fullName: "",
  email: "",
  department: "Student Support & Wellbeing Committee",
};

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeJson<T>(key: string, value: T): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Handle storage quota issues gracefully without crashing UI
  }
}

export const storageService = {
  loadGuidanceMessages(): GuidanceMessage[] {
    return readJson<GuidanceMessage[]>(KEYS.GUIDANCE, []);
  },

  saveGuidanceMessages(messages: GuidanceMessage[]): void {
    writeJson(KEYS.GUIDANCE, messages);
  },

  loadStudentProfile(
    emailOverride?: string | null,
    nameOverride?: string | null,
  ): StudentProfile {
    const stored = readJson<StudentProfile>(KEYS.STUDENT_PROFILE, DEFAULT_STUDENT_PROFILE);
    return {
      ...stored,
      ...(emailOverride ? { email: emailOverride } : {}),
      fullName: nameOverride ?? "",
    };
  },

  saveStudentProfile(profile: StudentProfile): void {
    writeJson(KEYS.STUDENT_PROFILE, profile);
  },

  loadCommitteeProfile(
    emailOverride?: string | null,
    nameOverride?: string | null,
  ): CommitteeProfile {
    const stored = readJson<CommitteeProfile>(KEYS.COMMITTEE_PROFILE, DEFAULT_COMMITTEE_PROFILE);
    return {
      ...stored,
      ...(emailOverride ? { email: emailOverride } : {}),
      fullName: nameOverride ?? "",
    };
  },

  saveCommitteeProfile(profile: CommitteeProfile): void {
    writeJson(KEYS.COMMITTEE_PROFILE, profile);
  },
};
