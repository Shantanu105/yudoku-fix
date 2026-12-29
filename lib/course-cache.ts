import { queryOptions, type QueryClient } from "@tanstack/react-query";
import type { CourseDashboardData, CourseSummary } from "@/lib/data/course-summary";

export const dashboardQuery = queryOptions({
  queryKey: ["courses"],
  queryFn: async ({ signal }): Promise<CourseDashboardData> => {
    const response = await fetch("/api/courses", { cache: "no-store", signal });
    if (!response.ok) throw new Error("Failed to fetch courses");
    return response.json();
  },
  staleTime: 30_000,
  refetchOnWindowFocus: true,
});

export function updateCourseList(client: QueryClient, id: string, created?: CourseSummary) {
  // Discard reads started before the write, then patch only the affected row.
  void client.cancelQueries({ queryKey: dashboardQuery.queryKey });
  client.setQueryData(dashboardQuery.queryKey, (previous) => {
    if (!previous) return;
    const courses = previous.courses.filter((course) => course.id !== id);
    if (created) courses.unshift(created);
    return {
      courses,
      currentTask: previous.currentTask?.courseId === id ? null : previous.currentTask,
      recentActivity: previous.recentActivity.filter((item) => item.courseId !== id),
    };
  });
  if (client.getQueryData(dashboardQuery.queryKey)) {
    void client.invalidateQueries({ queryKey: dashboardQuery.queryKey });
  } else if (created) {
    void client.prefetchQuery(dashboardQuery);
  }
  void client.invalidateQueries({ queryKey: ["profile"] });
  if (!created) {
    for (const key of ["bookmarks", "moments"]) {
      void client.cancelQueries({ queryKey: [key] });
      client.setQueryData<{ courseId: string }[]>([key], (rows) =>
        rows?.filter((row) => row.courseId !== id)
      );
      void client.invalidateQueries({ queryKey: [key] });
    }
  }
}
