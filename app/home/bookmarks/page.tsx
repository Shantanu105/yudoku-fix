"use client";

import React from "react";
import { useQuery } from "@tanstack/react-query";
import { BookmarksIcon } from "@/components/NavigationIcons";
import { SavedLibrary, SavedLibraryEmpty, SavedLibraryLoading } from "@/components/SavedLibrary";
import VideoCard from "@/components/VideoCard";

interface Video {
  id: string;
  title: string;
  thumbnailUrl: string;
  duration: string;
  youtubeId: string;
  courseTitle: string;
  courseId: string;
  timestamp?: number | null;
  createdAt?: string;
}

async function getBookmarks() {
  const response = await fetch("/api/bookmarks", { cache: "no-store" });
  if (!response.ok) {
    throw new Error("Failed to fetch bookmarks");
  }
  return response.json() as Promise<Video[]>;
}

export default function BookmarksPage() {
  const {
    data: videos = [],
    isLoading,
    error,
    refetch,
  } = useQuery({
    queryKey: ["bookmarks"],
    queryFn: getBookmarks,
  });

  if (isLoading) {
    return <SavedLibraryLoading title="Bookmarks" description="Pick up the lessons you saved for later." />;
  }

  return (
    <SavedLibrary title="Bookmarks" description="Pick up the lessons you saved for later.">
      {error ? (
        <div role="alert" className="rounded-xl border border-border bg-card p-8">
          <p className="font-medium">Couldn’t load your bookmarks.</p>
          <button onClick={() => refetch()} className="mt-3 text-sm text-muted-foreground underline underline-offset-4 hover:text-foreground">Try again</button>
        </div>
      ) : videos.length === 0 ? (
        <SavedLibraryEmpty icon={BookmarksIcon} title="Your bookmarks will appear here" description="Bookmark a lesson while you watch to keep it close at hand." />
      ) : (
        <section aria-label="Saved bookmarks">
          <div className="mb-5 flex items-center justify-between gap-4">
            <h2 className="text-lg font-semibold tracking-tight">Saved lessons</h2>
            <span className="text-sm text-muted-foreground">{videos.length} {videos.length === 1 ? "bookmark" : "bookmarks"}</span>
          </div>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {videos.map((video) => (
              <VideoCard key={video.id} video={video} onRemove={() => refetch()} type="bookmark" />
            ))}
          </div>
        </section>
      )}
    </SavedLibrary>
  );
}
