import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import type { ReactNode } from "react";
import { storageService } from "../services/storageService";
import { useAuth } from "./AuthContext";
import type {
  CaseAttachment,
  CaseCategory,
  CommitteeProfile,
  GuidanceMessage,
  StudentProfile,
  SupportCase,
  UserRole,
} from "../types/support";
import { generateUniqueCaseId, sortRequestQueue } from "../utils/caseHelpers";

type CreateCaseInput = {
  description: string;
  categories: CaseCategory[];
  emergency: boolean;
};

type CreateCaseResult =
  | { ok: true; createdCase: SupportCase }
  | { ok: false; error: string };

type ActionResult = { ok: true } | { ok: false; error: string };

type SupportContextValue = {
  cases: SupportCase[];
  studentActiveCases: SupportCase[];
  studentResolvedCases: SupportCase[];
  requestQueue: SupportCase[];
  committeeHandlingCase: SupportCase | null;
  committeeResolvedCases: SupportCase[];
  studentsHelpedCount: number;
  guidanceMessages: GuidanceMessage[];
  studentProfile: StudentProfile;
  committeeProfile: CommitteeProfile;
  toastMessage: string | null;
  showToast: (message: string) => void;
  dismissToast: () => void;
  createCase: (input: CreateCaseInput) => CreateCaseResult;
  acceptCase: (caseId: string) => ActionResult;
  resolveCase: (caseId: string, actorRole: UserRole) => ActionResult;
  sendCaseMessage: (
    caseId: string,
    actorRole: UserRole,
    text: string,
    attachments?: CaseAttachment[],
  ) => ActionResult;
  addCaseAttachment: (caseId: string, attachment: CaseAttachment) => ActionResult;
  markCaseRead: (caseId: string, role: UserRole) => void;
  sendGuidanceMessage: (senderRole: UserRole, text: string) => void;
  updateStudentProfile: (updates: Partial<Omit<StudentProfile, "id" | "role" | "email">>) => void;
  updateCommitteeProfile: (
    updates: Partial<Omit<CommitteeProfile, "id" | "role" | "email">>,
  ) => void;
};

const SupportContext = createContext<SupportContextValue | null>(null);

