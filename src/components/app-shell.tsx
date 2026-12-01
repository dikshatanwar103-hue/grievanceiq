import { useState } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import {
  Activity,
  ClipboardList,
  Database,
  FlaskConical,
  GitBranch,
  LayoutDashboard,
  Menu,
  Search,
  ShieldCheck,
  X,
} from "lucide-react";

import { Button } from "@/components/ui/button";

const navItems = [
  { to: "/", label: "Dashboard", icon: LayoutDashboard },
  { to: "/complaints", label: "Complaint explorer", icon: Search },
  { to: "/root-cause", label: "Root-cause intelligence", icon: GitBranch },
  { to: "/prevention", label: "Prevention tracker", icon: ClipboardList },
  { to: "/sandbox", label: "Live ingestion sandbox", icon: FlaskConical },
] as const;

const pageDetails: Record<string, { title: string; subtitle: string }> = {
  "/": { title: "Dashboard", subtitle: "Service signals and preventive work" },
  "/complaints": { title: "Complaint explorer", subtitle: "Review and filter incoming feedback" },
  "/root-cause": { title: "Root-cause intelligence", subtitle: "Review patterns before taking action" },
  "/prevention": { title: "Prevention tracker", subtitle: "Track actions created by your team" },
  "/sandbox": { title: "Live ingestion sandbox", subtitle: "Prepare a complaint for future analysis" },
};

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const page = pageDetails[pathname] ?? pageDetails["/"] ?? {
    title: "GrievanceIQ",
    subtitle: "Grievance intelligence workspace",
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      <aside
        aria-label="Main navigation"
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-sidebar-border bg-sidebar text-sidebar-foreground transition-transform duration-200 md:translate-x-0 ${
          mobileNavOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex h-20 items-center justify-between border-b border-sidebar-border px-5">
          <Link to="/" className="flex min-w-0 items-center gap-3" onClick={() => setMobileNavOpen(false)}>
            <span className="grid size-10 shrink-0 place-items-center rounded-md bg-sidebar-primary text-sidebar-primary-foreground">
              <ShieldCheck className="size-5" aria-hidden="true" />
            </span>
            <span className="min-w-0">
              <span className="block truncate text-base font-semibold leading-5">GrievanceIQ</span>
              <span className="mt-1 block text-[11px] leading-4 text-sidebar-foreground/65">
                Don't Just Resolve Complaints.
              </span>
            </span>
          </Link>
          <Button
            variant="ghost"
            size="icon"
            className="text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-foreground md:hidden"
            aria-label="Close navigation"
            onClick={() => setMobileNavOpen(false)}
          >
            <X aria-hidden="true" />
          </Button>
        </div>

        <div className="px-4 pt-7">
          <p className="px-3 text-[10px] font-semibold uppercase tracking-[0.12em] text-sidebar-foreground/50">
            Workspace
          </p>
          <nav className="mt-3 space-y-1">
            {navItems.map((item) => {
              const active = pathname === item.to;
              const Icon = item.icon;
              return (
                <Button
                  key={item.to}
                  asChild
                  variant="ghost"
                  className={`h-10 w-full justify-start gap-3 rounded-md px-3 text-sm font-medium text-sidebar-foreground/75 hover:bg-sidebar-accent hover:text-sidebar-foreground ${
                    active ? "bg-sidebar-accent text-sidebar-primary" : ""
                  }`}
                >
                  <Link to={item.to} onClick={() => setMobileNavOpen(false)}>
                    <Icon className="size-4 shrink-0" aria-hidden="true" />
                    <span className="truncate">{item.label}</span>
                  </Link>
                </Button>
              );
            })}
          </nav>
        </div>

        <div className="mt-auto p-4">
          <div className="rounded-md border border-sidebar-border bg-sidebar-accent/70 p-3.5">
            <div className="flex items-center gap-2 text-xs font-medium text-sidebar-foreground">
              <Database className="size-3.5 text-sidebar-primary" aria-hidden="true" />
              Data connection
            </div>
            <p className="mt-2 text-xs leading-5 text-sidebar-foreground/60">
              No source connected
            </p>
            <div className="mt-3 flex items-center gap-2 border-t border-sidebar-border pt-3 text-[11px] text-sidebar-foreground/55">
              <Activity className="size-3.5" aria-hidden="true" />
              Frontend preview
            </div>
          </div>
          <p className="mt-4 px-1 text-[10px] leading-4 text-sidebar-foreground/40">
            Don't Just Resolve Complaints. Prevent Them.
          </p>
        </div>
      </aside>

      <div className="min-h-screen md:pl-64">
        <header className="sticky top-0 z-30 flex min-h-20 items-center justify-between gap-4 border-b border-border bg-background/95 px-4 backdrop-blur sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <Button
              variant="outline"
              size="icon"
              className="shrink-0 md:hidden"
              aria-label={mobileNavOpen ? "Close navigation" : "Open navigation"}
              aria-expanded={mobileNavOpen}
              onClick={() => setMobileNavOpen((open) => !open)}
            >
              {mobileNavOpen ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
            </Button>
            <div className="min-w-0">
              <p className="text-xs font-medium text-muted-foreground">GrievanceIQ / Workspace</p>
              <h1 className="mt-0.5 truncate text-lg font-semibold leading-6 text-foreground">
                {page.title}
              </h1>
              <p className="hidden text-xs text-muted-foreground sm:block">{page.subtitle}</p>
            </div>
          </div>
          <div className="hidden shrink-0 items-center gap-2 rounded-md border border-border bg-card px-3 py-2 text-xs text-muted-foreground sm:flex">
            <Database className="size-3.5 text-status-amber" aria-hidden="true" />
            <span>Awaiting data connection</span>
          </div>
        </header>
        <main className="mx-auto w-full max-w-[1600px] px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
          {children}
        </main>
      </div>
    </div>
  );
}