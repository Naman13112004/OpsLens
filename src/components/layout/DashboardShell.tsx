"use client";

import { useState } from "react";
import { Sidebar } from "@/components/layout/Sidebar";
import { Header } from "@/components/layout/Header";
import { MobileNav } from "@/components/layout/MobileNav";
import { TooltipProvider } from "@/components/ui/tooltip";
import type { Role } from "@prisma/client";

interface DashboardShellProps {
  name: string;
  email: string;
  role: Role;
  avatarUrl?: string | null;
  children: React.ReactNode;
}

export function DashboardShell({
  name,
  email,
  role,
  avatarUrl,
  children,
}: DashboardShellProps) {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  return (
    <TooltipProvider>
      <div className="flex h-screen overflow-hidden bg-background">
        {/* Desktop Sidebar */}
        <Sidebar
          role={role}
          collapsed={sidebarCollapsed}
          onCollapse={setSidebarCollapsed}
        />

        {/* Mobile Nav Drawer */}
        <MobileNav
          role={role}
          open={mobileNavOpen}
          onClose={() => setMobileNavOpen(false)}
        />

        {/* Main content area */}
        <div className="flex flex-col flex-1 min-w-0 overflow-hidden">
          <Header
            name={name}
            email={email}
            role={role}
            avatarUrl={avatarUrl}
            onMobileMenuOpen={() => setMobileNavOpen(true)}
          />
          <main
            className="flex-1 overflow-y-auto p-4 md:p-6 lg:p-8"
            id="main-content"
          >
            {children}
          </main>
        </div>
      </div>
    </TooltipProvider>
  );
}
