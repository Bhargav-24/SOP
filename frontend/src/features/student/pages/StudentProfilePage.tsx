import { useState } from "react";
import type { FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { KeyRound, Lock, LogOut, Pencil, Save, X } from "lucide-react";
import { useAuth } from "../../../context/AuthContext";
import { useSupport } from "../../../context/SupportContext";
import PageHeader from "../../../shared/components/PageHeader";
import { getInitials } from "../../../utils/formatters";

export default function StudentProfilePage() {
  const { signOut } = useAuth();
  const { studentProfile, updateStudentProfile, showToast } = useSupport();
  const navigate = useNavigate();

  const [editing, setEditing] = useState(false);
  const [fullName, setFullName] = useState(studentProfile.fullName);
  const [studentId, setStudentId] = useState(studentProfile.studentId);
  const [department, setDepartment] = useState(studentProfile.department);
  const [course, setCourse] = useState(studentProfile.course);
  const [yearOfStudy, setYearOfStudy] = useState(studentProfile.yearOfStudy);

  function startEdit() {
    setFullName(studentProfile.fullName);
    setStudentId(studentProfile.studentId);
    setDepartment(studentProfile.department);
    setCourse(studentProfile.course);
    setYearOfStudy(studentProfile.yearOfStudy);
    setEditing(true);
  }

  function handleSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!fullName.trim() || !studentId.trim()) return;
    updateStudentProfile({
      fullName: fullName.trim(),
      studentId: studentId.trim(),
      department: department.trim(),
      course: course.trim(),
      yearOfStudy: yearOfStudy.trim(),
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
        eyebrow="ACCOUNT DETAILS"
        title="Student Profile"
        description="Manage your academic profile information. Your college email and application role are read-only."
      />

      <section className="surface-card profile-card">
        <div className="profile-banner-row">
          <div className="profile-identity">
            <div className="avatar-circle avatar-lg">
              {getInitials(studentProfile.fullName)}
            </div>
            <div>
              <h2>{studentProfile.fullName}</h2>
              <p>{studentProfile.email}</p>
              <span className="role-pill">Role: Student</span>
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
            <label htmlFor="st-fullname">Full Name</label>
            <input
              id="st-fullname"
              type="text"
              value={editing ? fullName : studentProfile.fullName}
              onChange={(e) => setFullName(e.target.value)}
              disabled={!editing}
              required
            />
          </div>

          <div className="field-group">
            <label htmlFor="st-email">
              College Email <Lock size={12} className="inline-lock" />
            </label>
            <input
              id="st-email"
              type="email"
              value={studentProfile.email}
              readOnly
              disabled
            />
          </div>

          <div className="field-group">
            <label htmlFor="st-roll">Student ID / Roll Number</label>
            <input
              id="st-roll"
              type="text"
              value={editing ? studentId : studentProfile.studentId}
              onChange={(e) => setStudentId(e.target.value)}
              disabled={!editing}
              required
            />
          </div>

          <div className="field-group">
            <label htmlFor="st-dept">Department</label>
            <input
              id="st-dept"
              type="text"
              value={editing ? department : studentProfile.department}
              onChange={(e) => setDepartment(e.target.value)}
              disabled={!editing}
            />
          </div>

          <div className="field-group">
            <label htmlFor="st-course">Course</label>
            <input
              id="st-course"
              type="text"
              value={editing ? course : studentProfile.course}
              onChange={(e) => setCourse(e.target.value)}
              disabled={!editing}
            />
          </div>

          <div className="field-group">
            <label htmlFor="st-year">Year of Study</label>
            <input
              id="st-year"
              type="text"
              value={editing ? yearOfStudy : studentProfile.yearOfStudy}
              onChange={(e) => setYearOfStudy(e.target.value)}
              disabled={!editing}
            />
          </div>

          <div className="field-group">
            <label htmlFor="st-role">
              Role <Lock size={12} className="inline-lock" />
            </label>
            <input id="st-role" type="text" value="Student" readOnly disabled />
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

        <div className="profile-security-row">
          <div>
            <strong>Authentication &amp; Password</strong>
            <p>
              Sign-in uses your university Google account. Local password changes are
              available only if enabled later by campus authentication.
            </p>
          </div>
          <button
            type="button"
            className="btn btn-outline btn-sm"
            onClick={() =>
              showToast(
                "Password management is handled by your college Google account.",
              )
            }
          >
            <KeyRound size={15} />
            Change Password
          </button>
        </div>
      </section>
    </div>
  );
}
