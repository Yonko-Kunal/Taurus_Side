"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ChevronDown, ChevronRight, Search } from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import {
  COLLEAGUE_PREVIEW_AVATARS,
  DEPARTMENTS,
  SCHEDULE_MONTHS,
  TIMELINE_DAYS,
  TODAY_ID,
  getAttendanceForDate,
  type ScheduleDay,
} from "@/config/dashboard-data";
import { themeConfig } from "@/config/theme";
import { ColleagueAvatars } from "@/components/dashboard/colleague-avatars";
import { WorkScheduleStrip } from "@/components/dashboard/work-schedule-strip";

type ScheduleScope = "me" | "team";
type LogFilter = "ALL" | "NOT_IN_YET" | "IN" | "OUT";

const MONTH_JUMP_TARGETS: Record<(typeof SCHEDULE_MONTHS)[number], string> = {
  "September, 2026": "2026-09-30",
  "October, 2026": "2026-10-31",
  "November, 2026": TODAY_ID,
};

const DEPARTMENT_SELECT_ITEMS = DEPARTMENTS.map((dept) => ({
  value: dept.id,
  label: dept.label,
}));

const DEPARTMENT_ACCENTS: Record<string, string> = {
  "gxi-developer": themeConfig.colors.brand.primary,
  "gxi-design": themeConfig.colors.status.wfh,
  "gxi-qa": themeConfig.colors.status.holidayBg,
};

