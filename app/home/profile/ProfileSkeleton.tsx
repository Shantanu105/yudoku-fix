import { Skeleton } from "@/components/ui/skeleton";

export function ProfileSkeleton() {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <div className="mx-auto max-w-5xl space-y-10 px-6 py-10 sm:px-8 sm:py-12">
        {/* Header */}
        <div className="flex items-center gap-6">
          <Skeleton className="h-20 w-20 rounded-full bg-muted" />
          <div className="space-y-2.5">
            <Skeleton className="h-8 w-52 bg-muted" />
            <Skeleton className="h-4 w-36 bg-muted" />
          </div>
        </div>

        {/* Active Focus */}
        <div className="space-y-3.5">
          <Skeleton className="h-3.5 w-28 bg-muted" />
          <div className="rounded-xl border border-border bg-card p-6 sm:p-7">
            <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
              <div className="flex-1 space-y-3">
                <Skeleton className="h-4 w-24 bg-muted" />
                <Skeleton className="h-7 w-64 bg-muted" />
                <Skeleton className="h-1.5 w-full max-w-md bg-muted" />
              </div>
              <Skeleton className="h-10 w-40 rounded-lg bg-muted" />
            </div>
          </div>
        </div>

        {/* Metrics */}
        <div className="space-y-3.5">
          <div className="flex justify-between">
            <Skeleton className="h-3.5 w-20 bg-muted" />
            <Skeleton className="h-3.5 w-28 bg-muted" />
          </div>
          <div className="grid grid-cols-2 overflow-hidden rounded-xl border border-border bg-card lg:grid-cols-4">
            {[0, 1, 2, 3].map((idx) => (
              <div key={idx} className="space-y-4 p-5 sm:p-6">
                <div className="flex items-center justify-between">
                  <Skeleton className="h-3.5 w-20 bg-muted" />
                  <Skeleton className="h-8 w-8 rounded-lg bg-muted" />
                </div>
                <Skeleton className="h-7 w-24 bg-muted" />
                <Skeleton className="h-3 w-20 bg-muted" />
              </div>
            ))}
          </div>
        </div>

        {/* Heatmap */}
        <div className="space-y-3.5">
          <div className="flex justify-between">
            <Skeleton className="h-3.5 w-28 bg-muted" />
            <Skeleton className="h-3.5 w-36 bg-muted" />
          </div>
          <Skeleton className="h-48 w-full rounded-xl bg-muted/50" />
        </div>
      </div>
    </div>
  );
}
