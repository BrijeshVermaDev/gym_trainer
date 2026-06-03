"use client";

import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useGetUnreadCount } from "@/features/notifications/useNotifications";
import { useTheme } from "@/hooks/useTheme";
import { cn } from "@/lib/utils";
import { useAuthStore } from "@/stores/authStore";
import {
  Activity,
  Bell,
  ChevronRight,
  CreditCard,
  Dumbbell,
  LayoutDashboard,
  LogOut,
  Menu,
  Moon,
  Sun,
  Users,
  X,
} from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import type { ReactNode } from "react";

const NAV_ITEMS = [
  {
    to: "/dashboard",
    label: "Dashboard",
    icon: LayoutDashboard,
    roles: ["admin", "user"],
  },
  {
    to: "/trainer",
    label: "AI Trainer",
    icon: Dumbbell,
    roles: ["admin", "user"],
    proOnly: true,
  },
  {
    to: "/subscription",
    label: "Subscription",
    icon: CreditCard,
    roles: ["admin", "user"],
  },
  { to: "/admin", label: "Admin Panel", icon: Users, roles: ["ADMIN"] },
] as const;

function NavItem({
  to,
  label,
  icon: Icon,
  isActive,
  isPro,
  collapsed,
}: {
  to: string;
  label: string;
  icon: React.ElementType;
  isActive: boolean;
  isPro?: boolean;
  collapsed: boolean;
}) {
  return (
    <Link
      href={to}
      data-ocid={`nav.${label.toLowerCase().replace(/ /g, "_")}.link`}
      className={cn(
        "group flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-smooth",
        isActive
          ? "bg-primary/15 text-primary glow-cyan"
          : "text-muted-foreground hover:bg-muted hover:text-foreground",
      )}
    >
      <Icon
        className={cn(
          "h-5 w-5 shrink-0",
          isActive
            ? "text-primary"
            : "text-muted-foreground group-hover:text-foreground",
        )}
      />
      {!collapsed && <span className="flex-1 truncate">{label}</span>}
      {!collapsed && isPro && (
        <Badge
          variant="secondary"
          className="h-5 px-1.5 text-[10px] font-semibold uppercase tracking-wide"
        >
          PRO
        </Badge>
      )}
      {!collapsed && isActive && (
        <ChevronRight className="h-4 w-4 text-primary/60" />
      )}
    </Link>
  );
}

