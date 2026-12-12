import { Outlet } from "react-router-dom";
import {
  Award,
  LayoutDashboard,
  MessageCircleHeart,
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
      icon: <LayoutDashboard size={18} />,
      badge: requestQueue.length,
      end: true,
    },
    {
      to: "/committee/guidance",
      label: "Guidance Desk",
      icon: <MessageCircleHeart size={18} />,
    },
    {
      to: "/committee/profile",
      label: "Profile",
      icon: <UserCircle2 size={18} />,
    },
    {
      to: "/committee/badges",
      label: "Recognition / Badges",
      icon: <Award size={18} />,
    },
  ];

  return (
    <SidebarLayout
      roleLabel="COMMITTEE PORTAL"
      userName={committeeProfile.fullName}
      userEmail={committeeProfile.email}
      navItems={navItems}
      guidancePath="/committee/guidance"
      showGuidanceShortcut={true}
    >
      <Outlet />
    </SidebarLayout>
  );
}
