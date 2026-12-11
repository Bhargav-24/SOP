export type View = "home" | "cases" | "history" | "guidance" | "case-chat";
export type CaseStatus = "Awaiting acceptance" | "In progress" | "Resolved";

export type Message = {
  id: number;
  author: "You" | "Committee";
  text: string;
  time: string;
};

export type SupportCase = {
  id: number;
  caseNumber: number;
  description: string;
  tags: string[];
  emergency: boolean;
  status: CaseStatus;
  assignedMember?: string;
  // Preview currently stores filenames only; real files belong in Supabase Storage.
  attachments: string[];
  createdAt: string;
  resolvedAt?: string;
  messages: Message[];
};
