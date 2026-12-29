"use client";

import Link from "next/link";
import { useMemo } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Trash2 } from "lucide-react";
import { MomentsIcon } from "@/components/NavigationIcons";
import { SavedLibrary, SavedLibraryEmpty, SavedLibraryLoading } from "@/components/SavedLibrary";

type Moment = {
  id: string;
  timestampSeconds: number;
  content: string;
  courseId: string;
  videoId: string;
  course?: { id: string; title: string };
  video?: { id: string; title: string };
};

const MOMENT_MAX_LINES = 4;

function clampMomentLines(text: string) {
  const label = text.trim();
  if (!label) return "";
  const lines = label.split(/\r\n?|\n/);
  if (lines.length <= MOMENT_MAX_LINES) return label;
  const first = lines.slice(0, MOMENT_MAX_LINES);
  first[MOMENT_MAX_LINES - 1] = first[MOMENT_MAX_LINES - 1].trimEnd() + " …";
  return first.join("\n");
}

function formatTime(seconds: number) {
  const total = Math.max(0, Math.floor(seconds));
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = Math.floor(total % 60);
  if (h > 0)
    return `${h}:${m.toString().padStart(2, "0")}:${s
      .toString()
      .padStart(2, "0")}`;
  return `${m}:${s.toString().padStart(2, "0")}`;
}

async function getMoments() {
  const res = await fetch("/api/notes?all=true", { cache: "no-store" });
  if (!res.ok) throw new Error("Failed to fetch moments");
  return (await res.json()) as Moment[];
}

export default function MomentsPage() {
  const queryClient = useQueryClient();
  const {
    data = [],
    isLoading,
    error,
    refetch,
  } = useQuery({
    queryKey: ["moments"],
    queryFn: getMoments,
  });

  const deleteMoment = useMutation({
    mutationFn: async (id: string) => {
      const res = await fetch(`/api/notes/${id}`, { method: "DELETE" });
      if (!res.ok) {
        let message = "Failed to delete moment";
        try {
          const json = await res.json();
          if (typeof json?.error === "string") message = json.error;
        } catch {
          // ignore
        }
        throw new Error(message);
      }
    },
    onMutate: async (id) => {
      await queryClient.cancelQueries({ queryKey: ["moments"] });
      const previous = queryClient.getQueryData<Moment[]>(["moments"]);
      queryClient.setQueryData<Moment[]>(["moments"], (old) =>
        old?.filter((m) => m.id !== id)
      );
      return { previous };
    },
    onError: (err, _id, ctx) => {
      if (ctx?.previous) queryClient.setQueryData(["moments"], ctx.previous);
      toast.error(
        err instanceof Error ? err.message : "Failed to delete moment"
      );
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["notes"] });
      toast.success("Moment deleted");
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["moments"] });
    },
  });

  const grouped = useMemo(() => {
    const byCourse = new Map<
      string,
      {
        courseId: string;
        courseTitle: string;
        videos: Map<
          string,
          { videoId: string; videoTitle: string; moments: Moment[] }
        >;
      }
    >();

    for (const m of data) {
      const courseId = m.course?.id ?? m.courseId;
      const courseTitle = m.course?.title ?? "Course";
      const videoId = m.video?.id ?? m.videoId;
      const videoTitle = m.video?.title ?? "Video";

      if (!byCourse.has(courseId)) {
        byCourse.set(courseId, {
          courseId,
          courseTitle,
          videos: new Map(),
        });
      }

      const course = byCourse.get(courseId)!;
      if (!course.videos.has(videoId)) {
        course.videos.set(videoId, { videoId, videoTitle, moments: [] });
      }
      course.videos.get(videoId)!.moments.push(m);
    }

    return Array.from(byCourse.values()).map((course) => ({
      ...course,
      videos: Array.from(course.videos.values()),
    }));
  }, [data]);

  if (isLoading) {
    return <SavedLibraryLoading title="Moments" description="Your notes, right where you left them." />;
  }

  return (
    <SavedLibrary title="Moments" description="Your notes, right where you left them.">
      {error ? (
        <div role="alert" className="rounded-xl border border-border bg-card p-8">
          <p className="font-medium">Couldn’t load your moments.</p>
          <button onClick={() => refetch()} className="mt-3 text-sm text-muted-foreground underline underline-offset-4 hover:text-foreground">Try again</button>
        </div>
      ) : grouped.length === 0 ? (
        <SavedLibraryEmpty icon={MomentsIcon} title="Your moments will appear here" description="Save a note while watching a lesson to return to that exact point later." />
      ) : (
            <div className="space-y-10">
              {grouped.map((course) => (
                <section key={course.courseId}>
                  <h2 className="mb-4 text-lg font-semibold tracking-tight text-foreground">
                    {course.courseTitle}
                  </h2>

                  <div className="space-y-6">
                    {course.videos.map((video) => (
                      <div
                        key={video.videoId}
                        className="overflow-hidden rounded-xl border border-border bg-card"
                      >
                        <div className="border-b border-border px-5 py-4">
                          <p className="text-sm font-medium text-foreground">
                            {video.videoTitle}
                          </p>
                        </div>

                        <div className="p-4 space-y-2">
                          {video.moments
                            .slice()
                            .sort(
                              (a, b) => a.timestampSeconds - b.timestampSeconds
                            )
                            .map((moment) => {
                              const label = clampMomentLines(
                                moment.content ?? ""
                              );
                              const href = `/home/courses/${course.courseId}?videoId=${video.videoId}&t=${moment.timestampSeconds}`;
                              return (
                                <div
                                  key={moment.id}
                                  className="flex items-start gap-3 rounded-lg px-3 py-2 hover:bg-accent/60 transition-colors"
                                >
                                  <Link
                                    href={href}
                                    className="flex items-start gap-4 flex-1 min-w-0 py-1"
                                  >
                                    <span className="shrink-0 text-xs font-mono font-medium text-blue-500 dark:text-blue-400 bg-blue-500/10 px-2 py-1 rounded-md">
                                      {formatTime(moment.timestampSeconds)}
                                    </span>
                                    <span
                                      className={
                                        label
                                          ? "min-w-0 text-sm text-foreground whitespace-pre-wrap break-words leading-6"
                                          : "text-sm text-muted-foreground"
                                      }
                                    >
                                      {label || "Saved moment"}
                                    </span>
                                  </Link>
                                  <Button
                                    variant="ghost"
                                    size="icon"
                                    className="h-8 w-8 text-muted-foreground hover:bg-transparent hover:text-red-400 hover:scale-110 transition-transform focus-visible:ring-0 focus-visible:ring-offset-0"
                                    aria-label="Delete moment"
                                    title="Delete"
                                    disabled={deleteMoment.isPending}
                                    onClick={(e) => {
                                      e.preventDefault();
                                      e.stopPropagation();
                                      deleteMoment.mutate(moment.id);
                                    }}
                                  >
                                    <Trash2 className="h-4 w-4" />
                                  </Button>
                                </div>
                              );
                            })}
                        </div>
                      </div>
                    ))}
                  </div>
                </section>
              ))}
            </div>
      )}
    </SavedLibrary>
  );
}
