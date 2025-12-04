"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import {
  LayoutDashboard,
  BookOpen,
  Users,
  RotateCcw,
  Tag,
  BarChart3,
  Settings,
  Bell,
  ChevronDown,
  Search,
  Clock,
  BookMarked,
  User,
} from "lucide-react";
import { Logo } from "./ui/logo";
import { notificationsApi } from "@/lib/api";
import { useSession } from "@/components/session-provider";

type NavItem = {
  name: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: string | null;
  children?: { name: string; href: string }[];
};

// Admin navigation items
const adminNavigation: NavItem[] = [
  {
    name: "Dashboard",
    href: "/dashboard/admin",
    icon: LayoutDashboard,
  },
  {
    name: "Books Management",
    href: "/dashboard/admin/books",
    icon: BookOpen,
    children: [
      { name: "All Books", href: "/dashboard/admin/books" },
      { name: "Add New Book", href: "/dashboard/admin/books?action=add" },
      { name: "Categories", href: "/dashboard/admin/catalog/genres" },
      { name: "Authors", href: "/dashboard/admin/catalog/authors" },
    ],
  },
  {
    name: "Members",
    href: "/dashboard/admin/members",
    icon: Users,
    children: [
      { name: "All Members", href: "/dashboard/admin/members" },
      { name: "Add Member", href: "/dashboard/admin/members?action=add" },
      { name: "Circulation", href: "/dashboard/admin/members?tab=circulation" },
    ],
  },
  {
    name: "Circulation",
    href: "/dashboard/admin/members?tab=circulation",
    icon: RotateCcw,
    children: [
      { name: "Issue Book", href: "/dashboard/admin/members?tab=circulation" },
      { name: "Return Book", href: "/dashboard/admin/members?tab=circulation" },
      { name: "Reservations", href: "/dashboard/admin/members?tab=requests" },
    ],
  },
  {
    name: "Catalog",
    href: "/dashboard/admin/catalog",
    icon: Tag,
    children: [
      { name: "Genres/Categories", href: "/dashboard/admin/catalog/genres" },
      { name: "Authors", href: "/dashboard/admin/catalog/authors" },
      { name: "Items/Copies", href: "/dashboard/admin/catalog/items" },
      { name: "Rack/Shelf Locations", href: "/dashboard/admin/catalog/racks" },
    ],
  },
];

const adminSecondaryNavigation: NavItem[] = [
  {
    name: "Reports & Analytics",
    href: "/dashboard/admin/reports",
    icon: BarChart3,
  },
  {
    name: "Settings",
    href: "/dashboard/admin/settings",
    icon: Settings,
  },
  {
    name: "Notifications",
    href: "/dashboard/admin/notifications",
    icon: Bell,
  },
];

// User navigation items
const userNavigation: NavItem[] = [
  {
    name: "Dashboard",
    href: "/dashboard/user",
    icon: LayoutDashboard,
  },
  {
    name: "Browse Catalog",
    href: "/dashboard/user/browse",
    icon: Search,
  },
  {
    name: "My Loans",
    href: "/dashboard/user/loans",
    icon: Clock,
  },
  {
    name: "My Reservations",
    href: "/dashboard/user/reservations",
    icon: BookMarked,
  },
];

const userSecondaryNavigation: NavItem[] = [
  {
    name: "Profile",
    href: "/dashboard/user/profile",
    icon: User,
  },
  {
    name: "Notifications",
    href: "/dashboard/user/notifications",
    icon: Bell,
  },
];

