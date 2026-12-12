import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import type { ReactNode } from "react";
import { caseService } from "../services/caseService";
import { caseFileService } from "../services/caseFileService";
import type {
  CaseRow,
  RealtimeConnectionStatus,
} from "../services/caseService";
import { storageService } from "../services/storageService";
import { useAuth } from "./AuthContext";
import {
  CASE_DESCRIPTION_MAX_LENGTH,
  MESSAGE_MAX_LENGTH,
} from "../types/support";
import type {
  CaseAttachment,
  CaseCategory,
  CaseStatus,
  CommitteeProfile,
  GuidanceMessage,
  StudentProfile,
  SupportCase,
  UserRole,
} from "../types/support";
import { sortRequestQueue } from "../utils/caseHelpers";

type CreateCaseInput = {
  description: string;
  categories: CaseCategory[];
  emergency: boolean;
};

type CreateCaseResult =
  | { ok: true }
  | { ok: false; error: string };

type ActionResult = { ok: true } | { ok: false; error: string };

type SupportContextValue = {
  cases: SupportCase[];
  casesLoaded: boolean;
  realtimeConnectionStatus: RealtimeConnectionStatus;
  realtimeConnectionError: string | null;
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
  createCase: (input: CreateCaseInput) => Promise<CreateCaseResult>;
  acceptCase: (caseId: string) => Promise<ActionResult>;
  resolveCase: (caseId: string, actorRole: UserRole) => Promise<ActionResult>;
  sendCaseMessage: (
    caseId: string,
    actorRole: UserRole,
    text: string,
    attachments?: CaseAttachment[],
  ) => Promise<ActionResult>;
  addCaseAttachment: (caseId: string, attachment: CaseAttachment) => ActionResult;
  markCaseRead: (caseId: string, role: UserRole) => void;
  sendGuidanceMessage: (
    senderRole: UserRole,
    text: string,
    studentEmail?: string,
  ) => Promise<ActionResult>;
  updateStudentProfile: (
    updates: Partial<
      Omit<StudentProfile, "id" | "role" | "email" | "fullName">
    >,
  ) => void;
  updateCommitteeProfile: (
    updates: Partial<
      Omit<CommitteeProfile, "id" | "role" | "email" | "fullName">
    >,
  ) => void;
};

const SupportContext = createContext<SupportContextValue | null>(null);

function toCaseStatus(status: CaseRow["status"]): CaseStatus {
  if (status === "active") return "In Progress";
  if (status === "resolved") return "Resolved";
  return "Awaiting Acceptance";
}

function messageFromError(error: unknown): string {
  if (error instanceof Error) return error.message;

  if (typeof error === "object" && error !== null) {
    const dbError = error as {
      message?: unknown;
      details?: unknown;
      hint?: unknown;
      code?: unknown;
    };
    const message =
      typeof dbError.message === "string" ? dbError.message : "";
    const details =
      typeof dbError.details === "string" ? dbError.details : "";
    const hint = typeof dbError.hint === "string" ? dbError.hint : "";
    const code = typeof dbError.code === "string" ? dbError.code : "";

    const parts = [message, details, hint].filter(Boolean);
    if (parts.length > 0) {
      return `${parts.join(" · ")}${code ? ` (${code})` : ""}`;
    }
  }

  return "An unexpected database error occurred.";
}

