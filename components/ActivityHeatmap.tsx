"use client";

import React, { useMemo, useRef, useState } from "react";
import {
  format,
  subDays,
  startOfDay,
  differenceInCalendarDays,
  getDay,
  addDays,
} from "date-fns";
import {
  formatStudyDuration,
  getActivityIntensityLevel,
  normalizeActivityDateKey,
  type ActivityIntensityLevel,
} from "@/lib/study-activity";

export { normalizeActivityDateKey };

export interface SerializedActivity {
  id: string;
  userId: string;
  date: string;
  completed: boolean;
  studiedSeconds?: number;
  createdAt: string;
  updatedAt: string;
}

interface ActivityHeatmapProps {
  activities: SerializedActivity[];
  weeks?: number;
}

interface DaySummary {
  completed: boolean;
  studiedSeconds: number;
}

interface TooltipState {
  dateLabel: string;
  level: ActivityIntensityLevel;
  completed: boolean;
  studiedSeconds: number;
  x: number;
  y: number;
}

const WEEKDAY_LABELS: Record<number, string> = {
  1: "Mon",
  3: "Wed",
  5: "Fri",
};

const LEVEL_CELL_CLASS: Record<ActivityIntensityLevel, string> = {
  0: "bg-zinc-200/90 dark:bg-zinc-800/75",
  1: "bg-amber-200 dark:bg-[#5c2f0c]",
  2: "bg-amber-300 dark:bg-[#a8520b]",
  3: "bg-amber-400 dark:bg-[#d97706]",
  4: "bg-amber-500 dark:bg-[#fbbf24]",
};

const LEVEL_DOT_CLASS: Record<ActivityIntensityLevel, string> = {
  0: "bg-muted-foreground/50",
  1: "bg-amber-300 dark:bg-[#8c4814]",
  2: "bg-amber-400 dark:bg-[#c2610c]",
  3: "bg-amber-500 dark:bg-[#ea8c0d]",
  4: "bg-amber-500 dark:bg-[#fbbf24]",
};

const LEVEL_HOVER_CLASS: Record<ActivityIntensityLevel, string> = {
  0: "hover:ring-1 hover:ring-foreground/30",
  1: "hover:ring-1 hover:ring-amber-400/60",
  2: "hover:ring-1 hover:ring-amber-400/70",
  3: "hover:ring-1 hover:ring-amber-300/80 dark:hover:shadow-[0_0_8px_rgba(217,119,6,0.4)]",
  4: "hover:ring-1 hover:ring-amber-200/90 dark:hover:shadow-[0_0_8px_rgba(251,191,36,0.45)]",
};

const LEGEND_ITEMS: { level: ActivityIntensityLevel; title: string }[] = [
  { level: 0, title: "0 min" },
  { level: 1, title: "Under 30 min" },
  { level: 2, title: "30 min – 1 hr" },
  { level: 3, title: "1 – 2 hrs" },
  { level: 4, title: "2+ hrs" },
];

export function countActiveDaysInYear(
  activities: SerializedActivity[],
  year: number
): number {
  const prefix = `${year}-`;
  const uniqueDates = new Set<string>();
  for (const activity of activities) {
    const studiedSeconds = Math.max(0, activity.studiedSeconds ?? 0);
    if (!activity.completed && studiedSeconds <= 0) continue;
    const key = normalizeActivityDateKey(activity.date);
    if (key && key.startsWith(prefix)) {
      uniqueDates.add(key);
    }
  }
  return uniqueDates.size;
}