export function RightSchedulePanel() {
  const [scope, setScope] = useState<ScheduleScope>("team");
  const [displayMonth, setDisplayMonth] = useState<string>("November, 2026");
  const [selectedDayId, setSelectedDayId] = useState<string>(TODAY_ID);
  const [jumpToDayId, setJumpToDayId] = useState<string | null>(null);
  const [selectedDeptId, setSelectedDeptId] = useState<string>(DEPARTMENTS[0].id);
  const [colleagueQuery, setColleagueQuery] = useState<string>("");
  const [logsDialogOpen, setLogsDialogOpen] = useState<boolean>(false);
  const [activeLogFilter, setActiveLogFilter] = useState<LogFilter>("ALL");
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);

  const refreshTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (refreshTimerRef.current) {
        clearTimeout(refreshTimerRef.current);
      }
    };
  }, []);

  const handleDateSettled = useCallback((day: ScheduleDay) => {
    setSelectedDayId(day.id);
    setDisplayMonth(day.monthLabel);
    setJumpToDayId(null);
    setIsRefreshing(true);

    if (refreshTimerRef.current) {
      clearTimeout(refreshTimerRef.current);
    }
    refreshTimerRef.current = setTimeout(() => {
      setIsRefreshing(false);
    }, 360);
  }, []);

  const selectedDay = useMemo(
    () => TIMELINE_DAYS.find((d) => d.id === selectedDayId) ?? TIMELINE_DAYS[TIMELINE_DAYS.length - 4],
    [selectedDayId]
  );

  const activeDepartment = useMemo(
    () => DEPARTMENTS.find((d) => d.id === selectedDeptId) ?? DEPARTMENTS[0],
    [selectedDeptId]
  );

  const stats = useMemo(
    () => getAttendanceForDate(selectedDayId, activeDepartment, scope),
    [activeDepartment, scope, selectedDayId]
  );

  const filteredColleagues = useMemo(() => {
    const q = colleagueQuery.trim().toLowerCase();
    return COLLEAGUE_PREVIEW_AVATARS.filter((member) => {
      const matchesStatus =
        activeLogFilter === "ALL" || member.status === activeLogFilter;
      const matchesQuery =
        !q ||
        member.name.toLowerCase().includes(q) ||
        member.role.toLowerCase().includes(q);
      return matchesStatus && matchesQuery;
    });
  }, [activeLogFilter, colleagueQuery]);

  const formatTwoDigits = (n: number) => n.toString().padStart(2, "0");

  const openLogsModal = (filter: LogFilter) => {
    setActiveLogFilter(filter);
    setLogsDialogOpen(true);
  };

  return (
    <aside
      aria-label="Work Schedule and Team Logs"
      className="flex w-full shrink-0 flex-col rounded-2xl border p-4 xl:w-[352px] 2xl:w-[392px] 2xl:p-5"
      style={{
        backgroundColor: themeConfig.colors.surface.card,
        borderColor: themeConfig.colors.border.subtle,
      }}
    >
      {/* 1. Work Schedule */}
      <section aria-labelledby="work-schedule-heading" className="space-y-3 2xl:space-y-3.5">
        <div className="flex items-center justify-between gap-2">
          <h2
            id="work-schedule-heading"
            className={`font-semibold tracking-tight ${themeConfig.fontSize.l.className}`}
            style={{ color: themeConfig.colors.text.primary }}
          >
            Work Schedule
          </h2>

          {/* Me / My Team Segmented Control */}
          <div
            role="tablist"
            aria-label="Schedule scope"
            className="relative inline-flex items-center rounded-full border p-0.5"
            style={{
              backgroundColor: themeConfig.colors.surface.segmentedTrack,
              borderColor: themeConfig.colors.border.subtle,
            }}
          >
            {(
              [
                { id: "me", label: "Me" },
                { id: "team", label: "My Team" },
              ] as const
            ).map((tab) => {
              const isSelected = scope === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setScope(tab.id)}
                  className={`relative z-10 rounded-full px-3 py-1 font-medium transition-colors ${themeConfig.fontSize.xs.className}`}
                  style={{
                    color: isSelected
                      ? themeConfig.colors.control.darkText
                      : themeConfig.colors.text.muted,
                  }}
                >
                  {isSelected && (
                    <motion.span
                      layoutId="schedule-scope-pill"
                      transition={{
                        type: "spring",
                        stiffness: 420,
                        damping: 32,
                      }}
                      className="absolute inset-0 -z-10 rounded-full"
                      style={{
                        backgroundColor: themeConfig.colors.control.darkBg,
                      }}
                    />
                  )}
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Month Selector (syncs live as you scroll across months) */}
        <div className="flex items-center justify-between">
          <DropdownMenu>
            <DropdownMenuTrigger
              render={
                <button
                  type="button"
                  className={`inline-flex items-center gap-1.5 rounded-md py-0.5 font-medium transition-opacity hover:opacity-80 ${themeConfig.fontSize.md.className}`}
                  style={{ color: themeConfig.colors.text.secondary }}
                />
              }
            >
              <AnimatePresence mode="wait">
                <motion.span
                  key={displayMonth}
                  initial={{ opacity: 0, y: 3 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -3 }}
                  transition={{ duration: 0.14 }}
                >
                  {displayMonth}
                </motion.span>
              </AnimatePresence>
              <ChevronDown className="size-3.5" />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" className="w-40">
              {SCHEDULE_MONTHS.map((month) => (
                <DropdownMenuItem
                  key={month}
                  onClick={() => {
                    setDisplayMonth(month);
                    setJumpToDayId(MONTH_JUMP_TARGETS[month]);
                  }}
                  className={themeConfig.fontSize.sm.className}
                >
                  {month}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        {/* Smooth Motion-Driven Scrollable Calendar Strip */}
        <WorkScheduleStrip
          committedDayId={selectedDayId}
          jumpToDayId={jumpToDayId}
          onCenteredMonthChange={setDisplayMonth}
          onDateSettled={handleDateSettled}
        />
      </section>

      {/* 2. Attendance Overview */}
      <section
        aria-labelledby="attendance-overview-heading"
        className="mt-4 space-y-3 2xl:mt-5"
      >
        <div className="flex items-center justify-between gap-2">
          <h2
            id="attendance-overview-heading"
            className={`font-semibold tracking-tight ${themeConfig.fontSize.l.className}`}
            style={{ color: themeConfig.colors.text.primary }}
          >
            Attendance Overview
          </h2>

          <Select
            items={DEPARTMENT_SELECT_ITEMS}
            value={selectedDeptId}
            onValueChange={(value) => {
              if (value) setSelectedDeptId(value);
            }}
          >
            <SelectTrigger
              aria-label="Select department"
              className={`h-8 cursor-pointer gap-1.5 rounded-xl border border-[var(--color-border-input)] bg-white px-2.5 font-medium shadow-none transition-all hover:border-[#cbd5e1] hover:bg-[#f8f9fb] focus-visible:border-[var(--color-brand-primary)]/50 focus-visible:ring-2 focus-visible:ring-[#109d6f]/15 data-popup-open:border-[var(--color-brand-primary)]/50 data-popup-open:bg-[#f8f9fb] data-popup-open:ring-2 data-popup-open:ring-[#109d6f]/15 ${themeConfig.fontSize.sm.className}`}
              style={{
                color: themeConfig.colors.text.primary,
              }}
            >
              <span
                className="size-1.5 shrink-0 rounded-full"
                style={{
                  backgroundColor:
                    DEPARTMENT_ACCENTS[activeDepartment.id] ??
                    themeConfig.colors.brand.primary,
                }}
                aria-hidden="true"
              />
              <SelectValue />
            </SelectTrigger>
            <SelectContent
              align="end"
              side="bottom"
              sideOffset={6}
              alignItemWithTrigger={false}
              className="w-auto min-w-[236px] rounded-xl border p-1.5 shadow-lg ring-0"
              style={{
                borderColor: themeConfig.colors.border.subtle,
              }}
            >
              <SelectGroup className="p-0">
                <SelectLabel
                  className={`px-2 py-1 font-semibold tracking-wider uppercase ${themeConfig.fontSize.xxs.className}`}
                  style={{ color: themeConfig.colors.text.muted }}
                >
                  Departments
                </SelectLabel>
                {DEPARTMENTS.map((dept) => {
                  const isSelected = dept.id === selectedDeptId;
                  const deptStats = getAttendanceForDate(
                    selectedDayId,
                    dept,
                    "team"
                  );
                  const dotColor =
                    DEPARTMENT_ACCENTS[dept.id] ??
                    themeConfig.colors.brand.primary;

                  return (
                    <SelectItem
                      key={dept.id}
                      value={dept.id}
                      className={`rounded-lg py-2 pr-8 pl-2 transition-colors data-selected:bg-[#e7f6f0]/55 data-selected:font-semibold [&_svg]:text-[var(--color-brand-primary)] ${themeConfig.fontSize.sm.className}`}
                    >
                      <span
                        className="size-2 shrink-0 rounded-full"
                        style={{ backgroundColor: dotColor }}
                        aria-hidden="true"
                      />
                      <span className="flex-1 truncate">{dept.label}</span>
                      <span
                        className={`ml-2 shrink-0 rounded-md px-1.5 py-0.5 font-medium tabular-nums ${themeConfig.fontSize.xxs.className}`}
                        style={{
                          backgroundColor: isSelected
                            ? themeConfig.colors.brand.tint
                            : themeConfig.colors.surface.tile,
                          color: isSelected
                            ? themeConfig.colors.brand.text
                            : themeConfig.colors.text.muted,
                        }}
                      >
                        {deptStats.working} in
                      </span>
                    </SelectItem>
                  );
                })}
              </SelectGroup>
            </SelectContent>
          </Select>
        </div>

        {/* 3 Overview Stat Cards */}
        <div className="grid grid-cols-3 gap-2.5 2xl:gap-3" aria-busy={isRefreshing}>
          {(
            [
              {
                key: "working",
                label: "Working",
                value: stats.working,
                color: themeConfig.colors.status.working,
              },
              {
                key: "wfh",
                label: "WFH",
                value: stats.wfh,
                color: themeConfig.colors.status.wfh,
              },
              {
                key: "leave",
                label: "Leave",
                value: stats.leave,
                color: themeConfig.colors.status.leave,
              },
            ] as const
          ).map((stat) =>
            isRefreshing ? (
              <Skeleton
                key={stat.key}
                className="h-[66px] w-full rounded-xl 2xl:h-[74px]"
                style={{ backgroundColor: themeConfig.colors.surface.tile }}
              />
            ) : (
              <motion.div
                key={stat.key}
                whileHover={{ y: -2 }}
                transition={{ type: "spring", stiffness: 360, damping: 26 }}
                className="flex flex-col items-start gap-2 rounded-xl px-3 py-2.5 2xl:px-3.5 2xl:py-3"
                style={{
                  backgroundColor: themeConfig.colors.surface.tile,
                }}
              >
                <AnimatePresence mode="wait">
                  <motion.div
                    key={`${stat.key}-${selectedDayId}-${stat.value}`}
                    initial={{ opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -4 }}
                    transition={{ duration: 0.18 }}
                    className="flex flex-col items-start gap-2"
                  >
                    <span
                      className={`font-semibold tabular-nums ${themeConfig.fontSize.xl.className}`}
                      style={{ color: stat.color }}
                    >
                      {stat.value}
                    </span>

                    <Badge
                      className={`h-auto rounded-md border-0 px-2 py-0.5 font-medium ${themeConfig.fontSize.xxs.className}`}
                      style={{
                        backgroundColor: stat.color,
                        color: themeConfig.colors.text.inverse,
                      }}
                    >
                      {stat.label}
                    </Badge>
                  </motion.div>
                </AnimatePresence>
              </motion.div>
            )
          )}
        </div>
      </section>

      {/* 3. Team Logs */}
      <section
        aria-labelledby="team-logs-heading"
        className="mt-5 flex flex-1 flex-col space-y-3 2xl:mt-6"
      >
        <div className="flex items-center justify-between gap-2">
          <h2
            id="team-logs-heading"
            className={`font-semibold tracking-tight ${themeConfig.fontSize.l.className}`}
            style={{ color: themeConfig.colors.text.primary }}
          >
            Team Logs
          </h2>

          <motion.button
            type="button"
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.96 }}
            onClick={() => openLogsModal("ALL")}
            className={`rounded-full px-3.5 py-1.5 font-medium transition-colors ${themeConfig.fontSize.xs.className}`}
            style={{
              backgroundColor: themeConfig.colors.control.darkBg,
              color: themeConfig.colors.control.darkText,
            }}
          >
            View all ({isRefreshing ? "—" : stats.working})
          </motion.button>
        </div>

        {/* Search Your Colleagues (Icon on the RIGHT per screenshot) */}
        <div className="relative">
          <Input
            type="search"
            value={colleagueQuery}
            onChange={(e) => setColleagueQuery(e.target.value)}
            placeholder="Search your colleagues"
            aria-label="Search your colleagues"
            className={`h-9 rounded-xl border bg-white pl-3.5 pr-9 shadow-none focus-visible:ring-1 2xl:h-9.5 ${themeConfig.fontSize.sm.className}`}
            style={{
              borderColor: themeConfig.colors.border.input,
              color: themeConfig.colors.text.primary,
            }}
          />
          <Search
            className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2"
            style={{ color: themeConfig.colors.text.secondary }}
            aria-hidden="true"
          />
        </div>

        {/* Log Cards: Full-Width "Not in yet" + 2-Column "IN" / "OUT" */}
        <div className="space-y-2.5 2xl:space-y-3" aria-busy={isRefreshing}>
          {/* Not in yet card */}
          {isRefreshing ? (
            <Skeleton
              className="h-[94px] w-full rounded-2xl 2xl:h-[102px]"
              style={{ backgroundColor: themeConfig.colors.surface.tile }}
            />
          ) : (
            <motion.div
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.99 }}
              onClick={() => openLogsModal("NOT_IN_YET")}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  openLogsModal("NOT_IN_YET");
                }
              }}
              className="group cursor-pointer rounded-2xl p-3.5 transition-colors 2xl:p-4"
              style={{
                backgroundColor: themeConfig.colors.surface.tile,
              }}
            >
              <motion.div
                key={`not-in-${selectedDayId}-${stats.notInYet}`}
                initial={{ opacity: 0.4 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.2 }}
              >
                <div className="flex items-start justify-between">
                  <span
                    className={`font-medium tabular-nums ${themeConfig.fontSize.xl.className}`}
                    style={{ color: themeConfig.colors.text.primary }}
                  >
                    {formatTwoDigits(stats.notInYet)}
                  </span>

                  <Badge
                    className={`h-auto rounded-md border-0 px-2.5 py-0.5 font-medium ${themeConfig.fontSize.xxs.className}`}
                    style={{
                      backgroundColor: themeConfig.colors.status.notInYetBg,
                      color: themeConfig.colors.status.notInYetText,
                    }}
                  >
                    Not in yet
                  </Badge>
                </div>

                <div className="mt-3 flex items-center justify-between">
                  <ColleagueAvatars />
                  <span
                    className="flex size-7 items-center justify-center rounded-full bg-white shadow-xs transition-transform group-hover:translate-x-0.5"
                    style={{ color: themeConfig.colors.text.secondary }}
                  >
                    <ChevronRight className="size-3.5" />
                  </span>
                </div>
              </motion.div>
            </motion.div>
          )}

          {/* IN & OUT 2-column grid */}
          <div className="grid grid-cols-2 gap-2.5 2xl:gap-3">
            {/* IN Card */}
            {isRefreshing ? (
              <Skeleton
                className="h-[90px] w-full rounded-2xl 2xl:h-[98px]"
                style={{ backgroundColor: themeConfig.colors.surface.tile }}
              />
            ) : (
              <motion.div
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.985 }}
                onClick={() => openLogsModal("IN")}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    openLogsModal("IN");
                  }
                }}
                className="group cursor-pointer rounded-2xl p-3.5 transition-colors 2xl:p-4"
                style={{
                  backgroundColor: themeConfig.colors.surface.tile,
                }}
              >
                <motion.div
                  key={`in-${selectedDayId}-${stats.inCount}`}
                  initial={{ opacity: 0.4 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.2 }}
                >
                  <div className="flex items-start justify-between">
                    <span
                      className={`font-medium tabular-nums ${themeConfig.fontSize.xl.className}`}
                      style={{ color: themeConfig.colors.text.primary }}
                    >
                      {formatTwoDigits(stats.inCount)}
                    </span>
                    <Badge
                      className={`h-auto rounded-md border-0 px-2 py-0.5 font-medium ${themeConfig.fontSize.xxs.className}`}
                      style={{
                        backgroundColor: themeConfig.colors.status.inBg,
                        color: themeConfig.colors.text.inverse,
                      }}
                    >
                      IN
                    </Badge>
                  </div>

                  <div className="mt-3 flex items-center justify-between">
                    <ColleagueAvatars variant="compact" />
                    <span
                      className="flex size-7 items-center justify-center rounded-full bg-white shadow-xs transition-transform group-hover:translate-x-0.5"
                      style={{ color: themeConfig.colors.text.secondary }}
                    >
                      <ChevronRight className="size-3.5" />
                    </span>
                  </div>
                </motion.div>
              </motion.div>
            )}

            {/* OUT Card */}
            {isRefreshing ? (
              <Skeleton
                className="h-[90px] w-full rounded-2xl 2xl:h-[98px]"
                style={{ backgroundColor: themeConfig.colors.surface.tile }}
              />
            ) : (
              <motion.div
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.985 }}
                onClick={() => openLogsModal("OUT")}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    openLogsModal("OUT");
                  }
                }}
                className="group cursor-pointer rounded-2xl p-3.5 transition-colors 2xl:p-4"
                style={{
                  backgroundColor: themeConfig.colors.surface.tile,
                }}
              >
                <motion.div
                  key={`out-${selectedDayId}-${stats.outCount}`}
                  initial={{ opacity: 0.4 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.2 }}
                >
                  <div className="flex items-start justify-between">
                    <span
                      className={`font-medium tabular-nums ${themeConfig.fontSize.xl.className}`}
                      style={{ color: themeConfig.colors.text.primary }}
                    >
                      {formatTwoDigits(stats.outCount)}
                    </span>
                    <Badge
                      className={`h-auto rounded-md border-0 px-2 py-0.5 font-medium ${themeConfig.fontSize.xxs.className}`}
                      style={{
                        backgroundColor: themeConfig.colors.status.outBg,
                        color: themeConfig.colors.text.inverse,
                      }}
                    >
                      OUT
                    </Badge>
                  </div>

                  <div className="mt-3 flex items-center justify-between">
                    <ColleagueAvatars variant="compact" />
                    <span
                      className="flex size-7 items-center justify-center rounded-full bg-white shadow-xs transition-transform group-hover:translate-x-0.5"
                      style={{ color: themeConfig.colors.text.secondary }}
                    >
                      <ChevronRight className="size-3.5" />
                    </span>
                  </div>
                </motion.div>
              </motion.div>
            )}
          </div>
        </div>
      </section>

      {/* Team Logs Details Dialog */}
      <Dialog open={logsDialogOpen} onOpenChange={setLogsDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className={themeConfig.fontSize.l.className}>
              Team Logs — {activeDepartment.label}
            </DialogTitle>
            <DialogDescription className={themeConfig.fontSize.sm.className}>
              Showing{" "}
              {activeLogFilter === "ALL"
                ? "all colleagues"
                : activeLogFilter.replaceAll("_", " ").toLowerCase()}{" "}
              for {selectedDay.monthLabel.split(",")[0]} {selectedDay.date}.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-2 pt-1">
            {filteredColleagues.length === 0 ? (
              <p
                className={`py-4 text-center ${themeConfig.fontSize.sm.className}`}
                style={{ color: themeConfig.colors.text.muted }}
              >
                No matching colleagues found.
              </p>
            ) : (
              filteredColleagues.map((member) => (
                <div
                  key={member.id}
                  className="flex items-center justify-between rounded-xl border px-3 py-2.5"
                  style={{ borderColor: themeConfig.colors.border.subtle }}
                >
                  <div className="flex items-center gap-2.5">
                    <Avatar className="size-8">
                      <AvatarFallback
                        className={`font-semibold ${themeConfig.fontSize.xs.className}`}
                        style={{
                          backgroundColor: themeConfig.colors.surface.tile,
                          color: themeConfig.colors.text.primary,
                        }}
                      >
                        {member.initials}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <p
                        className={`font-medium ${themeConfig.fontSize.sm.className}`}
                        style={{ color: themeConfig.colors.text.primary }}
                      >
                        {member.name}
                      </p>
                      <p
                        className={themeConfig.fontSize.xs.className}
                        style={{ color: themeConfig.colors.text.muted }}
                      >
                        {member.role}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span
                      className={`tabular-nums ${themeConfig.fontSize.xs.className}`}
                      style={{ color: themeConfig.colors.text.secondary }}
                    >
                      {member.time}
                    </span>
                    <Badge
                      className={`h-auto rounded-md border-0 px-2 py-0.5 ${themeConfig.fontSize.xxs.className}`}
                      style={{
                        backgroundColor:
                          member.status === "IN"
                            ? themeConfig.colors.status.inBg
                            : member.status === "OUT"
                            ? themeConfig.colors.status.outBg
                            : themeConfig.colors.status.notInYetBg,
                        color:
                          member.status === "NOT_IN_YET"
                            ? themeConfig.colors.status.notInYetText
                            : themeConfig.colors.text.inverse,
                      }}
                    >
                      {member.status === "NOT_IN_YET" ? "Not in yet" : member.status}
                    </Badge>
                  </div>
                </div>
              ))
            )}
          </div>
        </DialogContent>
      </Dialog>
    </aside>
  );
}
