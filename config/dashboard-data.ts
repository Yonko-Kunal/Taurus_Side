export interface ScheduleDay {
  id: string;
  year: number;
  monthIndex: number; // 0-based (8 = Sep, 9 = Oct, 10 = Nov)
  monthLabel: string;
  date: number;
  day: string;
  tag?: "Holiday" | "W-OFF";
  isMuted?: boolean;
  isFuture?: boolean;
}

export interface DepartmentAttendance {
  id: string;
  label: string;
  working: number;
  wfh: number;
  leave: number;
  notInYet: number;
  inCount: number;
  outCount: number;
}

export interface ColleagueMember {
  id: string;
  name: string;
  initials: string;
  role: string;
  status: "IN" | "OUT" | "NOT_IN_YET";
  time: string;
  avatarBg: string;
  avatarText: string;
}

export interface AttendanceSnapshot {
  working: number;
  wfh: number;
  leave: number;
  notInYet: number;
  inCount: number;
  outCount: number;
}

export const TODAY_ID = "2026-11-22";

export const SCHEDULE_MONTHS = [
  "September, 2026",
  "October, 2026",
  "November, 2026",
] as const;

const WEEKDAY_NAMES = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"] as const;

interface MonthMeta {
  year: number;
  monthIndex: number;
  monthLabel: string;
  daysCount: number;
  visibleDaysCount: number;
}

const MONTHS_TO_BUILD: MonthMeta[] = [
  {
    year: 2026,
    monthIndex: 8,
    monthLabel: "September, 2026",
    daysCount: 30,
    visibleDaysCount: 30,
  },
  {
    year: 2026,
    monthIndex: 9,
    monthLabel: "October, 2026",
    daysCount: 31,
    visibleDaysCount: 31,
  },
  {
    year: 2026,
    monthIndex: 10,
    monthLabel: "November, 2026",
    daysCount: 30,
    visibleDaysCount: 25, // Shows up to Nov 25 (23..25 muted future preview)
  },
];

/**
 * Generates a continuous multi-month timeline (Sep 1 .. Nov 25, 2026)
 * anchored to the reference design where Nov 22 is Thu (Today) and
 * Nov 23..25 are muted future preview days.
 */
function buildTimelineDays(): ScheduleDay[] {
  const flat: Array<{
    year: number;
    monthIndex: number;
    monthLabel: string;
    date: number;
  }> = [];

  for (const m of MONTHS_TO_BUILD) {
    for (let d = 1; d <= m.visibleDaysCount; d++) {
      flat.push({
        year: m.year,
        monthIndex: m.monthIndex,
        monthLabel: m.monthLabel,
        date: d,
      });
    }
  }

  // Anchor index of Nov 22 = Thursday (weekday index 4)
  const nov22Index = flat.findIndex(
    (item) => item.monthIndex === 10 && item.date === 22
  );

  return flat.map((item, idx) => {
    const weekdayIndex = (((idx - nov22Index + 4) % 7) + 7) % 7;
    const day = WEEKDAY_NAMES[weekdayIndex];
    const isWeekend = day === "Sat" || day === "Sun";
    const isHoliday =
      (item.monthIndex === 10 && item.date === 21) ||
      (item.monthIndex === 9 && item.date === 2);
    const isFuture = idx > nov22Index;

    const mm = String(item.monthIndex + 1).padStart(2, "0");
    const dd = String(item.date).padStart(2, "0");

    return {
      id: `${item.year}-${mm}-${dd}`,
      year: item.year,
      monthIndex: item.monthIndex,
      monthLabel: item.monthLabel,
      date: item.date,
      day,
      tag: isHoliday ? "Holiday" : isWeekend ? "W-OFF" : undefined,
      isMuted: isFuture,
      isFuture,
    };
  });
}

export const TIMELINE_DAYS: ScheduleDay[] = buildTimelineDays();

