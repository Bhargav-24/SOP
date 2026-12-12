import { useState } from "react";
import type { ReactNode } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { LogOut, Menu, MessageCircleHeart, ShieldCheck, X } from "lucide-react";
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
  guidancePath: string;
  showGuidanceShortcut?: boolean;
  children: ReactNode;
};

export default function SidebarLayout({
  roleLabel,
  userName,
  userEmail,
  navItems,
  guidancePath,
  showGuidanceShortcut = true,
  children,
}: SidebarLayoutProps) {
  const { signOut } = useAuth();
  const { toastMessage, dismissToast, showToast } = useSupport();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  async function handleLogout() {
    try {
      await signOut();
      navigate("/login", { replace: true });
    } catch {
      showToast("Could not log out. Please try again.");
    }
  }

  return (
    <div className="app-shell">
      {/* Mobile header */}
      <header className="mobile-topbar">
        <button
          className="icon-btn"
          type="button"
          onClick={() => setMobileOpen(true)}
          aria-label="Open navigation menu"
        >
          <Menu size={20} />
        </button>
        <div className="mobile-brand">
          <span className="brand-badge">
            <ShieldCheck size={16} />
          </span>
          <span>CampusCare</span>
        </div>
        {showGuidanceShortcut && (
          <button
            className="btn btn-soft btn-sm"
            type="button"
            onClick={() => navigate(guidancePath)}
          >
            <MessageCircleHeart size={15} />
            Guidance
          </button>
        )}
      </header>

      {mobileOpen && (
        <div
          className="sidebar-overlay"
          onClick={() => setMobileOpen(false)}
          aria-hidden="true"
        />
      )}

      <aside className={`sidebar ${mobileOpen ? "sidebar-open" : ""}`}>
        <div className="sidebar-top">
          <div className="brand-lockup">
            <div className="brand-badge">
              <ShieldCheck size={18} />
            </div>
            <div>
              <strong className="brand-name">CampusCare</strong>
              <span className="brand-sub">Support Coordination</span>
            </div>
          </div>
          <button
            className="icon-btn mobile-only-close"
            type="button"
            onClick={() => setMobileOpen(false)}
            aria-label="Close navigation menu"
          >
            <X size={18} />
          </button>
        </div>

        <div className="sidebar-section-label">{roleLabel}</div>

        <nav className="sidebar-nav" aria-label={`${roleLabel} navigation`}>
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) =>
                `sidebar-link ${isActive ? "sidebar-link-active" : ""}`
              }
            >
              <span className="sidebar-link-icon">{item.icon}</span>
              <span className="sidebar-link-label">{item.label}</span>
              {typeof item.badge === "number" && item.badge > 0 && (
                <span className="sidebar-count">{item.badge}</span>
              )}
            </NavLink>
          ))}
        </nav>

        {showGuidanceShortcut && (
          <div className="sidebar-guidance-box">
            <div className="sidebar-guidance-copy">
              <strong>Need informal guidance?</strong>
              <p>Talk with a real committee member anytime.</p>
            </div>
            <button
              className="btn btn-secondary btn-full btn-sm"
              type="button"
              onClick={() => {
                setMobileOpen(false);
                navigate(guidancePath);
              }}
            >
              <MessageCircleHeart size={15} />
              Open Guidance Desk
            </button>
          </div>
        )}

        <div className="sidebar-footer">
          <div className="user-chip">
            <div className="avatar-circle">{getInitials(userName)}</div>
            <div className="user-chip-info">
              <strong>{userName}</strong>
              <span>{userEmail}</span>
            </div>
          </div>
          <button className="sidebar-logout" type="button" onClick={handleLogout}>
            <LogOut size={16} />
            <span>Logout</span>
          </button>
        </div>
      </aside>

      <main className="main-workspace">
        <div className="workspace-topbar">
          <span className="confidential-pill">
            <span className="dot-live" />
            Confidential Support Workspace
          </span>
          {showGuidanceShortcut && (
            <button
              className="btn btn-ghost btn-sm guidance-shortcut-top"
              type="button"
              onClick={() => navigate(guidancePath)}
            >
              <MessageCircleHeart size={15} />
              Guidance Desk
            </button>
          )}
        </div>

        <Toast message={toastMessage} onDismiss={dismissToast} />
        <div className="workspace-content">{children}</div>
      </main>
    </div>
  );
}
