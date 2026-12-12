import { Navigate, Outlet, Route, Routes } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import CommitteeLayout from "../features/committee/CommitteeLayout";
import CommitteeBadgesPage from "../features/committee/pages/CommitteeBadgesPage";
import CommitteeCaseChatPage from "../features/committee/pages/CommitteeCaseChatPage";
import CommitteeCaseReviewPage from "../features/committee/pages/CommitteeCaseReviewPage";
import CommitteeDashboardPage from "../features/committee/pages/CommitteeDashboardPage";
import CommitteeGuidancePage from "../features/committee/pages/CommitteeGuidancePage";
import CommitteeHistoryPage from "../features/committee/pages/CommitteeHistoryPage";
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

function RoleProtectedRoute({ requiredRole }: { requiredRole: UserRole }) {
  const { authState, isLoading } = useAuth();

  if (isLoading) {
    return (
      <main className="app-loading" role="status">
        Checking your sign-in…
      </main>
    );
  }

  if (!authState.isAuthenticated || !authState.role) {
    return <Navigate to="/" replace />;
  }

  if (authState.role !== requiredRole) {
    return (
      <Navigate
        to={authState.role === "committee" ? "/committee" : "/student"}
        replace
      />
    );
  }

  return <Outlet />;
}

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />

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
          <Route path="history" element={<CommitteeHistoryPage />} />
          <Route path="badges" element={<CommitteeBadgesPage />} />
          <Route path="profile" element={<CommitteeProfilePage />} />
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
