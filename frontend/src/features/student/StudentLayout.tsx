import { Outlet } from "react-router-dom";
import { UserCircle2 } from "lucide-react";
import { useSupport } from "../../context/SupportContext";
import SidebarLayout from "../../shared/components/SidebarLayout";
import type { NavItem } from "../../shared/components/SidebarLayout";

export default function StudentLayout() {
  const { studentProfile, studentActiveCases } = useSupport();

  const navItems: NavItem[] = [
    {
      to: "/student",
      label: "Home",
      icon: "⌂",
      end: true,
    },
    {
      to: "/student/cases",
      label: "My Cases",
      icon: "▤",
      badge: studentActiveCases.length,
    },
    {
      to: "/student/guidance",
      label: "Guidance Desk",
      icon: "○",
    },
    {
      to: "/student/history",
      label: "History",
      icon: "◷",
    },
    {
      to: "/student/profile",
      label: "Profile",
      icon: <UserCircle2 size={16} />,
    },
  ];

  return (
    <SidebarLayout
      roleLabel="STUDENT SPACE"
      userName={studentProfile.fullName}
      userEmail={studentProfile.email}
      navItems={navItems}
    >
      <Outlet />
    </SidebarLayout>
  );
}
