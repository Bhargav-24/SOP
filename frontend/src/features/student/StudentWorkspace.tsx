import { useState } from "react";
import type { FormEvent } from "react";
import type { User } from "@supabase/supabase-js";
import NavButton from "../../shared/components/NavButton";
import CaseChatPage from "./pages/CaseChatPage";
import CasesPage from "./pages/CasesPage";
import DashboardPage from "./pages/DashboardPage";
import GuidancePage from "./pages/GuidancePage";
import HistoryPage from "./pages/HistoryPage";
import RequestFormModal from "./components/RequestFormModal";
import type { Message, SupportCase, View } from "./types";

type StudentWorkspaceProps = {
  user: User;
  onSignOut: () => Promise<void>;
};

const timeNow = () =>
  new Intl.DateTimeFormat("en", { hour: "numeric", minute: "2-digit" }).format(
    new Date(),
  );

export default function StudentWorkspace({
  user,
  onSignOut,
}: StudentWorkspaceProps) {
  const [view, setView] = useState<View>("home");
  const [requestOpen, setRequestOpen] = useState(false);
  const [description, setDescription] = useState("");
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [emergency, setEmergency] = useState<boolean | null>(null);
  const [cases, setCases] = useState<SupportCase[]>([]);
  const [nextCaseNumber, setNextCaseNumber] = useState(1);
  const [selectedCaseId, setSelectedCaseId] = useState<number | null>(null);
  const [guidanceMessage, setGuidanceMessage] = useState("");
  const [guidanceMessages, setGuidanceMessages] = useState<Message[]>([]);
  const [caseMessage, setCaseMessage] = useState("");
  const [notice, setNotice] = useState("");

  // Keep the active and resolved views derived from one source of truth.
  const activeCases = cases.filter((item) => item.status !== "Resolved");
  const resolvedCases = cases.filter((item) => item.status === "Resolved");
  const selectedCase = cases.find((item) => item.id === selectedCaseId);

  function showNotice(message: string) {
    setNotice(message);
    window.setTimeout(() => setNotice(""), 3800);
  }

  function handleCreateCase(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    // Mirror the UI constraints here so a direct form submit cannot exceed the case limit.
    if (activeCases.length >= 2 || emergency === null) return;

    const newCase: SupportCase = {
      id: Date.now(),
      caseNumber: nextCaseNumber,
      description: description.trim(),
      tags: selectedTags,
      emergency,
      status: "Awaiting acceptance",
      // Attachments are intentionally absent until the accepted case chat is available.
      attachments: [],
      createdAt: new Date().toISOString(),
      messages: [],
    };

    setCases((current) => [...current, newCase]);
    setNextCaseNumber((current) => current + 1);
    setDescription("");
    setSelectedTags([]);
    setEmergency(null);
    setRequestOpen(false);
    setView("cases");
    showNotice(`Case ${newCase.caseNumber} submitted in this preview.`);
  }

  function handleResolveCase(id: number) {
    // Resolution moves a case into history without deleting its conversation data.
    setCases((current) =>
      current.map((item) =>
        item.id === id
          ? {
              ...item,
              status: "Resolved",
              resolvedAt: new Date().toISOString(),
            }
          : item,
      ),
    );
    if (selectedCaseId === id) {
      setSelectedCaseId(null);
      setView("cases");
    }
    showNotice("Case moved to History in this preview.");
  }

  function openCase(item: SupportCase) {
    // Pending cases stay locked until a committee member accepts them.
    if (item.status !== "In progress") {
      showNotice("Your case will be opened soon. Chat unlocks after acceptance.");
      return;
    }
    setSelectedCaseId(item.id);
    setView("case-chat");
  }

  function previewCaseAcceptance(id: number) {
    // This local transition lets the prototype demonstrate the accepted-case flow.
    setCases((current) =>
      current.map((item) =>
        item.id === id
          ? {
              ...item,
              status: "In progress",
              assignedMember: "Committee member",
              messages: [
                ...item.messages,
                {
                  id: Date.now(),
                  author: "Committee",
                  text: "Hi, I'm a committee member. Please tell me more about your issue.",
                  time: timeNow(),
                },
              ],
            }
          : item,
      ),
    );
    setSelectedCaseId(id);
    setView("case-chat");
    showNotice("Case acceptance simulated for this frontend preview.");
  }

  function sendGuidanceMessage(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const text = guidanceMessage.trim();
    if (!text) return;
    // Guidance conversations remain separate from formal case conversations.
    setGuidanceMessages((current) => [
      ...current,
      { id: Date.now(), author: "You", text, time: timeNow() },
    ]);
    setGuidanceMessage("");
  }

  function sendCaseMessage(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const text = caseMessage.trim();
    if (!text || !selectedCase) return;
    // Update only the case currently open in the student's workspace.
    setCases((current) =>
      current.map((item) =>
        item.id === selectedCase.id
          ? {
              ...item,
              messages: [
                ...item.messages,
                { id: Date.now(), author: "You", text, time: timeNow() },
              ],
            }
          : item,
      ),
    );
    setCaseMessage("");
  }

  function toggleTag(tag: string) {
    // Treat tags as a set so repeated clicks add or remove a category.
    setSelectedTags((current) =>
      current.includes(tag)
        ? current.filter((item) => item !== tag)
        : [...current, tag],
    );
  }

  function navigate(nextView: View) {
    setView(nextView);
    // A view change should not leave an unrelated toast over the destination.
    setNotice("");
  }

  async function handleSignOut() {
    try {
      await onSignOut();
    } catch (signOutError: unknown) {
      // Keep sign-out failures visible instead of silently leaving the user unsure.
      showNotice(
        signOutError instanceof Error
          ? signOutError.message
          : "Could not sign out. Please try again.",
      );
    }
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <button
          className="brand brand-button"
          onClick={() => navigate("home")}
          aria-label="CampusCare home"
        >
          <span className="brand-mark">C</span>
          <span>CampusCare</span>
        </button>
        <div className="sidebar-label">STUDENT SPACE</div>
        <nav className="side-nav" aria-label="Student navigation">
          <NavButton active={view === "home"} label="Home" mark="⌂" onClick={() => navigate("home")} />
          <NavButton
            active={view === "cases" || view === "case-chat"}
            label="My Cases"
            mark="▤"
            count={activeCases.length}
            onClick={() => navigate("cases")}
          />
          <NavButton active={view === "guidance"} label="Guidance Desk" mark="○" onClick={() => navigate("guidance")} />
          <NavButton active={view === "history"} label="History" mark="◷" onClick={() => navigate("history")} />
        </nav>
        <div className="sidebar-bottom">
          <div className="profile-chip">
            <span className="avatar">S</span>
            <span>
              <strong>Student preview</strong>
              <small>{user.email ?? "Google account"}</small>
            </span>
          </div>
          <button className="logout-button" onClick={handleSignOut}>
            <span aria-hidden="true">↗</span> Log out
          </button>
        </div>
      </aside>

      <main className="main-area">
        <div className="preview-banner">
          <span className="preview-dot" />
          Frontend preview · Your activity is stored only in this browser session
        </div>
        {notice && (
          <div className="toast" role="status">
            {notice}
            <button onClick={() => setNotice("")} aria-label="Dismiss">×</button>
          </div>
        )}
        {view === "home" && (
          <DashboardPage
            activeCases={activeCases}
            onCreate={() => setRequestOpen(true)}
            onGuidance={() => navigate("guidance")}
            onCases={() => navigate("cases")}
            onOpenCase={openCase}
            onResolve={handleResolveCase}
            onPreviewAccept={previewCaseAcceptance}
          />
        )}
        {view === "cases" && (
          <CasesPage
            cases={activeCases}
            onCreate={() => setRequestOpen(true)}
            onOpenCase={openCase}
            onResolve={handleResolveCase}
            onPreviewAccept={previewCaseAcceptance}
          />
        )}
        {view === "history" && <HistoryPage cases={resolvedCases} />}
        {view === "guidance" && (
          <GuidancePage
            messages={guidanceMessages}
            value={guidanceMessage}
            onChange={setGuidanceMessage}
            onSubmit={sendGuidanceMessage}
          />
        )}
        {view === "case-chat" && selectedCase && (
          <CaseChatPage
            supportCase={selectedCase}
            value={caseMessage}
            onChange={setCaseMessage}
            onSubmit={sendCaseMessage}
            onBack={() => navigate("cases")}
            onResolve={() => handleResolveCase(selectedCase.id)}
          />
        )}
      </main>

      {requestOpen && (
        <RequestFormModal
          description={description}
          selectedTags={selectedTags}
          emergency={emergency}
          onDescriptionChange={setDescription}
          onToggleTag={toggleTag}
          onEmergencyChange={setEmergency}
          onClose={() => setRequestOpen(false)}
          onSubmit={handleCreateCase}
          onOpenGuidance={() => {
            setRequestOpen(false);
            navigate("guidance");
          }}
        />
      )}
    </div>
  );
}