export function BaseLayout({ children }: { children: ReactNode }) {
  const router = useRouter();
  const { currentUser, isPaidPlan, logout } = useAuthStore();
  const { theme, toggleTheme } = useTheme();
  const pathname = usePathname();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const { data: unreadCount } = useGetUnreadCount();
  const visibleItems = NAV_ITEMS.filter((item) =>
    currentUser
      ? (item.roles as readonly string[]).includes(currentUser.role)
      : false,
  );

  const initials =
    currentUser?.name
      ?.split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2) ?? "U";

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      {/* Mobile sidebar overlay */}
      {sidebarOpen && (
        <div
          role="button"
          aria-label="Close sidebar"
          tabIndex={0}
          className="fixed inset-0 z-40 bg-black/60 lg:hidden"
          onClick={() => setSidebarOpen(false)}
          onKeyDown={(e) =>
            (e.key === "Enter" || e.key === " ") && setSidebarOpen(false)
          }
        />
      )}

      {/* Sidebar */}
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex flex-col bg-card border-r border-border transition-smooth lg:relative lg:z-auto",
          sidebarCollapsed ? "w-16" : "w-64",
          sidebarOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0",
        )}
      >
        {/* Brand */}
        <div
          className={cn(
            "flex h-16 items-center border-b border-border px-4",
            sidebarCollapsed ? "justify-center" : "gap-3",
          )}
        >
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary">
            <Activity className="h-5 w-5 text-primary-foreground" />
          </div>
          {!sidebarCollapsed && (
            <div className="min-w-0">
              <p className="font-display text-sm font-bold text-foreground truncate">
                GymTrainer
              </p>
              <p className="text-[10px] text-muted-foreground">AI Powered</p>
            </div>
          )}
        </div>

        {/* Plan badge */}
        {!sidebarCollapsed && (
          <div className="px-4 pt-3 pb-1">
            <Badge
              variant={isPaidPlan ? "secondary" : "default"}
              className={cn(
                "w-full justify-center py-1 text-xs font-semibold uppercase tracking-wider",
                isPaidPlan && "glow-cyan",
              )}
              data-ocid="sidebar.plan_badge"
            >
              {currentUser?.plan?.plan_name} Plan
            </Badge>
          </div>
        )}

        {/* Nav */}
        <nav className="flex-1 overflow-y-auto px-2 py-2 space-y-0.5">
          {visibleItems.map((item) => (
            <NavItem
              key={item.to}
              to={item.to}
              label={item.label}
              icon={item.icon}
              isActive={pathname.startsWith(item.to)}
              isPro={"proOnly" in item && item.proOnly && !isPaidPlan}
              collapsed={sidebarCollapsed}
            />
          ))}
        </nav>

        {/* Collapse toggle */}
        <div className="border-t border-border p-2">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            className="w-full justify-center"
            onClick={() => setSidebarCollapsed((c) => !c)}
            data-ocid="sidebar.collapse_toggle"
            aria-label={
              sidebarCollapsed ? "Expand sidebar" : "Collapse sidebar"
            }
          >
            {sidebarCollapsed ? (
              <ChevronRight className="h-4 w-4" />
            ) : (
              <X className="h-4 w-4" />
            )}
          </Button>
        </div>
      </aside>

      {/* Main area */}
      <div className="flex flex-1 flex-col overflow-hidden">
        {/* Topbar */}
        <header className="flex h-16 shrink-0 items-center justify-between border-b border-border bg-card px-4 shadow-sm">
          <div className="flex items-center gap-3">
            <Button
              type="button"
              variant="ghost"
              size="icon"
              className="lg:hidden"
              onClick={() => setSidebarOpen((o) => !o)}
              data-ocid="topbar.menu_toggle"
              aria-label="Toggle menu"
            >
              <Menu className="h-5 w-5" />
            </Button>
            <div className="hidden lg:block">
              <h1 className="font-display text-base font-semibold text-foreground">
                {visibleItems.find((i) => pathname.startsWith(i.to))?.label ??
                  "GymTrainer"}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="ghost"
              size="icon"
              onClick={toggleTheme}
              data-ocid="topbar.theme_toggle"
              aria-label="Toggle theme"
            >
              {theme === "dark" ? (
                <Sun className="h-4 w-4" />
              ) : (
                <Moon className="h-4 w-4" />
              )}
            </Button>

            <div className="relative">
              <Button
                type="button"
                variant="ghost"
                size="icon"
                aria-label="Notifications"
                data-ocid="topbar.notifications_button"
              >
                <Bell className="h-4 w-4" />
              </Button>
              {unreadCount !== undefined && unreadCount > BigInt(0) && (
                <span className="absolute -top-0.5 -right-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-bold text-primary-foreground">
                  {unreadCount > BigInt(99) ? "99+" : String(unreadCount)}
                </span>
              )}
            </div>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  type="button"
                  variant="ghost"
                  className="flex items-center gap-2 px-2"
                  data-ocid="topbar.user_menu_trigger"
                >
                  <Avatar className="h-8 w-8">
                    <AvatarFallback className="bg-primary/20 text-primary text-xs font-semibold">
                      {initials}
                    </AvatarFallback>
                  </Avatar>
                  {currentUser && (
                    <span className="hidden sm:block text-sm font-medium text-foreground max-w-[120px] truncate">
                      {currentUser.name}
                    </span>
                  )}
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-52">
                <DropdownMenuLabel>
                  <div className="flex flex-col gap-0.5">
                    <span className="font-semibold text-foreground">
                      {currentUser?.name}
                    </span>
                    <span className="text-xs text-muted-foreground font-normal">
                      {currentUser?.username}
                    </span>
                  </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  onClick={() => {
                    logout();
                    router.push("/login");
                  }}
                  className="text-destructive focus:text-destructive cursor-pointer"
                  data-ocid="topbar.logout_button"
                >
                  <LogOut className="mr-2 h-4 w-4" />
                  Sign Out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-y-auto bg-background p-4 lg:p-6">
          {children}
        </main>

        {/* Footer */}
        <footer className="shrink-0 border-t border-border bg-muted/40 px-4 py-2 flex items-center justify-center">
          <p className="text-xs text-muted-foreground">Powered by </p>
        </footer>
      </div>
    </div>
  );
}
