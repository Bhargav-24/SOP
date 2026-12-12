import { useState } from "react";
import type { FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { Award, Lock, LogOut, Pencil, Save, X } from "lucide-react";
import { useAuth } from "../../../context/AuthContext";
import { useSupport } from "../../../context/SupportContext";
import PageHeader from "../../../shared/components/PageHeader";
import { computeBadgeMilestones } from "../../../utils/caseHelpers";
import { getInitials } from "../../../utils/formatters";

export default function CommitteeProfilePage() {
  const { signOut } = useAuth();
  const {
    committeeProfile,
    committeeHandlingCase,
    studentsHelpedCount,
    updateCommitteeProfile,
  } = useSupport();
  const navigate = useNavigate();

  const [editing, setEditing] = useState(false);
  const [fullName, setFullName] = useState(committeeProfile.fullName);
  const [department, setDepartment] = useState(committeeProfile.department);

  const badges = computeBadgeMilestones(studentsHelpedCount);

  function startEdit() {
    setFullName(committeeProfile.fullName);
    setDepartment(committeeProfile.department);
    setEditing(true);
  }

  function handleSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!fullName.trim()) return;
    updateCommitteeProfile({
      fullName: fullName.trim(),
      department: department.trim(),
    });
    setEditing(false);
  }

  async function handleLogout() {
    await signOut();
    navigate("/login", { replace: true });
  }

  return (
    <div className="page-stack">
      <PageHeader
        eyebrow="COORDINATOR ACCOUNT"
        title="Committee Profile"
        description="Manage your committee details and view your active coordination status and recognition milestones."
      />

      <section className="surface-card profile-card">
        <div className="profile-banner-row">
          <div className="profile-identity">
            <div className="avatar-circle avatar-lg">
              {getInitials(committeeProfile.fullName)}
            </div>
            <div>
              <h2>{committeeProfile.fullName}</h2>
              <p>{committeeProfile.email}</p>
              <span className="role-pill">Role: Committee Member</span>
            </div>
          </div>

          <div className="profile-header-actions">
            {!editing && (
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={startEdit}
              >
                <Pencil size={15} />
                Edit Profile
              </button>
            )}
            <button
              type="button"
              className="btn btn-outline btn-sm"
              onClick={handleLogout}
            >
              <LogOut size={15} />
              Logout
            </button>
          </div>
        </div>

        <form className="profile-form-grid" onSubmit={handleSave}>
          <div className="field-group">
            <label htmlFor="cm-fullname">Full Name</label>
            <input
              id="cm-fullname"
              type="text"
              value={editing ? fullName : committeeProfile.fullName}
              onChange={(e) => setFullName(e.target.value)}
              disabled={!editing}
              required
            />
          </div>

          <div className="field-group">
            <label htmlFor="cm-email">
              College Email <Lock size={12} className="inline-lock" />
            </label>
            <input
              id="cm-email"
              type="email"
              value={committeeProfile.email}
              readOnly
              disabled
            />
          </div>

          <div className="field-group">
            <label htmlFor="cm-dept">Department</label>
            <input
              id="cm-dept"
              type="text"
              value={editing ? department : committeeProfile.department}
              onChange={(e) => setDepartment(e.target.value)}
              disabled={!editing}
            />
          </div>

          <div className="field-group">
            <label htmlFor="cm-role">
              Role <Lock size={12} className="inline-lock" />
            </label>
            <input
              id="cm-role"
              type="text"
              value="Committee Member"
              readOnly
              disabled
            />
          </div>

          <div className="field-group">
            <label htmlFor="cm-helped">Students Helped</label>
            <input
              id="cm-helped"
              type="text"
              value={String(studentsHelpedCount)}
              readOnly
              disabled
            />
          </div>

          <div className="field-group">
            <label htmlFor="cm-handling">Currently Handling Status</label>
            <input
              id="cm-handling"
              type="text"
              value={
                committeeHandlingCase
                  ? `Active — Case ${committeeHandlingCase.caseNumber} (${committeeHandlingCase.uniqueCaseId})`
                  : "Available (0 / 1 active case)"
              }
              readOnly
              disabled
            />
          </div>

          {editing && (
            <div className="profile-edit-actions">
              <button
                type="button"
                className="btn btn-outline"
                onClick={() => setEditing(false)}
              >
                <X size={15} />
                Cancel
              </button>
              <button type="submit" className="btn btn-primary">
                <Save size={15} />
                Save Changes
              </button>
            </div>
          )}
        </form>

        <div className="profile-badges-summary">
          <div className="section-subhead">
            <h3>Recognition Badges</h3>
            <button
              type="button"
              className="text-link-btn"
              onClick={() => navigate("/committee/badges")}
            >
              View all milestones
            </button>
          </div>
          <div className="profile-badges-row">
            {badges.map((b) => (
              <div
                key={b.tier}
                className={`mini-badge-pill ${b.earned ? "earned" : "locked"}`}
              >
                <Award size={14} />
                <span>
                  {b.title} ({b.milestone})
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