export function SupportProvider({ children }: { children: ReactNode }) {
  const { authState } = useAuth();

  const [cases, setCases] = useState<SupportCase[]>([]);
  const refreshSequence = useRef(0);
  const [casesLoaded, setCasesLoaded] = useState(false);
  const [realtimeConnectionStatus, setRealtimeConnectionStatus] =
    useState<RealtimeConnectionStatus>("connecting");
  const [realtimeConnectionError, setRealtimeConnectionError] = useState<
    string | null
  >(null);
  const [guidanceMessages, setGuidanceMessages] = useState<GuidanceMessage[]>([]);
  const [studentProfile, setStudentProfile] = useState<StudentProfile>(() =>
    storageService.loadStudentProfile(
      authState.role === "student" ? authState.email : undefined,
      authState.role === "student" ? authState.name : undefined,
    ),
  );
  const [committeeProfile, setCommitteeProfile] = useState<CommitteeProfile>(() =>
    storageService.loadCommitteeProfile(
      authState.role === "committee" ? authState.email : undefined,
      authState.role === "committee" ? authState.name : undefined,
    ),
  );
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  useEffect(() => {
    setCasesLoaded(false);
    setRealtimeConnectionStatus("connecting");
    setRealtimeConnectionError(null);
  }, [authState.email, authState.role]);

  // Sync roster identity when the authenticated account changes.
  useEffect(() => {
    if (authState.isAuthenticated && authState.email) {
      if (
        authState.role === "student" &&
        (authState.email !== studentProfile.email ||
          (authState.name ?? "") !== studentProfile.fullName)
      ) {
        setStudentProfile((prev) => {
          const updated = {
            ...prev,
            email: authState.email!,
            fullName: authState.name ?? "",
          };
          storageService.saveStudentProfile(updated);
          return updated;
        });
      }
      if (
        authState.role === "committee" &&
        (authState.email !== committeeProfile.email ||
          (authState.name ?? "") !== committeeProfile.fullName)
      ) {
        setCommitteeProfile((prev) => {
          const updated = {
            ...prev,
            email: authState.email!,
            fullName: authState.name ?? "",
          };
          storageService.saveCommitteeProfile(updated);
          return updated;
        });
      }
    }
  }, [
    authState.isAuthenticated,
    authState.role,
    authState.email,
    authState.name,
  ]);

  const showToast = useCallback((message: string) => {
    setToastMessage(message);
  }, []);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(null), 4200);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  const dismissToast = useCallback(() => setToastMessage(null), []);

  const refreshCases = useCallback(async () => {
    const refreshId = ++refreshSequence.current;
    if (
      !authState.isAuthenticated ||
      !authState.role ||
      !authState.email
    ) {
      if (refreshId === refreshSequence.current) {
        setCases([]);
        setCasesLoaded(true);
      }
      return;
    }

    const rows = await caseService.loadCases(
      authState.role,
      authState.email,
    );
    const [rosterNames, messageRows] = await Promise.all([
      authState.role === "committee"
        ? caseService.loadRosterNames(
            rows.map((row) => row.student_email),
          )
        : Promise.resolve(new Map<string, string>()),
      caseService.loadCaseMessages(rows.map((row) => row.case_id)),
    ]);

    if (refreshId !== refreshSequence.current) return;

    const messageRowsByCase = new Map<
      string,
      typeof messageRows
    >();
    for (const messageRow of messageRows) {
      const existing = messageRowsByCase.get(messageRow.case_id) ?? [];
      existing.push(messageRow);
      messageRowsByCase.set(messageRow.case_id, existing);
    }

    const mappedCases = rows.map<SupportCase>((row) => {
      const isCurrentStudent =
        authState.role === "student" &&
        row.student_email === authState.email;
      const studentName = isCurrentStudent
        ? authState.name ?? row.student_email
        : rosterNames.get(row.student_email) ?? row.student_email;

      const mappedMessages = (messageRowsByCase.get(row.case_id) ?? []).map(
        (messageRow, index) => {
          const senderRole: UserRole =
            messageRow.sender_email === row.student_email
              ? "student"
              : "committee";
          const senderName =
            senderRole === "student"
              ? isCurrentStudent
                ? authState.name ?? row.student_email
                : rosterNames.get(row.student_email) ?? row.student_email
              : messageRow.sender_email === authState.email
                ? authState.name ?? committeeProfile.fullName
                : messageRow.sender_email;
          const attachments = messageRow.file_name
            ? [
                {
                  id: `file_${row.case_id}_${messageRow.sent_time ?? index}_${index}`,
                  name: messageRow.file_name,
                  size: undefined,
                  type: messageRow.file_type ?? "application/octet-stream",
                  uploadedBy: senderRole,
                  uploaderName: senderName,
                  uploadedAt:
                    messageRow.sent_time ?? new Date().toISOString(),
                  path: messageRow.path ?? undefined,
                },
              ]
            : undefined;

          return {
            id: `msg_${row.case_id}_${messageRow.sent_time ?? index}_${index}`,
            senderRole,
            senderName,
            text: messageRow.message ?? "",
            timestamp:
              messageRow.sent_time ?? new Date().toISOString(),
            attachments,
          };
        },
      );
      const latestMessage = mappedMessages[mappedMessages.length - 1];

      return {
        id: row.case_id,
        caseNumber: row.case_id.slice(0, 8).toUpperCase(),
        uniqueCaseId: row.case_id,
        studentId: row.student_email,
        studentEmail: row.student_email,
        studentName,
        studentRollNumber: isCurrentStudent
          ? studentProfile.studentId
          : "Not provided",
        studentDepartment: isCurrentStudent
          ? studentProfile.department
          : "Not provided",
        description: row.description,
        categories: row.case_tags.map((item) => item.tag),
        emergency: row.is_emergency,
        status: toCaseStatus(row.status),
        createdAt: row.created_at ?? new Date().toISOString(),
        resolvedAt: row.resolved_at ?? undefined,
        assignedCommitteeId: row.committee_email ?? undefined,
        assignedCommitteeEmail: row.committee_email ?? undefined,
        assignedCommitteeName:
          row.committee_email === authState.email
            ? authState.name ?? committeeProfile.fullName
            : undefined,
        messages: mappedMessages,
        attachments: mappedMessages.flatMap(
          (message) => message.attachments ?? [],
        ),
        unreadForStudent: latestMessage?.senderRole === "committee",
        unreadForCommittee:
          row.status === "queued" || latestMessage?.senderRole === "student",
      };
    });

    setCases(mappedCases);
    setCasesLoaded(true);
  }, [
    authState.isAuthenticated,
    authState.role,
    authState.email,
    authState.name,
    studentProfile.studentId,
    studentProfile.department,
    committeeProfile.fullName,
  ]);

  useEffect(() => {
    let active = true;
    let lastRefreshError: string | null = null;

    async function refreshAndReport() {
      try {
        await refreshCases();
        lastRefreshError = null;
      } catch (error: unknown) {
        const message = messageFromError(error);
        if (active && message !== lastRefreshError) showToast(message);
        lastRefreshError = message;
      }
    }

    void refreshAndReport();
    const refreshWhenVisible = () => {
      if (document.visibilityState === "visible") {
        void refreshAndReport();
      }
    };
    document.addEventListener("visibilitychange", refreshWhenVisible);

    let unsubscribe = () => {};
    let unsubscribeMessages = () => {};
    try {
      unsubscribe = caseService.subscribeToChanges(authState.role, () => {
        void refreshAndReport();
      }, (status, error) => {
        if (active) {
          setRealtimeConnectionStatus(status);
          setRealtimeConnectionError(error ?? null);
        }
      });
      unsubscribeMessages = caseService.subscribeToMessageChanges(() => {
        void refreshAndReport();
      });
    } catch (error: unknown) {
      setRealtimeConnectionStatus("disconnected");
      setRealtimeConnectionError(messageFromError(error));
      showToast(messageFromError(error));
    }

    return () => {
      active = false;
      document.removeEventListener("visibilitychange", refreshWhenVisible);
      unsubscribe();
      unsubscribeMessages();
    };
  }, [authState.role, refreshCases, showToast]);

  const refreshGuidanceMessages = useCallback(async () => {
    if (
      !authState.isAuthenticated ||
      !authState.role ||
      !authState.email
    ) {
      setGuidanceMessages([]);
      return;
    }

    const role = authState.role;
    const email = authState.email;
    if (!role || !email) {
      setGuidanceMessages([]);
      return;
    }

    const rows = await caseService.loadGuidanceMessages(role, email);
    const rosterNames =
      role === "committee"
        ? await caseService.loadRosterNames(rows.map((row) => row.email))
        : new Map<string, string>();

    setGuidanceMessages(
      rows.map((row, index) => {
        const senderRole = row.sender_role;
        const senderName =
          senderRole === role
            ? authState.name ?? row.email
            : rosterNames.get(row.email) ?? row.email;
        return {
          id: `guide_${row.created_at ?? index}_${index}`,
          email: row.email,
          senderRole,
          senderName,
          text: row.message,
          timestamp: row.created_at ?? new Date().toISOString(),
        };
      }),
    );
  }, [
    authState.isAuthenticated,
    authState.role,
    authState.email,
    authState.name,
  ]);

  useEffect(() => {
    let active = true;

    if (!authState.role || !authState.email) {
      setGuidanceMessages([]);
      return () => {
        active = false;
      };
    }

    async function refreshAndReport() {
      try {
        await refreshGuidanceMessages();
      } catch (error: unknown) {
        if (active) showToast(messageFromError(error));
      }
    }

    void refreshAndReport();
    const unsubscribe = caseService.subscribeToGuidanceChanges(
      authState.role,
      authState.email,
      () => {
        void refreshAndReport();
      },
    );

    return () => {
      active = false;
      unsubscribe();
    };
  }, [
    authState.role,
    authState.email,
    refreshGuidanceMessages,
    showToast,
  ]);

  // Derived student collections (no duplication of case records)
  const studentActiveCases = useMemo(
    () =>
      cases.filter(
        (c) =>
          c.studentEmail === authState.email && c.status !== "Resolved",
      ),
    [cases, authState.email],
  );

  const studentResolvedCases = useMemo(
    () =>
      cases
        .filter(
          (c) =>
            c.studentEmail === authState.email && c.status === "Resolved",
        )
        .sort(
          (a, b) =>
            new Date(b.resolvedAt ?? b.createdAt).getTime() -
            new Date(a.resolvedAt ?? a.createdAt).getTime(),
        ),
    [cases, authState.email],
  );

  // Derived committee collections
  const requestQueue = useMemo(() => sortRequestQueue(cases), [cases]);

  const committeeHandlingCase = useMemo(
    () =>
      cases.find(
        (c) =>
          c.status === "In Progress" &&
          c.assignedCommitteeEmail === authState.email,
      ) ?? null,
    [cases, authState.email],
  );

  const committeeResolvedCases = useMemo(
    () =>
      cases
        .filter(
          (c) =>
            c.status === "Resolved" &&
            c.assignedCommitteeEmail === authState.email,
        )
        .sort(
          (a, b) =>
            new Date(b.resolvedAt ?? b.createdAt).getTime() -
            new Date(a.resolvedAt ?? a.createdAt).getTime(),
        ),
    [cases, authState.email],
  );

  const studentsHelpedCount = committeeResolvedCases.length;

  const createCase = useCallback(
    async (input: CreateCaseInput): Promise<CreateCaseResult> => {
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
      if (input.description.length > CASE_DESCRIPTION_MAX_LENGTH) {
        return {
          ok: false,
          error: `Case descriptions must be ${CASE_DESCRIPTION_MAX_LENGTH} characters or fewer.`,
        };
      }
      if (input.categories.length === 0) {
        return { ok: false, error: "Please select at least one category." };
      }
      if (!authState.email) {
        return {
          ok: false,
          error: "Your authenticated college email is unavailable.",
        };
      }
      try {
        await caseService.createCase({
          studentEmail: authState.email,
          description: trimmed,
          categories: input.categories,
          emergency: input.emergency,
        });
        await refreshCases();
        showToast("Support request submitted successfully.");
        return { ok: true };
      } catch (error: unknown) {
        return { ok: false, error: messageFromError(error) };
      }
    },
    [studentActiveCases.length, authState.email, refreshCases, showToast],
  );

  const acceptCase = useCallback(
    async (caseId: string): Promise<ActionResult> => {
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
      if (!authState.email) {
        return {
          ok: false,
          error: "Your authenticated college email is unavailable.",
        };
      }

      try {
        await caseService.openCase(caseId, authState.email);
        await refreshCases();
        showToast(`Case ${target.uniqueCaseId} accepted.`);
        return { ok: true };
      } catch (error: unknown) {
        const actionError = messageFromError(error);
        try {
          await refreshCases();
          return { ok: false, error: actionError };
        } catch (refreshError: unknown) {
          return {
            ok: false,
            error: `${actionError} Queue refresh also failed: ${messageFromError(refreshError)}`,
          };
        }
      }
    },
    [committeeHandlingCase, cases, authState.email, refreshCases, showToast],
  );

  const resolveCase = useCallback(
    async (
      caseId: string,
      actorRole: UserRole,
    ): Promise<ActionResult> => {
      const target = cases.find((c) => c.id === caseId);
      if (!target) return { ok: false, error: "Case not found." };
      if (target.status === "Resolved") {
        return { ok: false, error: "This case is already resolved." };
      }

      void actorRole;

      try {
        await caseService.resolveCase(caseId);
        await refreshCases();
        showToast(
          `Case ${target.uniqueCaseId} has been marked as Resolved and moved to History.`,
        );
        return { ok: true };
      } catch (error: unknown) {
        return { ok: false, error: messageFromError(error) };
      }
    },
    [cases, refreshCases, showToast],
  );

  const sendCaseMessage = useCallback(
    async (
      caseId: string,
      actorRole: UserRole,
      text: string,
      attachments: CaseAttachment[] = [],
    ): Promise<ActionResult> => {
      const target = cases.find((c) => c.id === caseId);
      if (!target) return { ok: false, error: "Case not found." };
      if (target.status !== "In Progress") {
        return {
          ok: false,
          error: "Formal case chat is only available while the case is In Progress.",
        };
      }
      const trimmed = text.trim();
      void actorRole;
      if (!trimmed && attachments.length === 0) {
        return { ok: false, error: "Please enter a message or attach a file." };
      }
      if (text.length > MESSAGE_MAX_LENGTH) {
        return {
          ok: false,
          error: `Messages must be ${MESSAGE_MAX_LENGTH} characters or fewer.`,
        };
      }

      if (!authState.email) {
        return {
          ok: false,
          error: "Your authenticated college email is unavailable.",
        };
      }

      try {
        const uploadedAttachments = await Promise.all(
          attachments.map(async (attachment) => {
            if (!attachment.file) return attachment;
            const path = await caseFileService.upload(caseId, attachment.file);
            return {
              ...attachment,
              path,
              file: undefined,
            };
          }),
        );
        await caseService.sendCaseMessage({
          caseId,
          senderEmail: authState.email,
          message: trimmed || null,
          attachments: uploadedAttachments,
        });
        await refreshCases();
        showToast("Message sent.");
        return { ok: true };
      } catch (error: unknown) {
        const errorMessage = messageFromError(error);
        showToast(errorMessage);
        return { ok: false, error: errorMessage };
      }
    },
    [cases, authState.email, refreshCases, showToast],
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
    async (
      senderRole: UserRole,
      text: string,
      studentEmail?: string,
    ): Promise<ActionResult> => {
      const trimmed = text.trim();
      if (!trimmed) {
        return { ok: false, error: "Please enter a message." };
      }
      if (text.length > MESSAGE_MAX_LENGTH) {
        return {
          ok: false,
          error: `Messages must be ${MESSAGE_MAX_LENGTH} characters or fewer.`,
        };
      }
      if (!authState.email) {
        return {
          ok: false,
          error: "Your authenticated college email is unavailable.",
        };
      }
      if (senderRole === "committee" && !studentEmail) {
        return {
          ok: false,
          error: "A student conversation is required.",
        };
      }
      try {
        await caseService.sendGuidanceMessage({
          email:
            senderRole === "committee"
              ? studentEmail ?? ""
              : authState.email,
          senderRole,
          message: trimmed,
        });
        await refreshGuidanceMessages();
        showToast("Guidance message sent.");
        return { ok: true };
      } catch (error: unknown) {
        const errorMessage = messageFromError(error);
        showToast(errorMessage);
        return { ok: false, error: errorMessage };
      }
    },
    [authState.email, refreshGuidanceMessages, showToast],
  );

  const updateStudentProfile = useCallback(
    (
      updates: Partial<
        Omit<StudentProfile, "id" | "role" | "email" | "fullName">
      >,
    ) => {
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
    (
      updates: Partial<
        Omit<CommitteeProfile, "id" | "role" | "email" | "fullName">
      >,
    ) => {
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
      casesLoaded,
      realtimeConnectionStatus,
      realtimeConnectionError,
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
      casesLoaded,
      realtimeConnectionStatus,
      realtimeConnectionError,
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
