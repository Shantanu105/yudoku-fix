import { beforeEach, describe, expect, it, vi } from "vitest";

const dbMock = vi.hoisted(() => ({
  chapter: { findUnique: vi.fn(), count: vi.fn() },
  chapterProgress: { upsert: vi.fn(), count: vi.fn() },
  userActivity: { upsert: vi.fn() },
  certificate: { upsert: vi.fn() },
}));

const authMock = vi.hoisted(() => vi.fn());

vi.mock("@/lib/db", () => ({
  db: dbMock,
}));

vi.mock("@/auth", () => ({
  auth: authMock,
}));

describe("chapter progress route", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("records daily activity and studiedSecondsDelta on chapter completion", async () => {
    const { POST } = await import(
      "@/app/api/chapters/[chapterId]/progress/route"
    );
    const today = new Date();
    const activityDate = `${today.getFullYear()}-${String(
      today.getMonth() + 1
    ).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;

    authMock.mockResolvedValue({ user: { id: "user-1" } });
    dbMock.chapter.findUnique.mockResolvedValue({
      id: "chapter-1",
      video: {
        courseId: "course-1",
        course: { userId: "user-1" },
      },
    });
    dbMock.chapterProgress.upsert.mockResolvedValue({});
    dbMock.userActivity.upsert.mockResolvedValue({});
    dbMock.chapter.count.mockResolvedValue(2);
    dbMock.chapterProgress.count.mockResolvedValue(1);

    const response = await POST(
      new Request("http://yudoku.test/api/chapters/chapter-1/progress", {
        method: "POST",
        body: JSON.stringify({
          studiedSecondsDelta: 30,
          activityDate,
        }),
      }),
      { params: Promise.resolve({ chapterId: "chapter-1" }) }
    );

    expect(response.status).toBe(200);
    expect(dbMock.userActivity.upsert).toHaveBeenCalledWith({
      where: { userId_date: { userId: "user-1", date: activityDate } },
      update: { completed: true, studiedSeconds: { increment: 30 } },
      create: {
        userId: "user-1",
        date: activityDate,
        completed: true,
        studiedSeconds: 30,
      },
    });
  });

  it("handles empty POST bodies and still records daily activity", async () => {
    const { POST } = await import(
      "@/app/api/chapters/[chapterId]/progress/route"
    );

    authMock.mockResolvedValue({ user: { id: "user-1" } });
    dbMock.chapter.findUnique.mockResolvedValue({
      id: "chapter-1",
      video: {
        courseId: "course-1",
        course: { userId: "user-1" },
      },
    });
    dbMock.chapterProgress.upsert.mockResolvedValue({});
    dbMock.userActivity.upsert.mockResolvedValue({});
    dbMock.chapter.count.mockResolvedValue(1);
    dbMock.chapterProgress.count.mockResolvedValue(1);
    dbMock.certificate.upsert.mockResolvedValue({});

    const response = await POST(
      new Request("http://yudoku.test/api/chapters/chapter-1/progress", {
        method: "POST",
      }),
      { params: Promise.resolve({ chapterId: "chapter-1" }) }
    );

    expect(response.status).toBe(200);
    expect(dbMock.userActivity.upsert).toHaveBeenCalled();
    expect(dbMock.certificate.upsert).toHaveBeenCalled();
  });
});
