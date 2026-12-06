"use client";

import Image from "next/image";
import { motion, AnimatePresence } from "motion/react";
import { ChevronLeft, ChevronRight, MoreVertical } from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { SIDEBAR_SECTIONS } from "@/config/navigation";
import { themeConfig } from "@/config/theme";
import { SidebarIcon } from "@/components/dashboard/sidebar-icons";

interface SidebarProps {
  activeItemId: string;
  onSelectItem: (id: string) => void;
  isCollapsed: boolean;
  onToggleCollapse: () => void;
  onViewAllTeam?: () => void;
}

export function Sidebar({
  activeItemId,
  onSelectItem,
  isCollapsed,
  onToggleCollapse,
  onViewAllTeam,
}: SidebarProps) {
  return (
    <motion.aside
      initial={false}
      animate={{
        width: isCollapsed ? 74 : undefined,
      }}
      transition={{ type: "spring", stiffness: 320, damping: 30 }}
      className={
        isCollapsed
          ? "relative hidden h-dvh shrink-0 flex-col border-r xl:flex"
          : "relative hidden h-dvh shrink-0 flex-col border-r xl:flex xl:w-[236px] 2xl:w-[260px]"
      }
      style={{
        backgroundColor: themeConfig.colors.surface.card,
        borderColor: themeConfig.colors.border.subtle,
      }}
      aria-label="Primary Sidebar Navigation"
    >
      {/* Top Brand Header */}
      <div
        className="flex h-14 shrink-0 items-center justify-between px-4 2xl:h-16"
      >
        <div className="flex items-center overflow-hidden">
          {isCollapsed ? (
            <div
              className={`flex size-8 items-center justify-center rounded-lg font-bold ${themeConfig.fontSize.md.className}`}
              style={{
                backgroundColor: themeConfig.colors.brand.tint,
                color: themeConfig.colors.brand.text,
              }}
            >
              T
            </div>
          ) : (
            <Image
              src="/Taurus_Logo.svg"
              alt="Taurus"
              width={82}
              height={32}
              loading="eager"
              className="h-7 w-auto object-contain 2xl:h-8"
            />
          )}
        </div>

        <motion.button
          type="button"
          onClick={onToggleCollapse}
          whileHover={{ scale: 1.06 }}
          whileTap={{ scale: 0.94 }}
          aria-label={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
          className="flex size-7 items-center justify-center rounded-md transition-colors hover:bg-black/5"
          style={{ color: themeConfig.colors.text.muted }}
        >
          <motion.span
            animate={{ rotate: isCollapsed ? 180 : 0 }}
            transition={{ duration: 0.2 }}
            className="flex items-center justify-center"
          >
            <ChevronLeft className="size-3.5" />
          </motion.span>
        </motion.button>
      </div>

      {/* Scrollable Navigation Sections */}
      <nav
        className="taurus-scroll flex-1 space-y-4 overflow-y-auto px-3 pt-1 pb-4 2xl:space-y-5"
        aria-label="Workspace Sections"
      >
        {SIDEBAR_SECTIONS.map((section) => (
          <div key={section.id} className="space-y-1">
            {!isCollapsed && (
              <div className="flex items-center justify-between px-2.5 pb-0.5">
                <span
                  className={`${themeConfig.fontSize.xxs.className} font-semibold tracking-wider uppercase`}
                  style={{ color: themeConfig.colors.text.muted }}
                >
                  {section.title}
                </span>
                {section.actionLabel && (
                  <button
                    type="button"
                    onClick={onViewAllTeam}
                    className={`inline-flex items-center gap-0.5 font-medium transition-opacity hover:opacity-80 ${themeConfig.fontSize.xs.className}`}
                    style={{ color: themeConfig.colors.brand.text }}
                  >
                    <span>{section.actionLabel}</span>
                    <ChevronRight className="size-3" />
                  </button>
                )}
              </div>
            )}

            <ul className="space-y-0.5">
              {section.items.map((item) => {
                const isActive = item.id === activeItemId;

                const buttonContent = (
                  <motion.button
                    type="button"
                    onClick={() => onSelectItem(item.id)}
                    whileHover={{ x: isCollapsed ? 0 : 2 }}
                    whileTap={{ scale: 0.985 }}
                    className={`relative flex w-full items-center rounded-lg transition-colors ${
                      isCollapsed
                        ? "justify-center px-2 py-2"
                        : "gap-2.5 px-2.5 py-2 2xl:py-2.5"
                    } ${themeConfig.fontSize.md.className}`}
                    style={{
                      color: isActive
                        ? themeConfig.colors.brand.text
                        : themeConfig.colors.text.secondary,
                      fontWeight: isActive ? 500 : 400,
                    }}
                    aria-current={isActive ? "page" : undefined}
                  >
                    {isActive && (
                      <motion.span
                        layoutId="sidebar-active-pill"
                        transition={{
                          type: "spring",
                          stiffness: 380,
                          damping: 32,
                        }}
                        className="absolute inset-0 rounded-lg"
                        style={{
                          backgroundColor: themeConfig.colors.brand.tint,
                        }}
                        aria-hidden="true"
                      />
                    )}
                    <span className="relative z-10 flex shrink-0 items-center justify-center">
                      <SidebarIcon name={item.icon} className="size-4" />
                    </span>
                    <AnimatePresence initial={false}>
                      {!isCollapsed && (
                        <motion.span
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          exit={{ opacity: 0 }}
                          transition={{ duration: 0.15 }}
                          className="relative z-10 truncate text-left"
                        >
                          {item.label}
                        </motion.span>
                      )}
                    </AnimatePresence>
                  </motion.button>
                );

                return (
                  <li key={item.id}>
                    {isCollapsed ? (
                      <Tooltip>
                        <TooltipTrigger render={buttonContent} />
                        <TooltipContent side="right">
                          <span className={themeConfig.fontSize.xs.className}>
                            {item.label}
                          </span>
                        </TooltipContent>
                      </Tooltip>
                    ) : (
                      buttonContent
                    )}
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      {/* Pinned Bottom User Profile Card (John Doe / HR Admin) */}
      <div
        className="shrink-0 border-t px-3 py-2.5 2xl:px-3.5 2xl:py-3"
        style={{
          backgroundColor: themeConfig.colors.surface.sidebarFooter,
          borderColor: themeConfig.colors.border.subtle,
        }}
      >
        <div
          className={`flex items-center ${
            isCollapsed ? "justify-center" : "justify-between gap-2"
          }`}
        >
          <div className="flex min-w-0 items-center gap-2.5">
            <Avatar className="size-8 shrink-0 2xl:size-9">
              <AvatarFallback
                className={`${themeConfig.fontSize.xs.className} font-semibold`}
                style={{
                  backgroundColor: themeConfig.colors.brand.primary,
                  color: themeConfig.colors.text.inverse,
                }}
              >
                JD
              </AvatarFallback>
            </Avatar>

            {!isCollapsed && (
              <div className="min-w-0 leading-tight">
                <p
                  className={`truncate font-semibold ${themeConfig.fontSize.md.className}`}
                  style={{ color: themeConfig.colors.text.primary }}
                >
                  John Doe
                </p>
                <p
                  className={`truncate ${themeConfig.fontSize.xs.className}`}
                  style={{ color: themeConfig.colors.text.muted }}
                >
                  HR Admin
                </p>
              </div>
            )}
          </div>

          {!isCollapsed && (
            <DropdownMenu>
              <DropdownMenuTrigger
                render={
                  <button
                    type="button"
                    aria-label="Account options for John Doe"
                    className="flex size-7 shrink-0 items-center justify-center rounded-md transition-colors hover:bg-black/5"
                    style={{ color: themeConfig.colors.text.muted }}
                  />
                }
              >
                <MoreVertical className="size-4" />
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" side="top" className="w-44">
                <DropdownMenuLabel className={themeConfig.fontSize.xs.className}>
                  HR Admin Account
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem className={themeConfig.fontSize.sm.className}>
                  View Profile
                </DropdownMenuItem>
                <DropdownMenuItem className={themeConfig.fontSize.sm.className}>
                  Switch Workspace
                </DropdownMenuItem>
                <DropdownMenuItem className={themeConfig.fontSize.sm.className}>
                  Preferences
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  variant="destructive"
                  className={themeConfig.fontSize.sm.className}
                >
                  Sign out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        </div>
      </div>
    </motion.aside>
  );
}
