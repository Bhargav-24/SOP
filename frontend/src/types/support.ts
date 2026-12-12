export type UserRole = "student" | "committee";

export const CASE_DESCRIPTION_MAX_LENGTH = 250;
export const MESSAGE_MAX_LENGTH = 500;

export type CaseStatus = "Awaiting Acceptance" | "In Progress" | "Resolved";

export type CaseCategory =
  | "Finance"
  | "Mental Health / Counselling"
  | "Academic Support"
  | "Bullying"
  | "Harassment"
  | "Other";

export const CASE_CATEGORIES: CaseCategory[] = [
  "Finance",
  "Mental Health / Counselling",
  "Academic Support",
  "Bullying",
  "Harassment",
  "Other",
];

export type CaseAttachment = {
  id: string;
  name: string;
  size?: number;
  type: string;
  uploadedBy: UserRole;
  uploaderName: string;
  uploadedAt: string;
  path?: string;
  file?: File;
};

export type ChatMessage = {
  id: string;
  senderRole: UserRole;
  senderName: string;
  text: string;
  timestamp: string;
  attachments?: CaseAttachment[];
};

export type StudentProfile = {
  id: string;
  role: "student";
  fullName: string;
  email: string;
  studentId: string;
  department: string;
  course: string;
  yearOfStudy: string;
};

export type CommitteeProfile = {
  id: string;
  role: "committee";
  fullName: string;
  email: string;
  department: string;
};

export type UserProfile = StudentProfile | CommitteeProfile;

export type SupportCase = {
  id: string;
  caseNumber: string;
  uniqueCaseId: string;
  studentId: string;
  studentEmail: string;
  studentName: string;
  studentRollNumber: string;
  studentDepartment: string;
  description: string;
  categories: CaseCategory[];
  emergency: boolean;
  status: CaseStatus;
  createdAt: string;
  acceptedAt?: string;
  resolvedAt?: string;
  resolvedByRole?: UserRole;
  resolvedByName?: string;
  assignedCommitteeId?: string;
  assignedCommitteeName?: string;
  assignedCommitteeEmail?: string;
  /** Tracks unread message flags per role for the frontend notification indicator */
  unreadForStudent?: boolean;
  unreadForCommittee?: boolean;
  messages: ChatMessage[];
  attachments: CaseAttachment[];
};

export type GuidanceMessage = {
  id: string;
  email: string;
  senderRole: UserRole;
  senderName: string;
  text: string;
  timestamp: string;
};

export type BadgeMilestone = {
  tier: number;
  title: string;
  milestone: number;
  description: string;
  earned: boolean;
};

export type AuthSessionState = {
  isAuthenticated: boolean;
  role: UserRole | null;
  email: string | null;
  name: string | null;
  provider: "supabase-google" | "mock-prototype" | null;
};
