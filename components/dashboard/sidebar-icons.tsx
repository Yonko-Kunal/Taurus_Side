import type { LucideIcon } from "lucide-react";
import {
  Activity,
  AlarmClock,
  AlignJustify,
  ArrowLeftRight,
  Box,
  Briefcase,
  Building2,
  CalendarDays,
  CalendarPlus,
  FileText,
  Folder,
  Gift,
  GitFork,
  Globe,
  LayoutGrid,
  ListFilter,
  MapPin,
  Megaphone,
  MessageSquare,
  Settings,
  Shield,
  ShieldAlert,
  ShieldCheck,
  SlidersHorizontal,
  Tag,
  Ticket,
  TrendingUp,
  UserCheck,
  UserPlus,
  Users,
  Wallet,
} from "lucide-react";
import type { SidebarIconName } from "@/config/navigation";

const ICON_MAP: Record<SidebarIconName, LucideIcon> = {
  grid: LayoutGrid,
  megaphone: Megaphone,
  "calendar-days": CalendarDays,
  route: Activity,
  "alarm-clock": AlarmClock,
  "sliders-horizontal": SlidersHorizontal,
  "arrow-left-right": ArrowLeftRight,
  users: Users,
  tag: Tag,
  folder: Folder,
  settings: Settings,
  "shield-check": ShieldCheck,
  "building-2": Building2,
  "git-fork": GitFork,
  "map-pin": MapPin,
  "user-plus": UserPlus,
  shield: Shield,
  "calendar-plus": CalendarPlus,
  "file-text": FileText,
  "shield-alert": ShieldAlert,
  globe: Globe,
  "user-check": UserCheck,
  ticket: Ticket,
  "list-filter": ListFilter,
  "message-square": MessageSquare,
  box: Box,
  "align-justify": AlignJustify,
  wallet: Wallet,
  briefcase: Briefcase,
  "trending-up": TrendingUp,
  gift: Gift,
};

interface SidebarIconProps {
  name: SidebarIconName;
  className?: string;
}

export function SidebarIcon({ name, className }: SidebarIconProps) {
  const Icon = ICON_MAP[name];
  return <Icon className={className} strokeWidth={1.75} aria-hidden="true" />;
}
