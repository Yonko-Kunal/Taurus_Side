"use client";

import { useState } from "react";
import { motion } from "motion/react";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import { themeConfig } from "@/config/theme";
import { Sidebar } from "@/components/dashboard/sidebar";
import { MobileSidebarContent } from "@/components/dashboard/mobile-sidebar-content";
import { TopHeader } from "@/components/dashboard/top-header";
import { RightSchedulePanel } from "@/components/dashboard/right-schedule-panel";

export function TaurusDashboard() {
  const [activeNavId, setActiveNavId] = useState<string>("dashboard");
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState<boolean>(false);
  const [mobileNavOpen, setMobileNavOpen] = useState<boolean>(false);
  const [globalSearch, setGlobalSearch] = useState<string>("");

  return (
    <div
      className="flex min-h-dvh w-full overflow-x-hidden xl:h-dvh xl:overflow-hidden"
      style={{ backgroundColor: themeConfig.colors.surface.canvas }}
    >
      {/* Desktop Sidebar (xl & 2xl) */}
      <Sidebar
        activeItemId={activeNavId}
        onSelectItem={setActiveNavId}
        isCollapsed={isSidebarCollapsed}
        onToggleCollapse={() => setIsSidebarCollapsed((prev) => !prev)}
        onViewAllTeam={() => setActiveNavId("employee")}
      />

      {/* Mobile / Tablet Navigation Drawer (< xl) */}
      <Sheet open={mobileNavOpen} onOpenChange={setMobileNavOpen}>
        <SheetContent side="left" className="w-72 p-0">
          <SheetTitle className="sr-only">Navigation Menu</SheetTitle>
          <MobileSidebarContent
            activeItemId={activeNavId}
            onSelectItem={(id) => {
              setActiveNavId(id);
              setMobileNavOpen(false);
            }}
          />
        </SheetContent>
      </Sheet>

      {/* Main Column: Header + Workspace Shell */}
      <div className="flex min-w-0 flex-1 flex-col">
        <TopHeader
          searchQuery={globalSearch}
          onSearchChange={setGlobalSearch}
          onOpenMobileNav={() => setMobileNavOpen(true)}
          onBackClick={() => setActiveNavId("dashboard")}
        />

        <main className="flex flex-1 flex-col gap-3 p-3 xl:min-h-0 xl:flex-row xl:gap-4 xl:p-4 2xl:gap-5 2xl:p-5">
          {/* Center Workspace Card */}
          <motion.section
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.24, ease: "easeOut" }}
            aria-label="Workspace Content"
            className="min-h-[380px] min-w-0 flex-1 rounded-2xl border xl:min-h-0"
            style={{
              backgroundColor: themeConfig.colors.surface.card,
              borderColor: themeConfig.colors.border.subtle,
            }}
          />

          {/* Right Schedule & Team Logs Panel */}
          <motion.div
            initial={{ opacity: 0, x: 8 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.28, ease: "easeOut" }}
            className="taurus-scroll shrink-0 xl:overflow-y-auto"
          >
            <RightSchedulePanel />
          </motion.div>
        </main>
      </div>
    </div>
  );
}