export function Sidebar() {
  const pathname = usePathname();
  const [expandedSections, setExpandedSections] = useState<string[]>([
    "Dashboard",
  ]);
  const [unreadCount, setUnreadCount] = useState<number>(0);
  const session = useSession();
  const hasFetched = useRef(false);

  const userRole = (session?.user as { role?: string })?.role || "user";
  const isAdmin = userRole === "admin";

  // Select navigation based on role
  const mainNavigation = isAdmin ? adminNavigation : userNavigation;
  const secondaryNavigation = isAdmin
    ? adminSecondaryNavigation
    : userSecondaryNavigation;

  useEffect(() => {
    const userId = session?.user?.id;
    if (!userId) return;

    // Prevent duplicate initial fetches
    if (hasFetched.current) return;
    hasFetched.current = true;

    const fetchUnreadCount = async () => {
      try {
        const response = await notificationsApi.getAll({ limit: 1 });
        setUnreadCount(response.unreadCount);
      } catch (error) {
        console.error("Error fetching notification count:", error);
      }
    };

    fetchUnreadCount();

    // Refresh count every 30 seconds
    const interval = setInterval(fetchUnreadCount, 30000);
    return () => clearInterval(interval);
  }, [session?.user?.id]);

  const toggleSection = (name: string) => {
    setExpandedSections((prev) => (prev.includes(name) ? [] : [name]));
  };

  const isActive = (href: string) => {
    const basePath = href.split("?")[0];
    if (basePath === "/dashboard/admin" || basePath === "/dashboard/user") {
      return pathname === basePath;
    }
    return pathname.startsWith(basePath);
  };

  return (
    <aside className="w-64 bg-sidebar border-r border-sidebar-border flex flex-col h-screen">
      {/* Logo */}
      <div className="p-6 border-b border-sidebar-border">
        <Link href="/dashboard" className="flex items-center gap-2">
          <div className=" flex items-center justify-center">
            <Logo className="w-10 h-10 text-sidebar-foreground" />
          </div>
          <span className="text-lg font-bold text-sidebar-foreground">
            Librarium
          </span>
        </Link>
      </div>

      {/* Main Navigation */}
      <nav className="flex-1 overflow-y-auto px-4 py-6 space-y-1">
        {mainNavigation.map((item) => {
          const isExpanded = expandedSections.includes(item.name);
          const Icon = item.icon;
          const active = isActive(item.href);

          return (
            <div key={item.name}>
              {item.children ? (
                <button
                  onClick={() => toggleSection(item.name)}
                  className={cn(
                    "w-full flex items-center justify-between px-3 py-2 rounded-md text-sm font-medium transition-colors",
                    "hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
                    active
                      ? "bg-sidebar-accent text-sidebar-accent-foreground"
                      : "text-sidebar-foreground"
                  )}
                >
                  <div className="flex items-center gap-3">
                    <Icon className="w-4 h-4" />
                    <span>{item.name}</span>
                  </div>
                  <ChevronDown
                    className={cn(
                      "w-4 h-4 transition-transform",
                      isExpanded && "rotate-180"
                    )}
                  />
                </button>
              ) : (
                <Link
                  href={item.href}
                  className={cn(
                    "w-full flex items-center justify-between px-3 py-2 rounded-md text-sm font-medium transition-colors",
                    "hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
                    active
                      ? "bg-sidebar-accent text-sidebar-accent-foreground"
                      : "text-sidebar-foreground"
                  )}
                >
                  <div className="flex items-center gap-3">
                    <Icon className="w-4 h-4" />
                    <span>{item.name}</span>
                  </div>
                </Link>
              )}

              {/* Submenu */}
              {item.children && isExpanded && (
                <div className="ml-6 mt-1 space-y-1 border-l border-sidebar-border pl-3 py-1">
                  {item.children.map((subitem) => (
                    <Link
                      key={subitem.name}
                      href={subitem.href}
                      className={cn(
                        "block px-3 py-2 rounded-md text-sm transition-colors",
                        isActive(subitem.href)
                          ? "bg-sidebar-accent text-sidebar-accent-foreground"
                          : "text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
                      )}
                    >
                      {subitem.name}
                    </Link>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </nav>

      {/* Secondary Navigation */}
      <div className="border-t border-sidebar-border px-4 py-4 space-y-1">
        {secondaryNavigation.map((item) => {
          const Icon = item.icon;
          const active = isActive(item.href);

          return (
            <Link
              key={item.name}
              href={item.href}
              className={cn(
                "flex items-center justify-between px-3 py-2 rounded-md text-sm font-medium transition-colors",
                "hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
                active
                  ? "bg-sidebar-accent text-sidebar-accent-foreground"
                  : "text-sidebar-foreground"
              )}
            >
              <div className="flex items-center gap-3">
                <Icon className="w-4 h-4" />
                <span>{item.name}</span>
              </div>
              {item.name === "Notifications" && unreadCount > 0 && (
                <span className="bg-destructive text-destructive-foreground text-xs px-2 py-0.5 rounded-full">
                  {unreadCount > 99 ? "99+" : unreadCount}
                </span>
              )}
            </Link>
          );
        })}
      </div>
    </aside>
  );
}
