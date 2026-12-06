"use client";

import { Avatar, AvatarFallback, AvatarGroup, AvatarImage } from "@/components/ui/avatar";
import { themeConfig } from "@/config/theme";

const AVATAR_ITEMS = [
  { src: "/avatars/colleague-1.svg", initials: "AS", alt: "Aarav Sharma" },
  { src: "/avatars/colleague-2.svg", initials: "RV", alt: "Rohan Verma" },
  { src: "/avatars/colleague-3.svg", initials: "KM", alt: "Kabir Mehta" },
] as const;

interface ColleagueAvatarsProps {
  variant?: "default" | "compact";
}

export function ColleagueAvatars({ variant = "default" }: ColleagueAvatarsProps) {
  const sizeClass =
    variant === "compact"
      ? "size-7 2xl:size-8"
      : "size-8 2xl:size-9";

  return (
    <AvatarGroup className="-space-x-2.5">
      {AVATAR_ITEMS.map((item) => (
        <Avatar
          key={item.initials}
          className={`${sizeClass} ring-2 ring-white`}
        >
          <AvatarImage src={item.src} alt={item.alt} />
          <AvatarFallback
            className={`${themeConfig.fontSize.xxs.className} font-medium`}
            style={{
              backgroundColor: themeConfig.colors.surface.tile,
              color: themeConfig.colors.text.primary,
            }}
          >
            {item.initials}
          </AvatarFallback>
        </Avatar>
      ))}
    </AvatarGroup>
  );
}
