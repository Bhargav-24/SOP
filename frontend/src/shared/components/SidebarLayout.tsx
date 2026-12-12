import type { ReactNode } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { useSupport } from "../../context/SupportContext";
import { getInitials } from "../../utils/formatters";
import Toast from "./Toast";

export type NavItem = {
  to: string;
  label: string;
  icon: ReactNode;
  badge?: number;
  end?: boolean;
};

type SidebarLayoutProps = {
  roleLabel: string;
  userName: string;
  userEmail: string;
  navItems: NavItem[];
  guidancePath?: string;
  showGuidanceShortcut?: boolean;
  children: ReactNode;
};

export default function SidebarLayout({
  roleLabel,
  userName,
  userEmail,
  navItems,
  children,
}: SidebarLayoutProps) {
  const { signOut } = useAuth();
  const { toastMessage, dismissToast, showToast } = useSupport();
  const navigate = useNavigate();

  const homePath = navItems[0]?.to ?? "/";

  async function handleLogout() {
    try {
      await signOut();
      navigate("/", { replace: true });
    } catch {
      showToast("Could not sign out. Please try again.");
    }
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <button
          type="button"
          className="brand brand-button"
          onClick={() => navigate(homePath)}
          aria-label="CampusCare home"
        >
          <span className="brand-mark">C</span>
          <span>CampusCare</span>
        </button>

        <div className="sidebar-label">{roleLabel}</div>

        <nav className="side-nav" aria-label={`${roleLabel} navigation`}>
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                `nav-button ${isActive ? "nav-active" : ""}`
              }
            >
              <span className="nav-mark" aria-hidden="true">
                {item.icon}
              </span>
              <span>{item.label}</span>
              {typeof item.badge === "number" && item.badge > 0 && (
                <span className="nav-count">{item.badge}</span>
              )}
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-bottom">
          <div className="profile-chip">
            <span className="avatar">{getInitials(userName || userEmail || "C")}</span>
            <span>
              <strong>{userName || "CampusCare Member"}</strong>
              <small>{userEmail || "Google account"}</small>
            </span>
          </div>
          <button type="button" className="logout-button" onClick={handleLogout}>
            <span aria-hidden="true">↗</span> Log out
          </button>
        </div>
      </aside>

      <main className="main-area">
        <Toast message={toastMessage} onDismiss={dismissToast} />
        <div className="content-wrap">{children}</div>
      </main>
    </div>
  );
}