export const DEPARTMENTS: DepartmentAttendance[] = [
  {
    id: "gxi-developer",
    label: "GXI - Developer",
    working: 17,
    wfh: 0,
    leave: 0,
    notInYet: 3,
    inCount: 32,
    outCount: 12,
  },
  {
    id: "gxi-design",
    label: "GXI - Design",
    working: 11,
    wfh: 2,
    leave: 1,
    notInYet: 1,
    inCount: 14,
    outCount: 3,
  },
  {
    id: "gxi-qa",
    label: "GXI - QA",
    working: 9,
    wfh: 1,
    leave: 0,
    notInYet: 2,
    inCount: 10,
    outCount: 4,
  },
];

export function getAttendanceForDate(
  dayId: string,
  department: DepartmentAttendance,
  scope: "me" | "team"
): AttendanceSnapshot {
  const dayInfo = TIMELINE_DAYS.find((d) => d.id === dayId);
  const dateNum = dayInfo?.date ?? 22;

  if (scope === "me") {
    if (dayInfo?.tag === "Holiday" || dayInfo?.tag === "W-OFF") {
      return {
        working: 0,
        wfh: 0,
        leave: 1,
        notInYet: 0,
        inCount: 0,
        outCount: 0,
      };
    }
    return {
      working: 1,
      wfh: dateNum % 5 === 0 ? 1 : 0,
      leave: 0,
      notInYet: 0,
      inCount: 1,
      outCount: dayId !== TODAY_ID ? 1 : 0,
    };
  }

  // Exact screenshot values for Today (Nov 22)
  if (dayId === TODAY_ID) {
    return {
      working: department.working,
      wfh: department.wfh,
      leave: department.leave,
      notInYet: department.notInYet,
      inCount: department.inCount,
      outCount: department.outCount,
    };
  }

  if (dayInfo?.tag === "Holiday") {
    return {
      working: Math.max(1, Math.floor(department.working * 0.15)),
      wfh: 1,
      leave: 0,
      notInYet: 0,
      inCount: Math.max(1, Math.floor(department.inCount * 0.08)),
      outCount: 1,
    };
  }

  if (dayInfo?.tag === "W-OFF") {
    return {
      working: 0,
      wfh: 1,
      leave: 0,
      notInYet: 0,
      inCount: 1,
      outCount: 0,
    };
  }

  const seed = dateNum + (dayInfo?.monthIndex ?? 10) * 3;
  const delta = (seed % 4) - 1;
  const wfhBump = seed % 3 === 0 ? 2 : seed % 2 === 0 ? 1 : 0;
  const leaveBump = seed % 4 === 0 ? 1 : 0;

  return {
    working: Math.max(4, department.working + delta - leaveBump),
    wfh: department.wfh + wfhBump,
    leave: department.leave + leaveBump,
    notInYet: 0,
    inCount: Math.max(6, department.inCount + delta * 2),
    outCount: Math.max(4, department.outCount + (seed % 5)),
  };
}

export const COLLEAGUE_PREVIEW_AVATARS: ColleagueMember[] = [
  {
    id: "c1",
    name: "Aarav Sharma",
    initials: "AS",
    role: "Senior Frontend Engineer",
    status: "IN",
    time: "09:14 AM",
    avatarBg: "#E2E8F0",
    avatarText: "#1E293B",
  },
  {
    id: "c2",
    name: "Rohan Verma",
    initials: "RV",
    role: "Backend Engineer",
    status: "IN",
    time: "09:22 AM",
    avatarBg: "#D1FAE5",
    avatarText: "#065F46",
  },
  {
    id: "c3",
    name: "Kabir Mehta",
    initials: "KM",
    role: "Full Stack Developer",
    status: "OUT",
    time: "06:10 PM",
    avatarBg: "#EDE9FE",
    avatarText: "#4C1D95",
  },
  {
    id: "c4",
    name: "Nikhil Joshi",
    initials: "NJ",
    role: "Platform Engineer",
    status: "NOT_IN_YET",
    time: "--:--",
    avatarBg: "#F1F5F9",
    avatarText: "#334155",
  },
];
