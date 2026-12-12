import { Outlet } from "react-router-dom";
import {
  FileText,
  History,
  Home,
  MessageCircleHeart,
  UserCircle2,
} from "lucide-react";
import { useSupport } from "../../context/SupportContext";
import SidebarLayout from "../../shared/components/SidebarLayout";
import type { NavItem } from "../../shared/components/SidebarLayout";

export default function StudentLayout() {
  const { studentProfile, studentActiveCases } = useSupport();

  const navItems: NavItem[] = [
    {
      to: "/student",
      label: "Home",
      icon: <Home size={18} />,
      end: true,
    },
    {
      to: "/student/cases",
      label: "My Cases",
      icon: <FileText size={18} />,
      badge: studentActiveCases.length,
    },
    {
      to: "/student/guidance",
      label: "Guidance Desk",
      icon: <MessageCircleHeart size={18} />,
    },
    {
      to: "/student/history",
      label: "History",
      icon: <History size={18} />,
    },
    {
      to: "/student/profile",
      label: "Profile",
      icon: <UserCircle2 size={18} />,
    },
  ];

  return (
    <SidebarLayout
      roleLabel="STUDENT PORTAL"
      userName={studentProfile.fullName}
      userEmail={studentProfile.email}
      navItems={navItems}
      guidancePath="/student/guidance"
      showGuidanceShortcut={true}
    >
      <Outlet />
    </SidebarLayout>
  );
}
