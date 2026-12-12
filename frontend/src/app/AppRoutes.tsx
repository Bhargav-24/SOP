import { Navigate, Outlet, Route, Routes } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import LoginPage from "../features/auth/LoginPage";
import CommitteeLayout from "../features/committee/CommitteeLayout";
import CommitteeBadgesPage from "../features/committee/pages/CommitteeBadgesPage";
import CommitteeCaseChatPage from "../features/committee/pages/CommitteeCaseChatPage";
import CommitteeCaseReviewPage from "../features/committee/pages/CommitteeCaseReviewPage";
import CommitteeDashboardPage from "../features/committee/pages/CommitteeDashboardPage";
import CommitteeGuidancePage from "../features/committee/pages/CommitteeGuidancePage";
import CommitteeProfilePage from "../features/committee/pages/CommitteeProfilePage";
import LandingPage from "../features/landing/LandingPage";
import StudentLayout from "../features/student/StudentLayout";
import StudentCaseDetailsPage from "../features/student/pages/StudentCaseDetailsPage";
import StudentDashboardPage from "../features/student/pages/StudentDashboardPage";
import StudentGuidancePage from "../features/student/pages/StudentGuidancePage";
import StudentHistoryPage from "../features/student/pages/StudentHistoryPage";
import StudentMyCasesPage from "../features/student/pages/StudentMyCasesPage";
import StudentProfilePage from "../features/student/pages/StudentProfilePage";
import type { UserRole } from "../types/support";

function RoleProtectedRoute({ requiredRole: _requiredRole }: { requiredRole: UserRole }) {
  const { isLoading } = useAuth();

  if (isLoading) {
    return (
      <main className="app-loading-screen" role="status">
        Checking session…
      </main>
    );
  }

  // TEMPORARY UI PREVIEW: bypasses auth redirect so /student and /committee can be inspected directly.
  return <Outlet />;
}

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/login" element={<LoginPage />} />

      <Route element={<RoleProtectedRoute requiredRole="student" />}>
        <Route path="/student" element={<StudentLayout />}>
          <Route index element={<StudentDashboardPage />} />
          <Route path="cases" element={<StudentMyCasesPage />} />
          <Route path="cases/:caseId" element={<StudentCaseDetailsPage />} />
          <Route path="guidance" element={<StudentGuidancePage />} />
          <Route path="history" element={<StudentHistoryPage />} />
          <Route path="profile" element={<StudentProfilePage />} />
        </Route>
      </Route>

      <Route element={<RoleProtectedRoute requiredRole="committee" />}>
        <Route path="/committee" element={<CommitteeLayout />}>
          <Route index element={<CommitteeDashboardPage />} />
          <Route path="cases/:caseId/review" element={<CommitteeCaseReviewPage />} />
          <Route path="cases/:caseId" element={<CommitteeCaseChatPage />} />
          <Route path="guidance" element={<CommitteeGuidancePage />} />
          <Route path="badges" element={<CommitteeBadgesPage />} />
          <Route path="profile" element={<CommitteeProfilePage />} />
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