export function SupportProvider({ children }: { children: ReactNode }) {
  const { authState } = useAuth();

  const [cases, setCases] = useState<SupportCase[]>(() => storageService.loadCases());
  const [nextCaseNumber, setNextCaseNumber] = useState<number>(() =>
    storageService.loadNextCaseNumber(),
  );
  const [guidanceMessages, setGuidanceMessages] = useState<GuidanceMessage[]>(() =>
    storageService.loadGuidanceMessages(),
  );
  const [studentProfile, setStudentProfile] = useState<StudentProfile>(() =>
    storageService.loadStudentProfile(
      authState.role === "student" ? authState.email : undefined,
    ),
  );
  const [committeeProfile, setCommitteeProfile] = useState<CommitteeProfile>(() =>
    storageService.loadCommitteeProfile(
      authState.role === "committee" ? authState.email : undefined,
    ),
  );
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Sync email if logged-in session email changes
  useEffect(() => {
    if (authState.isAuthenticated && authState.email) {
      if (authState.role === "student" && authState.email !== studentProfile.email) {
        setStudentProfile((prev) => {
          const updated = { ...prev, email: authState.email! };
          storageService.saveStudentProfile(updated);
          return updated;
        });
      }
      if (authState.role === "committee" && authState.email !== committeeProfile.email) {
        setCommitteeProfile((prev) => {
          const updated = { ...prev, email: authState.email! };
          storageService.saveCommitteeProfile(updated);
          return updated;
        });
      }
    }
  }, [authState.isAuthenticated, authState.role, authState.email]);

  useEffect(() => {
    storageService.saveCases(cases);
  }, [cases]);

  useEffect(() => {
    storageService.saveNextCaseNumber(nextCaseNumber);
  }, [nextCaseNumber]);

  useEffect(() => {
    storageService.saveGuidanceMessages(guidanceMessages);
  }, [guidanceMessages]);

  // Keep multiple browser tabs synchronized in real time via LocalStorage events
  useEffect(() => {
    function handleStorageSync(event: StorageEvent) {
      if (event.key === "sscs_cases_v1") {
        setCases(storageService.loadCases());
      } else if (event.key === "sscs_next_case_number_v1") {
        setNextCaseNumber(storageService.loadNextCaseNumber());
      } else if (event.key === "sscs_guidance_messages_v1") {
        setGuidanceMessages(storageService.loadGuidanceMessages());
      }
    }
    window.addEventListener("storage", handleStorageSync);
    return () => window.removeEventListener("storage", handleStorageSync);
  }, []);

  const showToast = useCallback((message: string) => {
    setToastMessage(message);
  }, []);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(null), 4200);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  const dismissToast = useCallback(() => setToastMessage(null), []);

  // Derived student collections (no duplication of case records)
  const studentActiveCases = useMemo(
    () =>
      cases.filter(
        (c) => c.studentId === studentProfile.id && c.status !== "Resolved",
      ),
    [cases, studentProfile.id],
  );

  const studentResolvedCases = useMemo(
    () =>
      cases
        .filter((c) => c.studentId === studentProfile.id && c.status === "Resolved")
        .sort(
          (a, b) =>
            new Date(b.resolvedAt ?? b.createdAt).getTime() -
            new Date(a.resolvedAt ?? a.createdAt).getTime(),
        ),
    [cases, studentProfile.id],
  );

  // Derived committee collections
  const requestQueue = useMemo(() => sortRequestQueue(cases), [cases]);

  const committeeHandlingCase = useMemo(
    () =>
      cases.find(
        (c) =>
          c.status === "In Progress" &&
          c.assignedCommitteeId === committeeProfile.id,
      ) ?? null,
    [cases, committeeProfile.id],
  );

  const committeeResolvedCases = useMemo(
    () =>
      cases
        .filter(
          (c) =>
            c.status === "Resolved" &&
            c.assignedCommitteeId === committeeProfile.id,
        )
        .sort(
          (a, b) =>
            new Date(b.resolvedAt ?? b.createdAt).getTime() -
            new Date(a.resolvedAt ?? a.createdAt).getTime(),
        ),
    [cases, committeeProfile.id],
  );

  const studentsHelpedCount = committeeResolvedCases.length;

  const createCase = useCallback(
    (input: CreateCaseInput): CreateCaseResult => {
      if (studentActiveCases.length >= 2) {
        return {
          ok: false,
          error:
            "You've reached the limit of 2 active cases. Close one to make a new request.",
        };
      }
      const trimmed = input.description.trim();
      if (!trimmed) {
        return { ok: false, error: "Please provide a short issue description." };
      }
      if (input.categories.length === 0) {
        return { ok: false, error: "Please select at least one category." };
      }

      const caseNumber = nextCaseNumber;
      const newCase: SupportCase = {
        id: `case_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
        caseNumber,
        uniqueCaseId: generateUniqueCaseId(caseNumber),
        studentId: studentProfile.id,
        studentName: studentProfile.fullName,
        studentRollNumber: studentProfile.studentId,
        studentDepartment: studentProfile.department,
        description: trimmed,
        categories: input.categories,
        emergency: input.emergency,
        status: "Awaiting Acceptance",
        createdAt: new Date().toISOString(),
        messages: [],
        attachments: [],
        unreadForStudent: false,
        unreadForCommittee: true,
      };

      setCases((prev) => [...prev, newCase]);
      setNextCaseNumber((prev) => prev + 1);
      showToast(
        `Case ${newCase.caseNumber} (${newCase.uniqueCaseId}) submitted successfully.`,
      );
      return { ok: true, createdCase: newCase };
    },
    [studentActiveCases.length, nextCaseNumber, studentProfile, showToast],
  );

  const acceptCase = useCallback(
    (caseId: string): ActionResult => {
      if (committeeHandlingCase) {
        return {
          ok: false,
          error:
            "You are currently handling another case. Resolve it before accepting a new request.",
        };
      }
      const target = cases.find((c) => c.id === caseId);
      if (!target) {
        return { ok: false, error: "Case could not be found." };
      }
      if (target.status !== "Awaiting Acceptance") {
        return { ok: false, error: "This case has already been accepted or closed." };
      }

      const now = new Date().toISOString();
      const introMessage = {
        id: `msg_${Date.now()}`,
        senderRole: "committee" as const,
        senderName: committeeProfile.fullName,
        text: `Hi, I'm ${committeeProfile.fullName}, a committee member. Please tell me more about your issue.`,
        timestamp: now,
      };

      setCases((prev) =>
        prev.map((c) =>
          c.id === caseId
            ? {
                ...c,
                status: "In Progress",
                acceptedAt: now,
                assignedCommitteeId: committeeProfile.id,
                assignedCommitteeName: committeeProfile.fullName,
                assignedCommitteeEmail: committeeProfile.email,
                unreadForStudent: true,
                unreadForCommittee: false,
                messages: [...c.messages, introMessage],
              }
            : c,
        ),
      );
      showToast(`Case ${target.caseNumber} accepted. Case chat is now open.`);
      return { ok: true };
    },
    [committeeHandlingCase, cases, committeeProfile, showToast],
  );

  const resolveCase = useCallback(
    (caseId: string, actorRole: UserRole): ActionResult => {
      const target = cases.find((c) => c.id === caseId);
      if (!target) return { ok: false, error: "Case not found." };
      if (target.status === "Resolved") {
        return { ok: false, error: "This case is already resolved." };
      }

      const resolverName =
        actorRole === "student" ? studentProfile.fullName : committeeProfile.fullName;

      setCases((prev) =>
        prev.map((c) =>
          c.id === caseId
            ? {
                ...c,
                status: "Resolved",
                resolvedAt: new Date().toISOString(),
                resolvedByRole: actorRole,
                resolvedByName: resolverName,
                unreadForStudent: false,
                unreadForCommittee: false,
              }
            : c,
        ),
      );
      showToast(`Case ${target.caseNumber} has been marked as Resolved and moved to History.`);
      return { ok: true };
    },
    [cases, studentProfile.fullName, committeeProfile.fullName, showToast],
  );

  const sendCaseMessage = useCallback(
    (
      caseId: string,
      actorRole: UserRole,
      text: string,
      attachments: CaseAttachment[] = [],
    ): ActionResult => {
      const target = cases.find((c) => c.id === caseId);
      if (!target) return { ok: false, error: "Case not found." };
      if (target.status !== "In Progress") {
        return {
          ok: false,
          error: "Formal case chat is only available while the case is In Progress.",
        };
      }
      const trimmed = text.trim();
      if (!trimmed && attachments.length === 0) {
        return { ok: false, error: "Please enter a message or attach a file." };
      }

      const senderName =
        actorRole === "student" ? studentProfile.fullName : committeeProfile.fullName;
      const newMessage = {
        id: `msg_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        senderRole: actorRole,
        senderName,
        text: trimmed || `Shared ${attachments.length} attachment(s).`,
        timestamp: new Date().toISOString(),
        attachments: attachments.length > 0 ? attachments : undefined,
      };

      setCases((prev) =>
        prev.map((c) =>
          c.id === caseId
            ? {
                ...c,
                messages: [...c.messages, newMessage],
                attachments:
                  attachments.length > 0
                    ? [...c.attachments, ...attachments]
                    : c.attachments,
                unreadForStudent: actorRole === "committee",
                unreadForCommittee: actorRole === "student",
              }
            : c,
        ),
      );
      return { ok: true };
    },
    [cases, studentProfile.fullName, committeeProfile.fullName],
  );

  const addCaseAttachment = useCallback(
    (caseId: string, attachment: CaseAttachment): ActionResult => {
      const target = cases.find((c) => c.id === caseId);
      if (!target) return { ok: false, error: "Case not found." };
      if (target.status !== "In Progress") {
        return {
          ok: false,
          error: "Supporting documents can only be uploaded once a case is accepted.",
        };
      }

      setCases((prev) =>
        prev.map((c) =>
          c.id === caseId
            ? {
                ...c,
                attachments: [...c.attachments, attachment],
                unreadForStudent: attachment.uploadedBy === "committee",
                unreadForCommittee: attachment.uploadedBy === "student",
              }
            : c,
        ),
      );
      showToast(`Attached "${attachment.name}" to Case ${target.caseNumber}.`);
      return { ok: true };
    },
    [cases, showToast],
  );

  const markCaseRead = useCallback((caseId: string, role: UserRole) => {
    setCases((prev) =>
      prev.map((c) => {
        if (c.id !== caseId) return c;
        if (role === "student" && c.unreadForStudent) {
          return { ...c, unreadForStudent: false };
        }
        if (role === "committee" && c.unreadForCommittee) {
          return { ...c, unreadForCommittee: false };
        }
        return c;
      }),
    );
  }, []);

  const sendGuidanceMessage = useCallback(
    (senderRole: UserRole, text: string) => {
      const trimmed = text.trim();
      if (!trimmed) return;
      const senderName =
        senderRole === "student" ? studentProfile.fullName : committeeProfile.fullName;
      const message: GuidanceMessage = {
        id: `guide_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        senderRole,
        senderName,
        text: trimmed,
        timestamp: new Date().toISOString(),
      };
      setGuidanceMessages((prev) => [...prev, message]);
    },
    [studentProfile.fullName, committeeProfile.fullName],
  );

  const updateStudentProfile = useCallback(
    (updates: Partial<Omit<StudentProfile, "id" | "role" | "email">>) => {
      setStudentProfile((prev) => {
        const next = { ...prev, ...updates };
        storageService.saveStudentProfile(next);
        return next;
      });
      showToast("Student profile updated.");
    },
    [showToast],
  );

  const updateCommitteeProfile = useCallback(
    (updates: Partial<Omit<CommitteeProfile, "id" | "role" | "email">>) => {
      setCommitteeProfile((prev) => {
        const next = { ...prev, ...updates };
        storageService.saveCommitteeProfile(next);
        return next;
      });
      showToast("Committee profile updated.");
    },
    [showToast],
  );

  const value = useMemo<SupportContextValue>(
    () => ({
      cases,
      studentActiveCases,
      studentResolvedCases,
      requestQueue,
      committeeHandlingCase,
      committeeResolvedCases,
      studentsHelpedCount,
      guidanceMessages,
      studentProfile,
      committeeProfile,
      toastMessage,
      showToast,
      dismissToast,
      createCase,
      acceptCase,
      resolveCase,
      sendCaseMessage,
      addCaseAttachment,
      markCaseRead,
      sendGuidanceMessage,
      updateStudentProfile,
      updateCommitteeProfile,
    }),
    [
      cases,
      studentActiveCases,
      studentResolvedCases,
      requestQueue,
      committeeHandlingCase,
      committeeResolvedCases,
      studentsHelpedCount,
      guidanceMessages,
      studentProfile,
      committeeProfile,
      toastMessage,
      showToast,
      dismissToast,
      createCase,
      acceptCase,
      resolveCase,
      sendCaseMessage,
      addCaseAttachment,
      markCaseRead,
      sendGuidanceMessage,
      updateStudentProfile,
      updateCommitteeProfile,
    ],
  );

  return (
    <SupportContext.Provider value={value}>{children}</SupportContext.Provider>
  );
}

export function useSupport(): SupportContextValue {
  const ctx = useContext(SupportContext);
  if (!ctx) throw new Error("useSupport must be used within SupportProvider.");
  return ctx;
}
