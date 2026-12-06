"use client";

import { motion } from "motion/react";
import {
  Bell,
  ChevronDown,
  ChevronLeft,
  Clock3,
  LogIn,
  LogOut,
  Menu,
  Search,
} from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Separator } from "@/components/ui/separator";
import { themeConfig } from "@/config/theme";

interface TopHeaderProps {
  searchQuery: string;
  onSearchChange: (value: string) => void;
  onOpenMobileNav: () => void;
  onBackClick?: () => void;
}

export function TopHeader({
  searchQuery,
  onSearchChange,
  onOpenMobileNav,
  onBackClick,
}: TopHeaderProps) {
  return (
    <header
      className="flex h-14 shrink-0 items-center justify-between gap-3 border-b px-4 xl:px-6 2xl:h-16 2xl:px-7"
      style={{
        backgroundColor: themeConfig.colors.surface.card,
        borderColor: themeConfig.colors.border.subtle,
      }}
    >
      {/* Left: Mobile Drawer Trigger + Back Button + Global Search */}
      <div className="flex min-w-0 flex-1 items-center gap-2.5 2xl:gap-3">
        <button
          type="button"
          onClick={onOpenMobileNav}
          aria-label="Open navigation menu"
          className="flex size-8 shrink-0 items-center justify-center rounded-full border transition-colors hover:bg-black/5 xl:hidden"
          style={{
            borderColor: themeConfig.colors.border.input,
            color: themeConfig.colors.text.secondary,
          }}
        >
          <Menu className="size-4" />
        </button>

        <motion.button
          type="button"
          onClick={onBackClick}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.94 }}
          aria-label="Go back"
          className="flex size-8 shrink-0 items-center justify-center rounded-full border transition-colors hover:bg-black/5"
          style={{
            borderColor: themeConfig.colors.border.input,
            color: themeConfig.colors.text.secondary,
            backgroundColor: themeConfig.colors.surface.card,
          }}
        >
          <ChevronLeft className="size-4" />
        </motion.button>

        <div className="relative w-full max-w-[260px] xl:max-w-[320px] 2xl:max-w-[380px]">
          <Search
            className="pointer-events-none absolute top-1/2 left-3 size-3.5 -translate-y-1/2"
            style={{ color: themeConfig.colors.text.subtle }}
            aria-hidden="true"
          />
          <Input
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search employees, documents, settings..."
            aria-label="Search employees, documents, settings"
            className={`h-8.5 rounded-xl border bg-transparent pl-8.5 pr-3 shadow-none placeholder:opacity-80 focus-visible:ring-1 2xl:h-9 ${themeConfig.fontSize.sm.className}`}
            style={{
              borderColor: themeConfig.colors.border.input,
              color: themeConfig.colors.text.primary,
            }}
          />
        </div>
      </div>

      {/* Right: Attendance Pill + Notifications + Superadmin Profile */}
      <div className="flex shrink-0 items-center gap-2.5 xl:gap-3 2xl:gap-4">
        {/* Today's Logs Status Pill */}
        <div
          className="hidden items-center gap-2 rounded-full border px-2 py-1 lg:flex 2xl:gap-2.5 2xl:px-2.5"
          style={{
            borderColor: themeConfig.colors.border.subtle,
            backgroundColor: themeConfig.colors.surface.card,
          }}
        >
          <div className="flex items-center gap-1.5 pl-0.5">
            <span
              className="flex size-5 items-center justify-center rounded-full"
              style={{
                backgroundColor: themeConfig.colors.headerBadges.clockInBg,
                color: themeConfig.colors.headerBadges.clockInText,
              }}
            >
              <LogIn className="size-3" />
            </span>
            <span
              className={`font-medium tabular-nums ${themeConfig.fontSize.xs.className}`}
              style={{ color: themeConfig.colors.text.secondary }}
            >
              --:--
            </span>
          </div>

          <Separator orientation="vertical" className="h-3.5" />

          <div className="flex items-center gap-1.5">
            <span
              className="flex size-5 items-center justify-center rounded-full"
              style={{
                backgroundColor: themeConfig.colors.headerBadges.workedBg,
                color: themeConfig.colors.headerBadges.workedText,
              }}
            >
              <Clock3 className="size-3" />
            </span>
            <span
              className={`font-medium tabular-nums ${themeConfig.fontSize.xs.className}`}
              style={{ color: themeConfig.colors.text.primary }}
            >
              0h 0m
            </span>
          </div>

          <Separator orientation="vertical" className="h-3.5" />

          <div className="flex items-center gap-1.5">
            <span
              className="flex size-5 items-center justify-center rounded-full"
              style={{
                backgroundColor: themeConfig.colors.headerBadges.clockOutBg,
                color: themeConfig.colors.headerBadges.clockOutText,
              }}
            >
              <LogOut className="size-3" />
            </span>
            <span
              className={`font-medium tabular-nums ${themeConfig.fontSize.xs.className}`}
              style={{ color: themeConfig.colors.text.secondary }}
            >
              --:--
            </span>
          </div>

          <Popover>
            <PopoverTrigger
              render={
                <motion.button
                  type="button"
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.97 }}
                  className={`rounded-full px-2.5 py-1 font-medium transition-opacity hover:opacity-90 ${themeConfig.fontSize.xs.className}`}
                  style={{
                    backgroundColor: themeConfig.colors.brand.tint,
                    color: themeConfig.colors.brand.text,
                  }}
                />
              }
            >
              Today&apos;s Logs
            </PopoverTrigger>
            <PopoverContent align="end" className="w-64 p-3">
              <div className="space-y-2">
                <p
                  className={`font-semibold ${themeConfig.fontSize.md.className}`}
                  style={{ color: themeConfig.colors.text.primary }}
                >
                  Today&apos;s Attendance Logs
                </p>
                <p
                  className={themeConfig.fontSize.xs.className}
                  style={{ color: themeConfig.colors.text.muted }}
                >
                  You haven&apos;t clocked in yet today. Total logged duration: 0h 0m.
                </p>
              </div>
            </PopoverContent>
          </Popover>
        </div>

        {/* Notification Bell */}
        <Popover>
          <PopoverTrigger
            render={
              <motion.button
                type="button"
                whileHover={{ scale: 1.06 }}
                whileTap={{ scale: 0.94 }}
                aria-label="Notifications"
                className="relative flex size-8 items-center justify-center rounded-full transition-colors hover:bg-black/5"
                style={{ color: themeConfig.colors.text.secondary }}
              />
            }
          >
            <Bell className="size-4" strokeWidth={1.75} />
          </PopoverTrigger>
          <PopoverContent align="end" className="w-72 p-3">
            <div className="space-y-2">
              <p
                className={`font-semibold ${themeConfig.fontSize.md.className}`}
                style={{ color: themeConfig.colors.text.primary }}
              >
                Notifications
              </p>
              <p
                className={themeConfig.fontSize.xs.className}
                style={{ color: themeConfig.colors.text.muted }}
              >
                All caught up. No pending approval notifications right now.
              </p>
            </div>
          </PopoverContent>
        </Popover>

        {/* Superadmin Profile Dropdown */}
        <DropdownMenu>
          <DropdownMenuTrigger
            render={
              <motion.button
                type="button"
                whileHover={{ scale: 1.01 }}
                whileTap={{ scale: 0.985 }}
                className="flex items-center gap-2 rounded-full py-1 pr-1.5 pl-0.5 transition-colors hover:bg-black/5"
              />
            }
          >
            <Avatar className="size-8 2xl:size-9">
              <AvatarFallback
                className={`font-semibold ${themeConfig.fontSize.sm.className}`}
                style={{
                  backgroundColor: themeConfig.colors.brand.tint,
                  color: themeConfig.colors.brand.text,
                }}
              >
                S
              </AvatarFallback>
            </Avatar>
            <div className="hidden text-left leading-tight sm:block">
              <p
                className={`font-semibold ${themeConfig.fontSize.sm.className}`}
                style={{ color: themeConfig.colors.text.primary }}
              >
                Superadmin
              </p>
              <p
                className={themeConfig.fontSize.xxs.className}
                style={{ color: themeConfig.colors.text.muted }}
              >
                Super Admin
              </p>
            </div>
            <ChevronDown
              className="size-3.5"
              style={{ color: themeConfig.colors.text.muted }}
            />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-48">
            <DropdownMenuLabel className={themeConfig.fontSize.xs.className}>
              Superadmin Controls
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem className={themeConfig.fontSize.sm.className}>
              Account Settings
            </DropdownMenuItem>
            <DropdownMenuItem className={themeConfig.fontSize.sm.className}>
              Organization Roles
            </DropdownMenuItem>
            <DropdownMenuItem className={themeConfig.fontSize.sm.className}>
              Audit Logs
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
      </div>
    </header>
  );
}
