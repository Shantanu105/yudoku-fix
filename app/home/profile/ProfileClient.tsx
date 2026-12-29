"use client";

import { Button } from "@/components/ui/button";
import { format } from "date-fns";
import Image from "next/image";
import {
  Activity,
  Award,
  BookOpen,
  Calendar,
  CalendarClock,
  CheckCircle2,
  Clock,
  Flame,
  PlayCircle,
} from "lucide-react";
import Link from "next/link";
import { Progress } from "@/components/ui/progress";
import ActivityHeatmap, {
  countActiveDaysInYear,
  type SerializedActivity,
} from "@/components/ActivityHeatmap";
import {
  formatWatchHoursFromSeconds,
  normalizeActivityDateKey,
} from "@/lib/study-activity";
import { Session } from "next-auth";
import { cn } from "@/lib/utils";

interface UserStats {
  currentStreak: number;
  longestStreak: number;
  coursesCompleted: number;
  totalWatchTime: number;
  totalWatchSeconds?: number;
  watchTimeSource?: "tracked" | "estimated";
  lastStudied: string | null;
}

interface ActiveCourse {
  id: string;
  title: string;
  progress: number;
  totalVideos: number;
  completedVideos: number;
  lastWatched: string;
}

interface CompletedCourseType {
  id: string;
  title: string;
  completedAt: string;
  totalHours: number;
  totalVideos: number;
}

export interface ProfileData {
  user: {
    id: string;
    name: string | null;
    email: string | null;
    image: string | null;
    bio: string | null;
    createdAt: string;
  };
  stats: UserStats;
  activeCourse: ActiveCourse | null;
  completedCourses: CompletedCourseType[];
  activities: SerializedActivity[];
}

interface ProfileClientProps {
  profileData: ProfileData | null;
  session: Session | null;
}

