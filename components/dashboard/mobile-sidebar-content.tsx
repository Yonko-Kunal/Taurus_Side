"use client";

import Image from "next/image";
import { SIDEBAR_SECTIONS } from "@/config/navigation";
import { themeConfig } from "@/config/theme";
import { SidebarIcon } from "@/components/dashboard/sidebar-icons";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";

interface MobileSidebarContentProps {
  activeItemId: string;
  onSelectItem: (id: string) => void;
}

export function MobileSidebarContent({
  activeItemId,
  onSelectItem,
}: MobileSidebarContentProps) {
  return (
    <div
      className="flex h-full flex-col"
      style={{ backgroundColor: themeConfig.colors.surface.card }}
    >
      <div
        className="flex h-14 shrink-0 items-center border-b px-4"
        style={{ borderColor: themeConfig.colors.border.subtle }}
      >
        <Image
          src="/Taurus_Logo.svg"
          alt="Taurus"
          width={82}
          height={32}
          className="h-7 w-auto object-contain"
        />
      </div>

      <nav className="taurus-scroll flex-1 space-y-4 overflow-y-auto px-3 py-3">
        {SIDEBAR_SECTIONS.map((section) => (
          <div key={section.id} className="space-y-1">
            <div className="px-2.5 pb-0.5">
              <span
                className={`${themeConfig.fontSize.xxs.className} font-semibold tracking-wider uppercase`}
                style={{ color: themeConfig.colors.text.muted }}
              >
                {section.title}
              </span>
            </div>
            <ul className="space-y-0.5">
              {section.items.map((item) => {
                const isActive = item.id === activeItemId;
                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      onClick={() => onSelectItem(item.id)}
                      className={`flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 ${themeConfig.fontSize.md.className}`}
                      style={{
                        backgroundColor: isActive
                          ? themeConfig.colors.brand.tint
                          : "transparent",
                        color: isActive
                          ? themeConfig.colors.brand.text
                          : themeConfig.colors.text.secondary,
                        fontWeight: isActive ? 500 : 400,
                      }}
                    >
                      <SidebarIcon name={item.icon} className="size-4" />
                      <span className="truncate">{item.label}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      <div
        className="flex items-center gap-2.5 border-t px-4 py-3"
        style={{
          backgroundColor: themeConfig.colors.surface.sidebarFooter,
          borderColor: themeConfig.colors.border.subtle,
        }}
      >
        <Avatar className="size-8 shrink-0">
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
      </div>
    </div>
  );
}
