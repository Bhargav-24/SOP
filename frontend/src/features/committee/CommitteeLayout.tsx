import { Outlet } from "react-router-dom";
import {
  Award,
  LayoutDashboard,
  MessageCircleHeart,
  History,
  UserCircle2,
} from "lucide-react";
import { useSupport } from "../../context/SupportContext";
import SidebarLayout from "../../shared/components/SidebarLayout";
import type { NavItem } from "../../shared/components/SidebarLayout";

export default function CommitteeLayout() {
  const { committeeProfile, requestQueue } = useSupport();

  const navItems: NavItem[] = [
    {
      to: "/committee",
      label: "Dashboard",
      icon: <LayoutDashboard size={16} />,
      badge: requestQueue.length,
      end: true,
    },
    {
      to: "/committee/guidance",
      label: "Guidance Desk",
      icon: <MessageCircleHeart size={16} />,
    },
    {
      to: "/committee/history",
      label: "History",
      icon: <History size={16} />,
    },
    {
      to: "/committee/profile",
      label: "Profile",
      icon: <UserCircle2 size={16} />,
    },
    {
      to: "/committee/badges",
      label: "Recognition / Badges",
      icon: <Award size={16} />,
    },
  ];

  return (
    <SidebarLayout
      roleLabel="COMMITTEE SPACE"
      userName={committeeProfile.fullName}
      userEmail={committeeProfile.email}
      navItems={navItems}
    >
      <Outlet />
    </SidebarLayout>
  );
}
