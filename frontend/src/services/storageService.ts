import type {
  CommitteeProfile,
  GuidanceMessage,
  StudentProfile,
  SupportCase,
} from "../types/support";

/**
 * Shared frontend persistence layer using browser LocalStorage.
 *
 * IMPORTANT INTEGRATION NOTE:
 * All case records, guidance messages, and profile preferences live in one shared store
 * so both Student and Committee Member views reflect the exact same underlying data.
 * Later, these methods will map 1-to-1 to Supabase PostgreSQL / FastAPI endpoints.
 *
 * Initial state rule: ZERO preloaded/fictional cases, guidance chats, or fake histories.
 */

const KEYS = {
  CASES: "sscs_cases_v1",
  NEXT_CASE_NUM: "sscs_next_case_number_v1",
  GUIDANCE: "sscs_guidance_messages_v1",
  STUDENT_PROFILE: "sscs_student_profile_v1",
  COMMITTEE_PROFILE: "sscs_committee_profile_v1",
} as const;

export const DEFAULT_STUDENT_PROFILE: StudentProfile = {
  id: "student-account-01",
  role: "student",
  fullName: "Aarav Sharma",
  email: "student.member@college.edu",
  studentId: "2024CS1042",
  department: "Computer Science & Engineering",
  course: "B.Tech Computer Science",
  yearOfStudy: "2nd Year",
};

export const DEFAULT_COMMITTEE_PROFILE: CommitteeProfile = {
  id: "committee-account-01",
  role: "committee",
  fullName: "Meera Nair",
  email: "committee.coordinator@college.edu",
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
  loadCases(): SupportCase[] {
    return readJson<SupportCase[]>(KEYS.CASES, []);
  },

  saveCases(cases: SupportCase[]): void {
    writeJson(KEYS.CASES, cases);
  },

  loadNextCaseNumber(): number {
    return readJson<number>(KEYS.NEXT_CASE_NUM, 1);
  },

  saveNextCaseNumber(num: number): void {
    writeJson(KEYS.NEXT_CASE_NUM, num);
  },

  loadGuidanceMessages(): GuidanceMessage[] {
    return readJson<GuidanceMessage[]>(KEYS.GUIDANCE, []);
  },

  saveGuidanceMessages(messages: GuidanceMessage[]): void {
    writeJson(KEYS.GUIDANCE, messages);
  },

  loadStudentProfile(emailOverride?: string | null): StudentProfile {
    const stored = readJson<StudentProfile>(KEYS.STUDENT_PROFILE, DEFAULT_STUDENT_PROFILE);
    if (emailOverride && emailOverride !== stored.email) {
      return { ...stored, email: emailOverride };
    }
    return stored;
  },

  saveStudentProfile(profile: StudentProfile): void {
    writeJson(KEYS.STUDENT_PROFILE, profile);
  },

  loadCommitteeProfile(emailOverride?: string | null): CommitteeProfile {
    const stored = readJson<CommitteeProfile>(KEYS.COMMITTEE_PROFILE, DEFAULT_COMMITTEE_PROFILE);
    if (emailOverride && emailOverride !== stored.email) {
      return { ...stored, email: emailOverride };
    }
    return stored;
  },

  saveCommitteeProfile(profile: CommitteeProfile): void {
    writeJson(KEYS.COMMITTEE_PROFILE, profile);
  },
};
