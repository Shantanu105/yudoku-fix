import { QueryClient } from "@tanstack/react-query";
import { describe, expect, it } from "vitest";
import { dashboardQuery, updateCourseList } from "@/lib/course-cache";
import { buildCourseDashboardData } from "@/lib/data/course-summary";

function dashboard(id: string) {
  const now = new Date();
  return buildCourseDashboardData({
    courses: [{
      id, title: id, userId: "user", playlistId: "playlist",
      createdAt: now, updatedAt: now, deadline: null,
    }],
    videos: [{ id: "lesson", title: "Lesson", courseId: id, order: 0 }],
    chapters: [],
    completedVideoProgress: [],
    allVideoProgress: [],
    completedChapterProgress: [],
    recentProgress: [],
  });
}

describe("course list writes", () => {
  it("removes the last course even if an older response arrives later", async () => {
    const client = new QueryClient();
    const old = dashboard("deleted");
    client.setQueryData(dashboardQuery.queryKey, old);
    const pending = client.fetchQuery({
      queryKey: dashboardQuery.queryKey,
      queryFn: async () => old,
    }).catch(() => undefined);
    updateCourseList(client, "deleted");
    await pending;
    expect(client.getQueryData(dashboardQuery.queryKey)).toEqual({
      courses: [], currentTask: null, recentActivity: [],
    });
    client.clear();
  });

  it("adds a course to a warm list exactly once and marks it for reconciliation", () => {
    const client = new QueryClient();
    client.setQueryData(dashboardQuery.queryKey, dashboard("existing"));
    const created = dashboard("created").courses[0];
    updateCourseList(client, created.id, created);
    updateCourseList(client, created.id, created);
    expect(client.getQueryData(dashboardQuery.queryKey)?.courses.map(c => c.id))
      .toEqual(["created", "existing"]);
    expect(client.getQueryState(dashboardQuery.queryKey)?.isInvalidated).toBe(true);
    client.clear();
  });
});