export default function ActivityHeatmap({
  activities = [],
  weeks = 53,
}: ActivityHeatmapProps) {
  const cardRef = useRef<HTMLDivElement | null>(null);
  const [tooltip, setTooltip] = useState<TooltipState | null>(null);

  const { grid, monthLabels } = useMemo(() => {
    const today = startOfDay(new Date());
    const todayDay = getDay(today); // 0 = Sunday
    const daysToSubtract = (weeks - 1) * 7 + todayDay;
    const startDate = subDays(today, daysToSubtract);

    // Aggregate per normalized yyyy-MM-dd key so legacy ISO rows merge cleanly
    const dayMap = new Map<string, DaySummary>();
    for (const activity of activities) {
      const key = normalizeActivityDateKey(activity.date);
      if (!key) continue;
      const existing = dayMap.get(key) ?? {
        completed: false,
        studiedSeconds: 0,
      };
      existing.completed = existing.completed || activity.completed;
      existing.studiedSeconds += Math.max(0, activity.studiedSeconds ?? 0);
      dayMap.set(key, existing);
    }

    const builtGrid: {
      date: Date;
      dateKey: string;
      completed: boolean;
      studiedSeconds: number;
      level: ActivityIntensityLevel;
      isFuture: boolean;
    }[][] = [];

    for (let w = 0; w < weeks; w++) {
      const week = [];
      for (let d = 0; d < 7; d++) {
        const cellDate = addDays(startDate, w * 7 + d);
        const dateKey = format(cellDate, "yyyy-MM-dd");
        const isFuture = differenceInCalendarDays(today, cellDate) < 0;
        const summary = !isFuture ? dayMap.get(dateKey) : undefined;
        const completed = summary?.completed ?? false;
        const studiedSeconds = summary?.studiedSeconds ?? 0;
        const level: ActivityIntensityLevel = isFuture
          ? 0
          : getActivityIntensityLevel({ completed, studiedSeconds });

        week.push({
          date: cellDate,
          dateKey,
          completed,
          studiedSeconds,
          level,
          isFuture,
        });
      }
      builtGrid.push(week);
    }

    const labels = new Map<number, string>();
    let lastLabelCol = -10;
    for (let w = 0; w < builtGrid.length; w++) {
      const week = builtGrid[w];
      const firstOfMonth = week.find(
        (cell) => !cell.isFuture && cell.date.getDate() === 1
      );
      if (firstOfMonth && w <= weeks - 2 && w - lastLabelCol >= 3) {
        labels.set(w, format(firstOfMonth.date, "MMM"));
        lastLabelCol = w;
      } else if (w === 0) {
        const nextTwoHaveFirst = builtGrid
          .slice(1, 3)
          .some((nextWeek) =>
            nextWeek.some((cell) => !cell.isFuture && cell.date.getDate() === 1)
          );
        if (!nextTwoHaveFirst) {
          labels.set(0, format(week[0].date, "MMM"));
          lastLabelCol = 0;
        }
      }
    }

    return { grid: builtGrid, monthLabels: labels };
  }, [activities, weeks]);

  const handleCellEnter = (
    event: React.MouseEvent<HTMLDivElement>,
    cell: {
      date: Date;
      level: ActivityIntensityLevel;
      completed: boolean;
      studiedSeconds: number;
    }
  ) => {
    const card = cardRef.current;
    if (!card) return;
    const cardRect = card.getBoundingClientRect();
    const cellRect = event.currentTarget.getBoundingClientRect();

    const rawX = cellRect.left - cardRect.left + cellRect.width / 2;
    const edgePadding = 136;
    const clampedX = Math.min(
      Math.max(rawX, edgePadding),
      Math.max(edgePadding, cardRect.width - edgePadding)
    );
    const y = cellRect.top - cardRect.top;

    setTooltip({
      dateLabel: format(cell.date, "MMM d, yyyy"),
      level: cell.level,
      completed: cell.completed,
      studiedSeconds: cell.studiedSeconds,
      x: clampedX,
      y,
    });
  };

  const tooltipPrimaryText = tooltip
    ? tooltip.studiedSeconds > 0
      ? formatStudyDuration(tooltip.studiedSeconds)
      : tooltip.completed
      ? "Studied"
      : "No activity"
    : "";

  const tooltipSecondaryText = tooltip
    ? tooltip.studiedSeconds === 0 && tooltip.completed
      ? `on ${tooltip.dateLabel} · no duration`
      : `on ${tooltip.dateLabel}`
    : "";

  return (
    <div
      ref={cardRef}
      className="relative rounded-xl border border-border bg-card p-5 sm:p-6"
      onMouseLeave={() => setTooltip(null)}
    >
      <div
        className="-mx-0.5 -my-1.5 overflow-x-auto no-scrollbar px-0.5 py-1.5"
        onScroll={() => setTooltip(null)}
      >
        <div className="min-w-[740px]">
          {/* Month labels */}
          <div className="mb-2 flex items-end gap-3">
            <div className="w-7 shrink-0" aria-hidden="true" />
            <div
              className="grid flex-1 gap-[4px]"
              style={{
                gridTemplateColumns: `repeat(${weeks}, minmax(10px, 1fr))`,
              }}
            >
              {grid.map((_, wIdx) => (
                <div key={wIdx} className="relative h-4 overflow-visible">
                  {monthLabels.has(wIdx) && (
                    <span className="absolute bottom-0 left-0 whitespace-nowrap text-[11px] font-medium leading-none text-muted-foreground">
                      {monthLabels.get(wIdx)}
                    </span>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Weekday labels + grid */}
          <div className="flex gap-3">
            <div
              className="grid w-7 shrink-0 grid-rows-7 gap-[4px] text-[11px] font-medium leading-none text-muted-foreground"
              aria-hidden="true"
            >
              {[0, 1, 2, 3, 4, 5, 6].map((dayIdx) => (
                <div key={dayIdx} className="flex items-center">
                  {WEEKDAY_LABELS[dayIdx] ?? ""}
                </div>
              ))}
            </div>

            <div
              role="grid"
              aria-label="Daily study duration heatmap"
              className="grid flex-1 grid-rows-7 grid-flow-col gap-[4px]"
              style={{
                gridTemplateColumns: `repeat(${weeks}, minmax(10px, 1fr))`,
              }}
            >
              {grid.map((week, wIdx) =>
                week.map((cell, dIdx) => {
                  if (cell.isFuture) {
                    return (
                      <div
                        key={`${wIdx}-${dIdx}`}
                        className="aspect-square"
                        aria-hidden="true"
                      />
                    );
                  }

                  const formattedDate = format(cell.date, "MMM d, yyyy");
                  const label =
                    cell.studiedSeconds > 0
                      ? `${formatStudyDuration(cell.studiedSeconds)} on ${formattedDate}`
                      : cell.completed
                      ? `Studied on ${formattedDate} (duration not recorded)`
                      : `No activity on ${formattedDate}`;

                  return (
                    <div
                      key={`${wIdx}-${dIdx}`}
                      role="gridcell"
                      aria-label={label}
                      onMouseEnter={(e) => handleCellEnter(e, cell)}
                      className={`aspect-square rounded-[3px] transition-all duration-100 hover:scale-110 ${LEVEL_CELL_CLASS[cell.level]} ${LEVEL_HOVER_CLASS[cell.level]}`}
                    />
                  );
                })
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Footer hint + 4-tier amber/yellow legend */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-border/60 pt-3.5 text-xs text-muted-foreground">
        <span>Hover any square to inspect daily study duration</span>
        <div className="flex items-center gap-1.5">
          <span className="mr-0.5">Less</span>
          {LEGEND_ITEMS.map((item) => (
            <span
              key={item.level}
              title={item.title}
              aria-label={item.title}
              className={`h-2.5 w-2.5 rounded-[2px] ${LEVEL_CELL_CLASS[item.level]}`}
            />
          ))}
          <span className="ml-0.5">More</span>
        </div>
      </div>

      {/* Shared floating hover tooltip */}
      {tooltip && (
        <div
          role="tooltip"
          style={{
            left: `${tooltip.x}px`,
            top: `${tooltip.y - 10}px`,
            transform: "translate(-50%, -100%)",
          }}
          className="pointer-events-none absolute z-20 flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-border bg-popover/95 px-3 py-1.5 text-xs shadow-xl backdrop-blur-sm"
        >
          <span
            className={`h-1.5 w-1.5 rounded-full ${LEVEL_DOT_CLASS[tooltip.level]}`}
            aria-hidden="true"
          />
          <span className="font-semibold text-foreground">
            {tooltipPrimaryText}
          </span>
          <span className="text-muted-foreground">{tooltipSecondaryText}</span>
        </div>
      )}
    </div>
  );
}
