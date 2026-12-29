import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/auth";
import { db } from "@/lib/db";
import { isCourseCompleteFromCounts } from "@/lib/data/certificates";
import {
  clampStudyDeltaSeconds,
  DATE_KEY_REGEX,
  MAX_STUDY_DELTA_SECONDS,
  resolveActivityDateKey,
} from "@/lib/study-activity";

const bodySchema = z.object({
  studiedSecondsDelta: z
    .number()
    .min(0)
    .max(MAX_STUDY_DELTA_SECONDS)
    .optional(),
  activityDate: z.string().regex(DATE_KEY_REGEX).optional(),
});

export async function POST(
  req: Request,
  { params }: { params: Promise<{ chapterId: string }> }
) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { chapterId } = await params;
  if (!chapterId) {
    return NextResponse.json(
      { error: "Chapter ID is required" },
      { status: 400 }
    );
  }

  let rawBody: unknown = {};
  try {
    const text = await req.text();
    if (text.trim()) {
      rawBody = JSON.parse(text);
    }
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const parsed = bodySchema.safeParse(rawBody);
  if (!parsed.success) {
    return NextResponse.json(
      { error: "Validation Error", errors: parsed.error.errors },
      { status: 400 }
    );
  }

  // Ensure the chapter belongs to a course owned by the user.
  const chapter = await db.chapter.findUnique({
    where: { id: chapterId },
    select: {
      id: true,
      video: {
        select: {
          courseId: true,
          course: {
            select: {
              userId: true,
            },
          },
        },
      },
    },
  });

  if (!chapter) {
    return NextResponse.json({ error: "Chapter not found" }, { status: 404 });
  }

  if (chapter.video.course.userId !== session.user.id) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  await db.chapterProgress.upsert({
    where: {
      userId_chapterId: {
        userId: session.user.id,
        chapterId,
      },
    },
    create: {
      userId: session.user.id,
      chapterId,
      completed: true,
      completedAt: new Date(),
    },
    update: {
      completed: true,
      completedAt: new Date(),
    },
  });

  const delta = clampStudyDeltaSeconds(parsed.data.studiedSecondsDelta);
  const activityDateKey = resolveActivityDateKey(parsed.data.activityDate);

  await db.userActivity.upsert({
    where: {
      userId_date: {
        userId: session.user.id,
        date: activityDateKey,
      },
    },
    update:
      delta > 0
        ? { completed: true, studiedSeconds: { increment: delta } }
        : { completed: true },
    create:
      delta > 0
        ? {
            userId: session.user.id,
            date: activityDateKey,
            completed: true,
            studiedSeconds: delta,
          }
        : {
            userId: session.user.id,
            date: activityDateKey,
            completed: true,
          },
  });

  await createCertificateIfChapterCourseCompleted(
    session.user.id,
    chapter.video.courseId
  );

  return NextResponse.json({ success: true });
}

async function createCertificateIfChapterCourseCompleted(
  userId: string,
  courseId: string
) {
  const totalChapters = await db.chapter.count({
    where: { video: { courseId } },
  });
  const completedChapters = await db.chapterProgress.count({
    where: {
      userId,
      completed: true,
      chapter: { video: { courseId } },
    },
  });

  if (
    !isCourseCompleteFromCounts({
      totalUnits: totalChapters,
      completedUnits: completedChapters,
    })
  ) {
    return;
  }

  await db.certificate.upsert({
    where: { userId_courseId: { userId, courseId } },
    update: {},
    create: { userId, courseId },
  });
}
