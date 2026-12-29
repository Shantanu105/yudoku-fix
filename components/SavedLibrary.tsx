import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { ComponentType, SVGProps } from "react";
import { Skeleton } from "@/components/ui/skeleton";

export function SavedLibraryLoading({ title, description }: { title: string; description: string }) {
  return (
    <SavedLibrary title={title} description={description}>
      <div aria-label={`Loading ${title.toLowerCase()}`} role="status" className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
        {[0, 1, 2].map((item) => <Skeleton key={item} className="h-52 rounded-xl" />)}
      </div>
    </SavedLibrary>
  );
}

export function SavedLibrary({ title, description, action, children }: { title: string; description: string; action?: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-background p-8 text-foreground md:p-12">
      <div className="w-full">
        <header className="border-b border-border pb-8 sm:pb-10">
          <div className="flex flex-col justify-between gap-4 md:min-h-10 md:flex-row md:items-center">
            <h1 className="text-xl font-medium text-muted-foreground">{title}</h1>
            {action}
          </div>
          <p className="mt-2 max-w-xl text-sm leading-6 text-muted-foreground">{description}</p>
        </header>
        <div className="pt-8 sm:pt-10">{children}</div>
      </div>
    </div>
  );
}

export function SavedLibraryEmpty({ icon: Icon, title, description, href = "/home/mycourses", action = "Browse your courses" }: { icon: ComponentType<SVGProps<SVGSVGElement>>; title: string; description: string; href?: string; action?: string }) {
  return (
    <div className="flex min-h-[340px] flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-card/40 px-6 py-14 text-center">
      <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-2xl border border-border bg-background text-muted-foreground">
        <Icon aria-hidden="true" className="h-6 w-6" strokeWidth={1.5} />
      </div>
      <h2 className="text-lg font-medium tracking-tight text-foreground">{title}</h2>
      <p className="mt-2 max-w-sm text-sm leading-6 text-muted-foreground">{description}</p>
      <Link href={href} className="mt-6 inline-flex items-center gap-2 text-sm font-medium text-foreground underline-offset-4 hover:underline">
        {action} <ArrowRight aria-hidden="true" className="h-4 w-4" />
      </Link>
    </div>
  );
}