function getInitials(name: string | null | undefined) {
  if (!name) return "U";
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "U";
  if (parts.length === 1) return parts[0][0].toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function getLastStudiedText(dateString: string | null) {
  if (!dateString) return "—";
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return "—";

  const today = new Date();
  const yesterday = new Date();
  yesterday.setDate(yesterday.getDate() - 1);

  if (date.toDateString() === today.toDateString()) return "Today";
  if (date.toDateString() === yesterday.toDateString()) return "Yesterday";
  return format(date, "MMM d");
}

function getLastStudiedSubtext(dateString: string | null) {
  if (!dateString) return "No sessions yet";
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return "No sessions yet";

  const diffMs = Date.now() - date.getTime();
  if (diffMs < 0) return "Just now";

  const diffMinutes = Math.floor(diffMs / (1000 * 60));
  if (diffMinutes < 1) return "Just now";
  if (diffMinutes < 60) return `${diffMinutes}m ago`;

  const diffHours = Math.floor(diffMinutes / 60);
  if (diffHours < 24) return `${diffHours}h ago`;

  const diffDays = Math.floor(diffHours / 24);
  if (diffDays < 30) return `${diffDays}d ago`;

  return format(date, "yyyy");
}

export default function ProfileClient({
  profileData,
  session,
}: ProfileClientProps) {
  if (!profileData || !session?.user) {
    return (
      <div className="min-h-screen bg-background text-foreground">
        <div className="mx-auto max-w-5xl px-6 py-12 sm:px-8">
          <div className="flex min-h-[60vh] items-center justify-center">
            <div className="space-y-4 text-center">
              <p className="text-lg text-muted-foreground">
                No profile data available or not signed in.
              </p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const currentYear = new Date().getFullYear();
  const todayKey = format(new Date(), "yyyy-MM-dd");
  const isStudiedToday = profileData.activities.some(
    (activity) =>
      (activity.completed || (activity.studiedSeconds ?? 0) > 0) &&
      normalizeActivityDateKey(activity.date) === todayKey
  );
  const activeDaysInYear = countActiveDaysInYear(
    profileData.activities,
    currentYear
  );
  const isTrackedWatchTime =
    profileData.stats.watchTimeSource === "tracked" &&
    (profileData.stats.totalWatchSeconds ?? 0) > 0;
  const watchHours = formatWatchHoursFromSeconds(
    isTrackedWatchTime
      ? profileData.stats.totalWatchSeconds ?? 0
      : profileData.stats.totalWatchTime * 60
  );

  const metrics = [
    {
      label: "Last Studied",
      value: getLastStudiedText(profileData.stats.lastStudied),
      unit: "",
      subtext: getLastStudiedSubtext(profileData.stats.lastStudied),
      icon: CalendarClock,
    },
    {
      label: "Longest Streak",
      value: String(profileData.stats.longestStreak),
      unit: profileData.stats.longestStreak === 1 ? "day" : "days",
      subtext: `Current: ${profileData.stats.currentStreak}d`,
      icon: Flame,
    },
    {
      label: "Completed",
      value: String(profileData.stats.coursesCompleted),
      unit: profileData.stats.coursesCompleted === 1 ? "course" : "courses",
      subtext: "Certificates earned",
      icon: Award,
    },
    {
      label: "Hours Watched",
      value: watchHours.value,
      unit: watchHours.unit,
      subtext: isTrackedWatchTime ? "Tracked study time" : "Est. watch time",
      icon: PlayCircle,
    },
  ];

  return (
    <div className="min-h-screen bg-background text-foreground">
      <div className="mx-auto max-w-5xl space-y-10 px-6 py-10 sm:px-8 sm:py-12">
        {/* Profile Header & Identity */}
        <header className="flex flex-col items-start gap-5 sm:flex-row sm:items-center sm:gap-6">
          <div className="relative flex-shrink-0">
            {session.user.image ? (
              <div className="relative h-20 w-20 overflow-hidden rounded-full ring-1 ring-border">
                <Image
                  src={session.user.image}
                  alt={session.user.name || "Profile"}
                  fill
                  className="object-cover"
                  sizes="160px"
                  quality={85}
                  priority
                />
              </div>
            ) : (
              <div className="flex h-20 w-20 items-center justify-center rounded-full bg-muted text-2xl font-semibold tracking-tight text-foreground ring-1 ring-border">
                {getInitials(session.user.name)}
              </div>
            )}
            {isStudiedToday && (
              <span
                title="Studied today"
                aria-label="Studied today"
                className="absolute bottom-0.5 right-0.5 h-3.5 w-3.5 rounded-full bg-emerald-500 ring-[3px] ring-background"
              />
            )}
          </div>

          <div className="min-w-0 flex-1 space-y-1.5">
            <h1 className="text-3xl font-bold tracking-tight text-foreground">
              {session.user.name || "User"}
            </h1>
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Calendar className="h-4 w-4" aria-hidden="true" />
              <span>
                Joined {format(new Date(profileData.user.createdAt), "MMMM yyyy")}
              </span>
            </div>
          </div>
        </header>

        {/* Active Focus Card */}
        {profileData.activeCourse && (
          <section className="space-y-3.5">
            <h2 className="text-xs font-medium uppercase tracking-[0.14em] text-muted-foreground">
              Active Focus
            </h2>
            <div className="group rounded-xl border border-border bg-card p-6 transition-colors duration-200 hover:border-foreground/15 sm:p-7">
              <div className="flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-center">
                <div className="w-full flex-1 space-y-3">
                  <div className="flex items-center gap-2 text-sm font-medium text-blue-600 dark:text-blue-400">
                    <Activity className="h-4 w-4" aria-hidden="true" />
                    <span>In Progress</span>
                  </div>
                  <h3 className="text-2xl font-semibold tracking-tight text-foreground">
                    {profileData.activeCourse.title}
                  </h3>
                  <div className="max-w-md space-y-2 pt-0.5">
                    <div className="flex justify-between text-xs text-muted-foreground tabular-nums sm:text-sm">
                      <span>{profileData.activeCourse.progress}% Complete</span>
                      <span>
                        {profileData.activeCourse.completedVideos} /{" "}
                        {profileData.activeCourse.totalVideos} Videos
                      </span>
                    </div>
                    <Progress
                      value={profileData.activeCourse.progress}
                      className="h-1.5 bg-muted"
                    />
                  </div>
                </div>
                <Button
                  asChild
                  className="h-10 w-full rounded-lg bg-primary px-6 font-medium text-primary-foreground hover:bg-primary/90 sm:w-auto"
                >
                  <Link href={`/home/courses/${profileData.activeCourse.id}`}>
                    Resume Learning
                  </Link>
                </Button>
              </div>
            </div>
          </section>
        )}

        {/* Metrics Strip */}
        <section className="space-y-3.5">
          <div className="flex items-baseline justify-between gap-4">
            <h2 className="text-xs font-medium uppercase tracking-[0.14em] text-muted-foreground">
              Metrics
            </h2>
            <span className="text-xs text-muted-foreground">
              All-time overview
            </span>
          </div>

          <div className="overflow-hidden rounded-xl border border-border bg-card">
            <div className="grid grid-cols-2 lg:grid-cols-4">
              {metrics.map((metric, index) => {
                const Icon = metric.icon;
                return (
                  <div
                    key={metric.label}
                    className={cn(
                      "group relative flex flex-col justify-between p-5 transition-colors duration-200 hover:bg-accent/35 sm:p-6",
                      index === 0 && "border-b border-r border-border lg:border-b-0",
                      index === 1 && "border-b border-border lg:border-b-0 lg:border-r",
                      index === 2 && "border-r border-border"
                    )}
                  >
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-foreground/25 to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100"
                    />
                    <div className="flex items-center justify-between gap-3">
                      <span className="text-xs font-medium text-muted-foreground">
                        {metric.label}
                      </span>
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-border bg-background/60 text-muted-foreground transition-all duration-200 group-hover:border-foreground/20 group-hover:text-foreground">
                        <Icon
                          className="h-4 w-4"
                          strokeWidth={1.75}
                          aria-hidden="true"
                        />
                      </span>
                    </div>

                    <div className="mt-4 flex items-baseline gap-1.5">
                      <span className="text-2xl font-semibold leading-none tracking-tight text-foreground tabular-nums sm:text-[26px]">
                        {metric.value}
                      </span>
                      {metric.unit && (
                        <span className="text-sm font-normal text-muted-foreground">
                          {metric.unit}
                        </span>
                      )}
                    </div>

                    <p className="mt-2 text-xs text-muted-foreground/80">
                      {metric.subtext}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* Study Rhythm Heatmap */}
        <section className="space-y-3.5">
          <div className="flex flex-wrap items-baseline justify-between gap-4">
            <h2 className="text-xs font-medium uppercase tracking-[0.14em] text-muted-foreground">
              Study Rhythm
            </h2>
            <p className="text-xs text-muted-foreground sm:text-sm">
              <span className="font-semibold text-foreground tabular-nums">
                {activeDaysInYear}
              </span>{" "}
              {activeDaysInYear === 1 ? "active day" : "active days"} in{" "}
              {currentYear}
            </p>
          </div>
          <ActivityHeatmap activities={profileData.activities} />
        </section>

        {/* Completed Courses / Milestones */}
        {profileData.completedCourses.length > 0 && (
          <section className="space-y-3.5">
            <h2 className="text-xs font-medium uppercase tracking-[0.14em] text-muted-foreground">
              Milestones
            </h2>
            <div className="grid gap-3">
              {profileData.completedCourses.map((course) => (
                <div
                  key={course.id}
                  className="group flex items-center justify-between gap-4 rounded-xl border border-border bg-card p-5 transition-colors duration-200 hover:border-foreground/15 sm:p-6"
                >
                  <div className="flex min-w-0 items-center gap-4">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-emerald-500/20 bg-emerald-500/10">
                      <CheckCircle2
                        className="h-5 w-5 text-emerald-600 dark:text-emerald-400"
                        aria-hidden="true"
                      />
                    </div>
                    <div className="min-w-0">
                      <h3 className="truncate text-base font-medium text-foreground sm:text-lg">
                        {course.title}
                      </h3>
                      <p className="text-xs text-muted-foreground sm:text-sm">
                        Completed on{" "}
                        {format(new Date(course.completedAt), "MMM d, yyyy")}
                      </p>
                    </div>
                  </div>
                  <div className="hidden shrink-0 items-center gap-5 text-sm text-muted-foreground tabular-nums sm:flex">
                    <div className="flex items-center gap-1.5">
                      <Clock className="h-4 w-4" aria-hidden="true" />
                      <span>{course.totalHours}h</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <BookOpen className="h-4 w-4" aria-hidden="true" />
                      <span>
                        {course.totalVideos}{" "}
                        {course.totalVideos === 1 ? "video" : "videos"}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
