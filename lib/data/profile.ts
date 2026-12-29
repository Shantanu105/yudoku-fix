import { prisma } from "@/lib/prisma";
import { getMissingCertificateCourseIds } from "@/lib/data/certificates";
import {
  formatLocalDateKey,
  normalizeActivityDateKey,
  parseDateKeyToLocalDate,
} from "@/lib/study-activity";
import { differenceInCalendarDays, startOfDay, subDays } from "date-fns";

interface UserActivity {
  id: string;
  userId: string;
  date: string;
  completed: boolean;
  studiedSeconds?: number;
  createdAt: Date;
  updatedAt: Date;
}

interface VideoProgress {
  id: string;
  userId: string;
  videoId: string;
  completed: boolean;
  createdAt: Date;
  updatedAt: Date;
  video: {
    id: string;
    title: string;
    courseId: string;
    durationSeconds: number;
  };
}

export async function getProfileData(userId: string) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      name: true,
      email: true,
      image: true,
      bio: true,
      createdAt: true,
    },
  });

  if (!user) {
    return null;
  }

  await createMissingCertificatesForUser(userId);

  // Production uses a one-connection Prisma pool, so these profile reads run
  // sequentially to avoid saturating the pool on page load.
  const activities = await prisma.userActivity.findMany({
    where: { userId },
    orderBy: { date: "asc" },
  });
  const certificates = await prisma.certificate.findMany({
    where: { userId },
    select: {
      id: true,
      courseId: true,
      createdAt: true,
      course: {
        select: {
          id: true,
          title: true,
          _count: { select: { videos: true } },
        },
      },
    },
    orderBy: { createdAt: "desc" },
  });
  const completedProgress = await prisma.videoProgress.findMany({
    where: { userId, completed: true },
    select: {
      id: true,
      userId: true,
      videoId: true,
      completed: true,
      createdAt: true,
      updatedAt: true,
      video: {
        select: {
          id: true,
          title: true,
          courseId: true,
          durationSeconds: true,
        },
      },
    },
  });
  const recentProgress = await prisma.videoProgress.findFirst({
    where: { userId },
    orderBy: { updatedAt: "desc" },
    select: {
      updatedAt: true,
      video: {
        select: {
          courseId: true,
          course: { select: { id: true, title: true } },
        },
      },
    },
  });

  const currentStreak = calculateCurrentStreak(activities);
  const longestStreak = calculateLongestStreak(activities);
  const coursesCompleted = certificates.length;
  const trackedWatchSeconds = activities.reduce(
    (sum, a) => sum + Math.max(0, a.studiedSeconds ?? 0),
    0
  );
  const watchTimeSource: "tracked" | "estimated" =
    trackedWatchSeconds > 0 ? "tracked" : "estimated";
  const totalWatchTime =
    trackedWatchSeconds > 0
      ? Math.round(trackedWatchSeconds / 60)
      : calculateTotalWatchTime(completedProgress);
  let activeCourse = null;
  let lastStudied = null;

  if (recentProgress) {
    lastStudied = recentProgress.updatedAt.toISOString();
    const courseId = recentProgress.video.courseId;
    const totalVideos = await prisma.video.count({ where: { courseId } });
    const completedVideos = await prisma.videoProgress.count({
      where: {
        userId,
        completed: true,
        video: { courseId },
      },
    });
    const progressPercentage =
      totalVideos > 0 ? Math.round((completedVideos / totalVideos) * 100) : 0;

    activeCourse = {
      id: recentProgress.video.course.id,
      title: recentProgress.video.course.title,
      progress: progressPercentage,
      totalVideos,
      completedVideos,
      lastWatched: recentProgress.updatedAt.toISOString(),
    };
  }

  const completedSecondsByCourse = new Map<string, number>();
  for (const progress of completedProgress) {
    const previous = completedSecondsByCourse.get(progress.video.courseId) ?? 0;
    completedSecondsByCourse.set(
      progress.video.courseId,
      previous + progress.video.durationSeconds
    );
  }

  const completedCourses = certificates.map((certificate) => {
    const totalSeconds =
      completedSecondsByCourse.get(certificate.courseId) ||
      certificate.course._count.videos * 15 * 60;
    return {
      id: certificate.course.id,
      title: certificate.course.title,
      completedAt: certificate.createdAt.toISOString(),
      totalHours: Math.round(totalSeconds / 3600),
      totalVideos: certificate.course._count.videos,
    };
  });

  return {
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      image: user.image,
      bio: user.bio,
      createdAt: user.createdAt.toISOString(),
    },
    stats: {
      currentStreak,
      longestStreak,
      coursesCompleted,
      totalWatchTime,
      totalWatchSeconds: trackedWatchSeconds,
      watchTimeSource,
      lastStudied,
    },
    activeCourse,
    completedCourses,
    activities: activities.map((a) => ({
      ...a,
      date: a.date,
      studiedSeconds: a.studiedSeconds ?? 0,
      createdAt: a.createdAt.toISOString(),
      updatedAt: a.updatedAt.toISOString(),
    })),
  };
}

