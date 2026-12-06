export type SidebarIconName =
  | "grid"
  | "megaphone"
  | "calendar-days"
  | "route"
  | "alarm-clock"
  | "sliders-horizontal"
  | "arrow-left-right"
  | "users"
  | "tag"
  | "folder"
  | "settings"
  | "shield-check"
  | "building-2"
  | "git-fork"
  | "map-pin"
  | "user-plus"
  | "shield"
  | "calendar-plus"
  | "file-text"
  | "shield-alert"
  | "globe"
  | "user-check"
  | "ticket"
  | "list-filter"
  | "message-square"
  | "box"
  | "align-justify"
  | "wallet"
  | "briefcase"
  | "trending-up"
  | "gift";

export interface NavItem {
  id: string;
  label: string;
  icon: SidebarIconName;
}

export interface NavSection {
  id: string;
  title: string;
  actionLabel?: string;
  items: NavItem[];
}

export const SIDEBAR_SECTIONS: NavSection[] = [
  {
    id: "activity-feed",
    title: "ACTIVITY FEED",
    items: [
      { id: "dashboard", label: "Dashboard", icon: "grid" },
      { id: "announcement", label: "Announcement", icon: "megaphone" },
    ],
  },
  {
    id: "time-attendance",
    title: "TIME & ATTENDANCE",
    items: [
      { id: "timesheet-leave", label: "Timesheet & Leave", icon: "calendar-days" },
      { id: "planning-approvals", label: "Planning & Approvals", icon: "route" },
      { id: "employee-timesheets", label: "Employee Timesheets", icon: "alarm-clock" },
      { id: "shift-roster", label: "Shift & Roster", icon: "sliders-horizontal" },
      { id: "employee-roster", label: "Employee Roster", icon: "arrow-left-right" },
    ],
  },
  {
    id: "team-management",
    title: "TEAM MANAGEMENT",
    actionLabel: "View All",
    items: [
      { id: "employee", label: "Employee", icon: "users" },
      { id: "badges", label: "Badges", icon: "tag" },
      { id: "team-projects", label: "Team Projects", icon: "folder" },
      { id: "reporting-structure", label: "Reporting Structure", icon: "settings" },
      { id: "permission", label: "Permission", icon: "shield-check" },
    ],
  },
  {
    id: "organisation",
    title: "ORGANISATION",
    items: [
      { id: "business-units", label: "Business Units", icon: "building-2" },
      { id: "departments", label: "Departments", icon: "git-fork" },
      { id: "locations", label: "Locations", icon: "map-pin" },
      { id: "employee-directory", label: "Employee Directory", icon: "user-plus" },
      { id: "designations", label: "Designations", icon: "grid" },
      { id: "roles-permission", label: "Roles & Permission", icon: "shield" },
      { id: "leave-holidays", label: "Leave & Holidays", icon: "calendar-plus" },
      { id: "msa-sow", label: "MSA & SOW", icon: "file-text" },
      { id: "access-control", label: "Access Control", icon: "shield-alert" },
      { id: "global-policies", label: "Global Policies", icon: "globe" },
    ],
  },
  {
    id: "help-centre",
    title: "HELP CENTRE",
    items: [
      { id: "all-tickets", label: "All Tickets", icon: "grid" },
      { id: "assigned-to-me", label: "Assigned To Me", icon: "user-check" },
      { id: "my-tickets", label: "My Tickets", icon: "ticket" },
      { id: "ticket-categories", label: "Ticket Categories", icon: "list-filter" },
      { id: "live-chats", label: "Live Chats", icon: "message-square" },
    ],
  },
  {
    id: "assets-management",
    title: "ASSETS MANAGEMENT",
    items: [
      { id: "assignment", label: "Assignment", icon: "grid" },
      { id: "inventory", label: "Inventory", icon: "box" },
      { id: "classification", label: "Classification", icon: "align-justify" },
    ],
  },
  {
    id: "expense-management",
    title: "EXPENSE MANAGEMENT",
    items: [
      { id: "all-expense-claims", label: "All Expense Claims", icon: "grid" },
      { id: "expense-policies", label: "Expense Policies", icon: "wallet" },
      { id: "expense-categories", label: "Expense Categories", icon: "list-filter" },
      { id: "my-expense-claims", label: "My Expense Claims", icon: "wallet" },
    ],
  },
  {
    id: "hiring",
    title: "HIRING",
    items: [
      { id: "all-jobs", label: "All Jobs", icon: "briefcase" },
      { id: "all-candidates", label: "All Candidates", icon: "user-check" },
      { id: "productivity", label: "Productivity", icon: "trending-up" },
    ],
  },
  {
    id: "refer-earn",
    title: "REFER & EARN",
    items: [{ id: "referral", label: "Referral", icon: "gift" }],
  },
];
