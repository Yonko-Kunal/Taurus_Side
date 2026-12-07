"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import {
  animate,
  motion,
  useMotionValue,
  useMotionValueEvent,
  useSpring,
  useTransform,
  useVelocity,
  type PanInfo,
} from "motion/react";
import { Badge } from "@/components/ui/badge";
import { TIMELINE_DAYS, TODAY_ID, type ScheduleDay } from "@/config/dashboard-data";
import { themeConfig } from "@/config/theme";

const VISIBLE_SLOTS = 7;
const CENTER_SLOT = 3;
const MAX_SELECTABLE_INDEX = TIMELINE_DAYS.findIndex((d) => d.id === TODAY_ID);

interface WorkScheduleStripProps {
  committedDayId: string;
  jumpToDayId?: string | null;
  onCenteredMonthChange: (monthLabel: string) => void;
  onDateSettled: (day: ScheduleDay) => void;
}

export function WorkScheduleStrip({
  committedDayId,
  jumpToDayId,
  onCenteredMonthChange,
  onDateSettled,
}: WorkScheduleStripProps) {
  const viewportRef = useRef<HTMLDivElement>(null);
  const wheelTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const animControlsRef = useRef<ReturnType<typeof animate> | null>(null);
  const didDragRef = useRef(false);
  const isInitialPositionedRef = useRef(false);
  const lastCommittedIdRef = useRef(committedDayId);
  const wheelTargetXRef = useRef<number | null>(null);

  const [slotWidth, setSlotWidth] = useState<number>(0);
  const [centeredIndex, setCenteredIndex] = useState<number>(() => {
    const idx = TIMELINE_DAYS.findIndex((d) => d.id === committedDayId);
    return idx === -1 ? MAX_SELECTABLE_INDEX : Math.min(idx, MAX_SELECTABLE_INDEX);
  });
  const [blockedBounceKey, setBlockedBounceKey] = useState<number>(0);

  const x = useMotionValue(0);
  const blockedX = useMotionValue(0);

  // Subtle scroll-reactive motion for the center green selector pill
  const xVelocity = useVelocity(x);
  const rawPillX = useTransform(xVelocity, [-1400, 0, 1400], [-5, 0, 5]);
  const pillX = useSpring(rawPillX, {
    stiffness: 220,
    damping: 24,
    mass: 0.65,
  });
  const absVelocity = useTransform(xVelocity, (v) => Math.min(Math.abs(v), 1400));
  const rawPillScaleX = useTransform(absVelocity, [0, 1400], [1, 1.045]);
  const rawPillScaleY = useTransform(absVelocity, [0, 1400], [1, 0.965]);
  const pillScaleX = useSpring(rawPillScaleX, {
    stiffness: 260,
    damping: 26,
    mass: 0.6,
  });
  const pillScaleY = useSpring(rawPillScaleY, {
    stiffness: 260,
    damping: 26,
    mass: 0.6,
  });

  useEffect(() => {
    if (blockedBounceKey === 0) return;
    const controls = animate(blockedX, [0, -4, 2.5, 0], {
      duration: 0.24,
      ease: "easeOut",
    });
    return () => controls.stop();
  }, [blockedBounceKey, blockedX]);

  useEffect(() => {
    lastCommittedIdRef.current = committedDayId;
  }, [committedDayId]);

  const xForIndex = useCallback(
    (index: number, width: number) => (CENTER_SLOT - index) * width,
    []
  );

  const minX = slotWidth ? xForIndex(MAX_SELECTABLE_INDEX, slotWidth) : 0;
  const maxX = slotWidth ? xForIndex(0, slotWidth) : 0;

  // Measure viewport and keep centered item aligned on initial mount & xl/2xl resizes
  useLayoutEffect(() => {
    const el = viewportRef.current;
    if (!el) return;

    const updateSize = () => {
      const nextSlotWidth = el.clientWidth / VISIBLE_SLOTS;
      if (!nextSlotWidth) return;
      setSlotWidth(nextSlotWidth);

      const targetX = xForIndex(centeredIndex, nextSlotWidth);
      if (!isInitialPositionedRef.current) {
        x.set(targetX);
        isInitialPositionedRef.current = true;
      } else {
        x.set(targetX);
      }
    };

    updateSize();
    const observer = new ResizeObserver(updateSize);
    observer.observe(el);

    return () => observer.disconnect();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [xForIndex]);

  useEffect(() => {
    return () => {
      if (wheelTimerRef.current) clearTimeout(wheelTimerRef.current);
      animControlsRef.current?.stop();
    };
  }, []);

  // Track live centered date & month label continuously as x animates
  useMotionValueEvent(x, "change", (latestX) => {
    if (!slotWidth) return;
    const rawIndex = Math.round(CENTER_SLOT - latestX / slotWidth);
    const clampedIndex = Math.max(0, Math.min(MAX_SELECTABLE_INDEX, rawIndex));
    if (clampedIndex !== centeredIndex) {
      setCenteredIndex(clampedIndex);
      const day = TIMELINE_DAYS[clampedIndex];
      if (day) {
        onCenteredMonthChange(day.monthLabel);
      }
    }
  });

  const commitIndex = useCallback(
    (index: number) => {
      const clamped = Math.max(0, Math.min(MAX_SELECTABLE_INDEX, index));
      const day = TIMELINE_DAYS[clamped];
      if (!day) return;

      onCenteredMonthChange(day.monthLabel);
      if (day.id !== lastCommittedIdRef.current) {
        lastCommittedIdRef.current = day.id;
        onDateSettled(day);
      }
    },
    [onCenteredMonthChange, onDateSettled]
  );

  const springToIndex = useCallback(
    (index: number, shouldCommit = true) => {
      if (!slotWidth) return;
      const clamped = Math.max(0, Math.min(MAX_SELECTABLE_INDEX, index));
      const targetX = xForIndex(clamped, slotWidth);
      wheelTargetXRef.current = targetX;

      animControlsRef.current?.stop();
      animControlsRef.current = animate(x, targetX, {
        type: "spring",
        stiffness: 280,
        damping: 30,
        mass: 0.8,
        onComplete: () => {
          wheelTargetXRef.current = null;
          if (shouldCommit) {
            commitIndex(clamped);
          }
        },
      });
    },
    [commitIndex, slotWidth, x, xForIndex]
  );

  // Jump smoothly when user selects a month from the dropdown
  useEffect(() => {
    if (!jumpToDayId || !slotWidth) return;
    const idx = TIMELINE_DAYS.findIndex((d) => d.id === jumpToDayId);
    if (idx !== -1) {
      springToIndex(idx, true);
    }
  }, [jumpToDayId, slotWidth, springToIndex]);

  const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    if (!slotWidth) return;
    const delta =
      Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
    if (delta === 0) return;

    e.preventDefault();

    const currentBase = wheelTargetXRef.current ?? x.get();
    // Scrolling right/forward (delta > 0) decreases x; blocked past minX (Nov 22)
    if (delta > 0 && currentBase <= minX + 1) {
      setBlockedBounceKey((k) => k + 1);
      return;
    }

    const nextTarget = Math.max(minX, Math.min(maxX, currentBase - delta));
    wheelTargetXRef.current = nextTarget;

    animControlsRef.current?.stop();
    animControlsRef.current = animate(x, nextTarget, {
      type: "spring",
      stiffness: 240,
      damping: 28,
      mass: 0.7,
    });

    if (wheelTimerRef.current) {
      clearTimeout(wheelTimerRef.current);
    }
    wheelTimerRef.current = setTimeout(() => {
      const snappedIndex = Math.max(
        0,
        Math.min(MAX_SELECTABLE_INDEX, Math.round(CENTER_SLOT - nextTarget / slotWidth))
      );
      springToIndex(snappedIndex, true);
    }, 130);
  };

  const handleDragStart = () => {
    didDragRef.current = false;
    wheelTargetXRef.current = null;
    animControlsRef.current?.stop();
    if (wheelTimerRef.current) {
      clearTimeout(wheelTimerRef.current);
    }
  };

  const handleDrag = (_: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
    if (Math.abs(info.offset.x) > 4) {
      didDragRef.current = true;
    }
  };

  const handleDragEnd = (
    _: MouseEvent | TouchEvent | PointerEvent,
    info: PanInfo
  ) => {
    if (!slotWidth) return;
    const projectedX = Math.max(
      minX,
      Math.min(maxX, x.get() + info.velocity.x * 0.16)
    );
    const snappedIndex = Math.max(
      0,
      Math.min(MAX_SELECTABLE_INDEX, Math.round(CENTER_SLOT - projectedX / slotWidth))
    );
    springToIndex(snappedIndex, true);
    setTimeout(() => {
      didDragRef.current = false;
    }, 0);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      springToIndex(Math.max(0, centeredIndex - 1), true);
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      if (centeredIndex >= MAX_SELECTABLE_INDEX) {
        setBlockedBounceKey((k) => k + 1);
        return;
      }
      springToIndex(Math.min(MAX_SELECTABLE_INDEX, centeredIndex + 1), true);
    }
  };

  return (
    <div
      ref={viewportRef}
      onWheel={handleWheel}
      onKeyDown={handleKeyDown}
      tabIndex={0}
      role="listbox"
      aria-label="Work schedule dates"
      className="relative overflow-hidden select-none focus-visible:outline-none"
    >
      {/* Fixed Center Green Selector Pill */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-0 left-1/2 z-0 h-[56px] -translate-x-1/2 2xl:h-[60px]"
        style={{
          width: slotWidth ? `${slotWidth}px` : `calc(100% / ${VISIBLE_SLOTS})`,
        }}
      >
        <motion.div style={{ x: blockedX }} className="h-full w-full">
          <motion.div
            className="h-full w-full rounded-xl shadow-xs will-change-transform"
            style={{
              x: pillX,
              scaleX: pillScaleX,
              scaleY: pillScaleY,
              backgroundColor: themeConfig.colors.brand.primary,
            }}
          />
        </motion.div>
      </div>

      {/* Smooth Motion-Translated Date Track */}
      <motion.div
        style={{ x }}
        drag={slotWidth ? "x" : false}
        dragConstraints={{ left: minX, right: maxX }}
        dragElastic={0.12}
        dragMomentum={false}
        onPointerDown={() => {
          didDragRef.current = false;
        }}
        onDragStart={handleDragStart}
        onDrag={handleDrag}
        onDragEnd={handleDragEnd}
        className="relative z-10 flex cursor-grab items-start pt-0.5 active:cursor-grabbing"
      >
        {TIMELINE_DAYS.map((day, index) => {
          const isCentered = centeredIndex === index && !day.isFuture;
          const distance = Math.abs(centeredIndex - index);

          return (
            <div
              key={day.id}
              style={{
                width: slotWidth ? `${slotWidth}px` : `calc(100% / ${VISIBLE_SLOTS})`,
              }}
              className="flex shrink-0 flex-col items-center gap-1.5"
            >
              <button
                type="button"
                role="option"
                aria-selected={isCentered}
                aria-disabled={day.isFuture}
                onClick={() => {
                  if (didDragRef.current) return;
                  if (day.isFuture) {
                    setBlockedBounceKey((k) => k + 1);
                    return;
                  }
                  springToIndex(index, true);
                }}
                className={`flex h-[54px] w-full flex-col items-center justify-center rounded-xl focus-visible:outline-none 2xl:h-[58px] ${
                  day.isFuture ? "cursor-not-allowed" : "cursor-pointer"
                }`}
              >
                <motion.div
                  animate={{
                    scale: isCentered ? 1.15 : distance === 1 ? 0.98 : 0.94,
                  }}
                  transition={{
                    type: "spring",
                    stiffness: 380,
                    damping: 26,
                  }}
                  className="flex flex-col items-center justify-center leading-tight"
                >
                  <span
                    className={`font-semibold tabular-nums transition-colors ${themeConfig.fontSize.l.className}`}
                    style={{
                      color: isCentered
                        ? themeConfig.colors.text.inverse
                        : day.isMuted
                        ? themeConfig.colors.text.subtle
                        : themeConfig.colors.text.primary,
                    }}
                  >
                    {day.date}
                  </span>
                  <span
                    className={`font-normal transition-colors ${themeConfig.fontSize.xs.className}`}
                    style={{
                      color: isCentered
                        ? themeConfig.colors.text.inverse
                        : day.isMuted
                        ? themeConfig.colors.text.subtle
                        : themeConfig.colors.text.secondary,
                    }}
                  >
                    {day.day}
                  </span>
                </motion.div>
              </button>

              {day.tag ? (
                <Badge
                  className={`h-auto rounded-md border-0 px-1.5 py-0.5 font-medium ${themeConfig.fontSize.xxs.className}`}
                  style={{
                    backgroundColor:
                      day.tag === "Holiday"
                        ? themeConfig.colors.status.holidayBg
                        : themeConfig.colors.status.woffBg,
                    color:
                      day.tag === "Holiday"
                        ? themeConfig.colors.status.holidayText
                        : themeConfig.colors.status.woffText,
                  }}
                >
                  {day.tag}
                </Badge>
              ) : (
                <span className="h-4" aria-hidden="true" />
              )}
            </div>
          );
        })}
      </motion.div>
    </div>
  );
}