async function createMissingCertificatesForUser(userId: string) {
  const courses = await prisma.course.findMany({
    where: { userId },
    select: {
      id: true,
      _count: { select: { videos: true } },
    },
  });

  if (courses.length === 0) return;

  const courseIds = courses.map((course) => course.id);
  const chapterRows = await prisma.chapter.findMany({
    where: { video: { courseId: { in: courseIds } } },
    select: {
      id: true,
      video: { select: { courseId: true } },
    },
  });
  const completedVideoProgress = await prisma.videoProgress.findMany({
    where: {
      userId,
      completed: true,
      video: { courseId: { in: courseIds } },
    },
    select: {
      video: { select: { courseId: true } },
    },
  });
  const completedChapterProgress = await prisma.chapterProgress.findMany({
    where: {
      userId,
      completed: true,
      chapter: { video: { courseId: { in: courseIds } } },
    },
    select: {
      chapter: { select: { video: { select: { courseId: true } } } },
    },
  });
  const existingCertificates = await prisma.certificate.findMany({
    where: { userId, courseId: { in: courseIds } },
    select: { courseId: true },
  });

  const chapterCountByCourse = new Map<string, number>();
  for (const chapter of chapterRows) {
    const courseId = chapter.video.courseId;
    chapterCountByCourse.set(
      courseId,
      (chapterCountByCourse.get(courseId) ?? 0) + 1
    );
  }

  const completedVideoCountByCourse = new Map<string, number>();
  for (const progress of completedVideoProgress) {
    const courseId = progress.video.courseId;
    completedVideoCountByCourse.set(
      courseId,
      (completedVideoCountByCourse.get(courseId) ?? 0) + 1
    );
  }

  const completedChapterCountByCourse = new Map<string, number>();
  for (const progress of completedChapterProgress) {
    const courseId = progress.chapter.video.courseId;
    completedChapterCountByCourse.set(
      courseId,
      (completedChapterCountByCourse.get(courseId) ?? 0) + 1
    );
  }

  const certifiedCourseIds = new Set(
    existingCertificates.map((certificate) => certificate.courseId)
  );
  const missingCertificates = getMissingCertificateCourseIds({
    courses: courses.map((course) => ({
      id: course.id,
      totalVideos: course._count.videos,
    })),
    chapterCountByCourse,
    completedVideoCountByCourse,
    completedChapterCountByCourse,
    certifiedCourseIds,
  }).map((courseId) => ({ userId, courseId }));

  if (missingCertificates.length === 0) return;

  await prisma.certificate.createMany({
    data: missingCertificates,
    skipDuplicates: true,
  });
}

function getUniqueActiveDates(activities: UserActivity[]): Date[] {
  const seenKeys = new Set<string>();
  const dates: Date[] = [];

  for (const activity of activities) {
    if (!activity.completed && (activity.studiedSeconds ?? 0) <= 0) continue;
    const key = normalizeActivityDateKey(activity.date);
    if (!key || seenKeys.has(key)) continue;
    const parsed = parseDateKeyToLocalDate(key);
    if (!parsed) continue;
    seenKeys.add(key);
    dates.push(parsed);
  }

  return dates.sort((a, b) => a.getTime() - b.getTime());
}

function calculateCurrentStreak(activities: UserActivity[]) {
  if (!activities || activities.length === 0) return 0;

  const activeDates = getUniqueActiveDates(activities);
  if (activeDates.length === 0) return 0;

  const activeDateKeys = new Set(
    activeDates.map((date) => formatLocalDateKey(date))
  );
  const today = startOfDay(new Date());
  const yesterday = subDays(today, 1);

  const hasActivityToday = activeDateKeys.has(formatLocalDateKey(today));
  const hasActivityYesterday = activeDateKeys.has(formatLocalDateKey(yesterday));

  if (!hasActivityToday && !hasActivityYesterday) {
    return 0;
  }

  let currentDate = hasActivityToday ? today : yesterday;
  let currentStreak = 1;

  for (let i = 0; i < activeDates.length; i++) {
    const prevDate = subDays(currentDate, 1);
    if (activeDateKeys.has(formatLocalDateKey(prevDate))) {
      currentStreak++;
      currentDate = prevDate;
    } else {
      break;
    }
  }

  return currentStreak;
}

function calculateLongestStreak(activities: UserActivity[]) {
  if (!activities || activities.length === 0) return 0;

  const activeDates = getUniqueActiveDates(activities);
  if (activeDates.length === 0) return 0;

  let longestStreak = 0;
  let tempStreak = 0;
  let prevDate: Date | null = null;

  for (const currentDate of activeDates) {
    if (prevDate) {
      const daysDiff = differenceInCalendarDays(currentDate, prevDate);
      if (daysDiff === 1) {
        tempStreak++;
      } else {
        tempStreak = 1;
      }
    } else {
      tempStreak = 1;
    }

    longestStreak = Math.max(longestStreak, tempStreak);
    prevDate = currentDate;
  }

  return longestStreak;
}

function calculateTotalWatchTime(videoProgress: VideoProgress[]) {
  if (!videoProgress || videoProgress.length === 0) return 0;

  const totalSeconds = videoProgress.reduce(
    (sum, progress) => sum + progress.video.durationSeconds,
    0
  );

  if (totalSeconds > 0) {
    return Math.round(totalSeconds / 60);
  }

  return videoProgress.length * 15;
}
